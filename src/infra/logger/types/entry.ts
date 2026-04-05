import type { LogLevel } from './levels.js';

/**
 * Запись лога: структурированные поля + сырые аргументы после основного сообщения.
 */
export interface LogEntry {
  /** Время в ISO 8601 с миллисекундами. */
  readonly timestamp: string;
  readonly level: LogLevel;
  /** Основное сообщение (первая часть аргументов). */
  readonly message: string;
  /** Файл вызова (по стеку). */
  readonly file: string;
  /** Имя функции / метода вызова. */
  readonly function: string;
  /** Номер строки. */
  readonly line: string;
  /** Дополнительные аргументы вызова логгера. */
  readonly metadata: readonly unknown[];
  /** Постоянный контекст (child / defaultContext). */
  readonly context: Readonly<Record<string, unknown>>;
}
