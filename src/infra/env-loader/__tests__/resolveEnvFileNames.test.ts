import { describe, expect, it } from 'vitest';

import { resolveEnvFileNames } from '../resolveEnvFileNames.js';

describe('resolveEnvFileNames', () => {
  it('не задано или пусто — только .env и .env.local', () => {
    expect(resolveEnvFileNames(undefined)).toEqual(['.env', '.env.local']);
    expect(resolveEnvFileNames('')).toEqual(['.env', '.env.local']);
    expect(resolveEnvFileNames('   ')).toEqual(['.env', '.env.local']);
  });

  it('develop / development / develop* — добавляется .development.env', () => {
    expect(resolveEnvFileNames('development')).toEqual(['.env', '.env.local', '.development.env']);
    expect(resolveEnvFileNames('dev')).toEqual(['.env', '.env.local', '.development.env']);
    expect(resolveEnvFileNames('developing')).toEqual(['.env', '.env.local', '.development.env']);
  });

  it('production / prod — добавляется .production.env', () => {
    expect(resolveEnvFileNames('production')).toEqual(['.env', '.env.local', '.production.env']);
    expect(resolveEnvFileNames('prod')).toEqual(['.env', '.env.local', '.production.env']);
  });

  it('прочее значение ENV_NODE — как не задано', () => {
    expect(resolveEnvFileNames('staging')).toEqual(['.env', '.env.local']);
  });
});
