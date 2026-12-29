export interface GameDataRegistry { quests?: unknown; skills?: unknown; enemies?: unknown; maps?: unknown; characters?: unknown; items?: unknown; shop?: unknown; errors?: string[]; }
import { validateArray } from './DataValidator';

export class DataLoader {
  static async loadAll(): Promise<GameDataRegistry> {
    const [quests, skills, enemies, maps, characters, items, shop] = await Promise.all([
      this.load('/data/quests/quests.json'),
      this.load('/data/skills/skills.json'),
      this.load('/data/enemies/enemies.json'),
      this.load('/data/maps/maps.json'),
      this.load('/data/characters/characters.json'),
      this.load('/data/items/items.json'),
      this.load('/data/shop/shop.json'),
    ]);
    const errors = [
      ...validateArray(quests, 'quests', ['id', 'title']).errors,
      ...validateArray(skills, 'skills', ['id', 'name', 'cost']).errors,
      ...validateArray(enemies, 'enemies', []).errors,
      ...validateArray(characters, 'characters', ['id', 'stats']).errors,
      ...validateArray(items, 'items', ['id', 'name', 'type']).errors,
      ...validateArray(shop, 'shop', ['itemId', 'price']).errors,
    ];
    return { quests, skills, enemies, maps, characters, items, shop, errors };
  }

  private static async load(path: string): Promise<unknown> {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`数据加载失败：${path}`);
    return response.json();
  }
}
