import { describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';
import { createCanvas, Image } from '@napi-rs/canvas';

describe('Phaser 场景集成', () => {
  it('在无头 Phaser 游戏中创建基础场景并运行生命周期', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost' });
    const globalObject = globalThis as typeof globalThis & Record<string, unknown>;
    globalObject.window = dom.window;
    globalObject.document = dom.window.document;
    globalObject.self = dom.window;
    globalObject.screen = { width: 1280, height: 720 };
    Object.defineProperty(globalObject, 'navigator', { value: dom.window.navigator, configurable: true });
    globalObject.Element = dom.window.Element;
    globalObject.HTMLElement = dom.window.HTMLElement;
    globalObject.HTMLVideoElement = dom.window.HTMLVideoElement;
    globalObject.HTMLAudioElement = dom.window.HTMLAudioElement;
    globalObject.HTMLImageElement = dom.window.HTMLImageElement;
    globalObject.Image = Image;
    dom.window.requestAnimationFrame = (callback: FrameRequestCallback) => setTimeout(() => callback(Date.now()), 0) as unknown as number;
    dom.window.cancelAnimationFrame = (id: number) => clearTimeout(id);
    dom.window.focus = () => undefined;
    dom.window.HTMLCanvasElement.prototype.getContext = function getContext(type: string): RenderingContext | null {
      const canvas = createCanvas(this.width || 1, this.height || 1);
      return canvas.getContext(type as '2d') as unknown as RenderingContext;
    };
    dom.window.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,';
    globalObject.HTMLCanvasElement = dom.window.HTMLCanvasElement;

    const [{ default: Phaser }, { MainScene }] = await Promise.all([import('phaser'), import('../src/scenes/MainScene')]);
    const game = new Phaser.Game({ type: Phaser.HEADLESS, width: 1280, height: 720, scene: [MainScene] });
    await new Promise((resolve) => setTimeout(resolve, 120));
    const scene = game.scene.getScene('MainScene') as MainScene;
    expect(game.scene.isActive('MainScene')).toBe(true);
    expect(scene.children.list.length).toBeGreaterThan(0);
    game.destroy(true);
    dom.window.close();
  });
});
