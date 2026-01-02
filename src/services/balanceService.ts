import { STORAGE_KEYS, loadProfileJson, persistProfileJson } from '../shared';
import { getMonthKey } from '../utils';
import type {
  AllocationPercentages,
  CategoryBalance,
  MonthlyBalance,
  Transaction
} from '../types';
import { getAllTransactions, getTransactionsByMonth } from './transactionService';

const loadCategoryBalances = (): CategoryBalance =>
  loadProfileJson<CategoryBalance>(STORAGE_KEYS.categoryBalances, {
    savings: 0,
    investment: 0,
    pension: 0
  });

const persistCategoryBalances = (balances: CategoryBalance): void => {
  persistProfileJson(STORAGE_KEYS.categoryBalances, balances);
};

const calculateBudgetStatus = (
  transactions: Transaction[],
  monthlyBudget?: number
) => {
  const totalSpent = transactions
    .filter((transaction) => transaction.amount < 0)
    .reduce((acc, transaction) => acc + Math.abs(transaction.amount), 0);

  const remainingBudget =
    typeof monthlyBudget === 'number' ? monthlyBudget - totalSpent : 0;

  return {
    monthlyBudget,
    totalSpent,
    remainingBudget,
    isOverBudget: typeof monthlyBudget === 'number' ? remainingBudget < 0 : false,
    categoryBudgets: []
  };
};

const getTransactionMonth = (transaction: Transaction): string =>
  transaction.month ?? getMonthKey(transaction.date);

const calculateCarryOver = (month: string, transactions: Transaction[]): number =>
  transactions
    .filter((transaction) => getTransactionMonth(transaction) < month && transaction.type !== 'allocation')
    .reduce((acc, transaction) => acc + transaction.amount, 0);

export const calculateMonthlyBalance = (
  month: string,
  options: { monthlyBudget?: number } = {}
): MonthlyBalance => {
  try {
    const transactions = getTransactionsByMonth(month).filter((t) => t && typeof t.amount === 'number');

    const totalIncome = transactions
      .filter((transaction) => transaction.amount > 0)
      .reduce((acc, transaction) => acc + transaction.amount, 0);

    const totalExpenses = transactions
      .filter((transaction) => transaction.amount < 0 && transaction.type !== 'allocation')
      .reduce((acc, transaction) => acc + Math.abs(transaction.amount), 0);

    const netBalance = totalIncome - totalExpenses;
    const allTransactions = getAllTransactions().filter((t) => t && typeof t.amount === 'number');
    const carryOverBalance = calculateCarryOver(month, allTransactions);
    const endingBalance = carryOverBalance + netBalance;

    return {
      month,
      totalIncome,
      totalExpenses,
      netBalance,
      carryOverBalance,
      endingBalance,
      transactions,
      budgetStatus: calculateBudgetStatus(transactions, options.monthlyBudget)
    };
  } catch (error) {
    console.error('Failed to calculate monthly balance:', error);
    return {
      month,
      totalIncome: 0,
      totalExpenses: 0,
      netBalance: 0,
      carryOverBalance: 0,
      endingBalance: 0,
      transactions: [],
      budgetStatus: {
        monthlyBudget: options.monthlyBudget,
        totalSpent: 0,
        remainingBudget: options.monthlyBudget ?? 0,
        isOverBudget: false,
        categoryBudgets: []
      }
    };
  }
};

export const updateCategoryBalances = (
  allocation: AllocationPercentages,
  incomeAmount: number
): CategoryBalance => {
  const balances = loadCategoryBalances();
  Object.entries(allocation).forEach(([category, percentage]) => {
    if (percentage <= 0) return;
    const value = Math.round((incomeAmount * percentage) / 100);
    balances[category] = (balances[category] ?? 0) + value;
  });
  persistCategoryBalances(balances);
  return balances;
};

export const getCategoryBalances = (): CategoryBalance => loadCategoryBalances();

const ensureFinite = (amount: number) => {
  if (!Number.isFinite(amount)) {
    throw new Error('Amount must be a finite number');
  }
};

export const adjustCategoryBalance = (category: string, delta: number): CategoryBalance => {
  ensureFinite(delta);
  const balances = loadCategoryBalances();
  const next: CategoryBalance = {
    ...balances,
    [category]: (balances[category] ?? 0) + delta
  };
  persistCategoryBalances(next);
  return next;
};

export const transferCategoryBalance = (
  fromCategory: string,
  toCategory: string,
  amount: number
): CategoryBalance => {
  ensureFinite(amount);
  if (fromCategory === toCategory) {
    return adjustCategoryBalance(toCategory, amount);
  }
  const value = Math.abs(amount);
  const balances = loadCategoryBalances();
  const next: CategoryBalance = {
    ...balances,
    [fromCategory]: (balances[fromCategory] ?? 0) - value,
    [toCategory]: (balances[toCategory] ?? 0) + value
  };
  persistCategoryBalances(next);
  return next;
};

export const getMonthlyAggregates = (): Record<string, MonthlyBalance> => {
  const transactions = getAllTransactions();
  const grouped = transactions.reduce<Record<string, Transaction[]>>((acc, transaction) => {
    const monthKey = transaction.month ?? getMonthKey(transaction.date);
    acc[monthKey] = acc[monthKey] ?? [];
    acc[monthKey].push(transaction);
    return acc;
  }, {});

  return Object.entries(grouped).reduce<Record<string, MonthlyBalance>>((acc, [month]) => {
    acc[month] = calculateMonthlyBalance(month);
    return acc;
  }, {});
};
