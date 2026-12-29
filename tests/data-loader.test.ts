import { describe, expect, it, vi } from 'vitest';
import { DataLoader } from '../src/systems/DataLoader';

describe('DataLoader 集成', () => {
  it('加载完整数据集并通过跨文件引用校验', async () => {
    const fixtures: Record<string, unknown> = {
      'quests/quests.json': [{ id: 'q', title: '任务', description: '', condition: { type: 'event', eventId: 'event', required: 1 }, reward: { gold: 1, reputation: 0, experience: 1 } }],
      'skills/skills.json': [{ id: 'skill', name: '武功', cost: 1, cooldown: 0, requiredLevel: 1, learning: { requiredLevel: 1, skillPoints: 1 } }],
      'enemies/enemies.json': { bandit: { hp: 10, attack: 2, ai: { poisonChance: 0, stunChance: 0, poisonTurns: 1, stunTurns: 1, minDamage: 1, maxDamage: 2 } } },
      'maps/maps.json': { village: { path: 'assets/maps/village.json', name: '村' } },
      'characters/characters.json': [{ id: 'player', stats: {}, growth: { experienceToNext: 10, experienceMultiplier: 1.2, levelUp: { maxHp: 1, maxMp: 1, attack: 1, defense: 1, skillPoints: 1 } }, startingItems: [{ id: 'sword', quantity: 1 }] }],
      'items/items.json': [{ id: 'sword', name: '剑', type: 'weapon', attack: 1 }],
      'shop/shop.json': [{ itemId: 'sword', price: 1 }],
      'npcs/npcs.json': [{ id: 'elder', dialogues: [{ lines: ['你好'] }] }],
    };
    vi.stubGlobal('fetch', vi.fn(async (path: string) => {
      const value = fixtures[path.replace('./data/', '')];
      return { ok: value !== undefined, json: async () => value };
    }));
    const result = await DataLoader.loadAll();
    expect(result.errors).toEqual([]);
    expect((result.maps as Record<string, { path: string }>).village.path).toContain('village.json');
    vi.unstubAllGlobals();
  });

  it('数据文件失败时返回错误而不阻断其他加载', async () => {
    vi.stubGlobal('fetch', vi.fn(async (path: string) => ({ ok: !path.includes('skills'), json: async () => [] })));
    const result = await DataLoader.loadAll();
    expect(result.errors?.some((error) => error.includes('skills/skills.json'))).toBe(true);
    vi.unstubAllGlobals();
  });
});
