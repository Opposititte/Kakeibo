import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { clearLastActiveProfileId, createNamedProfile, ensureDefaultProfile, getLastActiveProfileId, loadProfilesFromStorage, persistLastActiveProfileId, persistProfilesToStorage } from '../services/profileService';
import { STORAGE_KEYS, clearProfileKey } from '../shared';
const PROFILE_DATA_KEYS_TO_CLEAR = [
    'transactions',
    'monthlyBalances',
    'categoryBalances',
    'userSettings',
    'categories',
    'accounts',
    'transactionDraft',
    'selectedMonth'
];
const ProfilesContext = createContext(null);
const normalizeProfileName = (rawName) => rawName.trim();
const generateUniqueName = (desiredName, existing) => {
    const normalized = normalizeProfileName(desiredName) || 'Profile';
    const existingNames = new Set(existing.map((profile) => profile.name.toLowerCase()));
    if (!existingNames.has(normalized.toLowerCase())) {
        return normalized;
    }
    let counter = 2;
    while (existingNames.has(`${normalized} ${counter}`.toLowerCase())) {
        counter += 1;
    }
    return `${normalized} ${counter}`;
};
const touchProfile = (profile, updates = {}) => ({
    ...profile,
    ...updates,
    updatedAt: new Date().toISOString()
});
const clearProfileData = (profileId) => {
    PROFILE_DATA_KEYS_TO_CLEAR.forEach((key) => {
        clearProfileKey(STORAGE_KEYS[key], profileId);
    });
};
export const ProfilesProvider = ({ children, initialProfileId }) => {
    const [profiles, setProfiles] = useState(() => ensureDefaultProfile());
    const [activeProfileId, setActiveProfileId] = useState(() => {
        const existingProfiles = loadProfilesFromStorage();
        if (initialProfileId &&
            existingProfiles.some((profile) => profile.id === initialProfileId)) {
            return initialProfileId;
        }
        const lastId = getLastActiveProfileId();
        if (lastId && existingProfiles.some((profile) => profile.id === lastId)) {
            return lastId;
        }
        return existingProfiles[0]?.id ?? '';
    });
    useEffect(() => {
        if (profiles.length === 0) {
            const defaults = ensureDefaultProfile();
            setProfiles(defaults);
            setActiveProfileId(defaults[0]?.id ?? '');
        }
    }, [profiles]);
    useEffect(() => {
        if (initialProfileId &&
            profiles.some((profile) => profile.id === initialProfileId) &&
            activeProfileId !== initialProfileId) {
            setActiveProfileId(initialProfileId);
        }
    }, [activeProfileId, initialProfileId, profiles]);
    useEffect(() => {
        if (!profiles.length) {
            return;
        }
        if (!activeProfileId || !profiles.some((profile) => profile.id === activeProfileId)) {
            setActiveProfileId(profiles[0].id);
        }
    }, [activeProfileId, profiles]);
    useEffect(() => {
        if (!activeProfileId) {
            clearLastActiveProfileId();
            return;
        }
        persistLastActiveProfileId(activeProfileId);
    }, [activeProfileId]);
    const selectProfile = useCallback((profileId) => {
        if (!profiles.some((profile) => profile.id === profileId)) {
            throw new Error('Profile not found');
        }
        setActiveProfileId(profileId);
    }, [profiles]);
    const createProfile = useCallback((name) => {
        const uniqueName = generateUniqueName(name, profiles);
        const profile = createNamedProfile(uniqueName);
        const nextProfiles = [...profiles, profile];
        setProfiles(nextProfiles);
        persistProfilesToStorage(nextProfiles);
        setActiveProfileId(profile.id);
        return profile;
    }, [profiles]);
    const renameProfile = useCallback((profileId, nextName) => {
        const profile = profiles.find((item) => item.id === profileId);
        if (!profile) {
            throw new Error('Profile not found');
        }
        const normalized = normalizeProfileName(nextName);
        if (!normalized) {
            throw new Error('Profile name cannot be empty');
        }
        const duplicate = profiles.some((item) => item.id !== profileId && item.name.toLowerCase() === normalized.toLowerCase());
        if (duplicate) {
            throw new Error('Another profile already uses this name');
        }
        const nextProfiles = profiles.map((item) => item.id === profileId ? touchProfile(item, { name: normalized }) : item);
        setProfiles(nextProfiles);
        persistProfilesToStorage(nextProfiles);
        return nextProfiles.find((item) => item.id === profileId);
    }, [profiles]);
    const removeProfile = useCallback((profileId) => {
        if (profiles.length <= 1) {
            throw new Error('At least one profile must remain');
        }
        const exists = profiles.some((item) => item.id === profileId);
        if (!exists) {
            throw new Error('Profile not found');
        }
        const nextProfiles = profiles.filter((profile) => profile.id !== profileId);
        setProfiles(nextProfiles);
        persistProfilesToStorage(nextProfiles);
        clearProfileData(profileId);
        if (activeProfileId === profileId) {
            setActiveProfileId(nextProfiles[0]?.id ?? '');
        }
    }, [activeProfileId, profiles]);
    const activeProfile = useMemo(() => profiles.find((profile) => profile.id === activeProfileId) ?? null, [activeProfileId, profiles]);
    const contextValue = useMemo(() => ({
        profiles,
        activeProfileId,
        activeProfile,
        createProfile,
        renameProfile,
        removeProfile,
        selectProfile
    }), [activeProfile, activeProfileId, createProfile, profiles, removeProfile, renameProfile, selectProfile]);
    return _jsx(ProfilesContext.Provider, { value: contextValue, children: children });
};
export const useProfilesContext = () => {
    const context = useContext(ProfilesContext);
    if (!context) {
        throw new Error('useProfilesContext must be used within ProfilesProvider');
    }
    return context;
};
