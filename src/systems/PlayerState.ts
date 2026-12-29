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
  learning?: { requiredLevel: number; skillPoints: number; prerequisiteSkills?: string[] };
}

export const SKILL_DEFINITIONS: SkillDefinition[] = [
  // 运行时由 public/data/skills/skills.json 注册，保留空注册表避免代码内配置漂移。
];

export interface GrowthDefinition {
  experienceToNext: number;
  experienceMultiplier: number;
  levelUp: { maxHp: number; maxMp: number; attack: number; defense: number; skillPoints: number };
}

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
  private growth: GrowthDefinition = { experienceToNext: 100, experienceMultiplier: 1.25, levelUp: { maxHp: 10, maxMp: 5, attack: 2, defense: 1, skillPoints: 1 } };

  loadSkillDefinitions(raw: unknown): void {
    if (!Array.isArray(raw)) return;
    SKILL_DEFINITIONS.splice(0, SKILL_DEFINITIONS.length);
    for (const item of raw as SkillDefinition[]) {
      SKILL_DEFINITIONS.push(item);
    }
  }

  loadCharacterData(raw: unknown, itemsRaw?: unknown): void {
    if (!Array.isArray(raw) || !raw[0]) return;
    const character = raw[0] as { stats?: PlayerStats; startingGold?: number; startingItems?: Array<{ id: string; quantity: number }>; startingEquipment?: EquipmentState; growth?: GrowthDefinition };
    if (character.stats) this.state.stats = { ...this.state.stats, ...character.stats };
    if (typeof character.startingGold === 'number' && this.state.gold === 50) this.state.gold = character.startingGold;
    if (character.growth) {
      this.growth = { ...this.growth, ...character.growth, levelUp: { ...this.growth.levelUp, ...character.growth.levelUp } };
      this.state.experienceToNext = this.growth.experienceToNext;
    }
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
      this.state.skillPoints += this.growth.levelUp.skillPoints;
      this.state.experienceToNext = Math.round(this.state.experienceToNext * this.growth.experienceMultiplier);
      this.state.stats.maxHp += this.growth.levelUp.maxHp;
      this.state.stats.maxMp += this.growth.levelUp.maxMp;
      this.state.stats.attack += this.growth.levelUp.attack;
      this.state.stats.defense += this.growth.levelUp.defense;
      this.state.stats.hp = this.state.stats.maxHp;
      this.state.stats.mp = this.state.stats.maxMp;
      levelsGained += 1;
    }
    return levelsGained;
  }

  learnSkill(skillId: string): boolean {
    const definition = SKILL_DEFINITIONS.find((skill) => skill.id === skillId);
    const learning = definition?.learning ?? { requiredLevel: definition?.requiredLevel ?? 1, skillPoints: 1, prerequisiteSkills: [] };
    if (!definition || this.state.skills.includes(skillId) || this.state.skillPoints < learning.skillPoints || this.state.level < learning.requiredLevel || (learning.prerequisiteSkills ?? []).some((id) => !this.state.skills.includes(id))) return false;
    this.state.skills.push(skillId);
    this.state.skillPoints -= learning.skillPoints;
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
      const learning = skill.learning ?? { requiredLevel: skill.requiredLevel, skillPoints: 1 };
      if (this.state.level < learning.requiredLevel) return `— ${skill.name}：需要等级 ${learning.requiredLevel}（${details}）`;
      return `○ ${skill.name}：可学习（需要 ${learning.skillPoints} 技能点，${details}）`;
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
