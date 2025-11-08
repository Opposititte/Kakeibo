import { useEffect, useMemo, useState } from 'react';

import { PieChart } from '../components';
import { useAppState } from '../hooks';
import { getAllTransactions, getMonthlyAggregates } from '../services';
import { formatCurrency } from '../utils';
import {
  calculateCategoryDistribution,
  CategorySummary,
  DistributionKind
} from '../utils/distribution';
import type { UserSettings } from '../types';

interface CategorySummaryListProps {
  title: string;
  entries: CategorySummary[];
  total: number;
  settings: UserSettings;
  accent: 'income' | 'expense';
  emptyLabel?: string;
  resolveCategoryName?: (categoryId: string) => string;
}

const CategorySummaryList = ({
  title,
  entries,
  total,
  settings,
  accent,
  emptyLabel,
  resolveCategoryName
}: CategorySummaryListProps) => {
  const accentClass = accent === 'income' ? 'text-emerald-300' : 'text-rose-300';
  const defaultEmpty =
    accent === 'income'
      ? 'No income data recorded for this selection.'
      : 'No expense data recorded for this selection.';

  return (
    <div className="rounded-2xl bg-slate-900/50 p-4">
      <h3 className="text-sm font-semibold text-slate-200">{title}</h3>
      <ul className="mt-3 space-y-3 text-sm">
        {entries.map((slice) => {
          const label = resolveCategoryName?.(slice.category) ?? slice.category;
          const percentage = total > 0 ? Math.round((slice.total / total) * 100) : 0;
          return (
            <li key={slice.category} className="rounded-xl bg-slate-900/70 px-4 py-3">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-slate-100">{label}</p>
                <span className={`font-semibold ${accentClass}`}>
                  {formatCurrency(slice.total, settings.locale, settings.currency)}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {percentage}% of {accent}
              </p>
            </li>
          );
        })}
        {!entries.length && (
          <li className="rounded-xl bg-slate-900/70 px-4 py-3 text-xs text-slate-400">
            {emptyLabel ?? defaultEmpty}
          </li>
        )}
      </ul>
    </div>
  );
};

export const ReportsPage = () => {
  const {
    state: { settings, monthlyBalance, selectedMonth, categories }
  } = useAppState();

  const allTransactions = useMemo(() => getAllTransactions(), [monthlyBalance, selectedMonth]);
  const monthlyAggregates = useMemo(
    () => getMonthlyAggregates(),
    [monthlyBalance, selectedMonth]
  );

  const categoryLookup = useMemo(
    () =>
      categories.reduce<Record<string, string>>((acc, category) => {
        acc[category.id] = category.name;
        return acc;
      }, {}),
    [categories]
  );

  const resolveCategoryName = (categoryId: string) =>
    categoryLookup[categoryId] ??
    categoryId
      .split(/[_-]/)
      .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
      .join(' ');

  const monthlySummaries = useMemo(() => {
    const aggregates = Object.values(monthlyAggregates);
    return aggregates
      .sort((a, b) => b.month.localeCompare(a.month))
      .map((summary) => ({
        month: summary.month,
        netBalance: summary.netBalance,
        endingBalance: summary.endingBalance,
        carryOver: summary.carryOverBalance,
        income: summary.totalIncome,
        expenses: summary.totalExpenses
      }));
  }, [monthlyAggregates]);

  const { yearlyTotals, distributionsByYear } = useMemo(() => {
    const yearlyTotalsMap = new Map<
      string,
      { income: number; expenses: number; net: number }
    >();
    const distMap = new Map<
      string,
      { income: Record<string, number>; expense: Record<string, number> }
    >();

    allTransactions.forEach((transaction) => {
      const monthKey = transaction.month ?? transaction.date.slice(0, 7);
      const year = monthKey.slice(0, 4);
      if (!yearlyTotalsMap.has(year)) {
        yearlyTotalsMap.set(year, { income: 0, expenses: 0, net: 0 });
        distMap.set(year, { income: {}, expense: {} });
      }
      const totals = yearlyTotalsMap.get(year)!;
      const bucket = distMap.get(year)!;
      if (transaction.amount >= 0) {
        totals.income += transaction.amount;
        bucket.income[transaction.category] =
          (bucket.income[transaction.category] ?? 0) + transaction.amount;
      } else {
        const expenseAmount = Math.abs(transaction.amount);
        totals.expenses += expenseAmount;
        bucket.expense[transaction.category] =
          (bucket.expense[transaction.category] ?? 0) + expenseAmount;
      }
      totals.net = totals.income - totals.expenses;
    });

    const yearlyTotals = Array.from(yearlyTotalsMap.entries())
      .map(([year, totals]) => ({ year, ...totals }))
      .sort((a, b) => b.year.localeCompare(a.year));

    return {
      yearlyTotals,
      distributionsByYear: distMap
    };
  }, [allTransactions]);

  const availableYears = useMemo(
    () => yearlyTotals.map((year) => year.year),
    [yearlyTotals]
  );

  const selectedMonthYear = selectedMonth.slice(0, 4);
  const [selectedMonthlyYear, setSelectedMonthlyYear] = useState(selectedMonthYear);
  const [selectedMonthlyMonth, setSelectedMonthlyMonth] = useState<number>(
    Number.parseInt(selectedMonth.slice(5, 7), 10) || 1
  );
  const [monthlyChartKind, setMonthlyChartKind] = useState<DistributionKind>('expense');
  const [activeReportView, setActiveReportView] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedYear, setSelectedYear] = useState<string>(
    availableYears.includes(selectedMonthYear) ? selectedMonthYear : availableYears[0] ?? selectedMonthYear
  );
  const [yearlyChartKind, setYearlyChartKind] = useState<DistributionKind>('expense');

  const availableMonthlyYears = useMemo(() => {
    const years = new Set<string>();
    Object.keys(monthlyAggregates).forEach((key) => years.add(key.slice(0, 4)));
    years.add(selectedMonthYear);
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [monthlyAggregates, selectedMonthYear]);

  useEffect(() => {
    setSelectedMonthlyYear(selectedMonthYear);
    setSelectedMonthlyMonth(Number.parseInt(selectedMonth.slice(5, 7), 10) || 1);
  }, [selectedMonth, selectedMonthYear]);

  useEffect(() => {
    if (!availableMonthlyYears.length) return;
    if (!availableMonthlyYears.includes(selectedMonthlyYear)) {
      setSelectedMonthlyYear(availableMonthlyYears[0]);
    }
  }, [availableMonthlyYears, selectedMonthlyYear]);

  useEffect(() => {
    if (!availableYears.length) return;
    if (!availableYears.includes(selectedYear)) {
      const fallback = availableYears.includes(selectedMonthYear)
        ? selectedMonthYear
        : availableYears[0];
      setSelectedYear(fallback);
    }
  }, [availableYears, selectedMonthYear, selectedYear]);

  const monthNameFormatter = useMemo(
    () => new Intl.DateTimeFormat(settings.locale, { month: 'short' }),
    [settings.locale]
  );
  const monthLongFormatter = useMemo(
    () => new Intl.DateTimeFormat(settings.locale, { month: 'long', year: 'numeric' }),
    [settings.locale]
  );

  const selectedMonthlyKey = useMemo(() => {
    const monthValue = selectedMonthlyMonth.toString().padStart(2, '0');
    return `${selectedMonthlyYear}-${monthValue}`;
  }, [selectedMonthlyMonth, selectedMonthlyYear]);
  const selectedMonthlyBalance = monthlyAggregates[selectedMonthlyKey];
  const selectedMonthlyDate = useMemo(() => {
    const parsedYear = Number.parseInt(selectedMonthlyYear, 10);
    const safeYear = Number.isNaN(parsedYear) ? new Date().getFullYear() : parsedYear;
    return new Date(Date.UTC(safeYear, selectedMonthlyMonth - 1, 1));
  }, [selectedMonthlyMonth, selectedMonthlyYear]);
  const selectedMonthlyLabel = monthLongFormatter.format(selectedMonthlyDate);

  const monthlyDistributions = useMemo(() => {
    if (!selectedMonthlyBalance) {
      return {
        expense: { entries: [] as CategorySummary[], total: 0 },
        income: { entries: [] as CategorySummary[], total: 0 }
      };
    }
    return {
      expense: calculateCategoryDistribution(selectedMonthlyBalance.transactions, 'expense', {
        limit: Number.POSITIVE_INFINITY
      }),
      income: calculateCategoryDistribution(selectedMonthlyBalance.transactions, 'income', {
        limit: Number.POSITIVE_INFINITY
      })
    };
  }, [selectedMonthlyBalance]);

  const monthlySlices = monthlyDistributions[monthlyChartKind].entries.slice(0, 10).map((slice) => ({
    label: resolveCategoryName(slice.category),
    value: slice.total
  }));
  const monthlyExpenseEntries = monthlyDistributions.expense.entries;
  const monthlyExpenseTotal = monthlyDistributions.expense.total;
  const monthlyIncomeEntries = monthlyDistributions.income.entries;
  const monthlyIncomeTotal = monthlyDistributions.income.total;
  const monthlySummaryIncome = selectedMonthlyBalance?.totalIncome ?? 0;
  const monthlySummaryExpenses = selectedMonthlyBalance?.totalExpenses ?? 0;
  const monthlySummaryNet =
    selectedMonthlyBalance?.netBalance ?? monthlySummaryIncome - monthlySummaryExpenses;
  const monthlySummaryEnding = selectedMonthlyBalance?.endingBalance ?? 0;
  const monthlySummaryCarryOver = selectedMonthlyBalance?.carryOverBalance ?? 0;



  const yearlyDistributions = useMemo(() => {
    const bucket = distributionsByYear.get(selectedYear);
    if (!bucket) {
      return {
        expense: { entries: [] as CategorySummary[], total: 0 },
        income: { entries: [] as CategorySummary[], total: 0 }
      };
    }
    const expenseEntries = Object.entries(bucket.expense)
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);
    const incomeEntries = Object.entries(bucket.income)
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);
    return {
      expense: {
        entries: expenseEntries,
        total: expenseEntries.reduce((acc, entry) => acc + entry.total, 0)
      },
      income: {
        entries: incomeEntries,
        total: incomeEntries.reduce((acc, entry) => acc + entry.total, 0)
      }
    };
  }, [distributionsByYear, selectedYear]);

  const yearlySlices = yearlyDistributions[yearlyChartKind].entries.map((slice) => ({
    label: resolveCategoryName(slice.category),
    value: slice.total
  }));
  const yearlyTotal = yearlyDistributions[yearlyChartKind].total;
  const yearlyExpenseEntries = yearlyDistributions.expense.entries;
  const yearlyExpenseTotal = yearlyDistributions.expense.total;
  const yearlyIncomeEntries = yearlyDistributions.income.entries;
  const yearlyIncomeTotal = yearlyDistributions.income.total;



  const monthlyYearChips =
    availableMonthlyYears.length > 1 ? (
      <div className="mt-3 flex flex-wrap gap-2">
        {availableMonthlyYears.map((year) => (
          <button
            key={year}
            type="button"
            onClick={() => setSelectedMonthlyYear(year)}
            className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
              selectedMonthlyYear === year
                ? 'border-brand-secondary text-brand-secondary'
                : 'border-slate-700 text-slate-300 hover:border-brand-secondary/60 hover:text-brand-secondary'
            }`}
          >
            {year}
          </button>
        ))}
      </div>
    ) : null;

  return (
    <div className="space-y-6 pb-24">
      <header className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-200">Reports</h1>
        <p className="text-sm text-slate-400">
          Track month-over-month progress, yearly performance, and top spending categories.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setActiveReportView('monthly')}
          className={`rounded-2xl py-3 text-sm font-semibold uppercase tracking-wider transition ${
            activeReportView === 'monthly'
              ? 'bg-brand-primary text-white shadow'
              : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
          }`}
        >
          Monthly
        </button>
        <button
          type="button"
          onClick={() => setActiveReportView('yearly')}
          className={`rounded-2xl py-3 text-sm font-semibold uppercase tracking-wider transition ${
            activeReportView === 'yearly'
              ? 'bg-brand-primary text-white shadow'
              : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
          }`}
        >
          Yearly
        </button>
      </div>

      {activeReportView === 'monthly' && (
        <>
          {monthlyYearChips}

          <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">
            {Array.from({ length: 12 }, (_, index) => index + 1).map((monthNumber) => {
              const isSelected = selectedMonthlyMonth === monthNumber;
              const monthKey = `${selectedMonthlyYear}-${monthNumber.toString().padStart(2, '0')}`;
              const hasData = (monthlyAggregates[monthKey]?.transactions.length ?? 0) > 0;
              const label = monthNameFormatter.format(new Date(Date.UTC(2000, monthNumber - 1, 1)));
              return (
                <button
                  key={monthNumber}
                  type="button"
                  onClick={() => setSelectedMonthlyMonth(monthNumber)}
                  className={`rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                    isSelected
                      ? 'bg-brand-primary text-white'
                      : hasData
                        ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                        : 'bg-slate-900 text-slate-500 hover:bg-slate-800'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <section className="mt-5 rounded-3xl bg-slate-900/60 p-5 shadow">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-200">Monthly overview</h2>
                <p className="text-xs text-slate-400">
                  Category totals for {selectedMonthlyLabel}
                </p>
              </div>
              <div className="text-right text-xs text-slate-400 space-y-1">
                <p>
                  Income:{' '}
                  <span className="font-semibold text-emerald-300">
                    {formatCurrency(monthlySummaryIncome, settings.locale, settings.currency)}
                  </span>
                </p>
                <p>
                  Expenses:{' '}
                  <span className="font-semibold text-rose-300">
                    {formatCurrency(monthlySummaryExpenses, settings.locale, settings.currency)}
                  </span>
                </p>
                <p>
                  Net:{' '}
                  <span
                    className={`font-semibold ${
                      monthlySummaryNet >= 0 ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {formatCurrency(monthlySummaryNet, settings.locale, settings.currency)}
                  </span>
                </p>
                <p>
                  Ending balance:{' '}
                  <span className="font-semibold text-slate-200">
                    {formatCurrency(monthlySummaryEnding, settings.locale, settings.currency)}
                  </span>
                </p>
                <p>
                  Carry-over:{' '}
                  <span className="font-semibold text-slate-200">
                    {formatCurrency(monthlySummaryCarryOver, settings.locale, settings.currency)}
                  </span>
                </p>
              </div>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <CategorySummaryList
                title="Expenses by category"
                entries={monthlyExpenseEntries}
                resolveCategoryName={resolveCategoryName}
                total={monthlyExpenseTotal}
                settings={settings}
                accent="expense"
                emptyLabel="No expenses recorded for this month."
              />
              <CategorySummaryList
                title="Income by category"
                entries={monthlyIncomeEntries}
                resolveCategoryName={resolveCategoryName}
                total={monthlyIncomeTotal}
                settings={settings}
                accent="income"
                emptyLabel="No income recorded for this month."
              />
            </div>
          </section>

          <section className="mt-5 rounded-3xl bg-slate-900/60 p-5 shadow">
            <h2 className="text-base font-semibold text-slate-200">Monthly balance history</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {monthlySummaries.map((summary) => (
                <li
                  key={summary.month}
                  className="flex items-center justify-between rounded-2xl bg-slate-900/70 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-slate-100">{summary.month}</p>
                    <p className="text-xs text-slate-400">
                      Ending balance:{' '}
                      <span className="font-semibold text-slate-100">
                        {formatCurrency(summary.endingBalance, settings.locale, settings.currency)}
                      </span>
                      {' | '}
                      Carry-over:{' '}
                      <span className="font-semibold text-slate-100">
                        {formatCurrency(summary.carryOver, settings.locale, settings.currency)}
                      </span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs uppercase text-slate-400">Net</p>
                    <p
                      className={`text-sm font-semibold ${
                        summary.netBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {formatCurrency(summary.netBalance, settings.locale, settings.currency)}
                    </p>
                  </div>
                </li>
              ))}
              {!monthlySummaries.length && (
                <li className="rounded-2xl bg-slate-900/70 px-4 py-3 text-sm text-slate-400">
                  No monthly data available yet.
                </li>
              )}
            </ul>
          </section>

          <section className="mt-5 rounded-3xl bg-slate-900/60 p-5 shadow">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-200">Monthly chart</h2>
              <div className="flex flex-wrap gap-2">
                {(['expense', 'income'] as DistributionKind[]).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setMonthlyChartKind(kind)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                      monthlyChartKind === kind
                        ? 'bg-brand-primary text-white'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    {kind === 'income' ? 'Income' : 'Expenses'}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <PieChart
                slices={monthlySlices}
                emptyMessage={`No ${monthlyChartKind === 'income' ? 'income' : 'expense'} data recorded for ${selectedMonthlyLabel}.`}
              />
            </div>
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <CategorySummaryList
                title="Top expense categories"
                accent="expense"
                entries={monthlyExpenseEntries}
                resolveCategoryName={resolveCategoryName}
                total={monthlyExpenseTotal}
                settings={settings}
              />
              <CategorySummaryList
                title="Top income categories"
                accent="income"
                entries={monthlyIncomeEntries}
                resolveCategoryName={resolveCategoryName}
                total={monthlyIncomeTotal}
                settings={settings}
              />
            </div>
          </section>
        </>
      )}

      {activeReportView === 'yearly' && (
        <>
          <div className="mt-3 flex flex-wrap gap-2">
            {availableYears.map((year) => (
              <button
                key={year}
                type="button"
                onClick={() => setSelectedYear(year)}
                className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                  selectedYear === year
                    ? 'bg-brand-secondary text-white'
                    : 'bg-slate-800 text-slate-200 hover-bg-slate-700'
                }`}
              >
                {year}
              </button>
            ))}
          </div>

          <section className="mt-5 rounded-3xl bg-slate-900/60 p-5 shadow">
            <h2 className="text-base font-semibold text-slate-200">Yearly performance</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {yearlyTotals.map((year) => (
                <li
                  key={year.year}
                  className="flex items-center justify-between rounded-2xl bg-slate-900/70 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-slate-100">{year.year}</p>
                    <p className="text-xs text-slate-400">
                      Income:{' '}
                      <span className="font-semibold text-emerald-300">
                        {formatCurrency(year.income, settings.locale, settings.currency)}
                      </span>
                      {' | '}
                      Expenses:{' '}
                      <span className="font-semibold text-rose-300">
                        {formatCurrency(year.expenses, settings.locale, settings.currency)}
                      </span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs uppercase text-slate-400">Net</p>
                    <p
                      className={`text-sm font-semibold ${
                        year.net >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {formatCurrency(year.net, settings.locale, settings.currency)}
                    </p>
                  </div>
                </li>
              ))}
              {!yearlyTotals.length && (
                <li className="rounded-2xl bg-slate-900/70 px-4 py-3 text-sm text-slate-400">
                  No yearly data available yet.
                </li>
              )}
            </ul>
          </section>

          <section className="mt-5 rounded-3xl bg-slate-900/60 p-5 shadow">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-200">Yearly chart</h2>
              <div className="flex flex-wrap gap-2">
                {(['expense', 'income'] as DistributionKind[]).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setYearlyChartKind(kind)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                      yearlyChartKind === kind
                        ? 'bg-brand-secondary text-white'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    {kind === 'income' ? 'Income' : 'Expenses'}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <PieChart
                slices={yearlySlices}
                emptyMessage={`No ${yearlyChartKind === 'income' ? 'income' : 'expense'} data recorded for ${selectedYear}.`}
              />
            </div>
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <CategorySummaryList
                title="Top expense categories"
                accent="expense"
                entries={yearlyExpenseEntries}
                resolveCategoryName={resolveCategoryName}
                total={yearlyExpenseTotal}
                settings={settings}
              />
              <CategorySummaryList
                title="Top income categories"
                accent="income"
                entries={yearlyIncomeEntries}
                resolveCategoryName={resolveCategoryName}
                total={yearlyIncomeTotal}
                settings={settings}
              />
            </div>
          </section>
        </>
      )}
    </div>
  );
};








