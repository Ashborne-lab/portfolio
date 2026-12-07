# Design notes

## Reference study — activetheory.net (Playwright, 7 Dec 2026)

Captures are kept locally in `docs/reference/` (git-ignored, since they are screenshots of a third-party site).

| Pattern | What they do | What this site takes from it |
|---|---|---|
| Loader | Monospace glyph hemisphere with a load counter | A 1.3 s counter intro, skippable, once per session, never for reduced motion |
| One persistent scene | A single WebGL world; scroll moves the camera through it | One fixed canvas whose node field re-forms per section |
| Navigation | Small floating pill (Work — Contact) with a soft underglow | Floating pill, active-section highlight, compact sheet on mobile |
| Type | Wide-tracked uppercase mono for HUD labels | JetBrains Mono micro-labels against a large grotesk and an italic serif |
| Project gallery | Floating 3D panels, the active one centred | An editorial index with a cursor-following system preview |
| Guide | "What are you looking for?" filters + "Ask me anything" | The same prompt for work filters, and a deterministic "Ask the archive" guide |
| Atmosphere | Grain, coloured light washes, depth-of-field particles | Animated grain, two restrained light washes, depth-faded nodes |
| Weakness | Nearly all content lives inside WebGL; the accessibility tree is almost empty | Every fact is semantic HTML; WebGL is decoration only |

No assets, text or code were copied.

## Deep study (v3) — what drives their look

Captured with Playwright on the real GPU: 35 loader frames, 40 scroll steps, the work and contact pages, mobile, the DOM, computed styles, console and network (kept locally in `docs/reference/study/`; a side-by-side is in `docs/comparison.png`, both git-ignored).

- **Sequence:** a glyph-dome loader with a counter, a radial burst, then the hero object with "SCROLL DOWN". Scrolling dives through dust into a "CREATIVE DIGITAL EXPERIENCES" statement, then a screen carousel around a sculpted spine, then the lab and installation scenes, and finally loops back to the start.
- **Engine:** a custom framework ("Hydra") with 8 worker threads and one full-screen WebGL2 canvas. `body { overflow: hidden }` and a `.FXScroll` layer make scrolling virtual.
- **Type:** NB Architekt (commercial) for everything, uppercase, at 10–14px in the HUD.
- **Weight:** about 150 MB of video and 24 MB of KTX2/Draco assets. The console shows 19 WebGL warnings and an uncaught page error.

**What this site matches:** the dome loader and burst, a centred hero object with a scroll cue, the uppercase statement screen with a mono paragraph column, glass screens orbiting a spine (scroll-driven, glitching on focus), the "What are you looking for? / Ask me anything…" HUD, the pill nav with scramble hover and light rain, teal and violet washes, dust bokeh and grain.
**Where it differs on purpose:** native scrolling, so the keyboard, screen readers, deep links and search engines work; all content is HTML; it is procedural, with about 1.1 MB of uncompressed JS (three.js is lazy-loaded) and no video; its typeface is Chakra Petch (free) instead of NB Architekt; and there are no copied assets, text or code.

## Creative direction — "Latent field"

The site is a knowledge graph you move through. Its nodes and edges re-arrange per section, so the
background explains the work instead of only decorating it:

| Formation | Sections | Meaning |
|---|---|---|
| 3 · Resolved — a sphere wound from one continuous thread | Hero, Contact | the system, the answer |
| 0 · Memory — clustered communities grown as branching walks | Statement, About | knowledge, memory |
| 2 · Spine — a vertical double helix; project screens orbit it | Work, Research, Open source | lineage, work over time |
| 1 · Lattice — stacked layers | Experience, Ventures | infrastructure, systems |

The pointer works like a query: nearby nodes and edges brighten, and packets travel along edges
(retrieval traversal). All four formations live in vertex attributes and are blended in the shader,
so a section change costs one uniform.

**Palette:** ink `#06090c`, text `#e6f1f0`, a teal signal `#74f0dd`, violet HUD links `#a89bff`, and an iridescent
cosine palette in the scene. **Type:** Chakra Petch (uppercase display and HUD) and Inter Tight (reading text). **Motion:** slow ease-out (`cubic-bezier(.2,.7,.1,1)`), headline
lines rise from blur, sections reveal once, and the scene eases between formations. All of it is off
under reduced motion.
