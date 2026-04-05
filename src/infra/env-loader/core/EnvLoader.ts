import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { DEFAULT_ENCODING } from '../constants.js';
import { resolveEnvFileNames } from '../resolveEnvFileNames.js';
import { InvalidEnvValueError } from '../errors/InvalidEnvValueError.js';
import { MissingEnvError } from '../errors/MissingEnvError.js';
import { EnvLoaderError } from '../errors/EnvLoaderError.js';
import { interpolateAll } from '../parsers/interpolate.js';
import { parseEnvContent } from '../parsers/envParser.js';
import { findEnvPaths, readEnvFile } from '../readers/fileReader.js';
import type { EnvLoaderOptions, EnvSchema, ResolvedEnvLoaderConfig } from '../types/options.js';
import type { InferSchema } from '../types/infer.js';
import { mergeRecords } from '../utils/objectUtils.js';

export class EnvLoader {
  private readonly config: ResolvedEnvLoaderConfig;

  constructor(options: EnvLoaderOptions = {}) {
    this.config = resolveConfig(options);
  }

  load<S extends EnvSchema>(schema: S): InferSchema<S> {
    const fromFiles = this.readParsedFromFiles();
    const merged = mergeWithProcessEnv(fromFiles, this.config.overrideProcessEnv);
    const interpolated = interpolateAll(merged);

    this.assertUnknownKeys(fromFiles, schema);

    const out: Record<string, unknown> = {};
    const missing: string[] = [];

    for (const key of Object.keys(schema)) {
      const def = schema[key];
      if (def === undefined) {
        continue;
      }

      const rawPresent = Object.prototype.hasOwnProperty.call(interpolated, key);
      const raw = rawPresent ? interpolated[key] : undefined;
      const required = def.required !== false;
      const hasDefault = 'default' in def;

      if ((raw === undefined || raw === '') && hasDefault) {
        out[key] = def.default;
        continue;
      }

      if (raw === undefined || raw === '') {
        if (!required) {
          out[key] = undefined;
          continue;
        }
        missing.push(key);
        continue;
      }

      try {
        out[key] = coerceAndValidate(key, def, raw);
      } catch (e) {
        if (e instanceof InvalidEnvValueError) {
          throw e;
        }
        throw e;
      }
    }

    if (missing.length > 0) {
      throw new MissingEnvError(missing);
    }

    return Object.freeze(out) as InferSchema<S>;
  }

  private readParsedFromFiles(): Record<string, string> {
    const { explicitPath, cwd, fileNames, encoding, envNode } = this.config;

    if (explicitPath !== undefined) {
      const abs = resolve(cwd, explicitPath);
      if (!existsSync(abs)) {
        throw new EnvLoaderError('READ', `Файл окружения не найден: ${JSON.stringify(abs)}`);
      }
      const content = readEnvFile(abs, encoding);
      return parseEnvContent(content, abs).vars;
    }

    const paths = findEnvPaths(cwd, fileNames);
    if (paths.length === 0) {
      throw new EnvLoaderError(
        'READ',
        `Не найден ни один файл окружения в ${JSON.stringify(cwd)}. Искали: ${fileNames.join(', ')} (ENV_NODE=${JSON.stringify(envNode ?? null)})`,
      );
    }
    const parsedParts: Record<string, string>[] = [];
    for (const p of paths) {
      const content = readEnvFile(p, encoding);
      parsedParts.push(parseEnvContent(content, p).vars);
    }
    return mergeRecords(...parsedParts);
  }

  /** Только ключи из файлов — переменные только из process.env не требуют записи в схеме. */
  private assertUnknownKeys(fromFiles: Record<string, string>, schema: EnvSchema): void {
    if (this.config.allowUnknownKeys) {
      return;
    }
    const schemaKeys = new Set(Object.keys(schema));
    const unknown: string[] = [];
    for (const k of Object.keys(fromFiles)) {
      if (!schemaKeys.has(k)) {
        unknown.push(k);
      }
    }
    if (unknown.length > 0) {
      throw new InvalidEnvValueError(
        unknown[0] ?? '',
        `Неизвестные ключи в .env (задайте allowUnknownKeys: true или добавьте в схему): ${unknown.join(', ')}`,
      );
    }
  }
}

function pickEnvNode(options: EnvLoaderOptions): string | undefined {
  if (options.envNode !== undefined) {
    const t = options.envNode.trim();
    return t === '' ? undefined : t;
  }
  const p = process.env.ENV_NODE;
  if (p === undefined) {
    return undefined;
  }
  const t = p.trim();
  return t === '' ? undefined : t;
}

function resolveConfig(options: EnvLoaderOptions): ResolvedEnvLoaderConfig {
  const envNode = pickEnvNode(options);
  return {
    cwd: options.cwd ?? process.cwd(),
    explicitPath: options.path,
    fileNames: options.fileNames ?? [...resolveEnvFileNames(envNode)],
    envNode,
    overrideProcessEnv: options.overrideProcessEnv ?? false,
    encoding: options.encoding ?? DEFAULT_ENCODING,
    allowUnknownKeys: options.allowUnknownKeys ?? true,
  };
}

function mergeWithProcessEnv(
  fromFiles: Record<string, string>,
  override: boolean,
): Record<string, string> {
  const out: Record<string, string> = {};

  for (const k of Object.keys(process.env)) {
    const v = process.env[k];
    if (v !== undefined) {
      out[k] = v;
    }
  }

  for (const k of Object.keys(fromFiles)) {
    const v = fromFiles[k];
    if (v === undefined) {
      continue;
    }
    if (override || out[k] === undefined) {
      out[k] = v;
    }
  }

  return out;
}

function coerceAndValidate(key: string, def: EnvSchema[string], raw: string): unknown {
  if (def === undefined) {
    return undefined;
  }

  switch (def.type) {
    case 'string': {
      const s = raw;
      if (def.minLength !== undefined && s.length < def.minLength) {
        throw new InvalidEnvValueError(key, `длина меньше minLength=${def.minLength}`);
      }
      if (def.maxLength !== undefined && s.length > def.maxLength) {
        throw new InvalidEnvValueError(key, `длина больше maxLength=${def.maxLength}`);
      }
      if (def.pattern !== undefined && !def.pattern.test(s)) {
        throw new InvalidEnvValueError(key, 'не соответствует pattern');
      }
      return s;
    }
    case 'number': {
      const t = raw.trim();
      const n = def.integer ? Number.parseInt(t, 10) : Number.parseFloat(t);
      if (!Number.isFinite(n)) {
        throw new InvalidEnvValueError(key, 'ожидалось число');
      }
      if (def.integer && !Number.isInteger(n)) {
        throw new InvalidEnvValueError(key, 'ожидалось целое число');
      }
      if (def.min !== undefined && n < def.min) {
        throw new InvalidEnvValueError(key, `меньше min=${def.min}`);
      }
      if (def.max !== undefined && n > def.max) {
        throw new InvalidEnvValueError(key, `больше max=${def.max}`);
      }
      return n;
    }
    case 'boolean': {
      const b = parseBooleanLoose(raw);
      if (b === undefined) {
        throw new InvalidEnvValueError(key, 'ожидалось boolean (true/false/1/0/yes/no)');
      }
      return b;
    }
    case 'enum': {
      const v = raw.trim();
      if (!def.values.includes(v)) {
        throw new InvalidEnvValueError(
          key,
          `ожидалось одно из: ${def.values.map((x) => JSON.stringify(x)).join(', ')}`,
        );
      }
      return v;
    }
    default: {
      const _exhaustive: never = def;
      return _exhaustive;
    }
  }
}

function parseBooleanLoose(raw: string): boolean | undefined {
  const s = raw.trim().toLowerCase();
  if (['1', 'true', 'yes', 'y', 'on'].includes(s)) {
    return true;
  }
  if (['0', 'false', 'no', 'n', 'off'].includes(s)) {
    return false;
  }
  return undefined;
}
