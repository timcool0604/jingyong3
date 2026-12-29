import Phaser from 'phaser';
import { AREA_DEFINITIONS, WorldManager, type AreaId } from '../systems/WorldManager';
import { getCollisionRects, type TiledMapData } from '../systems/TiledImporter';
import { DesktopSettings } from '../systems/DesktopSettings';
import { InputManager } from '../systems/InputManager';
import { advanceEnemyRespawn, resolveMapEnemySpawn } from '../systems/SceneDataResolver';

type MapSceneData = { areaId?: AreaId; battleOutcome?: 'victory' | 'defeat'; enemyType?: string };

export class MapScene extends Phaser.Scene {
  private areaId: AreaId = 'village';
  private player!: Phaser.GameObjects.Arc;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: { up: Phaser.Input.Keyboard.Key; down: Phaser.Input.Keyboard.Key; left: Phaser.Input.Keyboard.Key; right: Phaser.Input.Keyboard.Key };
  private interactKey!: Phaser.Input.Keyboard.Key;
  private exitKey!: Phaser.Input.Keyboard.Key;
  private statusText!: Phaser.GameObjects.Text;
  private eventMarker?: Phaser.GameObjects.Arc;
  private eventUsed = false;
  private readonly inputManager = new InputManager();
  private collisionRects: Phaser.Geom.Rectangle[] = [];
  private enemy?: Phaser.GameObjects.Arc;
  private enemyType = '';
  private enemyRespawnRemaining = 0;
  private enemyRespawnText?: Phaser.GameObjects.Text;
  private lastRespawnTick = 0;

  constructor() { super('MapScene'); }

  init(data: MapSceneData = {}): void {
    this.areaId = data.areaId ?? 'village';
  }

  preload(): void {
    const mapIndex = this.registry.get('maps') as Record<string, { path?: string }> | undefined;
    this.load.tilemapTiledJSON(`map-${this.areaId}`, mapIndex?.[this.areaId]?.path ?? `assets/maps/${this.areaId}.json`);
    this.load.svg('world_tiles', 'assets/maps/world_tiles.svg', { width: 128, height: 128 });
  }

  create(data: MapSceneData = {}): void {
    DesktopSettings.apply(this.scale);
    const mapIndex = this.registry.get('maps');
    const worldConfig = new WorldManager();
    worldConfig.loadDefinitions(mapIndex);
    this.areaId = data.areaId ?? 'village';
    const area = AREA_DEFINITIONS.find((entry) => entry.id === this.areaId) ?? AREA_DEFINITIONS[0];
    const { width, height } = this.scale;
    const colors: Record<AreaId, number> = { village: 0x79a95a, forest: 0x285c38, ferry: 0x3b82a6 };
    this.add.rectangle(width / 2, height / 2, width, height, colors[this.areaId]);
    const tilemap = this.make.tilemap({ key: `map-${this.areaId}` });
    const tileset = tilemap.addTilesetImage('world_tiles', 'world_tiles');
    if (tileset) tilemap.createLayer('ground', tileset, 0, 0);
    const decorations = tilemap.getObjectLayer('decorations');
    decorations?.objects.forEach((object) => {
      if (object.type === 'entrance') {
        const objectX = object.x ?? 0;
        const objectY = object.y ?? 0;
        this.add.rectangle(objectX + (object.width ?? 0) / 2, objectY + (object.height ?? 0) / 2, object.width ?? 80, object.height ?? 80, 0xfbbf24, 0.22)
          .setStrokeStyle(2, 0xfef3c7);
        this.add.text(objectX + (object.width ?? 0) / 2, objectY + (object.height ?? 0) / 2, '入口', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '16px', color: '#fffbeb' }).setOrigin(0.5);
      }
    });
    this.add.rectangle(width / 2, height / 2 + 55, width - 120, height - 180, 0xc7a66a, 0.35);
    this.add.text(38, 28, area.name, { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '34px', color: '#f8fafc', fontStyle: 'bold' });
    this.add.text(40, 76, area.description, { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '18px', color: '#e0f2fe' });
    this.add.text(width - 40, 38, '区域场景', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '17px', color: '#dbeafe' }).setOrigin(1, 0.5);

    this.player = this.add.circle(width / 2, height / 2 + 80, 22, 0xf59e0b);
    this.add.circle(width / 2, height / 2 + 75, 11, 0xfef3c7).setAlpha(0.8);
    if (area.eventId) {
      this.eventMarker = this.add.circle(width / 2 + 210, height / 2 + 20, 26, 0xfbbf24);
      this.add.text(width / 2 + 210, height / 2 + 61, area.eventName ?? '事件', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '15px', color: '#fffbeb', backgroundColor: '#78350faa', padding: { x: 5, y: 3 } }).setOrigin(0.5);
    }
    this.statusText = this.add.text(40, height - 42, '状态：探索中', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '16px', color: '#f0fdf4' });
    this.add.text(width - 40, height - 42, '方向键/WASD 移动 · E 触发事件 · Esc 返回村庄', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '16px', color: '#eff6ff' }).setOrigin(1, 0);
    this.loadTiledCollision();
    const spawn = resolveMapEnemySpawn(this.registry.get('maps'), this.areaId);
    if (this.areaId !== 'village' && data.battleOutcome === 'victory' && data.enemyType && spawn) {
      this.enemyType = data.enemyType;
      this.enemyRespawnRemaining = spawn.respawnTurns ?? 3;
      this.lastRespawnTick = this.time.now;
      this.enemyRespawnText = this.add.text(width / 2 - 210, height / 2 + 62, `敌人将在 ${this.enemyRespawnRemaining} 秒后出现`, { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '15px', color: '#fde68a', backgroundColor: '#451a03aa', padding: { x: 5, y: 3 } }).setOrigin(0.5);
    } else if (this.areaId !== 'village') {
      const activeSpawn = spawn ?? { enemyType: this.areaId === 'forest' ? 'forest_wolf' : 'ferry_pirate', x: width / 2 - 210, y: height / 2 + 10 };
      this.spawnEnemy(activeSpawn.enemyType, activeSpawn.x, activeSpawn.y);
    }
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = { up: this.inputManager.createKey(this, 'up'), down: this.inputManager.createKey(this, 'down'), left: this.inputManager.createKey(this, 'left'), right: this.inputManager.createKey(this, 'right') };
    this.interactKey = this.inputManager.createKey(this, 'interact');
    this.exitKey = this.inputManager.createKey(this, 'cancel');
    if (this.sys.game.device.input.touch) this.createTouchControls();
    this.input.on('wheel', (_pointer: Phaser.Input.Pointer, _objects: Phaser.GameObjects.GameObject[], _dx: number, dy: number) => {
      const current = DesktopSettings.getZoom();
      DesktopSettings.setZoom(dy > 0 ? Math.max(1, current - 0.25) : Math.min(1.5, current + 0.25));
      DesktopSettings.apply(this.scale);
    });
  }

  update(): void {
    this.updateEnemyRespawn();
    if (Phaser.Input.Keyboard.JustDown(this.exitKey)) {
      this.scene.start('VillageScene', { areaId: this.areaId });
      return;
    }
    this.movePlayer();
    if (this.enemy && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.enemy.x, this.enemy.y) < 80) {
      this.statusText.setText('按 B 与区域敌人战斗');
      if (Phaser.Input.Keyboard.JustDown(this.interactKey)) this.scene.start('BattleScene', { returnScene: 'MapScene', enemyType: this.enemyType, areaId: this.areaId });
    }
    if (this.eventMarker && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.eventMarker.x, this.eventMarker.y) < 75) {
      this.statusText.setText('按 E 触发地图事件');
      if (Phaser.Input.Keyboard.JustDown(this.interactKey) && !this.eventUsed) {
        this.eventUsed = true;
        this.eventMarker.setFillStyle(0x94a3b8);
        this.statusText.setText('地图事件已触发，按 Esc 返回村庄');
        this.scene.start('VillageScene', { areaId: this.areaId, mapEvent: this.areaId === 'forest' ? 'forest_herb_found' : 'ferry_waypoint_found' });
      }
    }
  }

  private spawnEnemy(enemyType: string, x: number, y: number): void {
    const enemyData = (this.registry.get('enemies') as Record<string, { name?: string; color?: number }> | undefined)?.[enemyType];
    this.enemyType = enemyType;
    this.enemy = this.add.circle(x, y, 25, enemyData?.color ?? 0x7c2d12);
    this.add.text(x, y + 38, enemyData?.name ?? enemyType, { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '15px', color: '#fff7ed' }).setOrigin(0.5);
  }

  private updateEnemyRespawn(): void {
    if (this.enemy || this.enemyRespawnRemaining <= 0) return;
    const now = this.time.now;
    if (now - this.lastRespawnTick < 1000) return;
    const elapsed = now - this.lastRespawnTick;
    this.lastRespawnTick = now;
    this.enemyRespawnRemaining = advanceEnemyRespawn(this.enemyRespawnRemaining, elapsed);
    if (this.enemyRespawnRemaining <= 0) {
      const spawn = resolveMapEnemySpawn(this.registry.get('maps'), this.areaId);
      if (spawn) this.spawnEnemy(spawn.enemyType, spawn.x, spawn.y);
      this.enemyRespawnText?.destroy();
      this.enemyRespawnText = undefined;
    } else this.enemyRespawnText?.setText(`敌人将在 ${this.enemyRespawnRemaining} 秒后出现`);
  }

  private movePlayer(): void {
    let x = 0; let y = 0;
    if (this.cursors.left.isDown || this.wasd.left.isDown) x -= 1;
    if (this.cursors.right.isDown || this.wasd.right.isDown) x += 1;
    if (this.cursors.up.isDown || this.wasd.up.isDown) y -= 1;
    if (this.cursors.down.isDown || this.wasd.down.isDown) y += 1;
    if (x === 0 && y === 0) return;
    const length = Math.hypot(x, y);
    const nextX = Phaser.Math.Clamp(this.player.x + (x / length) * 4, 60, this.scale.width - 60);
    const nextY = Phaser.Math.Clamp(this.player.y + (y / length) * 4, 125, this.scale.height - 85);
    const body = new Phaser.Geom.Circle(nextX, nextY, 22);
    if (this.collisionRects.some((rect) => Phaser.Geom.Intersects.CircleToRectangle(body, rect))) return;
    this.player.setPosition(nextX, nextY);
  }

  private moveBy(dx: number, dy: number): void {
    const length = Math.hypot(dx, dy);
    const nextX = Phaser.Math.Clamp(this.player.x + (dx / length) * 22, 60, this.scale.width - 60);
    const nextY = Phaser.Math.Clamp(this.player.y + (dy / length) * 22, 125, this.scale.height - 85);
    const body = new Phaser.Geom.Circle(nextX, nextY, 22);
    if (!this.collisionRects.some((rect) => Phaser.Geom.Intersects.CircleToRectangle(body, rect))) this.player.setPosition(nextX, nextY);
  }

  private createTouchControls(): void {
    const make = (x: number, y: number, label: string, action: () => void): void => {
      const button = this.add.text(x, y, label, { fontFamily: 'sans-serif', fontSize: '24px', color: '#fff', backgroundColor: '#0f172acc', padding: { x: 14, y: 9 } }).setOrigin(0.5).setInteractive();
      button.on('pointerdown', action);
    };
    const bottom = this.scale.height - 118;
    make(82, bottom, '◀', () => this.moveBy(-1, 0));
    make(150, bottom - 48, '▲', () => this.moveBy(0, -1));
    make(150, bottom + 48, '▼', () => this.moveBy(0, 1));
    make(218, bottom, '▶', () => this.moveBy(1, 0));
    make(this.scale.width - 100, bottom, '交互', () => this.interactKey.emit('down'));
  }

  private async loadTiledCollision(): Promise<void> {
    const response = await fetch(`./assets/maps/${this.areaId}.json`);
    const map = await response.json() as TiledMapData;
    this.collisionRects = getCollisionRects(map);
  }
}
