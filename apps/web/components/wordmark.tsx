'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';

import { subscribe, wantsPhysics } from '@/lib/pointer';
import { site } from '@/content/site';

/* The wordmark, and the site's best joke — now with somewhere to fall.

   `tin0d0` already contains two zeros, which are already circles, which
   are already the shape every diagram here is built around. Hovering
   turns them into the focal dot. Dragging one pulls it out of the word
   entirely, and it drops, bounces off the floor and rolls to a stop.

   The letters are split at render rather than the zeros being hard-coded
   to indices 3 and 5, so changing the wordmark cannot silently break
   either effect. */

const GRAVITY = 2600; // px/s²
const BOUNCE = 0.55; // energy kept on a floor hit
const WALL = 0.6;
const FRICTION = 0.86; // horizontal damping per floor contact
const DRAG_THRESHOLD = 4; // px of travel before it counts as a pull, not a click

type Body = {
    id: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
};

export const Wordmark = () => {
    const [dropped, setDropped] = useState<Body[]>([]);
    const bodies = useRef<Body[]>([]);
    const nodes = useRef(new Map<number, HTMLElement>());
    const running = useRef<(() => void) | null>(null);

    // Physics runs only while something is falling, and shuts itself off
    // once every body is asleep.
    useEffect(() => {
        if (dropped.length === 0 || !wantsPhysics()) return;
        if (running.current) return;

        running.current = subscribe((dt) => {
            let awake = false;
            for (const body of bodies.current) {
                body.vy += GRAVITY * dt;
                body.x += body.vx * dt;
                body.y += body.vy * dt;

                const floor = window.innerHeight - body.size;
                if (body.y > floor) {
                    body.y = floor;
                    body.vy *= -BOUNCE;
                    body.vx *= FRICTION;
                    // Below this the bounce is visually indistinguishable
                    // from jitter, so it is snapped to rest instead.
                    if (Math.abs(body.vy) < 40) body.vy = 0;
                }
                const right = window.innerWidth - body.size;
                if (body.x < 0) {
                    body.x = 0;
                    body.vx *= -WALL;
                }
                if (body.x > right) {
                    body.x = right;
                    body.vx *= -WALL;
                }

                if (Math.abs(body.vy) > 1 || Math.abs(body.vx) > 1)
                    awake = true;
                const node = nodes.current.get(body.id);
                if (node)
                    node.style.transform = `translate3d(${body.x.toFixed(1)}px, ${body.y.toFixed(1)}px, 0)`;
            }
            if (!awake && running.current) {
                running.current();
                running.current = null;
            }
        });

        return () => {
            running.current?.();
            running.current = null;
        };
    }, [dropped.length]);

    /* Pull-vs-click. A plain click has to keep working as the home link,
       so a zero only detaches once the pointer has actually travelled —
       and only then is the click suppressed. Without the threshold the
       wordmark would either stop being a link or shed letters every time
       someone clicked it. */
    const startPull = (event: React.PointerEvent<HTMLSpanElement>) => {
        if (!wantsPhysics()) return;
        const span = event.currentTarget;
        const startX = event.clientX;
        const startY = event.clientY;
        let last = { x: startX, y: startY, t: performance.now() };
        let pulled = false;

        const move = (moveEvent: PointerEvent) => {
            const dx = moveEvent.clientX - startX;
            const dy = moveEvent.clientY - startY;
            if (!pulled && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;

            if (!pulled) {
                pulled = true;
                const rect = span.getBoundingClientRect();
                const id = Date.now() + Math.round(rect.left);
                const body: Body = {
                    id,
                    x: rect.left,
                    y: rect.top,
                    vx: 0,
                    vy: 0,
                    size: rect.width,
                };
                bodies.current = [...bodies.current, body];
                setDropped((current) => [...current, body]);
                // The source letter keeps its box so the word does not
                // reflow and shove the rest of the wordmark sideways.
                span.style.visibility = 'hidden';
            }

            const body = bodies.current[bodies.current.length - 1];
            if (!body) return;
            const now = performance.now();
            const dt = Math.max((now - last.t) / 1000, 1 / 240);
            body.vx = (moveEvent.clientX - last.x) / dt;
            body.vy = (moveEvent.clientY - last.y) / dt;
            body.x += moveEvent.clientX - last.x;
            body.y += moveEvent.clientY - last.y;
            last = { x: moveEvent.clientX, y: moveEvent.clientY, t: now };
        };

        const up = () => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', up);
            if (!pulled) return;
            // Swallow the click that follows this pointerup, so pulling a
            // letter does not also navigate home.
            const swallow = (clickEvent: MouseEvent) => {
                clickEvent.preventDefault();
                clickEvent.stopPropagation();
            };
            window.addEventListener('click', swallow, {
                capture: true,
                once: true,
            });
        };

        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
    };

    return (
        <>
            <Link
                href="/"
                aria-label={`${site.wordmark} — home`}
                className="group/mark type-label fixed top-5 left-5 z-50 text-dim transition-colors duration-200 hover:text-type sm:top-8 sm:left-8"
            >
                <span className="sr-only">{site.wordmark}</span>

                {[...site.wordmark].map((character, index) =>
                    character === '0' ? (
                        <span
                            key={index}
                            aria-hidden
                            className="wordmark-zero cursor-grab active:cursor-grabbing"
                            onPointerDown={startPull}
                            onDragStart={(event) => event.preventDefault()}
                            style={
                                {
                                    '--zero-delay': `${index * 45}ms`,
                                } as CSSProperties
                            }
                        >
                            {character}
                        </span>
                    ) : (
                        <span key={index} aria-hidden>
                            {character}
                        </span>
                    ),
                )}
            </Link>

            {/* The fallen. Fixed-position and decorative — they carry no
                meaning the visually-hidden wordmark above has not already
                given a screen reader. */}
            {dropped.map((body) => (
                <span
                    key={body.id}
                    aria-hidden
                    ref={(node) => {
                        if (node) nodes.current.set(body.id, node);
                        else nodes.current.delete(body.id);
                    }}
                    className="type-label pointer-events-none fixed top-0 left-0 z-50 text-type"
                    style={{
                        transform: `translate3d(${body.x}px, ${body.y}px, 0)`,
                    }}
                >
                    0
                </span>
            ))}
        </>
    );
};
