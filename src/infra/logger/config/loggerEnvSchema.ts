import { defineSchema } from '@env-loader';

/**
 * Схема переменных `LOGGER_*` для пакета **L1**.
 *
 * Загрузка: `loadEnv(LOGGER_ENV_SCHEMA, options)` (E1) или готовые
 * {@link loadLoggerConfig} / {@link createLoggerFromEnv} из `./fromEnv.js`.
 */
export const LOGGER_ENV_SCHEMA = defineSchema({
  LOGGER_MIN_LEVEL: {
    type: 'enum',
    values: ['error', 'warn', 'info', 'debug', 'trace'] as const,
    default: 'info',
  },
  LOGGER_CONSOLE: {
    type: 'boolean',
    default: true,
  },
  LOGGER_FILE: {
    type: 'string',
    required: false,
  },
  LOGGER_FILE_MAX_BYTES: {
    type: 'number',
    required: false,
    integer: true,
    min: 1,
  },
  LOGGER_FILE_MAX_FILES: {
    type: 'number',
    default: 5,
    integer: true,
    min: 1,
  },
  LOGGER_TEMPLATE: {
    type: 'string',
    required: false,
  },
  LOGGER_METADATA_PREFIX: {
    type: 'string',
    required: false,
  },
  LOGGER_CONTEXT_PREFIX: {
    type: 'string',
    required: false,
  },
  LOGGER_MAX_DEPTH: {
    type: 'number',
    default: 4,
    integer: true,
    min: 0,
  },
  LOGGER_MAX_ARRAY_ITEMS: {
    type: 'number',
    default: 50,
    integer: true,
    min: 1,
  },
});
