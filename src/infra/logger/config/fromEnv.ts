import type { EnvLoaderOptions } from '@env-loader';
import { loadEnv } from '@env-loader';

import { Logger } from '../core/Logger.js';
import type { LoggerConfig } from '../types/config.js';
import { loggerConfigFromEnv, type LoggerEnv } from './loggerConfigFromEnv.js';
import { LOGGER_ENV_SCHEMA } from './loggerEnvSchema.js';

export type { LoggerEnv };

/**
 * Читает `.env` / профильные файлы через env-loader и возвращает {@link LoggerConfig}.
 */
export function loadLoggerConfig(options?: EnvLoaderOptions): LoggerConfig {
  const env = loadEnv(LOGGER_ENV_SCHEMA, options);
  return loggerConfigFromEnv(env);
}

/**
 * Создаёт {@link Logger} с конфигурацией из окружения (E1 + L1).
 */
export function createLoggerFromEnv(options?: EnvLoaderOptions): Logger {
  return new Logger(loadLoggerConfig(options));
}
