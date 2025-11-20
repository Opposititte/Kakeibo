import { deleteProfileDocument, fetchProfileDocumentsForUser, upsertProfileDocument } from '../services/profileDocumentService';
import { clearKey, getRawItem, loadJson, persistJson } from '../utils/storage';
let activeProfileId = 'default';
let activeUserId = null;
let lastHydratedUserId = null;
export const USER_META_PROFILE_ID = '__user_meta__';
const resolveScope = (profileId, userId) => ({
    profileId: profileId ?? activeProfileId ?? 'default',
    userId: userId ?? activeUserId ?? 'anonymous'
});
const scopedKey = (key, profileId, userId) => {
    const scope = resolveScope(profileId, userId);
    return `${scope.userId}::${scope.profileId}::${key}`;
};
const queueDocumentUpsert = (storageKey, value, profileId) => {
    const scope = resolveScope(profileId);
    if (scope.userId === 'anonymous')
        return;
    void upsertProfileDocument({
        user_id: scope.userId,
        profile_id: scope.profileId,
        storage_key: storageKey,
        payload: value
    }).catch((error) => {
        console.error('profile_document_upsert_failed', error);
    });
};
const queueDocumentDelete = (storageKey, profileId) => {
    const scope = resolveScope(profileId);
    if (scope.userId === 'anonymous')
        return;
    void deleteProfileDocument(scope.userId, scope.profileId, storageKey).catch((error) => {
        console.error('profile_document_delete_failed', error);
    });
};
const HYDRATION_TIMEOUT_MS = 12000;
const withTimeout = (promise, timeoutMs, timeoutLabel) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
        clearTimeout(timer);
        reject(new Error(timeoutLabel));
    }, timeoutMs);
    promise.then((result) => {
        clearTimeout(timer);
        resolve(result);
    }, (error) => {
        clearTimeout(timer);
        reject(error);
    });
});
export const setActiveProfileId = (profileId) => {
    activeProfileId = profileId || 'default';
};
export const setActiveUserId = (userId) => {
    activeUserId = userId;
    if (!userId) {
        lastHydratedUserId = null;
    }
};
export const getActiveProfileId = () => activeProfileId;
export const hydrateProfileStorage = async (userId, force = false) => {
    if (!userId)
        return;
    if (!force && lastHydratedUserId === userId)
        return;
    const documents = await withTimeout(fetchProfileDocumentsForUser(userId), HYDRATION_TIMEOUT_MS, 'profile_document_fetch_timeout');
    documents.forEach((doc) => {
        persistJson(scopedKey(doc.storage_key, doc.profile_id, userId), doc.payload);
    });
    lastHydratedUserId = userId;
};
export const loadProfileJson = (key, fallback, profileId) => {
    const scoped = loadJson(scopedKey(key, profileId), null);
    if (scoped !== null) {
        return scoped;
    }
    const legacyRaw = getRawItem(key);
    if (legacyRaw) {
        try {
            const parsed = JSON.parse(legacyRaw);
            persistJson(scopedKey(key, profileId), parsed);
            clearKey(key);
            queueDocumentUpsert(key, parsed, profileId);
            return parsed;
        }
        catch {
            // fall through to fallback
        }
    }
    return fallback;
};
export const persistProfileJson = (key, value, profileId) => {
    persistJson(scopedKey(key, profileId), value);
    queueDocumentUpsert(key, value, profileId);
};
export const clearProfileKey = (key, profileId) => {
    clearKey(scopedKey(key, profileId));
    queueDocumentDelete(key, profileId);
};
export const profileKeyExists = (key, profileId) => getRawItem(scopedKey(key, profileId)) !== null;
