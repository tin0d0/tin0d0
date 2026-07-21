// Public surface — cross-platform Zustand stores + the storage seam.
// Both halves of the codebase (apps/app, apps/mobile) consume from
// here so they stay in sync without copy-paste.

export {
    ConnectionStatus,
    useGatewayActions,
    useGatewayEvent,
    useGatewayLatency,
    useGatewaySession,
    useGatewayStatus,
    useGatewayUser,
} from './gateway';

export {
    hydrateAuth,
    useAuthActions,
    useAuthHydrated,
    useAuthStore,
    useAuthToken,
    useAuthUser,
} from './auth';

export {
    THEME_STORAGE_KEY,
    hydrateTheme,
    resolveTheme,
    setSystemDark,
    useResolvedTheme,
    useThemeActions,
    useThemePreference,
    useThemeStore,
    type ResolvedTheme,
    type ThemePreference,
} from './theme';

export { getStorage, setStorage, type Storage } from './storage';
