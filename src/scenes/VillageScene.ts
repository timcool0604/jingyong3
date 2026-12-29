import Phaser from 'phaser';
import { SaveManager, type SaveData } from '../save/SaveManager';
import { QUEST_IDS, QuestManager, type QuestSnapshot } from '../systems/QuestManager';
import { PlayerStateManager } from '../systems/PlayerState';
import { ShopManager, type ShopItem } from '../systems/ShopManager';
import { WorldManager, type AreaId, type WorldSnapshot } from '../systems/WorldManager';
import { DesktopSettings } from '../systems/DesktopSettings';
import { InputManager } from '../systems/InputManager';
import { resolveNpcDialogue } from '../systems/SceneDataResolver';
import { ART_COLORS, addGoldMarker, drawVillageBackdrop, drawWuxiaCharacter } from '../systems/ArtStyle';

type DirectionKeys = {
  up: Phaser.Input.Keyboard.Key;
  down: Phaser.Input.Keyboard.Key;
  left: Phaser.Input.Keyboard.Key;
  right: Phaser.Input.Keyboard.Key;
};

type VillageSceneData = {
  questEvent?: string;
  battleOutcome?: 'victory' | 'defeat';
  mapEvent?: string;
  areaId?: AreaId;
  playerHp?: number;
  playerMp?: number;
  experience?: number;
};

export class VillageScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Arc;
  private playerVisual?: Phaser.GameObjects.Container;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: DirectionKeys;
  private interactKey!: Phaser.Input.Keyboard.Key;
  private menuKey!: Phaser.Input.Keyboard.Key;
  private battleKey!: Phaser.Input.Keyboard.Key;
  private saveKey!: Phaser.Input.Keyboard.Key;
  private loadKey!: Phaser.Input.Keyboard.Key;
  private questKey!: Phaser.Input.Keyboard.Key;
  private inventoryKey!: Phaser.Input.Keyboard.Key;
  private equipKey!: Phaser.Input.Keyboard.Key;
  private armorKey!: Phaser.Input.Keyboard.Key;
  private healKey!: Phaser.Input.Keyboard.Key;
  private skillKey!: Phaser.Input.Keyboard.Key;
  private shopKey!: Phaser.Input.Keyboard.Key;
  private mapKey!: Phaser.Input.Keyboard.Key;
  private learnSkillKey!: Phaser.Input.Keyboard.Key;
  private learnSkillKey2!: Phaser.Input.Keyboard.Key;
  private learnSkillKey3!: Phaser.Input.Keyboard.Key;
  private statusText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private questText!: Phaser.GameObjects.Text;
  private readonly questManager = new QuestManager();
  private readonly playerState = new PlayerStateManager();
  private readonly shopManager = new ShopManager();
  private readonly inputManager = new InputManager();
  private readonly worldManager = new WorldManager();
  private questPanel?: Phaser.GameObjects.Rectangle;
  private questLogText?: Phaser.GameObjects.Text;
  private inventoryPanel?: Phaser.GameObjects.Rectangle;
  private inventoryText?: Phaser.GameObjects.Text;
  private skillPanel?: Phaser.GameObjects.Rectangle;
  private skillText?: Phaser.GameObjects.Text;
  private shopPanel?: Phaser.GameObjects.Rectangle;
  private shopText?: Phaser.GameObjects.Text;
  private mapPanel?: Phaser.GameObjects.Rectangle;
  private mapText?: Phaser.GameObjects.Text;
  private dialoguePanel?: Phaser.GameObjects.Rectangle;
  private dialogueName?: Phaser.GameObjects.Text;
  private dialogueText?: Phaser.GameObjects.Text;
  private dialoguePrompt?: Phaser.GameObjects.Text;
  private dialogueOpen = false;
  private dialogueStep = 0;
  private currentDialogue: string[] = [];
  private obstacles: Phaser.Geom.Rectangle[] = [];
  private readonly npc = { x: 790, y: 360, name: '村口老人' };
  private readonly bandit = { x: 1000, y: 360, name: '山贼' };
  private readonly ferry = { x: 1120, y: 360, name: '渡口船夫' };
  private dialogueQuestId?: string;
  private readonly dialogue = [
    '年轻人，欢迎来到青石村。江湖的路，从这里开始。',
    '往东走是渡口，往西走是山道。先熟悉脚下的路吧。',
    '按 E 可以再次和我交谈，按 Esc 可以回到主菜单。',
  ];

  constructor() {
    super('VillageScene');
  }

  create(data: VillageSceneData = {}): void {
    DesktopSettings.apply(this.scale);
    this.questManager.loadDefinitions(this.registry.get('quests'));
    this.worldManager.loadDefinitions(this.registry.get('maps'));
    this.playerState.loadSkillDefinitions(this.registry.get('skills'));
    this.playerState.loadCharacterData(this.registry.get('characters'), this.registry.get('items'));
    this.shopManager.loadData(this.registry.get('shop'), this.registry.get('items'));
    const { width, height } = this.scale;
    const centerX = width / 2;
    const centerY = height / 2;

    this.drawVillage(width, height, centerX, centerY);
    this.createPlayer(centerX - 210, centerY + 115);
    this.createNpc();
    this.createBandit();
    this.createFerry();

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = { up: this.inputManager.createKey(this, 'up'), down: this.inputManager.createKey(this, 'down'), left: this.inputManager.createKey(this, 'left'), right: this.inputManager.createKey(this, 'right') };
    this.interactKey = this.inputManager.createKey(this, 'interact');
    this.menuKey = this.inputManager.createKey(this, 'cancel');
    this.battleKey = this.inputManager.createKey(this, 'battle');
    this.saveKey = this.inputManager.createKey(this, 'save');
    this.loadKey = this.inputManager.createKey(this, 'load');
    this.questKey = this.inputManager.createKey(this, 'quest');
    this.inventoryKey = this.inputManager.createKey(this, 'inventory');
    this.equipKey = this.inputManager.createKey(this, 'equipWeapon');
    this.armorKey = this.inputManager.createKey(this, 'equipArmor');
    this.healKey = this.inputManager.createKey(this, 'heal');
    this.skillKey = this.inputManager.createKey(this, 'skills');
    this.shopKey = this.inputManager.createKey(this, 'shop');
    this.mapKey = this.inputManager.createKey(this, 'map');
    this.learnSkillKey = this.inputManager.createKey(this, 'learn1');
    this.learnSkillKey2 = this.inputManager.createKey(this, 'learn2');
    this.learnSkillKey3 = this.inputManager.createKey(this, 'learn3');

    this.add.text(32, 24, '青石村', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '32px',
      color: '#fff7ed',
      fontStyle: 'bold',
    });
    this.add.text(34, 66, '垂直切片 · 村庄探索', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '17px',
      color: '#fed7aa',
    });

    this.statusText = this.add.text(32, height - 40, '状态：探索中', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '16px',
      color: '#dcfce7',
    });
    this.hintText = this.add.text(width - 32, height - 40, '方向键/WASD 移动 · E 交互 · S 商店 · I 背包 · Q 任务 · F5 保存', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '16px',
      color: '#e2e8f0',
    }).setOrigin(1, 0);
    this.questText = this.add.text(width - 32, 28, this.questManager.getDisplayText(), {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '18px',
      color: '#fde68a',
      backgroundColor: '#1f2937cc',
      padding: { x: 10, y: 7 },
    }).setOrigin(1, 0);
    if (this.sys.game.device.input.touch) this.createTouchControls();
    this.input.on('wheel', (_pointer: Phaser.Input.Pointer, _objects: Phaser.GameObjects.GameObject[], _dx: number, dy: number) => {
      const current = DesktopSettings.getZoom();
      DesktopSettings.setZoom(dy > 0 ? Math.max(1, current - 0.25) : Math.min(1.5, current + 0.25));
      DesktopSettings.apply(this.scale);
    });
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => { if (pointer.rightButtonDown()) this.closeTopPanel(); });

    void this.loadGame(data.questEvent, data.playerHp, data.experience, data.playerMp, data.battleOutcome, data.mapEvent, data.areaId);
  }

  update(): void {
    if (Phaser.Input.Keyboard.JustDown(this.mapKey)) {
      this.toggleMapPanel();
      return;
    }
    if (this.mapPanel) {
      const selectVillage = Phaser.Input.Keyboard.JustDown(this.learnSkillKey);
      const selectForest = Phaser.Input.Keyboard.JustDown(this.learnSkillKey2);
      const selectFerry = Phaser.Input.Keyboard.JustDown(this.learnSkillKey3);
      if (selectVillage || selectForest || selectFerry) this.enterArea(selectVillage ? 'village' : selectForest ? 'forest' : 'ferry');
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.shopKey)) {
      this.toggleShop();
      return;
    }
    if (this.shopPanel) {
      const buyOne = Phaser.Input.Keyboard.JustDown(this.learnSkillKey);
      const buyTwo = Phaser.Input.Keyboard.JustDown(this.learnSkillKey2);
      const buyThree = Phaser.Input.Keyboard.JustDown(this.learnSkillKey3);
      if (buyOne || buyTwo || buyThree) {
        this.buyShopItem(buyOne ? 0 : buyTwo ? 1 : 2);
      }
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.inventoryKey)) {
      this.toggleInventory();
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.skillKey)) {
      this.toggleSkillPanel();
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.questKey)) {
      this.toggleQuestLog();
      return;
    }
    const learnOne = Phaser.Input.Keyboard.JustDown(this.learnSkillKey);
    const learnTwo = Phaser.Input.Keyboard.JustDown(this.learnSkillKey2);
    const learnThree = Phaser.Input.Keyboard.JustDown(this.learnSkillKey3);
    if (this.skillPanel && (learnOne || learnTwo || learnThree)) {
      const skillId = learnOne ? 'taizu_changquan' : learnTwo ? 'iron_palm' : 'golden_bell';
      if (this.playerState.learnSkill(skillId)) {
        this.statusText.setText(`状态：已学习${this.playerState.getSkill(skillId)?.name ?? '技能'}`);
        this.renderSkillPanel();
        void this.saveGame();
      }
      return;
    }
    const equipWeapon = Phaser.Input.Keyboard.JustDown(this.equipKey);
    const equipArmor = Phaser.Input.Keyboard.JustDown(this.armorKey);
    if (this.inventoryPanel && (equipWeapon || equipArmor)) {
      const equipped = equipWeapon ? this.playerState.equipBest('weapon') : this.playerState.equipBest('armor');
      if (equipped) {
        this.statusText.setText(`状态：已装备${equipped.name}`);
        this.renderInventoryPanel();
      }
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.healKey)) {
      if (this.playerState.useHealingHerb()) {
        this.statusText.setText('状态：使用金疮药，生命恢复');
        void this.saveGame();
      } else {
        this.statusText.setText('状态：当前无法使用金疮药');
      }
      return;
    }
    if (this.questPanel || this.inventoryPanel || this.skillPanel) return;
    if (Phaser.Input.Keyboard.JustDown(this.saveKey)) {
      void this.saveGame();
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.loadKey)) {
      void this.loadGame();
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.menuKey)) {
      this.scene.start('MenuScene');
      return;
    }

    if (this.dialogueOpen) {
      if (Phaser.Input.Keyboard.JustDown(this.interactKey)) this.advanceDialogue();
      return;
    }

    this.movePlayer();

    const npcDistance = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.npc.x, this.npc.y);
    const banditDistance = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.bandit.x, this.bandit.y);
    const ferryDistance = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.ferry.x, this.ferry.y);
    if (ferryDistance < 105 && this.questManager.get(QUEST_IDS.ferryLetter)?.status === 'active') {
      this.hintText.setText('按 E 向渡口船夫送信 · S 商店 · I 背包 · Q 任务');
      if (Phaser.Input.Keyboard.JustDown(this.interactKey)) this.completeFerryQuest();
    } else if (banditDistance < 105) {
      this.hintText.setText('按 E 与山贼交战 · B 战斗 · S 商店 · I 背包 · Q 任务');
      if (Phaser.Input.Keyboard.JustDown(this.interactKey) || Phaser.Input.Keyboard.JustDown(this.battleKey)) this.startBattle();
    } else if (npcDistance < 92) {
      this.hintText.setText('按 E 与村口老人交谈 · S 商店 · I 背包 · Q 任务');
      if (Phaser.Input.Keyboard.JustDown(this.interactKey)) this.openDialogue();
    } else {
      this.hintText.setText('方向键/WASD 移动 · E 交互 · B 战斗 · S 商店 · I 背包 · Q 任务');
      if (Phaser.Input.Keyboard.JustDown(this.battleKey)) this.startBattle();
    }
  }

  private drawVillage(width: number, height: number, centerX: number, centerY: number): void {
    drawVillageBackdrop(this, width, height, centerX, centerY);

    this.createHouse(centerX - 360, centerY - 145, '铁匠铺', ART_COLORS.woodBrown);
    this.createHouse(centerX + 225, centerY - 145, '客栈', ART_COLORS.darkWood);
    this.createHouse(centerX - 65, centerY - 168, '村长家', 0x8b674f);

    this.createTree(110, 170);
    this.createTree(1130, 160);
    this.createTree(1080, 580);
    this.createTree(170, 570);

    this.obstacles = [
      new Phaser.Geom.Rectangle(centerX - 410, centerY - 205, 190, 130),
      new Phaser.Geom.Rectangle(centerX + 175, centerY - 205, 190, 130),
      new Phaser.Geom.Rectangle(centerX - 100, centerY - 228, 200, 108),
      new Phaser.Geom.Rectangle(70, 130, 80, 80),
      new Phaser.Geom.Rectangle(1090, 120, 80, 80),
      new Phaser.Geom.Rectangle(1040, 540, 80, 80),
      new Phaser.Geom.Rectangle(130, 530, 80, 80),
    ];
  }

  private createHouse(x: number, y: number, label: string, color: number): void {
    this.add.rectangle(x, y, 190, 130, color).setStrokeStyle(3, ART_COLORS.darkWood, 0.9);
    this.add.triangle(x, y - 82, x - 112, y - 35, x, y - 112, x + 112, y - 35, ART_COLORS.darkWood);
    this.add.rectangle(x, y + 15, 34, 58, ART_COLORS.inkBlue).setStrokeStyle(2, ART_COLORS.warmGold, 0.7);
    this.add.rectangle(x - 62, y + 4, 28, 25, ART_COLORS.ricePaper, 0.65).setStrokeStyle(2, ART_COLORS.darkWood);
    this.add.rectangle(x + 62, y + 4, 28, 25, ART_COLORS.ricePaper, 0.65).setStrokeStyle(2, ART_COLORS.darkWood);
    this.add.text(x, y - 10, label, {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '18px',
      color: '#e6d5b8',
      backgroundColor: '#132238cc',
      padding: { x: 8, y: 4 },
    }).setOrigin(0.5);
  }

  private createTree(x: number, y: number): void {
    this.add.rectangle(x, y + 34, 16, 62, ART_COLORS.darkWood);
    this.add.rectangle(x - 17, y + 23, 8, 46, ART_COLORS.woodBrown).setAngle(-12);
    this.add.rectangle(x + 18, y + 19, 8, 50, ART_COLORS.woodBrown).setAngle(14);
    this.add.circle(x, y - 14, 38, ART_COLORS.pineGreen);
    this.add.circle(x - 28, y + 10, 27, ART_COLORS.bambooGreen);
    this.add.circle(x + 28, y + 10, 27, ART_COLORS.bambooGreen);
    this.add.circle(x - 8, y - 30, 17, ART_COLORS.mistWhite, 0.18);
  }

  private createPlayer(x: number, y: number): void {
    this.player = this.add.circle(x, y, 22, ART_COLORS.warmGold, 0);
    this.playerVisual = drawWuxiaCharacter(this, x, y, 'hero');
    this.add.text(x, y + 34, '少侠', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '15px',
      color: '#e6d5b8',
      backgroundColor: '#132238cc',
      padding: { x: 5, y: 2 },
    }).setOrigin(0.5);
    addGoldMarker(this, x + 30, y - 45, '✦');
  }

  private createNpc(): void {
    drawWuxiaCharacter(this, this.npc.x, this.npc.y, 'elder');
    this.add.text(this.npc.x, this.npc.y + 38, this.npc.name, {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '15px',
      color: '#e6d5b8',
      backgroundColor: '#132238cc',
      padding: { x: 5, y: 2 },
    }).setOrigin(0.5);
    addGoldMarker(this, this.npc.x + 31, this.npc.y - 45, '?');
  }

  private createBandit(): void {
    drawWuxiaCharacter(this, this.bandit.x, this.bandit.y, 'bandit');
    this.add.text(this.bandit.x, this.bandit.y + 39, this.bandit.name, {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '15px',
      color: '#e6d5b8',
      backgroundColor: '#132238cc',
      padding: { x: 5, y: 2 },
    }).setOrigin(0.5);
    addGoldMarker(this, this.bandit.x + 31, this.bandit.y - 45, '!');
  }

  private createFerry(): void {
    this.add.ellipse(this.ferry.x, this.ferry.y + 27, 100, 18, ART_COLORS.shadow, 0.3);
    this.add.rectangle(this.ferry.x, this.ferry.y + 20, 72, 28, ART_COLORS.woodBrown).setStrokeStyle(2, ART_COLORS.darkWood);
    this.add.triangle(this.ferry.x - 22, this.ferry.y + 5, this.ferry.x - 4, this.ferry.y - 31, this.ferry.x + 14, this.ferry.y + 5, ART_COLORS.ricePaper, 0.8);
    drawWuxiaCharacter(this, this.ferry.x, this.ferry.y - 15, 'ferry');
    this.add.text(this.ferry.x, this.ferry.y + 44, this.ferry.name, {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '15px',
      color: '#e6d5b8',
      backgroundColor: '#132238cc',
      padding: { x: 5, y: 2 },
    }).setOrigin(0.5);
    addGoldMarker(this, this.ferry.x + 31, this.ferry.y - 60, '↗');
  }
  private movePlayer(): void {
    let x = 0;
    let y = 0;
    if (this.cursors.left.isDown || this.wasd.left.isDown) x -= 1;
    if (this.cursors.right.isDown || this.wasd.right.isDown) x += 1;
    if (this.cursors.up.isDown || this.wasd.up.isDown) y -= 1;
    if (this.cursors.down.isDown || this.wasd.down.isDown) y += 1;
    if (x === 0 && y === 0) return;

    const length = Math.hypot(x, y);
    const nextX = Phaser.Math.Clamp(this.player.x + (x / length) * 4, 56, this.scale.width - 56);
    const nextY = Phaser.Math.Clamp(this.player.y + (y / length) * 4, 116, this.scale.height - 88);
    const playerBounds = new Phaser.Geom.Circle(nextX, nextY, 22);
    if (this.obstacles.some((obstacle) => Phaser.Geom.Intersects.CircleToRectangle(playerBounds, obstacle))) return;

    this.player.setPosition(nextX, nextY);
    this.playerVisual?.setPosition(nextX, nextY);
    this.statusText.setText(`状态：探索中  X ${Math.round(nextX)}  Y ${Math.round(nextY)}`);
  }

  private moveBy(dx: number, dy: number): void {
    const length = Math.hypot(dx, dy);
    const nextX = Phaser.Math.Clamp(this.player.x + (dx / length) * 22, 56, this.scale.width - 56);
    const nextY = Phaser.Math.Clamp(this.player.y + (dy / length) * 22, 116, this.scale.height - 88);
    const body = new Phaser.Geom.Circle(nextX, nextY, 22);
    if (!this.obstacles.some((obstacle) => Phaser.Geom.Intersects.CircleToRectangle(body, obstacle))) {
      this.player.setPosition(nextX, nextY);
      this.playerVisual?.setPosition(nextX, nextY);
    }
  }

  private createTouchControls(): void {
    const make = (x: number, y: number, label: string, action: () => void): void => {
      const button = this.add.text(x, y, label, { fontFamily: 'sans-serif', fontSize: '24px', color: '#fff', backgroundColor: '#0f172acc', padding: { x: 14, y: 9 } }).setOrigin(0.5).setScrollFactor(0).setInteractive();
      button.on('pointerdown', action);
    };
    const bottom = this.scale.height - 118;
    make(82, bottom, '◀', () => this.moveBy(-1, 0));
    make(150, bottom - 48, '▲', () => this.moveBy(0, -1));
    make(150, bottom + 48, '▼', () => this.moveBy(0, 1));
    make(218, bottom, '▶', () => this.moveBy(1, 0));
    make(this.scale.width - 100, bottom, '交互', () => this.interactKey && this.interactKey.emit('down'));
  }

  private async saveGame(): Promise<void> {
    const data: SaveData = {
      version: 1,
      dataVersion: 1,
      scene: 'VillageScene',
      savedAt: new Date().toISOString(),
      player: { x: this.player.x, y: this.player.y },
      quests: this.questManager.snapshot(),
      playerProgress: this.questManager.getProgress(),
      playerState: this.playerState.getSnapshot(),
      world: this.worldManager.snapshot(),
    };
    await SaveManager.save(data);
    this.statusText.setText(`状态：已保存 ${new Date(data.savedAt).toLocaleTimeString()}`);
  }

  private async loadGame(questEvent?: string, playerHp?: number, experience?: number, playerMp?: number, battleOutcome?: 'victory' | 'defeat', mapEvent?: string, areaId?: AreaId): Promise<void> {
    const data = await SaveManager.load();
    if (data && data.version === 1 && data.scene === 'VillageScene') {
      this.questManager.restore(data.quests as QuestSnapshot | undefined, data.playerProgress);
      this.playerState.restore(data.playerState ?? {
        gold: data.playerProgress?.gold ?? 0,
        reputation: data.playerProgress?.reputation ?? 0,
      });
      this.worldManager.restore(data.world as WorldSnapshot | undefined);
      const x = Phaser.Math.Clamp(data.player.x, 56, this.scale.width - 56);
      const y = Phaser.Math.Clamp(data.player.y, 116, this.scale.height - 88);
      const playerBounds = new Phaser.Geom.Circle(x, y, 22);
      if (!this.obstacles.some((obstacle) => Phaser.Geom.Intersects.CircleToRectangle(playerBounds, obstacle))) {
        this.player.setPosition(x, y);
        this.playerVisual?.setPosition(x, y);
      }
      this.statusText.setText(`状态：已读档 ${new Date(data.savedAt).toLocaleTimeString()}`);
    } else if (!questEvent) {
      this.statusText.setText('状态：探索中');
    }
    if (typeof playerHp === 'number') this.playerState.setHp(playerHp);
    if (typeof playerMp === 'number') this.playerState.setMp(playerMp);
    if (typeof experience === 'number') this.applyExperience(experience);
    if (battleOutcome === 'defeat') this.statusText.setText('状态：角色死亡，已恢复 1 点生命');
    if (areaId) this.worldManager.markVisited(areaId);
    if (questEvent) {
      const result = this.questManager.applyEvent(questEvent);
      if (result) {
        this.playerState.addGold(result.reward.gold);
        this.playerState.addReputation(result.reward.reputation);
        this.applyExperience(result.reward.experience);
        if (result.reward.item) this.playerState.addItem(result.reward.item);
        this.updateQuestText();
        this.statusText.setText(`状态：完成「${result.quest.title}」，获得 ${result.reward.gold} 金、声望 +${result.reward.reputation}`);
        await this.saveGame();
      }
    } else {
      this.updateQuestText();
    }
    const unlockChanged = this.worldManager.updateUnlocks(this.questManager);
    if (mapEvent && this.worldManager.applyEvent(mapEvent)) {
      if (mapEvent === 'forest_herb_found') this.playerState.addItem({ id: 'healing_herb', name: '金疮药', quantity: 1, type: 'consumable', heal: 25 });
      this.statusText.setText(mapEvent === 'forest_herb_found' ? '状态：采集完成，获得金疮药' : '状态：地图事件完成');
      await this.saveGame();
    }
    if (unlockChanged) await this.saveGame();
    if (battleOutcome === 'defeat') await this.saveGame();
  }
  private startBattle(): void {
    this.scene.start('BattleScene', {
      returnScene: 'VillageScene',
      playerStats: this.playerState.getCombatStats(),
      skills: this.playerState.getSnapshot().skills,
    });
  }

  private toggleMapPanel(): void {
    if (this.mapPanel) {
      this.mapPanel.destroy();
      this.mapText?.destroy();
      this.mapPanel = undefined;
      this.mapText = undefined;
      return;
    }
    this.worldManager.updateUnlocks(this.questManager);
    this.mapPanel = this.add.rectangle(this.scale.width / 2, this.scale.height / 2, 760, 390, 0x0f172a, 0.97).setStrokeStyle(2, 0x38bdf8);
    this.mapText = this.add.text(this.scale.width / 2 - 330, this.scale.height / 2 - 160, '', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '20px', color: '#f8fafc', lineSpacing: 12 });
    const areas = this.worldManager.getAreas();
    const lines = areas.map((area, index) => `${index + 1}. ${area.name} · ${this.worldManager.canEnter(area.id) ? '已解锁' : '未解锁'}`);
    this.mapText.setText(['世界地图', '', ...lines, '', '按 1-3 进入区域 · 按 M 关闭'].join('\n'));
  }

  private closeTopPanel(): void {
    if (this.shopPanel) { this.toggleShop(); return; }
    if (this.inventoryPanel) { this.toggleInventory(); return; }
    if (this.skillPanel) { this.toggleSkillPanel(); return; }
    if (this.questPanel) { this.toggleQuestLog(); }
  }

  private enterArea(areaId: AreaId): void {
    if (!this.worldManager.canEnter(areaId)) {
      this.statusText.setText('状态：该区域尚未解锁');
      return;
    }
    this.worldManager.markVisited(areaId);
    void this.saveGame();
    if (areaId === 'village') {
      this.toggleMapPanel();
      return;
    }
    this.scene.start('MapScene', { areaId });
  }

  private openDialogue(): void {
    const available = this.questManager.getAvailableQuests()[0];
    const statuses: Record<string, string> = {};
    [QUEST_IDS.banditProblem, QUEST_IDS.ferryLetter].forEach((id) => { statuses[id] = this.questManager.get(id)?.status ?? 'missing'; });
    const branch = resolveNpcDialogue(this.registry.get('npcs'), 'village_elder', statuses);
    this.dialogueQuestId = branch?.questId ?? available?.id;
    this.currentDialogue = branch?.lines ?? ['多谢少侠出手相助，青石村又恢复了往日的安宁。'];
    this.dialogueOpen = true;
    this.dialogueStep = 0;
    this.dialoguePanel = this.add.rectangle(this.scale.width / 2, this.scale.height - 144, this.scale.width - 110, 168, 0x111827, 0.96)
      .setStrokeStyle(2, 0xf59e0b);
    this.dialogueName = this.add.text(78, this.scale.height - 214, this.npc.name, {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '22px',
      color: '#fbbf24',
      fontStyle: 'bold',
    });
    this.dialogueText = this.add.text(78, this.scale.height - 174, this.currentDialogue[0], {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '21px',
      color: '#f8fafc',
      wordWrap: { width: this.scale.width - 230 },
    });
    this.dialoguePrompt = this.add.text(this.scale.width - 78, this.scale.height - 74, 'E 继续', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '17px',
      color: '#fcd34d',
    }).setOrigin(1, 0.5);
    this.hintText.setVisible(false);
  }

  private advanceDialogue(): void {
    this.dialogueStep += 1;
    if (this.dialogueStep >= this.currentDialogue.length) {
      if (this.dialogueQuestId && this.questManager.accept(this.dialogueQuestId)) {
        const quest = this.questManager.getDefinition(this.dialogueQuestId);
        this.updateQuestText();
        void this.saveGame();
        this.statusText.setText(`状态：已接受任务“${quest?.title ?? ''}”`);
      }
      this.closeDialogue();
      return;
    }
    this.dialogueText?.setText(this.currentDialogue[this.dialogueStep]);
  }

  private updateQuestText(): void {
    this.questText?.setText(this.questManager.getDisplayText());
  }

  private completeFerryQuest(): void {
    const result = this.questManager.applyEvent('letter_delivered');
    if (!result) return;
    this.playerState.addGold(result.reward.gold);
    this.playerState.addReputation(result.reward.reputation);
    this.applyExperience(result.reward.experience);
    if (result.reward.item) this.playerState.addItem(result.reward.item);
    this.updateQuestText();
    this.statusText.setText(`状态：完成「${result.quest.title}」，获得 ${result.reward.gold} 金、声望 +${result.reward.reputation}`);
    void this.saveGame();
  }

  private applyExperience(amount: number): void {
    const levels = this.playerState.addExperience(amount);
    if (levels > 0) {
      const state = this.playerState.getSnapshot();
      this.statusText.setText(`状态：获得 ${amount} 经验，升级到 ${state.level} 级，获得 ${levels} 技能点`);
    }
  }

  private toggleQuestLog(): void {
    if (this.questPanel) {
      this.questPanel.destroy();
      this.questLogText?.destroy();
      this.questPanel = undefined;
      this.questLogText = undefined;
      return;
    }
    const progress = this.playerState.getSnapshot();
    this.questPanel = this.add.rectangle(this.scale.width / 2, this.scale.height / 2, 700, 420, 0x0f172a, 0.97)
      .setStrokeStyle(2, 0xfbbf24);
    this.questLogText = this.add.text(this.scale.width / 2 - 300, this.scale.height / 2 - 170, [
      '任务日志',
      '',
      ...this.questManager.getLogLines(),
      '',
      `等级：${progress.level}    经验：${progress.experience}/${progress.experienceToNext}`,
      `金钱：${progress.gold}    声望：${progress.reputation}`,
      '',
      '按 Q 关闭任务日志',
    ].join('\n'), {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '20px',
      color: '#f8fafc',
      lineSpacing: 12,
    });
  }

  private toggleInventory(): void {
    if (this.inventoryPanel) {
      this.inventoryPanel.destroy();
      this.inventoryText?.destroy();
      this.inventoryPanel = undefined;
      this.inventoryText = undefined;
      return;
    }
    this.inventoryPanel = this.add.rectangle(this.scale.width / 2, this.scale.height / 2, 700, 460, 0x0f172a, 0.97)
      .setStrokeStyle(2, 0x60a5fa);
    this.inventoryText = this.add.text(this.scale.width / 2 - 300, this.scale.height / 2 - 190, '', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '20px',
      color: '#f8fafc',
      lineSpacing: 12,
    });
    this.renderInventoryPanel();
  }

  private renderInventoryPanel(): void {
    if (!this.inventoryText) return;
    const base = this.playerState.getStats();
    const combat = this.playerState.getCombatStats();
    const progress = this.playerState.getSnapshot();
    this.inventoryText.setText([
      '角色与背包',
      '',
      `生命：${base.hp}/${base.maxHp}    内力：${base.mp}/${base.maxMp}`,
      `攻击：${combat.attack}（基础 ${base.attack}）`,
      `防御：${combat.defense}（基础 ${base.defense}）`,
      `金币：${progress.gold}    声望：${progress.reputation}`,
      '',
      '装备',
      `武器：${progress.equipment.weapon ?? '无'}`,
      `护甲：${progress.equipment.armor ?? '无'}`,
      '',
      '背包',
      ...this.playerState.getInventoryLines(),
      '',
      '按 K 装备最佳武器 · 按 J 装备最佳护甲 · 按 H 使用金疮药 · 按 I 关闭',
    ].join('\n'));
  }

  private toggleShop(): void {
    if (this.shopPanel) {
      this.shopPanel.destroy();
      this.shopText?.destroy();
      this.shopPanel = undefined;
      this.shopText = undefined;
      return;
    }
    this.shopPanel = this.add.rectangle(this.scale.width / 2, this.scale.height / 2, 760, 420, 0x0f172a, 0.97)
      .setStrokeStyle(2, 0xf59e0b);
    this.shopText = this.add.text(this.scale.width / 2 - 330, this.scale.height / 2 - 175, '', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '20px',
      color: '#f8fafc',
      lineSpacing: 12,
    });
    this.renderShop();
  }

  private renderShop(): void {
    if (!this.shopText) return;
    const state = this.playerState.getSnapshot();
    const lines = this.shopManager.getItems().map((item, index) => {
      const owned = state.inventory.find((entry) => entry.id === item.id)?.quantity ?? 0;
      const bought = state.purchaseHistory[item.id] ?? 0;
      const bonus = item.attack ? `攻击 +${item.attack}` : item.defense ? `防御 +${item.defense}` : `恢复 ${item.heal} 生命`;
      return `${index + 1}. ${item.name} · ${item.price} 金 · ${bonus} · 已拥有 ${owned} · 已购买 ${bought}`;
    });
    this.shopText.setText([
      '青石村商店',
      '',
      `当前金币：${state.gold}`,
      '',
      ...lines,
      '',
      '按 1-3 购买对应物品 · 按 S 关闭',
    ].join('\n'));
  }

  private buyShopItem(index: number): void {
    const item = this.shopManager.getItems()[index] as ShopItem | undefined;
    if (!item) return;
    if (!this.playerState.purchase(item)) {
      this.statusText.setText(`状态：金币不足，无法购买${item.name}`);
      return;
    }
    this.statusText.setText(`状态：已购买${item.name}`);
    this.renderShop();
    void this.saveGame();
  }

  private toggleSkillPanel(): void {
    if (this.skillPanel) {
      this.skillPanel.destroy();
      this.skillText?.destroy();
      this.skillPanel = undefined;
      this.skillText = undefined;
      return;
    }
    this.skillPanel = this.add.rectangle(this.scale.width / 2, this.scale.height / 2, 700, 360, 0x0f172a, 0.97)
      .setStrokeStyle(2, 0xc084fc);
    this.skillText = this.add.text(this.scale.width / 2 - 300, this.scale.height / 2 - 145, '', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '20px',
      color: '#f8fafc',
      lineSpacing: 12,
    });
    this.renderSkillPanel();
  }

  private renderSkillPanel(): void {
    if (!this.skillText) return;
    const state = this.playerState.getSnapshot();
    this.skillText.setText([
      '武功与技能',
      '',
      `等级：${state.level}`,
      `经验：${state.experience}/${state.experienceToNext}`,
      `技能点：${state.skillPoints}`,
      '',
      ...this.playerState.getSkillLines(),
      '',
      '按 1 学习太祖长拳 · 按 2 学习铁砂掌 · 按 3 学习金钟罩 · 按 L 关闭',
    ].join('\n'));
  }

  private closeDialogue(): void {
    this.dialogueOpen = false;
    this.dialoguePanel?.destroy();
    this.dialogueName?.destroy();
    this.dialogueText?.destroy();
    this.dialoguePrompt?.destroy();
    this.dialoguePanel = undefined;
    this.dialogueName = undefined;
    this.dialogueText = undefined;
    this.dialoguePrompt = undefined;
    this.hintText.setVisible(true);
  }
}



