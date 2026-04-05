import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { loadEnv } from '@env-loader';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { loadLoggerConfig } from '../../config/fromEnv.js';
import { LOGGER_ENV_SCHEMA } from '../../config/loggerEnvSchema.js';

describe('loadLoggerConfig / LOGGER_ENV_SCHEMA', () => {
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

  it('loadEnv(LOGGER_ENV_SCHEMA): значения по умолчанию', () => {
    const dir = mkdtempSync(join(tmpdir(), 'logger-env-'));
    writeFileSync(join(dir, '.env'), '# defaults\n');

    const env = loadEnv(LOGGER_ENV_SCHEMA, { cwd: dir });
    expect(env.LOGGER_MIN_LEVEL).toBe('info');
    expect(env.LOGGER_CONSOLE).toBe(true);
    expect(env.LOGGER_FILE_MAX_FILES).toBe(5);
  });

  it('loadLoggerConfig: minLevel и format из .env', () => {
    const dir = mkdtempSync(join(tmpdir(), 'logger-env-'));
    writeFileSync(
      join(dir, '.env'),
      'LOGGER_MIN_LEVEL=debug\nLOGGER_CONSOLE=true\nLOGGER_MAX_DEPTH=3\nLOGGER_MAX_ARRAY_ITEMS=10\n',
    );

    const cfg = loadLoggerConfig({ cwd: dir });
    expect(cfg.minLevel).toBe('debug');
    expect(cfg.transports?.length).toBeGreaterThanOrEqual(1);
    expect(cfg.format?.maxDepth).toBe(3);
    expect(cfg.format?.maxArrayItems).toBe(10);
  });

  it('loadLoggerConfig: только файл при LOGGER_CONSOLE=false и LOGGER_FILE', () => {
    const dir = mkdtempSync(join(tmpdir(), 'logger-env-'));
    const logPath = join(dir, 'out.log');
    writeFileSync(
      join(dir, '.env'),
      `LOGGER_MIN_LEVEL=info\nLOGGER_CONSOLE=false\nLOGGER_FILE=${logPath.replace(/\\/g, '/')}\n`,
    );

    const cfg = loadLoggerConfig({ cwd: dir });
    expect(cfg.transports).toHaveLength(1);
  });
});
