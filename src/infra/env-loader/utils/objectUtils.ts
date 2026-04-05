export function shallowFreeze<T extends Record<string, unknown>>(obj: T): Readonly<T> {
  return Object.freeze(obj);
}

/** Объединение записей: поздние ключи перекрывают ранние. */
export function mergeRecords(...parts: readonly Record<string, string>[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const p of parts) {
    for (const k of Object.keys(p)) {
      const v = p[k];
      if (v !== undefined) {
        out[k] = v;
      }
    }
  }
  return out;
}
