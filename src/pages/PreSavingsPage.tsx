import { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import { PreSavingsPanel } from '../components';
import { useAppState } from '../hooks';
import type { PreSavingsEntry } from '../types';

export const PreSavingsPage = () => {
  const {
    state: { settings, preSavingsFolders, preSavingsEntries, categories },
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
  const entriesByFolder = useMemo(() => {
    return preSavingsEntries.reduce<Record<string, PreSavingsEntry[]>>((acc, entry) => {
      if (!acc[entry.folderId]) {
        acc[entry.folderId] = [];
      }
      acc[entry.folderId].push(entry);
      return acc;
    }, {});
  }, [preSavingsEntries]);

  const preSavingsTotal = useMemo(
    () => folderSummaries.reduce((acc, folder) => acc + folder.total, 0),
    [folderSummaries]
  );

  const expenseCategories = useMemo(
    () => categories.filter((cat) => cat.type === 'expense' && cat.id !== 'expense_pre_savings'),
    [categories]
  );

  const handleReserve = useCallback(
    async ({ folderId, amount, note }: { folderId: string; amount: number; note?: string }) => {
      actions.recordPreSaving({ folderId, amount, note });
    },
    [actions]
  );

  const handleCreateFolder = useCallback(
    async (name: string) => actions.createPreSavingsFolder(name),
    [actions]
  );

  const handleDeleteFolder = useCallback(
    async (folderId: string) => actions.deletePreSavingsFolder(folderId),
    [actions]
  );

  const handleEditEntry = useCallback(
    (entry: PreSavingsEntry) => {
      if (entry.transactionId) {
        navigate(`/transactions/${entry.transactionId}/edit`);
      }
    },
    [navigate]
  );

  const handleDeleteEntry = useCallback(
    (entry: PreSavingsEntry) => {
      if (entry.transactionId) {
        actions.removeTransaction(entry.transactionId);
      } else {
        actions.removePreSavingsEntry(entry.id);
      }
    },
    [actions]
  );

  const handleUseEntry = useCallback(
    (entry: PreSavingsEntry, categoryId: string) => {
      actions.usePreSavings({ entryId: entry.id, categoryId });
    },
    [actions]
  );

  return (
    <div className="space-y-5 pb-24">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-slate-200">Pre-savings</h1>
          <p className="text-sm text-slate-400">Organize future expenses into folders.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-full border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 hover:border-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60"
        >
          Back
        </button>
      </header>

      <PreSavingsPanel
        totalAmount={preSavingsTotal}
        currency={settings.currency}
        locale={settings.locale}
        folders={folderSummaries}
        entriesByFolder={entriesByFolder}
        expenseCategories={expenseCategories}
        onReserve={handleReserve}
        onCreateFolder={handleCreateFolder}
        onDeleteFolder={handleDeleteFolder}
        onEditEntry={handleEditEntry}
        onDeleteEntry={handleDeleteEntry}
        onUseEntry={handleUseEntry}
      />
    </div>
  );
};
