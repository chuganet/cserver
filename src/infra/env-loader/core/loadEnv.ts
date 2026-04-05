import { EnvLoader } from './EnvLoader.js';
import type { EnvLoaderOptions, EnvSchema } from '../types/options.js';
import type { InferSchema } from '../types/infer.js';

export function loadEnv<S extends EnvSchema>(
  schema: S,
  options?: EnvLoaderOptions,
): InferSchema<S> {
  return new EnvLoader(options).load(schema);
}
