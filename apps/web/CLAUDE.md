# Personal site — `apps/web`

Rules for the Next.js site at `tin0d0.com`. The root `CLAUDE.md`
conventions still apply. This file is the source of truth for the site's
design language — follow it for every new page, section or component so
the site stays one system.

## What this site is

A short list of things Tino has built, each linking out to its own
domain. It is **not** a portfolio in the "hire me" sense — no case
studies, no availability banner, no call to action beyond "go and use
the thing". Copy that starts pitching is wrong here regardless of how
well it reads.

Voice: **all lowercase**, dry, understated. The lowercase lives in the
content strings, never in a CSS `text-transform` — it is the voice, not
a style.

## The design language: a technical pen drawing on paper

Hairlines on a textured ground, enormous negative space, and one small
accent dot. Space appears as an orbital _diagram_, never as an
illustration or a starfield. Reference feel: fine-liner engineering
drawings — arcs, dot trails, measurement collars, and the setting-out
lines left visible.

### Two grounds, equal status

`.paper` and `.ink` are two modes of the same design, not a light theme
with a dark afterthought. The scope class lives on `<html>`, stamped
before first paint by `THEME_SCRIPT` in `lib/theme.ts`.

**Paper is the default for everyone.** `prefers-color-scheme` is
deliberately not consulted — the site has an intended look, and a
visitor whose OS is in dark mode should still land on the paper it was
designed as. Ink is chosen from the toggle, and that choice persists.
`viewport.themeColor` is a single value for the same reason: a media
pair keys off the OS rather than off the scope class, so a dark-mode
visitor would get ink-coloured browser chrome around a cream page.

The paper ground token is `#f7f4ee`, **lighter than the cream you
actually see** — the grain multiplies over it. Move one and move the
other.

- `<html suppressHydrationWarning>` is **required** in `layout.tsx` — the
  script adds a class the server did not render, so the two markups are
  guaranteed to differ by exactly that.
- `GroundToggle` holds **no React state**. The glyph is driven by CSS off
  the scope class (`.ink .ground-terminator`). Anything else needs a
  `useEffect` to sync and reintroduces the flash.

### The three contrast tiers

Every drawn mark is `stroke: currentColor` at one of three opacities —
`hair-scaffold` (setting-out), `hair-structure` (the drawing),
`hair-anchor` (the two or three marks holding the eye). **No mark in
`components/draw/` may name a colour.** That single rule is what lets the
entire illustration set invert for free when the ground flips, and it is
why the dual ground was affordable at all.

The scaffold tier is not decoration. A drawing made only of its final
lines reads as _rendered_; the faint arcs used to find those lines are
what make it read as _drawn_. Keep them.

### Colour

Two accents, and the rule that separates them:

- **blue** `#2b6ef5` — structure. A diagram's focal point, a section
  marker.
- **orange** `#e8552a` — **only things that are alive.** The presence
  dot, and essentially nothing else. _If it does not change on its own,
  it is never orange._

### Phantom tokens

A `--color-*` used but not declared in the `@theme` block of
`globals.css` produces **no CSS at all** — `text-dim` would silently
inherit, which looks almost right and is very hard to spot. Declare in
`@theme` first, then re-declare per scope.

### Type

| Role                              | Recipe                                     |
| --------------------------------- | ------------------------------------------ |
| Prose, nav, project names         | Instrument Sans, lowercase, `-0.02em`      |
| The hero line, taglines, "copied" | `type-quiet` — Instrument Serif **italic** |
| Every number, label, timestamp    | `type-label` — Geist Mono, tabular         |

Mono labels stay **lowercase and barely tracked**. The old site set them
in `0.18em` uppercase; that was its tic, not ours.

### Layout

- `html, body { overflow-x: clip }` — never `hidden`, which creates a
  scroll container and kills every `position: sticky`.
- Diagrams are **meant** to bleed past the content column and off the
  viewport. One that fits neatly inside the text column reads as an
  illustration slotted into a layout.
- Sections are transparent. Nothing but `<Paper>` sets a background, or
  the ground stops being continuous and the page becomes a stack of
  cards.

### Motion

House easing `[0.2, 0, 0, 1]`; springs only for the draggable hero dot.
`MotionProvider` sets `reducedMotion="user"` once for the whole tree.

Rules learned the hard way — do not relearn them:

- Animate only `transform` / `opacity` / `pathLength` /
  `stroke-dashoffset`.
- **`MotionConfig` is client-only.** It lives in `motion-provider.tsx` so
  `Shell` can stay a server component.
- `whileInView` never fires inside an `overflow-hidden` mask — observe
  the mask and drive children by variant propagation.
- `prefers-reduced-motion` must leave every diagram **fully drawn**, not
  frozen half-drawn. `useReducedMotion()` is checked explicitly in
  `orbit.tsx` and `convergence.tsx` because `pathLength` is not something
  `MotionConfig` can settle on its own.

## The drawing kit

`components/draw/` is the visual identity.

- `diagram.tsx` — the `<svg>` frame plus `sampleCubic` / `radialTicks`.
  Hairlines stay hairlines via a `.diagram` descendant rule setting
  `vector-effect: non-scaling-stroke`; that property is **not inherited**,
  hence the descendant selector rather than one attribute on the `<svg>`.
- `orbit.tsx` — the hero mark. Every ellipse derives from one centre with
  the tilt easing 4° per ring: parallel ellipses look like a target, not
  an orbit.
- `convergence.tsx` — the shelf. Many curves in, one aperture, one curve
  out per project. `active` is owned by `things.tsx` and passed down, so
  hovering a row raises its curve — that correspondence is the only thing
  making the drawing informative rather than ornamental.
- `marker.tsx` — section glyphs.

Every diagram is `aria-hidden`. A screen reader gets the prose, which
says the same thing in words. If a diagram carries information the copy
does not, **the copy is what needs fixing.**

## Presence

`apps/gateway` (Cloudflare Worker + two Durable Objects) provides the
live online count, the rolling 30-day visit count, and peer cursors. See
that app's own notes for the protocol.

Client side:

- `hooks/use-presence.ts` — one socket, heartbeats, resume, backoff.
- `components/presence-provider.tsx` — **the socket is shared through
  context.** Calling `usePresence()` twice opens two sockets, and the
  server counts sockets, so every visitor would appear as two people.
- **An instrument that cannot read renders nothing.** No zeroes, no
  dashes, no "offline" pill. `online` and `visits` are `null` until the
  socket delivers a real number, and go back to `null` on disconnect. A
  gauge stuck at zero is a worse lie than an absent gauge.

Set `NEXT_PUBLIC_PRESENCE_URL` locally (see `.env.example`) or the site
points at the deployed worker, which refuses localhost by origin.

## Content

Everything editable lives in `content/` as typed modules. `projects.ts`
is the spine; sections read from it and none of them hard-code a project.
Adding a project means adding an object with the next `curve` index —
the diagram reads the count and spaces itself.

## Page assembly

Every page wraps its sections in `Shell` (`components/shell.tsx`): paper,
skip link, wordmark, `<main>`, the instrument footer, peer cursors, the
ground toggle. Pages render sections and nothing else — no `<main>`, no
header, no footer, one `<h1>` per page, all copy server-rendered.

There is deliberately **no navigation**. The site is one scroll and five
project pages; a nav bar would be furniture standing in front of a very
short room.
