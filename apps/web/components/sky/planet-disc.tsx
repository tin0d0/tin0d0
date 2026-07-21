'use client';

import { useReducedMotion } from 'motion/react';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

// Loaded only in the browser and only once the hero is actually on
// screen — the GPU work must never sit in front of first paint.
const PlanetScene = dynamic(() => import('./planet-scene'), { ssr: false });

// The settled state, and the only thing that ships in the SSR HTML.
// Hard-stopped conic and linear gradients give a genuinely flat,
// screen-printed disc — not a "loading" placeholder but a finished
// illustration that the canvas happens to replace.
const PlanetFallback = () => (
    <div aria-hidden className="absolute inset-0 grid place-items-center">
        {/* Ring, drawn as a rotated ellipse behind and in front is not
            possible without masking, so the fallback simplifies to a
            single ring pass — a deliberate reduction, not a bug. */}
        <div
            className="absolute aspect-square w-[92%] -rotate-[24deg] rounded-full border-[10px] border-[#68c7c1]"
            style={{ transform: 'rotate(-24deg) scaleY(0.32)' }}
        />
        <div
            className="absolute aspect-square w-[52%] overflow-hidden rounded-full border-2 border-outline"
            style={{
                background:
                    'linear-gradient(160deg, #f37d59 0%, #f37d59 22%, #faca78 22%, #faca78 44%, #dd5341 44%, #dd5341 62%, #faca78 62%, #faca78 78%, #764838 78%)',
            }}
        />
    </div>
);

const supportsWebgl = (): boolean => {
    try {
        const canvas = document.createElement('canvas');
        return Boolean(
            canvas.getContext('webgl2') ?? canvas.getContext('webgl'),
        );
    } catch {
        return false;
    }
};

export const PlanetDisc = ({ className }: { className?: string }) => {
    const ref = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion();
    const [live, setLive] = useState(false);

    useEffect(() => {
        // A rotating shader is exactly the kind of ambient motion
        // reduced-motion is asking us to drop, and on a phone it costs
        // battery for a sliver of screen. Both get the flat illustration.
        if (reduce) return;
        const wide = window.matchMedia('(min-width: 1024px)');
        if (!wide.matches || !supportsWebgl()) return;

        const node = ref.current;
        if (!node) return;
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    setLive(true);
                    observer.disconnect();
                }
            },
            { rootMargin: '200px' },
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, [reduce]);

    return (
        <div
            ref={ref}
            aria-hidden
            className={`pointer-events-none relative aspect-square select-none ${className ?? ''}`}
        >
            {/* The fallback has to FADE OUT as the canvas fades in. The
                canvas is transparent between the ring bands, so leaving
                the illustration underneath shows its ring through those
                gaps — a second ellipse at a different tilt, which reads
                as a rendering bug. */}
            <div
                className={`absolute inset-0 transition-opacity duration-700 ${
                    live ? 'opacity-0' : 'opacity-100'
                }`}
            >
                <PlanetFallback />
            </div>
            <div
                className={`absolute inset-0 transition-opacity duration-700 ${
                    live ? 'opacity-100' : 'opacity-0'
                }`}
            >
                {live ? <PlanetScene /> : null}
            </div>
        </div>
    );
};
