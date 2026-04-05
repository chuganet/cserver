/**
 * Возвращает список обязательных ключей схемы, для которых нет значения в raw.
 */
export function findMissingRequired(
  requiredKeys: readonly string[],
  raw: Readonly<Record<string, string | undefined>>,
): string[] {
  const missing: string[] = [];
  for (const key of requiredKeys) {
    const v = raw[key];
    if (v === undefined || v === '') {
      missing.push(key);
    }
  }
  return missing;
}
