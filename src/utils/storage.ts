import { Logger } from '../shared/logging';

const isBrowser = () => typeof window !== 'undefined' && !!window.localStorage;

const memoryStore = new Map<string, string>();

const getStore = () => {
  if (isBrowser()) {
    return {
      getItem: (key: string) => window.localStorage.getItem(key),
      setItem: (key: string, value: string) => window.localStorage.setItem(key, value),
      removeItem: (key: string) => window.localStorage.removeItem(key)
    };
  }

  return {
    getItem: (key: string) => memoryStore.get(key) ?? null,
    setItem: (key: string, value: string) => memoryStore.set(key, value),
    removeItem: (key: string) => memoryStore.delete(key)
  };
};

export const getRawItem = (key: string): string | null => getStore().getItem(key);

export const persistJson = <T>(key: string, value: T): void => {
  try {
    const payload = JSON.stringify(value);
    getStore().setItem(key, payload);
  } catch (error) {
    Logger.error('persistJson_failed', { scope: 'storage', context: { key, error } });
    throw new Error('Failed to persist data');
  }
};

export const loadJson = <T>(key: string, fallback: T): T => {
  try {
    const raw = getStore().getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (error) {
    Logger.error('loadJson_failed', { scope: 'storage', context: { key, error } });
    return fallback;
  }
};

export const clearKey = (key: string): void => {
  getStore().removeItem(key);
};

export const resetMemoryStore = (): void => {
  if (!isBrowser()) {
    memoryStore.clear();
  }
};
