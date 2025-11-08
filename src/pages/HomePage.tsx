import { Link, useNavigate } from 'react-router-dom';

import { BalanceCard } from '../components/BalanceCard';
import { CategoryBalances } from '../components/CategoryBalances';
import { MonthSelector } from '../components/MonthSelector';
import { TransactionList } from '../components/TransactionList';
import { useAppState } from '../hooks';

export const HomePage = () => {
  const {
    state: { selectedMonth, monthlyBalance, categoryBalances },
    actions
  } = useAppState();
  const navigate = useNavigate();

  return (
    <div className="space-y-6 pb-24">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-slate-200">Dashboard</h1>
          <p className="text-sm text-slate-400">Monitor cash flow, allocations, and balances.</p>
        </div>
        <Link
          to="/settings"
          className="rounded-full bg-slate-800 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50"
        >
          Settings
        </Link>
      </header>

      <MonthSelector value={selectedMonth} onChange={actions.selectMonth} />
      <BalanceCard monthlyBalance={monthlyBalance} />

      <section className="grid gap-3 sm:grid-cols-2">
        <Link
          to="/reports"
          className="rounded-3xl bg-slate-900/60 p-4 text-sm font-semibold text-slate-200 transition hover:bg-slate-900/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50"
        >
          View monthly & yearly reports →
        </Link>
        <Link
          to="/accounts"
          className="rounded-3xl bg-slate-900/60 p-4 text-sm font-semibold text-slate-200 transition hover:bg-slate-900/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50"
        >
          Manage bank & cash accounts →
        </Link>
      </section>

      <section aria-labelledby="recent-transactions">
        <div className="flex items-center justify-between">
          <h2 id="recent-transactions" className="text-base font-semibold text-slate-200">
            Recent transactions
          </h2>
          <Link
            to="/transactions"
            className="text-xs font-semibold uppercase tracking-wider text-brand-primary"
          >
            View all
          </Link>
        </div>
        <div className="mt-3">
          <TransactionList
            transactions={monthlyBalance?.transactions.slice(0, 5) ?? []}
            showRunningTotal={false}
            onEdit={(transaction) => navigate(`/transactions/${transaction.id}/edit`)}
            onDelete={actions.removeTransaction}
          />
        </div>
      </section>

      <CategoryBalances balances={categoryBalances} />

      <Link
        to="/transactions/new"
        className="block rounded-3xl bg-brand-primary px-6 py-4 text-center text-sm font-semibold uppercase tracking-wider text-white shadow transition hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
      >
        Add transaction
      </Link>
    </div>
  );
};
