import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  User
} from 'firebase/auth';

import { auth } from '../shared/firebaseClient';
import type { AuthUser } from '../types';

const googleProvider = new GoogleAuthProvider();

const normalizeEmail = (email: string): string => email.trim().toLowerCase();

const mapUserToAuthUser = (user: User | null): AuthUser | null => {
  if (!user || !user.email) {
    return null;
  }
  return {
    id: user.uid,
    email: user.email,
    preferredProfileId: undefined
  };
};

const throwIfError = (error: { message?: string } | null, fallbackMessage: string) => {
  if (error) {
    throw new Error(error.message || fallbackMessage);
  }
};

const explicitLogoutStorageKey = `firebase-auth-explicit-logout`;

type ExplicitLogoutPayload = {
  userId: string;
  at: number;
};

const readExplicitLogout = (): ExplicitLogoutPayload | null => {
  if (typeof window === 'undefined' || !window?.localStorage) {
    return null;
  }
  const raw = window.localStorage.getItem(explicitLogoutStorageKey);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as ExplicitLogoutPayload;
  } catch (error) {
    console.warn('explicit_logout_read_failed', error);
    return null;
  }
};

const writeExplicitLogout = (payload: ExplicitLogoutPayload | null) => {
  if (typeof window === 'undefined' || !window?.localStorage) {
    return;
  }
  try {
    if (!payload) {
      window.localStorage.removeItem(explicitLogoutStorageKey);
    } else {
      window.localStorage.setItem(explicitLogoutStorageKey, JSON.stringify(payload));
    }
  } catch (error) {
    console.warn('explicit_logout_write_failed', error);
  }
};

const rememberExplicitLogout = (userId: string | undefined) => {
  if (!userId) {
    return;
  }
  writeExplicitLogout({ userId, at: Date.now() });
};

export const clearExplicitLogoutFlag = (userId: string | undefined) => {
  const payload = readExplicitLogout();
  if (!payload) {
    return;
  }
  if (!userId || payload.userId === userId) {
    writeExplicitLogout(null);
  }
};

export const wasExplicitlyLoggedOut = (userId: string | undefined): boolean => {
  if (!userId) {
    return false;
  }
  const payload = readExplicitLogout();
  return Boolean(payload && payload.userId === userId);
};

export const fetchCurrentAuthUser = async (): Promise<AuthUser | null> => {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(mapUserToAuthUser(user));
    });
  });
};

export const subscribeToAuthChanges = (
  callback: (user: AuthUser | null) => void
): (() => void) => {
  return onAuthStateChanged(auth, (user) => {
    callback(mapUserToAuthUser(user));
  });
};

export const signInWithGoogle = async (): Promise<AuthUser | null> => {
  try {
    const userCredential = await signInWithPopup(auth, googleProvider);
    return mapUserToAuthUser(userCredential.user);
  } catch (error: any) {
    if (error.code === 'auth/popup-closed-by-user') {
      return null;
    }
    throwIfError(error, 'Unable to sign in with Google.');
    return null;
  }
};

export const signUpWithEmail = async (email: string, password: string): Promise<AuthUser | null> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, normalizeEmail(email), password);
    return mapUserToAuthUser(userCredential.user);
  } catch (error: any) {
    throwIfError(error, 'Unable to create account.');
    return null;
  }
};

export const signInWithEmail = async (
  email: string,
  password: string
): Promise<AuthUser | null> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, normalizeEmail(email), password);
    return mapUserToAuthUser(userCredential.user);
  } catch (error: any) {
    throwIfError(error, 'Invalid email or password.');
    return null;
  }
};

export const signOutFromSupabase = async (userId?: string): Promise<void> => {
  rememberExplicitLogout(userId);
  try {
    await signOut(auth);
  } catch (error) {
    console.warn('sign_out_failed', error);
  }
};

export const updatePreferredProfileMetadata = async (): Promise<AuthUser | null> => {
  console.warn('updatePreferredProfileMetadata is not yet implemented for Firebase.');
  return fetchCurrentAuthUser();
};

