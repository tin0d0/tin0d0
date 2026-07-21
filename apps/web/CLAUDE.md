# Personal site — `apps/web`

Rules for the Next.js site at `tinodore.io`. The root `CLAUDE.md` conventions
still apply. This file is the source of truth for the site's design language —
follow it for every new page, section, or component so the site stays one
system.

## What this site is

A shelf of things Tino has built, each linking out to its own domain. It is
**not** a portfolio in the "hire me" sense — there are no case studies, no
availability banner, and no call to action beyond "go and use the thing." Copy
that starts pitching is wrong for this site regardless of how well it reads.

## The solar-poster design language

The whole site is one **1970s screen-printed space poster**: warm cream paper,
five inks, chunky extended type, and hard-edged shapes with no depth. Reference
feel: JPL's "Visions of the Future" series and 70s travel posters.

### Foundations

- **One continuous fixed canvas** (`components/sky/sky-conductor.tsx`) paints
  the paper, the ink bloom, the vignette and the grain. Sections are
  **transparent** — never give a section wrapper a background; the paper must
  show through.
- **Warm interlude**: a section marked `data-warm className="on-brown"` floods
  the whole canvas brown while it is on screen. `data-warm` drives the
  conductor's scroll ramp; `.on-brown` re-declares the tokens so the same
  components read light-on-dark. Both are required — they are independent
  mechanisms on one element.
- **Palette pin**: `.solar` (in `app/globals.css`) declares every colour
  variable the site uses, and `SkyShell` puts it on the wrapper. It is
  load-bearing: drop it and `bg-primary` silently falls back to `@tin0d0/ui`'s
  near-black default. Components stay **token-only — never `dark:` variants**.
- **Phantom classes**: `@tin0d0/ui` ships only the shadcn token set. The
  `surface` / `on-surface` / `outline` ladder is declared in this app's own
  `@theme` block. A `--color-*` that is not in that block produces **no CSS at
  all** — `text-on-surface` would just inherit, which looks almost right and is
  very hard to spot. Add the token to `@theme` first.
- **No horizontal overflow, ever**: `html, body { overflow-x: clip }`. Never
  `hidden` — that creates a scroll container and kills every `position: sticky`.

### Palette

Five inks and nothing else. `content/types.ts` is the only place they are
listed, as raw hex by design: the same ink has to read identically on cream, on
a panel, and inside the brown interlude, so it bypasses the token system.

```
coral #f37d59 · red #dd5341 · teal #68c7c1 · brown #764838 · apricot #faca78
paper #f9e9cb · ink #3b2318
```

- **Never set type on the red or the brown** at label sizes — neither ink nor
  cream clears 4.5:1 on them. `inkOn(color)` picks the readable text colour
  from luminance; filled surfaces default to **coral**, not the primary red.
- No project may be coloured brown: that is also the interlude ground, and a
  disc must never be the same colour as what it sits on.

### Type

One family, `Archivo`, variable on **width as well as weight** — the extended
cut at heavy weights is what reads as print rather than as a UI font. Utilities
cannot reach a variable axis, so the recipes live as classes in `globals.css`.

| Role                      | Recipe                                                 |
| ------------------------- | ------------------------------------------------------ |
| Display headings          | `type-display` (wdth 112, wght 800, uppercase, tight)  |
| Small headings / wordmark | `type-display-wide` (wdth 125, wght 700, uppercase)    |
| Labels, readouts, numbers | `type-label` (JetBrains Mono, 10px, `0.18em` tracking) |
| Body copy                 | Archivo 400, `text-[15px] leading-relaxed text-pretty` |

Mono appears **only** at small sizes, so data looks like data. Headlines put
their last line in `text-primary`.

### The stripe motif

`components/sky/stripes.tsx`. Five bands running in from an edge and turning a
rounded corner as one bundle. **The geometry is the whole thing:** for the gaps
to hold their width through the turn, every arc must share one centre — a band
whose corner sits one pitch along must have a radius one pitch different. Every
radius derives from `innerRadius` so this cannot be set wrong, and that surfaces
the real constraint: **the outermost radius can never be tighter than the bundle
is thick.** To tighten the elbow overall, reduce `pitch`, never the radius.

Two framings, because `slice` cropping cannot bridge them: `desktop` (tall box
off the right edge) and `phone` (portrait, corners low, bands running the full
height behind the content). Cropping the desktop frame to phone width lands
entirely above its corners — five straight bands and no turn.

### Chrome

- **Panel** — rounded, `border-2 border-outline`, a coloured label tab across
  the top, and an **offset ink block** for lift (`shadow-[2px_2px_0_0_…]`),
  never a blur. Print has edges, not depth.
- **Pill** — the one interactive shape. Same border and offset shadow.
- **ReadoutRow** — dotted leader between label and value; that leader is what
  makes a stack of them read as a printed table.

### Motion

Primitives in `components/sky/`: `Reveal`, `TextReveal`, `ParallaxY`,
`StickyScrub`, plus Lenis and `MotionConfig reducedMotion="user"` from
`SkyShell`. House easing is `[0.2, 0, 0, 1]`; springs only for the navbar.

Rules learned the hard way — do not relearn them:

- **`useScroll()` takes no arguments for a fixed navbar.** Passing `target: ref`
  measures intersection with the viewport, which for a fixed element is
  constant, so the threshold never fires.
- **`whileInView` never fires inside an `overflow-hidden` mask** — observe the
  mask and drive the child by variant propagation.
- **No ancestor may use `overflow-hidden`** — it silently kills `position:
sticky`. Clip on the x axis only.
- **Absolute decoration against a `min-h-dvh` section falls below the fold** the
  moment the content outgrows the viewport. Make it a block, or size the section
  to it.
- Animate only `transform` / `opacity` / `clip-path`. Every effect needs a
  settled reduced-motion state and a `< lg` fallback.

### No WebGL

There is none, deliberately. The stripe motif carries the hero on its own and a
rendered planet next to it read as a second, competing idea.

`planet-scene.tsx` and `planet-disc.tsx` are still on disk but **unmounted** —
a ringed, posterised planet, kept because it took real work to get right. If it
never comes back, delete both plus `three` and `@react-three/fiber` from
`package.json`; they are the heaviest dependencies here and nothing else uses
them.

If it does come back, two things cost time the first round:

- **No backticks anywhere in `planet-scene.tsx`.** The shaders live in template
  literals; one backtick in a GLSL comment ends the string and the build fails
  with a syntax error pointing at the wrong line.
- **The fallback must fade OUT as the canvas fades in.** The canvas is
  transparent between the ring bands, so leaving the illustration underneath
  shows its ring through those gaps as a second ellipse at a different tilt —
  which reads as a rendering bug, not a fallback.

## Content

Everything editable lives in `content/` as typed modules — `projects.ts` is the
spine. Sections read from it; none of them hard-code a project. Adding a project
means adding an object and a line to `constellationLines`, nothing else.

## Page assembly

Every page wraps its sections in `SkyShell` (`components/sky/shell.tsx`): Lenis

- conductor + navbar + the "say hi" end-cap. Pass `contact={false}` where the
  ask would be redundant, and `padded={false}` where the section owns its own top
  spacing (the home hero). Pages must not render their own `<main>`, nav or
  footer. One `h1` per page; all copy server-rendered (client wrappers take
  children).
