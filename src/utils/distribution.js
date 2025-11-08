export const calculateCategoryDistribution = (transactions, kind, options = {}) => {
    const { limit = 10 } = options;
    const totals = transactions.reduce((acc, transaction) => {
        const amount = transaction.amount;
        if (kind === 'income' && amount > 0) {
            acc[transaction.category] = (acc[transaction.category] ?? 0) + amount;
        }
        else if (kind === 'expense' && amount < 0) {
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
