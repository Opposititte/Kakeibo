import { STORAGE_KEYS, loadProfileJson, persistProfileJson } from '../shared';
import { createId } from '../utils';
import type { PreSavingsEntry, PreSavingsFolder, PreSavingsState } from '../types';

const DEFAULT_FOLDER_NAME = 'General reserve';
const DEFAULT_STATE: PreSavingsState = {
  folders: [],
  entries: []
};

const createFolderRecord = (name: string): PreSavingsFolder => {
  const timestamp = new Date().toISOString();
  return {
    id: createId('presave_folder'),
    name,
    createdAt: timestamp,
    updatedAt: timestamp
  };
};

export const createPreSavingsFolderRecord = (name: string): PreSavingsFolder =>
  createFolderRecord(name);

export const createPreSavingsEntryRecord = (
  folderId: string,
  amount: number,
  transactionId: string,
  note?: string
): PreSavingsEntry => ({
  id: createId('presave_entry'),
  folderId,
  transactionId,
  amount,
  note,
  createdAt: new Date().toISOString()
});

export const createManualPreSavingsEntry = (
  folderId: string,
  amount: number,
  note?: string
): PreSavingsEntry => ({
  id: createId('presave_entry'),
  folderId,
  amount,
  note,
  createdAt: new Date().toISOString()
});

export const loadPreSavingsState = (): PreSavingsState => {
  const stored = loadProfileJson<PreSavingsState>(STORAGE_KEYS.preSavingsLedger, DEFAULT_STATE);
  const folders = stored.folders ?? [];
  const entries = stored.entries ?? [];
  if (folders.length === 0) {
    const defaultFolder = createFolderRecord(DEFAULT_FOLDER_NAME);
    const nextState: PreSavingsState = {
      folders: [defaultFolder],
      entries
    };
    persistProfileJson(STORAGE_KEYS.preSavingsLedger, nextState);
    return nextState;
  }
  return { folders, entries };
};
