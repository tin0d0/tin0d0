'use client';

import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

// One wrapper so every `motion` descendant honours prefers-reduced-motion
// without a per-component check. Components that need a *structurally*
// different reduced-motion path (the conductor, parallax, the starfield)
// still call useReducedMotion themselves — this only neutralises
// transform and layout animations.
export const SkyMotionConfig = ({ children }: { children: ReactNode }) => (
    <MotionConfig reducedMotion="user">{children}</MotionConfig>
);
