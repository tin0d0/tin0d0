import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Merges class lists so a caller's className can override a component's
// defaults instead of both landing in the attribute and the cascade
// picking a winner by declaration order.
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
