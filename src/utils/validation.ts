import type { AllocationPercentages, Transaction } from '../types';

export const isValidAmount = (value: number): boolean =>
  Number.isFinite(value) && value !== 0;

const SIMPLE_LOCALE_PATTERN = /^[A-Za-z]{2,3}(?:-[A-Za-z]{2})?$/;

export const isValidLocale = (value: string): boolean => {
  if (!value) {
    return false;
  }
  const normalized = value.trim();
  if (!normalized) {
    return false;
  }

  if (!SIMPLE_LOCALE_PATTERN.test(normalized)) {
    return false;
  }

  try {
    const supported = Intl.NumberFormat.supportedLocalesOf([normalized]);
    if (supported.length > 0) {
      return true;
    }
  } catch {
    // fall through
  }

  try {
    const canonical = Intl.getCanonicalLocales(normalized);
    if (canonical.length > 0) {
      return true;
    }
  } catch {
    // fall through to pattern check
  }

  return true;
};

export const sanitizeLocale = (value: string | undefined, fallback: string): string => {
  if (!value) {
    return fallback;
  }

  const normalized = value.trim();
  return isValidLocale(normalized) ? normalized : fallback;
};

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
