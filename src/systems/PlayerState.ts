export interface PlayerStats {
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  attack: number;
  defense: number;
  speed: number;
}

export interface SkillDefinition {
  id: string;
  name: string;
  description: string;
  power: number;
  requiredLevel: number;
  cost: number;
  cooldown: number;
  effect?: 'damage' | 'defenseBuff' | 'poison';
}

export const SKILL_DEFINITIONS: SkillDefinition[] = [
  { id: 'taizu_changquan', name: '太祖长拳', description: '刚猛的基础拳法，造成较高伤害。', power: 1.35, requiredLevel: 2, cost: 10, cooldown: 0, effect: 'damage' },
  { id: 'iron_palm', name: '铁砂掌', description: '沉重掌力，伤害更高并附带中毒。', power: 1.7, requiredLevel: 3, cost: 18, cooldown: 2, effect: 'poison' },
  { id: 'golden_bell', name: '金钟罩', description: '强化护体真气，短时间提升防御。', power: 0, requiredLevel: 2, cost: 12, cooldown: 3, effect: 'defenseBuff' },
];

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  type: 'weapon' | 'armor' | 'consumable';
  attack?: number;
  defense?: number;
  heal?: number;
}

export type ItemDefinition = Omit<InventoryItem, 'quantity'>;

export interface EquipmentState {
  weapon?: string;
  armor?: string;
}

export interface PlayerSnapshot {
  stats: PlayerStats;
  level: number;
  experience: number;
  experienceToNext: number;
  skillPoints: number;
  skills: string[];
  gold: number;
  reputation: number;
  inventory: InventoryItem[];
  equipment: EquipmentState;
  purchaseHistory: Record<string, number>;
}

export class PlayerStateManager {
  private readonly state: PlayerSnapshot = {
    stats: { hp: 100, maxHp: 100, mp: 50, maxMp: 50, attack: 14, defense: 8, speed: 10 },
    level: 1,
    experience: 0,
    experienceToNext: 100,
    skillPoints: 0,
    skills: ['basic_attack'],
    gold: 50,
    reputation: 0,
    inventory: [],
    equipment: {},
    purchaseHistory: {},
  };

  loadSkillDefinitions(raw: unknown): void {
    if (!Array.isArray(raw) || raw.length === 0) return;
    for (const item of raw as SkillDefinition[]) {
      const existing = SKILL_DEFINITIONS.find((skill) => skill.id === item.id);
      if (existing) Object.assign(existing, item);
      else SKILL_DEFINITIONS.push(item);
    }
  }

  loadCharacterData(raw: unknown, itemsRaw?: unknown): void {
    if (!Array.isArray(raw) || !raw[0]) return;
    const character = raw[0] as { stats?: PlayerStats; startingGold?: number; startingItems?: Array<{ id: string; quantity: number }>; startingEquipment?: EquipmentState };
    if (character.stats) this.state.stats = { ...this.state.stats, ...character.stats };
    if (typeof character.startingGold === 'number' && this.state.gold === 50) this.state.gold = character.startingGold;
    if (Array.isArray(character.startingItems) && Array.isArray(itemsRaw)) {
      const definitions = new Map((itemsRaw as ItemDefinition[]).map((item) => [item.id, item]));
      const inventory = character.startingItems.flatMap((entry) => {
        const definition = definitions.get(entry.id);
        return definition && entry.quantity > 0 ? [{ ...definition, quantity: entry.quantity }] : [];
      });
      if (inventory.length > 0) this.state.inventory = inventory;
    }
    if (character.startingEquipment) this.state.equipment = { ...character.startingEquipment };
  }

  restore(snapshot?: Partial<PlayerSnapshot>): void {
    if (!snapshot) return;
    if (snapshot.stats) this.state.stats = { ...this.state.stats, ...snapshot.stats };
    if (typeof snapshot.level === 'number') this.state.level = snapshot.level;
    if (typeof snapshot.experience === 'number') this.state.experience = snapshot.experience;
    if (typeof snapshot.experienceToNext === 'number') this.state.experienceToNext = snapshot.experienceToNext;
    if (typeof snapshot.skillPoints === 'number') this.state.skillPoints = snapshot.skillPoints;
    if (snapshot.skills) this.state.skills = [...snapshot.skills];
    if (typeof snapshot.gold === 'number') this.state.gold = snapshot.gold;
    if (typeof snapshot.reputation === 'number') this.state.reputation = snapshot.reputation;
    if (snapshot.inventory) this.state.inventory = snapshot.inventory.map((item) => ({ ...item }));
    if (snapshot.equipment) this.state.equipment = { ...snapshot.equipment };
    if (snapshot.purchaseHistory) this.state.purchaseHistory = { ...snapshot.purchaseHistory };
  }

  getSnapshot(): PlayerSnapshot {
    return JSON.parse(JSON.stringify(this.state)) as PlayerSnapshot;
  }

  getStats(): PlayerStats {
    return { ...this.state.stats };
  }

  getCombatStats(): PlayerStats {
    const stats = this.getStats();
    const weapon = this.getEquippedItem('weapon');
    const armor = this.getEquippedItem('armor');
    stats.attack += weapon?.attack ?? 0;
    stats.defense += armor?.defense ?? 0;
    return stats;
  }

  addGold(amount: number): void {
    this.state.gold = Math.max(0, this.state.gold + amount);
  }

  addReputation(amount: number): void {
    this.state.reputation += amount;
  }

  addExperience(amount: number): number {
    let levelsGained = 0;
    this.state.experience += Math.max(0, amount);
    while (this.state.experience >= this.state.experienceToNext) {
      this.state.experience -= this.state.experienceToNext;
      this.state.level += 1;
      this.state.skillPoints += 1;
      this.state.experienceToNext = Math.round(this.state.experienceToNext * 1.25);
      this.state.stats.maxHp += 10;
      this.state.stats.maxMp += 5;
      this.state.stats.attack += 2;
      this.state.stats.defense += 1;
      this.state.stats.hp = this.state.stats.maxHp;
      this.state.stats.mp = this.state.stats.maxMp;
      levelsGained += 1;
    }
    return levelsGained;
  }

  learnSkill(skillId: string): boolean {
    const definition = SKILL_DEFINITIONS.find((skill) => skill.id === skillId);
    if (!definition || this.state.skills.includes(skillId) || this.state.skillPoints <= 0 || this.state.level < definition.requiredLevel) return false;
    this.state.skills.push(skillId);
    this.state.skillPoints -= 1;
    return true;
  }

  getSkill(skillId: string): SkillDefinition | undefined {
    return SKILL_DEFINITIONS.find((skill) => skill.id === skillId);
  }

  spendMp(amount: number): boolean {
    if (this.state.stats.mp < amount) return false;
    this.state.stats.mp -= amount;
    return true;
  }

  setMp(mp: number): void {
    this.state.stats.mp = Math.max(0, Math.min(this.state.stats.maxMp, mp));
  }

  hasSkill(skillId: string): boolean {
    return this.state.skills.includes(skillId);
  }

  getSkillLines(): string[] {
    return SKILL_DEFINITIONS.map((skill) => {
      const details = `内力 ${skill.cost} · 冷却 ${skill.cooldown} 回合`;
      if (this.state.skills.includes(skill.id)) return `✓ ${skill.name}：已学习（${details}）`;
      if (this.state.level < skill.requiredLevel) return `— ${skill.name}：需要等级 ${skill.requiredLevel}（${details}）`;
      return `○ ${skill.name}：可学习（需要 1 技能点，${details}）`;
    });
  }

  addItem(item: InventoryItem): void {
    const existing = this.state.inventory.find((entry) => entry.id === item.id);
    if (existing) existing.quantity += item.quantity;
    else this.state.inventory.push({ ...item });
  }

  spendGold(amount: number): boolean {
    if (amount < 0 || this.state.gold < amount) return false;
    this.state.gold -= amount;
    return true;
  }

  recordPurchase(itemId: string): void {
    this.state.purchaseHistory[itemId] = (this.state.purchaseHistory[itemId] ?? 0) + 1;
  }

  purchase(item: InventoryItem & { price: number }): boolean {
    if (!this.spendGold(item.price)) return false;
    this.addItem({ ...item, quantity: 1 });
    this.recordPurchase(item.id);
    return true;
  }

  equipBest(type: 'weapon' | 'armor'): InventoryItem | undefined {
    const items = this.state.inventory.filter((item) => item.type === type && item.quantity > 0);
    const best = items.sort((a, b) => (type === 'weapon' ? (b.attack ?? 0) - (a.attack ?? 0) : (b.defense ?? 0) - (a.defense ?? 0)))[0];
    if (!best) return undefined;
    this.state.equipment[type] = best.id;
    return { ...best };
  }

  equip(itemId: string): boolean {
    const item = this.state.inventory.find((entry) => entry.id === itemId);
    if (!item || (item.type !== 'weapon' && item.type !== 'armor')) return false;
    this.state.equipment[item.type] = item.id;
    return true;
  }

  useHealingHerb(): boolean {
    const item = this.state.inventory.find((entry) => entry.id === 'healing_herb');
    if (!item || item.quantity <= 0 || !item.heal) return false;
    if (this.state.stats.hp >= this.state.stats.maxHp) return false;
    item.quantity -= 1;
    this.state.stats.hp = Math.min(this.state.stats.maxHp, this.state.stats.hp + item.heal);
    return true;
  }

  setHp(hp: number): void {
    this.state.stats.hp = Math.max(0, Math.min(this.state.stats.maxHp, hp));
  }

  getInventoryLines(): string[] {
    const lines = this.state.inventory
      .filter((item) => item.quantity > 0)
      .map((item) => `${item.name} ×${item.quantity}${this.state.equipment.weapon === item.id || this.state.equipment.armor === item.id ? '（已装备）' : ''}`);
    return lines.length > 0 ? lines : ['背包为空'];
  }

  private getEquippedItem(type: 'weapon' | 'armor'): InventoryItem | undefined {
    const itemId = this.state.equipment[type];
    return this.state.inventory.find((item) => item.id === itemId);
  }
}
