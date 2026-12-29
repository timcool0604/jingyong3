import Phaser from 'phaser';
import { ART_COLORS } from './ArtStyle';

export const UI_COLORS = {
  panel: ART_COLORS.inkBlue,
  button: ART_COLORS.stoneGray,
  hover: ART_COLORS.bambooGreen,
  accent: ART_COLORS.warmGold,
  text: '#e6d5b8',
  muted: '#d6e1e2',
};

export function styleButton(button: Phaser.GameObjects.Rectangle, label: Phaser.GameObjects.Text, callback: () => void): void {
  button.setInteractive({ useHandCursor: true });
  button.on('pointerover', () => { button.setFillStyle(UI_COLORS.hover); button.setStrokeStyle(2, UI_COLORS.accent); label.setColor('#e6d5b8'); });
  button.on('pointerout', () => { button.setFillStyle(UI_COLORS.button); label.setColor(UI_COLORS.text); });
  button.on('pointerdown', () => { button.setScale(0.96); button.setFillStyle(UI_COLORS.accent); callback(); });
  button.on('pointerup', () => { button.setScale(1); button.setFillStyle(UI_COLORS.hover); });
}
