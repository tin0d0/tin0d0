// Cross-platform auth store. Holds the bearer token + the
// authenticated user in memory; storage is the persistence layer.
//
// The pattern:
//   1. App startup: await hydrateAuth() — reads token from storage
//      into the store. After that, no async storage reads on the hot
//      path.
//   2. Login flow: actions.setSession({ token, user }) writes both to
//      storage AND the store atomically.
//   3. Logout: actions.clear() removes from both.
//   4. API requests: fetch wrapper reads useAuthStore.getState().token
//      synchronously and injects the Authorization header.
//
// Storage key conventions: token under `auth_token`, user under
// `auth_user`. Both are app-scoped, never per-user.

import { create } from 'zustand';
import type { User } from '@tin0d0/common/types';
import { getStorage } from './storage';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

type AuthActions = {
    setSession: (input: { token: string; user: User }) => Promise<void>;
    setUser: (user: User) => Promise<void>;
    clear: () => Promise<void>;
};

type AuthStore = {
    token: string | null;
    user: User | null;
    hydrated: boolean;
    actions: AuthActions;
};

export const useAuthStore = create<AuthStore>()((set) => ({
    token: null,
    user: null,
    hydrated: false,
    actions: {
        setSession: async ({ token, user }) => {
            const storage = getStorage();
            await Promise.all([
                storage.set(TOKEN_KEY, token),
                storage.set(USER_KEY, JSON.stringify(user)),
            ]);
            set({ token, user });
        },
        setUser: async (user) => {
            await getStorage().set(USER_KEY, JSON.stringify(user));
            set({ user });
        },
        clear: async () => {
            const storage = getStorage();
            await Promise.all([
                storage.remove(TOKEN_KEY),
                storage.remove(USER_KEY),
            ]);
            set({ token: null, user: null });
        },
    },
}));

// Run once at startup, before any component reads from the store.
// Hydration loads any persisted session into memory; nothing async
// happens after this on the read path.
export const hydrateAuth = async (): Promise<void> => {
    const storage = getStorage();
    const [token, userJson] = await Promise.all([
        storage.get(TOKEN_KEY),
        storage.get(USER_KEY),
    ]);
    let user: User | null = null;
    if (userJson) {
        try {
            user = JSON.parse(userJson) as User;
        } catch {
            // Corrupt JSON shouldn't lock the user out — drop the user
            // record and let them log in again. Token stays so the
            // next /users/@me call can rebuild the user object.
            await storage.remove(USER_KEY);
        }
    }
    useAuthStore.setState({ token, user, hydrated: true });
};

// Granular selectors per the Zustand convention in CLAUDE.md.
export const useAuthToken = () => useAuthStore((s) => s.token);
export const useAuthUser = () => useAuthStore((s) => s.user);
export const useAuthHydrated = () => useAuthStore((s) => s.hydrated);
export const useAuthActions = () => useAuthStore((s) => s.actions);
