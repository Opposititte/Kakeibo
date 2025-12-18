import { deleteProfileDocument, fetchProfileDocumentsForUser, upsertProfileDocument } from '../services/profileDocumentService';
import { clearKey, getRawItem, loadJson, persistJson } from '../utils/storage';

let activeProfileId = 'default';
let activeUserId: string | null = null;
let lastHydratedUserId: string | null = null;

export const USER_META_PROFILE_ID = '__user_meta__';

const resolveScope = (profileId?: string, userId?: string) => ({
  profileId: profileId ?? activeProfileId ?? 'default',
  userId: userId ?? activeUserId ?? 'anonymous'
});

const scopedKey = (key: string, profileId?: string, userId?: string): string => {
  const scope = resolveScope(profileId, userId);
  return `${scope.userId}::${scope.profileId}::${key}`;
};

const queueDocumentUpsert = (storageKey: string, value: unknown, profileId?: string) => {
  const scope = resolveScope(profileId);
  if (scope.userId === 'anonymous') return;
  void upsertProfileDocument({
    user_id: scope.userId,
    profile_id: scope.profileId,
    storage_key: storageKey,
    payload: value,
    updated_at: new Date().toISOString()
  }).catch((error) => {
    console.error('profile_document_upsert_failed', error);
  });
};

const queueDocumentDelete = (storageKey: string, profileId?: string) => {
  const scope = resolveScope(profileId);
  if (scope.userId === 'anonymous') return;
  void deleteProfileDocument(scope.userId, scope.profileId, storageKey).catch((error) => {
    console.error('profile_document_delete_failed', error);
  });
};

const HYDRATION_TIMEOUT_MS = 30000;

const withTimeout = <T>(promise: Promise<T>, timeoutMs: number, timeoutLabel: string): Promise<T> =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      clearTimeout(timer);
      reject(new Error(timeoutLabel));
    }, timeoutMs);
    promise.then(
      (result) => {
        clearTimeout(timer);
        resolve(result);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });

export const setActiveProfileId = (profileId: string) => {
  activeProfileId = profileId || 'default';
};

export const setActiveUserId = (userId: string | null) => {
  activeUserId = userId;
  if (!userId) {
    lastHydratedUserId = null;
  }
};

export const getActiveProfileId = () => activeProfileId;

export const hydrateProfileStorage = async (userId: string, force = false): Promise<void> => {
  if (!userId) return;
  if (!force && lastHydratedUserId === userId) return;
  const documents = await withTimeout(
    fetchProfileDocumentsForUser(userId),
    HYDRATION_TIMEOUT_MS,
    'profile_document_fetch_timeout'
  );
  documents.forEach((doc) => {
    persistJson(scopedKey(doc.storage_key, doc.profile_id, userId), doc.payload);
  });
  lastHydratedUserId = userId;
};

export const loadProfileJson = <T>(key: string, fallback: T, profileId?: string): T => {
  const scoped = loadJson<T | null>(scopedKey(key, profileId), null as unknown as T);
  if (scoped !== null) {
    return scoped;
  }

  const legacyRaw = getRawItem(key);
  if (legacyRaw) {
    try {
      const parsed = JSON.parse(legacyRaw) as T;
      persistJson(scopedKey(key, profileId), parsed);
      clearKey(key);
      queueDocumentUpsert(key, parsed, profileId);
      return parsed;
    } catch {
      // fall through to fallback
    }
  }

  return fallback;
};

export const persistProfileJson = <T>(key: string, value: T, profileId?: string): void => {
  persistJson(scopedKey(key, profileId), value);
  queueDocumentUpsert(key, value, profileId);
};

export const clearProfileKey = (key: string, profileId?: string): void => {
  clearKey(scopedKey(key, profileId));
  queueDocumentDelete(key, profileId);
};

export const profileKeyExists = (key: string, profileId?: string): boolean =>
  getRawItem(scopedKey(key, profileId)) !== null;
