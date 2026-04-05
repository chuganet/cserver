import type { LogLevel, LevelOrder } from '../types/levels.js';

/**
 * Индекс уровня в порядке важности (меньше = важнее).
 */
export function levelIndex(level: LogLevel, order: LevelOrder): number {
  const i = order.indexOf(level);
  return i >= 0 ? i : order.length;
}

/**
 * Проверка: уровень не «ниже» порога minLevel (пишем error/warn/… до min включительно по важности).
 */
export function isLevelAtLeast(minLevel: LogLevel, level: LogLevel, order: LevelOrder): boolean {
  return levelIndex(level, order) <= levelIndex(minLevel, order);
}
