import type { Metadata, Viewport } from 'next';
import { Archivo, JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';

import { site } from '@/content/site';
import './globals.css';

// Archivo carries both axes we need: weight for the heavy poster
// headlines and WIDTH for the extended cut that makes them read as 1970s
// print rather than as a UI font. Body copy is the same family at normal
// width, so the whole page is one voice.
const archivo = Archivo({
    subsets: ['latin'],
    display: 'swap',
    axes: ['wdth'],
    variable: '--font-archivo',
});

// The only second face, and only ever at small sizes: designations,
// readouts, coordinates. Data should look like data.
const jetbrainsMono = JetBrains_Mono({
    subsets: ['latin'],
    display: 'swap',
    variable: '--font-jetbrains-mono',
});

const TITLE = `${site.name} — ${site.tagline}`;

export const metadata: Metadata = {
    metadataBase: new URL(site.url),
    title: {
        default: TITLE,
        template: `%s | ${site.name}`,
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
        title: TITLE,
        description: site.description,
        locale: 'en_US',
    },
    twitter: {
        card: 'summary_large_image',
        title: TITLE,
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
    // The cream, so the mobile browser chrome matches the page.
    themeColor: '#f9e9cb',
    width: 'device-width',
    initialScale: 1,
};

// The palette is pinned in `.solar` and there is no theme toggle, so no
// theme-init script has to run before paint.
const RootLayout = ({ children }: { children: ReactNode }) => (
    <html lang="en" className={`${archivo.variable} ${jetbrainsMono.variable}`}>
        <body className="bg-[#f9e9cb] text-[#3b2318] antialiased">
            {children}
        </body>
    </html>
);

export default RootLayout;
