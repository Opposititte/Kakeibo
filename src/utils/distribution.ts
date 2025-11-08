import type { Transaction } from '../types';

export type DistributionKind = 'income' | 'expense';

export interface CategorySummary {
  category: string;
  total: number;
}

export interface CategoryDistributionOptions {
  limit?: number;
}

export const calculateCategoryDistribution = (
  transactions: Transaction[],
  kind: DistributionKind,
  options: CategoryDistributionOptions = {}
): { entries: CategorySummary[]; total: number } => {
  const { limit = 10 } = options;

  const totals = transactions.reduce<Record<string, number>>((acc, transaction) => {
    const amount = transaction.amount;
    if (kind === 'income' && amount > 0) {
      acc[transaction.category] = (acc[transaction.category] ?? 0) + amount;
    } else if (kind === 'expense' && amount < 0) {
      const value = Math.abs(amount);
      acc[transaction.category] = (acc[transaction.category] ?? 0) + value;
    }
    return acc;
  }, {});

  const sortedEntries = Object.entries(totals)
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);
  const entries = limit > 0 ? sortedEntries.slice(0, limit) : sortedEntries;

  const total = entries.reduce((acc, entry) => acc + entry.total, 0);

  return { entries, total };
};
