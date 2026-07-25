'use client';

import { createContext, useContext, type ReactNode } from 'react';

import { usePresence, type Presence } from '@/hooks/use-presence';

/* One socket for the whole page.

   This exists because calling usePresence() in both the footer and the
   cursor layer would open two sockets, and the server counts sockets —
   so every visitor would show up as two people. The context is the
   cheapest way to make "one connection per tab" structural rather than
   a rule someone has to remember. */
const PresenceContext = createContext<Presence>({
    online: null,
    visits: null,
    peers: [],
});

export const PresenceProvider = ({ children }: { children: ReactNode }) => (
    <PresenceContext.Provider value={usePresence()}>
        {children}
    </PresenceContext.Provider>
);

export const usePresenceContext = () => useContext(PresenceContext);
