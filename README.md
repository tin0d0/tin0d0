<div align="center">

# `tin0d0`

**maker of things** · detroit, michigan

_i make things and put them on the internet._

<a href="https://tin0d0.com"><img alt="tin0d0.com" src="https://img.shields.io/badge/tin0d0.com-16150f?style=flat-square&logoColor=f1eee7" /></a>
<a href="https://github.com/tin0d0"><img alt="GitHub" src="https://img.shields.io/badge/@tin0d0-2b6ef5?style=flat-square&logo=github&logoColor=f1eee7" /></a>
<a href="https://x.com/tin0d0"><img alt="X" src="https://img.shields.io/badge/@tin0d0-8a877e?style=flat-square&logo=x&logoColor=f1eee7" /></a>
<a href="https://tiktok.com/@tin0d0"><img alt="TikTok" src="https://img.shields.io/badge/@tin0d0-e8552a?style=flat-square&logo=tiktok&logoColor=f1eee7" /></a>

</div>

---

mostly typescript, react and cloudflare workers. mostly things i wanted to
exist and could not find — a bad way to pick a market and a very good way to
stay interested.

a few of them grew up and moved out onto their own domains. those are the ones
below. go and press the buttons.

## the shelf

a lot goes in, five things come out.

```
    ·──────╮
    ·───────╮                        ╭───────── local universe
    ·────────╮                    ╭──────────── demotek
    ·─────────┤                   │
    ·─────────┼───────●───────────┼──────────── odyssey
    ·─────────┤                   │
    ·────────╯                    ╰──────────── roth calculator
    ·───────╯                        ╰───────── hummingbirds farm
    ·──────╯
```

| what                                                       | it is                                                                                                                                                     | role           | status       |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ------------ |
| **[local universe](https://localuniverse.io)**             | the multiplayer layer of the internet — proximity voice, live cursors, and comments anchored to anything on the page. works on sites nobody built it for. | founder & ceo  | up           |
| **[demotek](https://demotek.com)**                         | estimating and takeoff for demolition contractors. measure plans in the browser, price against real assemblies, ship a branded proposal the same day.     | founder & ceo  | up           |
| **[roth calculator](https://investing-helper.vercel.app)** | should you convert, or not. a real maths question with a real answer, and no email gate in front of it.                                                   | solo           | up           |
| **[hummingbirds farm](https://hummingbirds.farm)**         | the web presence for a one-and-a-half acre no-till farm. what is growing, how it is grown, which market to find it at.                                    | design & build | up           |
| **odyssey**                                                | gaming clips, one thumb at a time. a vertical swipe-through feed that threw the thumbnail grid away. ran for a couple of years.                           | solo           | switched off |

> **local universe** is the longest-running thing here — 50,000+ people and
> 20,000+ sites connected.

## what i reach for

`typescript` strict, no `any`, most days · `react` with as little state as i
can get away with · `cloudflare` workers everywhere, no cold starts ·
`postgres` no orm, the sql is the interesting part · `rust` when it has to be
fast and i want to sleep at night · `c++` when it has to be fast and close to
the metal · `python` scripts, data, anything working in ten minutes ·
`tailwind` tokens first, arbitrary values when the design earns it

---

<details>
<summary><b>about this repository</b></summary>

<br />

this is both my profile readme and the source of
[tin0d0.com](https://tin0d0.com). the site is a technical pen drawing on
paper: hairlines on a textured ground, two equal grounds (paper by day, ink by
night), and one small accent dot. the diagram above is the same convergence
figure the live site draws.

```
apps/web                     next.js 15 — the site
apps/gateway                 cloudflare worker + durable objects — live presence
packages/common              the gateway wire protocol, shared by both
packages/eslint-config       shared lint rules
packages/typescript-config   shared tsconfig base
```

the footer instruments are real: detroit's clock, the browser's own load time,
a rolling 30-day visit count, and how many people are on the page right now.
that last one comes off a websocket to `apps/gateway`, which also relays peer
cursors — anonymous hairline rings, no names, nothing stored beyond the socket.
if the gateway is down those instruments render **nothing** rather than zeroes;
a gauge stuck at zero is a worse lie than an absent gauge.

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local
cp apps/gateway/.dev.vars.example apps/gateway/.dev.vars

pnpm dev          # → http://localhost:3000, gateway on :8787
pnpm typecheck
pnpm test
pnpm build
```

conventions — naming, enums, error handling, component structure — live in
[`CLAUDE.md`](./CLAUDE.md); the site's design language is in
[`apps/web/CLAUDE.md`](./apps/web/CLAUDE.md). pre-commit hooks are in
[`lefthook.yml`](./lefthook.yml); run `pnpm exec lefthook install` after the
first install to wire them up.

</details>

<div align="center">
<sub>say hello — <a href="mailto:tinodore@gmail.com">tinodore@gmail.com</a></sub>
</div>
