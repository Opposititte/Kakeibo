import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { BalanceCard } from '../components/BalanceCard';
import { MonthSelector } from '../components/MonthSelector';
import { MonthlyCalendar } from '../components/MonthlyCalendar';
import { TransactionList } from '../components/TransactionList';
import { useAppState } from '../hooks';
import { formatCurrency, formatDisplayDate } from '../utils';
import { calculateCategoryDistribution } from '../utils/distribution';

export const MonthlyViewPage = () => {
  const {
    state: { selectedMonth, monthlyBalance, settings, categories },
    actions
  } = useAppState();
  const navigate = useNavigate();

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const monthlyTransactions = monthlyBalance?.transactions ?? [];

  useEffect(() => {
    setSelectedDate(null);
  }, [selectedMonth]);

    const { displayedTransactions, dailyTotals } = useMemo(() => {
      const transactions = monthlyBalance?.transactions ?? [];
      if (!selectedDate) {
        return {
          displayedTransactions: transactions,
          dailyTotals: null as null | { income: number; expenses: number; net: number }
        };
      }

      const filtered = transactions.filter((transaction) => transaction.date === selectedDate);
      const income = filtered
        .filter((transaction) => transaction.amount > 0)
        .reduce((acc, transaction) => acc + transaction.amount, 0);
      const expenses = filtered
        .filter((transaction) => transaction.amount < 0)
        .reduce((acc, transaction) => acc + Math.abs(transaction.amount), 0);

      return {
        displayedTransactions: filtered,
        dailyTotals: {
          income,
          expenses,
          net: income - expenses
        }
      };
    }, [monthlyBalance, selectedDate]);

    const categoryLookup = useMemo(
      () =>
        categories.reduce<Record<string, string>>((acc, category) => {
          acc[category.id] = category.name;
          return acc;
        }, {}),
      [categories]
    );

    const categoryNameFor = (categoryId: string) =>
      categoryLookup[categoryId] ??
      categoryId
        .split(/[_-]/)
        .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
        .join(' ');

    const monthLabel = useMemo(() => {
      const [yearStr, monthStr] = selectedMonth.split('-');
      const year = Number.parseInt(yearStr, 10);
      const month = Number.parseInt(monthStr, 10);
      if (!Number.isFinite(year) || !Number.isFinite(month)) {
        return selectedMonth;
      }
      try {
        return new Intl.DateTimeFormat(settings.locale, {
          month: 'long',
          year: 'numeric'
        }).format(new Date(Date.UTC(year, month - 1, 1)));
      } catch {
        return selectedMonth;
      }
    }, [selectedMonth, settings.locale]);

    const monthlyCategoryDistributions = useMemo(() => {
      const transactions = monthlyBalance?.transactions ?? [];
      return {
        expense: calculateCategoryDistribution(transactions, 'expense', { limit: Infinity }),
        income: calculateCategoryDistribution(transactions, 'income', { limit: Infinity })
      };
    }, [monthlyBalance]);

    const expenseCategories = monthlyCategoryDistributions.expense.entries;
    const incomeCategories = monthlyCategoryDistributions.income.entries;
    const totalExpenses = monthlyCategoryDistributions.expense.total;
    const totalIncome = monthlyCategoryDistributions.income.total;
    const hasCategoryBreakdown = expenseCategories.length > 0 || incomeCategories.length > 0;

  const emptyMessage = selectedDate
    ? `No transactions recorded on ${formatDisplayDate(selectedDate)}.`
    : undefined;

  const handleAddTransaction = () => {
    navigate('/transactions/new');
  };

  return (
    <div className="space-y-5 pb-24">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-200">Monthly focus</h1>
        </div>
        <button
          type="button"
          onClick={handleAddTransaction}
          className="rounded-full bg-brand-primary px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow transition hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
        >
          Add transaction
        </button>
      </header>

      <MonthSelector value={selectedMonth} onChange={actions.selectMonth} />

      <MonthlyCalendar
        monthKey={selectedMonth}
        transactions={monthlyTransactions}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
      />

      <BalanceCard monthlyBalance={monthlyBalance} variant="compact" />

      <section className="rounded-3xl bg-slate-900/60 p-4 text-sm text-slate-200 shadow">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-200">Daily summary</h3>
            <p className="text-xs text-slate-400">
              {selectedDate
                ? `Activity for ${formatDisplayDate(selectedDate)}`
                : 'Select a date on the calendar to inspect totals.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="rounded-full border border-slate-600 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-300 transition hover:border-slate-400 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50"
              >
                Clear date
              </button>
            )}
            <button
              type="button"
              onClick={handleAddTransaction}
              className="rounded-full bg-slate-800 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-100 transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50"
            >
              New entry
            </button>
          </div>
        </div>
        {selectedDate ? (
          dailyTotals ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-slate-900/70 px-4 py-3">
                <p className="text-xs uppercase text-slate-400">Income</p>
                <p className="text-lg font-semibold text-emerald-300">
                  {formatCurrency(dailyTotals.income, settings.locale, settings.currency)}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-900/70 px-4 py-3">
                <p className="text-xs uppercase text-slate-400">Expenses</p>
                <p className="text-lg font-semibold text-rose-300">
                  {formatCurrency(dailyTotals.expenses, settings.locale, settings.currency)}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-900/70 px-4 py-3">
                <p className="text-xs uppercase text-slate-400">Net</p>
                <p
                  className={`text-lg font-semibold ${
                    dailyTotals.net >= 0 ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {formatCurrency(dailyTotals.net, settings.locale, settings.currency)}
                </p>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-400">
              No transactions recorded on {formatDisplayDate(selectedDate)}.
            </p>
          )
        ) : (
          <p className="mt-4 text-xs text-slate-400">
            Tap on a day above to filter the transaction list and view the daily rollup.
          </p>
        )}
      </section>

        <section className="rounded-3xl bg-slate-900/60 p-4 text-sm text-slate-200 shadow">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-200">Category breakdown</h3>
              <p className="text-xs text-slate-400">Income and expenses for {monthLabel}.</p>
            </div>
            <div className="text-right text-xs text-slate-400">
              <p>
                Income{' '}
                <span className="font-semibold text-emerald-300">
                  {formatCurrency(totalIncome, settings.locale, settings.currency)}
                </span>
              </p>
              <p>
                Expenses{' '}
                <span className="font-semibold text-rose-300">
                  {formatCurrency(totalExpenses, settings.locale, settings.currency)}
                </span>
              </p>
            </div>
          </div>
          {hasCategoryBreakdown ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-900/70 p-4">
                <header className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-400">
                  <span>Expenses</span>
                  <span>{expenseCategories.length} categories</span>
                </header>
                <ul className="mt-3 space-y-2 text-sm">
                  {expenseCategories.map((entry) => (
                    <li
                      key={`expense-${entry.category}`}
                      className="flex items-center justify-between rounded-xl bg-slate-900/80 px-3 py-2"
                    >
                      <span className="text-slate-300">{categoryNameFor(entry.category)}</span>
                      <span className="font-semibold text-rose-300">
                        {formatCurrency(entry.total, settings.locale, settings.currency)}
                      </span>
                    </li>
                  ))}
                </ul>
                {!expenseCategories.length && (
                  <p className="mt-3 text-xs text-slate-500">No expenses recorded this month.</p>
                )}
              </div>
              <div className="rounded-2xl bg-slate-900/70 p-4">
                <header className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-400">
                  <span>Income</span>
                  <span>{incomeCategories.length} categories</span>
                </header>
                <ul className="mt-3 space-y-2 text-sm">
                  {incomeCategories.map((entry) => (
                    <li
                      key={`income-${entry.category}`}
                      className="flex items-center justify-between rounded-xl bg-slate-900/80 px-3 py-2"
                    >
                      <span className="text-slate-300">{categoryNameFor(entry.category)}</span>
                      <span className="font-semibold text-emerald-300">
                        {formatCurrency(entry.total, settings.locale, settings.currency)}
                      </span>
                    </li>
                  ))}
                </ul>
                {!incomeCategories.length && (
                  <p className="mt-3 text-xs text-slate-500">No income recorded this month.</p>
                )}
              </div>
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-400">
              No income or expense data recorded for this month yet.
            </p>
          )}
        </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-200">
            {selectedDate
              ? `Transactions on ${formatDisplayDate(selectedDate)}`
              : 'All transactions this month'}
          </h3>
          <button
            type="button"
            onClick={handleAddTransaction}
            className="text-xs font-semibold uppercase tracking-wider text-brand-primary"
          >
            Add new
          </button>
        </div>
        <TransactionList
          transactions={displayedTransactions}
          emptyMessage={emptyMessage}
          onEdit={(transaction) => navigate(`/transactions/${transaction.id}/edit`)}
          onDelete={actions.removeTransaction}
        />
      </section>
    </div>
  );
};
