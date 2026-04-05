import { describe, expect, it } from 'vitest';

import { extractMessageParts, formatUnknown } from '../../utils/serialize.js';

describe('formatUnknown', () => {
  it('примитивы и null/undefined', () => {
    expect(formatUnknown(null)).toBe('null');
    expect(formatUnknown(undefined)).toBe('undefined');
    expect(formatUnknown(42)).toBe('42');
    expect(formatUnknown(true)).toBe('true');
    expect(formatUnknown(1n)).toBe('1n');
  });

  it('Error с cause', () => {
    const err = new Error('msg');
    expect(formatUnknown(err)).toContain('Error: msg');
  });

  it('Promise', () => {
    expect(formatUnknown(Promise.resolve(1))).toBe('[Promise]');
  });

  it('функция', () => {
    function named() {}
    expect(formatUnknown(named)).toContain('Function');
  });
});

describe('extractMessageParts', () => {
  it('строка и metadata', () => {
    const r = extractMessageParts(['hello', { a: 1 }]);
    expect(r.message).toBe('hello');
    expect(r.metadata).toHaveLength(1);
  });
});
