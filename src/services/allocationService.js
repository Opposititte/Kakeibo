import { createId, getMonthKey } from '../utils';
import { validateAllocations } from '../utils/validation';
export const validateAllocationPercentages = (allocations) => validateAllocations(allocations);
export const processIncomeAllocation = (amount, allocations, base) => {
    const activeAllocations = Object.fromEntries(Object.entries(allocations).filter(([, percentage]) => percentage > 0));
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
            type: 'allocation',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            allocationCategory: category
        };
    });
    const remainder = amount - allocated;
    return {
        allocations: Object.entries(activeAllocations).reduce((acc, [category]) => {
            const allocationValue = transactions.find((item) => item.category === category)?.amount ?? 0;
            acc[category] = Math.abs(allocationValue);
            return acc;
        }, {}),
        remainder,
        transactions
    };
};
