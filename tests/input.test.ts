import { describe, expect, it } from 'vitest';
import { InputManager } from '../src/systems/InputManager';

describe('快捷键系统', () => {
  it('默认快捷键没有重复键位', () => {
    const manager = new InputManager();
    const keys = Object.values(manager.getAll());
    expect(new Set(keys).size).toBe(keys.length);
  });
  it('拒绝与已有动作冲突的键位', () => {
    const manager = new InputManager();
    expect(manager.set('shop', manager.get('inventory'))).toContain('背包');
    expect(manager.get('shop')).toBe('O');
  });
  it('允许修改并恢复默认键位', () => {
    const manager = new InputManager();
    expect(manager.set('shop', 'P')).toBeNull();
    expect(manager.get('shop')).toBe('P');
    manager.reset();
    expect(manager.get('shop')).toBe('O');
  });
  it('导出并导入快捷键配置', () => {
    const manager = new InputManager();
    const raw = manager.exportConfig();
    expect(manager.importConfig(raw)).toBeNull();
    expect(manager.importConfig('{"version":1,"bindings":{"shop":"P"}}')).toBeNull();
    expect(manager.get('shop')).toBe('P');
    expect(manager.importConfig('{"version":1,"bindings":{"shop":"I"}}')).toContain('重复键位');
  });
  it('所有动作都有可见名称并可完成配置往返', () => {
    const manager = new InputManager();
    for (const action of manager.actions()) expect(manager.label(action).length).toBeGreaterThan(0);
    expect(manager.importConfig(manager.exportConfig())).toBeNull();
  });
});
