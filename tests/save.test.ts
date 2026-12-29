import { describe, expect, it } from 'vitest';
import { SaveManager } from '../src/save/SaveManager';

describe('存档迁移', () => {
  it('将旧存档补齐到版本 1', () => {
    const migrated = SaveManager.migrate({ version: 0, savedAt: '2020-01-01T00:00:00.000Z', player: { x: 10, y: 20 } });
    expect(migrated?.version).toBe(1);
    expect(migrated?.dataVersion).toBe(1);
    expect(migrated?.playerProgress).toEqual({ gold: 0, reputation: 0 });
    expect(migrated?.quests).toEqual({});
  });
  it('拒绝未来版本', () => {
    expect(SaveManager.migrate({ version: 99 })).toBeNull();
  });
  it('为无效位置使用安全默认值', () => {
    expect(SaveManager.migrate({ version: 1 })?.player).toEqual({ x: 640, y: 440 });
  });
});
