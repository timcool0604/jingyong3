import Phaser from 'phaser';
import { SKILL_DEFINITIONS, type PlayerStats } from '../systems/PlayerState';
import { DesktopSettings } from '../systems/DesktopSettings';
import { InputManager } from '../systems/InputManager';
import { styleButton } from '../systems/UiTheme';
import { resolveEnemyReward } from '../systems/SceneDataResolver';
import { ART_COLORS, addPaperPanel, drawBattleBackdrop, drawWuxiaCharacter } from '../systems/ArtStyle';

type BattleAction = 'attack' | 'taizu_changquan' | 'iron_palm' | 'golden_bell' | 'defend' | 'run';

type BattleData = {
  returnScene?: string;
  areaId?: string;
  enemyType?: string;
  playerStats?: PlayerStats;
  skills?: string[];
};
type EnemyDefinition = { hp?: number; attack?: number; name?: string; color?: number; ai?: { poisonChance?: number; stunChance?: number; poisonTurns?: number; stunTurns?: number; poisonDamage?: number; minDamage?: number; maxDamage?: number } };

export class BattleScene extends Phaser.Scene {
  private playerHp = 100;
  private playerMaxHp = 100;
  private playerMp = 50;
  private playerMaxMp = 50;
  private enemyHp = 82;
  private enemyMaxHp = 82;
  private playerAttack = 14;
  private playerDefense = 8;
  private playerSkills: string[] = [];
  private cooldowns: Record<string, number> = {};
  private defenseBuffTurns = 0;
  private playerPoisonTurns = 0;
  private enemyPoisonTurns = 0;
  private playerStunTurns = 0;
  private enemyStunTurns = 0;
  private readonly inputManager = new InputManager();
  private playerSprite?: Phaser.GameObjects.Container;
  private enemySprite?: Phaser.GameObjects.Container;
  private battleStatusText!: Phaser.GameObjects.Text;
  private playerHpBar!: Phaser.GameObjects.Rectangle;
  private enemyHpBar!: Phaser.GameObjects.Rectangle;
  private playerHpText!: Phaser.GameObjects.Text;
  private enemyHpText!: Phaser.GameObjects.Text;
  private playerMpText!: Phaser.GameObjects.Text;
  private logText!: Phaser.GameObjects.Text;
  private actionHint!: Phaser.GameObjects.Text;
  private busy = false;
  private defending = false;
  private resultOpen = false;
  private battleData: BattleData = {};
  private returnScene = 'VillageScene';
  private areaId?: string;
  private enemyType = 'bandit';
  private enemyDefinition: EnemyDefinition = {};

  constructor() {
    super('BattleScene');
  }

  create(data: BattleData = {}): void {
    const { width, height } = this.scale;
    DesktopSettings.apply(this.scale);
    this.battleData = { ...data };
    this.returnScene = data.returnScene ?? 'VillageScene';
    this.areaId = data.areaId;
    this.enemyType = data.enemyType ?? 'bandit';
    const enemyData = (this.registry.get('enemies') as Record<string, EnemyDefinition> | undefined)?.[this.enemyType];
    this.enemyDefinition = enemyData ?? {};
    if (enemyData?.hp) this.enemyMaxHp = this.enemyHp = enemyData.hp;
    if (data.playerStats) {
      this.playerHp = data.playerStats.hp;
      this.playerMaxHp = data.playerStats.maxHp;
      this.playerMp = data.playerStats.mp;
      this.playerMaxMp = data.playerStats.maxMp;
      this.playerAttack = data.playerStats.attack;
      this.playerDefense = data.playerStats.defense;
    }
    this.playerSkills = data.skills ?? [];

    drawBattleBackdrop(this, width, height);
    addPaperPanel(this, width / 2, 520, width - 84, 220, 0.96);
    this.add.text(42, 26, '战斗 · 青石村外', {
      fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '32px', color: '#e6d5b8', fontStyle: 'bold',
    });
    this.add.text(width - 42, 38, `攻击 ${this.playerAttack} · 防御 ${this.playerDefense}`, {
      fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '17px', color: '#d6e1e2',
    }).setOrigin(1, 0.5);

    this.createFighter(width * 0.26, 245, '少侠', ART_COLORS.warmGold, 'player');
    const enemyName = enemyData?.name ?? (this.enemyType === 'forest_wolf' ? '青狼' : this.enemyType === 'ferry_pirate' ? '水匪' : '山贼');
    const enemyColor = enemyData?.color ?? (this.enemyType === 'forest_wolf' ? 0x166534 : this.enemyType === 'ferry_pirate' ? 0x7c2d12 : 0xdc2626);
    this.createFighter(width * 0.74, 245, enemyName, enemyColor, 'enemy');
    this.logText = this.add.text(68, 490, '山贼拦住了去路。请选择行动。', {
      fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '20px', color: '#d6e1e2', wordWrap: { width: width - 136 },
    });
    this.battleStatusText = this.add.text(68, 535, '', {
      fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '16px', color: '#d9a441',
    });

    this.createActionButton(110, 610, '1 普攻', 'attack');
    this.createActionButton(320, 610, '2 太祖长拳', 'taizu_changquan');
    this.createActionButton(530, 610, '3 铁砂掌', 'iron_palm');
    this.createActionButton(740, 610, '4 金钟罩', 'golden_bell');
    this.createActionButton(950, 610, '5 防御', 'defend');
    this.createActionButton(1160, 610, '6 撤退', 'run');
    this.actionHint = this.add.text(width / 2, height - 34, '按 1-6 选择行动 · Esc 返回村庄', {
      fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '16px', color: '#d6e1e2',
    }).setOrigin(0.5);
    this.updateBattleStatus();

    const keyActions: Array<[Phaser.Input.Keyboard.Key, BattleAction]> = [
      [this.inputManager.createKey(this, 'attack'), 'attack'],
      [this.inputManager.createKey(this, 'skill1'), 'taizu_changquan'],
      [this.inputManager.createKey(this, 'skill2'), 'iron_palm'],
      [this.inputManager.createKey(this, 'skill3'), 'golden_bell'],
      [this.inputManager.createKey(this, 'defend'), 'defend'],
      [this.inputManager.createKey(this, 'run'), 'run'],
    ];
    keyActions.forEach(([key, action]) => key.on('down', () => this.chooseAction(action)));
    this.inputManager.createKey(this, 'cancel').on('down', () => {
      if (!this.resultOpen) this.scene.start(this.returnScene, { playerHp: this.playerHp, playerMp: this.playerMp });
    });
  }

  private createFighter(x: number, y: number, name: string, color: number, side: 'player' | 'enemy'): void {
    const characterStyle = side === 'player' ? 'hero' : this.enemyType === 'forest_wolf' ? 'wolf' : 'bandit';
    const sprite = drawWuxiaCharacter(this, x, y + 22, characterStyle);
    sprite.setScale(1.75);
    this.add.circle(x, y + 16, 72, color, 0).setStrokeStyle(2, color, 0.75);
    this.add.text(x, y + 112, name, { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '24px', color: '#e6d5b8', fontStyle: 'bold' }).setOrigin(0.5);
    const barY = y + 118;
    this.add.rectangle(x, barY, 260, 22, ART_COLORS.inkBlue).setStrokeStyle(1, ART_COLORS.stoneGray);
    const bar = this.add.rectangle(x - 130, barY, 260, 22, side === 'player' ? ART_COLORS.bambooGreen : ART_COLORS.cinnabar).setOrigin(0, 0.5);
    const hpText = this.add.text(x, barY + 28, '', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '16px', color: '#d6e1e2' }).setOrigin(0.5, 0);
    if (side === 'player') {
      this.playerSprite = sprite;
      this.playerHpBar = bar;
      this.playerHpText = hpText;
      this.playerMpText = this.add.text(x, barY + 50, '', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '16px', color: '#d6e1e2' }).setOrigin(0.5, 0);
      this.updatePlayerBars();
    } else {
      this.enemySprite = sprite;
      this.enemyHpBar = bar;
      this.enemyHpText = hpText;
      this.updateEnemyHp();
    }
  }

  private createActionButton(x: number, y: number, label: string, action: BattleAction): void {
    const button = this.add.rectangle(x, y, 190, 56, 0x334155).setInteractive({ useHandCursor: true });
    const text = this.add.text(x, y, label, { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '17px', color: '#f8fafc', fontStyle: 'bold' }).setOrigin(0.5);
    styleButton(button, text, () => this.chooseAction(action));
  }

  private chooseAction(action: BattleAction): void {
    if (this.busy || this.resultOpen) return;
    if (this.playerStunTurns > 0) {
      this.busy = true;
      this.playerStunTurns -= 1;
      this.logText.setText('你被眩晕，无法行动。');
      this.time.delayedCall(650, () => this.enemyTurn());
      return;
    }
    if (action === 'run') {
      this.busy = true;
      this.logText.setText('你施展身法，暂时甩开了山贼。');
      this.time.delayedCall(650, () => this.finishBattle('已撤退', false));
      return;
    }
    if (action === 'defend') {
      this.busy = true;
      this.defending = true;
      this.logText.setText('你摆出防御架势，本回合受到的伤害降低。');
      this.time.delayedCall(650, () => this.enemyTurn());
      return;
    }
    if (action === 'attack') {
      this.busy = true;
      const damage = this.playerAttack + Phaser.Math.Between(0, 5);
      this.enemyHp = Math.max(0, this.enemyHp - damage);
      this.updateEnemyHp();
      this.logText.setText(`普通攻击命中山贼，造成 ${damage} 点伤害。`);
      this.playImpact(this.enemySprite, 0xffffff);
    } else {
      this.useSkill(action);
      return;
    }
    this.afterPlayerHit();
  }

  private useSkill(skillId: Exclude<BattleAction, 'attack' | 'defend' | 'run'>): void {
    const skill = SKILL_DEFINITIONS.find((item) => item.id === skillId);
    if (!skill || !this.playerSkills.includes(skillId)) {
      this.logText.setText(`尚未学习${skill?.name ?? '该技能'}，请在村庄按 L 学习。`);
      return;
    }
    const cooldown = this.cooldowns[skillId] ?? 0;
    if (cooldown > 0) {
      this.logText.setText(`${skill.name} 还需冷却 ${cooldown} 回合。`);
      return;
    }
    if (this.playerMp < skill.cost) {
      this.logText.setText(`内力不足，${skill.name} 需要 ${skill.cost} 点内力。`);
      return;
    }
    this.busy = true;
    this.playerMp -= skill.cost;
    this.cooldowns[skillId] = skill.cooldown;
    if (skill.effect === 'defenseBuff') {
      this.defenseBuffTurns = 2;
      this.logText.setText(`${skill.name}生效，接下来两回合防御提升。`);
    } else {
      const damage = Math.round(this.playerAttack * skill.power) + Phaser.Math.Between(2, 6);
      this.enemyHp = Math.max(0, this.enemyHp - damage);
      if (skill.effect === 'poison') this.enemyPoisonTurns = 2;
      this.logText.setText(skill.effect === 'poison'
        ? `${skill.name}命中山贼，造成 ${damage} 点伤害并施加中毒。`
        : `${skill.name}命中山贼，造成 ${damage} 点伤害。`);
      this.updateEnemyHp();
    }
    this.playImpact(this.enemySprite, skill.effect === 'poison' ? 0xa855f7 : 0xfbbf24);
    this.updatePlayerBars();
    this.afterPlayerHit();
  }

  private afterPlayerHit(): void {
    if (this.enemyHp <= 0) {
      this.finishBattle('战斗胜利', true);
      return;
    }
    this.time.delayedCall(650, () => this.enemyTurn());
  }

  private enemyTurn(): void {
    if (this.enemyPoisonTurns > 0) {
      this.enemyHp = Math.max(0, this.enemyHp - 4);
      this.enemyPoisonTurns -= 1;
      this.logText.setText('山贼受到中毒伤害 4 点。');
      this.updateEnemyHp();
      if (this.enemyHp <= 0) {
        this.finishBattle('战斗胜利', true);
        return;
      }
    }
    if (this.enemyStunTurns > 0) {
      this.enemyStunTurns -= 1;
      this.logText.setText('山贼处于眩晕状态，无法行动。');
      this.finishEnemyTurn();
      return;
    }
    const aiRoll = Phaser.Math.Between(1, 100);
    const ai = this.enemyDefinition.ai ?? {};
    const poisonChance = ai.poisonChance ?? 25;
    const stunChance = ai.stunChance ?? 10;
    if (aiRoll <= poisonChance) {
      this.playerPoisonTurns = ai.poisonTurns ?? 2;
      this.logText.setText(`${this.enemyDefinition.name ?? '敌人'}施放毒攻，你中毒了。`);
      this.playImpact(this.playerSprite, 0xa855f7);
      this.finishEnemyTurn();
      return;
    }
    if (aiRoll <= poisonChance + stunChance) {
      this.playerStunTurns = ai.stunTurns ?? 1;
      this.logText.setText(`${this.enemyDefinition.name ?? '敌人'}的重击让你陷入眩晕。`);
      this.playImpact(this.playerSprite, 0xfbbf24);
      this.finishEnemyTurn();
      return;
    }
    const defense = this.playerDefense + (this.defenseBuffTurns > 0 ? 6 : 0);
    const baseDamage = Math.max(1, Phaser.Math.Between(ai.minDamage ?? 8, ai.maxDamage ?? 14) - Math.floor(defense / 3));
    const damage = this.defending ? Math.ceil(baseDamage / 2) : baseDamage;
    this.playerHp = Math.max(0, this.playerHp - damage);
    this.updatePlayerBars();
    this.logText.setText(`山贼反击，造成 ${damage} 点伤害。`);
    this.playImpact(this.playerSprite, 0xef4444);
    this.defending = false;
    this.defenseBuffTurns = Math.max(0, this.defenseBuffTurns - 1);
    this.finishEnemyTurn();
  }

  private finishEnemyTurn(): void {
    if (this.playerPoisonTurns > 0) {
      const poisonDamage = this.enemyDefinition.ai?.poisonDamage ?? 3;
      this.playerHp = Math.max(0, this.playerHp - poisonDamage);
      this.playerPoisonTurns -= 1;
      this.logText.setText(`${this.logText.text} 你受到中毒伤害 ${poisonDamage} 点。`);
      this.updatePlayerBars();
    }
    Object.keys(this.cooldowns).forEach((id) => { this.cooldowns[id] = Math.max(0, this.cooldowns[id] - 1); });
    if (this.playerHp <= 0) {
      this.finishBattle('战斗失败', false);
      return;
    }
    this.busy = false;
    this.actionHint.setText('按 1-6 选择行动 · Esc 返回村庄');
    this.updateBattleStatus();
  }

  private playImpact(target: Phaser.GameObjects.Container | undefined, color: number): void {
    if (!target) return;
    const flash = this.add.circle(target.x, target.y, 62, color, 0.72).setDepth(10);
    this.tweens.add({ targets: [target, flash], scale: 1.25, alpha: 0.25, duration: 120, yoyo: true,
      onComplete: () => flash.destroy() });
  }

  private updateBattleStatus(): void {
    const effects: string[] = [];
    if (this.playerPoisonTurns > 0) effects.push(`中毒 ${this.playerPoisonTurns}`);
    if (this.playerStunTurns > 0) effects.push(`眩晕 ${this.playerStunTurns}`);
    if (this.defenseBuffTurns > 0) effects.push(`金钟罩 ${this.defenseBuffTurns}`);
    this.battleStatusText?.setText(effects.length > 0 ? `状态：${effects.join(' · ')}` : '状态：正常');
  }

  private updatePlayerBars(): void {
    const ratio = this.playerHp / this.playerMaxHp;
    this.playerHpBar?.setDisplaySize(260 * ratio, 22);
    this.playerHpText?.setText(`生命 ${this.playerHp} / ${this.playerMaxHp}`);
    this.playerMpText?.setText(`内力 ${this.playerMp} / ${this.playerMaxMp}`);
  }

  private updateEnemyHp(): void {
    const ratio = this.enemyHp / this.enemyMaxHp;
    this.enemyHpBar?.setDisplaySize(260 * ratio, 22);
    this.enemyHpText?.setText(`生命 ${this.enemyHp} / ${this.enemyMaxHp}`);
  }

  private returnToVillage(victory: boolean): void {
    this.scene.start(this.returnScene, {
      battleOutcome: victory ? 'victory' : 'defeat',
      playerHp: victory ? this.playerHp : 1,
      playerMp: this.playerMp,
      experience: victory ? resolveEnemyReward(this.registry.get('enemies'), this.enemyType).experience : 0,
      ...(victory && resolveEnemyReward(this.registry.get('enemies'), this.enemyType).questEvent ? { questEvent: resolveEnemyReward(this.registry.get('enemies'), this.enemyType).questEvent } : {}),
      areaId: this.areaId,
    });
  }

  private finishBattle(message: string, victory: boolean): void {
    this.resultOpen = true;
    this.busy = true;
    addPaperPanel(this, this.scale.width / 2, this.scale.height / 2, 620, 260, 0.98).setStrokeStyle(2, victory ? ART_COLORS.warmGold : ART_COLORS.mistWhite);
    this.add.text(this.scale.width / 2, this.scale.height / 2 - 86, message, { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '36px', color: victory ? '#d9a441' : '#d6e1e2', fontStyle: 'bold' }).setOrigin(0.5);
    const details = victory
      ? `战斗经验 +${resolveEnemyReward(this.registry.get('enemies'), this.enemyType).experience}\n任务事件将按敌人数据结算\n奖励将在返回村庄时写入存档`
      : '角色已经死亡\n本场战斗奖励不会发放\n返回村庄后生命值恢复至 1';
    this.add.text(this.scale.width / 2, this.scale.height / 2 - 5, details, { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '19px', color: '#d6e1e2', align: 'center' }).setOrigin(0.5);
    this.add.text(this.scale.width / 2, this.scale.height / 2 + 94, victory ? '按 Enter 返回村庄' : '按 R 重试 · 按 Enter 返回村庄', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '19px', color: '#d9a441' }).setOrigin(0.5);
    this.inputManager.createKey(this, 'confirm').once('down', () => this.returnToVillage(victory));
    if (!victory) this.inputManager.createKey(this, 'retry').once('down', () => {
      this.registry.set('battleRetried', true);
      this.scene.restart(this.battleData);
    });
  }
}
