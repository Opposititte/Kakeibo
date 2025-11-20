import { supabase, supabaseAuthStorageKey } from '../shared/supabaseClient';
const normalizeEmail = (email) => email.trim().toLowerCase();
const mapUserToAuthUser = (user) => {
    if (!user || !user.email) {
        return null;
    }
    const preferredProfileId = typeof user.user_metadata?.preferredProfileId === 'string'
        ? user.user_metadata.preferredProfileId
        : undefined;
    return {
        id: user.id,
        email: user.email,
        preferredProfileId
    };
};
const mapSessionToAuthUser = (session) => mapUserToAuthUser(session?.user ?? null);
const throwIfError = (error, fallbackMessage) => {
    if (error) {
        throw new Error(error.message || fallbackMessage);
    }
};
const explicitLogoutStorageKey = `${supabaseAuthStorageKey}-explicit-logout`;
const readExplicitLogout = () => {
    if (typeof window === 'undefined' || !(window === null || window === void 0 ? void 0 : window.localStorage)) {
        return null;
    }
    const raw = window.localStorage.getItem(explicitLogoutStorageKey);
    if (!raw) {
        return null;
    }
    try {
        return JSON.parse(raw);
    }
    catch (error) {
        console.warn('explicit_logout_read_failed', error);
        return null;
    }
};
const writeExplicitLogout = (payload) => {
    if (typeof window === 'undefined' || !(window === null || window === void 0 ? void 0 : window.localStorage)) {
        return;
    }
    try {
        if (!payload) {
            window.localStorage.removeItem(explicitLogoutStorageKey);
        }
        else {
            window.localStorage.setItem(explicitLogoutStorageKey, JSON.stringify(payload));
        }
    }
    catch (error) {
        console.warn('explicit_logout_write_failed', error);
    }
};
const rememberExplicitLogout = (userId) => {
    if (!userId) {
        return;
    }
    writeExplicitLogout({ userId, at: Date.now() });
};
export const clearExplicitLogoutFlag = (userId) => {
    const payload = readExplicitLogout();
    if (!payload) {
        return;
    }
    if (!userId || payload.userId === userId) {
        writeExplicitLogout(null);
    }
};
export const wasExplicitlyLoggedOut = (userId) => {
    if (!userId) {
        return false;
    }
    const payload = readExplicitLogout();
    return Boolean((payload === null || payload === void 0 ? void 0 : payload.userId) === userId);
};
export const fetchCurrentAuthUser = async () => {
    const { data, error } = await supabase.auth.getSession();
    throwIfError(error, 'Failed to fetch current session.');
    return mapSessionToAuthUser(data.session);
};
export const subscribeToAuthChanges = (callback) => {
    const { data } = supabase.auth.onAuthStateChange((_, session) => {
        callback(mapSessionToAuthUser(session));
    });
    return () => {
        data.subscription.unsubscribe();
    };
};
export const signUpWithEmail = async (email, password) => {
    const { data, error } = await supabase.auth.signUp({
        email: normalizeEmail(email),
        password
    });
    throwIfError(error, 'Unable to create account.');
    return mapUserToAuthUser(data.user);
};
export const signInWithEmail = async (email, password) => {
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
    }
    catch (error) {
        console.warn('local_scope_sign_out_failed', error);
    }
    if (typeof window !== 'undefined' && (window === null || window === void 0 ? void 0 : window.localStorage)) {
        const keysToClear = [
            supabaseAuthStorageKey,
            `${supabaseAuthStorageKey}-user`,
            `${supabaseAuthStorageKey}-code-verifier`
        ];
        keysToClear.forEach((key) => {
            try {
                window.localStorage.removeItem(key);
            }
            catch (storageError) {
                console.warn('local_storage_clear_failed', { key, storageError });
            }
        });
    }
};
export const signOutFromSupabase = async (userId) => {
    rememberExplicitLogout(userId);
    await clearCachedSession();
    const { error } = await supabase.auth.signOut({ scope: 'global' });
    if (error) {
        console.warn('global_sign_out_failed', error);
    }
};
export const updatePreferredProfileMetadata = async (profileId) => {
    const { data, error } = await supabase.auth.updateUser({
        data: {
            preferredProfileId: profileId ?? null
        }
    });
    throwIfError(error, 'Failed to update preferred profile.');
    return mapUserToAuthUser(data.user);
};
