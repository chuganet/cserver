import { fileURLToPath } from 'node:url';

import { DEFAULT_LEVEL_ORDER, DEFAULT_MAX_ARRAY_ITEMS, DEFAULT_MAX_DEPTH } from '../constants.js';
import { MessageFormatter } from '../formatters/messageFormatter.js';
import type { FormatterOptions } from '../types/config.js';
import type { LogEntry } from '../types/entry.js';
import type { LogLevel, LevelOrder } from '../types/levels.js';
import type { LoggerConfig } from '../types/config.js';
import type { Transport } from '../types/transport.js';
import { ConsoleTransport } from '../transports/ConsoleTransport.js';
import { parseCallSite } from '../utils/stack.js';
import { extractMessageParts } from '../utils/serialize.js';
import { isLevelAtLeast } from '../utils/levels.js';

const LOGGER_ROOT = fileURLToPath(new URL('..', import.meta.url));

/**
 * Асинхронный логгер: очередь на промисах не блокирует event loop синхронной записью.
 */
export class Logger {
  private queue: Promise<void> = Promise.resolve();
  private readonly minLevel: LogLevel;
  private readonly levelOrder: LevelOrder;
  private readonly transports: readonly Transport[];
  private readonly formatter: MessageFormatter;
  private readonly defaultContext: Readonly<Record<string, unknown>>;
  private readonly formatOptions: FormatterOptions | undefined;
  private readonly serializeOpts: { maxDepth: number; maxArrayItems: number };

  /**
   * @param config — пустой объект даёт консольный транспорт и minLevel `info`.
   */
  constructor(config: LoggerConfig = {}) {
    this.minLevel = config.minLevel ?? 'info';
    this.levelOrder = config.levelOrder ?? [...DEFAULT_LEVEL_ORDER];
    this.transports =
      config.transports !== undefined && config.transports.length > 0
        ? [...config.transports]
        : [new ConsoleTransport()];
    this.formatOptions = config.format ? { ...config.format } : undefined;
    this.formatter = new MessageFormatter(this.formatOptions);
    this.defaultContext = { ...config.defaultContext };
    const f = config.format;
    this.serializeOpts = {
      maxDepth: f?.maxDepth ?? DEFAULT_MAX_DEPTH,
      maxArrayItems: f?.maxArrayItems ?? DEFAULT_MAX_ARRAY_ITEMS,
    };
  }

  /** Уровень `error`. */
  error(...args: readonly unknown[]): void {
    this.enqueueWithStack('error', args);
  }

  /** Уровень `warn`. */
  warn(...args: readonly unknown[]): void {
    this.enqueueWithStack('warn', args);
  }

  /** Уровень `info`. */
  info(...args: readonly unknown[]): void {
    this.enqueueWithStack('info', args);
  }

  /** Уровень `debug`. */
  debug(...args: readonly unknown[]): void {
    this.enqueueWithStack('debug', args);
  }

  /** Уровень `trace`. */
  trace(...args: readonly unknown[]): void {
    this.enqueueWithStack('trace', args);
  }

  /**
   * Дочерний логгер: те же транспорты и настройки, объединённый `defaultContext`.
   */
  child(extraContext: Readonly<Record<string, unknown>>): Logger {
    return new Logger({
      minLevel: this.minLevel,
      levelOrder: [...this.levelOrder],
      transports: this.transports,
      ...(this.formatOptions !== undefined ? { format: { ...this.formatOptions } } : {}),
      defaultContext: { ...this.defaultContext, ...extraContext },
    });
  }

  /**
   * Дождаться записи всех запланированных сообщений и `flush` транспортов.
   */
  flush(): Promise<void> {
    return this.enqueue(async () => {
      for (const t of this.transports) {
        await t.flush?.();
      }
    });
  }

  /**
   * Flush и `close` у транспортов.
   */
  close(): Promise<void> {
    return this.enqueue(async () => {
      for (const t of this.transports) {
        await t.flush?.();
        await t.close?.();
      }
    });
  }

  private enqueueWithStack(level: LogLevel, args: readonly unknown[]): void {
    const stack = new Error().stack;
    void this.enqueue(() => this.emit(level, args, stack));
  }

  private enqueue(fn: () => void | Promise<void>): Promise<void> {
    const next = this.queue.then(() => fn());
    this.queue = next.catch(() => {});
    return next;
  }

  private async emit(
    level: LogLevel,
    args: readonly unknown[],
    stack: string | undefined,
  ): Promise<void> {
    if (!isLevelAtLeast(this.minLevel, level, this.levelOrder)) {
      return;
    }

    const site = parseCallSite(stack, LOGGER_ROOT);
    const { message, metadata } = extractMessageParts(args, this.serializeOpts);

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      file: site.file,
      function: site.function,
      line: site.line,
      metadata,
      context: { ...this.defaultContext },
    };

    for (const t of this.transports) {
      const useColor = t instanceof ConsoleTransport;
      const line = this.formatter.format(entry, useColor);
      await Promise.resolve(t.write(line, entry));
    }
  }
}
