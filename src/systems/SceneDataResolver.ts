export interface EnemyReward { experience: number; questEvent?: string; }
export interface EnemySceneData { name?: string; hp?: number; attack?: number; color?: number; reward?: EnemyReward; }
export interface MapEnemySpawn { enemyType: string; x: number; y: number; respawnTurns?: number; }
export interface NpcDialogueCondition { questId?: string; status?: string; all?: NpcDialogueCondition[]; any?: NpcDialogueCondition[]; }
export interface NpcDialogueBranch { condition?: NpcDialogueCondition; questId?: string; lines: string[]; }

export function resolveEnemyReward(raw: unknown, enemyType: string): EnemyReward {
  const enemy = raw && typeof raw === 'object' ? (raw as Record<string, EnemySceneData>)[enemyType] : undefined;
  return enemy?.reward ?? { experience: 0 };
}

export function resolveMapEnemySpawn(raw: unknown, areaId: string): MapEnemySpawn | undefined {
  const map = raw && typeof raw === 'object' ? (raw as Record<string, { enemySpawn?: MapEnemySpawn }>)[areaId] : undefined;
  return map?.enemySpawn;
}

export function advanceEnemyRespawn(remaining: number, elapsedMs: number): number {
  if (remaining <= 0) return 0;
  return Math.max(0, remaining - Math.floor(elapsedMs / 1000));
}

export function resolveNpcDialogue(raw: unknown, npcId: string, questStatuses: Record<string, string>): NpcDialogueBranch | undefined {
  if (!Array.isArray(raw)) return undefined;
  const npc = raw.find((entry) => entry && typeof entry === 'object' && (entry as Record<string, unknown>).id === npcId) as { dialogues?: NpcDialogueBranch[] } | undefined;
  const matches = (condition?: NpcDialogueCondition): boolean => {
    if (!condition) return true;
    if (condition.questId && questStatuses[condition.questId] !== condition.status) return false;
    if (condition.all && !condition.all.every(matches)) return false;
    if (condition.any && !condition.any.some(matches)) return false;
    return true;
  };
  return npc?.dialogues?.find((dialogue) => matches(dialogue.condition));
}
