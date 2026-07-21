import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { hydrateAuth } from '@tin0d0/state';
import { App } from '@/app';
import { initStorage } from '@/lib/storage';
import { initTheme } from '@/lib/theme';
import '@/index.css';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 1000 * 60,
            retry: 1,
        },
    },
});

// Storage is registered synchronously; hydration is async because
// mobile's secure-store is async. Awaiting once at boot keeps every
// downstream read on the auth store synchronous — the API client and
// gateway connect both pull from the in-memory token without an
// awaiting trip back to storage.
const bootstrap = async () => {
    initStorage();
    await Promise.all([hydrateAuth(), initTheme()]);

    createRoot(document.getElementById('root')!).render(
        <StrictMode>
            <QueryClientProvider client={queryClient}>
                <App />
            </QueryClientProvider>
        </StrictMode>,
    );
};

void bootstrap();
