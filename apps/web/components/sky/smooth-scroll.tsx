'use client';

import Lenis from 'lenis';
import { useEffect } from 'react';

// Lenis animates the native scrollTop rather than transforming a wrapper,
// so position: sticky and motion's useScroll keep working untouched —
// which is what lets StickyScrub stay naive. Renders nothing; mounted by
// the shell.
export const SmoothScroll = () => {
    useEffect(() => {
        // Smoothing is the opposite of what a reduced-motion visitor
        // asked for: bail entirely rather than tune it down.
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
            return;

        const lenis = new Lenis({
            lerp: 0.1,
            anchors: true,
            // Leave touch scrolling native — synced touch feels laggy on
            // iOS and breaks pull-to-refresh.
            syncTouch: false,
            autoRaf: true,
        });

        return () => lenis.destroy();
    }, []);

    return null;
};
