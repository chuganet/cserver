import type { EnvSchema } from './types/options.js';

export { loadEnv, EnvLoader } from './core/index.js';
export type {
  EnvSchema,
  EnvVarDefinition,
  StringEnvDef,
  NumberEnvDef,
  BooleanEnvDef,
  EnumEnvDef,
  EnvLoaderOptions,
  ResolvedEnvLoaderConfig,
  InferSchema,
  InferEnvValue,
} from './types/index.js';
export {
  EnvLoaderError,
  MissingEnvError,
  InvalidEnvValueError,
  EnvParseError,
  InterpolationError,
} from './errors/index.js';
export {
  DEFAULT_ENV_FILE_NAMES,
  DEFAULT_ENCODING,
  ENV_NODE_ENV_VAR,
  type DefaultEnvFileName,
} from './constants.js';
export { resolveEnvFileNames } from './resolveEnvFileNames.js';
export { parseEnvContent, parseValue, interpolateAll } from './parsers/index.js';
export { findEnvPaths, readEnvFile } from './readers/index.js';
export { findMissingRequired } from './validators/index.js';

/** Сохраняет литеральные типы схемы (в т.ч. enum values). */
export function defineSchema<const S extends EnvSchema>(schema: S): S {
  return schema;
}
