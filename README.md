# Shivam Kumar — Portfolio

An immersive, fully static portfolio: Next.js 16 (static export) + a single custom three.js scene.
Every fact on the site comes from one file, **`src/content/site.ts`**, and was verified against a
source (GitHub, arXiv, Google Scholar, the conference site) on 7 Dec 2026.

## Run

```bash
npm install
npm run dev            # http://localhost:3000 — shows dashed "TO ADD" notes for missing content
npm run build          # static site in ./out (placeholders hidden)
npx serve out -l 4173  # preview the production build
```

## Test

```bash
npm run build
npx playwright install chromium   # once
npm run test:e2e                  # 30 tests: desktop (real GPU → 3D gallery) + mobile (software WebGL → fallback)
node scripts/screenshots.mjs      # with the preview server running → docs/screenshots/
```

The suite checks: console errors and failed requests on every page, all sections and case studies,
intro skip, nav and active state, work filters and client-side navigation, keyboard use (skip link,
guide dialog, Escape), reduced motion, no-WebGL fallback, WebGL on a hardware GPU, horizontal
overflow, link attributes, CV link, SEO files, structured data, and that GitHub/arXiv/DOI/conference
links resolve. It also asserts that unverified research metrics and dev placeholders never ship.

## Deploy

The build output is plain static files — no Node server in production.

- **Vercel / Netlify / Cloudflare Pages:** build command `npm run build`, output directory `out`.
- **GitHub Pages:** publish `out/`.
- Set **`NEXT_PUBLIC_SITE_URL`** (e.g. `https://shivamkumar.dev`) at build time. It drives canonical URLs,
  the sitemap, robots.txt and Open Graph URLs. Without it they point at `http://localhost:3000`.

`npm run build` runs `scripts/flatten-rsc.mjs` afterwards. It works around a Next 16 static-export layout
mismatch that otherwise makes link prefetches 404. Delete it once Next writes those files itself.

## Add images

Every place that shows imagery has an empty **image slot** until you fill it:

- Gallery screen covers: put `public/work/<slug>/cover.jpg` (1600×1000) and set `cover: '/work/<slug>/cover.jpg'` on the project in `site.ts`.
- Case-study screenshots: `public/work/<slug>/01.jpg … 03.jpg`, then `media: ['/work/<slug>/01.jpg', …]`.
- Venture cards use the project's `cover`.

## Edit content

Everything lives in `src/content/site.ts`: profile and links, education, research, open-source
contributions, experience, ventures and the seven case studies. Add a new upstream PR at the top
of `contributions`; it appears in the timeline, the Kubeflow case study and the guide automatically.
Each entry has a `missing` list; delete items as you fill them in.

## Architecture

```
src/
  content/site.ts          single source of truth (typed, with source notes)
  app/
    layout.tsx             fonts (self-hosted), metadata, Person JSON-LD, scene, nav, guide
    page.tsx               home: hero, work, research, open source, experience, ventures, about, contact
    work/[slug]/page.tsx   7 statically generated case studies (+ ScholarlyArticle JSON-LD)
    sitemap.ts robots.ts opengraph-image.tsx icon.svg not-found.tsx
    globals.css            the whole visual system
  components/
    field.ts               three.js scene: N nodes × 4 GPU-morphed formations, dust bokeh, pointer "query", edge packets
    glass.ts               swirl background shader + liquid-glass refraction (scene → render target → glass pass)
    gallery.ts             liquid-glass project screens orbiting an iridescent spine, scroll-driven; cover slots
    SmoothScroll.tsx       inertial wheel scrolling on top of native scroll (off for touch / reduced motion)
    WorkGallery.tsx        HUD over the pinned gallery: filters, "Ask me anything…", project index, details
    Scene.tsx              lazy-loads field.ts when idle; binds sections (data-formation / data-dim / data-place)
    Intro.tsx              glyph-dome loader with counter and burst; scramble.ts: decode text effect
    Nav.tsx Intro.tsx Guide.tsx guide-data.ts WorkIndex.tsx Reveal.tsx CopyEmail.tsx bits.tsx
scripts/                   flatten-rsc.mjs, screenshots.mjs
tests/site.spec.ts         Playwright suite
docs/                      DESIGN.md, reference/ (Active Theory captures), screenshots/
```

**Dependencies:** `next`, `react`, `react-dom`, `three`. Dev: TypeScript, Playwright, `serve`.
R3F, drei, postprocessing, framer-motion, Tailwind, EmailJS and form libraries were removed. The scene
is one shader pair, so raw three.js is smaller, and motion is CSS + IntersectionObserver.

**Performance:** three.js loads only after the page is idle and only with hardware WebGL. An inline probe
in `<head>` decides this before first paint, so the WebGL-only layout (the pinned gallery) never shifts
anchors. Software renderers (SwiftShader, llvmpipe) get the editorial work index and the CSS atmosphere. The scene is 2 draw calls, DPR is
capped at 1.5, and the node count drops on phones and low-core machines. Under reduced motion it draws
only when something changes. Fonts are self-hosted via `next/font`, and the portrait is a 14 KB WebP.

**Accessibility:** all content is semantic HTML (the WebGL layer is decorative and `aria-hidden`).
There is a skip link, visible focus rings, a keyboard-operable guide dialog and menu (Escape closes
both), reduced-motion support, forced-colors support, and the intro can be skipped and is never shown
twice per session.

**Environment variables:** only `NEXT_PUBLIC_SITE_URL` (optional). No secrets, no backend, no tracking.
