<div align="center">

# `tin0d0`

**Maker of things** · Detroit, Michigan · `42.3314 N · 83.0458 W`

I make things and put them on the internet.

<a href="https://tinodore.io"><img alt="tinodore.io" src="https://img.shields.io/badge/tinodore.io-f37d59?style=flat-square&logoColor=3b2318" /></a>
<a href="https://github.com/tin0d0"><img alt="GitHub" src="https://img.shields.io/badge/@tin0d0-faca78?style=flat-square&logo=github&logoColor=3b2318" /></a>
<a href="https://x.com/tin0d0"><img alt="X" src="https://img.shields.io/badge/@tin0d0-68c7c1?style=flat-square&logo=x&logoColor=3b2318" /></a>
<a href="https://tiktok.com/@tin0d0"><img alt="TikTok" src="https://img.shields.io/badge/@tin0d0-dd5341?style=flat-square&logo=tiktok&logoColor=f9e9cb" /></a>

</div>

---

Mostly TypeScript, React and Cloudflare Workers. Mostly things I wanted to
exist and could not find — a bad way to pick a market and a very good way to
stay interested.

A few of them grew up and moved out onto their own domains. Those are the ones
on the shelf below. Go and press the buttons.

## The shelf

```
                                                ROTH
                                          ..... *
                LOCAL UNIVERSE ...........       ....
                    (*)......                       ...
                ....   ....                           ...
             ....         .....                          ...
          ....                ....              ........... *
       (o).                      .(·)............ HUMMINGBIRDS
      DEMOTEK                    ODYSSEY

      (*) mag 5      (o) mag 4      (·) mag 3       *  mag 1
```

| Star                                                       | What it is                                                                                                                                                | Role           | Status      |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ----------- |
| **[Local Universe](https://localuniverse.io)**             | The multiplayer layer of the internet — proximity voice, live cursors, and comments anchored to anything on the page. Works on sites nobody built it for. | Founder & CEO  | ◉ In flight |
| **[Demotek](https://demotek.com)**                         | Estimating and takeoff for demolition contractors. Measure plans in the browser, price against real assemblies, ship a branded proposal the same day.     | Founder & CEO  | ◉ In flight |
| **[Roth Calculator](https://investing-helper.vercel.app)** | Should you convert, or not. A real maths question with a real answer, and no email gate in front of it.                                                   | Solo           | ◉ In flight |
| **[Hummingbirds Farm](https://hummingbirds.farm)**         | The web presence for a one-and-a-half acre no-till farm. What is growing, how it is grown, which market to find it at.                                    | Design & build | ◉ In flight |
| **Odyssey**                                                | Gaming clips, one thumb at a time. A vertical swipe-through feed that threw the thumbnail grid away. Ran for a couple of years.                           | Solo           | ○ Retired   |

> **Local Universe** is the longest-running thing here — 50,000+ people and
> 20,000+ sites connected.

## Instruments

**Close orbit** — the ones I reach for without thinking.

`TypeScript` strict, no `any`, most days · `C++` when it has to be fast and
close to the metal · `Rust` when it has to be fast and I want to sleep at
night · `Python` scripts, data, anything I want working in ten minutes

**Outer orbit** — everything the above gets built into.

`React` with as little state as I can get away with · `Cloudflare Workers`
no cold starts, global by default · `Postgres` no ORM, the SQL is the
interesting part · `Redis` caches, queues, anything that should not touch
disk · `Kafka` when events need a log rather than a delivery · `Tailwind`
tokens first, arbitrary values when the design earns it

## Flight log

|                     |                                                                   |
| ------------------- | ----------------------------------------------------------------- |
| **2018** — Ignition | Started shipping web software for a living.                       |
| **2021** — Staging  | Went full-stack TypeScript and never went back.                   |
| **2024** — Orbit    | Moved everything onto Workers. No cold starts, global by default. |
| **2026** — Now      | A small fleet of things, all flown solo.                          |

<div align="center">

**Making since** `2018` · **Things shipped** `5` · **Language** `TypeScript` ·
**Based in** `DET`

</div>

---

<details>
<summary><b>About this repository</b></summary>

<br />

This is both my profile README and the source of [tinodore.io](https://tinodore.io) —
the site the shelf above is drawn from. The constellation is not decoration; it
is generated from the same `star: { x, y }` coordinates the live site renders.

```
apps/web                     Next.js 15 — the site itself
packages/ui                  shared primitives
packages/eslint-config       shared lint rules
packages/typescript-config   shared tsconfig base
```

```bash
pnpm install
pnpm dev          # → http://localhost:3000
pnpm typecheck
pnpm build
```

Conventions — naming, enums, error handling, component structure — live in
[`CLAUDE.md`](./CLAUDE.md). Pre-commit hooks are in
[`lefthook.yml`](./lefthook.yml); run `pnpm exec lefthook install` after the
first install to wire them up.

</details>

<div align="center">
<sub><code>TDR-1</code> · say hello — <a href="mailto:tinodore@gmail.com">tinodore@gmail.com</a></sub>
</div>
