import { useEffect, useMemo, useState } from 'react';
import { SparklesIcon } from '@heroicons/react/24/outline';

import { PieChart } from '../components';
import { useAppState } from '../hooks';
import { getAllTransactions, getMonthlyAggregates } from '../services';
import { getFinancialAdvice, type FinancialData, type AIAdviceResponse, type StrictnessLevel } from '../services/aiService';
import { formatCurrency } from '../utils';
import {
  calculateCategoryDistribution,
  CategorySummary,
  DistributionKind
} from '../utils/distribution';
import type { Transaction, UserSettings } from '../types';

interface CategorySummaryListProps {
  title: string;
  entries: CategorySummary[];
  total: number;
  settings: UserSettings;
  accent: 'income' | 'expense';
  emptyLabel?: string;
  resolveCategoryName?: (categoryId: string) => string;
  onSelectCategory?: (categoryId: string, accent: 'income' | 'expense') => void;
}

const CategorySummaryList = ({
  title,
  entries,
  total,
  settings,
  accent,
  emptyLabel,
  resolveCategoryName,
  onSelectCategory
}: CategorySummaryListProps) => {
  const accentClass = accent === 'income' ? 'text-emerald-300' : 'text-rose-300';
  const defaultEmpty =
    accent === 'income'
      ? 'No income data recorded for this selection.'
      : 'No expense data recorded for this selection.';

  return (
    <div className="rounded-2xl border border-white/20 bg-slate-900/50 p-4">
      <h3 className="text-sm font-semibold text-slate-200">{title}</h3>
      <ul className="mt-3 space-y-3 text-sm">
        {entries.map((slice) => {
          const label = resolveCategoryName?.(slice.category) ?? slice.category;
          const percentage = total > 0 ? Math.round((slice.total / total) * 100) : 0;
          return (
            <li key={slice.category}>
              <button
                type="button"
                onClick={() => onSelectCategory?.(slice.category, accent)}
                disabled={!onSelectCategory}
                className={`w-full rounded-xl bg-slate-900/70 px-4 py-3 text-left transition ${onSelectCategory
                  ? 'hover:bg-slate-900/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60'
                  : 'cursor-default opacity-80'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-slate-100">{label}</p>
                  <span className={`font-semibold ${accentClass}`}>
                    {formatCurrency(slice.total, settings.locale, settings.currency)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  {percentage}% of {accent}
                </p>
              </button>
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

type CategoryDrillScope = 'monthly' | 'yearly';

interface CategoryDrilldownState {
  scope: CategoryDrillScope;
  scopeKey: string;
  kind: DistributionKind;
  categoryId: string;
  categoryName: string;
  periodLabel: string;
  transactions: Transaction[];
}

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

  const yearlyTransactionsByYear = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    allTransactions.forEach((transaction) => {
      const monthKey = transaction.month ?? transaction.date.slice(0, 7);
      const year = monthKey.slice(0, 4);
      if (!map.has(year)) {
        map.set(year, []);
      }
      map.get(year)!.push(transaction);
    });
    return map;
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
  const [categoryDrilldown, setCategoryDrilldown] = useState<CategoryDrilldownState | null>(null);

  // AI Advisor state
  const [mainTab, setMainTab] = useState<'reports' | 'ai'>('reports');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiAdvice, setAiAdvice] = useState<AIAdviceResponse | null>(null);
  const [userGoal, setUserGoal] = useState<string>('');
  const [strictness, setStrictness] = useState<StrictnessLevel>('mild');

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

  const selectedYearlyTransactions = yearlyTransactionsByYear.get(selectedYear) ?? [];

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

  const openCategoryDrilldown = (
    scope: CategoryDrillScope,
    scopeKey: string,
    periodLabel: string,
    kind: DistributionKind,
    categoryId: string,
    transactions: Transaction[]
  ) => {
    setCategoryDrilldown({
      scope,
      scopeKey,
      kind,
      categoryId,
      categoryName: resolveCategoryName(categoryId),
      periodLabel,
      transactions
    });
  };

  const handleSelectMonthlyCategory = (categoryId: string, kind: DistributionKind) => {
    if (!selectedMonthlyBalance) {
      setCategoryDrilldown(null);
      return;
    }
    const filtered = selectedMonthlyBalance.transactions.filter(
      (transaction) =>
        transaction.category === categoryId &&
        (kind === 'income' ? transaction.amount >= 0 : transaction.amount < 0)
    );
    openCategoryDrilldown(
      'monthly',
      selectedMonthlyKey,
      selectedMonthlyLabel,
      kind,
      categoryId,
      filtered
    );
    setActiveReportView('monthly');
  };

  const handleSelectYearlyCategory = (categoryId: string, kind: DistributionKind) => {
    const filtered = selectedYearlyTransactions.filter(
      (transaction) =>
        transaction.category === categoryId &&
        (kind === 'income' ? transaction.amount >= 0 : transaction.amount < 0)
    );
    openCategoryDrilldown('yearly', selectedYear, selectedYear, kind, categoryId, filtered);
    setActiveReportView('yearly');
  };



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

  useEffect(() => {
    if (!categoryDrilldown) return;
    if (categoryDrilldown.scope === 'monthly' && categoryDrilldown.scopeKey !== selectedMonthlyKey) {
      setCategoryDrilldown(null);
      return;
    }
    if (categoryDrilldown.scope === 'yearly' && categoryDrilldown.scopeKey !== selectedYear) {
      setCategoryDrilldown(null);
    }
  }, [categoryDrilldown, selectedMonthlyKey, selectedYear]);

  const categoryDrilldownData = useMemo<{
    breakdown: { key: string; label: string; total: number }[];
    totalAmount: number;
    averageValue: number;
    recentTransactions: { id: string; label: string; description: string; amount: number }[];
    unitLabel: 'day' | 'month';
  } | null>(() => {
    if (!categoryDrilldown) {
      return null;
    }
    const isExpense = categoryDrilldown.kind === 'expense';
    const amountFor = (transaction: Transaction) =>
      isExpense ? Math.abs(transaction.amount) : transaction.amount;
    const periodFormatter =
      categoryDrilldown.scope === 'monthly'
        ? new Intl.DateTimeFormat(settings.locale, {
          month: 'short',
          day: 'numeric',
          weekday: 'short'
        })
        : new Intl.DateTimeFormat(settings.locale, { month: 'long' });
    const transactionFormatter = new Intl.DateTimeFormat(settings.locale, {
      month: 'short',
      day: 'numeric'
    });
    const periodTotals = new Map<string, { total: number; displayDate: Date }>();
    categoryDrilldown.transactions.forEach((transaction) => {
      const periodKey =
        categoryDrilldown.scope === 'monthly'
          ? transaction.date
          : transaction.month ?? transaction.date.slice(0, 7);
      const amount = amountFor(transaction);
      const displayDate =
        categoryDrilldown.scope === 'monthly'
          ? new Date(transaction.date)
          : new Date(`${periodKey}-01`);
      const existing = periodTotals.get(periodKey);
      if (existing) {
        existing.total += amount;
      } else {
        periodTotals.set(periodKey, { total: amount, displayDate });
      }
    });
    const breakdown = Array.from(periodTotals.entries())
      .map(([key, value]) => ({
        key,
        total: value.total,
        label: periodFormatter.format(value.displayDate)
      }))
      .sort((a, b) => b.total - a.total);
    const sortedTransactions = [...categoryDrilldown.transactions].sort((a, b) =>
      b.date.localeCompare(a.date)
    );
    const totalAmount = sortedTransactions.reduce(
      (acc, transaction) => acc + amountFor(transaction),
      0
    );
    const averageValue = breakdown.length ? totalAmount / breakdown.length : 0;
    const recentTransactions = sortedTransactions.slice(0, 6).map((transaction) => ({
      id: transaction.id,
      label: transactionFormatter.format(new Date(transaction.date)),
      description: transaction.description,
      amount: amountFor(transaction)
    }));

    return {
      breakdown,
      totalAmount,
      averageValue,
      recentTransactions,
      unitLabel: categoryDrilldown.scope === 'monthly' ? 'day' : 'month'
    };
  }, [categoryDrilldown, settings.locale]);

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
            className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${selectedMonthlyYear === year
              ? 'border-brand-secondary text-brand-secondary'
              : 'border-slate-700 text-slate-300 hover:border-brand-secondary/60 hover:text-brand-secondary'
              }`}
          >
            {year}
          </button>
        ))}
      </div>
    ) : null;

  // AI Advisor handler
  const handleGetAIAdvice = async (skipGoal = false) => {
    setAiLoading(true);
    setAiError(null);

    try {
      const financialData: FinancialData = {
        totalIncome: monthlySummaryIncome,
        totalExpenses: monthlySummaryExpenses,
        netBalance: monthlySummaryNet,
        topExpenseCategories: monthlyExpenseEntries.slice(0, 5).map((e) => ({
          category: resolveCategoryName(e.category),
          amount: e.total
        })),
        topIncomeCategories: monthlyIncomeEntries.slice(0, 5).map((e) => ({
          category: resolveCategoryName(e.category),
          amount: e.total
        })),
        currency: settings.currency,
        locale: settings.locale,
        goal: skipGoal ? undefined : userGoal || undefined,
        strictness
      };

      const advice = await getFinancialAdvice(financialData);
      setAiAdvice(advice);
    } catch (error) {
      console.error('AI advice error:', error);
      setAiError(error instanceof Error ? error.message : 'Failed to get AI advice. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-4 pb-24">
      <header className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-200">Reports & AI</h1>
      </header>

      {/* Main Tab Toggle: Reports vs AI */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setMainTab('reports')}
          className={`rounded-2xl py-3 text-sm font-semibold uppercase tracking-wider transition ${mainTab === 'reports'
            ? 'bg-brand-primary text-white shadow'
            : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
        >
          Reports
        </button>
        <button
          type="button"
          onClick={() => setMainTab('ai')}
          className={`flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold uppercase tracking-wider transition ${mainTab === 'ai'
            ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow'
            : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
        >
          <SparklesIcon className="h-4 w-4" />
          AI Advisor
        </button>
      </div>

      {/* AI Advisor Tab */}
      {mainTab === 'ai' && (
        <section className="space-y-4">
          {/* Header */}
          <div className="rounded-3xl border border-white/20 bg-gradient-to-br from-purple-900/30 to-pink-900/30 p-5 shadow">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500">
                <SparklesIcon className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-100">Distance from Your Future</h2>
                <p className="text-xs text-slate-400">Measure how aligned your finances are with your goals</p>
              </div>
            </div>

            {/* Goal Input */}
            <div className="mt-4">
              <label className="text-xs uppercase text-slate-500">Your Financial Goal</label>
              <input
                type="text"
                value={userGoal}
                onChange={(e) => setUserGoal(e.target.value)}
                placeholder="e.g., Save ¥1,000,000 for a house"
                className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
              />
            </div>

            {/* Current Summary */}
            <div className="mt-4 rounded-2xl border border-white/10 bg-slate-900/50 p-4">
              <p className="text-xs uppercase text-slate-500">Current Month Summary</p>
              <div className="mt-2 grid grid-cols-3 gap-3">
                <div>
                  <p className="text-xs text-slate-400">Income</p>
                  <p className="text-sm font-semibold text-emerald-300">
                    {formatCurrency(monthlySummaryIncome, settings.locale, settings.currency)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Expenses</p>
                  <p className="text-sm font-semibold text-rose-300">
                    {formatCurrency(monthlySummaryExpenses, settings.locale, settings.currency)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Net</p>
                  <p className={`text-sm font-semibold ${monthlySummaryNet >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {formatCurrency(monthlySummaryNet, settings.locale, settings.currency)}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleGetAIAdvice(true)}
                disabled={aiLoading}
                className="rounded-2xl border border-slate-600 bg-slate-800 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-700 disabled:opacity-50"
              >
                No Goal (Quick Start)
              </button>
              <button
                type="button"
                onClick={() => handleGetAIAdvice(false)}
                disabled={aiLoading || !userGoal.trim()}
                className="rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 py-3 text-sm font-semibold text-white shadow transition hover:from-purple-600 hover:to-pink-600 disabled:opacity-50"
              >
                {aiLoading ? 'Analyzing...' : 'Analyze My Goal'}
              </button>
            </div>

            {/* Strictness Selector */}
            <div className="mt-4">
              <label className="text-xs uppercase text-slate-500">Evaluation Style</label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setStrictness('mild')}
                  className={`rounded-xl py-2 text-xs font-semibold transition ${strictness === 'mild'
                    ? 'bg-green-500/30 text-green-300 ring-2 ring-green-500'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                >
                  🌸 Normal
                </button>
                <button
                  type="button"
                  onClick={() => setStrictness('spicy')}
                  className={`rounded-xl py-2 text-xs font-semibold transition ${strictness === 'spicy'
                    ? 'bg-orange-500/30 text-orange-300 ring-2 ring-orange-500'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                >
                  🌶️ Spicy
                </button>
                <button
                  type="button"
                  onClick={() => setStrictness('extra-spicy')}
                  className={`rounded-xl py-2 text-xs font-semibold transition ${strictness === 'extra-spicy'
                    ? 'bg-red-500/30 text-red-300 ring-2 ring-red-500'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                >
                  🔥 Abnormal
                </button>
              </div>
            </div>
          </div>

          {aiError && (
            <div className="rounded-2xl border border-red-500/30 bg-red-900/20 p-4">
              <p className="text-sm text-red-300">{aiError}</p>
            </div>
          )}

          {aiAdvice && (
            <div className="space-y-3">
              {/* Score Card */}
              <div className="rounded-3xl border border-white/20 bg-gradient-to-br from-slate-900/80 to-slate-800/80 p-5 shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase text-slate-500">Distance from Your Future</p>
                    <p className="mt-1 text-3xl font-bold text-slate-100">{aiAdvice.score}<span className="text-lg text-slate-400">/100</span></p>
                  </div>
                  <div className={`flex h-16 w-16 items-center justify-center rounded-full ${aiAdvice.score >= 80 ? 'bg-emerald-500/20 text-emerald-400' :
                    aiAdvice.score >= 60 ? 'bg-yellow-500/20 text-yellow-400' :
                      aiAdvice.score >= 40 ? 'bg-orange-500/20 text-orange-400' :
                        'bg-red-500/20 text-red-400'
                    }`}>
                    <span className="text-2xl font-bold">
                      {aiAdvice.score >= 80 ? '🌟' : aiAdvice.score >= 60 ? '👍' : aiAdvice.score >= 40 ? '⚠️' : '🔔'}
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-base font-medium text-slate-200">{aiAdvice.summary}</p>
              </div>

              {/* Current Status - Blue Card */}
              <div className="rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-900/30 to-blue-800/20 p-4">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-blue-300">
                  📊 Current Status
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{aiAdvice.currentStatus}</p>
              </div>

              {/* Future Outlook - Purple Card */}
              <div className="rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-900/30 to-pink-900/20 p-4">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-purple-300">
                  🔮 Your Future
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{aiAdvice.futureOutlook}</p>
              </div>

              {/* Action Plan - Green Card */}
              <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-900/30 to-teal-900/20 p-4">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
                  🎯 Action Plan
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{aiAdvice.actionPlan}</p>
              </div>

              {/* Quick Tips */}
              {aiAdvice.tips.length > 0 && (
                <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-900/20 to-orange-900/20 p-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-300">
                    💡 Quick Tips
                  </h3>
                  <ul className="mt-2 space-y-1">
                    {aiAdvice.tips.map((tip, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-slate-300">
                        <span className="text-amber-400">•</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Encouragement - Warm Card */}
              {aiAdvice.encouragement && (
                <div className="rounded-2xl border border-pink-500/20 bg-gradient-to-br from-pink-900/20 to-rose-900/20 p-4">
                  <p className="text-sm italic text-pink-200">✨ {aiAdvice.encouragement}</p>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Reports Tab */}
      {mainTab === 'reports' && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setActiveReportView('monthly')}
              className={`rounded-2xl py-3 text-sm font-semibold uppercase tracking-wider transition ${activeReportView === 'monthly'
                ? 'bg-brand-primary text-white shadow'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setActiveReportView('yearly')}
              className={`rounded-2xl py-3 text-sm font-semibold uppercase tracking-wider transition ${activeReportView === 'yearly'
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
                      className={`rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-wider transition ${isSelected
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

              <section className="mt-5 rounded-3xl border border-white/20 bg-slate-900/60 p-5 shadow">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase text-slate-500">Monthly overview</p>
                    <h2 className="text-base font-semibold text-slate-200">{selectedMonthlyLabel}</h2>
                  </div>
                  <p className="text-xs text-slate-400">
                    {selectedMonthlyBalance?.transactions.length ?? 0} entries tracked
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
                  <div className="min-w-0 rounded-2xl border border-white/20 bg-slate-950/30 p-4">
                    <p className="text-xs uppercase text-slate-400">Net balance</p>
                    <p
                      className={`mt-2 text-xl font-semibold sm:text-2xl ${monthlySummaryNet >= 0 ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                    >
                      {formatCurrency(monthlySummaryNet, settings.locale, settings.currency)}
                    </p>
                    <p className="text-xs text-slate-500">Income minus expenses</p>
                  </div>
                  <div className="min-w-0 rounded-2xl border border-white/20 bg-slate-950/30 p-4">
                    <p className="text-xs uppercase text-slate-400">Income</p>
                    <p className="mt-2 text-xl font-semibold text-emerald-300 sm:text-2xl">
                      {formatCurrency(monthlySummaryIncome, settings.locale, settings.currency)}
                    </p>
                    <p className="text-xs text-slate-500">All deposits</p>
                  </div>
                  <div className="min-w-0 rounded-2xl border border-white/20 bg-slate-950/30 p-4">
                    <p className="text-xs uppercase text-slate-400">Expenses</p>
                    <p className="mt-2 text-xl font-semibold text-rose-300 sm:text-2xl">
                      {formatCurrency(monthlySummaryExpenses, settings.locale, settings.currency)}
                    </p>
                    <p className="text-xs text-slate-500">All spending</p>
                  </div>
                  <div className="min-w-0 rounded-2xl border border-white/20 bg-slate-950/30 p-4">
                    <p className="text-xs uppercase text-slate-400">Ending balance</p>
                    <p className="mt-2 text-xl font-semibold text-slate-100 sm:text-2xl">
                      {formatCurrency(monthlySummaryEnding, settings.locale, settings.currency)}
                    </p>
                    <p className="text-xs text-slate-500">After activity</p>
                  </div>
                  <div className="min-w-0 rounded-2xl border border-white/20 bg-slate-950/30 p-4">
                    <p className="text-xs uppercase text-slate-400">Carry-over</p>
                    <p className="mt-2 text-xl font-semibold text-slate-100 sm:text-2xl">
                      {formatCurrency(monthlySummaryCarryOver, settings.locale, settings.currency)}
                    </p>
                    <p className="text-xs text-slate-500">Sent to next month</p>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <CategorySummaryList
                    title="Expenses by category"
                    entries={monthlyExpenseEntries}
                    resolveCategoryName={resolveCategoryName}
                    total={monthlyExpenseTotal}
                    settings={settings}
                    accent="expense"
                    onSelectCategory={handleSelectMonthlyCategory}
                    emptyLabel="No expenses recorded for this month."
                  />
                  <CategorySummaryList
                    title="Income by category"
                    entries={monthlyIncomeEntries}
                    resolveCategoryName={resolveCategoryName}
                    total={monthlyIncomeTotal}
                    settings={settings}
                    accent="income"
                    onSelectCategory={handleSelectMonthlyCategory}
                    emptyLabel="No income recorded for this month."
                  />
                </div>
              </section>

              <section className="mt-5 rounded-3xl border border-white/20 bg-slate-900/60 p-5 shadow">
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
                          className={`text-sm font-semibold ${summary.netBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'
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

              <section className="mt-5 rounded-3xl border border-white/20 bg-slate-900/60 p-5 shadow">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-slate-200">Monthly chart</h2>
                  <div className="flex flex-wrap gap-2">
                    {(['expense', 'income'] as DistributionKind[]).map((kind) => (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => setMonthlyChartKind(kind)}
                        className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${monthlyChartKind === kind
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
                    className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${selectedYear === year
                      ? 'bg-brand-secondary text-white'
                      : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                  >
                    {year}
                  </button>
                ))}
              </div>

              <section className="mt-5 rounded-3xl border border-white/20 bg-slate-900/60 p-5 shadow">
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
                          className={`text-sm font-semibold ${year.net >= 0 ? 'text-emerald-400' : 'text-rose-400'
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

              <section className="mt-5 rounded-3xl border border-white/20 bg-slate-900/60 p-5 shadow">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-slate-200">Yearly chart</h2>
                  <div className="flex flex-wrap gap-2">
                    {(['expense', 'income'] as DistributionKind[]).map((kind) => (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => setYearlyChartKind(kind)}
                        className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${yearlyChartKind === kind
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
                    onSelectCategory={handleSelectYearlyCategory}
                  />
                  <CategorySummaryList
                    title="Top income categories"
                    accent="income"
                    entries={yearlyIncomeEntries}
                    resolveCategoryName={resolveCategoryName}
                    total={yearlyIncomeTotal}
                    settings={settings}
                    onSelectCategory={handleSelectYearlyCategory}
                  />
                </div>
              </section>
            </>
          )}

          {categoryDrilldown && categoryDrilldownData && (
            <section className="mt-6 rounded-3xl border border-white/20 bg-slate-950/80 p-5 shadow-lg">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase text-slate-500">
                    {categoryDrilldown.scope === 'monthly' ? 'Monthly focus' : 'Yearly focus'} ·{' '}
                    {categoryDrilldown.periodLabel}
                  </p>
                  <h2 className="text-lg font-semibold text-slate-100">
                    {categoryDrilldown.categoryName}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {categoryDrilldown.transactions.length}{' '}
                    {categoryDrilldown.transactions.length === 1 ? 'entry' : 'entries'} ·{' '}
                    {categoryDrilldown.kind === 'income' ? 'Income' : 'Expense'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCategoryDrilldown(null)}
                  className="rounded-full border border-slate-700 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-300 transition hover:border-slate-500 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
                >
                  Close
                </button>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-white/20 bg-slate-900/60 p-4">
                  <p className="text-xs uppercase text-slate-400">Total</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-50">
                    {formatCurrency(categoryDrilldownData.totalAmount, settings.locale, settings.currency)}
                  </p>
                  <p className="text-xs text-slate-500">Across this period</p>
                </div>
                <div className="rounded-2xl border border-white/20 bg-slate-900/60 p-4">
                  <p className="text-xs uppercase text-slate-400">
                    Avg per {categoryDrilldownData.unitLabel}
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-slate-100">
                    {formatCurrency(categoryDrilldownData.averageValue, settings.locale, settings.currency)}
                  </p>
                  <p className="text-xs text-slate-500">Smoothed view</p>
                </div>
                <div className="rounded-2xl border border-white/20 bg-slate-900/60 p-4">
                  <p className="text-xs uppercase text-slate-400">
                    Top {categoryDrilldownData.unitLabel === 'day' ? 'day' : 'month'}
                  </p>
                  {categoryDrilldownData.breakdown.length ? (
                    <>
                      <p className="mt-2 text-base font-semibold text-slate-100">
                        {categoryDrilldownData.breakdown[0].label}
                      </p>
                      <p className="text-2xl font-semibold text-slate-50">
                        {formatCurrency(
                          categoryDrilldownData.breakdown[0].total,
                          settings.locale,
                          settings.currency
                        )}
                      </p>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-slate-500">No activity yet</p>
                  )}
                </div>
                <div className="rounded-2xl border border-white/20 bg-slate-900/60 p-4">
                  <p className="text-xs uppercase text-slate-400">Most recent</p>
                  {categoryDrilldownData.recentTransactions.length ? (
                    <>
                      <p className="mt-2 text-base font-semibold text-slate-100">
                        {categoryDrilldownData.recentTransactions[0].label}
                      </p>
                      <p className="text-sm text-slate-400">
                        {categoryDrilldownData.recentTransactions[0].description || 'Untitled entry'}
                      </p>
                      <p className="text-2xl font-semibold text-slate-50">
                        {formatCurrency(
                          categoryDrilldownData.recentTransactions[0].amount,
                          settings.locale,
                          settings.currency
                        )}
                      </p>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-slate-500">No transactions captured</p>
                  )}
                </div>
              </div>

              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-white/20 bg-slate-900/40 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-200">
                      Top {categoryDrilldownData.unitLabel === 'day' ? 'days' : 'months'}
                    </h3>
                    <span className="text-xs text-slate-500">Sorted by amount</span>
                  </div>
                  {categoryDrilldownData.breakdown.length ? (
                    <ul className="mt-3 space-y-2 text-sm">
                      {categoryDrilldownData.breakdown.slice(0, 5).map((segment) => (
                        <li
                          key={segment.key}
                          className="flex items-center justify-between rounded-xl bg-slate-900/60 px-3 py-2"
                        >
                          <span className="text-slate-300">{segment.label}</span>
                          <span className="font-semibold text-slate-100">
                            {formatCurrency(segment.total, settings.locale, settings.currency)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-xs text-slate-500">No grouped data to display yet.</p>
                  )}
                </div>
                <div className="rounded-2xl border border-white/20 bg-slate-900/40 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-200">Recent transactions</h3>
                    <span className="text-xs text-slate-500">
                      Showing {categoryDrilldownData.recentTransactions.length} of{' '}
                      {categoryDrilldown.transactions.length}
                    </span>
                  </div>
                  {categoryDrilldownData.recentTransactions.length ? (
                    <ul className="mt-3 space-y-2 text-sm">
                      {categoryDrilldownData.recentTransactions.map((transaction) => (
                        <li
                          key={transaction.id}
                          className="flex items-center justify-between rounded-xl bg-slate-900/60 px-3 py-2"
                        >
                          <div>
                            <p className="font-semibold text-slate-100">{transaction.label}</p>
                            <p className="text-xs text-slate-500">
                              {transaction.description || 'Untitled entry'}
                            </p>
                          </div>
                          <span className="font-semibold text-slate-100">
                            {formatCurrency(transaction.amount, settings.locale, settings.currency)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-xs text-slate-500">
                      No recent transactions for this category.
                    </p>
                  )}
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};








