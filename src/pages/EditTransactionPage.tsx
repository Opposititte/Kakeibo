import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { TransactionForm } from '../components/TransactionForm';
import { useAppState } from '../hooks';
import type { Transaction } from '../types';
import { getTransactionById } from '../services';

export const EditTransactionPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [notFound, setNotFound] = useState(false);

  const {
    state: { selectedMonth }
  } = useAppState();

  useEffect(() => {
    if (!id) return;
    const record = getTransactionById(id);
    if (!record) {
      setNotFound(true);
      return;
    }
    setTransaction(record);
  }, [id, selectedMonth]);

  if (notFound) {
    return (
      <div className="rounded-3xl bg-slate-900/60 p-6 text-center text-sm text-slate-300">
        Transaction not found.
      </div>
    );
  }

  if (!transaction) {
    return (
      <div className="rounded-3xl bg-slate-900/60 p-6 text-center text-sm text-slate-300">
        Loading transaction…
      </div>
    );
  }

  return (
    <div className="pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-200">Edit transaction</h1>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-full border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 hover:border-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
        >
          Back
        </button>
      </div>
      <div className="mt-4">
        <TransactionForm
          mode="edit"
          transaction={transaction}
          onSuccess={() => navigate(-1)}
        />
      </div>
    </div>
  );
};
