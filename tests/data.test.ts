import { describe, expect, it } from 'vitest';
import { validateArray, validateCharacterReferences, validateEnemyDefinitions, validateQuestConditions, validateQuestReferences, validateRanges, validateUniqueIds } from '../src/systems/DataValidator';

describe('数据校验', () => {
  it('检查必填字段和重复 ID', () => {
    const data = [{ id: 'a', title: 'A' }, { id: 'a' }];
    expect(validateArray(data, 'quests', ['id', 'title']).errors).toContain('quests[1] 缺少字段 title');
    expect(validateUniqueIds(data, 'quests')).toContain('quests[1] ID 重复：a');
  });
  it('检查数值范围', () => {
    expect(validateRanges([{ cost: -1, cooldown: 0 }], 'skills', ['cost', 'cooldown'])).toContain('skills[0].cost 必须是非负数');
  });
  it('检查任务前置引用', () => {
    expect(validateQuestReferences([{ id: 'a', prerequisite: 'missing' }])).toContain('quests[0] 前置任务不存在：missing');
  });
  it('检查角色初始物品和装备引用', () => {
    const errors = validateCharacterReferences([{ startingItems: [{ id: 'missing', quantity: 0 }], startingEquipment: { weapon: 'missing' } }], [{ id: 'iron_sword' }]);
    expect(errors).toEqual(expect.arrayContaining([
      'characters[0].startingItems[0] 物品不存在：missing',
      'characters[0].startingItems[0].quantity 必须是正数',
      'characters[0].startingEquipment.weapon 物品不存在：missing',
    ]));
  });
  it('检查敌人 AI 参数和任务条件', () => {
    expect(validateEnemyDefinitions({ bandit: { hp: 1, attack: 1, ai: { poisonChance: 101, stunChance: 0, poisonTurns: 1, stunTurns: 1, minDamage: 5, maxDamage: 1 } } })).toEqual(expect.arrayContaining([
      'enemies.bandit.ai.poisonChance 必须在 0 到 100 之间',
      'enemies.bandit.ai.minDamage 不能大于 maxDamage',
    ]));
    expect(validateQuestConditions([{ id: 'a', condition: { type: 'event', eventId: '', required: 0 } }])).toEqual(expect.arrayContaining([
      'quests[0].condition.eventId 必须是非空字符串',
      'quests[0].condition.required 必须是正数',
    ]));
  });
});
