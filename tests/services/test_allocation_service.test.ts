import { describe, expect, it } from 'vitest';

import { processIncomeAllocation, validateAllocationPercentages } from '../../src/services';

describe('AllocationService', () => {
  it('validates allocation percentages do not exceed 100', () => {
    expect(
      validateAllocationPercentages({
        savings: 50,
        investment: 25,
        pension: 25
      })
    ).toBe(true);

    expect(
      validateAllocationPercentages({
        savings: 70,
        investment: 40,
        pension: 10
      })
    ).toBe(false);
  });

  it('creates allocation transactions and remainder calculations', () => {
    const result = processIncomeAllocation(
      10000,
      { savings: 20, investment: 10, pension: 5 },
      { description: 'Salary', date: '2025-01-01', month: '2025-01' }
    );

    expect(result.transactions).toHaveLength(3);
    expect(result.allocations.savings).toBe(2000);
    expect(result.remainder).toBe(6500);
  });

  it('skips allocation when all percentages are zero', () => {
    const result = processIncomeAllocation(
      5000,
      { savings: 0, investment: 0 },
      { description: 'Bonus', date: '2025-03-01', month: '2025-03' }
    );

    expect(result.transactions).toHaveLength(0);
    expect(result.remainder).toBe(5000);
    expect(result.allocations).toEqual({});
  });
});
