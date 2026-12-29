import Phaser from 'phaser';
import { DataLoader } from '../systems/DataLoader';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create(): void {
    void this.loadData();
  }

  private async loadData(): Promise<void> {
    try {
      const data = await DataLoader.loadAll();
      Object.entries(data).forEach(([key, value]) => this.registry.set(key, value));
    } catch (error) {
      console.warn('外部数据加载失败，将使用代码内默认数据。', error);
    }
    this.scene.start('MenuScene');
  }
}
