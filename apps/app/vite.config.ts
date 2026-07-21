import { defineConfig } from 'vite';
import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    // Bundle is served under /app via the apex edge router. Vite needs
    // `base` set so emitted asset URLs resolve to /app/assets/...; pair
    // this with BrowserRouter basename={import.meta.env.BASE_URL} so the
    // SPA's own router takes over from /app onward.
    base: '/app/',
    plugins: [react(), tailwindcss()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
        dedupe: ['react', 'react-dom'],
    },
});
