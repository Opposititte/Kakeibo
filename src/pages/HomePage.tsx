import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { BalanceCard, MonthSelector, TransactionList } from '../components';
import { useAppState } from '../hooks';
import { formatCurrency } from '../utils';

export const HomePage = () => {
  const {
    state: {
      selectedMonth,
      monthlyBalance,
      categoryBalances,
      settings,
      preSavingsFolders,
      preSavingsEntries
    },
    actions
  } = useAppState();
  const navigate = useNavigate();
  const folderSummaries = useMemo(
    () =>
      preSavingsFolders.map((folder) => ({
        id: folder.id,
        name: folder.name,
        total: preSavingsEntries
          .filter((entry) => entry.folderId === folder.id)
          .reduce((acc, entry) => acc + entry.amount, 0)
      })),
    [preSavingsEntries, preSavingsFolders]
  );
  const preSavingsTotal = useMemo(
    () => folderSummaries.reduce((acc, folder) => acc + folder.total, 0),
    [folderSummaries]
  );

  return (
    <div className="space-y-6 pb-24">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-slate-200">Dashboard</h1>
        </div>
        <Link
          to="/settings"
          className="rounded-full bg-slate-800 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50"
        >
          Settings
        </Link>
      </header>

      <MonthSelector value={selectedMonth} onChange={actions.selectMonth} />
      <BalanceCard monthlyBalance={monthlyBalance} categoryBalances={categoryBalances} />

      <section className="rounded-3xl border border-white/20 bg-slate-900/60 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Pre-savings
            </p>
            <p className="mt-1 text-3xl font-semibold text-slate-100">
              {formatCurrency(preSavingsTotal, settings.locale, settings.currency)}
            </p>
          </div>
          <Link
            to="/presavings"
            className="rounded-full bg-brand-primary px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow transition hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
          >
            Open
          </Link>
        </div>
      </section>

      <section
        aria-labelledby="recent-transactions"
        className="rounded-3xl border border-white/20 bg-slate-900/60 p-4"
      >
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

      <Link
        to="/transactions/new"
        className="block rounded-3xl bg-brand-primary px-6 py-4 text-center text-sm font-semibold uppercase tracking-wider text-white shadow transition hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
      >
        Add transaction
      </Link>
    </div>
  );
};
