import type { Metadata, Viewport } from 'next';
import {
    Geist_Mono,
    Instrument_Sans,
    Instrument_Serif,
} from 'next/font/google';
import type { ReactNode } from 'react';

import { site } from '@/content/site';
import { THEME_SCRIPT } from '@/lib/theme';
import './globals.css';

// Three families, one job each. Instrument Sans and Serif are the same
// foundry and are drawn to sit together, which is why the italic can
// carry a whole line without looking pasted in from another site.
const instrumentSans = Instrument_Sans({
    subsets: ['latin'],
    display: 'swap',
    variable: '--font-instrument-sans',
});

// Italic only, and only for the lines that matter — the hero sentence,
// project taglines, the copy confirmation. Never a paragraph.
const instrumentSerif = Instrument_Serif({
    subsets: ['latin'],
    weight: '400',
    style: ['normal', 'italic'],
    display: 'swap',
    variable: '--font-instrument-serif',
});

// Every number on the site: the clock, the counts, the load time. Set
// tabular so a ticking digit never reflows the line it sits on.
const geistMono = Geist_Mono({
    subsets: ['latin'],
    display: 'swap',
    variable: '--font-geist-mono',
});

export const metadata: Metadata = {
    metadataBase: new URL(site.url),
    title: {
        default: `${site.name} — ${site.tagline}`,
        template: `%s · ${site.name}`,
    },
    description: site.description,
    applicationName: site.name,
    authors: [{ name: site.name, url: site.url }],
    creator: site.name,
    publisher: site.name,
    referrer: 'origin-when-cross-origin',
    alternates: { canonical: '/' },
    openGraph: {
        type: 'website',
        url: site.url,
        siteName: site.name,
        title: `${site.name} — ${site.tagline}`,
        description: site.description,
        locale: 'en_US',
    },
    twitter: {
        card: 'summary_large_image',
        title: `${site.name} — ${site.tagline}`,
        description: site.description,
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
        },
    },
};

export const viewport: Viewport = {
    // Paper, unconditionally. A prefers-color-scheme pair would key off
    // the OS rather than off the scope class the site actually uses —
    // and since everyone now lands on paper regardless of their OS, a
    // dark-mode visitor would get ink-coloured browser chrome wrapped
    // around a cream page.
    themeColor: '#f1eee7',
    width: 'device-width',
    initialScale: 1,
};

// `suppressHydrationWarning` on <html> is required, not optional: the
// theme script below stamps a class onto it before React ever runs, so
// server and client markup are guaranteed to differ by exactly that
// class. Suppressing here is scoped to this one element.
const RootLayout = ({ children }: { children: ReactNode }) => (
    <html
        lang="en"
        suppressHydrationWarning
        className={`${instrumentSans.variable} ${instrumentSerif.variable} ${geistMono.variable}`}
    >
        <head>
            <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        </head>
        <body>{children}</body>
    </html>
);

export default RootLayout;
