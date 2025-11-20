import type { Session, User } from '@supabase/supabase-js';

import { supabase, supabaseAuthStorageKey } from '../shared/supabaseClient';
import type { AuthUser } from '../types';

const normalizeEmail = (email: string): string => email.trim().toLowerCase();

const mapUserToAuthUser = (user: User | null): AuthUser | null => {
  if (!user || !user.email) {
    return null;
  }
  const preferredProfileId =
    typeof user.user_metadata?.preferredProfileId === 'string'
      ? (user.user_metadata.preferredProfileId as string)
      : undefined;
  return {
    id: user.id,
    email: user.email,
    preferredProfileId
  };
};

const mapSessionToAuthUser = (session: Session | null): AuthUser | null =>
  mapUserToAuthUser(session?.user ?? null);

const throwIfError = (error: { message?: string } | null, fallbackMessage: string) => {
  if (error) {
    throw new Error(error.message || fallbackMessage);
  }
};

const explicitLogoutStorageKey = `${supabaseAuthStorageKey}-explicit-logout`;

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
  const { data, error } = await supabase.auth.getSession();
  throwIfError(error, 'Failed to fetch current session.');
  return mapSessionToAuthUser(data.session);
};

export const subscribeToAuthChanges = (
  callback: (user: AuthUser | null) => void
): (() => void) => {
  const { data } = supabase.auth.onAuthStateChange((_, session) => {
    callback(mapSessionToAuthUser(session));
  });
  return () => {
    data.subscription.unsubscribe();
  };
};

export const signUpWithEmail = async (email: string, password: string): Promise<AuthUser | null> => {
  const { data, error } = await supabase.auth.signUp({
    email: normalizeEmail(email),
    password
  });
  throwIfError(error, 'Unable to create account.');
  return mapUserToAuthUser(data.user);
};

export const signInWithEmail = async (
  email: string,
  password: string
): Promise<AuthUser | null> => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: normalizeEmail(email),
    password
  });
  throwIfError(error, 'Invalid email or password.');
  return mapUserToAuthUser(data.user);
};

const clearCachedSession = async () => {
  try {
    await supabase.auth.signOut({ scope: 'local' });
  } catch (error) {
    console.warn('local_scope_sign_out_failed', error);
  }

  if (typeof window !== 'undefined' && window?.localStorage) {
    const keysToClear = [
      supabaseAuthStorageKey,
      `${supabaseAuthStorageKey}-user`,
      `${supabaseAuthStorageKey}-code-verifier`
    ];
    keysToClear.forEach((key) => {
      try {
        window.localStorage.removeItem(key);
      } catch (storageError) {
        console.warn('local_storage_clear_failed', { key, storageError });
      }
    });
  }
};

export const signOutFromSupabase = async (userId?: string): Promise<void> => {
  rememberExplicitLogout(userId);
  await clearCachedSession();
  const { error } = await supabase.auth.signOut({ scope: 'global' });
  if (error) {
    console.warn('global_sign_out_failed', error);
  }
};

export const updatePreferredProfileMetadata = async (
  profileId: string | undefined
): Promise<AuthUser | null> => {
  const { data, error } = await supabase.auth.updateUser({
    data: {
      preferredProfileId: profileId ?? null
    }
  });
  throwIfError(error, 'Failed to update preferred profile.');
  return mapUserToAuthUser(data.user);
};
