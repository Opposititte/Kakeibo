import { DEFAULT_CURRENCY, STORAGE_KEYS, loadProfileJson, persistProfileJson } from '../shared';
import { createId, sanitizeCurrencyCode } from '../utils';
import type { Account } from '../types';

const normalizeAccount = (account: Account): Account => ({
  ...account,
  currency: sanitizeCurrencyCode(account.currency, DEFAULT_CURRENCY),
  includeInTotals: account.includeInTotals ?? true
});

const loadAccounts = (): Account[] =>
  loadProfileJson<Account[]>(STORAGE_KEYS.accounts, []).map(normalizeAccount);

const persistAccounts = (accounts: Account[]): void => {
  persistProfileJson(STORAGE_KEYS.accounts, accounts);
};

export const getAccounts = (): Account[] => loadAccounts();

export const addAccount = (
  input: Pick<Account, 'name' | 'balance' | 'institution' | 'currency' | 'includeInTotals'>
): Account => {
  const now = new Date().toISOString();
  const account: Account = {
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

export const updateAccountBalance = (
  id: string,
  updates: Partial<Pick<Account, 'balance' | 'name' | 'institution' | 'currency' | 'includeInTotals'>>
): Account => {
  const accounts = loadAccounts();
  const index = accounts.findIndex((account) => account.id === id);
  if (index === -1) {
    throw new Error('Account not found');
  }

  const updated: Account = {
    ...accounts[index],
    ...updates,
    name: updates.name?.trim() ?? accounts[index].name,
    institution: updates.institution?.trim() ?? accounts[index].institution,
    currency: sanitizeCurrencyCode(
      updates.currency ?? accounts[index].currency,
      DEFAULT_CURRENCY
    ),
    includeInTotals: updates.includeInTotals ?? accounts[index].includeInTotals ?? true,
    updatedAt: new Date().toISOString()
  };

  accounts[index] = updated;
  persistAccounts(accounts);
  return updated;
};

export const removeAccount = (id: string): void => {
  const accounts = loadAccounts().filter((account) => account.id !== id);
  persistAccounts(accounts);
};
