'use client';

import { useEffect } from 'react';

import {
    applyGround,
    hasStoredGround,
    readGround,
    writeGround,
} from '@/lib/theme';

/* Keeps following the system until the visitor overrides it.

   The inline head script picks the ground once, before first paint. That
   alone means a page open across a macOS sunset auto-switch — or anyone
   flipping appearance in another window — sits on the wrong ground until
   a reload. Following live keeps "defaults to your system" true for as
   long as the visitor has not said otherwise.

   `applyGround` rather than `writeGround` on purpose: following the
   system must not record a preference, or the first sunset would
   silently pin the site forever. */
const useFollowSystemGround = () => {
    useEffect(() => {
        const query = window.matchMedia('(prefers-color-scheme: dark)');
        const follow = () => {
            if (hasStoredGround()) return;
            applyGround(query.matches ? 'ink' : 'paper');
        };
        query.addEventListener('change', follow);
        return () => query.removeEventListener('change', follow);
    }, []);
};

/* Paper ⇄ ink.

   Deliberately holds no React state. The glyph's appearance is driven
   entirely by the scope class on <html> via CSS, which means there is
   nothing for the server and client to disagree about — no hydration
   mismatch, no flash, no state to sync. The button only ever writes.

   The label is written to be true in both directions for the same
   reason: a label that changed with the theme would need state. */
export const GroundToggle = () => {
    useFollowSystemGround();

    return (
        <button
            type="button"
            aria-label="switch between paper and ink"
            title="switch between paper and ink"
            onClick={() =>
                writeGround(readGround() === 'ink' ? 'paper' : 'ink')
            }
            className="group fixed right-5 bottom-5 z-50 grid size-9 place-items-center rounded-full text-hair transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] hover:scale-110 active:scale-95 sm:right-8 sm:bottom-8"
        >
            <svg viewBox="0 0 20 20" className="size-5" fill="none">
                <circle
                    className="hair-structure transition-[stroke-opacity] duration-300 group-hover:[stroke-opacity:var(--hair-anchor)]"
                    cx="10"
                    cy="10"
                    r="7"
                    strokeWidth="0.75"
                />
                {/* The terminator. One half-disc that swings 180° when
                    the ground flips — a moon phase, not a sun/moon icon
                    pair. */}
                <path
                    className="ground-terminator"
                    d="M10 3 A7 7 0 0 0 10 17 Z"
                    fill="currentColor"
                    fillOpacity="var(--hair-anchor)"
                />
            </svg>
        </button>
    );
};
