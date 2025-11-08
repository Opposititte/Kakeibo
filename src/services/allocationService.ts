import { createId, getMonthKey } from '../utils';
import type {
  AllocationPercentages,
  AllocationResult,
  Transaction
} from '../types';
import { validateAllocations } from '../utils/validation';

export const validateAllocationPercentages = (allocations: AllocationPercentages): boolean =>
  validateAllocations(allocations);

export const processIncomeAllocation = (
  amount: number,
  allocations: AllocationPercentages,
  base: Pick<Transaction, 'date' | 'description' | 'month'>
): AllocationResult & { transactions: Transaction[] } => {
  const activeAllocations = Object.fromEntries(
    Object.entries(allocations).filter(([, percentage]) => percentage > 0)
  ) as AllocationPercentages;

  if (Object.keys(activeAllocations).length === 0) {
    return {
      allocations: {},
      remainder: amount,
      transactions: []
    };
  }

  if (!validateAllocationPercentages(activeAllocations)) {
    throw new Error('Allocation percentages must total 100 or less');
  }

  const month = base.month ?? getMonthKey(base.date);
  const description = base.description?.trim() || 'Income';
  let allocated = 0;

  const transactions = Object.entries(activeAllocations).map(([category, percentage]) => {
    const value = Math.round((amount * percentage) / 100);
    allocated += value;
    return {
      id: createId('allocation'),
      amount: -value,
      description: `${description} allocation -> ${category}`,
      category,
      date: base.date,
      month,
      type: 'allocation' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      allocationCategory: category
    };
  });

  const remainder = amount - allocated;

  return {
    allocations: Object.entries(activeAllocations).reduce<AllocationResult['allocations']>(
      (acc, [category]) => {
        const allocationValue =
          transactions.find((item) => item.category === category)?.amount ?? 0;
        acc[category] = Math.abs(allocationValue);
        return acc;
      },
      {}
    ),
    remainder,
    transactions
  };
};
