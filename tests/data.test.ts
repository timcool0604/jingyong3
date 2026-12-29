import { describe, expect, it } from 'vitest';
import { validateArray, validateQuestReferences, validateRanges, validateUniqueIds } from '../src/systems/DataValidator';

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
});
