import { Logger } from '../shared/logging';
const isBrowser = () => typeof window !== 'undefined' && !!window.localStorage;
const memoryStore = new Map();
const getStore = () => {
    if (isBrowser()) {
        return {
            getItem: (key) => window.localStorage.getItem(key),
            setItem: (key, value) => window.localStorage.setItem(key, value),
            removeItem: (key) => window.localStorage.removeItem(key)
        };
    }
    return {
        getItem: (key) => memoryStore.get(key) ?? null,
        setItem: (key, value) => memoryStore.set(key, value),
        removeItem: (key) => memoryStore.delete(key)
    };
};
export const getRawItem = (key) => getStore().getItem(key);
export const persistJson = (key, value) => {
    try {
        const payload = JSON.stringify(value);
        getStore().setItem(key, payload);
    }
    catch (error) {
        Logger.error('persistJson_failed', { scope: 'storage', context: { key, error } });
        throw new Error('Failed to persist data');
    }
};
export const loadJson = (key, fallback) => {
    try {
        const raw = getStore().getItem(key);
        if (!raw)
            return fallback;
        return JSON.parse(raw);
    }
    catch (error) {
        Logger.error('loadJson_failed', { scope: 'storage', context: { key, error } });
        return fallback;
    }
};
export const clearKey = (key) => {
    getStore().removeItem(key);
};
export const resetMemoryStore = () => {
    if (!isBrowser()) {
        memoryStore.clear();
    }
};
