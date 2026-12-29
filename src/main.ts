import Phaser from 'phaser';
import './style.css';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { VillageScene } from './scenes/VillageScene';
import { BattleScene } from './scenes/BattleScene';
import { MapScene } from './scenes/MapScene';
import { SettingsScene } from './scenes/SettingsScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-root',
  backgroundColor: '#0b1020',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1280,
    height: 720,
    min: {
      width: 960,
      height: 540,
    },
    expandParent: true,
    resizeInterval: 100,
  },
  render: {
    antialias: true,
    pixelArt: false,
    roundPixels: true,
  },
  scene: [BootScene, MenuScene, VillageScene, BattleScene, MapScene, SettingsScene],
};

const game = new Phaser.Game(config);
if (import.meta.env.DEV) {
  (window as Window & { __JY3_GAME__?: Phaser.Game }).__JY3_GAME__ = game;
}
game.events.once('ready', () => { game.canvas?.addEventListener('contextmenu', (event) => event.preventDefault()); });

