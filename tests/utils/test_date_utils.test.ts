import { describe, expect, it } from 'vitest';

import { formatDisplayDate, getMonthKey } from '../../src/utils';

describe('date utils', () => {
  it('formats month keys in yyyy-MM format', () => {
    const reference = new Date('2025-01-15');
    expect(getMonthKey(reference)).toBe('2025-01');
  });

  it('formats display date as yyyy/MM/dd', () => {
    expect(formatDisplayDate('2025-02-03')).toBe('2025/02/03');
  });
});
