import { FormEvent, useEffect, useMemo, useState } from 'react';

import type { CategoryBalance } from '../types';
import { formatCurrency } from '../utils';
import { useAppState } from '../hooks';

interface CategoryBalancesProps {
  balances: CategoryBalance;
  variant?: 'standalone' | 'embedded';
}

type AdjustmentMode = 'deposit' | 'withdraw';

export const CategoryBalances = ({ balances, variant = 'standalone' }: CategoryBalancesProps) => {
  const {
    state: { settings, categories },
    actions: { adjustCategoryBalance, transferCategoryBalance }
  } = useAppState();

  const categoryLookup = useMemo(
    () =>
      categories.reduce<Record<string, string>>((acc, category) => {
        acc[category.id] = category.name;
        return acc;
      }, {}),
    [categories]
  );

  const availableCategories = useMemo(() => {
    const ids = new Set<string>(Object.keys(balances));
    categories.forEach((category) => ids.add(category.id));
    return Array.from(ids);
  }, [balances, categories]);

  const canTransfer = availableCategories.length >= 2;
  const [showControls, setShowControls] = useState(false);

  const [adjustForm, setAdjustForm] = useState(() => ({
    category: availableCategories[0] ?? 'savings',
    amount: '',
    mode: 'deposit' as AdjustmentMode
  }));
  const [transferForm, setTransferForm] = useState(() => ({
    from: availableCategories[0] ?? 'savings',
    to: availableCategories[1] ?? availableCategories[0] ?? 'investment',
    amount: ''
  }));
  const [adjustError, setAdjustError] = useState<string | null>(null);
  const [transferError, setTransferError] = useState<string | null>(null);

  useEffect(() => {
    if (!availableCategories.length) return;
    setAdjustForm((prev) => {
      const nextCategory = availableCategories.includes(prev.category)
        ? prev.category
        : availableCategories[0];
      return { ...prev, category: nextCategory };
    });
    setTransferForm((prev) => {
      const nextFrom = availableCategories.includes(prev.from)
        ? prev.from
        : availableCategories[0];
      const fallbackTo =
        availableCategories.find((candidate) => candidate !== nextFrom) ?? nextFrom;
      const nextTo = availableCategories.includes(prev.to) ? prev.to : fallbackTo;
      return { ...prev, from: nextFrom, to: nextTo };
    });
  }, [availableCategories]);

  const handleAdjustSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedAmount = Number.parseFloat(adjustForm.amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setAdjustError('Enter an amount greater than 0.');
      return;
    }
    const delta = adjustForm.mode === 'deposit' ? parsedAmount : -parsedAmount;
    adjustCategoryBalance(adjustForm.category, delta);
    setAdjustError(null);
    setAdjustForm((prev) => ({ ...prev, amount: '' }));
  };

  const handleTransferSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (transferForm.from === transferForm.to) {
      setTransferError('Choose two different categories.');
      return;
    }
    const parsedAmount = Number.parseFloat(transferForm.amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setTransferError('Enter an amount greater than 0.');
      return;
    }
    transferCategoryBalance(transferForm.from, transferForm.to, parsedAmount);
    setTransferError(null);
    setTransferForm((prev) => ({ ...prev, amount: '' }));
  };

  const renderCategoryLabel = (categoryId: string) =>
    categoryLookup[categoryId] ??
    categoryId
      .split(/[_-]/)
      .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
      .join(' ');

  const renderOptions = () =>
    availableCategories.map((categoryId) => (
      <option key={categoryId} value={categoryId}>
        {renderCategoryLabel(categoryId)}
      </option>
    ));

  const containerClasses =
    variant === 'embedded'
      ? 'rounded-2xl border border-white/10 bg-slate-900/40 p-4'
      : 'rounded-3xl border border-white/20 bg-slate-900/60 p-4 shadow';
  const ContainerTag = (variant === 'embedded' ? 'div' : 'section') as keyof JSX.IntrinsicElements;

  return (
    <ContainerTag aria-label="Allocation category balances" className={containerClasses}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-slate-200">Category Balances</h2>
        <button
          type="button"
          onClick={() => setShowControls((prev) => !prev)}
          aria-expanded={showControls}
          className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-200 transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50"
        >
          {showControls ? 'Close' : 'Adjust'}
        </button>
      </div>
      <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        {Object.entries(balances).map(([category, amount]) => (
          <div
            key={category}
            className="flex items-center justify-between rounded-xl bg-slate-800/80 px-3 py-2"
          >
            <dt className="text-slate-300">{renderCategoryLabel(category)}</dt>
            <dd
              className={`font-semibold ${
                amount >= 0 ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {formatCurrency(amount, settings.locale, settings.currency)}
            </dd>
          </div>
        ))}
      </dl>

      {showControls && (
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <form
            onSubmit={handleAdjustSubmit}
            className="flex h-full flex-col gap-4 rounded-2xl bg-slate-800/60 p-6 text-sm text-slate-300"
          >
            <div className="flex flex-1 flex-col gap-4">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                Adjust balance
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-2">
                  Category
                  <select
                    value={adjustForm.category}
                    onChange={(event) => {
                      setAdjustForm((prev) => ({ ...prev, category: event.target.value }));
                      setAdjustError(null);
                    }}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-base text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary/60"
                  >
                    {renderOptions()}
                  </select>
                </label>
                <label className="flex flex-col gap-2 sm:col-span-2">
                  Amount
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={adjustForm.amount}
                    onChange={(event) => {
                      setAdjustForm((prev) => ({ ...prev, amount: event.target.value }));
                      setAdjustError(null);
                    }}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-base text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary/60"
                    placeholder="0"
                  />
                </label>
              </div>
              <div className="grid gap-3">
                {(['deposit', 'withdraw'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setAdjustForm((prev) => ({ ...prev, mode }));
                      setAdjustError(null);
                    }}
                    className={`flex w-full items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold uppercase tracking-wider transition ${
                      adjustForm.mode === mode
                        ? mode === 'deposit'
                          ? 'bg-emerald-500 text-white'
                          : 'bg-rose-500 text-white'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {mode === 'deposit' ? 'Deposit' : 'Withdraw'}
                  </button>
                ))}
              </div>
              {adjustError && <p className="text-xs text-rose-300">{adjustError}</p>}
              <p className="text-xs text-slate-500">
                Withdrawals can exceed the current amount -- balances may go negative.
              </p>
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-brand-primary px-5 py-3 text-sm font-semibold uppercase tracking-wider text-white transition hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
            >
              Apply change
            </button>
          </form>

          <form
            onSubmit={handleTransferSubmit}
            className="flex h-full flex-col gap-4 rounded-2xl bg-slate-800/60 p-6 text-sm text-slate-300"
          >
            <div className="flex flex-1 flex-col gap-4">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                Transfer between categories
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-2">
                  From
                  <select
                    value={transferForm.from}
                    onChange={(event) => {
                      setTransferForm((prev) => ({ ...prev, from: event.target.value }));
                      setTransferError(null);
                    }}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-base text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary/60"
                  >
                    {renderOptions()}
                  </select>
                </label>
                <label className="flex flex-col gap-2">
                  To
                  <select
                    value={transferForm.to}
                    onChange={(event) => {
                      setTransferForm((prev) => ({ ...prev, to: event.target.value }));
                      setTransferError(null);
                    }}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-base text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary/60"
                  >
                    {renderOptions()}
                  </select>
                </label>
                <label className="col-span-2 flex flex-col gap-2">
                  Amount
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={transferForm.amount}
                    onChange={(event) => {
                      setTransferForm((prev) => ({ ...prev, amount: event.target.value }));
                      setTransferError(null);
                    }}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-base text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary/60"
                    placeholder="0"
                  />
                </label>
              </div>
              {transferError && <p className="text-xs text-rose-300">{transferError}</p>}
              {!canTransfer && (
                <p className="text-xs text-slate-500">
                  Add another allocation category to enable transfers.
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={!canTransfer}
              className={`w-full rounded-full px-5 py-3 text-sm font-semibold uppercase tracking-wider transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60 ${
                canTransfer
                  ? 'bg-slate-200 text-slate-900 hover:bg-white'
                  : 'cursor-not-allowed bg-slate-700 text-slate-400 opacity-60'
              }`}
            >
              Transfer funds
            </button>
          </form>
        </div>
      )}
    </ContainerTag>
  );
};

