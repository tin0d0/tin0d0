'use client';

/* One pointer listener for the whole page, and one rAF loop.

   Four separate physics effects want to know where the cursor is and
   want a frame tick. Each registering its own `pointermove` handler and
   its own `requestAnimationFrame` would mean four listeners firing on
   every mouse move and four loops competing to write transforms in
   arbitrary order. This is a single source for both.

   The loop only runs while something is subscribed, and stops itself
   when the last subscriber leaves. */

export const pointer = { x: -99999, y: -99999, inside: false };

type Tick = (dt: number) => void;

const ticks = new Set<Tick>();
let frame = 0;
let last = 0;
let listening = false;

const onMove = (event: PointerEvent) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.inside = true;
};

const onLeave = () => {
    pointer.inside = false;
    // Parked far off-canvas rather than at 0,0 — otherwise every effect
    // would read the top-left corner as "the cursor is here" and lurch
    // toward it the moment the mouse leaves the window.
    pointer.x = -99999;
    pointer.y = -99999;
};

const run = (now: number) => {
    // Clamped so a backgrounded tab returning after ten seconds does not
    // hand every integrator one enormous timestep and explode it.
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    for (const tick of ticks) tick(dt);
    frame = ticks.size > 0 ? requestAnimationFrame(run) : 0;
};

export const subscribe = (tick: Tick): (() => void) => {
    if (!listening) {
        window.addEventListener('pointermove', onMove, { passive: true });
        document.addEventListener('pointerleave', onLeave);
        window.addEventListener('blur', onLeave);
        listening = true;
    }
    ticks.add(tick);
    if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(run);
    }
    return () => {
        ticks.delete(tick);
        if (ticks.size === 0 && frame) {
            cancelAnimationFrame(frame);
            frame = 0;
        }
    };
};

/* Tracks whether an element is worth animating.

   Both framings of the hero orbit are always mounted — one is
   `hidden lg:block`, the other `lg:hidden` — and `display: none` does
   NOT stop a requestAnimationFrame loop. Without this gate the page runs
   two complete physics simulations at all times and throws half of the
   work at a drawing nobody can see.

   An IntersectionObserver covers both cases at once: a `display: none`
   element never intersects, and neither does one scrolled off screen, so
   the hero stops simulating entirely once you have scrolled past it. */
export const observeVisibility = (
    element: Element,
    box: { value: boolean },
): (() => void) => {
    const observer = new IntersectionObserver(
        (entries) => {
            box.value = entries[entries.length - 1]?.isIntersecting ?? false;
        },
        // A little slack so the drawing is already live by the time it
        // scrolls into view rather than starting cold on screen.
        { rootMargin: '150px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
};

/* Scroll and resize, for anything caching a geometry read.

   `getScreenCTM()` forces a synchronous layout. Calling it every frame —
   per effect, per instance — is one of the more reliable ways to make a
   page feel heavy for no visible benefit. The matrix only changes when
   the page scrolls or resizes, so cache it and invalidate here. */
export const onLayoutChange = (callback: () => void): (() => void) => {
    window.addEventListener('scroll', callback, { passive: true });
    window.addEventListener('resize', callback, { passive: true });
    return () => {
        window.removeEventListener('scroll', callback);
        window.removeEventListener('resize', callback);
    };
};

/** Physics is for pointers that hover and users who want motion. Touch
 *  has no hover position to react to, and a spring is still motion. */
export const wantsPhysics = (): boolean =>
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Critically-damped-ish spring step. Returns the new [value, velocity].
 *  Stiffness and damping are per-second, so behaviour is frame-rate
 *  independent — the same flick feels the same on 60Hz and 120Hz. */
export const spring = (
    value: number,
    velocity: number,
    target: number,
    dt: number,
    stiffness = 170,
    damping = 22,
): [number, number] => {
    const acceleration = (target - value) * stiffness - velocity * damping;
    const nextVelocity = velocity + acceleration * dt;
    return [value + nextVelocity * dt, nextVelocity];
};
