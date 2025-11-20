import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import type { ReactNode } from 'react';

import type { AuthUser } from '../types';
import {
  clearExplicitLogoutFlag,
  fetchCurrentAuthUser,
  signInWithEmail,
  signOutFromSupabase,
  signUpWithEmail,
  subscribeToAuthChanges,
  updatePreferredProfileMetadata,
  wasExplicitlyLoggedOut
} from '../services/authService';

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
  const pendingPreferredProfileIdRef = useRef<string | undefined>(undefined);
  const preferredProfileUpdateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSyncedPreferredProfileIdRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    lastSyncedPreferredProfileIdRef.current = currentUser?.preferredProfileId;
  }, [currentUser?.preferredProfileId]);

  useEffect(
    () => () => {
      if (preferredProfileUpdateTimerRef.current) {
        clearTimeout(preferredProfileUpdateTimerRef.current);
      }
    },
    []
  );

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
          setCurrentUser(user);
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
      setCurrentUser(user);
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

  const flushPreferredProfileUpdate = useCallback(async () => {
    if (!currentUser) {
      return;
    }
    const pendingProfileId = pendingPreferredProfileIdRef.current;
    if (
      typeof pendingProfileId === 'undefined' ||
      pendingProfileId === lastSyncedPreferredProfileIdRef.current
    ) {
      return;
    }
    pendingPreferredProfileIdRef.current = undefined;
    try {
      await updatePreferredProfileMetadata(pendingProfileId);
      lastSyncedPreferredProfileIdRef.current = pendingProfileId;
    } catch (error) {
      console.error('preferred_profile_update_failed', error);
    }
  }, [currentUser]);

  const schedulePreferredProfileUpdate = useCallback(() => {
    if (preferredProfileUpdateTimerRef.current) {
      clearTimeout(preferredProfileUpdateTimerRef.current);
    }
    preferredProfileUpdateTimerRef.current = setTimeout(() => {
      preferredProfileUpdateTimerRef.current = null;
      void flushPreferredProfileUpdate();
    }, 750);
  }, [flushPreferredProfileUpdate]);

  const setPreferredProfileId = useCallback(
    (profileId: string | undefined) => {
      if (!currentUser) return;
      const alreadySynced = lastSyncedPreferredProfileIdRef.current === profileId;
      setCurrentUser((prev) => (prev ? { ...prev, preferredProfileId: profileId } : prev));
      pendingPreferredProfileIdRef.current = profileId;
      if (!alreadySynced) {
        schedulePreferredProfileUpdate();
      }
    },
    [currentUser, schedulePreferredProfileUpdate]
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
