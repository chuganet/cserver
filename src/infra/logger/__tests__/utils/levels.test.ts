import { describe, expect, it } from 'vitest';

import { DEFAULT_LEVEL_ORDER } from '../../constants.js';
import { isLevelAtLeast, levelIndex } from '../../utils/levels.js';

describe('levelIndex / isLevelAtLeast', () => {
  it('info min: пишем error и не пишем debug', () => {
    expect(isLevelAtLeast('info', 'error', [...DEFAULT_LEVEL_ORDER])).toBe(true);
    expect(isLevelAtLeast('info', 'info', [...DEFAULT_LEVEL_ORDER])).toBe(true);
    expect(isLevelAtLeast('info', 'debug', [...DEFAULT_LEVEL_ORDER])).toBe(false);
  });

  it('levelIndex', () => {
    expect(levelIndex('error', [...DEFAULT_LEVEL_ORDER])).toBe(0);
    expect(levelIndex('trace', [...DEFAULT_LEVEL_ORDER])).toBe(4);
  });
});
