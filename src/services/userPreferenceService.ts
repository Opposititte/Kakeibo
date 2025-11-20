import { STORAGE_KEYS, USER_META_PROFILE_ID, loadProfileJson, persistProfileJson } from '../shared';

const PREFERRED_PROFILE_KEY = STORAGE_KEYS.userPreferredProfile;

export const getPreferredProfileId = (): string | null =>
  loadProfileJson<string | null>(PREFERRED_PROFILE_KEY, null, USER_META_PROFILE_ID);

export const persistPreferredProfileId = (profileId: string | undefined): void => {
  persistProfileJson(PREFERRED_PROFILE_KEY, profileId ?? null, USER_META_PROFILE_ID);
};
