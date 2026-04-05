/** Все поддерживаемые уровни (порядок: от критичного к подробному). */
export const ALL_LOG_LEVELS = ['error', 'warn', 'info', 'debug', 'trace'] as const;

/** Порядок уровней по умолчанию для сравнения «выше/ниже» при minLevel. */
export const DEFAULT_LEVEL_ORDER = [...ALL_LOG_LEVELS] as const;

/** Шаблон строки по умолчанию. */
export const DEFAULT_LOG_TEMPLATE =
  '{timestamp} - {level} - {file} - {function} - {line} - {message}{metadata}{context}';

/** Глубина сериализации объектов по умолчанию. */
export const DEFAULT_MAX_DEPTH = 4;

/** Максимум элементов массива при выводе. */
export const DEFAULT_MAX_ARRAY_ITEMS = 50;
