import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import { TransactionList } from '../components/TransactionList';
import { MonthSelector } from '../components/MonthSelector';
import { useAppState } from '../hooks';

export const TransactionsPage = () => {
  const {
    state: { selectedMonth, monthlyBalance },
    actions
  } = useAppState();
  const navigate = useNavigate();

  const transactions = useMemo(
    () => monthlyBalance?.transactions ?? [],
    [monthlyBalance?.transactions]
  );

  return (
    <div className="space-y-6 pb-24">
      <MonthSelector value={selectedMonth} onChange={actions.selectMonth} />

      <button
        type="button"
        onClick={() => navigate('/transactions/new')}
        className="w-full rounded-3xl bg-brand-primary px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white shadow transition hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
      >
        Add transaction
      </button>

      <TransactionList
        transactions={transactions}
        onDelete={actions.removeTransaction}
        onEdit={(transaction) => navigate(`/transactions/${transaction.id}/edit`)}
      />
    </div>
  );
};
