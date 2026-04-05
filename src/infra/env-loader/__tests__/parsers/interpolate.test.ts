import { describe, expect, it } from 'vitest';

import { interpolateAll, interpolateString } from '../../parsers/interpolate.js';

describe('interpolateString', () => {
  it('подставляет ${VAR} и $VAR', () => {
    const env = { A: 'x', B: 'y' };
    expect(interpolateString('${A}-$B', env).result).toBe('x-y');
  });

  it('экранирование \\$ отменяет подстановку ${...}', () => {
    expect(interpolateString('a\\${B}', { B: 'x' }).result).toBe('a${B}');
  });

  it('подстановка $VAR без скобок', () => {
    expect(interpolateString('a$B', { B: 'x' }).result).toBe('ax');
  });

  it('неизвестная переменная → пусто', () => {
    expect(interpolateString('${MISSING}', {}).result).toBe('');
  });
});

describe('interpolateAll', () => {
  it('разрешает взаимные ссылки за несколько проходов', () => {
    const r = interpolateAll({ A: '${B}', B: 'ok' });
    expect(r).toEqual({ A: 'ok', B: 'ok' });
  });
});
