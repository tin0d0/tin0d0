// Tailwind 4 ships its PostCSS plugin separately. Next.js auto-discovers
// this file and pipes globals.css through it on every build.
const config = {
    plugins: {
        '@tailwindcss/postcss': {},
    },
};

export default config;
