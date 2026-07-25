import Link from 'next/link';
import type { ReactNode } from 'react';

import { GroundToggle } from '@/components/ground-toggle';
import { Instruments } from '@/components/instruments';
import { MotionProvider } from '@/components/motion-provider';
import { Paper } from '@/components/paper';
import { PeerCursors } from '@/components/peer-cursors';
import { PresenceProvider } from '@/components/presence-provider';
import { site } from '@/content/site';

/* Every page's chrome. Pages render their sections and nothing else —
   no <main>, no header, no footer, one <h1>.

   There is no navigation. The site is one scroll and five project pages;
   a nav bar would be furniture standing in front of a very short room.
   What is fixed instead: the wordmark, which is also the way home, and
   the ground toggle. */
export const Shell = ({ children }: { children: ReactNode }) => (
    <MotionProvider>
        <Paper />
        <PresenceProvider>
            <a
                href="#main"
                className="type-label sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4 focus-visible:z-50 focus-visible:bg-ground focus-visible:px-3 focus-visible:py-2"
            >
                skip to content
            </a>

            <Link
                href="/"
                className="type-label fixed top-5 left-5 z-50 text-dim transition-colors duration-200 hover:text-type sm:top-8 sm:left-8"
            >
                {site.wordmark}
            </Link>

            <main id="main" className="mx-auto w-full max-w-5xl px-5 sm:px-8">
                {children}
            </main>

            <footer className="mx-auto w-full max-w-5xl px-5 pt-24 pb-16 sm:px-8">
                <div className="border-t border-hair/15 pt-6">
                    <Instruments />
                    <p className="type-label mt-5 text-dim">
                        made in {site.location}. no cookies, no analytics.
                    </p>
                </div>
            </footer>

            <PeerCursors />
            <GroundToggle />
        </PresenceProvider>
    </MotionProvider>
);
