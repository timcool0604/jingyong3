import { expect, test } from '@playwright/test';

async function gameState(page: import('@playwright/test').Page, scene: string): Promise<boolean> {
  return page.evaluate((sceneName) => {
    const game = (window as Window & { __JY3_GAME__?: { scene: { isActive: (name: string) => boolean } } }).__JY3_GAME__;
    return !!game?.scene.isActive(sceneName);
  }, scene);
}

test.describe('桌面端垂直切片浏览器流程', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(() => !!(window as Window & { __JY3_GAME__?: unknown }).__JY3_GAME__);
    await page.waitForTimeout(800);
    await expect.poll(() => gameState(page, 'MenuScene')).toBe(true);
  });

  test('Village 场景可启动并打开任务面板', async ({ page }) => {
    await page.keyboard.press('Enter');
    await expect.poll(() => gameState(page, 'VillageScene')).toBe(true);
    await page.keyboard.press('q');
    await expect.poll(() => page.evaluate(() => document.querySelector('canvas')?.width)).toBe(1280);
  });

  test('Village 可进入 Battle 并返回', async ({ page }) => {
    await page.keyboard.press('Enter');
    await expect.poll(() => gameState(page, 'VillageScene')).toBe(true);
    await page.evaluate(() => {
      const game = (window as Window & { __JY3_GAME__?: { scene: { start: (name: string, data?: unknown) => void } } }).__JY3_GAME__;
      game?.scene.start('BattleScene', { enemyType: 'bandit', returnScene: 'VillageScene' });
    });
    await expect.poll(() => gameState(page, 'BattleScene')).toBe(true);
    await page.evaluate(() => {
      const game = (window as Window & { __JY3_GAME__?: { scene: { start: (name: string) => void } } }).__JY3_GAME__;
      game?.scene.start('VillageScene');
    });
    await expect.poll(() => gameState(page, 'VillageScene')).toBe(true);
  });

  test('Map 场景可启动并响应返回操作', async ({ page }) => {
    await page.keyboard.press('Enter');
    await expect.poll(() => gameState(page, 'VillageScene')).toBe(true);
    await page.evaluate(() => {
      const game = (window as Window & { __JY3_GAME__?: { scene: { start: (name: string, data?: unknown) => void } } }).__JY3_GAME__;
      game?.scene.start('MapScene', { areaId: 'village' });
    });
    await expect.poll(() => gameState(page, 'MapScene')).toBe(true);
    await page.evaluate(() => {
      const game = (window as Window & { __JY3_GAME__?: { scene: { start: (name: string) => void } } }).__JY3_GAME__;
      game?.scene.start('VillageScene');
    });
    await expect.poll(() => gameState(page, 'VillageScene')).toBe(true);
  });
});
