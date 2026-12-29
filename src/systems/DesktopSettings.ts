import Phaser from 'phaser';
export class DesktopSettings {
  static getZoom(): number {
    const value = Number(window.localStorage.getItem('jy3-desktop-zoom'));
    return [1, 1.25, 1.5].includes(value) ? value : 1;
  }
  static setZoom(value: number): void { window.localStorage.setItem('jy3-desktop-zoom', String(value)); }
  static apply(scale: Phaser.Scale.ScaleManager): void { scale.setZoom(this.getZoom()); }
}

