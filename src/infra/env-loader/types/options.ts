/** Описание одной переменной окружения в схеме. */
export interface StringEnvDef {
  readonly type: 'string';
  /** По умолчанию true */
  readonly required?: boolean;
  readonly default?: string;
  /** Минимальная длина после trim */
  readonly minLength?: number;
  /** Максимальная длина */
  readonly maxLength?: number;
  /** Регулярное выражение для всей строки */
  readonly pattern?: RegExp;
}

export interface NumberEnvDef {
  readonly type: 'number';
  readonly required?: boolean;
  readonly default?: number;
  readonly integer?: boolean;
  readonly min?: number;
  readonly max?: number;
}

export interface BooleanEnvDef {
  readonly type: 'boolean';
  readonly required?: boolean;
  readonly default?: boolean;
}

export interface EnumEnvDef<V extends readonly string[]> {
  readonly type: 'enum';
  readonly values: V;
  readonly required?: boolean;
  readonly default?: V[number];
}

export type EnvVarDefinition =
  | StringEnvDef
  | NumberEnvDef
  | BooleanEnvDef
  | EnumEnvDef<readonly string[]>;

/** Схема: имя переменной → описание. */
export type EnvSchema = Readonly<Record<string, EnvVarDefinition>>;

export interface EnvLoaderOptions {
  /** Один явный файл .env (если задан — только он, без поиска по именам) */
  readonly path?: string;
  readonly cwd?: string;
  readonly fileNames?: readonly string[];
  /**
   * Подставляется вместо `process.env.ENV_NODE` при выборе списка файлов.
   * Пустая строка — как «не задано» (только `.env` / `.env.local`).
   */
  readonly envNode?: string;
  readonly overrideProcessEnv?: boolean;
  readonly encoding?: BufferEncoding;
  /** Разрешить ключи в .env, которых нет в схеме (игнорируются при типизации) */
  readonly allowUnknownKeys?: boolean;
}

/** Внутренняя нормализованная конфигурация после слияния с дефолтами. */
export interface ResolvedEnvLoaderConfig {
  readonly cwd: string;
  readonly explicitPath: string | undefined;
  readonly fileNames: readonly string[];
  /** Учтённое значение профиля (после trim); `undefined` — не задано или пусто. */
  readonly envNode: string | undefined;
  readonly overrideProcessEnv: boolean;
  readonly encoding: BufferEncoding;
  readonly allowUnknownKeys: boolean;
}
