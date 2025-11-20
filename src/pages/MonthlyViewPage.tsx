import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { BalanceCard } from '../components/BalanceCard';
import { MonthSelector } from '../components/MonthSelector';
import { MonthlyCalendar } from '../components/MonthlyCalendar';
import { TransactionList } from '../components/TransactionList';
import { useAppState } from '../hooks';
import { formatDisplayDate } from '../utils';

export const MonthlyViewPage = () => {
  const {
    state: { selectedMonth, monthlyBalance, categoryBalances },
    actions
  } = useAppState();
  const navigate = useNavigate();

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const monthlyTransactions = monthlyBalance?.transactions ?? [];

  useEffect(() => {
    setSelectedDate(null);
  }, [selectedMonth]);

  const displayedTransactions = useMemo(() => {
    const transactions = monthlyBalance?.transactions ?? [];
    if (!selectedDate) {
      return transactions;
    }
    return transactions.filter((transaction) => transaction.date === selectedDate);
  }, [monthlyBalance, selectedDate]);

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

      <BalanceCard
        monthlyBalance={monthlyBalance}
        categoryBalances={categoryBalances}
        variant="compact"
      />

      <section className="space-y-3 rounded-3xl border border-white/20 bg-slate-900/60 p-4">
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
