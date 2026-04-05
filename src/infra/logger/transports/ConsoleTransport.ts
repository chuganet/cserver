import type { LogEntry } from '../types/entry.js';
import type { Transport } from '../types/transport.js';

/**
 * Вывод в `process.stdout` или `process.stderr` (для `error`).
 * Поле `colorize` используется логгером для выбора цветного форматирования.
 */
export class ConsoleTransport implements Transport {
  /** Признак для {@link Logger}: применять ANSI в форматтере. */
  readonly colorize = true as const;

  write(line: string, entry: LogEntry): void {
    const stream = entry.level === 'error' ? process.stderr : process.stdout;
    stream.write(`${line}\n`);
  }
}
