export type QuestStatus = 'available' | 'active' | 'completed';

export interface QuestReward {
  gold: number;
  reputation: number;
  experience: number;
  item?: {
    id: string;
    name: string;
    quantity: number;
    type: 'weapon' | 'armor' | 'consumable';
    heal?: number;
  };
}

export interface QuestState {
  status: QuestStatus;
  progress: number;
  required: number;
}

export interface PlayerProgress {
  gold: number;
  reputation: number;
}

export interface QuestDefinition {
  id: string;
  title: string;
  description: string;
  triggerEvent: string;
  condition?: QuestCondition;
  prerequisite?: string;
  reward: QuestReward;
}

export interface QuestCondition {
  type: 'event';
  eventId: string;
  required: number;
}

export interface QuestEventResult {
  quest: QuestDefinition;
  reward: QuestReward;
  unlockedQuest?: QuestDefinition;
}

export type QuestSnapshot = Record<string, QuestState>;

export const QUEST_IDS = {
  banditProblem: 'village_bandit_problem',
  ferryLetter: 'village_ferry_letter',
} as const;

// 任务内容只从 public/data/quests/quests.json 加载。数组保留为运行时注册表，便于场景和存档引用稳定 ID。
export const QUEST_DEFINITIONS: QuestDefinition[] = [];

export class QuestManager {
  private readonly quests: QuestSnapshot = Object.fromEntries(
    QUEST_DEFINITIONS.map((quest) => [quest.id, { status: 'available' as QuestStatus, progress: 0, required: 1 }]),
  );
  private readonly progress: PlayerProgress = { gold: 0, reputation: 0 };

  constructor() {
    this.refreshAvailability();
  }

  loadDefinitions(raw: unknown): void {
    if (!Array.isArray(raw) || raw.length === 0) return;
    for (const item of raw as QuestDefinition[]) {
      const existing = QUEST_DEFINITIONS.find((definition) => definition.id === item.id);
      const normalized = { ...item, triggerEvent: item.condition?.eventId ?? item.triggerEvent, condition: item.condition ?? { type: 'event' as const, eventId: item.triggerEvent, required: 1 } };
      if (existing) Object.assign(existing, normalized);
      else QUEST_DEFINITIONS.push(normalized);
      if (!this.quests[item.id]) this.quests[item.id] = { status: 'available', progress: 0, required: normalized.condition.required };
    }
    this.refreshAvailability();
  }

  restore(snapshot?: QuestSnapshot, playerProgress?: PlayerProgress): void {
    if (snapshot) {
      for (const [id, state] of Object.entries(snapshot)) {
        if (this.quests[id]) {
          this.quests[id] = {
            status: state.status,
            progress: state.progress,
            required: state.required ?? 1,
          };
        }
      }
    }
    if (playerProgress) {
      this.progress.gold = playerProgress.gold ?? 0;
      this.progress.reputation = playerProgress.reputation ?? 0;
    }
    this.refreshAvailability();
  }

  accept(id: string): boolean {
    const quest = this.quests[id];
    const definition = this.getDefinition(id);
    if (!quest || !definition || quest.status !== 'available') return false;
    if (definition.prerequisite && this.quests[definition.prerequisite]?.status !== 'completed') return false;
    quest.status = 'active';
    return true;
  }

  applyEvent(eventId: string): QuestEventResult | null {
    const definition = QUEST_DEFINITIONS.find((item) => (item.condition?.eventId ?? item.triggerEvent) === eventId);
    if (!definition) return null;
    const quest = this.quests[definition.id];
    if (!quest || quest.status !== 'active') return null;
    quest.progress = Math.min(quest.required, quest.progress + 1);
    if (quest.progress < quest.required) return null;
    quest.status = 'completed';
    this.progress.gold += definition.reward.gold;
    this.progress.reputation += definition.reward.reputation;
    this.refreshAvailability();
    return {
      quest: definition,
      reward: definition.reward,
      unlockedQuest: this.getAvailableQuests()[0],
    };
  }

  get(id: string): QuestState | undefined {
    const quest = this.quests[id];
    return quest ? { ...quest } : undefined;
  }

  getDefinition(id: string): QuestDefinition | undefined {
    return QUEST_DEFINITIONS.find((quest) => quest.id === id);
  }

  getAvailableQuests(): QuestDefinition[] {
    return QUEST_DEFINITIONS.filter((definition) => {
      const state = this.quests[definition.id];
      return state.status === 'available' && (!definition.prerequisite || this.quests[definition.prerequisite]?.status === 'completed');
    });
  }

  getActiveQuests(): QuestDefinition[] {
    return QUEST_DEFINITIONS.filter((definition) => this.quests[definition.id]?.status === 'active');
  }

  getCompletedQuests(): QuestDefinition[] {
    return QUEST_DEFINITIONS.filter((definition) => this.quests[definition.id]?.status === 'completed');
  }

  getProgress(): PlayerProgress {
    return { ...this.progress };
  }

  snapshot(): QuestSnapshot {
    return JSON.parse(JSON.stringify(this.quests)) as QuestSnapshot;
  }

  getDisplayText(): string {
    const active = this.getActiveQuests();
    if (active.length > 0) {
      const quest = active[0];
      const state = this.quests[quest.id];
      return `任务：${quest.title} ${state.progress}/${state.required}`;
    }
    const available = this.getAvailableQuests();
    if (available.length > 0) return `任务：可接取「${available[0].title}」`;
    return '任务：当前没有进行中的任务';
  }

  getLogLines(): string[] {
    return QUEST_DEFINITIONS.map((definition) => {
      const state = this.quests[definition.id];
      const reward = `奖励 ${definition.reward.gold} 金、经验 ${definition.reward.experience}、声望 +${definition.reward.reputation}`;
      if (state.status === 'completed') return `✓ ${definition.title}（已完成，${reward}）`;
      if (state.status === 'active') return `• ${definition.title}（进行中 ${state.progress}/${state.required}，${reward}）`;
      if (this.getAvailableQuests().some((quest) => quest.id === definition.id)) return `○ ${definition.title}（可接取，${reward}）`;
      return `— ${definition.title}（未解锁）`;
    });
  }

  private refreshAvailability(): void {
    for (const definition of QUEST_DEFINITIONS) {
      const state = this.quests[definition.id];
      if (state.status === 'active' || state.status === 'completed') continue;
      state.status = !definition.prerequisite || this.quests[definition.prerequisite]?.status === 'completed'
        ? 'available'
        : 'available';
    }
  }
}
