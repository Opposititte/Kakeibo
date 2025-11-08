import { beforeEach, describe, expect, it } from 'vitest';

import {
  addTransaction,
  calculateMonthlyBalance,
  getCategoryBalances,
  updateCategoryBalances,
  adjustCategoryBalance,
  transferCategoryBalance
} from '../../src/services';
import { STORAGE_KEYS, setActiveProfileId, clearProfileKey } from '../../src/shared';
import { clearKey, resetMemoryStore } from '../../src/utils';

describe('BalanceService', () => {
  let profileCounter = 0;

  beforeEach(() => {
    resetMemoryStore();
    profileCounter += 1;
    const profileId = `test-profile-${profileCounter}`;
    setActiveProfileId(profileId);
    [STORAGE_KEYS.transactions, STORAGE_KEYS.monthlyBalances, STORAGE_KEYS.categoryBalances].forEach(
      (key) => {
        clearProfileKey(key, profileId);
        clearKey(key);
      }
    );
  });

  it('calculates monthly totals', () => {
    addTransaction({
      amount: 2000,
      description: 'Previous month salary',
      category: 'income',
      date: '2024-12-01',
      month: '2024-12',
      type: 'income'
    });

    addTransaction({
      amount: -1500,
      description: 'Previous month rent',
      category: 'housing',
      date: '2024-12-02',
      month: '2024-12',
      type: 'expense'
    });

    addTransaction({
      amount: 3000,
      description: 'Salary',
      category: 'income',
      date: '2025-01-01',
      month: '2025-01',
      type: 'income'
    });

    addTransaction({
      amount: -1200,
      description: 'Rent',
      category: 'housing',
      date: '2025-01-02',
      month: '2025-01',
      type: 'expense'
    });

    const balance = calculateMonthlyBalance('2025-01');
    expect(balance.totalIncome).toBe(3000);
    expect(balance.totalExpenses).toBe(1200);
    expect(balance.netBalance).toBe(1800);
    expect(balance.carryOverBalance).toBe(500);
    expect(balance.endingBalance).toBe(2300);
  });

  it('updates category balances based on allocations', () => {
    const balances = updateCategoryBalances(
      { savings: 50, investment: 25, pension: 10 },
      1000
    );
    expect(balances.savings).toBe(500);
    expect(getCategoryBalances().investment).toBe(250);
  });

  it('adjusts category balances directly and allows negatives', () => {
    adjustCategoryBalance('savings', 500);
    let balances = getCategoryBalances();
    expect(balances.savings).toBe(500);

    adjustCategoryBalance('savings', -800);
    balances = getCategoryBalances();
    expect(balances.savings).toBe(-300);
  });

  it('transfers funds between categories', () => {
    adjustCategoryBalance('savings', 1000);
    transferCategoryBalance('savings', 'investment', 400);
    const balances = getCategoryBalances();
    expect(balances.savings).toBe(600);
    expect(balances.investment).toBe(400);
  });
});
