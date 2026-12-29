export type QuestStatus = 'available' | 'active' | 'completed';

export interface QuestState {
  status: QuestStatus;
  progress: number;
}

export type QuestSnapshot = Record<string, QuestState>;

export const QUEST_IDS = {
  banditProblem: 'village_bandit_problem',
} as const;

export class QuestManager {
  private readonly quests: QuestSnapshot = {
    [QUEST_IDS.banditProblem]: { status: 'available', progress: 0 },
  };

  restore(snapshot?: QuestSnapshot): void {
    if (!snapshot) return;
    for (const [id, state] of Object.entries(snapshot)) {
      if (this.quests[id]) {
        this.quests[id] = { status: state.status, progress: state.progress };
      }
    }
  }

  accept(id: string): boolean {
    const quest = this.quests[id];
    if (!quest || quest.status !== 'available') return false;
    quest.status = 'active';
    return true;
  }

  applyEvent(eventId: string): boolean {
    const quest = this.quests[QUEST_IDS.banditProblem];
    if (eventId !== 'bandit_defeated' || quest.status !== 'active') return false;
    quest.progress = 1;
    quest.status = 'completed';
    return true;
  }

  get(id: string): QuestState | undefined {
    const quest = this.quests[id];
    return quest ? { ...quest } : undefined;
  }

  snapshot(): QuestSnapshot {
    return JSON.parse(JSON.stringify(this.quests)) as QuestSnapshot;
  }

  getDisplayText(): string {
    const quest = this.quests[QUEST_IDS.banditProblem];
    if (quest.status === 'available') return '任务：与村口老人交谈';
    if (quest.status === 'active') return `任务：驱逐山贼 ${quest.progress}/1`;
    return '任务：驱逐山贼 已完成';
  }
}
