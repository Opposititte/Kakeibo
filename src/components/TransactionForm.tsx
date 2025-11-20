import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Switch } from '@headlessui/react';
import { useNavigate } from 'react-router-dom';

import type { AllocationPercentages, Category, Transaction, TransactionType } from '../types';
import { useAppState } from '../hooks';
import { STORAGE_KEYS, loadProfileJson, persistProfileJson, clearProfileKey } from '../shared';
import { formatAmountInput, parseNumericInput } from '../utils';
import { AllocationInputs } from './AllocationInputs';
import { ManageCategoriesPanel } from './ManageCategoriesPanel';

interface TransactionFormProps {
  mode: 'create' | 'edit';
  transaction?: Transaction;
  onSuccess?: () => void;
}

const transactionTypes: { value: TransactionType; label: string }[] = [
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expense' }
];

type TransactionDraft = {
  amount: string;
  description: string;
  categoryId: string;
  date: string;
  type: TransactionType;
  enableAllocations: boolean;
  allocations: AllocationPercentages;
};

export const TransactionForm = ({ mode, transaction, onSuccess }: TransactionFormProps) => {
  const {
    state: { categories, settings },
    actions
  } = useAppState();
  const navigate = useNavigate();

  const draft = useMemo<TransactionDraft | null>(() => {
    if (mode !== 'create') return null;
    return loadProfileJson<TransactionDraft | null>(STORAGE_KEYS.transactionDraft, null);
  }, [mode]);

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const findFirstCategoryId = (categoryType: TransactionType) => {
    const match = categories.find((category) => category.type === categoryType);
    return match?.id ?? '';
  };

  const initialType: TransactionType = transaction?.type ?? draft?.type ?? 'income';
  const initialCategoryId =
    transaction?.category ?? draft?.categoryId ?? findFirstCategoryId(initialType);

  const [type, setType] = useState<TransactionType>(initialType);
  const [amount, setAmount] = useState(
    transaction
      ? formatAmountInput(Math.abs(transaction.amount).toString())
      : draft?.amount ?? ''
  );
  const [description, setDescription] = useState(
    transaction?.description ?? draft?.description ?? ''
  );
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [date, setDate] = useState(transaction?.date ?? draft?.date ?? today);
  const [enableAllocations, setEnableAllocationsState] = useState(
    mode === 'create'
      ? draft?.enableAllocations ?? settings.autoEnableAllocations
      : false
  );
  const [allocations, setAllocationsState] = useState<AllocationPercentages>(
    draft?.allocations ?? settings.defaultAllocationPercentages
  );
  const [error, setError] = useState<string | null>(null);
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const handleCategoryCreated = useCallback((category: Category) => {
    setType(category.type);
    setCategoryId(category.id);
    setShowCategoryManager(false);
  }, []);

  useEffect(() => {
    if (transaction) {
      setType(transaction.type);
      setCategoryId(transaction.category);
      setDate(transaction.date);
      setAmount(formatAmountInput(Math.abs(transaction.amount).toString()));
      setDescription(transaction.description ?? '');
    }
  }, [transaction]);

  useEffect(() => {
    if (mode !== 'create') return;
    setAllocationsState({ ...settings.defaultAllocationPercentages });
  }, [settings.defaultAllocationPercentages, mode]);

  useEffect(() => {
    if (mode !== 'create') return;
    setEnableAllocationsState(settings.autoEnableAllocations);
  }, [settings.autoEnableAllocations, mode]);

  useEffect(() => {
    if (mode === 'create' && Object.keys(allocations).length === 0 && enableAllocations) {
      setEnableAllocationsState(false);
    }
  }, [allocations, enableAllocations, mode]);

  useEffect(() => {
    if (type !== 'income' && enableAllocations) {
      setEnableAllocationsState(false);
    }
  }, [type, enableAllocations]);

  const currentCategories = useMemo(
    () => categories.filter((category) => category.type === type),
    [categories, type]
  );
  const manageableCategoryType = type === 'income' || type === 'expense' ? type : undefined;

  useEffect(() => {
    if (!currentCategories.length) {
      setCategoryId('');
      return;
    }
    if (!currentCategories.some((category) => category.id === categoryId)) {
      setCategoryId(currentCategories[0].id);
    }
  }, [currentCategories, categoryId]);

  useEffect(() => {
    if (mode !== 'create') return;
    const draftPayload: TransactionDraft = {
      amount,
      description,
      categoryId,
      date,
      type,
      enableAllocations,
      allocations
    };
    const hasContent =
      draftPayload.amount.length > 0 ||
      draftPayload.description.length > 0 ||
      draftPayload.categoryId.length > 0 ||
      draftPayload.date !== today ||
      draftPayload.type !== 'income' ||
      draftPayload.enableAllocations !== settings.autoEnableAllocations ||
      Object.values(draftPayload.allocations).some((value) => value !== 0);

    if (!hasContent) {
      clearProfileKey(STORAGE_KEYS.transactionDraft);
      return;
    }

    persistProfileJson(STORAGE_KEYS.transactionDraft, draftPayload);
  }, [
    mode,
    amount,
    description,
    categoryId,
    date,
    type,
    enableAllocations,
    allocations,
    settings.autoEnableAllocations,
    today
  ]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const parsedAmount = parseNumericInput(amount);
    if (parsedAmount === null) {
      setError('Please enter a valid amount');
      return;
    }

    if (!categoryId) {
      setError('Please select a category');
      return;
    }

    const normalizedAmount = type === 'expense' ? -Math.abs(parsedAmount) : Math.abs(parsedAmount);

    try {
      if (mode === 'create') {
        actions.recordTransaction(
          {
            amount: normalizedAmount,
            description: description.trim(),
            category: categoryId,
            date,
            type
          },
          {
            allocations: {
              enable: type === 'income' && enableAllocations,
              percentages: allocations
            }
          }
        );
        clearProfileKey(STORAGE_KEYS.transactionDraft);
      } else if (transaction) {
        actions.editTransaction(transaction.id, {
          amount: normalizedAmount,
          description: description.trim(),
          category: categoryId,
          date,
          type
        });
      }

      if (onSuccess) onSuccess();
      if (mode === 'create') {
        setAmount('');
        setDescription('');
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Failed to save transaction');
    }
  };

  const handleEnableAllocationsChange = (value: boolean) => {
    setEnableAllocationsState(value);
  };

  const handleAllocationsChange = (next: AllocationPercentages) => {
    setAllocationsState(next);
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
          Amount
          <input
            value={amount}
            onChange={(event) => setAmount(formatAmountInput(event.target.value))}
            inputMode="decimal"
            placeholder="0"
            className="mt-2 w-full rounded-3xl border-0 bg-slate-900 px-6 py-4 text-right text-3xl font-bold text-slate-100 shadow focus:outline-none focus:ring-2 focus:ring-brand-primary/50"
          />
        </label>
      </div>

      <div className="flex items-center gap-2 rounded-3xl border border-white/20 bg-slate-900/60 p-2">
        {transactionTypes.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setType(option.value)}
            className={`flex-1 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
              type === option.value
                ? 'bg-brand-primary text-white shadow'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <label className="block text-sm text-slate-300">
        Description (optional)
        <input
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Add a note"
          className="mt-2 w-full rounded-2xl border border-white/20 bg-slate-900 px-4 py-3 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
        />
      </label>

      <label className="block text-sm text-slate-300">
        Category
        <div className="mt-2 flex gap-2">
          <select
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            disabled={!currentCategories.length}
            className="w-full rounded-2xl border border-white/20 bg-slate-900 px-4 py-3 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30 disabled:cursor-not-allowed disabled:text-slate-500"
          >
            {currentCategories.length === 0 ? (
              <option value="">No categories available</option>
            ) : (
              currentCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))
            )}
          </select>
          <button
            type="button"
            onClick={() => setShowCategoryManager(true)}
            className="rounded-2xl bg-slate-800 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-200 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50"
          >
            Manage
          </button>
        </div>
        {currentCategories.length === 0 && (
          <p className="mt-2 text-xs text-rose-300">
            No {type} categories available. Use 驕ｯ・ｶ陝抵ｽｴanage驕ｯ・ｶ郢晢ｽｻto create one.
          </p>
        )}
      </label>

      <label className="block text-sm text-slate-300">
        Date
        <div className="mt-2 inline-flex">
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="w-36 max-w-full rounded-2xl border border-white/20 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30 sm:w-44"
          />
        </div>
      </label>

      {mode === 'create' && type === 'income' && (
        <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-4">
          <div className="mb-3 flex items-center justify-between text-sm text-slate-300">
            <div className="flex items-center gap-2">
              <span>Enable allocation</span>
              <button
                type="button"
                onClick={() => navigate('/settings')}
                className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-200 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50"
              >
                Settings
              </button>
            </div>
            <Switch
              checked={enableAllocations}
              onChange={handleEnableAllocationsChange}
              className={`relative inline-flex h-6 w-12 items-center rounded-full transition ${
                enableAllocations ? 'bg-brand-primary' : 'bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${
                  enableAllocations ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </Switch>
          </div>
          {Object.keys(allocations).length === 0 ? (
            <p className="rounded-2xl bg-slate-900/70 px-4 py-3 text-xs text-slate-400">
              No allocation categories configured. Update defaults in Settings before enabling
              automatic allocations.
            </p>
          ) : (
            <AllocationInputs
              value={allocations}
              onChange={handleAllocationsChange}
              disabled={!enableAllocations}
            />
          )}
        </div>
      )}

      {error && (
        <p className="rounded-2xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>
      )}

        <button
          type="submit"
          className="flex w-full items-center justify-center rounded-3xl bg-brand-secondary px-6 py-4 text-sm font-semibold uppercase tracking-wider text-white shadow transition hover:bg-brand-secondary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary/60"
        >
          {mode === 'create' ? 'Save Transaction' : 'Update Transaction'}
        </button>
      </form>

      {showCategoryManager && (
        <ManageCategoriesPanel
          onClose={() => setShowCategoryManager(false)}
          initialType={manageableCategoryType}
          onCategoryCreated={handleCategoryCreated}
        />
      )}
    </>
  );
};



