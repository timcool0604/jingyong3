export interface GameDataRegistry { quests?: unknown; skills?: unknown; enemies?: unknown; maps?: unknown; }

export class DataLoader {
  static async loadAll(): Promise<GameDataRegistry> {
    const [quests, skills, enemies, maps] = await Promise.all([
      this.load('/data/quests/quests.json'),
      this.load('/data/skills/skills.json'),
      this.load('/data/enemies/enemies.json'),
      this.load('/data/maps/maps.json'),
    ]);
    return { quests, skills, enemies, maps };
  }

  private static async load(path: string): Promise<unknown> {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`数据加载失败：${path}`);
    return response.json();
  }
}
