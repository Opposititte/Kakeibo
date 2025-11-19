import { DEFAULT_CURRENCY, STORAGE_KEYS, loadProfileJson, persistProfileJson } from '../shared';
import { createId, sanitizeCurrencyCode } from '../utils';
const normalizeAccount = (account) => ({
    ...account,
    currency: sanitizeCurrencyCode(account.currency, DEFAULT_CURRENCY),
    includeInTotals: account.includeInTotals ?? true
});
const loadAccounts = () => loadProfileJson(STORAGE_KEYS.accounts, []).map(normalizeAccount);
const persistAccounts = (accounts) => {
    persistProfileJson(STORAGE_KEYS.accounts, accounts);
};
export const getAccounts = () => loadAccounts();
export const addAccount = (input) => {
    const now = new Date().toISOString();
    const account = {
        id: createId('account'),
        name: input.name.trim(),
        balance: input.balance,
        institution: input.institution?.trim() || undefined,
        currency: sanitizeCurrencyCode(input.currency, DEFAULT_CURRENCY),
        includeInTotals: input.includeInTotals ?? true,
        createdAt: now,
        updatedAt: now
    };
    const accounts = loadAccounts();
    accounts.push(account);
    persistAccounts(accounts);
    return account;
};
export const updateAccountBalance = (id, updates) => {
    const accounts = loadAccounts();
    const index = accounts.findIndex((account) => account.id === id);
    if (index === -1) {
        throw new Error('Account not found');
    }
    const updated = {
        ...accounts[index],
        ...updates,
        name: updates.name?.trim() ?? accounts[index].name,
        institution: updates.institution?.trim() ?? accounts[index].institution,
        currency: sanitizeCurrencyCode(updates.currency ?? accounts[index].currency, DEFAULT_CURRENCY),
        includeInTotals: updates.includeInTotals ?? accounts[index].includeInTotals ?? true,
        updatedAt: new Date().toISOString()
    };
    accounts[index] = updated;
    persistAccounts(accounts);
    return updated;
};
export const removeAccount = (id) => {
    const accounts = loadAccounts().filter((account) => account.id !== id);
    persistAccounts(accounts);
};
