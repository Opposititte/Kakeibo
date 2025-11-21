import { STORAGE_KEYS, loadProfileJson, persistProfileJson } from '../shared';
import { createId } from '../utils';
const DEFAULT_FOLDER_NAME = 'General reserve';
const DEFAULT_STATE = {
    folders: [],
    entries: []
};
const createFolderRecord = (name) => {
    const timestamp = new Date().toISOString();
    return {
        id: createId('presave_folder'),
        name,
        createdAt: timestamp,
        updatedAt: timestamp
    };
};
export const createPreSavingsFolderRecord = (name) => createFolderRecord(name);
export const createPreSavingsEntryRecord = (folderId, amount, transactionId, note) => ({
    id: createId('presave_entry'),
    folderId,
    transactionId,
    amount,
    note,
    createdAt: new Date().toISOString()
});
export const createManualPreSavingsEntry = (folderId, amount, note) => ({
    id: createId('presave_entry'),
    folderId,
    amount,
    note,
    createdAt: new Date().toISOString()
});
export const loadPreSavingsState = () => {
    const stored = loadProfileJson(STORAGE_KEYS.preSavingsLedger, DEFAULT_STATE);
    const folders = stored.folders ?? [];
    const entries = stored.entries ?? [];
    if (folders.length === 0) {
        const defaultFolder = createFolderRecord(DEFAULT_FOLDER_NAME);
        const nextState = {
            folders: [defaultFolder],
            entries
        };
        persistProfileJson(STORAGE_KEYS.preSavingsLedger, nextState);
        return nextState;
    }
    return { folders, entries };
};
