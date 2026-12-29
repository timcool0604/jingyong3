export interface ValidationResult { value: unknown; errors: string[]; }
export function validateArray(value: unknown, name: string, requiredFields: string[]): ValidationResult {
  const errors: string[] = [];
  if (!Array.isArray(value)) return { value: [], errors: [`${name} 必须是数组`] };
  value.forEach((item, index) => { if (!item || typeof item !== 'object') errors.push(`${name}[${index}] 必须是对象`); else requiredFields.forEach((field) => { if (!(field in (item as Record<string, unknown>))) errors.push(`${name}[${index}] 缺少字段 ${field}`); }); });
  return { value, errors };
}
