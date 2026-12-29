import Phaser from 'phaser';
import { InputManager } from '../systems/InputManager';
import { styleButton } from '../systems/UiTheme';
import { ART_COLORS } from '../systems/ArtStyle';

export class MenuScene extends Phaser.Scene {
  private readonly inputManager = new InputManager();
  constructor() {
    super('MenuScene');
  }

  create(): void {
    const { width, height } = this.scale;
    const centerX = width / 2;

    this.add.rectangle(centerX, height / 2, width, height, ART_COLORS.inkBlue);
    const landscape = this.add.graphics();
    landscape.fillStyle(ART_COLORS.pineGreen, 0.85);
    landscape.fillTriangle(0, height, 260, height / 2 - 20, 560, height);
    landscape.fillTriangle(480, height, 790, height / 2 - 70, 1110, height);
    landscape.fillTriangle(940, height, 1140, height / 2 - 10, width, height);
    landscape.fillStyle(ART_COLORS.ferryBlue, 0.32);
    landscape.fillEllipse(centerX, height / 2 - 72, 680, 180);
    landscape.lineStyle(2, ART_COLORS.warmGold, 0.5);
    landscape.lineBetween(centerX - 220, height / 2 - 68, centerX + 230, height / 2 - 68);

    this.add.text(centerX, height / 2 - 165, '金庸群侠传3', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '56px',
      color: '#e6d5b8',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.add.text(centerX, height / 2 - 102, '浏览器重制版 · 垂直切片', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '22px',
      color: '#d6e1e2',
    }).setOrigin(0.5);

    const button = this.add.rectangle(centerX, height / 2 + 88, 260, 64, ART_COLORS.stoneGray, 1)
      .setStrokeStyle(2, ART_COLORS.warmGold)
      .setInteractive({ useHandCursor: true });
    const buttonText = this.add.text(centerX, height / 2 + 88, '进入村庄', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '26px',
      color: '#e6d5b8',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    styleButton(button, buttonText, () => this.startVillage());
    buttonText.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.startVillage());

    this.add.text(centerX, height - 58, '按 Enter 或点击按钮开始', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '18px',
      color: '#cbd5e1',
    }).setOrigin(0.5);
    const settings = this.add.text(centerX, height - 105, 'F1 桌面端设置', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '17px', color: '#cbd5e1' }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    settings.on('pointerdown', () => this.scene.start('SettingsScene'));
    this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.F1).on('down', () => this.scene.start('SettingsScene'));
    const errors = this.registry.get('errors') as string[] | undefined;
    if (errors && errors.length > 0) {
      this.add.text(centerX, height - 105, `数据提示：${errors[0]}`, { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '15px', color: '#fca5a5' }).setOrigin(0.5);
    }

    this.inputManager.createKey(this, 'confirm').on('down', () => this.startVillage());
  }

  private startVillage(): void {
    this.scene.start('VillageScene');
  }
}
