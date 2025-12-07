import { STORAGE_KEYS, loadProfileJson, persistProfileJson } from '../shared';
import { createId, getMonthKey } from '../utils';
import type { Transaction } from '../types';
import { validateTransaction } from '../utils/validation';

const loadTransactions = (): Transaction[] => {
  const transactions = loadProfileJson<Transaction[]>(STORAGE_KEYS.transactions, []);
  return transactions.filter(
    (t) =>
      t &&
      typeof t.id === 'string' &&
      typeof t.amount === 'number' &&
      Number.isFinite(t.amount)
  );
};

const persistTransactions = (transactions: Transaction[]): void => {
  persistProfileJson(STORAGE_KEYS.transactions, transactions);
};

const MONTH_KEY_PATTERN = /^\d{4}-\d{2}$/;

const normalizeMonthKey = (value: string): string => {
  if (MONTH_KEY_PATTERN.test(value)) {
    return value;
  }
  try {
    return getMonthKey(value);
  } catch {
    return value.slice(0, 7);
  }
};

const resolveTransactionMonth = (transaction: Transaction): string => {
  if (transaction.month) {
    return normalizeMonthKey(transaction.month);
  }
  return normalizeMonthKey(transaction.date);
};

export const getTransactionsByMonth = (month: string): Transaction[] => {
  const targetMonth = normalizeMonthKey(month);
  return loadTransactions()
    .filter((transaction) => resolveTransactionMonth(transaction) === targetMonth)
    .sort(
      (a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime() ||
        b.createdAt.localeCompare(a.createdAt)
    );
};

export const addTransaction = (input: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>): Transaction => {
  const transaction: Transaction = {
    ...input,
    id: createId('transaction'),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    month: input.month ?? getMonthKey(input.date)
  };

  const errors = validateTransaction(transaction);
  if (errors.length) {
    throw new Error(errors.join(', '));
  }

  const transactions = loadTransactions();
  transactions.push(transaction);
  persistTransactions(transactions);
  return transaction;
};

export const updateTransaction = (
  id: string,
  updates: Partial<Omit<Transaction, 'id'>>
): Transaction => {
  const transactions = loadTransactions();
  const index = transactions.findIndex((item) => item.id === id);
  if (index === -1) throw new Error('Transaction not found');

  const nextDate = updates.date ?? transactions[index].date;
  const updated: Transaction = {
    ...transactions[index],
    ...updates,
    month: updates.month ?? getMonthKey(nextDate),
    updatedAt: new Date().toISOString()
  };

  const errors = validateTransaction(updated);
  if (errors.length) {
    throw new Error(errors.join(', '));
  }

  transactions[index] = updated;
  persistTransactions(transactions);
  return updated;
};

export const deleteTransaction = (id: string): void => {
  const nextTransactions = loadTransactions().filter((item) => item.id !== id);
  persistTransactions(nextTransactions);
};

export const getAllTransactions = (): Transaction[] => loadTransactions();

export const getTransactionById = (id: string): Transaction | undefined =>
  loadTransactions().find((transaction) => transaction.id === id);
