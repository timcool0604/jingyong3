import Phaser from 'phaser';
import { DesktopSettings } from '../systems/DesktopSettings';
import { InputManager } from '../systems/InputManager';

export class SettingsScene extends Phaser.Scene {
  private inputManager = new InputManager();
  private text!: Phaser.GameObjects.Text;
  private editing?: string;
  private notice = '';
  private resetPending = false;
  constructor() { super('SettingsScene'); }
  create(): void {
    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, width, height, 0x0b1020);
    this.add.text(width / 2, 90, '桌面端设置', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '38px', color: '#f8fafc', fontStyle: 'bold' }).setOrigin(0.5);
    this.text = this.add.text(width / 2 - 320, 160, '', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '20px', color: '#e2e8f0', lineSpacing: 10 });
    this.add.text(width / 2, height - 90, '1/2/3 设置缩放 · R 恢复快捷键 · Esc 返回菜单', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '18px', color: '#fcd34d' }).setOrigin(0.5);
    this.refresh();
    this.inputManager.createKey(this, 'zoom1').on('down', () => this.setZoom(1));
    this.inputManager.createKey(this, 'zoom2').on('down', () => this.setZoom(1.25));
    this.inputManager.createKey(this, 'zoom3').on('down', () => this.setZoom(1.5));
    this.inputManager.createKey(this, 'resetBindings').on('down', () => this.requestReset());
    this.inputManager.createKey(this, 'cancel').on('down', () => this.scene.start('MenuScene'));
    this.input.keyboard!.on('keydown', (event: KeyboardEvent) => {
      if (!this.editing || ['F1', 'Escape'].includes(event.key)) return;
      const error = this.inputManager.set(this.editing as never, event.key);
      this.notice = error ?? `已设置为 ${event.key.toUpperCase()}`;
      if (!error) this.editing = undefined;
      this.refresh();
    });
    this.input.on('wheel', (_pointer: Phaser.Input.Pointer, _gameObjects: Phaser.GameObjects.GameObject[], _dx: number, dy: number) => {
      const values = [1, 1.25, 1.5];
      const current = values.indexOf(DesktopSettings.getZoom());
      DesktopSettings.setZoom(values[Math.max(0, Math.min(values.length - 1, current + (dy > 0 ? -1 : 1)))]);
      DesktopSettings.apply(this.scale);
      this.refresh();
    });
    const exportButton = this.add.text(width / 2 + 80, height - 125, '导出配置', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '18px', color: '#bfdbfe', backgroundColor: '#1e3a8a', padding: { x: 12, y: 8 } }).setInteractive({ useHandCursor: true });
    exportButton.on('pointerdown', () => this.exportConfig());
    const importButton = this.add.text(width / 2 - 210, height - 125, '导入配置', { fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '18px', color: '#bfdbfe', backgroundColor: '#1e3a8a', padding: { x: 12, y: 8 } }).setInteractive({ useHandCursor: true });
    importButton.on('pointerdown', () => this.importConfig());
    [exportButton, importButton].forEach((button) => { button.on('pointerover', () => button.setColor('#fef3c7')); button.on('pointerout', () => button.setColor('#bfdbfe')); });
  }
  private setZoom(value: number): void { DesktopSettings.setZoom(value); DesktopSettings.apply(this.scale); this.refresh(); }
  private refresh(): void {
    const bindings = this.inputManager.getAll();
    this.text.setText(['当前窗口缩放：' + `${DesktopSettings.getZoom() * 100}%`, '', '快捷键（点击动作后按新按键）', ...this.inputManager.actions().map((action) => `${this.inputManager.label(action)}：${bindings[action]}`), '', this.editing ? `正在设置：${this.inputManager.label(this.editing as never)}` : '滚轮调整缩放 · F10 恢复默认', this.resetPending ? '再次按 F10 确认恢复默认' : '', this.notice].join('\n'));
    this.inputManager.actions().forEach((action, index) => {
      const y = 222 + index * 27;
      const hit = this.add.rectangle(640, y, 520, 27, 0x000000, 0).setInteractive();
      hit.once('pointerdown', () => { this.editing = action; this.refresh(); });
    });
  }

  private requestReset(): void {
    if (!this.resetPending) { this.resetPending = true; this.notice = '恢复默认会覆盖当前快捷键'; this.refresh(); return; }
    this.inputManager.reset(); this.resetPending = false; this.notice = '已恢复默认快捷键'; this.refresh();
  }

  private exportConfig(): void {
    const blob = new Blob([this.inputManager.exportConfig()], { type: 'application/json' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'jy3-keybindings.json'; link.click(); URL.revokeObjectURL(link.href);
    this.notice = '快捷键配置已导出'; this.refresh();
  }

  private importConfig(): void {
    const input = document.createElement('input'); input.type = 'file'; input.accept = 'application/json';
    input.onchange = () => { const file = input.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => { this.notice = this.inputManager.importConfig(String(reader.result)) ?? '快捷键配置已导入'; this.refresh(); }; reader.readAsText(file); };
    input.click();
  }
}
