export interface ValidationResult { value: unknown; errors: string[]; }
export function validateArray(value: unknown, name: string, requiredFields: string[]): ValidationResult {
  const errors: string[] = [];
  if (!Array.isArray(value)) return { value: [], errors: [`${name} 必须是数组`] };
  value.forEach((item, index) => {
    if (!item || typeof item !== 'object') errors.push(`${name}[${index}] 必须是对象`);
    else requiredFields.forEach((field) => { if (!(field in (item as Record<string, unknown>))) errors.push(`${name}[${index}] 缺少字段 ${field}`); });
  });
  return { value, errors };
}

export function validateUniqueIds(value: unknown, name: string, field = 'id'): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const errors: string[] = [];
  value.forEach((item, index) => {
    const id = item && typeof item === 'object' ? (item as Record<string, unknown>)[field] : undefined;
    if (typeof id !== 'string' || !id) return;
    if (seen.has(id)) errors.push(`${name}[${index}] ID 重复：${id}`);
    seen.add(id);
  });
  return errors;
}

export function validateRanges(value: unknown, name: string, fields: string[]): string[] {
  if (!Array.isArray(value)) return [];
  const errors: string[] = [];
  value.forEach((item, index) => {
    if (!item || typeof item !== 'object') return;
    for (const field of fields) {
      const number = (item as Record<string, unknown>)[field];
      if (typeof number !== 'number' || number < 0) errors.push(`${name}[${index}].${field} 必须是非负数`);
    }
  });
  return errors;
}

export function validateQuestReferences(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const ids = new Set(value.filter((item) => item && typeof item === 'object').map((item) => (item as Record<string, unknown>).id));
  return value.flatMap((item, index) => {
    const prerequisite = item && typeof item === 'object' ? (item as Record<string, unknown>).prerequisite : undefined;
    return typeof prerequisite === 'string' && !ids.has(prerequisite) ? [`quests[${index}] 前置任务不存在：${prerequisite}`] : [];
  });
}

export function validateCharacterReferences(characters: unknown, items: unknown): string[] {
  if (!Array.isArray(characters)) return [];
  const itemIds = new Set(Array.isArray(items) ? items.map((item) => item && typeof item === 'object' ? (item as Record<string, unknown>).id : undefined) : []);
  const errors: string[] = [];
  characters.forEach((character, index) => {
    if (!character || typeof character !== 'object') return;
    const entry = character as Record<string, unknown>;
    const startingItems = entry.startingItems;
    if (startingItems !== undefined) {
      if (!Array.isArray(startingItems)) errors.push(`characters[${index}].startingItems 必须是数组`);
      else startingItems.forEach((item, itemIndex) => {
        if (!item || typeof item !== 'object') return;
        const id = (item as Record<string, unknown>).id;
        if (typeof id !== 'string' || !itemIds.has(id)) errors.push(`characters[${index}].startingItems[${itemIndex}] 物品不存在：${String(id)}`);
        const quantity = (item as Record<string, unknown>).quantity;
        if (typeof quantity !== 'number' || quantity <= 0) errors.push(`characters[${index}].startingItems[${itemIndex}].quantity 必须是正数`);
      });
    }
    const equipment = entry.startingEquipment;
    if (equipment && typeof equipment === 'object') {
      for (const slot of ['weapon', 'armor']) {
        const id = (equipment as Record<string, unknown>)[slot];
        if (id !== undefined && (typeof id !== 'string' || !itemIds.has(id))) errors.push(`characters[${index}].startingEquipment.${slot} 物品不存在：${String(id)}`);
      }
    }
  });
  return errors;
}

export function validateEnemyDefinitions(value: unknown): string[] {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return ['enemies 必须是对象'];
  const errors: string[] = [];
  Object.entries(value as Record<string, unknown>).forEach(([id, enemy]) => {
    if (!enemy || typeof enemy !== 'object') { errors.push(`enemies.${id} 必须是对象`); return; }
    const entry = enemy as Record<string, unknown>;
    for (const field of ['hp', 'attack']) if (typeof entry[field] !== 'number' || (entry[field] as number) <= 0) errors.push(`enemies.${id}.${field} 必须是正数`);
    const ai = entry.ai;
    if (!ai || typeof ai !== 'object') { errors.push(`enemies.${id}.ai 缺失`); return; }
    const aiRecord = ai as Record<string, unknown>;
    for (const field of ['poisonChance', 'stunChance']) if (typeof aiRecord[field] !== 'number' || (aiRecord[field] as number) < 0 || (aiRecord[field] as number) > 100) errors.push(`enemies.${id}.ai.${field} 必须在 0 到 100 之间`);
    for (const field of ['poisonTurns', 'stunTurns', 'minDamage', 'maxDamage']) if (typeof aiRecord[field] !== 'number' || (aiRecord[field] as number) < 0) errors.push(`enemies.${id}.ai.${field} 必须是非负数`);
    if (typeof aiRecord.minDamage === 'number' && typeof aiRecord.maxDamage === 'number' && aiRecord.minDamage > aiRecord.maxDamage) errors.push(`enemies.${id}.ai.minDamage 不能大于 maxDamage`);
  });
  return errors;
}

export function validateQuestConditions(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const errors: string[] = [];
  value.forEach((quest, index) => {
    if (!quest || typeof quest !== 'object') return;
    const entry = quest as Record<string, unknown>;
    const condition = entry.condition;
    if (!condition || typeof condition !== 'object') { errors.push(`quests[${index}] 缺少 condition`); return; }
    const record = condition as Record<string, unknown>;
    if (record.type !== 'event') errors.push(`quests[${index}].condition.type 必须是 event`);
    if (typeof record.eventId !== 'string' || !record.eventId) errors.push(`quests[${index}].condition.eventId 必须是非空字符串`);
    if (typeof record.required !== 'number' || record.required <= 0) errors.push(`quests[${index}].condition.required 必须是正数`);
  });
  return errors;
}

export function validateGrowthDefinitions(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const errors: string[] = [];
  value.forEach((character, index) => {
    const growth = character && typeof character === 'object' ? (character as Record<string, unknown>).growth : undefined;
    if (!growth || typeof growth !== 'object') { errors.push(`characters[${index}] 缺少 growth`); return; }
    const record = growth as Record<string, unknown>;
    if (typeof record.experienceToNext !== 'number' || record.experienceToNext <= 0) errors.push(`characters[${index}].growth.experienceToNext 必须是正数`);
    if (typeof record.experienceMultiplier !== 'number' || record.experienceMultiplier <= 1) errors.push(`characters[${index}].growth.experienceMultiplier 必须大于 1`);
    const levelUp = record.levelUp;
    if (!levelUp || typeof levelUp !== 'object') { errors.push(`characters[${index}].growth.levelUp 缺失`); return; }
    ['maxHp', 'maxMp', 'attack', 'defense', 'skillPoints'].forEach((field) => {
      if (typeof (levelUp as Record<string, unknown>)[field] !== 'number' || ((levelUp as Record<string, unknown>)[field] as number) < 0) errors.push(`characters[${index}].growth.levelUp.${field} 必须是非负数`);
    });
  });
  return errors;
}

export function validateSkillLearning(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const ids = new Set(value.map((skill) => skill && typeof skill === 'object' ? (skill as Record<string, unknown>).id : undefined));
  const errors: string[] = [];
  value.forEach((skill, index) => {
    if (!skill || typeof skill !== 'object') return;
    const learning = (skill as Record<string, unknown>).learning;
    if (!learning || typeof learning !== 'object') { errors.push(`skills[${index}] 缺少 learning`); return; }
    const record = learning as Record<string, unknown>;
    if (typeof record.requiredLevel !== 'number' || record.requiredLevel < 1) errors.push(`skills[${index}].learning.requiredLevel 必须是正整数`);
    if (typeof record.skillPoints !== 'number' || record.skillPoints < 1) errors.push(`skills[${index}].learning.skillPoints 必须是正整数`);
    if (record.prerequisiteSkills !== undefined) {
      if (!Array.isArray(record.prerequisiteSkills)) errors.push(`skills[${index}].learning.prerequisiteSkills 必须是数组`);
      else record.prerequisiteSkills.forEach((id) => { if (typeof id !== 'string' || !ids.has(id)) errors.push(`skills[${index}] 前置武功不存在：${String(id)}`); });
    }
  });
  return errors;
}

export function validateMapDefinitions(value: unknown): string[] {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return ['maps 必须是对象'];
  const errors: string[] = [];
  Object.entries(value as Record<string, unknown>).forEach(([id, map]) => {
    if (!map || typeof map !== 'object') { errors.push(`maps.${id} 必须是对象`); return; }
    const entry = map as Record<string, unknown>;
    if (typeof entry.path !== 'string' || !entry.path) errors.push(`maps.${id}.path 必须是非空字符串`);
    if (entry.event !== undefined) {
      const event = entry.event;
      if (!event || typeof event !== 'object' || typeof (event as Record<string, unknown>).id !== 'string' || !(event as Record<string, unknown>).id) errors.push(`maps.${id}.event.id 必须是非空字符串`);
    }
    if (entry.enemySpawn !== undefined) {
      const spawn = entry.enemySpawn;
      if (!spawn || typeof spawn !== 'object') errors.push(`maps.${id}.enemySpawn 必须是对象`);
      else {
        const record = spawn as Record<string, unknown>;
        if (typeof record.enemyType !== 'string' || !record.enemyType) errors.push(`maps.${id}.enemySpawn.enemyType 必须是非空字符串`);
        for (const field of ['x', 'y', 'respawnTurns']) if (record[field] !== undefined && (typeof record[field] !== 'number' || (record[field] as number) < 0)) errors.push(`maps.${id}.enemySpawn.${field} 必须是非负数`);
      }
    }
  });
  return errors;
}

export function validateNpcDialogues(value: unknown): string[] {
  if (!Array.isArray(value)) return ['npcs 必须是数组'];
  const errors: string[] = [];
  value.forEach((npc, index) => {
    if (!npc || typeof npc !== 'object') { errors.push(`npcs[${index}] 必须是对象`); return; }
    const entry = npc as Record<string, unknown>;
    if (typeof entry.id !== 'string' || !entry.id) errors.push(`npcs[${index}].id 必须是非空字符串`);
    if (!Array.isArray(entry.dialogues) || entry.dialogues.length === 0) { errors.push(`npcs[${index}].dialogues 必须是非空数组`); return; }
    (entry.dialogues as unknown[]).forEach((dialogue, dialogueIndex) => {
      if (!dialogue || typeof dialogue !== 'object') return;
      const lines = (dialogue as Record<string, unknown>).lines;
      if (!Array.isArray(lines) || lines.some((line) => typeof line !== 'string' || !line)) errors.push(`npcs[${index}].dialogues[${dialogueIndex}].lines 必须是非空字符串数组`);
      const condition = (dialogue as Record<string, unknown>).condition;
      if (condition !== undefined && (!condition || typeof condition !== 'object')) errors.push(`npcs[${index}].dialogues[${dialogueIndex}].condition 必须是对象`);
    });
  });
  return errors;
}
