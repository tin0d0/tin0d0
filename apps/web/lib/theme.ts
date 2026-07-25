export const THEME_KEY = 'tin0d0-ground';

export type Ground = 'paper' | 'ink';

/* Runs blocking in <head>, before first paint. It has to be a string
   rather than a component because the class must already be on <html>
   when the browser paints the first frame — hydrating it later means a
   visible flash of the wrong ground on every load.

   Paper is the default for everyone. The system's colour-scheme is
   deliberately NOT consulted: this site has an intended look, and a
   visitor whose OS happens to be in dark mode should still land on the
   paper it was designed as. Ink is something you choose, not something
   your laptop chooses for you.

   Written defensively: localStorage throws outright in Safari private
   mode, and a broken toggle must never take the page down with it. */
export const THEME_SCRIPT = `(function(){try{var g=localStorage.getItem('${THEME_KEY}');document.documentElement.classList.add(g==='ink'?'ink':'paper')}catch(e){document.documentElement.classList.add('paper')}})()`;

export const readGround = (): Ground => {
    if (typeof document === 'undefined') return 'paper';
    return document.documentElement.classList.contains('ink') ? 'ink' : 'paper';
};

/** The visitor chose. The only thing that ever moves off paper. */
export const writeGround = (ground: Ground) => {
    const root = document.documentElement;
    root.classList.remove('paper', 'ink');
    root.classList.add(ground);
    try {
        localStorage.setItem(THEME_KEY, ground);
    } catch {
        // Private mode. The toggle still works for this session.
    }
};
