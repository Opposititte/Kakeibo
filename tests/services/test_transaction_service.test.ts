import { beforeEach, describe, expect, it } from 'vitest';

import {
  addTransaction,
  deleteTransaction,
  getTransactionsByMonth,
  updateTransaction
} from '../../src/services';
import {
  STORAGE_KEYS,
  setActiveProfileId,
  clearProfileKey,
  persistProfileJson
} from '../../src/shared';
import { clearKey, getMonthKey, resetMemoryStore } from '../../src/utils';

describe('TransactionService', () => {
  let profileCounter = 0;

  beforeEach(() => {
    resetMemoryStore();
    profileCounter += 1;
    const profileId = `test-profile-${profileCounter}`;
    setActiveProfileId(profileId);
    clearProfileKey(STORAGE_KEYS.transactions, profileId);
    clearKey(STORAGE_KEYS.transactions);
  });

  it('adds and retrieves transactions by month', () => {
    const created = addTransaction({
      amount: 1000,
      description: 'Salary',
      category: 'income',
      date: '2025-01-05',
      month: '2025-01',
      type: 'income'
    });

    const month = getMonthKey(created.date);
    const transactions = getTransactionsByMonth(month);
    expect(transactions).toHaveLength(1);
    expect(transactions[0].description).toBe('Salary');
  });

  it('updates existing transaction', () => {
    const created = addTransaction({
      amount: -500,
      description: 'Groceries',
      category: 'groceries',
      date: '2025-01-10',
      month: '2025-01',
      type: 'expense'
    });

    const updated = updateTransaction(created.id, { amount: -600 });
    expect(updated.amount).toBe(-600);
  });

  it('recomputes month when date changes', () => {
    const created = addTransaction({
      amount: 800,
      description: 'Consulting',
      category: 'income',
      date: '2025-01-20',
      month: '2025-01',
      type: 'income'
    });

    const updated = updateTransaction(created.id, { date: '2025-02-02' });
    expect(updated.month).toBe('2025-02');
  });

  it('deletes transaction', () => {
    const created = addTransaction({
      amount: 1500,
      description: 'Freelance',
      category: 'income',
      date: '2025-01-12',
      month: '2025-01',
      type: 'income'
    });

    deleteTransaction(created.id);
    const transactions = getTransactionsByMonth('2025-01');
    expect(transactions).toHaveLength(0);
  });

  it('derives month keys for legacy transactions missing normalized metadata', () => {
    const timestamp = new Date().toISOString();
    const legacyTransactions = [
      {
        id: 'legacy-missing-month',
        amount: -4200,
        description: 'Legacy grocery run',
        category: 'expense_groceries',
        date: '2024-03-15',
        type: 'expense',
        createdAt: timestamp,
        updatedAt: timestamp
      },
      {
        id: 'legacy-day-month',
        amount: 88000,
        description: 'Legacy salary',
        category: 'income_salary',
        date: '2024-03-31',
        month: '2024-03-31',
        type: 'income',
        createdAt: timestamp,
        updatedAt: timestamp
      }
    ];

    persistProfileJson(STORAGE_KEYS.transactions, legacyTransactions);

    const marchTransactions = getTransactionsByMonth('2024-03');
    const marchIds = marchTransactions.map((tx) => tx.id);

    expect(marchTransactions).toHaveLength(2);
    expect(marchIds).toEqual(
      expect.arrayContaining(['legacy-missing-month', 'legacy-day-month'])
    );
  });
});
