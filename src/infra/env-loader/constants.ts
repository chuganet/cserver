/** Явный список без учёта `ENV_NODE` (если передать в `fileNames` вручную). */
export const DEFAULT_ENV_FILE_NAMES = ['.env', '.env.local'] as const;

export type DefaultEnvFileName = (typeof DEFAULT_ENV_FILE_NAMES)[number];

/** Имя переменной окружения для выбора профиля файлов (develop / production). */
export const ENV_NODE_ENV_VAR = 'ENV_NODE' as const;

export const DEFAULT_ENCODING: BufferEncoding = 'utf8';
