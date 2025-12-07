import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
  where
} from 'firebase/firestore';

import { db } from '../shared/firebaseClient';

export interface ProfileDocumentRow {
  user_id: string;
  profile_id: string;
  storage_key: string;
  payload: unknown;
  updated_at?: string;
}

const TABLE_NAME = 'profile_documents';

/**
 * Helper to create a deterministic document ID based on the unique constraints.
 */
const createDocId = (userId: string, profileId: string, storageKey: string) => {
  // encoding components to ensure safety (e.g. if key has slashes)
  return `${userId}_${profileId}_${encodeURIComponent(storageKey)}`;
};

export const fetchProfileDocumentsForUser = async (
  userId: string
): Promise<ProfileDocumentRow[]> => {
  try {
    const q = query(
      collection(db, TABLE_NAME),
      where('user_id', '==', userId),
      orderBy('updated_at', 'asc')
    );

    const querySnapshot = await getDocs(q);
    const results: ProfileDocumentRow[] = [];
    querySnapshot.forEach((doc) => {
      // We trust the data shape matches ProfileDocumentRow for now
      results.push(doc.data() as ProfileDocumentRow);
    });
    return results;
  } catch (error) {
    console.error('[profile_documents] fetch_failed', error);
    // Fallback: If index is missing for orderBy, try without orderBy and sort in memory
    // (Firestore often requires an index for compound queries)
    try {
      const qRetry = query(collection(db, TABLE_NAME), where('user_id', '==', userId));
      const snapshotRetry = await getDocs(qRetry);
      const resultsRetry: ProfileDocumentRow[] = [];
      snapshotRetry.forEach((doc) => {
        resultsRetry.push(doc.data() as ProfileDocumentRow);
      });
      // Sort in memory
      resultsRetry.sort((a, b) => {
        const tA = a.updated_at || '';
        const tB = b.updated_at || '';
        return tA.localeCompare(tB);
      });
      return resultsRetry;
    } catch (retryError) {
      console.error('[profile_documents] fetch_retry_failed', retryError);
      throw new Error('Failed to load profile documents');
    }
  }
};

const sanitizePayload = (data: any): any => {
  if (data === undefined) return null;
  if (data === null || typeof data !== 'object') return data;
  if (Array.isArray(data)) return data.map(sanitizePayload);
  return Object.entries(data).reduce((acc, [key, value]) => {
    acc[key] = sanitizePayload(value);
    return acc;
  }, {} as any);
};

export const upsertProfileDocument = async (row: ProfileDocumentRow): Promise<void> => {
  const docId = createDocId(row.user_id, row.profile_id, row.storage_key);
  try {
    const cleanPayload = sanitizePayload(row.payload);
    await setDoc(doc(db, TABLE_NAME, docId), { ...row, payload: cleanPayload }, { merge: true });
  } catch (error: any) {
    console.error('[profile_documents] upsert_failed', error);
    throw new Error(error.message || 'Failed to persist profile document');
  }
};

export const deleteProfileDocument = async (
  userId: string,
  profileId: string,
  storageKey: string
): Promise<void> => {
  const docId = createDocId(userId, profileId, storageKey);
  try {
    await deleteDoc(doc(db, TABLE_NAME, docId));
  } catch (error: any) {
    console.error('[profile_documents] delete_failed', error);
    throw new Error(error.message || 'Failed to delete profile document');
  }
};
