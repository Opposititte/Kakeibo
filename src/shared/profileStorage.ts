import { clearKey, getRawItem, loadJson, persistJson } from '../utils/storage';

let activeProfileId = 'default';

const scopedKey = (key: string, profileId?: string): string =>
  `${key}::${profileId ?? activeProfileId}`;

export const setActiveProfileId = (profileId: string) => {
  activeProfileId = profileId || 'default';
};

export const getActiveProfileId = () => activeProfileId;

export const loadProfileJson = <T>(key: string, fallback: T): T => {
  const scoped = loadJson<T | null>(scopedKey(key), null as unknown as T);
  if (scoped !== null) {
    return scoped;
  }

  const legacyRaw = getRawItem(key);
  if (legacyRaw) {
    try {
      const parsed = JSON.parse(legacyRaw) as T;
      persistJson(scopedKey(key), parsed);
      clearKey(key);
      return parsed;
    } catch {
      // fall through to fallback
    }
  }

  return fallback;
};

export const persistProfileJson = <T>(key: string, value: T): void => {
  persistJson(scopedKey(key), value);
};

export const clearProfileKey = (key: string, profileId?: string): void => {
  clearKey(scopedKey(key, profileId));
};

export const profileKeyExists = (key: string, profileId?: string): boolean =>
  getRawItem(scopedKey(key, profileId)) !== null;
