import type { LogLevel, LevelOrder } from './levels.js';
import type { Transport } from './transport.js';

/** Подстановки в шаблоне форматирования. */
export type TemplateField =
  | 'timestamp'
  | 'level'
  | 'file'
  | 'function'
  | 'line'
  | 'message'
  | 'metadata'
  | 'context';

/**
 * Опции форматирования: шаблон `{field}` и лимиты сериализации.
 */
export interface FormatterOptions {
  /**
   * Шаблон строки. Плейсхолдеры: {timestamp}, {level}, {file}, {function}, {line}, {message}, {metadata}, {context}.
   * Отсутствующее поле даёт пустую строку.
   */
  readonly template?: string;
  /** Префикс перед сериализованными metadata, если они не пусты (например `" | "`). */
  readonly metadataPrefix?: string;
  /** Префикс перед context, если не пуст. */
  readonly contextPrefix?: string;
  /** Максимальная глубина вложенности для объектов. */
  readonly maxDepth?: number;
  /** Максимум элементов массива при выводе. */
  readonly maxArrayItems?: number;
}

/** Конфигурация корневого или дочернего логгера. */
export interface LoggerConfig {
  /** Минимальный уровень: пишутся он и более «важные» согласно levelOrder. */
  readonly minLevel?: LogLevel;
  /**
   * Порядок уровней от самого важного к наименее (первая запись — самый сильный уровень).
   * Используется для сравнения с minLevel.
   */
  readonly levelOrder?: LevelOrder;
  /** Транспорты (последовательная запись в каждый). */
  readonly transports?: readonly Transport[];
  /** Сериализация и шаблон строки. */
  readonly format?: FormatterOptions;
  /** Постоянные поля контекста (мержатся в каждую запись). */
  readonly defaultContext?: Readonly<Record<string, unknown>>;
}
