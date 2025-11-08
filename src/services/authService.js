import { supabase } from '../shared/supabaseClient';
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
export const signOutFromSupabase = async () => {
    const { error } = await supabase.auth.signOut();
    throwIfError(error, 'Failed to sign out.');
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
