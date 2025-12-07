import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import type { AuthUser } from '../types';
import {
  fetchCurrentAuthUser,
  signInWithEmail,
  signInWithGoogle as signInWithGoogleService,
  signOutFromSupabase,
  signUpWithEmail,
  subscribeToAuthChanges,
} from '../services/authService';
import {
  persistPreferredProfileId
} from '../services/userPreferenceService';

type AuthStatus = 'loading' | 'ready';

interface AuthContextValue {
  status: AuthStatus;
  isAuthenticated: boolean;
  currentUser: AuthUser | null;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  setPreferredProfileId: (profileId: string | undefined) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const normalizeEmail = (email: string): string => email.trim().toLowerCase();

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    let unsubscribe: () => void;

    const initAuth = async () => {
      // Set initial user
      const user = await fetchCurrentAuthUser();
      setCurrentUser(user);
      setStatus('ready');

      // Subscribe to updates
      unsubscribe = subscribeToAuthChanges((newUser) => {
        setCurrentUser(newUser);
        setStatus('ready');
      });
    };

    initAuth();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  const signUp = useCallback(async (rawEmail: string, password: string) => {
    const email = normalizeEmail(rawEmail);
    if (!email || !password) {
      throw new Error('Email and password are required.');
    }
    const user = await signUpWithEmail(email, password);
    if (!user) {
      throw new Error('Sign up failed.');
    }
    // No need to set current user here as subscription will catch it
  }, []);

  const signIn = useCallback(async (rawEmail: string, password: string) => {
    const email = normalizeEmail(rawEmail);
    if (!email || !password) {
      throw new Error('Email and password are required.');
    }
    const user = await signInWithEmail(email, password);
    if (!user) {
      throw new Error('Sign in failed.');
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await signInWithGoogleService();
  }, []);

  const signOut = useCallback(async () => {
    await signOutFromSupabase(currentUser?.id);
    // Subscription handles state update usually, but we can force it
  }, [currentUser]);

  const setPreferredProfileId = useCallback((profileId: string | undefined) => {
    if (currentUser) {
      setCurrentUser(prev => prev ? ({ ...prev, preferredProfileId: profileId }) : null);
    }
    if (profileId) {
      persistPreferredProfileId(profileId);
    }
  }, [currentUser]);

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      status,
      isAuthenticated: Boolean(currentUser),
      currentUser,
      signIn,
      signInWithGoogle,
      signUp,
      signOut,
      setPreferredProfileId
    }),
    [currentUser, setPreferredProfileId, signIn, signInWithGoogle, signUp, signOut, status]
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
