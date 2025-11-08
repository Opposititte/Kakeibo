import type { Transaction } from './transaction';

export type CategoryBalance = Record<string, number>;

export interface CategoryBudgetStatus {
  categoryId: string;
  budgetLimit: number;
  spent: number;
  remaining: number;
  isOverBudget: boolean;
}

export interface BudgetStatus {
  monthlyBudget?: number;
  totalSpent: number;
  remainingBudget: number;
  isOverBudget: boolean;
  categoryBudgets: CategoryBudgetStatus[];
}

export interface MonthlyBalance {
  month: string;
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  carryOverBalance: number;
  endingBalance: number;
  transactions: Transaction[];
  budgetStatus: BudgetStatus;
}

export type AllocationPercentages = Record<string, number>;

export interface AllocationResult {
  allocations: Record<string, number>;
  remainder: number;
}
