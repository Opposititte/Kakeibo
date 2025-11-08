import { STORAGE_KEYS } from '../shared';
import { clearKey, loadJson, persistJson } from '../utils/storage';
import { createId } from '../utils';
import type { Profile } from '../types';

const PROFILE_STORAGE_KEY = STORAGE_KEYS.profiles;
const LAST_PROFILE_STORAGE_KEY = STORAGE_KEYS.lastProfile;

export const loadProfilesFromStorage = (): Profile[] =>
  loadJson<Profile[]>(PROFILE_STORAGE_KEY, []);

export const persistProfilesToStorage = (profiles: Profile[]): void => {
  persistJson(PROFILE_STORAGE_KEY, profiles);
};

const createProfileRecord = (name: string): Profile => {
  const timestamp = new Date().toISOString();
  return {
    id: createId('profile'),
    name,
    createdAt: timestamp,
    updatedAt: timestamp
  };
};

export const ensureDefaultProfile = (): Profile[] => {
  const existing = loadProfilesFromStorage();
  if (existing.length > 0) {
    return existing;
  }
  const defaultProfile = createProfileRecord('Main Household');
  persistProfilesToStorage([defaultProfile]);
  return [defaultProfile];
};

export const getLastActiveProfileId = (): string | null =>
  loadJson<string | null>(LAST_PROFILE_STORAGE_KEY, null);

export const persistLastActiveProfileId = (profileId: string): void => {
  persistJson(LAST_PROFILE_STORAGE_KEY, profileId);
};

export const clearLastActiveProfileId = (): void => {
  clearKey(LAST_PROFILE_STORAGE_KEY);
};

export const createNamedProfile = (name: string): Profile => createProfileRecord(name);
