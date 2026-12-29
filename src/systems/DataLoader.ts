export interface GameDataRegistry { quests?: unknown; skills?: unknown; enemies?: unknown; maps?: unknown; characters?: unknown; items?: unknown; shop?: unknown; npcs?: unknown; errors?: string[]; }
import { validateArray, validateCharacterReferences, validateEnemyDefinitions, validateGrowthDefinitions, validateMapDefinitions, validateNpcDialogues, validateSkillLearning, validateQuestConditions, validateQuestReferences, validateRanges, validateUniqueIds } from './DataValidator';

export class DataLoader {
  static async loadAll(): Promise<GameDataRegistry> {
    const errors: string[] = [];
    const safe = (path: string) => this.load(path).catch((error: Error) => { errors.push(error.message); return []; });
    const [quests, skills, enemies, maps, characters, items, shop, npcs] = await Promise.all([
      safe('./data/quests/quests.json'), safe('./data/skills/skills.json'), safe('./data/enemies/enemies.json'), safe('./data/maps/maps.json'),
      safe('./data/characters/characters.json'), safe('./data/items/items.json'), safe('./data/shop/shop.json'), safe('./data/npcs/npcs.json'),
    ]);
    errors.push(...[
      ...validateArray(quests, 'quests', ['id', 'title']).errors,
      ...validateArray(skills, 'skills', ['id', 'name', 'cost']).errors,
      ...validateEnemyDefinitions(enemies),
      ...validateMapDefinitions(maps),
      ...validateNpcDialogues(npcs),
      ...validateArray(characters, 'characters', ['id', 'stats']).errors,
      ...validateArray(items, 'items', ['id', 'name', 'type']).errors,
      ...validateArray(shop, 'shop', ['itemId', 'price']).errors,
      ...validateUniqueIds(quests, 'quests'),
      ...validateUniqueIds(skills, 'skills'),
      ...validateUniqueIds(characters, 'characters'),
      ...validateUniqueIds(items, 'items'),
      ...validateQuestReferences(quests),
      ...validateQuestConditions(quests),
      ...validateCharacterReferences(characters, items),
      ...validateGrowthDefinitions(characters),
      ...validateSkillLearning(skills),
      ...validateRanges(skills, 'skills', ['cost', 'cooldown', 'requiredLevel']),
      ...validateRanges(shop, 'shop', ['price']),
    ]);
    return { quests, skills, enemies, maps, characters, items, shop, npcs, errors };
  }

  private static async load(path: string): Promise<unknown> {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`数据加载失败：${path}`);
    return response.json();
  }
}
