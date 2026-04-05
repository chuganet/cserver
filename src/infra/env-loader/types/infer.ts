import type {
  BooleanEnvDef,
  EnumEnvDef,
  EnvVarDefinition,
  NumberEnvDef,
  StringEnvDef,
} from './options.js';

type ValueFor<D> = D extends StringEnvDef
  ? string
  : D extends NumberEnvDef
    ? number
    : D extends BooleanEnvDef
      ? boolean
      : D extends EnumEnvDef<infer V>
        ? V[number]
        : never;

type HasDefault<D> = D extends { readonly default: unknown } ? true : false;

type IsOptional<D> = D extends { readonly required: false } ? true : false;

/** Тип значения одного ключа схемы. */
export type InferEnvValue<D extends EnvVarDefinition> =
  HasDefault<D> extends true
    ? ValueFor<D>
    : IsOptional<D> extends true
      ? ValueFor<D> | undefined
      : ValueFor<D>;

/** Вывод типа результата loadEnv по схеме. */
export type InferSchema<S extends Readonly<Record<string, EnvVarDefinition>>> = {
  readonly [K in keyof S]: InferEnvValue<S[K]>;
};
