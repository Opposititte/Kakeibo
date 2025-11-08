import { FormEvent, useEffect, useMemo, useState } from 'react';

import { useAppState } from '../hooks';
import { formatAmountInput, formatCurrency, parseNumericInput } from '../utils';

type AccountFormState = {
  balance: string;
  currencyPreset: string;
  customCurrency: string;
  includeInTotals: boolean;
};

const CURRENCY_OPTIONS = ['JPY', 'USD', 'PHP', 'EUR'];

export const AccountsPage = () => {
  const {
    state: { accounts, settings },
    actions
  } = useAppState();

  const [name, setName] = useState('');
  const [institution, setInstitution] = useState('');
  const [initialBalance, setInitialBalance] = useState('');
  const defaultCurrencyPreset = CURRENCY_OPTIONS.includes(settings.currency)
    ? settings.currency
    : 'custom';
  const defaultCustomCurrency = defaultCurrencyPreset === 'custom' ? settings.currency : '';
  const [currencyPreset, setCurrencyPreset] = useState<string>(defaultCurrencyPreset);
  const [customCurrency, setCustomCurrency] = useState(defaultCustomCurrency);
  const [includeInTotals, setIncludeInTotals] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  const [accountForms, setAccountForms] = useState<Record<string, AccountFormState>>({});

  useEffect(() => {
    const preset = CURRENCY_OPTIONS.includes(settings.currency) ? settings.currency : 'custom';
    const custom = preset === 'custom' ? settings.currency : '';
    setCurrencyPreset(preset);
    setCustomCurrency(custom);
  }, [settings.currency]);

  useEffect(() => {
    const nextForms = accounts.reduce<Record<string, AccountFormState>>((acc, account) => {
      const preset = CURRENCY_OPTIONS.includes(account.currency) ? account.currency : 'custom';
      acc[account.id] = {
        balance: formatAmountInput(account.balance.toString()),
        currencyPreset: preset,
        customCurrency: preset === 'custom' ? account.currency : '',
        includeInTotals: account.includeInTotals ?? true
      };
      return acc;
    }, {});
    setAccountForms(nextForms);
  }, [accounts]);

  const totalsByCurrency = useMemo(() => {
    const totals = new Map<string, number>();
    accounts
      .filter((account) => account.includeInTotals ?? true)
      .forEach((account) => {
        const currency = account.currency ?? settings.currency;
        totals.set(currency, (totals.get(currency) ?? 0) + account.balance);
      });
    return Array.from(totals.entries());
  }, [accounts, settings.currency]);

  const excludedCount = useMemo(
    () => accounts.filter((account) => !(account.includeInTotals ?? true)).length,
    [accounts]
  );

  const formatAccountValue = (value: number, currency: string) => {
    try {
      return formatCurrency(value, settings.locale, currency);
    } catch {
      return `${currency} ${value.toLocaleString(settings.locale)}`;
    }
  };

  const resolveCurrency = (preset: string, custom: string) => {
    if (preset === 'custom') {
      const value = custom.trim().toUpperCase();
      return value;
    }
    return preset;
  };

  const handleAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsedBalance = parseNumericInput(initialBalance);
    if (parsedBalance === null) {
      setFormError('Please enter a valid starting balance');
      return;
    }

    if (!name.trim()) {
      setFormError('Account name is required');
      return;
    }

    const resolvedCurrency = resolveCurrency(currencyPreset, customCurrency);
    if (!resolvedCurrency) {
      setFormError('Please specify a currency');
      return;
    }

    actions.createAccount({
      name: name.trim(),
      balance: parsedBalance,
      institution: institution.trim() ? institution.trim() : undefined,
      currency: resolvedCurrency,
      includeInTotals
    });

    setName('');
    setInstitution('');
    setInitialBalance('');
    setCurrencyPreset(defaultCurrencyPreset);
    setCustomCurrency(defaultCustomCurrency);
    setIncludeInTotals(true);
  };

  const handleAccountInputChange = (
    accountId: string,
    updates: Partial<AccountFormState>
  ) => {
    setAccountForms((current) => {
      const existingAccount = accounts.find((account) => account.id === accountId);
      const previous: AccountFormState =
        current[accountId] ??
        (existingAccount
          ? {
              balance: formatAmountInput(existingAccount.balance.toString()),
              currencyPreset: CURRENCY_OPTIONS.includes(existingAccount.currency)
                ? existingAccount.currency
                : 'custom',
              customCurrency: CURRENCY_OPTIONS.includes(existingAccount.currency)
                ? ''
                : existingAccount.currency,
              includeInTotals: existingAccount.includeInTotals ?? true
            }
          : {
              balance: '',
              currencyPreset: defaultCurrencyPreset,
              customCurrency: defaultCustomCurrency,
              includeInTotals: true
            });

      return {
        ...current,
        [accountId]: {
          ...previous,
          ...updates
        }
      };
    });
  };

  const handleBalanceUpdate = (accountId: string) => {
    setFormError(null);
    const form = accountForms[accountId];
    if (!form) return;

    const parsed = parseNumericInput(form.balance);
    if (parsed === null) {
      setFormError('Please enter a valid balance before saving');
      return;
    }

    const resolvedCurrency = resolveCurrency(form.currencyPreset, form.customCurrency);
    if (!resolvedCurrency) {
      setFormError('Please specify a currency for this account');
      return;
    }

    actions.updateAccount(accountId, {
      balance: parsed,
      currency: resolvedCurrency,
      includeInTotals: form.includeInTotals
    });
  };

  return (
    <div className="space-y-6 pb-24">
      <section className="rounded-3xl bg-slate-900/60 p-5 shadow">
        <h1 className="text-lg font-semibold text-slate-200">Accounts</h1>
        <p className="mt-1 text-sm text-slate-400">
          Track balances across bank accounts, cash, or prepaid cards.
        </p>
        <form onSubmit={handleAdd} className="mt-4 space-y-4 text-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-slate-300">
              Account name
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-1 w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-base text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                placeholder="Example: Main checking"
              />
            </label>
            <label className="block text-slate-300">
              Institution (optional)
              <input
                value={institution}
                onChange={(event) => setInstitution(event.target.value)}
                className="mt-1 w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-base text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                placeholder="Bank name"
              />
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-slate-300">
              Starting balance
              <input
                value={initialBalance}
                onChange={(event) => setInitialBalance(formatAmountInput(event.target.value))}
                inputMode="decimal"
                className="mt-1 w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-base text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                placeholder="0"
              />
            </label>
            <label className="block text-slate-300">
              Currency
              <div className="mt-1 flex gap-2">
                <select
                  value={currencyPreset}
                  onChange={(event) => setCurrencyPreset(event.target.value)}
                  className="w-1/2 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-base text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                >
                  {[...CURRENCY_OPTIONS, 'custom'].map((option) => (
                    <option key={option} value={option}>
                      {option === 'custom' ? 'Custom' : option}
                    </option>
                  ))}
                </select>
                <input
                  value={customCurrency}
                  onChange={(event) => setCustomCurrency(event.target.value.toUpperCase())}
                  placeholder="Custom"
                  disabled={currencyPreset !== 'custom'}
                  className="w-1/2 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 uppercase text-base text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30 disabled:opacity-40"
                />
              </div>
            </label>
          </div>
          <label className="flex items-center justify-between rounded-2xl bg-slate-900/50 px-3 py-3 text-xs text-slate-300">
            <span>Include in totals</span>
            <input
              type="checkbox"
              checked={includeInTotals}
              onChange={(event) => setIncludeInTotals(event.target.checked)}
              className="h-4 w-4 rounded border-slate-600 bg-slate-800 text-brand-primary focus:ring-brand-primary"
            />
          </label>
          {formError && (
            <p className="rounded-2xl bg-rose-500/10 px-4 py-3 text-xs text-rose-300">{formError}</p>
          )}
          <button
            type="submit"
            className="w-full rounded-3xl bg-brand-primary px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow transition hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
          >
            Add account
          </button>
        </form>
      </section>

      <section className="rounded-3xl bg-slate-900/60 p-5 shadow">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold text-slate-200">Balances</h2>
          <div className="text-xs text-slate-400">
            {totalsByCurrency.length > 0
              ? totalsByCurrency.map(([currency, total]) => (
                  <span key={currency} className="mr-3 font-semibold text-slate-100">
                    {currency}: {formatAccountValue(total, currency)}
                  </span>
                ))
              : 'No balances recorded yet.'}
          </div>
        </div>
        {excludedCount > 0 && (
          <p className="mt-1 text-xs text-slate-500">
            {excludedCount} account{excludedCount > 1 ? 's' : ''} excluded from totals.
          </p>
        )}
        <ul className="mt-4 space-y-4 text-sm">
          {accounts.map((account) => {
            const form = accountForms[account.id];
            const currencyPresetValue =
              form?.currencyPreset ??
              (CURRENCY_OPTIONS.includes(account.currency) ? account.currency : 'custom');
            const customCurrencyValue =
              form?.customCurrency ??
              (currencyPresetValue === 'custom' ? account.currency : '');
            const includeValue = form?.includeInTotals ?? account.includeInTotals ?? true;
            const balanceInputValue =
              form?.balance ?? formatAmountInput(account.balance.toString());

            return (
              <li key={account.id} className="rounded-2xl bg-slate-900/70 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-100">{account.name}</p>
                    <p className="text-xs text-slate-400">
                      {account.institution ?? 'Custom account'} ﾂｷ Updated{' '}
                      {new Date(account.updatedAt).toLocaleString()}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-emerald-300">
                    {formatAccountValue(account.balance, account.currency)}
                  </p>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
                  <label className="text-xs text-slate-300">
                    Update balance
                    <input
                      value={balanceInputValue}
                      onChange={(event) =>
                        handleAccountInputChange(account.id, {
                          balance: formatAmountInput(event.target.value)
                        })
                      }
                      inputMode="decimal"
                      className="mt-1 w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3 text-lg text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                    />
                  </label>
                  <div className="text-xs text-slate-300">
                    Currency
                    <div className="mt-1 flex gap-2">
                      <select
                        value={currencyPresetValue}
                        onChange={(event) =>
                          handleAccountInputChange(account.id, {
                            currencyPreset: event.target.value
                          })
                        }
                        className="w-1/2 rounded-2xl border border-slate-700 bg-slate-900 px-3 py-2 text-base text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                      >
                        {[...CURRENCY_OPTIONS, 'custom'].map((option) => (
                          <option key={option} value={option}>
                            {option === 'custom' ? 'Custom' : option}
                          </option>
                        ))}
                      </select>
                      <input
                        value={customCurrencyValue}
                        onChange={(event) =>
                          handleAccountInputChange(account.id, {
                            customCurrency: event.target.value.toUpperCase()
                          })
                        }
                        placeholder="Custom"
                        disabled={(form?.currencyPreset ?? currencyPresetValue) !== 'custom'}
                        className="w-1/2 rounded-2xl border border-slate-700 bg-slate-900 px-3 py-2 uppercase text-base text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30 disabled:opacity-40"
                      />
                    </div>
                  </div>
                  <div className="flex items-end gap-2">
                    <div className="flex flex-1 flex-col gap-2">
                      <label className="flex items-center justify-between rounded-2xl bg-slate-900/50 px-3 py-2 text-xs text-slate-300">
                        <span>Include in totals</span>
                        <input
                          type="checkbox"
                          checked={includeValue}
                          onChange={(event) => {
                            const checked = event.target.checked;
                            handleAccountInputChange(account.id, { includeInTotals: checked });
                            actions.updateAccount(account.id, { includeInTotals: checked });
                          }}
                          className="h-4 w-4 rounded border-slate-600 bg-slate-800 text-brand-primary focus:ring-brand-primary"
                        />
                      </label>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleBalanceUpdate(account.id)}
                          className="flex-1 rounded-2xl bg-brand-secondary px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand-secondary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary/60"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => actions.deleteAccount(account.id)}
                          className="flex-1 rounded-2xl bg-rose-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-rose-300 hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
          {!accounts.length && (
            <li className="rounded-2xl bg-slate-900/70 px-4 py-3 text-sm text-slate-400">
              No accounts added yet. Use the form above to get started.
            </li>
          )}
        </ul>
      </section>
    </div>
  );
};
