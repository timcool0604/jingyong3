import Phaser from 'phaser';
export type InputAction = 'up' | 'down' | 'left' | 'right' | 'interact' | 'battle' | 'inventory' | 'quest' | 'skills' | 'shop' | 'map' | 'save' | 'load' | 'attack' | 'skill1' | 'skill2' | 'skill3' | 'defend' | 'run' | 'cancel' | 'confirm';
export type KeyBindings = Record<InputAction, string>;

const DEFAULT_BINDINGS: KeyBindings = {
  up: 'W', down: 'S', left: 'A', right: 'D', interact: 'E', battle: 'B', inventory: 'I', quest: 'Q', skills: 'L', shop: 'S', map: 'M', save: 'F5', load: 'F9', attack: '1', skill1: '2', skill2: '3', skill3: '4', defend: '5', run: '6', cancel: 'ESC', confirm: 'ENTER',
};

export class InputManager {
  private readonly bindings: KeyBindings;
  constructor() { this.bindings = { ...DEFAULT_BINDINGS, ...InputManager.loadBindings() }; }
  get(action: InputAction): string { return this.bindings[action]; }
  getAll(): KeyBindings { return { ...this.bindings }; }
  createKey(scene: Phaser.Scene, action: InputAction): Phaser.Input.Keyboard.Key {
    const key = this.bindings[action];
    const code = (Phaser.Input.Keyboard.KeyCodes as Record<string, number>)[key] ?? Phaser.Input.Keyboard.KeyCodes.SPACE;
    return scene.input.keyboard!.addKey(code);
  }
  set(action: InputAction, key: string): void { this.bindings[action] = key.toUpperCase(); this.save(); }
  actions(): InputAction[] { return Object.keys(this.bindings) as InputAction[]; }
  label(action: InputAction): string { return ({ up: '向上', down: '向下', left: '向左', right: '向右', interact: '交互', battle: '战斗', inventory: '背包', quest: '任务', skills: '技能', shop: '商店', map: '地图', save: '保存', load: '读档', attack: '普通攻击', skill1: '武功1', skill2: '武功2', skill3: '武功3', defend: '防御', run: '撤退', cancel: '取消', confirm: '确认' })[action]; }
  reset(): void { Object.assign(this.bindings, DEFAULT_BINDINGS); this.save(); }
  private save(): void { window.localStorage.setItem('jy3-keybindings', JSON.stringify(this.bindings)); }
  private static loadBindings(): Partial<KeyBindings> {
    try { return JSON.parse(window.localStorage.getItem('jy3-keybindings') ?? '{}') as Partial<KeyBindings>; } catch { return {}; }
  }
}

