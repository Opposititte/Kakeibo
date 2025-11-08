import { STORAGE_KEYS, loadProfileJson, persistProfileJson } from '../shared';
import { getMonthKey } from '../utils';
import { getAllTransactions, getTransactionsByMonth } from './transactionService';
const loadCategoryBalances = () => loadProfileJson(STORAGE_KEYS.categoryBalances, {
    savings: 0,
    investment: 0,
    pension: 0
});
const persistCategoryBalances = (balances) => {
    persistProfileJson(STORAGE_KEYS.categoryBalances, balances);
};
const calculateBudgetStatus = (transactions, monthlyBudget) => {
    const totalSpent = transactions
        .filter((transaction) => transaction.amount < 0)
        .reduce((acc, transaction) => acc + Math.abs(transaction.amount), 0);
    const remainingBudget = typeof monthlyBudget === 'number' ? monthlyBudget - totalSpent : 0;
    return {
        monthlyBudget,
        totalSpent,
        remainingBudget,
        isOverBudget: typeof monthlyBudget === 'number' ? remainingBudget < 0 : false,
        categoryBudgets: []
    };
};
const getTransactionMonth = (transaction) => transaction.month ?? getMonthKey(transaction.date);
const calculateCarryOver = (month, transactions) => transactions
    .filter((transaction) => getTransactionMonth(transaction) < month)
    .reduce((acc, transaction) => acc + transaction.amount, 0);
export const calculateMonthlyBalance = (month, options = {}) => {
    const transactions = getTransactionsByMonth(month);
    const totalIncome = transactions
        .filter((transaction) => transaction.amount > 0)
        .reduce((acc, transaction) => acc + transaction.amount, 0);
    const totalExpenses = transactions
        .filter((transaction) => transaction.amount < 0)
        .reduce((acc, transaction) => acc + Math.abs(transaction.amount), 0);
    const netBalance = totalIncome - totalExpenses;
    const allTransactions = getAllTransactions();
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
};
export const updateCategoryBalances = (allocation, incomeAmount) => {
    const balances = loadCategoryBalances();
    Object.entries(allocation).forEach(([category, percentage]) => {
        if (percentage <= 0)
            return;
        const value = Math.round((incomeAmount * percentage) / 100);
        balances[category] = (balances[category] ?? 0) + value;
    });
    persistCategoryBalances(balances);
    return balances;
};
export const getCategoryBalances = () => loadCategoryBalances();
const ensureFinite = (amount) => {
    if (!Number.isFinite(amount)) {
        throw new Error('Amount must be a finite number');
    }
};
export const adjustCategoryBalance = (category, delta) => {
    ensureFinite(delta);
    const balances = loadCategoryBalances();
    const next = {
        ...balances,
        [category]: (balances[category] ?? 0) + delta
    };
    persistCategoryBalances(next);
    return next;
};
export const transferCategoryBalance = (fromCategory, toCategory, amount) => {
    ensureFinite(amount);
    if (fromCategory === toCategory) {
        return adjustCategoryBalance(toCategory, amount);
    }
    const value = Math.abs(amount);
    const balances = loadCategoryBalances();
    const next = {
        ...balances,
        [fromCategory]: (balances[fromCategory] ?? 0) - value,
        [toCategory]: (balances[toCategory] ?? 0) + value
    };
    persistCategoryBalances(next);
    return next;
};
export const getMonthlyAggregates = () => {
    const transactions = getAllTransactions();
    const grouped = transactions.reduce((acc, transaction) => {
        const monthKey = transaction.month ?? getMonthKey(transaction.date);
        acc[monthKey] = acc[monthKey] ?? [];
        acc[monthKey].push(transaction);
        return acc;
    }, {});
    return Object.entries(grouped).reduce((acc, [month]) => {
        acc[month] = calculateMonthlyBalance(month);
        return acc;
    }, {});
};
