import { STORAGE_KEYS, loadProfileJson, persistProfileJson } from '../shared';
import { createId, getMonthKey } from '../utils';
import { validateTransaction } from '../utils/validation';
const loadTransactions = () => loadProfileJson(STORAGE_KEYS.transactions, []);
const persistTransactions = (transactions) => {
    persistProfileJson(STORAGE_KEYS.transactions, transactions);
};
const MONTH_KEY_PATTERN = /^\d{4}-\d{2}$/;
const normalizeMonthKey = (value) => {
    if (MONTH_KEY_PATTERN.test(value)) {
        return value;
    }
    try {
        return getMonthKey(value);
    }
    catch {
        return value.slice(0, 7);
    }
};
const resolveTransactionMonth = (transaction) => {
    if (transaction.month) {
        return normalizeMonthKey(transaction.month);
    }
    return normalizeMonthKey(transaction.date);
};
export const getTransactionsByMonth = (month) => {
    const targetMonth = normalizeMonthKey(month);
    return loadTransactions()
        .filter((transaction) => resolveTransactionMonth(transaction) === targetMonth)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime() ||
        b.createdAt.localeCompare(a.createdAt));
};
export const addTransaction = (input) => {
    const transaction = {
        ...input,
        id: createId('transaction'),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        month: input.month ?? getMonthKey(input.date)
    };
    const errors = validateTransaction(transaction);
    if (errors.length) {
        throw new Error(errors.join(', '));
    }
    const transactions = loadTransactions();
    transactions.push(transaction);
    persistTransactions(transactions);
    return transaction;
};
export const updateTransaction = (id, updates) => {
    const transactions = loadTransactions();
    const index = transactions.findIndex((item) => item.id === id);
    if (index === -1)
        throw new Error('Transaction not found');
    const nextDate = updates.date ?? transactions[index].date;
    const updated = {
        ...transactions[index],
        ...updates,
        month: updates.month ?? getMonthKey(nextDate),
        updatedAt: new Date().toISOString()
    };
    const errors = validateTransaction(updated);
    if (errors.length) {
        throw new Error(errors.join(', '));
    }
    transactions[index] = updated;
    persistTransactions(transactions);
    return updated;
};
export const deleteTransaction = (id) => {
    const nextTransactions = loadTransactions().filter((item) => item.id !== id);
    persistTransactions(nextTransactions);
};
export const getAllTransactions = () => loadTransactions();
export const getTransactionById = (id) => loadTransactions().find((transaction) => transaction.id === id);
