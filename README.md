# SAERIX Portfolio

Personal site of Sérgio Alexandre, Full Stack Software Engineer, and of his electronic music project SAERIX.

**Live:** [saerix.vercel.app](https://saerix.vercel.app) · [/en](https://saerix.vercel.app/en) · [/pt-BR](https://saerix.vercel.app/pt-BR)

## What is in it

| Route | What it is |
| --- | --- |
| `/` | The studio: an ASCII eye that follows you, the work, the fronts and contact. Scroll-driven |
| `/estudio` | How the work happens: the Stockrush proof of rigour, the method, the engineering fronts, the tools and the résumé |
| `/casos/[slug]` | A product case written as problem and decision |
| `/ensaios`, `/laboratorio` | MDX writing: long-form essays and lab notes, read through a map of linked texts |
| `/saerix`, `/saerix/press-kit` | The music project and its press kit |
| `/bastidores` | Hidden: reached from the black hole in the bottom corner of the home. What gets built when nobody asked |
| `/og`, `/sitemap.xml` | Open Graph image and sitemap |

`/blog` redirects to `/laboratorio` and `/lxndr` to `/saerix`. Every route exists in English (`/en/...`) and Brazilian Portuguese (`/pt-BR/...`).

## Stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript 5.9
- Tailwind CSS 3.4
- Scenes drawn on `<canvas>` without a graphics library (a dithered ASCII renderer for the eye, the black hole and the dive into it)
- next-intl for routing and messages (`messages/en.json`, `messages/pt-BR.json`)
- MDX through `next-mdx-remote`, `gray-matter`, `reading-time` and Shiki
- pnpm, ESLint 9, Vercel and Vercel Analytics

## Running locally

Requires Node.js 20+ and pnpm. No environment variables are needed.

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `pnpm dev` | Dev server |
| `pnpm build` | Production build (also type-checks; type errors fail it) |
| `pnpm start` | Serve the production build |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | ESLint (errors fail it; warnings are tracked, see below) |

Before opening a PR: `pnpm typecheck && pnpm lint && pnpm build`.

`NEXT_PUBLIC_BASE_URL` overrides the site URL used for canonicals, the sitemap and Open Graph tags. It defaults to `https://saerix.vercel.app`.

pnpm is told not to run dependency install scripts (`allowBuilds` in `pnpm-workspace.yaml`): the build does not need them and images are served unoptimized.

## Layout

```
app/
  [locale]/            Routes, one folder per page; (studio)/ holds the home, /estudio, /casos and /bastidores
  og/                  Open Graph image
  sitemap.ts
components/
  studio/              The home and its pages (palettes, the eye, the wormhole and the dive into it)
  saerix/              The music project
  editorial/           Essays and lab notes
  shared/              Skip link, theme provider, cursor
content/               MDX: essays, lab notes
messages/              en and pt-BR strings
i18n/                  next-intl routing
lib/                   Constants and blog loaders
public/work/           Screenshots and clips of the cases
docs/                  Design direction, specs and agent docs
  archive/             Superseded notes, old screenshots and design iterations
```

`PRODUCT.md` and `DESIGN.md` hold the product and design intent. The current visual direction is in [`docs/direcao-visual-2026-12.md`](docs/direcao-visual-2026-12.md).

## Known gaps

- ESLint reports 44 warnings. Five are React Compiler advisories on code that mutates refs every frame or reads `localStorage` after mount on purpose; the rest are unused variables, `<img>` elements and similar. None blocks the build.
- The production build fetches Google Fonts and can fail once on a transient network error; a retry passes.
- There is no automated browser QA yet (viewport matrix, accessibility checks, performance budget) and no unit tests.
- Some copy is still marked `DRAFT` in the source, waiting for approval.
- Motion respects `prefers-reduced-motion`, but there is no visible pause control and no full accessibility audit.

## License

© Sérgio Alexandre. All rights reserved. The code is public to read; please do not reuse the content, design or music assets.
