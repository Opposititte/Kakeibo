import type { AllocationPercentages, Transaction } from '../types';

export const isValidAmount = (value: number): boolean =>
  Number.isFinite(value) && value !== 0;

export const validateAllocations = (allocations: AllocationPercentages): boolean => {
  const total = Object.values(allocations).reduce((acc, amount) => acc + amount, 0);
  return total <= 100;
};

export const validateTransaction = (transaction: Transaction): string[] => {
  const errors: string[] = [];

  if (!isValidAmount(transaction.amount)) {
    errors.push('Amount must be a non-zero number');
  }

  if (
    transaction.description &&
    transaction.description.trim().length > 0 &&
    transaction.description.trim().length < 2
  ) {
    errors.push('Description must be at least 2 characters when provided');
  }

  if (!transaction.date) {
    errors.push('Date is required');
  }

  if (!transaction.category) {
    errors.push('Category is required');
  }

  return errors;
};
