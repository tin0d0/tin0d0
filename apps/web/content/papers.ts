/* Papers. Each one is archived on zenodo, which is the citable copy —
   the pdf here is a convenience so nobody has to click through a
   repository page to read it. If the two ever disagree, the doi wins. */

export type Paper = {
    /** Short lowercase name for the row. The real titles run to two
     *  lines of subtitle each, which is fine in a paper and wrong here. */
    name: string;
    /** The title exactly as published, for structured data and the
     *  hover title. Not lowercased: it is a citation, not copy. */
    title: string;
    topics: string;
    doi: string;
    /** Filename in public/papers. */
    pdf: string;
    published: string;
};

export const papers: readonly Paper[] = [
    {
        name: 'machine-verified quantum gravity bounds',
        title: 'Machine-Verified Non-Perturbative Quantum Gravity Bounds from the S-Matrix Bootstrap: Unconditional Spinning 4D Theorems, the Black-Hole Weak Gravity Conjecture, Spinning Kerr Ringdowns, and DESI Cosmology',
        topics: 's-matrix bootstrap · weak gravity · kerr ringdowns',
        doi: '10.5281/zenodo.24944450',
        pdf: 'dore-2026-quantum-gravity-bounds.pdf',
        published: '2026-12-07',
    },
    {
        name: 'cosmic causality cages',
        title: 'Machine-Verified Cosmological Causality Cages and Forensic Anatomy of the DESI Apparent Phantom Signal: Conformal Gravity, Interacting Dark Energy, and Supernova Catalog Systematics',
        topics: 'dark energy · desi · supernova systematics',
        doi: '10.5281/zenodo.24980550',
        pdf: 'dore-2026-cosmic-causality-cage.pdf',
        published: '2026-12-08',
    },
    {
        name: 'the quantum gravity frontier',
        title: 'The Quantum Gravity Frontier in Lean 4: Extremal Kerr Horizon Singularities, Stacked GWTC-5.0 Ringdown Bounds, Universal All-D >= 6 Unconditional Gravity, 1-Loop N=8 Obstructions, and the D=10 String-Theory Corner',
        topics: 'black holes · gwtc-5.0 · string theory',
        doi: '10.5281/zenodo.24980705',
        pdf: 'dore-2026-quantum-gravity-frontier.pdf',
        published: '2026-12-08',
    },
] as const;

/* One repo backs all three: the lean proofs, the verification scripts
   and the pinned data. Linked once under the list, not per row. */
export const proofs = {
    label: 'lean proofs & data',
    href: 'https://github.com/tin0d0/grav-smatrix-bootstrap-lean',
} as const;

export const doiUrl = (doi: string) => `https://doi.org/${doi}`;
