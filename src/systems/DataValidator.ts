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
