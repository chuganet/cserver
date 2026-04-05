import type { LogEntry } from './entry.js';

/**
 * Транспорт вывода: файл, консоль, кастомные sink’и.
 */
export interface Transport {
  /**
   * Запись одной строки лога.
   * @param line — уже отформатированная строка (без цветов для файла).
   * @param entry — полная запись (для цветного консольного вывода).
   */
  write(line: string, entry: LogEntry): void | Promise<void>;

  /** Дождаться завершения буферизованных операций. */
  flush?(): Promise<void>;

  /** Освободить ресурсы. */
  close?(): Promise<void>;
}
