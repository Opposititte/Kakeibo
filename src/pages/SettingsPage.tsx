import { FutariExport } from '../components/FutariExport';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Switch } from '@headlessui/react';
import { useNavigate } from 'react-router-dom';

import { useAppState, useAuth } from '../hooks';
import type { AllocationPercentages } from '../types';
import { createId } from '../utils';
import { ProfileManager } from '../components/ProfileManager';

type AllocationRow = {
  id: string;
  label: string;
  percentage: string;
};

export const SettingsPage = () => {
  const navigate = useNavigate();
  const {
    state: { settings },
    actions
  } = useAppState();
  const { signOut } = useAuth();

  const [currency, setCurrency] = useState(settings.currency);
  const [locale, setLocale] = useState(settings.locale);
  const [theme, setTheme] = useState<'dark' | 'light'>(settings.theme);
  const [monthlyBudget, setMonthlyBudget] = useState<string>(
    settings.monthlyBudget ? String(settings.monthlyBudget) : ''
  );
  const [allocationRows, setAllocationRows] = useState<AllocationRow[]>(() =>
    Object.entries(settings.defaultAllocationPercentages).map(([label, percentage]) => ({
      id: createId('allocation-row'),
      label,
      percentage: String(percentage)
    }))
  );
  const [autoEnableAllocations, setAutoEnableAllocations] = useState<boolean>(
    settings.autoEnableAllocations
  );

  const [confirmation, setConfirmation] = useState<string | null>(null);

  useEffect(() => {
    setAllocationRows(
      Object.entries(settings.defaultAllocationPercentages).map(([label, percentage]) => ({
        id: createId('allocation-row'),
        label,
        percentage: String(percentage)
      }))
    );
  }, [settings.defaultAllocationPercentages]);

  useEffect(() => {
    setCurrency(settings.currency);
    setLocale(settings.locale);
  }, [settings.currency, settings.locale]);

  useEffect(() => {
    setTheme(settings.theme);
  }, [settings.theme]);

  const allocationTotal = useMemo(
    () =>
      allocationRows.reduce((acc, row) => {
        const numeric = Number(row.percentage);
        return acc + (Number.isFinite(numeric) ? numeric : 0);
      }, 0),
    [allocationRows]
  );

  const handleAllocationChange = (id: string, updates: Partial<AllocationRow>) => {
    setAllocationRows((rows) =>
      rows.map((row) => (row.id === id ? { ...row, ...updates } : row))
    );
  };

  const handleAddAllocationRow = () => {
    setAllocationRows((rows) => [
      ...rows,
      {
        id: createId('allocation-row'),
        label: `Allocation ${rows.length + 1}`,
        percentage: '0'
      }
    ]);
  };

  const handleRemoveAllocationRow = (id: string) => {
    setAllocationRows((rows) => rows.filter((row) => row.id !== id));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedAllocations = allocationRows
      .map((row) => ({
        label: row.label.trim(),
        percentage: Number(row.percentage) || 0
      }))
      .filter((row) => row.label.length > 0);

    const defaultAllocations = normalizedAllocations.reduce<AllocationPercentages>(
      (acc, row) => {
        acc[row.label] = row.percentage;
        return acc;
      },
      {}
    );

    actions.updateSettings({
      currency,
      locale,
      monthlyBudget: monthlyBudget ? Number(monthlyBudget) : undefined,
      defaultAllocationPercentages: defaultAllocations,
      autoEnableAllocations,
      theme
    });

    setConfirmation('Settings updated successfully');
    setTimeout(() => setConfirmation(null), 2000);
  };

  return (
    <div className="space-y-6 pb-32">
      <FutariExport />
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-full border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 transition hover:border-brand-primary/60 hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
        >
          Back
        </button>
        <h1 className="text-lg font-semibold text-slate-200">Settings</h1>
      </div>
      <ProfileManager />
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-white/20 bg-slate-900/60 p-5"
      >
        <label className="block text-sm text-slate-300">
          Currency
          <input
            value={currency}
            onChange={(event) => setCurrency(event.target.value.toUpperCase())}
            maxLength={3}
            className="mt-1 w-full rounded-2xl border border-white/20 bg-slate-900 px-4 py-3 uppercase text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
          />
          <p className="mt-1 text-xs text-slate-500">
            Use the three-letter ISO code (e.g., USD, MXN, PHP).
          </p>
        </label>

        <label className="block text-sm text-slate-300">
          Locale
          <input
            value={locale}
            onChange={(event) => setLocale(event.target.value)}
            className="mt-1 w-full rounded-2xl border border-white/20 bg-slate-900 px-4 py-3 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
            placeholder="ja-JP"
          />
        </label>

        <label className="block text-sm text-slate-300">
          Theme
          <select
            value={theme}
            onChange={(event) => setTheme(event.target.value as 'dark' | 'light')}
            className="mt-1 w-full rounded-2xl border border-white/20 bg-slate-900 px-4 py-3 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
          >
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </label>

        <label className="block text-sm text-slate-300">
          Monthly Budget
          <input
            value={monthlyBudget}
            onChange={(event) => setMonthlyBudget(event.target.value)}
            inputMode="numeric"
            placeholder="0"
            className="mt-1 w-full rounded-2xl border border-white/20 bg-slate-900 px-4 py-3 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
          />
        </label>

        <div className="rounded-3xl border border-white/20 bg-slate-800/40 p-4">
          <div className="mb-3 flex items-center justify-between text-sm text-slate-300">
            <span>Enable allocations by default</span>
            <Switch
              checked={autoEnableAllocations}
              onChange={setAutoEnableAllocations}
              className={`relative inline-flex h-6 w-12 items-center rounded-full transition ${autoEnableAllocations ? 'bg-brand-primary' : 'bg-slate-700'
                }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${autoEnableAllocations ? 'translate-x-6' : 'translate-x-1'
                  }`}
              />
            </Switch>
          </div>
          <p className="text-xs text-slate-400">
            Applied when creating a new income transaction. You can adjust per entry.
          </p>
        </div>

        <section className="space-y-3 rounded-3xl border border-white/20 bg-slate-900/60 p-4">
          <header className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-200">
              Allocation percentages
            </h2>
            <button
              type="button"
              onClick={handleAddAllocationRow}
              className="rounded-full bg-brand-primary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
            >
              Add
            </button>
          </header>
          <p
            className={`text-xs ${allocationTotal > 100 ? 'text-rose-400' : 'text-slate-400'
              }`}
          >
            Total allocation: {allocationTotal}% (max 100%)
          </p>
          <div className="space-y-3">
            {allocationRows.map((row) => (
              <div
                key={row.id}
                className="grid gap-2 sm:grid-cols-[1fr_auto_auto]"
              >
                <input
                  value={row.label}
                  onChange={(event) =>
                    handleAllocationChange(row.id, { label: event.target.value })
                  }
                  placeholder="Category name"
                  className="rounded-2xl border border-white/20 bg-slate-900 px-4 py-3 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  value={row.percentage}
                  onChange={(event) =>
                    handleAllocationChange(row.id, {
                      percentage: event.target.value.replace(/[^0-9]/g, '')
                    })
                  }
                  className="w-full rounded-2xl border border-white/20 bg-slate-900 px-3 py-3 text-center text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30 sm:w-24"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Remove this allocation?')) {
                      handleRemoveAllocationRow(row.id);
                    }
                  }}
                  className="rounded-2xl bg-rose-500/10 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-rose-300 hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/50"
                >
                  Remove
                </button>
              </div>
            ))}
            {!allocationRows.length && (
              <p className="rounded-2xl bg-slate-900/70 px-4 py-3 text-xs text-slate-400">
                No allocations defined. You can add as many categories as you need.
              </p>
            )}
          </div>
        </section>

        <div className="space-y-3">
          <button
            type="submit"
            className="w-full rounded-3xl bg-brand-primary px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white shadow transition hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
          >
            Save Settings
          </button>
          <button
            type="button"
            onClick={signOut}
            className="w-full rounded-3xl bg-rose-600 px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white shadow transition hover:bg-rose-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/60"
          >
            Log Out
          </button>
        </div>

        {confirmation && (
          <p className="rounded-2xl bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-300">
            {confirmation}
          </p>
        )}
      </form>
    </div>
  );
};
