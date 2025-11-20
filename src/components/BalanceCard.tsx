import { formatCurrency } from '../utils';
import type { CategoryBalance, MonthlyBalance } from '../types';
import { CategoryBalances } from './CategoryBalances';
import { useAppState } from '../hooks';

interface BalanceCardProps {
  monthlyBalance: MonthlyBalance | null;
  categoryBalances?: CategoryBalance | null;
  variant?: 'default' | 'compact';
}

export const BalanceCard = ({
  monthlyBalance,
  categoryBalances,
  variant = 'default'
}: BalanceCardProps) => {
  const {
    state: { settings }
  } = useAppState();

  if (!monthlyBalance) {
    return (
      <div className="rounded-3xl bg-slate-800 p-6 shadow-lg">
        <p className="text-sm text-slate-400">No data available</p>
      </div>
    );
  }

  const { locale, currency } = settings;
  const isCompact = variant === 'compact';

  const containerClasses = isCompact
    ? 'rounded-3xl border border-white/20 bg-gradient-to-br from-slate-800 to-slate-900 p-4 shadow-md'
    : 'rounded-3xl border border-white/20 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg';
  const monthHeadingClass = isCompact
    ? 'text-xs font-semibold uppercase tracking-widest text-slate-400'
    : 'text-sm font-semibold uppercase tracking-widest text-slate-400';
  const labelClass = isCompact
    ? 'text-[11px] uppercase text-slate-400'
    : 'text-xs uppercase text-slate-400';
  const netBalanceClass = isCompact
    ? 'mt-1 text-2xl font-bold text-slate-50'
    : 'mt-1 text-3xl font-bold text-slate-50';
  const sectionSpacing = isCompact ? 'mt-4' : 'mt-6';
  const gridGap = isCompact ? 'gap-3' : 'gap-4';
  const cardPadding = isCompact ? 'p-3' : 'p-4';
  const subValueClass = isCompact
    ? 'mt-1 text-base font-semibold'
    : 'mt-2 text-lg font-semibold';

  const hasCategoryBalances =
    categoryBalances && Object.keys(categoryBalances).length > 0;

  return (
    <section aria-label="Monthly financial summary" className={containerClasses}>
      <h2 className={monthHeadingClass}>{monthlyBalance.month}</h2>
      <p className={`${labelClass} mt-3`}>Net Balance</p>
      <p className={netBalanceClass}>
        {formatCurrency(monthlyBalance.netBalance, locale, currency)}
      </p>
      <div className={`${sectionSpacing} grid grid-cols-2 ${gridGap} text-sm`}>
        <div className={`rounded-2xl bg-slate-900/50 ${cardPadding}`}>
          <p className="text-slate-400">Income</p>
          <p className={`${subValueClass} text-emerald-400`}>
            {formatCurrency(monthlyBalance.totalIncome, locale, currency)}
          </p>
        </div>
        <div className={`rounded-2xl bg-slate-900/50 ${cardPadding}`}>
          <p className="text-slate-400">Expenses</p>
          <p className={`${subValueClass} text-rose-400`}>
            {formatCurrency(monthlyBalance.totalExpenses, locale, currency)}
          </p>
        </div>
      </div>
      <div className={`mt-4 grid grid-cols-2 ${gridGap} text-sm`}>
        <div className={`rounded-2xl bg-slate-900/40 ${cardPadding}`}>
          <p className="text-slate-400">Carry-over</p>
          <p className={`${subValueClass} text-slate-100`}>
            {formatCurrency(monthlyBalance.carryOverBalance, locale, currency)}
          </p>
        </div>
        <div className={`rounded-2xl bg-slate-900/40 ${cardPadding}`}>
          <p className="text-slate-400">Ending balance</p>
          <p className={`${subValueClass} text-slate-100`}>
            {formatCurrency(monthlyBalance.endingBalance, locale, currency)}
          </p>
        </div>
      </div>
      {hasCategoryBalances && (
        <div className={sectionSpacing}>
          <CategoryBalances balances={categoryBalances} variant="embedded" />
        </div>
      )}
    </section>
  );
};
