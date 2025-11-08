import { STORAGE_KEYS, USER_META_PROFILE_ID, clearProfileKey, loadProfileJson, persistProfileJson } from '../shared';
import { createId } from '../utils';
import type { Profile } from '../types';

const PROFILE_STORAGE_KEY = STORAGE_KEYS.profiles;
const LAST_PROFILE_STORAGE_KEY = STORAGE_KEYS.lastProfile;

export const loadProfilesFromStorage = (): Profile[] =>
  loadProfileJson<Profile[]>(PROFILE_STORAGE_KEY, [], USER_META_PROFILE_ID);

export const persistProfilesToStorage = (profiles: Profile[]): void => {
  persistProfileJson(PROFILE_STORAGE_KEY, profiles, USER_META_PROFILE_ID);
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
  loadProfileJson<string | null>(LAST_PROFILE_STORAGE_KEY, null, USER_META_PROFILE_ID);

export const persistLastActiveProfileId = (profileId: string): void => {
  persistProfileJson(LAST_PROFILE_STORAGE_KEY, profileId, USER_META_PROFILE_ID);
};

export const clearLastActiveProfileId = (): void => {
  clearProfileKey(LAST_PROFILE_STORAGE_KEY, USER_META_PROFILE_ID);
};

export const createNamedProfile = (name: string): Profile => createProfileRecord(name);
