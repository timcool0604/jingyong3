import type { QuestManager } from './QuestManager';

export type AreaId = 'village' | 'forest' | 'ferry';

export interface AreaDefinition {
  id: AreaId;
  name: string;
  description: string;
  unlockQuest?: string;
  eventId?: string;
  eventName?: string;
}

export interface WorldSnapshot {
  unlockedAreas: AreaId[];
  visitedAreas: AreaId[];
  eventFlags: string[];
}

export const AREA_DEFINITIONS: AreaDefinition[] = [
  { id: 'village', name: '青石村', description: '任务和商店的起点。' },
  { id: 'forest', name: '青竹山林', description: '山贼出没的山路，藏着草药。', unlockQuest: 'village_bandit_problem', eventId: 'forest_herb_found', eventName: '采集山林草药' },
  { id: 'ferry', name: '东边渡口', description: '通往更大江湖的水路。', unlockQuest: 'village_ferry_letter', eventId: 'ferry_waypoint_found', eventName: '调查渡口告示' },
];

export class WorldManager {
  private readonly state: WorldSnapshot = {
    unlockedAreas: ['village'],
    visitedAreas: ['village'],
    eventFlags: [],
  };

  restore(snapshot?: WorldSnapshot): void {
    if (!snapshot) return;
    this.state.unlockedAreas = [...new Set(snapshot.unlockedAreas ?? ['village'])];
    this.state.visitedAreas = [...new Set(snapshot.visitedAreas ?? ['village'])];
    this.state.eventFlags = [...new Set(snapshot.eventFlags ?? [])];
  }

  updateUnlocks(quests: QuestManager): boolean {
    let changed = false;
    for (const area of AREA_DEFINITIONS) {
      if (!area.unlockQuest || this.state.unlockedAreas.includes(area.id)) continue;
      if (quests.get(area.unlockQuest)?.status === 'completed' || quests.get(area.unlockQuest)?.status === 'active') {
        this.state.unlockedAreas.push(area.id);
        changed = true;
      }
    }
    return changed;
  }

  canEnter(areaId: AreaId): boolean {
    return this.state.unlockedAreas.includes(areaId);
  }

  markVisited(areaId: AreaId): void {
    if (!this.state.visitedAreas.includes(areaId)) this.state.visitedAreas.push(areaId);
  }

  applyEvent(eventId?: string): boolean {
    if (!eventId || this.state.eventFlags.includes(eventId)) return false;
    this.state.eventFlags.push(eventId);
    return true;
  }

  getAreas(): AreaDefinition[] {
    return AREA_DEFINITIONS.map((area) => ({ ...area }));
  }

  getArea(areaId: AreaId): AreaDefinition {
    return AREA_DEFINITIONS.find((area) => area.id === areaId) ?? AREA_DEFINITIONS[0];
  }

  hasEvent(eventId?: string): boolean {
    return !!eventId && this.state.eventFlags.includes(eventId);
  }

  snapshot(): WorldSnapshot {
    return JSON.parse(JSON.stringify(this.state)) as WorldSnapshot;
  }
}
