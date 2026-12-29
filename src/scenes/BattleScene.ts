import Phaser from 'phaser';
import type { PlayerStats } from '../systems/PlayerState';

type BattleAction = 'attack' | 'skill' | 'defend' | 'run';

type BattleData = {
  returnScene?: string;
  playerStats?: PlayerStats;
  skills?: string[];
};

export class BattleScene extends Phaser.Scene {
  private playerHp = 100;
  private playerMaxHp = 100;
  private enemyHp = 82;
  private enemyMaxHp = 82;
  private playerHpBar!: Phaser.GameObjects.Rectangle;
  private enemyHpBar!: Phaser.GameObjects.Rectangle;
  private playerHpText!: Phaser.GameObjects.Text;
  private enemyHpText!: Phaser.GameObjects.Text;
  private logText!: Phaser.GameObjects.Text;
  private actionHint!: Phaser.GameObjects.Text;
  private busy = false;
  private defending = false;
  private resultOpen = false;
  private readonly returnScene = 'VillageScene';
  private playerAttack = 14;
  private playerDefense = 8;
  private playerSkills: string[] = [];

  constructor() {
    super('BattleScene');
  }

  create(data: BattleData = {}): void {
    const { width, height } = this.scale;
    if (data.playerStats) {
      this.playerHp = data.playerStats.hp;
      this.playerMaxHp = data.playerStats.maxHp;
      this.playerAttack = data.playerStats.attack;
      this.playerDefense = data.playerStats.defense;
    }
    this.playerSkills = data.skills ?? [];

    this.add.rectangle(width / 2, height / 2, width, height, 0x172033);
    this.add.rectangle(width / 2, 235, width - 84, 340, 0x243b53);
    this.add.rectangle(width / 2, 520, width - 84, 220, 0x111827);

    this.add.text(42, 26, '战斗 · 青石村外', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '32px',
      color: '#f8fafc',
      fontStyle: 'bold',
    });
    this.add.text(width - 42, 38, `攻击 ${this.playerAttack} · 防御 ${this.playerDefense}`, {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '17px',
      color: '#93c5fd',
    }).setOrigin(1, 0.5);

    this.createFighter(width * 0.26, 245, '少侠', 0xf59e0b, 'player');
    this.createFighter(width * 0.74, 245, '山贼', 0xdc2626, 'enemy');

    this.logText = this.add.text(68, 490, '山贼拦住了去路。请选择行动。', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '20px',
      color: '#e2e8f0',
      wordWrap: { width: width - 136 },
    });

    this.createActionButton(150, 610, '1  普通攻击', 'attack');
    this.createActionButton(420, 610, '2  太祖长拳', 'skill');
    this.createActionButton(690, 610, '3  防御', 'defend');
    this.createActionButton(960, 610, '4  撤退', 'run');

    this.actionHint = this.add.text(width / 2, height - 34, '按 1-4 选择行动 · Esc 返回村庄', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '16px',
      color: '#cbd5e1',
    }).setOrigin(0.5);

    this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ONE).on('down', () => this.chooseAction('attack'));
    this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.TWO).on('down', () => this.chooseAction('skill'));
    this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.THREE).on('down', () => this.chooseAction('defend'));
    this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.FOUR).on('down', () => this.chooseAction('run'));
    this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ESC).on('down', () => {
      if (!this.resultOpen) this.scene.start(this.returnScene, { playerHp: this.playerHp });
    });
  }

  private createFighter(x: number, y: number, name: string, color: number, side: 'player' | 'enemy'): void {
    this.add.circle(x, y, 58, color, 0.95);
    this.add.circle(x, y - 12, 27, 0xfff7ed, 0.75);
    this.add.text(x, y + 80, name, {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '24px',
      color: '#f8fafc',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    const barX = side === 'player' ? x - 130 : x - 130;
    const barY = y + 118;
    this.add.rectangle(x, barY, 260, 22, 0x0f172a).setStrokeStyle(1, 0x64748b);
    const bar = this.add.rectangle(barX, barY, 260, 22, side === 'player' ? 0x22c55e : 0xef4444).setOrigin(0, 0.5);
    const hpText = this.add.text(x, barY + 28, '', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '16px',
      color: '#e2e8f0',
    }).setOrigin(0.5, 0);

    if (side === 'player') {
      this.playerHpBar = bar;
      this.playerHpText = hpText;
      this.updatePlayerHp();
    } else {
      this.enemyHpBar = bar;
      this.enemyHpText = hpText;
      this.updateEnemyHp();
    }
  }

  private createActionButton(x: number, y: number, label: string, action: BattleAction): void {
    const button = this.add.rectangle(x, y, 220, 56, 0x334155).setInteractive({ useHandCursor: true });
    const text = this.add.text(x, y, label, {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '19px',
      color: '#f8fafc',
      fontStyle: 'bold',
    }).setOrigin(0.5);
    button.on('pointerover', () => button.setFillStyle(0x475569));
    button.on('pointerout', () => button.setFillStyle(0x334155));
    button.on('pointerdown', () => this.chooseAction(action));
    text.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.chooseAction(action));
  }

  private chooseAction(action: BattleAction): void {
    if (this.busy || this.resultOpen) return;
    this.busy = true;
    this.actionHint.setText('行动处理中…');

    if (action === 'run') {
      this.logText.setText('你施展身法，暂时甩开了山贼。');
      this.time.delayedCall(650, () => this.finishBattle('已撤退', false));
      return;
    }

    if (action === 'skill' && !this.playerSkills.includes('taizu_changquan')) {
      this.logText.setText('你还没有学习太祖长拳。请先在村庄按 L 打开技能面板。');
      this.busy = false;
      this.actionHint.setText('按 1-4 选择行动 · Esc 返回村庄');
      return;
    }

    if (action === 'defend') {
      this.defending = true;
      this.logText.setText('你摆出防御架势，本回合受到的伤害降低。');
    } else {
      const damage = action === 'skill'
        ? this.playerAttack + Phaser.Math.Between(6, 12)
        : this.playerAttack + Phaser.Math.Between(0, 5);
      this.enemyHp = Math.max(0, this.enemyHp - damage);
      this.updateEnemyHp();
      this.logText.setText(action === 'skill' ? `太祖长拳命中山贼，造成 ${damage} 点伤害。` : `普通攻击命中山贼，造成 ${damage} 点伤害。`);
    }

    if (this.enemyHp <= 0) {
      this.time.delayedCall(650, () => this.finishBattle('战斗胜利', true));
      return;
    }

    this.time.delayedCall(650, () => this.enemyTurn());
  }

  private enemyTurn(): void {
    const baseDamage = Math.max(1, Phaser.Math.Between(8, 14) - Math.floor(this.playerDefense / 3));
    const damage = this.defending ? Math.ceil(baseDamage / 2) : baseDamage;
    this.playerHp = Math.max(0, this.playerHp - damage);
    this.updatePlayerHp();
    this.logText.setText(`山贼反击，造成 ${damage} 点伤害。`);
    this.defending = false;

    if (this.playerHp <= 0) {
      this.time.delayedCall(650, () => this.finishBattle('战斗失败', false));
      return;
    }

    this.busy = false;
    this.actionHint.setText('按 1-4 选择行动 · Esc 返回村庄');
  }

  private updatePlayerHp(): void {
    const ratio = this.playerHp / this.playerMaxHp;
    this.playerHpBar?.setDisplaySize(260 * ratio, 22);
    this.playerHpText?.setText(`生命 ${this.playerHp} / ${this.playerMaxHp}`);
  }

  private updateEnemyHp(): void {
    const ratio = this.enemyHp / this.enemyMaxHp;
    this.enemyHpBar?.setDisplaySize(260 * ratio, 22);
    this.enemyHpText?.setText(`生命 ${this.enemyHp} / ${this.enemyMaxHp}`);
  }

  private returnToVillage(victory: boolean): void {
    this.scene.start(this.returnScene, {
      ...(victory ? { questEvent: 'bandit_defeated' } : {}),
      playerHp: this.playerHp,
      experience: victory ? 40 : 0,
    });
  }

  private finishBattle(message: string, victory: boolean): void {
    this.resultOpen = true;
    this.busy = true;
    this.add.rectangle(this.scale.width / 2, this.scale.height / 2, 520, 190, 0x0f172a, 0.97)
      .setStrokeStyle(2, victory ? 0xfbbf24 : 0x94a3b8);
    this.add.text(this.scale.width / 2, this.scale.height / 2 - 35, message, {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '36px',
      color: victory ? '#fbbf24' : '#e2e8f0',
      fontStyle: 'bold',
    }).setOrigin(0.5);
    this.add.text(this.scale.width / 2, this.scale.height / 2 + 30, '按 Enter 返回村庄', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '20px',
      color: '#cbd5e1',
    }).setOrigin(0.5);
    this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER).once('down', () => this.returnToVillage(victory));
  }
}


