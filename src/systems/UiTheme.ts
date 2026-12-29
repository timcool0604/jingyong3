import Phaser from 'phaser';

export const UI_COLORS = { panel: 0x0f172a, button: 0x334155, hover: 0x475569, accent: 0xf59e0b, text: '#f8fafc', muted: '#cbd5e1' };

export function styleButton(button: Phaser.GameObjects.Rectangle, label: Phaser.GameObjects.Text, callback: () => void): void {
  button.setInteractive({ useHandCursor: true });
  button.on('pointerover', () => { button.setFillStyle(UI_COLORS.hover); label.setColor('#fef3c7'); });
  button.on('pointerout', () => { button.setFillStyle(UI_COLORS.button); label.setColor(UI_COLORS.text); });
  button.on('pointerdown', () => { button.setScale(0.96); callback(); });
  button.on('pointerup', () => button.setScale(1));
}
