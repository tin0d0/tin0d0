'use client';

import { useMotionValue, useReducedMotion, useScroll } from 'motion/react';
import { useEffect, useRef } from 'react';

type Star = {
    x: number;
    /** Position in the virtual sky, which is taller than the viewport. */
    y: number;
    radius: number;
    /** 0..1 — how far away. Drives parallax rate and base brightness. */
    depth: number;
    /** Phase offset so stars twinkle out of sync. */
    phase: number;
    /** Some stars get a colour cast; most are near-white. */
    tint: string;
};

// Cream and apricot only. On the cream page these specks are the same
// value as the paper and effectively vanish; the moment the brown
// interlude floods in beneath them they become a star field. One layer,
// two readings, no second canvas.
const TINTS = ['#f9e9cb', '#faca78', '#f3a25a'] as const;

// Weighted so the field is mostly plain cream with a few warm ones — an
// evenly-mixed field reads as confetti, not sky.
const pickTint = (n: number): string => {
    if (n < 0.82) return TINTS[0];
    if (n < 0.94) return TINTS[1];
    return TINTS[2];
};

const buildStars = (width: number, height: number, count: number): Star[] =>
    Array.from({ length: count }, () => {
        const depth = Math.random();
        return {
            x: Math.random() * width,
            // The field is 1.6x the viewport so parallax drift never
            // exposes an empty edge.
            y: Math.random() * height * 1.6,
            radius: 0.35 + (1 - depth) * 1.25,
            depth,
            phase: Math.random() * Math.PI * 2,
            tint: pickTint(Math.random()),
        };
    });

// A 2D-canvas parallax star field. Deliberately not WebGL: this paints
// every frame behind the whole page, and a 2D context at this star count
// costs a fraction of a millisecond while a shader would hold a GPU
// context open for the entire session.
export const Starfield = ({ density = 1 }: { density?: number }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const reduce = useReducedMotion();
    const { scrollY } = useScroll();
    // Mirror of scrollY the rAF loop can read without re-rendering React.
    const scroll = useMotionValue(0);

    useEffect(
        () => scrollY.on('change', (v) => scroll.set(v)),
        [scrollY, scroll],
    );

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext('2d');
        if (!context) return;

        let stars: Star[] = [];
        let width = 0;
        let height = 0;
        let frame = 0;

        const resize = () => {
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * ratio);
            canvas.height = Math.floor(height * ratio);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            context.setTransform(ratio, 0, 0, ratio, 0, 0);
            // Scale count to area so a phone doesn't get a denser sky
            // than a desktop.
            const count = Math.round(((width * height) / 5200) * density);
            stars = buildStars(width, height, Math.min(count, 900));
        };

        const draw = (time: number) => {
            context.clearRect(0, 0, width, height);
            const offset = scroll.get();
            const fieldHeight = height * 1.6;

            for (const star of stars) {
                // Nearer stars (low depth) drift faster. Wrapping through
                // the taller field keeps the sky seamless forever.
                const drift = offset * (0.04 + (1 - star.depth) * 0.16);
                const y =
                    (((star.y - drift) % fieldHeight) + fieldHeight) %
                    fieldHeight;
                if (y > height + 4) continue;

                const twinkle = reduce
                    ? 1
                    : 0.62 + 0.38 * Math.sin(time * 0.0011 + star.phase);
                context.globalAlpha =
                    (0.35 + (1 - star.depth) * 0.65) * twinkle;
                context.fillStyle = star.tint;
                context.beginPath();
                context.arc(star.x, y, star.radius, 0, Math.PI * 2);
                context.fill();
            }
            context.globalAlpha = 1;
        };

        const loop = (time: number) => {
            draw(time);
            frame = requestAnimationFrame(loop);
        };

        resize();
        // Reduced motion still gets a sky — it just doesn't move or
        // twinkle, so we paint one frame and stop.
        if (reduce) draw(0);
        else frame = requestAnimationFrame(loop);

        const observer = new ResizeObserver(() => {
            resize();
            if (reduce) draw(0);
        });
        observer.observe(document.body);

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    }, [density, reduce, scroll]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden
            className="absolute inset-0 size-full"
        />
    );
};
