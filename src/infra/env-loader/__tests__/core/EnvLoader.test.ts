import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { EnvLoaderError } from '../../errors/EnvLoaderError.js';
import { InvalidEnvValueError } from '../../errors/InvalidEnvValueError.js';
import { MissingEnvError } from '../../errors/MissingEnvError.js';
import { EnvLoader } from '../../core/EnvLoader.js';
import { loadEnv } from '../../core/loadEnv.js';
import { defineSchema } from '../../index.js';

describe('EnvLoader / loadEnv', () => {
  const saved = { ...process.env };

  beforeEach(() => {
    delete process.env.ENV_NODE;
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    for (const k of Object.keys(process.env)) {
      if (!(k in saved)) {
        delete process.env[k];
      }
    }
    for (const k of Object.keys(saved)) {
      const v = saved[k];
      if (v === undefined) {
        delete process.env[k];
      } else {
        process.env[k] = v;
      }
    }
  });

  it('читает .env из cwd и типизирует', () => {
    const dir = mkdtempSync(join(tmpdir(), 'env-loader-'));
    writeFileSync(join(dir, '.env'), 'PORT=3000\nDEBUG=true\nAPP_MODE=dev\n');

    const schema = defineSchema({
      PORT: { type: 'number', required: true },
      DEBUG: { type: 'boolean', default: false },
      APP_MODE: { type: 'enum', values: ['dev', 'prod'] as const, required: true },
    });

    const env = loadEnv(schema, { cwd: dir });
    expect(env.PORT).toBe(3000);
    expect(env.DEBUG).toBe(true);
    expect(env.APP_MODE).toBe('dev');
    expect(Object.isFrozen(env)).toBe(true);
  });

  it('default и optional', () => {
    const dir = mkdtempSync(join(tmpdir(), 'env-loader-'));
    writeFileSync(join(dir, '.env'), '');

    const schema = defineSchema({
      X: { type: 'string', default: 'd' },
      Y: { type: 'string', required: false },
    });

    const env = loadEnv(schema, { cwd: dir });
    expect(env.X).toBe('d');
    expect(env.Y).toBeUndefined();
  });

  it('MissingEnvError если нет обязательной', () => {
    const dir = mkdtempSync(join(tmpdir(), 'env-loader-'));
    writeFileSync(join(dir, '.env'), '');

    const schema = defineSchema({
      REQ: { type: 'string', required: true },
    });

    expect(() => loadEnv(schema, { cwd: dir })).toThrow(MissingEnvError);
  });

  it('process.env перекрывает файл без override', () => {
    const dir = mkdtempSync(join(tmpdir(), 'env-loader-'));
    writeFileSync(join(dir, '.env'), 'PORT=1\n');

    vi.stubEnv('PORT', '9999');

    const schema = defineSchema({
      PORT: { type: 'number', required: true },
    });

    expect(loadEnv(schema, { cwd: dir }).PORT).toBe(9999);
  });

  it('overrideProcessEnv: файл перекрывает process.env', () => {
    const dir = mkdtempSync(join(tmpdir(), 'env-loader-'));
    writeFileSync(join(dir, '.env'), 'PORT=1\n');

    vi.stubEnv('PORT', '9999');

    const schema = defineSchema({
      PORT: { type: 'number', required: true },
    });

    expect(loadEnv(schema, { cwd: dir, overrideProcessEnv: true }).PORT).toBe(1);
  });

  it('allowUnknownKeys: false', () => {
    const dir = mkdtempSync(join(tmpdir(), 'env-loader-'));
    writeFileSync(join(dir, '.env'), 'EXTRA=1\nA=a\n');

    const schema = defineSchema({
      A: { type: 'string', required: true },
    });

    expect(() => loadEnv(schema, { cwd: dir, allowUnknownKeys: false })).toThrow(
      InvalidEnvValueError,
    );
  });

  it('явный path', () => {
    const dir = mkdtempSync(join(tmpdir(), 'env-loader-'));
    const p = join(dir, 'custom.env');
    writeFileSync(p, 'Z=z\n');

    const schema = defineSchema({
      Z: { type: 'string', required: true },
    });

    expect(loadEnv(schema, { path: 'custom.env', cwd: dir }).Z).toBe('z');
  });

  it('интерполяция из того же файла', () => {
    const dir = mkdtempSync(join(tmpdir(), 'env-loader-'));
    writeFileSync(join(dir, '.env'), 'BASE=app\nFULL=${BASE}/x\n');

    const schema = defineSchema({
      BASE: { type: 'string', required: true },
      FULL: { type: 'string', required: true },
    });

    expect(loadEnv(schema, { cwd: dir }).FULL).toBe('app/x');
  });

  it('класс EnvLoader', () => {
    const dir = mkdtempSync(join(tmpdir(), 'env-loader-'));
    writeFileSync(join(dir, '.env'), 'N=42\n');

    const schema = defineSchema({ N: { type: 'number', required: true } });
    const loader = new EnvLoader({ cwd: dir });
    expect(loader.load(schema).N).toBe(42);
  });

  it('без файлов окружения — EnvLoaderError READ', () => {
    const dir = mkdtempSync(join(tmpdir(), 'env-loader-'));
    const schema = defineSchema({ A: { type: 'string', default: 'x' } });
    expect(() => loadEnv(schema, { cwd: dir })).toThrow(EnvLoaderError);
  });

  it('ENV_NODE=development: подхватывает .development.env', () => {
    const dir = mkdtempSync(join(tmpdir(), 'env-loader-'));
    writeFileSync(join(dir, '.development.env'), 'PORT=7777\n');

    vi.stubEnv('ENV_NODE', 'development');

    const schema = defineSchema({ PORT: { type: 'number', required: true } });
    expect(loadEnv(schema, { cwd: dir }).PORT).toBe(7777);
  });

  it('ENV_NODE=production: подхватывает .production.env', () => {
    const dir = mkdtempSync(join(tmpdir(), 'env-loader-'));
    writeFileSync(join(dir, '.production.env'), 'PORT=8888\n');

    vi.stubEnv('ENV_NODE', 'production');

    const schema = defineSchema({ PORT: { type: 'number', required: true } });
    expect(loadEnv(schema, { cwd: dir }).PORT).toBe(8888);
  });

  it('опция envNode перекрывает process.env.ENV_NODE', () => {
    const dir = mkdtempSync(join(tmpdir(), 'env-loader-'));
    writeFileSync(join(dir, '.env'), 'PORT=1\n');
    writeFileSync(join(dir, '.development.env'), 'PORT=2\n');

    vi.stubEnv('ENV_NODE', 'production');

    const schema = defineSchema({ PORT: { type: 'number', required: true } });
    expect(loadEnv(schema, { cwd: dir, envNode: 'development' }).PORT).toBe(2);
  });
});
