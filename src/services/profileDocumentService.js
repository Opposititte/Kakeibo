import { supabase } from '../shared/supabaseClient';
const TABLE_NAME = 'profile_documents';
const PAGE_SIZE = 200;
const handleError = (error, context) => {
    if (error) {
        console.error(`[profile_documents] ${context}`, error);
        throw new Error(error.message || context);
    }
};
export const fetchProfileDocumentsForUser = async (userId) => {
    const results = [];
    let from = 0;
    while (true) {
        const to = from + PAGE_SIZE - 1;
        const { data, error } = await supabase
            .from(TABLE_NAME)
            .select('user_id, profile_id, storage_key, payload, updated_at')
            .eq('user_id', userId)
            .order('updated_at', { ascending: true, nullsFirst: false })
            .range(from, to);
        handleError(error, 'Failed to load profile documents');
        if (!data?.length) {
            break;
        }
        results.push(...data);
        if (data.length < PAGE_SIZE) {
            break;
        }
        from += PAGE_SIZE;
    }
    return results;
};
export const upsertProfileDocument = async (row) => {
    const { error } = await supabase.from(TABLE_NAME).upsert({
        user_id: row.user_id,
        profile_id: row.profile_id,
        storage_key: row.storage_key,
        payload: row.payload
    }, {
        onConflict: 'user_id, profile_id, storage_key'
    });
    handleError(error, 'Failed to persist profile document');
};
export const deleteProfileDocument = async (userId, profileId, storageKey) => {
    const { error } = await supabase
        .from(TABLE_NAME)
        .delete()
        .eq('user_id', userId)
        .eq('profile_id', profileId)
        .eq('storage_key', storageKey);
    handleError(error, 'Failed to delete profile document');
};
