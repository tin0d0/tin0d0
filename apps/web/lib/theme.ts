export const THEME_KEY = 'tin0d0-ground';

export type Ground = 'paper' | 'ink';

/* Runs blocking in <head>, before first paint. It has to be a string
   rather than a component because the class must already be on <html>
   when the browser paints the first frame — hydrating it later means a
   visible flash of the wrong ground on every load.
   Written defensively: localStorage throws outright in Safari private
   mode, and a broken toggle must never take the page down with it. */
export const THEME_SCRIPT = `(function(){try{var g=localStorage.getItem('${THEME_KEY}');if(g!=='paper'&&g!=='ink'){g=matchMedia('(prefers-color-scheme: dark)').matches?'ink':'paper'}document.documentElement.classList.add(g)}catch(e){document.documentElement.classList.add('paper')}})()`;

export const readGround = (): Ground => {
    if (typeof document === 'undefined') return 'paper';
    return document.documentElement.classList.contains('ink') ? 'ink' : 'paper';
};

/** Swaps the scope class without recording a preference. Used when
 *  following the system, which must not look like the visitor chose. */
export const applyGround = (ground: Ground) => {
    const root = document.documentElement;
    root.classList.remove('paper', 'ink');
    root.classList.add(ground);
};

/** The visitor chose. Overrides the system from here on. */
export const writeGround = (ground: Ground) => {
    applyGround(ground);
    try {
        localStorage.setItem(THEME_KEY, ground);
    } catch {
        // Private mode. The toggle still works for this session.
    }
};

/** Whether the visitor has ever overridden the system. Treats a
 *  localStorage throw as "yes" so a browser that denies storage falls
 *  back to leaving the ground alone rather than fighting the toggle. */
export const hasStoredGround = (): boolean => {
    try {
        const stored = localStorage.getItem(THEME_KEY);
        return stored === 'paper' || stored === 'ink';
    } catch {
        return true;
    }
};
