import type { LoggerConfig } from '../types/config.js';
import { Logger } from './Logger.js';

/**
 * Фабрика логгера с тем же поведением, что и `new Logger(config)`.
 */
export function createLogger(config?: LoggerConfig): Logger {
  return new Logger(config);
}
