// Cross-platform theme store. Holds the user's theme preference; the
// "actually applied" theme is resolved per-render by combining the
// preference with the system color scheme (when preference is
// 'system').
//
// Web: paired with an inline script in index.html that runs BEFORE the
// bundle and adds the `.dark` class to <html> based on the same
// storage key + matchMedia fallback. That prevents the flash. The
// React-side effect keeps the class in sync after the user toggles.
//
// Mobile: components read `useResolvedTheme()` directly. NativeWind /
// Stylesheet code branches on the value; no DOM class to manipulate.
//
// The storage key and resolve logic MUST match the inline script in
// each app's HTML/layout. If you change THEME_STORAGE_KEY, also
// update apps/app/index.html and apps/web/app/layout.tsx.

import { create } from 'zustand';
import { getStorage } from './storage';

export const THEME_STORAGE_KEY = 'theme';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

type ThemeActions = {
    setPreference: (preference: ThemePreference) => Promise<void>;
    toggle: () => Promise<void>;
};

type ThemeStore = {
    preference: ThemePreference;
    systemDark: boolean;
    hydrated: boolean;
    actions: ThemeActions;
};

const isThemePreference = (value: string | null): value is ThemePreference =>
    value === 'light' || value === 'dark' || value === 'system';

export const useThemeStore = create<ThemeStore>()((set, get) => ({
    preference: 'system',
    systemDark: false,
    hydrated: false,
    actions: {
        setPreference: async (preference) => {
            await getStorage().set(THEME_STORAGE_KEY, preference);
            set({ preference });
        },
        toggle: async () => {
            const current = resolveTheme(get().preference, get().systemDark);
            const next: ThemePreference = current === 'dark' ? 'light' : 'dark';
            await getStorage().set(THEME_STORAGE_KEY, next);
            set({ preference: next });
        },
    },
}));

// Hydrate at startup, after setStorage() and ideally before render.
// The systemDark argument is the platform's current dark-mode signal:
// web → window.matchMedia('(prefers-color-scheme: dark)').matches,
// mobile → Appearance.getColorScheme() === 'dark'.
export const hydrateTheme = async (systemDark: boolean): Promise<void> => {
    const stored = await getStorage().get(THEME_STORAGE_KEY);
    const preference = isThemePreference(stored) ? stored : 'system';
    useThemeStore.setState({ preference, systemDark, hydrated: true });
};

// Pure resolver — preference + system signal → concrete theme.
// Re-exported so the inline `<script>` and React both use identical
// logic (the script reproduces the rule but mirrors this shape).
export const resolveTheme = (
    preference: ThemePreference,
    systemDark: boolean,
): ResolvedTheme => {
    if (preference === 'system') return systemDark ? 'dark' : 'light';
    return preference;
};

// Granular selectors per the Zustand convention.
export const useThemePreference = () => useThemeStore((s) => s.preference);

export const useThemeActions = () => useThemeStore((s) => s.actions);

// Computed selector — most consumers want the resolved value, not the
// preference. Subscribes to both preference and systemDark so it
// updates when either changes.
export const useResolvedTheme = (): ResolvedTheme =>
    useThemeStore((s) => resolveTheme(s.preference, s.systemDark));

// Web only — set by the platform shim when the user changes their OS
// theme so the resolved theme stays in sync without a reload.
export const setSystemDark = (dark: boolean): void => {
    useThemeStore.setState({ systemDark: dark });
};
