import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { clearExplicitLogoutFlag, fetchCurrentAuthUser, signInWithEmail, signOutFromSupabase, signUpWithEmail, subscribeToAuthChanges, updatePreferredProfileMetadata, wasExplicitlyLoggedOut } from '../services/authService';
const AuthContext = createContext(null);
const normalizeEmail = (email) => email.trim().toLowerCase();
const MIN_PASSWORD_LENGTH = 8;
const isValidEmail = (email) => /\S+@\S+\.\S+/.test(email);
export const AuthProvider = ({ children }) => {
    const [status, setStatus] = useState('loading');
    const [currentUser, setCurrentUser] = useState(null);
    const pendingPreferredProfileIdRef = useRef(undefined);
    const preferredProfileUpdateTimerRef = useRef(null);
    const lastSyncedPreferredProfileIdRef = useRef(undefined);
    useEffect(() => {
        lastSyncedPreferredProfileIdRef.current = currentUser?.preferredProfileId;
    }, [currentUser?.preferredProfileId]);
    useEffect(() => () => {
        if (preferredProfileUpdateTimerRef.current) {
            clearTimeout(preferredProfileUpdateTimerRef.current);
        }
    }, []);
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
            }
            catch (error) {
                console.error('auth_bootstrap_failed', error);
            }
            finally {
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
    const signUp = useCallback(async (rawEmail, password) => {
        const email = normalizeEmail(rawEmail);
        if (!isValidEmail(email)) {
            throw new Error('Please enter a valid email address.');
        }
        if (password.length < MIN_PASSWORD_LENGTH) {
            throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
        }
        await signUpWithEmail(email, password);
    }, []);
    const signIn = useCallback(async (rawEmail, password) => {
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
        }
        catch (error) {
            console.error('sign_out_failed', error);
        }
    }, [currentUser?.id]);
    const flushPreferredProfileUpdate = useCallback(async () => {
        if (!currentUser) {
            return;
        }
        const pendingProfileId = pendingPreferredProfileIdRef.current;
        if (typeof pendingProfileId === 'undefined' ||
            pendingProfileId === lastSyncedPreferredProfileIdRef.current) {
            return;
        }
        pendingPreferredProfileIdRef.current = undefined;
        try {
            await updatePreferredProfileMetadata(pendingProfileId);
            lastSyncedPreferredProfileIdRef.current = pendingProfileId;
        }
        catch (error) {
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
    const setPreferredProfileId = useCallback((profileId) => {
        if (!currentUser)
            return;
        const alreadySynced = lastSyncedPreferredProfileIdRef.current === profileId;
        setCurrentUser((prev) => (prev ? { ...prev, preferredProfileId: profileId } : prev));
        pendingPreferredProfileIdRef.current = profileId;
        if (!alreadySynced) {
            schedulePreferredProfileUpdate();
        }
    }, [currentUser, schedulePreferredProfileUpdate]);
    const contextValue = useMemo(() => ({
        status,
        isAuthenticated: Boolean(currentUser),
        currentUser,
        signIn,
        signUp,
        signOut,
        setPreferredProfileId
    }), [currentUser, setPreferredProfileId, signIn, signUp, signOut, status]);
    return _jsx(AuthContext.Provider, { value: contextValue, children: children });
};
export const useAuthContext = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuthContext must be used within AuthProvider');
    }
    return context;
};
