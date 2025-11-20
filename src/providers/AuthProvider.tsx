import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import type { AuthUser } from '../types';
import {
  clearExplicitLogoutFlag,
  fetchCurrentAuthUser,
  signInWithEmail,
  signOutFromSupabase,
  signUpWithEmail,
  subscribeToAuthChanges,
  wasExplicitlyLoggedOut
} from '../services/authService';
import {
  getPreferredProfileId,
  persistPreferredProfileId
} from '../services/userPreferenceService';

type AuthStatus = 'loading' | 'ready';

interface AuthContextValue {
  status: AuthStatus;
  isAuthenticated: boolean;
  currentUser: AuthUser | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  setPreferredProfileId: (profileId: string | undefined) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const MIN_PASSWORD_LENGTH = 8;

const isValidEmail = (email: string) => /\S+@\S+\.\S+/.test(email);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    let isMounted = true;
    const bootstrap = async () => {
      try {
        const user = await fetchCurrentAuthUser();
        if (user && wasExplicitlyLoggedOut(user.id)) {
          await signOutFromSupabase(user.id);
          return;
        }
        if (user?.id) {
          clearExplicitLogoutFlag(user.id);
        }
        if (isMounted) {
          const storedPreferred = getPreferredProfileId();
          const mergedUser =
            user && storedPreferred
              ? { ...user, preferredProfileId: storedPreferred }
              : user;
          setCurrentUser(mergedUser);
        }
      } catch (error) {
        console.error('auth_bootstrap_failed', error);
      } finally {
        if (isMounted) {
          setStatus('ready');
        }
      }
    };
    bootstrap();

    const unsubscribe = subscribeToAuthChanges((user) => {
      if (user?.id) {
        clearExplicitLogoutFlag(user.id);
      }
      const storedPreferred = getPreferredProfileId();
      const mergedUser =
        user && storedPreferred ? { ...user, preferredProfileId: storedPreferred } : user;
      setCurrentUser(mergedUser);
      setStatus('ready');
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const signUp = useCallback(async (rawEmail: string, password: string) => {
    const email = normalizeEmail(rawEmail);
    if (!isValidEmail(email)) {
      throw new Error('Please enter a valid email address.');
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
    }
    await signUpWithEmail(email, password);
  }, []);

  const signIn = useCallback(async (rawEmail: string, password: string) => {
    const email = normalizeEmail(rawEmail);
    if (!isValidEmail(email)) {
      throw new Error('Please enter a valid email address.');
    }
    await signInWithEmail(email, password);
  }, []);

  const signOut = useCallback(async () => {
    const userId = currentUser?.id;
    setCurrentUser(null);
    setStatus('ready');
    try {
      await signOutFromSupabase(userId);
    } catch (error) {
      console.error('sign_out_failed', error);
    }
  }, [currentUser?.id]);

  const setPreferredProfileId = useCallback(
    (profileId: string | undefined) => {
      if (!currentUser) return;
      if (currentUser.preferredProfileId === profileId) return;
      persistPreferredProfileId(profileId);
      setCurrentUser((prev) => (prev ? { ...prev, preferredProfileId: profileId } : prev));
    },
    [currentUser]
  );

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      status,
      isAuthenticated: Boolean(currentUser),
      currentUser,
      signIn,
      signUp,
      signOut,
      setPreferredProfileId
    }),
    [currentUser, setPreferredProfileId, signIn, signUp, signOut, status]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

export const useAuthContext = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return context;
};
