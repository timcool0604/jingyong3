export type InputAction = 'up' | 'down' | 'left' | 'right' | 'interact' | 'battle' | 'inventory' | 'quest' | 'skills' | 'shop' | 'map' | 'save' | 'load';
export type KeyBindings = Record<InputAction, string>;

const DEFAULT_BINDINGS: KeyBindings = {
  up: 'W', down: 'S', left: 'A', right: 'D', interact: 'E', battle: 'B', inventory: 'I', quest: 'Q', skills: 'L', shop: 'S', map: 'M', save: 'F5', load: 'F9',
};

export class InputManager {
  private readonly bindings: KeyBindings;
  constructor() { this.bindings = { ...DEFAULT_BINDINGS, ...InputManager.loadBindings() }; }
  get(action: InputAction): string { return this.bindings[action]; }
  getAll(): KeyBindings { return { ...this.bindings }; }
  set(action: InputAction, key: string): void { this.bindings[action] = key.toUpperCase(); this.save(); }
  actions(): InputAction[] { return Object.keys(this.bindings) as InputAction[]; }
  label(action: InputAction): string { return ({ up: '向上', down: '向下', left: '向左', right: '向右', interact: '交互', battle: '战斗', inventory: '背包', quest: '任务', skills: '技能', shop: '商店', map: '地图', save: '保存', load: '读档' })[action]; }
  reset(): void { Object.assign(this.bindings, DEFAULT_BINDINGS); this.save(); }
  private save(): void { window.localStorage.setItem('jy3-keybindings', JSON.stringify(this.bindings)); }
  private static loadBindings(): Partial<KeyBindings> {
    try { return JSON.parse(window.localStorage.getItem('jy3-keybindings') ?? '{}') as Partial<KeyBindings>; } catch { return {}; }
  }
}
