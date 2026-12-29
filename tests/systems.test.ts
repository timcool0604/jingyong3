import { describe, expect, it } from 'vitest';
import { QuestManager } from '../src/systems/QuestManager';
import { PlayerStateManager, SKILL_DEFINITIONS } from '../src/systems/PlayerState';
import { ShopManager } from '../src/systems/ShopManager';

describe('游戏数据管理器', () => {
  it('任务链按前置任务解锁', () => {
    const quests = new QuestManager();
    quests.loadDefinitions([
      { id: 'village_bandit_problem', title: '驱逐山贼', description: '', condition: { type: 'event', eventId: 'bandit_defeated', required: 1 }, triggerEvent: 'bandit_defeated', reward: { gold: 50, reputation: 1, experience: 60 } },
      { id: 'village_ferry_letter', title: '渡口送信', description: '', condition: { type: 'event', eventId: 'letter_delivered', required: 1 }, triggerEvent: 'letter_delivered', prerequisite: 'village_bandit_problem', reward: { gold: 30, reputation: 1, experience: 45 } },
    ]);
    expect(quests.getAvailableQuests()[0].id).toBe('village_bandit_problem');
    quests.accept('village_bandit_problem');
    quests.applyEvent('bandit_defeated');
    expect(quests.getAvailableQuests()[0].id).toBe('village_ferry_letter');
  });
  it('技能学习消耗技能点并保持技能状态', () => {
    const player = new PlayerStateManager();
    player.loadSkillDefinitions([
      { id: 'iron_palm', name: '铁砂掌', description: '', power: 1.7, requiredLevel: 3, cost: 18, cooldown: 2, effect: 'poison', learning: { requiredLevel: 3, skillPoints: 1 } },
    ]);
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
  it('从角色数据创建初始物品并装备指定装备', () => {
    const player = new PlayerStateManager();
    player.loadCharacterData([
      { stats: { hp: 80, maxHp: 80, mp: 40, maxMp: 40, attack: 10, defense: 5, speed: 8 }, startingGold: 12, startingItems: [{ id: 'iron_sword', quantity: 1 }], startingEquipment: { weapon: 'iron_sword' } },
    ], [{ id: 'iron_sword', name: '数据剑', type: 'weapon', attack: 9 }]);
    const snapshot = player.getSnapshot();
    expect(snapshot.inventory).toEqual([{ id: 'iron_sword', name: '数据剑', quantity: 1, type: 'weapon', attack: 9 }]);
    expect(snapshot.equipment.weapon).toBe('iron_sword');
    expect(player.getCombatStats().attack).toBe(19);
  });
});
