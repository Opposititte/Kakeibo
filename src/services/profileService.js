import { STORAGE_KEYS } from '../shared';
import { clearKey, loadJson, persistJson } from '../utils/storage';
import { createId } from '../utils';
const PROFILE_STORAGE_KEY = STORAGE_KEYS.profiles;
const LAST_PROFILE_STORAGE_KEY = STORAGE_KEYS.lastProfile;
export const loadProfilesFromStorage = () => loadJson(PROFILE_STORAGE_KEY, []);
export const persistProfilesToStorage = (profiles) => {
    persistJson(PROFILE_STORAGE_KEY, profiles);
};
const createProfileRecord = (name) => {
    const timestamp = new Date().toISOString();
    return {
        id: createId('profile'),
        name,
        createdAt: timestamp,
        updatedAt: timestamp
    };
};
export const ensureDefaultProfile = () => {
    const existing = loadProfilesFromStorage();
    if (existing.length > 0) {
        return existing;
    }
    const defaultProfile = createProfileRecord('Main Household');
    persistProfilesToStorage([defaultProfile]);
    return [defaultProfile];
};
export const getLastActiveProfileId = () => loadJson(LAST_PROFILE_STORAGE_KEY, null);
export const persistLastActiveProfileId = (profileId) => {
    persistJson(LAST_PROFILE_STORAGE_KEY, profileId);
};
export const clearLastActiveProfileId = () => {
    clearKey(LAST_PROFILE_STORAGE_KEY);
};
export const createNamedProfile = (name) => createProfileRecord(name);
