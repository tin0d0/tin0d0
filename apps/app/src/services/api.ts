import { useAuthStore } from '@tin0d0/state';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787';

// Mirrors the wire shape from apps/api: `{ error: { code: string } }`.
// Server never returns a human message — components map `code` to UX
// strings on their end.
export class ApiError extends Error {
    constructor(
        public statusCode: number,
        public code: string,
    ) {
        super(code);
        this.name = 'ApiError';
    }
}

// Single fetch wrapper. Reads the bearer token synchronously from the
// auth store (hydrated once at app startup, see lib/storage.ts +
// main.tsx) so every authenticated request gets the Authorization
// header without callers having to thread it through.
export const fetchApi = async <T>(
    path: string,
    options?: RequestInit,
): Promise<T> => {
    const token = useAuthStore.getState().token;
    const headers = new Headers(options?.headers);
    if (!headers.has('content-type')) {
        headers.set('content-type', 'application/json');
    }
    if (token && !headers.has('authorization')) {
        headers.set('authorization', token);
    }

    const response = await fetch(`${API_URL}${path}`, { ...options, headers });

    if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
            error?: { code?: string };
        } | null;
        throw new ApiError(
            response.status,
            body?.error?.code ?? `http_${response.status}`,
        );
    }

    return (await response.json()) as T;
};
