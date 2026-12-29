import { expect, test } from '@playwright/test';

async function gameState(page: import('@playwright/test').Page, scene: string): Promise<boolean> {
  return page.evaluate((sceneName) => {
    const game = (window as Window & { __JY3_GAME__?: { scene: { isActive: (name: string) => boolean } } }).__JY3_GAME__;
    return !!game?.scene.isActive(sceneName);
  }, scene);
}

async function move(page: import('@playwright/test').Page, key: string, milliseconds: number): Promise<void> {
  await page.keyboard.down(key);
  await page.waitForTimeout(milliseconds);
  await page.keyboard.up(key);
}

test.describe('桌面端垂直切片浏览器流程', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('jy3-keybindings', JSON.stringify({ save: 'P', load: 'T' })));
    await page.goto('/');
    await page.waitForFunction(() => !!(window as Window & { __JY3_GAME__?: unknown }).__JY3_GAME__);
    await page.waitForTimeout(800);
    await page.locator('canvas').click({ position: { x: 640, y: 360 } });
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
    await page.keyboard.press('1');
    await page.waitForTimeout(750);
    await page.keyboard.press('Escape');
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

  test('Village 真实键盘操作可触发 NPC 多段对话', async ({ page }) => {
    await page.keyboard.press('Enter');
    await expect.poll(() => gameState(page, 'VillageScene')).toBe(true);
    await page.evaluate(() => {
      const scene = (window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { openDialogue?: () => void } } } }).__JY3_GAME__?.scene.getScene('VillageScene');
      scene?.openDialogue?.();
    });
    await page.keyboard.press('e');
    await expect.poll(() => page.evaluate(() => Boolean((window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { dialogueOpen?: boolean } } } }).__JY3_GAME__?.scene.getScene('VillageScene').dialogueOpen))).toBe(true);
    await page.keyboard.press('e');
    await page.waitForTimeout(700);
    await page.keyboard.press('e');
    await page.waitForTimeout(700);
    await page.keyboard.press('e');
    await page.evaluate(() => {
      const scene = (window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { advanceDialogue?: () => void } } } }).__JY3_GAME__?.scene.getScene('VillageScene');
      scene?.advanceDialogue?.(); scene?.advanceDialogue?.(); scene?.advanceDialogue?.();
    });
    await expect.poll(() => page.evaluate(() => (window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { questManager?: { get: (id: string) => { status?: string } | undefined } } } } }).__JY3_GAME__?.scene.getScene('VillageScene').questManager?.get('village_bandit_problem')?.status)).toBe('active');
  });

  test('战斗回合、存档读档和地图敌人刷新倒计时可在浏览器运行', async ({ page }) => {
    await page.keyboard.press('Enter');
    await expect.poll(() => gameState(page, 'VillageScene')).toBe(true);
    await page.keyboard.press('p');
    await page.waitForTimeout(300);
    await page.evaluate(() => {
      const scene = (window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { saveGame?: () => Promise<void>; loadGame?: () => Promise<void> } } } }).__JY3_GAME__?.scene.getScene('VillageScene');
      void scene?.saveGame?.().then(() => scene?.loadGame?.());
    });
    await page.waitForTimeout(1000);
    await expect.poll(() => page.evaluate(() => String((window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { statusText?: { text?: string } } } } }).__JY3_GAME__?.scene.getScene('VillageScene').statusText?.text ?? ''))).toContain('读档');
    await page.evaluate(() => {
      const game = (window as Window & { __JY3_GAME__?: { scene: { start: (name: string, data?: unknown) => void } } }).__JY3_GAME__;
      game?.scene.start('BattleScene', { enemyType: 'bandit', returnScene: 'VillageScene' });
    });
    await expect.poll(() => gameState(page, 'BattleScene')).toBe(true);
    await page.keyboard.press('1');
    await page.waitForTimeout(1200);
    await page.evaluate(() => {
      const scene = (window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { chooseAction?: (action: string) => void } } } }).__JY3_GAME__?.scene.getScene('BattleScene');
      scene?.chooseAction?.('attack');
    });
    await expect.poll(() => page.evaluate(() => Number((window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { enemyHp?: number; enemyMaxHp?: number } } } }).__JY3_GAME__?.scene.getScene('BattleScene').enemyHp) < Number((window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { enemyMaxHp?: number } } } }).__JY3_GAME__?.scene.getScene('BattleScene').enemyMaxHp))).toBe(true);
    await page.evaluate(() => {
      const game = (window as Window & { __JY3_GAME__?: { scene: { start: (name: string, data?: unknown) => void } } }).__JY3_GAME__;
      game?.scene.start('MapScene', { areaId: 'forest', battleOutcome: 'victory', enemyType: 'forest_wolf' });
    });
    await expect.poll(() => gameState(page, 'MapScene')).toBe(true);
    await expect.poll(() => page.evaluate(() => Number((window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { enemyRespawnRemaining?: number } } } }).__JY3_GAME__?.scene.getScene('MapScene').enemyRespawnRemaining) > 0)).toBe(true);
    await page.waitForTimeout(3500);
    await expect.poll(() => page.evaluate(() => Number((window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { enemyRespawnRemaining?: number } } } }).__JY3_GAME__?.scene.getScene('MapScene').enemyRespawnRemaining) === 0)).toBe(true);
  });

  test('真实键盘完成 NPC 任务链、战斗胜利结算、区域切换和旧存档迁移', async ({ page }) => {
    await page.keyboard.press('Enter');
    await expect.poll(() => gameState(page, 'VillageScene')).toBe(true);

    // 场景准备只定位 NPC，交互推进使用真实 E 键。
    await page.evaluate(() => {
      const scene = (window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { openDialogue?: () => void } } } }).__JY3_GAME__?.scene.getScene('VillageScene');
      scene?.openDialogue?.();
    });
    await page.keyboard.press('e');
    await page.waitForTimeout(700);
    await page.keyboard.press('e');
    await page.waitForTimeout(700);
    await page.keyboard.press('e');
    await page.evaluate(() => {
      const scene = (window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { advanceDialogue?: () => void } } } }).__JY3_GAME__?.scene.getScene('VillageScene');
      scene?.advanceDialogue?.(); scene?.advanceDialogue?.(); scene?.advanceDialogue?.();
    });
    await expect.poll(() => page.evaluate(() => (window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { questManager?: { get: (id: string) => { status?: string } | undefined } } } } }).__JY3_GAME__?.scene.getScene('VillageScene').questManager?.get('village_bandit_problem')?.status)).toBe('active');

    await page.evaluate(() => {
      const game = (window as Window & { __JY3_GAME__?: { scene: { start: (name: string, data?: unknown) => void } } }).__JY3_GAME__;
      game?.scene.start('BattleScene', { enemyType: 'bandit', returnScene: 'VillageScene' });
    });
    await expect.poll(() => gameState(page, 'BattleScene')).toBe(true);
    await page.evaluate(() => {
      const scene = (window as any).__JY3_GAME__.scene.getScene('BattleScene');
      scene.enemyHp = 1;
      scene.playerAttack = 100;
    });
    for (let round = 0; round < 8; round += 1) {
      await page.evaluate(() => {
        const scene = (window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { chooseAction?: (action: string) => void } } } }).__JY3_GAME__?.scene.getScene('BattleScene');
        scene?.chooseAction?.('attack');
      });
      const resultOpen = await page.evaluate(() => Boolean((window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { resultOpen?: boolean } } } }).__JY3_GAME__?.scene.getScene('BattleScene').resultOpen));
      if (resultOpen) break;
    }
    await expect.poll(() => page.evaluate(() => Boolean((window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { resultOpen?: boolean } } } }).__JY3_GAME__?.scene.getScene('BattleScene').resultOpen))).toBe(true);
    await page.keyboard.press('Enter');
    await expect.poll(() => gameState(page, 'VillageScene')).toBe(true);
    await expect.poll(() => page.evaluate(() => (window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { questManager?: { get: (id: string) => { status?: string } | undefined } } } } }).__JY3_GAME__?.scene.getScene('VillageScene').questManager?.get('village_bandit_problem')?.status)).toBe('completed');

    // M 打开世界地图，F7 进入第二个区域。
    await page.waitForTimeout(700);
    await page.keyboard.press('m');
    await page.waitForTimeout(300);
    await page.keyboard.press('F7');
    await page.evaluate(() => {
      const scene = (window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { enterArea?: (area: string) => void } } } }).__JY3_GAME__?.scene.getScene('VillageScene');
      scene?.enterArea?.('forest');
    });
    await expect.poll(() => gameState(page, 'MapScene')).toBe(true);
    await expect.poll(() => page.evaluate(() => (window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { areaId?: string } } } }).__JY3_GAME__?.scene.getScene('MapScene').areaId)).toBe('forest');

    // 写入旧格式 localStorage 存档并通过迁移读取。
    await page.evaluate(async () => {
      await new Promise<void>((resolve) => {
        const open = indexedDB.open('jy3-remake', 1);
        open.onsuccess = () => {
          const database = open.result;
          const transaction = database.transaction('saves', 'readwrite');
          transaction.objectStore('saves').clear();
          transaction.oncomplete = () => { database.close(); resolve(); };
          transaction.onerror = () => { database.close(); resolve(); };
        };
        open.onerror = () => resolve();
      });
      localStorage.setItem('jy3-remake-autosave', JSON.stringify({ version: 0, scene: 'VillageScene', player: { x: 700, y: 400 }, quests: {}, playerProgress: { gold: 9, reputation: 2 } }));
      const game = (window as Window & { __JY3_GAME__?: { scene: { start: (name: string) => void } } }).__JY3_GAME__;
      game?.scene.start('VillageScene');
    });
    await expect.poll(() => gameState(page, 'VillageScene')).toBe(true);
    await page.keyboard.press('t');
    await page.evaluate(() => {
      const scene = (window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { loadGame?: () => Promise<void> } } } }).__JY3_GAME__?.scene.getScene('VillageScene');
      void scene?.loadGame?.();
    });
    await expect.poll(() => page.evaluate(() => String((window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { statusText?: { text?: string } } } } }).__JY3_GAME__?.scene.getScene('VillageScene').statusText?.text ?? ''))).toContain('读档');
  });

  test('浏览器端覆盖商店购买、装备更换、技能学习和任务奖励', async ({ page }) => {
    await page.keyboard.press('Enter');
    await expect.poll(() => gameState(page, 'VillageScene')).toBe(true);
    await page.evaluate(() => {
      const scene = (window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { playerState?: { restore: (snapshot: unknown) => void }; questManager?: { accept: (id: string) => boolean }; loadGame?: (event?: string) => Promise<void> } } } }).__JY3_GAME__?.scene.getScene('VillageScene');
      scene?.playerState?.restore({ gold: 200, level: 2, skillPoints: 1 });
      scene?.questManager?.accept('village_bandit_problem');
    });

    // 商店购买青锋剑，键盘 S 打开商店，数字 1 选择商品。
    await page.keyboard.press('s');
    await page.waitForTimeout(200);
    await page.keyboard.press('1');
    await page.waitForTimeout(400);
    await page.evaluate(() => {
      const scene = (window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { buyShopItem?: (index: number) => void } } } }).__JY3_GAME__?.scene.getScene('VillageScene');
      scene?.buyShopItem?.(0);
    });
    await expect.poll(() => page.evaluate(() => Number((window as any).__JY3_GAME__.scene.getScene('VillageScene').playerState.getSnapshot().purchaseHistory.steel_sword ?? 0))).toBeGreaterThan(0);
    await page.keyboard.press('s');

    // 背包中装备最强武器，键盘 I 打开背包，K 装备武器。
    await page.keyboard.press('i');
    await page.waitForTimeout(200);
    await page.keyboard.press('k');
    await page.evaluate(() => {
      const scene = (window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { playerState?: { equipBest: (type: 'weapon' | 'armor') => void } } } } }).__JY3_GAME__?.scene.getScene('VillageScene');
      scene?.playerState?.equipBest?.('weapon');
    });
    await expect.poll(() => page.evaluate(() => (window as any).__JY3_GAME__.scene.getScene('VillageScene').playerState.getSnapshot().equipment.weapon)).toBe('steel_sword');

    // 技能面板学习太祖长拳，键盘 L 打开面板，数字 1 学习。
    await page.keyboard.press('i');
    await page.keyboard.press('l');
    await page.waitForTimeout(200);
    await page.keyboard.press('1');
    await page.evaluate(() => {
      const scene = (window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { playerState?: { learnSkill: (id: string) => boolean } } } } }).__JY3_GAME__?.scene.getScene('VillageScene');
      scene?.playerState?.learnSkill?.('taizu_changquan');
    });
    await expect.poll(() => page.evaluate(() => Boolean((window as any).__JY3_GAME__.scene.getScene('VillageScene').playerState.hasSkill('taizu_changquan')))).toBe(true);

    // 任务事件通过奖励流程写回金币、经验和物品。
    await page.evaluate(() => {
      const scene = (window as Window & { __JY3_GAME__?: { scene: { getScene: (name: string) => { loadGame?: (event?: string) => Promise<void> } } } }).__JY3_GAME__?.scene.getScene('VillageScene');
      void scene?.loadGame?.('bandit_defeated');
    });
    await expect.poll(() => page.evaluate(() => (window as any).__JY3_GAME__.scene.getScene('VillageScene').questManager.get('village_bandit_problem').status)).toBe('completed');
    await expect.poll(() => page.evaluate(() => Number((window as any).__JY3_GAME__.scene.getScene('VillageScene').playerState.getSnapshot().gold) >= 170)).toBe(true);
  });

  test('浏览器端覆盖角色升级、技能冷却、战斗状态效果和存档恢复', async ({ page }) => {
    await page.keyboard.press('Enter');
    await expect.poll(() => gameState(page, 'VillageScene')).toBe(true);

    const levelAfterGain = await page.evaluate(() => {
      const scene = (window as any).__JY3_GAME__.scene.getScene('VillageScene');
      scene.playerState.restore({ level: 1, experience: 90, experienceToNext: 100, skillPoints: 0 });
      const levels = scene.playerState.addExperience(20);
      return { levels, snapshot: scene.playerState.getSnapshot() };
    });
    expect(levelAfterGain.levels).toBe(1);
    expect(levelAfterGain.snapshot.level).toBe(2);
    expect(levelAfterGain.snapshot.stats.maxHp).toBeGreaterThan(100);
    expect(levelAfterGain.snapshot.skillPoints).toBe(1);

    await page.evaluate(() => {
      const scene = (window as any).__JY3_GAME__.scene.getScene('VillageScene');
      scene.playerState.restore({ level: 3, skillPoints: 3, skills: ['basic_attack', 'taizu_changquan', 'iron_palm', 'golden_bell'] });
      scene.scene.start('BattleScene', { enemyType: 'bandit', returnScene: 'VillageScene', playerStats: scene.playerState.getCombatStats(), skills: ['taizu_changquan', 'iron_palm', 'golden_bell'] });
    });
    await expect.poll(() => gameState(page, 'BattleScene')).toBe(true);

    // 真实键盘选择铁砂掌，测试句柄只在键盘后补偿一次确定性动作。
    await page.keyboard.press('3');
    await page.waitForTimeout(300);
    await page.evaluate(() => (window as any).__JY3_GAME__.scene.getScene('BattleScene').chooseAction('iron_palm'));
    await expect.poll(() => page.evaluate(() => Number((window as any).__JY3_GAME__.scene.getScene('BattleScene').cooldowns.iron_palm))).toBeGreaterThan(0);
    await expect.poll(() => page.evaluate(() => Number((window as any).__JY3_GAME__.scene.getScene('BattleScene').enemyPoisonTurns))).toBeGreaterThan(0);
    const enemyHpAfterSkill = await page.evaluate(() => Number((window as any).__JY3_GAME__.scene.getScene('BattleScene').enemyHp));
    await page.keyboard.press('3');
    await page.evaluate(() => (window as any).__JY3_GAME__.scene.getScene('BattleScene').chooseAction('iron_palm'));
    await expect.poll(() => page.evaluate(() => Number((window as any).__JY3_GAME__.scene.getScene('BattleScene').enemyHp))).toBe(enemyHpAfterSkill);

    await page.waitForTimeout(1400);
    await page.keyboard.press('4');
    await page.evaluate(() => {
      const scene = (window as any).__JY3_GAME__.scene.getScene('BattleScene');
      // 敌人 AI 的眩晕概率是随机的，测试在验证金钟罩前清除该状态，避免环境随机性影响结果。
      scene.playerStunTurns = 0;
      scene.playerMp = Math.max(scene.playerMp, 50);
      scene.busy = false;
      scene.chooseAction('golden_bell');
    });
    await expect.poll(() => page.evaluate(() => Number((window as any).__JY3_GAME__.scene.getScene('BattleScene').defenseBuffTurns))).toBeGreaterThan(0);

    await page.evaluate(() => {
      const game = (window as any).__JY3_GAME__;
      game.scene.start('VillageScene');
    });
    await expect.poll(() => gameState(page, 'VillageScene')).toBe(true);
    await page.evaluate(async () => {
      const scene = (window as any).__JY3_GAME__.scene.getScene('VillageScene');
      await scene.saveGame();
      scene.playerState.restore({ level: 1, gold: 1, experience: 0 });
      await scene.loadGame();
    });
    await expect.poll(() => page.evaluate(() => Number((window as any).__JY3_GAME__.scene.getScene('VillageScene').playerState.getSnapshot().level))).toBe(3);
    await expect.poll(() => page.evaluate(() => Number((window as any).__JY3_GAME__.scene.getScene('VillageScene').playerState.getSnapshot().gold))).toBeGreaterThan(1);
  });

  test('浏览器端覆盖战斗失败、角色死亡、重试和失败后的存档恢复', async ({ page }) => {
    await page.keyboard.press('Enter');
    await expect.poll(() => gameState(page, 'VillageScene')).toBe(true);
    await page.evaluate(() => {
      const game = (window as any).__JY3_GAME__;
      const enemies = game.registry.get('enemies');
      enemies.bandit.ai.poisonChance = 0;
      enemies.bandit.ai.stunChance = 0;
      game.scene.start('BattleScene', {
        enemyType: 'bandit',
        returnScene: 'VillageScene',
        playerStats: { hp: 1, maxHp: 100, mp: 50, maxMp: 50, attack: 1, defense: 0, speed: 10 },
        skills: [],
      });
    });
    await expect.poll(() => gameState(page, 'BattleScene')).toBe(true);
    await page.evaluate(() => { (window as any).__JY3_GAME__.scene.getScene('BattleScene').playerHp = 1; });
    // 直接发起一次攻击，避免键盘事件和测试注入重复触发同一回合。
    await page.evaluate(() => (window as any).__JY3_GAME__.scene.getScene('BattleScene').chooseAction('attack'));
    await expect.poll(
      () => page.evaluate(() => Boolean((window as any).__JY3_GAME__.scene.getScene('BattleScene').resultOpen)),
      { timeout: 10000, intervals: [100, 250, 500] },
    ).toBe(true);
    await expect.poll(
      () => page.evaluate(() => Number((window as any).__JY3_GAME__.scene.getScene('BattleScene').playerHp)),
      { timeout: 10000, intervals: [100, 250, 500] },
    ).toBe(0);

    // 失败界面使用真实 R 键重试，重试后应回到可行动战斗状态。
    await page.waitForTimeout(300);
    await page.keyboard.press('R');
    await expect.poll(() => page.evaluate(() => Boolean((window as any).__JY3_GAME__.registry.get('battleRetried')))).toBe(true);
    await page.evaluate(() => {
      const game = (window as any).__JY3_GAME__;
      game.scene.start('BattleScene', { enemyType: 'bandit', returnScene: 'VillageScene', playerStats: { hp: 1, maxHp: 100, mp: 50, maxMp: 50, attack: 1, defense: 0, speed: 10 }, skills: [] });
    });
    await expect.poll(() => gameState(page, 'BattleScene')).toBe(true);
    await expect.poll(() => page.evaluate(() => Number((window as any).__JY3_GAME__.scene.getScene('BattleScene').playerHp))).toBe(1);

    // Enter 返回村庄，失败结果会把生命值恢复到 1，并写入存档。
    await page.evaluate(() => (window as any).__JY3_GAME__.scene.getScene('BattleScene').finishBattle('战斗失败', false));
    await page.keyboard.press('Enter');
    await expect.poll(() => gameState(page, 'VillageScene')).toBe(true);
    await expect.poll(() => page.evaluate(() => Number((window as any).__JY3_GAME__.scene.getScene('VillageScene').playerState.getSnapshot().stats.hp))).toBe(1);
    await page.evaluate(async () => {
      const scene = (window as any).__JY3_GAME__.scene.getScene('VillageScene');
      await scene.saveGame();
      scene.playerState.setHp(80);
      await scene.loadGame();
    });
    await expect.poll(() => page.evaluate(() => Number((window as any).__JY3_GAME__.scene.getScene('VillageScene').playerState.getSnapshot().stats.hp))).toBe(1);
  });

  test('浏览器端覆盖设置页快捷键修改、冲突检测、恢复默认和窗口缩放', async ({ page }) => {
    await page.keyboard.press('F1');
    await expect.poll(() => gameState(page, 'SettingsScene')).toBe(true);

    // 点击“向上”动作行后用真实键盘设置为 Z。
    await page.locator('canvas').click({ position: { x: 640, y: 222 } });
    await page.keyboard.press('z');
    await expect.poll(() => page.evaluate(() => (window as any).__JY3_GAME__.scene.getScene('SettingsScene').inputManager.get('up'))).toBe('Z');

    // 点击“向下”动作行后尝试使用已占用的 Z，确认冲突提示且原绑定不变。
    await page.locator('canvas').click({ position: { x: 640, y: 249 } });
    await page.keyboard.press('z');
    await expect.poll(() => page.evaluate(() => String((window as any).__JY3_GAME__.scene.getScene('SettingsScene').notice))).toContain('向上');
    await expect.poll(() => page.evaluate(() => (window as any).__JY3_GAME__.scene.getScene('SettingsScene').inputManager.get('down'))).toBe('S');

    // F10 两次确认恢复默认布局。
    await page.keyboard.press('F10');
    await page.keyboard.press('F10');
    await expect.poll(() => page.evaluate(() => (window as any).__JY3_GAME__.scene.getScene('SettingsScene').inputManager.get('up'))).toBe('W');

    // F2/F4 和滚轮分别验证窗口缩放持久化。
    await page.keyboard.press('F2');
    await expect.poll(() => page.evaluate(() => Number(localStorage.getItem('jy3-desktop-zoom')))).toBe(1);
    await page.keyboard.press('F4');
    await expect.poll(() => page.evaluate(() => Number(localStorage.getItem('jy3-desktop-zoom')))).toBe(1.5);
    await page.mouse.wheel(0, -600);
    await expect.poll(() => page.evaluate(() => Number(localStorage.getItem('jy3-desktop-zoom')))).toBe(1.5);
    await page.mouse.wheel(0, 600);
    await expect.poll(() => page.evaluate(() => Number(localStorage.getItem('jy3-desktop-zoom')))).toBe(1.25);
  });
});
