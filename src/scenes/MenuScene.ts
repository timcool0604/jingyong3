import Phaser from 'phaser';
import { InputManager } from '../systems/InputManager';

export class MenuScene extends Phaser.Scene {
  private readonly inputManager = new InputManager();
  constructor() {
    super('MenuScene');
  }

  create(): void {
    const { width, height } = this.scale;
    const centerX = width / 2;

    this.add.rectangle(centerX, height / 2, width, height, 0x0b1020);
    this.add.circle(centerX, height / 2 - 72, 130, 0x1e3a5f, 0.45);
    this.add.circle(centerX, height / 2 - 72, 90, 0x2563eb, 0.18);

    this.add.text(centerX, height / 2 - 165, '金庸群侠传3', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '56px',
      color: '#f8fafc',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.add.text(centerX, height / 2 - 102, '浏览器重制版 · 垂直切片', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '22px',
      color: '#93c5fd',
    }).setOrigin(0.5);

    const button = this.add.rectangle(centerX, height / 2 + 88, 260, 64, 0xd97706, 1)
      .setInteractive({ useHandCursor: true });
    const buttonText = this.add.text(centerX, height / 2 + 88, '进入村庄', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '26px',
      color: '#fff7ed',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    button.on('pointerover', () => button.setFillStyle(0xf59e0b));
    button.on('pointerout', () => button.setFillStyle(0xd97706));
    button.on('pointerdown', () => this.startVillage());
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
