import Phaser from 'phaser';
import { DesktopSettings } from '../systems/DesktopSettings';
import { InputManager } from '../systems/InputManager';

export class SettingsScene extends Phaser.Scene {
  private inputManager = new InputManager();
  private text!: Phaser.GameObjects.Text;
  constructor() { super('SettingsScene'); }
  create(): void {
    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, width, height, 0x0b1020);
    this.add.text(width / 2, 90, '桌面端设置', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '38px', color: '#f8fafc', fontStyle: 'bold' }).setOrigin(0.5);
    this.text = this.add.text(width / 2 - 320, 160, '', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '20px', color: '#e2e8f0', lineSpacing: 10 });
    this.add.text(width / 2, height - 90, '1/2/3 设置缩放 · R 恢复快捷键 · Esc 返回菜单', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '18px', color: '#fcd34d' }).setOrigin(0.5);
    this.refresh();
    this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ONE).on('down', () => this.setZoom(1));
    this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.TWO).on('down', () => this.setZoom(1.25));
    this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.THREE).on('down', () => this.setZoom(1.5));
    this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.R).on('down', () => { this.inputManager.reset(); this.refresh(); });
    this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ESC).on('down', () => this.scene.start('MenuScene'));
  }
  private setZoom(value: number): void { DesktopSettings.setZoom(value); DesktopSettings.apply(this.scale); this.refresh(); }
  private refresh(): void {
    const bindings = this.inputManager.getAll();
    this.text.setText(['当前窗口缩放：' + `${DesktopSettings.getZoom() * 100}%`, '', '快捷键', `移动：${bindings.up}/${bindings.left}/${bindings.down}/${bindings.right}`, `交互：${bindings.interact}  战斗：${bindings.battle}`, `任务：${bindings.quest}  背包：${bindings.inventory}  技能：${bindings.skills}`, `商店：${bindings.shop}  地图：${bindings.map}`, `保存：${bindings.save}  读档：${bindings.load}`].join('\n'));
  }
}
