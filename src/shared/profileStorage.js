import { clearKey, getRawItem, loadJson, persistJson } from '../utils/storage';
let activeProfileId = 'default';
const scopedKey = (key, profileId) => `${key}::${profileId ?? activeProfileId}`;
export const setActiveProfileId = (profileId) => {
    activeProfileId = profileId || 'default';
};
export const getActiveProfileId = () => activeProfileId;
export const loadProfileJson = (key, fallback) => {
    const scoped = loadJson(scopedKey(key), null);
    if (scoped !== null) {
        return scoped;
    }
    const legacyRaw = getRawItem(key);
    if (legacyRaw) {
        try {
            const parsed = JSON.parse(legacyRaw);
            persistJson(scopedKey(key), parsed);
            clearKey(key);
            return parsed;
        }
        catch {
            // fall through to fallback
        }
    }
    return fallback;
};
export const persistProfileJson = (key, value) => {
    persistJson(scopedKey(key), value);
};
export const clearProfileKey = (key, profileId) => {
    clearKey(scopedKey(key, profileId));
};
export const profileKeyExists = (key, profileId) => getRawItem(scopedKey(key, profileId)) !== null;
