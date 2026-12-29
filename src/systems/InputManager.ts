import type Phaser from 'phaser';
export type InputAction = 'up' | 'down' | 'left' | 'right' | 'interact' | 'battle' | 'inventory' | 'quest' | 'skills' | 'shop' | 'map' | 'save' | 'load' | 'attack' | 'skill1' | 'skill2' | 'skill3' | 'defend' | 'run' | 'cancel' | 'confirm' | 'zoom1' | 'zoom2' | 'zoom3' | 'resetBindings' | 'retry' | 'equipWeapon' | 'equipArmor' | 'heal' | 'learn1' | 'learn2' | 'learn3';
export type KeyBindings = Record<InputAction, string>;

const DEFAULT_BINDINGS: KeyBindings = {
  up: 'W', down: 'S', left: 'A', right: 'D', interact: 'E', battle: 'B', inventory: 'I', quest: 'Q', skills: 'L', shop: 'O', map: 'M', save: 'F5', load: 'F9', attack: '1', skill1: '2', skill2: '3', skill3: '4', defend: '5', run: '6', cancel: 'ESC', confirm: 'ENTER', zoom1: 'F2', zoom2: 'F3', zoom3: 'F4', resetBindings: 'F10', retry: 'R', equipWeapon: 'K', equipArmor: 'J', heal: 'H', learn1: 'F6', learn2: 'F7', learn3: 'F8',
};

export class InputManager {
  private readonly bindings: KeyBindings;
  constructor() { this.bindings = { ...DEFAULT_BINDINGS, ...InputManager.loadBindings() }; }
  get(action: InputAction): string { return this.bindings[action]; }
  getAll(): KeyBindings { return { ...this.bindings }; }
  createKey(scene: Phaser.Scene, action: InputAction): Phaser.Input.Keyboard.Key {
    const key = this.bindings[action];
    return scene.input.keyboard!.addKey(key);
  }
  set(action: InputAction, key: string): string | null { const normalized = key.toUpperCase(); const conflict = this.actions().find((candidate) => candidate !== action && this.bindings[candidate] === normalized); if (conflict) return `${this.label(conflict)} 已使用 ${normalized}`; this.bindings[action] = normalized; this.save(); return null; }
  actions(): InputAction[] { return Object.keys(this.bindings) as InputAction[]; }
  label(action: InputAction): string { return ({ up: '向上', down: '向下', left: '向左', right: '向右', interact: '交互', battle: '战斗', inventory: '背包', quest: '任务', skills: '技能', shop: '商店', map: '地图', save: '保存', load: '读档', attack: '普通攻击', skill1: '武功1', skill2: '武功2', skill3: '武功3', defend: '防御', run: '撤退', cancel: '取消', confirm: '确认', zoom1: '缩放100%', zoom2: '缩放125%', zoom3: '缩放150%', resetBindings: '恢复默认', retry: '重试', equipWeapon: '装备武器', equipArmor: '装备护甲', heal: '使用药品', learn1: '学习武功1', learn2: '学习武功2', learn3: '学习武功3' })[action]; }
  reset(): void { Object.assign(this.bindings, DEFAULT_BINDINGS); this.save(); }
  exportConfig(): string { return JSON.stringify({ version: 1, bindings: this.bindings }, null, 2); }
  importConfig(raw: string): string | null {
    try {
      const parsed = JSON.parse(raw) as { version?: number; bindings?: Partial<KeyBindings> };
      if (parsed.version !== 1 || !parsed.bindings) return '配置版本无效';
      const next = { ...this.bindings };
      for (const action of this.actions()) if (parsed.bindings[action]) next[action] = String(parsed.bindings[action]).toUpperCase();
      const seen = new Set<string>();
      for (const action of this.actions()) { if (seen.has(next[action])) return `配置存在重复键位：${next[action]}`; seen.add(next[action]); }
      Object.assign(this.bindings, next); this.save(); return null;
    } catch { return '配置文件不是有效 JSON'; }
  }
  private save(): void { if (typeof window !== 'undefined') window.localStorage.setItem('jy3-keybindings', JSON.stringify(this.bindings)); }
  private static loadBindings(): Partial<KeyBindings> {
    try { return typeof window === 'undefined' ? {} : JSON.parse(window.localStorage.getItem('jy3-keybindings') ?? '{}') as Partial<KeyBindings>; } catch { return {}; }
  }
}

