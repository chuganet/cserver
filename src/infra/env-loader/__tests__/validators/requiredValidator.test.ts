import { describe, expect, it } from 'vitest';

import { findMissingRequired } from '../../validators/requiredValidator.js';

describe('findMissingRequired', () => {
  it('находит отсутствующие и пустые', () => {
    expect(findMissingRequired(['A', 'B'], { A: '', B: '1' })).toEqual(['A']);
    expect(findMissingRequired(['A'], {})).toEqual(['A']);
  });

  it('ничего не находит когда все заданы', () => {
    expect(findMissingRequired(['A'], { A: 'x' })).toEqual([]);
  });
});
