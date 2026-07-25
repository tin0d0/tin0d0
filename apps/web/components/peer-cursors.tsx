'use client';

import { motion, AnimatePresence } from 'motion/react';

import { usePresenceContext } from '@/components/presence-provider';

/* Everyone else who is on the page, drawn in the same language as the
   diagrams: a hairline ring and nothing else.

   No name, no colour, no label — partly because there is nothing to
   label them with (visitors are anonymous all the way down), and partly
   because a coloured pointer with a nametag would be the loudest thing
   on a site made entirely of 0.75px lines.

   The ring eases toward its target rather than jumping. Cursor frames
   arrive at 20Hz, and interpolating between them is the difference
   between a presence and a stutter. */
export const PeerCursors = () => {
    const { peers } = usePresenceContext();

    return (
        <div
            aria-hidden
            className="pointer-events-none fixed inset-0 z-40 hidden motion-safe:[@media(pointer:fine)]:block"
        >
            <AnimatePresence>
                {peers.map((peer) => (
                    <motion.div
                        key={peer.sessionId}
                        className="absolute top-0 left-0 text-hair"
                        initial={{ opacity: 0, scale: 0.4 }}
                        animate={{
                            opacity: 1,
                            scale: 1,
                            // Percentages, because the frame carries
                            // normalised coordinates — a peer on a 4K
                            // monitor has to land in the same PLACE on a
                            // phone, not at the same pixel.
                            left: `${peer.x * 100}%`,
                            top: `${peer.y * 100}%`,
                        }}
                        exit={{ opacity: 0, scale: 0.4 }}
                        transition={{
                            left: {
                                type: 'spring',
                                stiffness: 260,
                                damping: 30,
                            },
                            top: {
                                type: 'spring',
                                stiffness: 260,
                                damping: 30,
                            },
                            opacity: { duration: 0.25 },
                            scale: { duration: 0.25 },
                        }}
                    >
                        <svg
                            viewBox="0 0 24 24"
                            className="size-6 -translate-x-1/2 -translate-y-1/2 overflow-visible"
                            fill="none"
                        >
                            <circle
                                className="hair-anchor"
                                cx="12"
                                cy="12"
                                r="6"
                                strokeWidth="0.75"
                            />
                            <circle
                                className="hair-scaffold"
                                cx="12"
                                cy="12"
                                r="11"
                                strokeWidth="0.75"
                            />
                        </svg>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};
