export interface EnemyReward { experience: number; questEvent?: string; }
export interface EnemySceneData { name?: string; hp?: number; attack?: number; color?: number; reward?: EnemyReward; }
export interface MapEnemySpawn { enemyType: string; x: number; y: number; respawnTurns?: number; }
export interface NpcDialogueBranch { condition?: { questId?: string; status?: string }; questId?: string; lines: string[]; }

export function resolveEnemyReward(raw: unknown, enemyType: string): EnemyReward {
  const enemy = raw && typeof raw === 'object' ? (raw as Record<string, EnemySceneData>)[enemyType] : undefined;
  return enemy?.reward ?? { experience: 0 };
}

export function resolveMapEnemySpawn(raw: unknown, areaId: string): MapEnemySpawn | undefined {
  const map = raw && typeof raw === 'object' ? (raw as Record<string, { enemySpawn?: MapEnemySpawn }>)[areaId] : undefined;
  return map?.enemySpawn;
}

export function resolveNpcDialogue(raw: unknown, npcId: string, questStatuses: Record<string, string>): NpcDialogueBranch | undefined {
  if (!Array.isArray(raw)) return undefined;
  const npc = raw.find((entry) => entry && typeof entry === 'object' && (entry as Record<string, unknown>).id === npcId) as { dialogues?: NpcDialogueBranch[] } | undefined;
  return npc?.dialogues?.find((dialogue) => {
    const condition = dialogue.condition;
    return !condition || (!condition.questId || questStatuses[condition.questId] === condition.status);
  });
}
