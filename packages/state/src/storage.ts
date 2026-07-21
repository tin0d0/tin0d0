// Platform-agnostic key/value storage. Async because mobile's secure
// storage primitives are async and we want one shape that works on
// both ends — wrapping localStorage in async is cheap and lets the
// store code never branch on platform.
//
// Each app provides its own implementation (web → localStorage,
// mobile → expo-secure-store) and registers it via setStorage() at
// startup. Stores in this package call getStorage() lazily — calling
// before setStorage() throws so missing wiring fails loudly.

export type Storage = {
    get: (key: string) => Promise<string | null>;
    set: (key: string, value: string) => Promise<void>;
    remove: (key: string) => Promise<void>;
};

let registered: Storage | null = null;

export const setStorage = (impl: Storage): void => {
    registered = impl;
};

export const getStorage = (): Storage => {
    if (!registered) {
        throw new Error(
            '[state] storage not registered — call setStorage(impl) at app startup',
        );
    }
    return registered;
};
