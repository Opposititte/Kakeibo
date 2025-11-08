export type TransactionType = 'income' | 'expense' | 'allocation' | 'transfer';

export type AllocationCategory = string;

export interface Transaction {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: string;
  month: string;
  type: TransactionType;
  isRecurring?: boolean;
  recurringId?: string;
  allocationCategory?: AllocationCategory;
  relatedTransactionIds?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface RecurringTransactionTemplate {
  id: string;
  amount: number;
  description: string;
  category: string;
  frequency: 'weekly' | 'monthly' | 'yearly';
  nextDueDate: string;
  isActive: boolean;
}
