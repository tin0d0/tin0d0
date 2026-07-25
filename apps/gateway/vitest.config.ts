import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Pure unit tests only — the protocol brains live in src/lib as plain
// functions, so no workerd runtime is needed.
export default defineConfig({
    resolve: {
        alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    test: {
        environment: 'node',
        include: ['test/**/*.test.ts'],
    },
});
