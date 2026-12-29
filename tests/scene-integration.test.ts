import { describe, expect, it } from 'vitest';
import { advanceEnemyRespawn, resolveEnemyReward, resolveMapEnemySpawn, resolveNpcDialogue } from '../src/systems/SceneDataResolver';

describe('场景数据集成', () => {
  it('战斗结算读取敌人奖励配置', () => {
    expect(resolveEnemyReward({ bandit: { reward: { experience: 40, questEvent: 'bandit_defeated' } } }, 'bandit')).toEqual({ experience: 40, questEvent: 'bandit_defeated' });
    expect(resolveEnemyReward({}, 'missing')).toEqual({ experience: 0 });
  });

  it('地图场景读取敌人刷新配置', () => {
    expect(resolveMapEnemySpawn({ forest: { enemySpawn: { enemyType: 'forest_wolf', x: 430, y: 370, respawnTurns: 3 } } }, 'forest')).toEqual({ enemyType: 'forest_wolf', x: 430, y: 370, respawnTurns: 3 });
    expect(advanceEnemyRespawn(3, 1000)).toBe(2);
    expect(advanceEnemyRespawn(1, 1000)).toBe(0);
  });

  it('NPC 根据任务状态选择对话分支', () => {
    const npcs = [{ id: 'elder', dialogues: [
      { condition: { questId: 'q', status: 'active' }, questId: 'q', lines: ['继续任务'] },
      { lines: ['默认对话'] },
    ] }];
    expect(resolveNpcDialogue(npcs, 'elder', { q: 'active' })?.lines).toEqual(['继续任务']);
    expect(resolveNpcDialogue(npcs, 'elder', { q: 'completed' })?.lines).toEqual(['默认对话']);
  });
});
