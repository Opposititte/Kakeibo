import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { adjustCategoryBalance as adjustCategoryBalanceService, calculateMonthlyBalance, getCategoryBalances, transferCategoryBalance as transferCategoryBalanceService, updateCategoryBalances } from '../services/balanceService';
import { addTransaction, deleteTransaction, updateTransaction } from '../services/transactionService';
import { addAccount, getAccounts, removeAccount, updateAccountBalance } from '../services/accountService';
import { processIncomeAllocation } from '../services/allocationService';
import { appConfig, STORAGE_KEYS, loadProfileJson, persistProfileJson } from '../shared';
import { createId, getMonthKey, isValidAmount, sanitizeCurrencyCode, sanitizeLocale } from '../utils';
const DEFAULT_SETTINGS = {
    currency: appConfig.defaultCurrency,
    locale: appConfig.defaultLocale,
    defaultAllocationPercentages: { ...appConfig.defaultAllocations },
    monthlyBudget: undefined,
    autoEnableAllocations: appConfig.defaultAutoEnableAllocations,
    theme: 'dark'
};
const DEFAULT_CATEGORIES = [
    { id: 'income_salary', name: 'Salary', type: 'income', isDefault: true },
    { id: 'income_bonus', name: 'Bonus', type: 'income', isDefault: true },
    { id: 'expense_housing', name: 'Housing', type: 'expense', isDefault: true },
    { id: 'expense_groceries', name: 'Groceries', type: 'expense', isDefault: true },
    { id: 'expense_utilities', name: 'Utilities', type: 'expense', isDefault: true }
];
const AppStateContext = createContext(null);
const AppActionsContext = createContext(null);
const normalizeTransactionMonth = (month, date) => month && month.length === 7 ? month : getMonthKey(date);
const loadInitialCategories = () => {
    const stored = loadProfileJson(STORAGE_KEYS.categories, []);
    if (stored.length > 0) {
        return stored;
    }
    const defaults = DEFAULT_CATEGORIES.map((category) => ({ ...category }));
    persistProfileJson(STORAGE_KEYS.categories, defaults);
    return defaults;
};
const loadInitialSettings = () => {
    const stored = loadProfileJson(STORAGE_KEYS.userSettings, DEFAULT_SETTINGS);
    const storedAllocations = stored.defaultAllocationPercentages
        ? sanitizeAllocations(stored.defaultAllocationPercentages)
        : undefined;
    const sanitizedCurrency = sanitizeCurrencyCode(stored.currency, DEFAULT_SETTINGS.currency);
    const sanitizedLocale = sanitizeLocale(stored.locale, DEFAULT_SETTINGS.locale);
    return {
        ...DEFAULT_SETTINGS,
        ...stored,
        currency: sanitizedCurrency,
        locale: sanitizedLocale,
        defaultAllocationPercentages: storedAllocations ?? { ...DEFAULT_SETTINGS.defaultAllocationPercentages }
    };
};
const sanitizeCategoryName = (value) => value.trim();
const ensureCategoryType = (value) => {
    if (value === 'income' || value === 'expense') {
        return value;
    }
    throw new Error('Category type must be either "income" or "expense"');
};
const sanitizeAllocations = (allocations) => {
    return Object.entries(allocations).reduce((acc, [key, value]) => {
        const numeric = Number.isFinite(value) ? Number(value) : 0;
        acc[key] = Math.max(0, numeric);
        return acc;
    }, {});
};
const buildState = (selectedMonth, settings) => {
    return calculateMonthlyBalance(selectedMonth, { monthlyBudget: settings.monthlyBudget });
};
export const AppStateProvider = ({ children }) => {
    const initialSettings = loadInitialSettings();
    const initialMonth = normalizeTransactionMonth(loadProfileJson(STORAGE_KEYS.selectedMonth, ''), new Date().toISOString());
    const resolvedInitialMonth = initialMonth.length === 7 ? initialMonth : getMonthKey(new Date());
    const [selectedMonth, setSelectedMonth] = useState(resolvedInitialMonth);
    const [settings, setSettings] = useState(initialSettings);
    const [monthlyBalance, setMonthlyBalance] = useState(() => buildState(resolvedInitialMonth, initialSettings));
    const [categoryBalances, setCategoryBalances] = useState(() => getCategoryBalances());
    const [categories, setCategories] = useState(() => loadInitialCategories());
    const [accounts, setAccounts] = useState(() => getAccounts());
    useEffect(() => {
        persistProfileJson(STORAGE_KEYS.selectedMonth, selectedMonth);
        setMonthlyBalance(buildState(selectedMonth, settings));
    }, [selectedMonth, settings]);
    useEffect(() => {
        persistProfileJson(STORAGE_KEYS.userSettings, settings);
    }, [settings]);
    useEffect(() => {
        persistProfileJson(STORAGE_KEYS.categories, categories);
    }, [categories]);
    const selectMonth = useCallback((month) => {
        const normalized = normalizeTransactionMonth(month, `${month}-01`);
        setSelectedMonth(normalized);
    }, []);
    const updateSettingsAction = useCallback((updates) => {
        setSettings((current) => {
            const nextCurrency = updates.currency !== undefined
                ? sanitizeCurrencyCode(updates.currency, current.currency)
                : current.currency;
            const nextLocale = updates.locale !== undefined
                ? sanitizeLocale(updates.locale, current.locale)
                : current.locale;
            const nextAllocations = updates.defaultAllocationPercentages !== undefined
                ? sanitizeAllocations(updates.defaultAllocationPercentages)
                : current.defaultAllocationPercentages;
            const next = {
                ...current,
                ...updates,
                currency: nextCurrency,
                locale: nextLocale,
                defaultAllocationPercentages: nextAllocations
            };
            return next;
        });
    }, []);
    const createCategory = useCallback((input) => {
        const name = sanitizeCategoryName(input.name);
        if (!name) {
            throw new Error('Category name is required');
        }
        const categoryType = ensureCategoryType(input.type);
        const duplicate = categories.some((category) => category.name.toLowerCase() === name.toLowerCase() && category.type === categoryType);
        if (duplicate) {
            throw new Error('A category with this name and type already exists');
        }
        const category = {
            id: createId('category'),
            name,
            type: categoryType,
            isDefault: false
        };
        setCategories((current) => [...current, category]);
        return category;
    }, [categories]);
    const updateCategory = useCallback((id, updates) => {
        const existing = categories.find((category) => category.id === id);
        if (!existing) {
            throw new Error('Category not found');
        }
        const nextName = updates.name !== undefined ? sanitizeCategoryName(updates.name) : existing.name;
        if (!nextName) {
            throw new Error('Category name cannot be empty');
        }
        const nextType = updates.type !== undefined ? ensureCategoryType(updates.type) : existing.type;
        const duplicate = categories.some((category) => category.id !== id &&
            category.type === nextType &&
            category.name.toLowerCase() === nextName.toLowerCase());
        if (duplicate) {
            throw new Error('A category with this name and type already exists');
        }
        const updated = {
            ...existing,
            name: nextName,
            type: nextType
        };
        setCategories((current) => current.map((category) => (category.id === id ? updated : category)));
        return updated;
    }, [categories]);
    const deleteCategory = useCallback((id) => {
        setCategories((current) => current.filter((category) => category.id !== id));
    }, []);
    const refreshMonthlyBalance = useCallback(() => {
        setMonthlyBalance(buildState(selectedMonth, settings));
    }, [selectedMonth, settings]);
    const recordTransaction = useCallback((input, options) => {
        const month = normalizeTransactionMonth(input.month, input.date);
        const base = {
            amount: input.amount,
            description: input.description,
            category: input.category,
            date: input.date,
            type: input.type,
            month
        };
        const created = addTransaction(base);
        if (input.type === 'income' && options?.allocations?.enable) {
            const sanitizedPercentages = sanitizeAllocations(options.allocations.percentages);
            if (Object.values(sanitizedPercentages).some((value) => value > 0)) {
                const { transactions } = processIncomeAllocation(Math.abs(created.amount), sanitizedPercentages, { description: created.description, date: created.date, month: created.month });
                transactions.forEach(({ id, createdAt, updatedAt, ...payload }) => {
                    addTransaction(payload);
                });
                const balances = updateCategoryBalances(sanitizedPercentages, Math.abs(created.amount));
                setCategoryBalances(balances);
            }
        }
        refreshMonthlyBalance();
    }, [refreshMonthlyBalance]);
    const editTransaction = useCallback((id, updates) => {
        updateTransaction(id, updates);
        refreshMonthlyBalance();
    }, [refreshMonthlyBalance]);
    const removeTransaction = useCallback((id) => {
        deleteTransaction(id);
        refreshMonthlyBalance();
    }, [refreshMonthlyBalance]);
    const adjustCategoryBalance = useCallback((category, delta) => {
        if (!isValidAmount(delta)) {
            throw new Error('Delta must be a non-zero number');
        }
        const balances = adjustCategoryBalanceService(category, delta);
        setCategoryBalances(balances);
    }, []);
    const transferCategoryBalance = useCallback((from, to, amount) => {
        if (!isValidAmount(amount)) {
            throw new Error('Amount must be a non-zero number');
        }
        const balances = transferCategoryBalanceService(from, to, Math.abs(amount));
        setCategoryBalances(balances);
    }, []);
    const createAccount = useCallback((input) => {
        const account = addAccount(input);
        setAccounts((current) => [...current, account]);
        return account;
    }, []);
    const updateAccountAction = useCallback((id, updates) => {
        const account = updateAccountBalance(id, updates);
        setAccounts((current) => current.map((item) => (item.id === id ? account : item)));
        return account;
    }, []);
    const deleteAccountAction = useCallback((id) => {
        removeAccount(id);
        setAccounts((current) => current.filter((account) => account.id !== id));
    }, []);
    const stateValue = useMemo(() => ({
        selectedMonth,
        monthlyBalance,
        categoryBalances,
        categories,
        settings,
        accounts
    }), [selectedMonth, monthlyBalance, categoryBalances, categories, settings, accounts]);
    const actionsValue = useMemo(() => ({
        recordTransaction,
        editTransaction,
        removeTransaction,
        selectMonth,
        updateSettings: updateSettingsAction,
        createCategory,
        updateCategory,
        deleteCategory,
        adjustCategoryBalance,
        transferCategoryBalance,
        createAccount,
        updateAccount: updateAccountAction,
        deleteAccount: deleteAccountAction
    }), [
        recordTransaction,
        editTransaction,
        removeTransaction,
        selectMonth,
        updateSettingsAction,
        createCategory,
        updateCategory,
        deleteCategory,
        adjustCategoryBalance,
        transferCategoryBalance,
        createAccount,
        updateAccountAction,
        deleteAccountAction
    ]);
    return (_jsx(AppStateContext.Provider, { value: stateValue, children: _jsx(AppActionsContext.Provider, { value: actionsValue, children: children }) }));
};
export const useAppStateContext = () => {
    const context = useContext(AppStateContext);
    if (!context) {
        throw new Error('useAppStateContext must be used within AppStateProvider');
    }
    return context;
};
export const useAppActionsContext = () => {
    const context = useContext(AppActionsContext);
    if (!context) {
        throw new Error('useAppActionsContext must be used within AppStateProvider');
    }
    return context;
};
