import { setStorage, type Storage } from '@tin0d0/state/storage';

// Web implementation of @tin0d0/state's Storage seam. localStorage is
// synchronous; we wrap each call in a resolved promise so the shared
// store code can await uniformly across platforms. SSR / non-browser
// hosts get a no-op so imports don't crash before hydration — the
// store itself doesn't read storage during module init.
const memory = new Map<string, string>();

const safe = (): Storage =>
    typeof window === 'undefined'
        ? {
              get: async (key) => memory.get(key) ?? null,
              set: async (key, value) => {
                  memory.set(key, value);
              },
              remove: async (key) => {
                  memory.delete(key);
              },
          }
        : {
              get: async (key) => window.localStorage.getItem(key),
              set: async (key, value) => {
                  window.localStorage.setItem(key, value);
              },
              remove: async (key) => {
                  window.localStorage.removeItem(key);
              },
          };

// Call once at app startup (in main.tsx before render). Stores in
// @tin0d0/state will throw if anything tries to read storage before this
// runs, so the order matters.
export const initStorage = (): void => {
    setStorage(safe());
};
