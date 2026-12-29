export interface PlayerStats {
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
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

export interface EquipmentState {
  weapon?: string;
  armor?: string;
}

export interface PlayerSnapshot {
  stats: PlayerStats;
  gold: number;
  reputation: number;
  inventory: InventoryItem[];
  equipment: EquipmentState;
}

export class PlayerStateManager {
  private readonly state: PlayerSnapshot = {
    stats: { hp: 100, maxHp: 100, attack: 14, defense: 8, speed: 10 },
    gold: 0,
    reputation: 0,
    inventory: [
      { id: 'iron_sword', name: '精铁剑', quantity: 1, type: 'weapon', attack: 6 },
      { id: 'healing_herb', name: '金疮药', quantity: 2, type: 'consumable', heal: 25 },
    ],
    equipment: {},
  };

  restore(snapshot?: Partial<PlayerSnapshot>): void {
    if (!snapshot) return;
    if (snapshot.stats) this.state.stats = { ...this.state.stats, ...snapshot.stats };
    if (typeof snapshot.gold === 'number') this.state.gold = snapshot.gold;
    if (typeof snapshot.reputation === 'number') this.state.reputation = snapshot.reputation;
    if (snapshot.inventory) this.state.inventory = snapshot.inventory.map((item) => ({ ...item }));
    if (snapshot.equipment) this.state.equipment = { ...snapshot.equipment };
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

  addItem(item: InventoryItem): void {
    const existing = this.state.inventory.find((entry) => entry.id === item.id);
    if (existing) existing.quantity += item.quantity;
    else this.state.inventory.push({ ...item });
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
