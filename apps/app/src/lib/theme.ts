import {
    hydrateTheme,
    resolveTheme,
    setSystemDark,
    useThemeStore,
} from '@tin0d0/state';

// Web-only theme glue: bridges the cross-platform theme store in
// @tin0d0/state to the DOM. Three responsibilities:
//
//   1. Hydrate the store from storage (matches the inline script in
//      index.html so React's view of the world agrees with the class
//      already on <html>).
//   2. Mirror the OS color scheme into the store via matchMedia, so
//      the resolved theme tracks system changes when preference is
//      'system'.
//   3. Subscribe to the store and apply / remove the .dark class
//      whenever the resolved theme changes.

const isDark = (): boolean =>
    window.matchMedia('(prefers-color-scheme: dark)').matches;

const applyClass = (dark: boolean): void => {
    document.documentElement.classList.toggle('dark', dark);
};

export const initTheme = async (): Promise<void> => {
    await hydrateTheme(isDark());

    // Sync the class once after hydration. The inline script set it
    // optimistically before the bundle loaded; this ensures parity
    // after store hydration if the value differed from what the
    // synchronous script computed.
    const initial = useThemeStore.getState();
    applyClass(resolveTheme(initial.preference, initial.systemDark) === 'dark');

    // Track OS theme changes (matters when preference is 'system').
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', (event) => setSystemDark(event.matches));

    // Apply on every store change (preference flip, system signal change).
    useThemeStore.subscribe((state) => {
        applyClass(resolveTheme(state.preference, state.systemDark) === 'dark');
    });
};
