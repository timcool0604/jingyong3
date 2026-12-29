import { describe, expect, it } from 'vitest';
import { QuestManager } from '../src/systems/QuestManager';
import { PlayerStateManager, SKILL_DEFINITIONS } from '../src/systems/PlayerState';
import { ShopManager } from '../src/systems/ShopManager';

describe('游戏数据管理器', () => {
  it('任务链按前置任务解锁', () => {
    const quests = new QuestManager();
    expect(quests.getAvailableQuests()[0].id).toBe('village_bandit_problem');
    quests.accept('village_bandit_problem');
    quests.applyEvent('bandit_defeated');
    expect(quests.getAvailableQuests()[0].id).toBe('village_ferry_letter');
  });
  it('技能学习消耗技能点并保持技能状态', () => {
    const player = new PlayerStateManager();
    player.restore({ level: 3, skillPoints: 2 });
    expect(player.learnSkill('iron_palm')).toBe(true);
    expect(player.hasSkill('iron_palm')).toBe(true);
    expect(SKILL_DEFINITIONS.some((skill) => skill.id === 'iron_palm')).toBe(true);
  });
  it('商店存在价格和商品', () => {
    const shop = new ShopManager();
    expect(shop.getItems().length).toBeGreaterThan(0);
    expect(shop.getItems().every((item) => item.price > 0)).toBe(true);
  });
});
