import { DEFAULT_LOG_TEMPLATE, DEFAULT_MAX_ARRAY_ITEMS, DEFAULT_MAX_DEPTH } from '../constants.js';
import type { LogEntry } from '../types/entry.js';
import type { FormatterOptions } from '../types/config.js';
import { ansi, paint } from '../utils/ansi.js';
import { formatUnknown } from '../utils/serialize.js';
import type { LogLevel } from '../types/levels.js';

const FIELD_RE = /\{([a-z]+)\}/g;

function levelColor(level: LogLevel): string {
  switch (level) {
    case 'error':
      return ansi.red;
    case 'warn':
      return ansi.yellow;
    case 'info':
      return ansi.green;
    case 'debug':
      return ansi.cyan;
    case 'trace':
      return ansi.gray;
    default: {
      const _ex: never = level;
      return _ex;
    }
  }
}

/**
 * Формирование строки лога по шаблону с плейсхолдерами `{field}`.
 */
export class MessageFormatter {
  private readonly template: string;
  private readonly metadataPrefix: string;
  private readonly contextPrefix: string;
  private readonly maxDepth: number;
  private readonly maxArrayItems: number;

  constructor(options: FormatterOptions = {}) {
    this.template = options.template ?? DEFAULT_LOG_TEMPLATE;
    this.metadataPrefix = options.metadataPrefix ?? ' | ';
    this.contextPrefix = options.contextPrefix ?? ' | ctx: ';
    this.maxDepth = options.maxDepth ?? DEFAULT_MAX_DEPTH;
    this.maxArrayItems = options.maxArrayItems ?? DEFAULT_MAX_ARRAY_ITEMS;
  }

  /**
   * @param useColor — подсветка уровня и времени (для консоли).
   */
  format(entry: LogEntry, useColor: boolean): string {
    const ser = { maxDepth: this.maxDepth, maxArrayItems: this.maxArrayItems };
    const metaStr = this.formatMetadata(entry.metadata, ser);
    const ctxStr = this.formatContext(entry.context, ser);

    const raw: Record<string, string> = {
      timestamp: entry.timestamp,
      level: entry.level,
      file: entry.file,
      function: entry.function,
      line: entry.line,
      message: entry.message,
      metadata: metaStr === '' ? '' : `${this.metadataPrefix}${metaStr}`,
      context: ctxStr === '' ? '' : `${this.contextPrefix}${ctxStr}`,
    };

    if (useColor) {
      raw.timestamp = paint(ansi.dim, entry.timestamp);
      raw.level = paint(levelColor(entry.level), entry.level.toUpperCase());
      raw.file = entry.file ? paint(ansi.dim, entry.file) : '';
      raw.function = entry.function ? paint(ansi.magenta, entry.function) : '';
      raw.line = entry.line ? paint(ansi.dim, entry.line) : '';
    }

    return this.applyTemplate(raw);
  }

  private formatMetadata(
    meta: readonly unknown[],
    ser: { maxDepth: number; maxArrayItems: number },
  ): string {
    if (meta.length === 0) {
      return '';
    }
    return meta.map((m) => formatUnknown(m, ser)).join(' ');
  }

  private formatContext(
    ctx: Readonly<Record<string, unknown>>,
    ser: {
      maxDepth: number;
      maxArrayItems: number;
    },
  ): string {
    const keys = Object.keys(ctx);
    if (keys.length === 0) {
      return '';
    }
    return formatUnknown(ctx, ser);
  }

  private applyTemplate(values: Record<string, string>): string {
    return this.template.replace(FIELD_RE, (_m, key: string) => {
      const v = values[key];
      return v !== undefined ? v : '';
    });
  }
}
