import { describe, expect, it } from 'vitest';

import { EnvParseError } from '../../errors/EnvParseError.js';
import { parseEnvContent, parseValue } from '../../parsers/envParser.js';

describe('parseEnvContent', () => {
  it('парсит простые пары KEY=VALUE', () => {
    const { vars } = parseEnvContent('A=1\nB=two');
    expect(vars).toEqual({ A: '1', B: 'two' });
  });

  it('игнорирует пустые строки и комментарии', () => {
    const { vars } = parseEnvContent('\n# c\nFOO=bar\n');
    expect(vars).toEqual({ FOO: 'bar' });
  });

  it('поддерживает export', () => {
    const { vars } = parseEnvContent('export X=1');
    expect(vars).toEqual({ X: '1' });
  });

  it('двойные кавычки и escape', () => {
    const { vars } = parseEnvContent('M="a\\nb"');
    expect(vars.M).toBe('a\nb');
  });

  it('перезаписывает повторный ключ', () => {
    const { vars } = parseEnvContent('A=1\nA=2');
    expect(vars.A).toBe('2');
  });

  it('бросает на невалидной строке', () => {
    expect(() => parseEnvContent('not-a-line')).toThrow(EnvParseError);
  });
});

describe('parseValue', () => {
  it('одинарные кавычки буквально', () => {
    expect(parseValue(`'a\\nb'`)).toBe('a\\nb');
  });
});
