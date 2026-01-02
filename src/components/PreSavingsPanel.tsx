import { FormEvent, useEffect, useMemo, useState } from 'react';

import { formatAmountInput, formatCurrency, parseNumericInput } from '../utils';
import type { Category, PreSavingsEntry, PreSavingsFolder } from '../types';

type FolderSummary = {
  id: string;
  name: string;
  total: number;
};

type PreSavingsPanelProps = {
  totalAmount: number;
  currency: string;
  locale: string;
  folders: FolderSummary[];
  entriesByFolder: Record<string, PreSavingsEntry[]>;
  expenseCategories: Category[];
  onReserve: (input: { folderId: string; amount: number; note?: string }) => Promise<void> | void;
  onCreateFolder: (name: string) => Promise<PreSavingsFolder> | PreSavingsFolder;
  onDeleteFolder: (folderId: string) => Promise<void> | void;
  onEditEntry?: (entry: PreSavingsEntry) => void;
  onDeleteEntry?: (entry: PreSavingsEntry) => void;
  onUseEntry?: (entry: PreSavingsEntry, categoryId: string) => void;
};

export const PreSavingsPanel = ({
  totalAmount,
  currency,
  locale,
  folders,
  entriesByFolder,
  expenseCategories,
  onReserve,
  onCreateFolder,
  onDeleteFolder,
  onEditEntry,
  onDeleteEntry,
  onUseEntry
}: PreSavingsPanelProps) => {
  const [amountInput, setAmountInput] = useState('');
  const [note, setNote] = useState('');
  const [selectedFolderId, setSelectedFolderId] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showFolderForm, setShowFolderForm] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [folderError, setFolderError] = useState<string | null>(null);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [useEntryId, setUseEntryId] = useState<string | null>(null);

  useEffect(() => {
    if (!folders.length) {
      setSelectedFolderId('');
      return;
    }
    if (!folders.some((folder) => folder.id === selectedFolderId)) {
      setSelectedFolderId(folders[0].id);
    }
  }, [folders, selectedFolderId]);

  const selectedFolderEntries = entriesByFolder[selectedFolderId] ?? [];

  const handleReserve = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!selectedFolderId) {
      setFormError('Select a folder first');
      return;
    }

    const parsedAmount = parseNumericInput(amountInput);
    if (parsedAmount === null || parsedAmount <= 0) {
      setFormError('Enter an amount greater than zero');
      return;
    }

    try {
      setSubmitting(true);
      await onReserve({
        folderId: selectedFolderId,
        amount: parsedAmount,
        note: note.trim() ? note.trim() : undefined
      });
      setAmountInput('');
      setNote('');
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Failed to reserve');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateFolder = async () => {
    const trimmed = newFolderName.trim();
    if (!trimmed) {
      setFolderError('Name is required');
      return;
    }
    setFolderError(null);
    try {
      setCreatingFolder(true);
      const result = await onCreateFolder(trimmed);
      if (result?.id) {
        setSelectedFolderId(result.id);
      }
      setNewFolderName('');
      setShowFolderForm(false);
    } catch (error) {
      setFolderError(error instanceof Error ? error.message : 'Failed to add folder');
    } finally {
      setCreatingFolder(false);
    }
  };

  const handleDeleteFolder = async () => {
    if (!selectedFolderId) {
      setFormError('Select a folder first');
      return;
    }
    if (
      window.confirm(
        selectedFolderEntries.length
          ? 'This folder has entries. Delete it? Entries will remain as raw transactions.'
          : 'Delete this folder?'
      )
    ) {
      try {
        await onDeleteFolder(selectedFolderId);
        setSelectedFolderId('');
      } catch (error) {
        setFormError(error instanceof Error ? error.message : 'Failed to delete folder');
      }
    }
  };

  return (
    <div className="rounded-3xl border border-white/20 bg-slate-900/60 p-4">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Pre-savings
        </p>
        <p className="text-3xl font-semibold text-slate-100">
          {formatCurrency(totalAmount, locale, currency)}
        </p>
      </div>

      <div className="mt-3 text-xs uppercase tracking-wider text-slate-400">
        Active folder:{' '}
        <span className="text-slate-200">
          {folders.find((folder) => folder.id === selectedFolderId)?.name ?? 'None selected'}
        </span>
      </div>

      <form onSubmit={handleReserve} className="mt-4 space-y-3">
        <label className="block text-sm text-slate-300">
          Amount
          <input
            value={amountInput}
            onChange={(event) => setAmountInput(formatAmountInput(event.target.value))}
            inputMode="decimal"
            placeholder="0"
            className="mt-2 w-full rounded-2xl border border-white/20 bg-slate-900 px-4 py-3 text-right text-2xl font-semibold text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
          />
        </label>

        <label className="block text-sm text-slate-300">
          Label (optional)
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="e.g. Emergency fund"
            className="mt-2 w-full rounded-2xl border border-white/20 bg-slate-900 px-4 py-3 text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
          />
        </label>

        {formError && (
          <p className="rounded-2xl bg-rose-500/10 px-4 py-2 text-sm text-rose-300">{formError}</p>
        )}

        <button
          type="submit"
          disabled={submitting || !folders.length}
          className="w-full rounded-3xl bg-brand-primary px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white transition hover:bg-brand-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? 'Saving...' : 'Reserve now'}
        </button>
      </form>

      <div className="mt-6 space-y-3 rounded-3xl border border-white/20 bg-slate-900/50 p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-200">Folders</h3>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowFolderForm((value) => !value)}
              className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-200 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50"
            >
              {showFolderForm ? 'Close' : 'New folder'}
            </button>
            <button
              type="button"
              onClick={handleDeleteFolder}
              disabled={!selectedFolderId}
              className="rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Delete folder
            </button>
          </div>
        </div>

        {showFolderForm && (
          <div className="rounded-2xl border border-dashed border-white/20 p-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Folder name
              <input
                value={newFolderName}
                onChange={(event) => setNewFolderName(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/20 bg-slate-900 px-4 py-2 text-sm text-slate-100 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
              />
            </label>
            {folderError && <p className="mt-2 text-xs text-rose-300">{folderError}</p>}
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleCreateFolder}
                disabled={creatingFolder}
                className="flex-1 rounded-2xl bg-brand-primary px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand-primary/90 disabled:opacity-60"
              >
                {creatingFolder ? 'Saving...' : 'Save folder'}
              </button>
              <button
                type="button"
                className="flex-1 rounded-2xl border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 hover:border-slate-400"
                onClick={() => {
                  setShowFolderForm(false);
                  setNewFolderName('');
                  setFolderError(null);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-2 sm:grid-cols-2">
          {folders.map((folder) => (
            <div
              key={folder.id}
              className={`cursor-pointer rounded-2xl border px-4 py-3 ${selectedFolderId === folder.id
                  ? 'border-brand-primary bg-brand-primary/10'
                  : 'border-white/20 bg-slate-900/70 hover:border-slate-400'
                }`}
              onClick={() => setSelectedFolderId(folder.id)}
            >
              <p className="text-sm font-semibold text-slate-200">{folder.name}</p>
              <p className="text-base font-semibold text-slate-100">
                {formatCurrency(folder.total, locale, currency)}
              </p>
            </div>
          ))}
          {!folders.length && (
            <p className="rounded-2xl border border-dashed border-white/20 px-4 py-3 text-xs text-slate-400">
              Create a folder to start reserving.
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 space-y-3 rounded-3xl border border-white/20 bg-slate-900/40 p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-200">Folder details</h3>
          <p className="text-xs text-slate-400">
            {selectedFolderEntries.length} item{selectedFolderEntries.length === 1 ? '' : 's'}
          </p>
        </div>
        {selectedFolderEntries.length === 0 ? (
          <p className="text-xs text-slate-500">No entries yet.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {selectedFolderEntries.map((entry) => (
              <li
                key={entry.id}
                className="rounded-2xl bg-slate-900/60 px-3 py-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-100">
                      {entry.note ?? 'Untitled entry'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(entry.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-sm font-semibold text-slate-100">
                      {formatCurrency(entry.amount, locale, currency)}
                    </p>
                  </div>
                  <div className="flex flex-col gap-1 text-xs">
                    {useEntryId === entry.id ? (
                      <select
                        autoFocus
                        className="rounded-lg border border-emerald-500 bg-slate-800 px-2 py-1 text-xs text-slate-100 focus:outline-none"
                        onChange={(e) => {
                          if (e.target.value) {
                            onUseEntry?.(entry, e.target.value);
                            setUseEntryId(null);
                          }
                        }}
                        onBlur={() => setUseEntryId(null)}
                      >
                        <option value="">Select category</option>
                        {expenseCategories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setUseEntryId(entry.id)}
                        className="rounded-full border border-emerald-500 px-2 py-1 uppercase tracking-wider text-emerald-300 hover:bg-emerald-500/10"
                      >
                        Use
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onEditEntry?.(entry)}
                      className="rounded-full border border-white/20 px-2 py-1 uppercase tracking-wider text-slate-200 hover:border-white/40 disabled:opacity-40"
                      disabled={!entry.transactionId}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('Remove this entry?')) {
                          onDeleteEntry?.(entry);
                        }
                      }}
                      className="rounded-full border border-rose-500 px-2 py-1 uppercase tracking-wider text-rose-300 hover:bg-rose-500/10"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
