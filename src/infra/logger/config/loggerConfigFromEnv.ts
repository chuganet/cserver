import type { InferSchema } from '@env-loader';

import type { FormatterOptions, LoggerConfig } from '../types/config.js';
import type { Transport } from '../types/transport.js';
import { ConsoleTransport } from '../transports/ConsoleTransport.js';
import { FileTransport } from '../transports/FileTransport.js';
import { LOGGER_ENV_SCHEMA } from './loggerEnvSchema.js';

/** Результат `loadEnv(LOGGER_ENV_SCHEMA, …)`. */
export type LoggerEnv = InferSchema<typeof LOGGER_ENV_SCHEMA>;

/**
 * Строит {@link LoggerConfig} из уже загруженных переменных окружения.
 */
export function loggerConfigFromEnv(env: LoggerEnv): LoggerConfig {
  const transports: Transport[] = [];

  if (env.LOGGER_CONSOLE) {
    transports.push(new ConsoleTransport());
  }

  const filePath = env.LOGGER_FILE?.trim();
  if (filePath !== undefined && filePath !== '') {
    transports.push(
      new FileTransport({
        filename: filePath,
        maxFiles: env.LOGGER_FILE_MAX_FILES,
        ...(env.LOGGER_FILE_MAX_BYTES !== undefined ? { maxSize: env.LOGGER_FILE_MAX_BYTES } : {}),
      }),
    );
  }

  const tpl = env.LOGGER_TEMPLATE?.trim();
  const mp = env.LOGGER_METADATA_PREFIX?.trim();
  const cp = env.LOGGER_CONTEXT_PREFIX?.trim();

  const format: FormatterOptions = {
    maxDepth: env.LOGGER_MAX_DEPTH,
    maxArrayItems: env.LOGGER_MAX_ARRAY_ITEMS,
    ...(tpl !== undefined && tpl !== '' ? { template: tpl } : {}),
    ...(mp !== undefined && mp !== '' ? { metadataPrefix: mp } : {}),
    ...(cp !== undefined && cp !== '' ? { contextPrefix: cp } : {}),
  };

  return {
    minLevel: env.LOGGER_MIN_LEVEL,
    transports,
    format,
  };
}
