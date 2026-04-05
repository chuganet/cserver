import { ALL_LOG_LEVELS, DEFAULT_LEVEL_ORDER } from '../constants.js';

/** Уровень логирования. */
export type LogLevel = (typeof ALL_LOG_LEVELS)[number];

/** Порядок уровней для minLevel (индекс меньше = важнее). */
export type LevelOrder = readonly LogLevel[];

export { ALL_LOG_LEVELS, DEFAULT_LEVEL_ORDER };
