# Q3 Story Panels, Say Hello, Footer & QA Report

## Files changed
- `src/components/home/ProjectReel.tsx` — Changed details panel swap to sequential (180ms out `opacity: 0; translateY(-6px)`, then 220ms in `translateY(6px -> 0)`).
- `src/components/home/StoryPinned.tsx` — Rewrote as AMOGHA light-band `.story.story-motion` with `scrub 1.0` smoothing, 9px rail dots, word-by-word `--w-op` (`0.32 -> 1`), and `paper` / `code` / `done` 4:3 panels.
- `src/components/home/SayHello.tsx` — Added left/right `.frame-marker` spans inside `.amogha-frame-dark`.
- `src/styles/amogha.css` — Added sequential `.reel-detail-layer--*` transitions, light-band `.story*` / `.story-paper` / `.story-code` / `.story-done` rules, and `linear-gradient(115deg, #0062ff 0%, #3d8bff 34%, #0050d8 68%, #0062ff 100%)` on `.amogha-end-glow-text`.

## Chapter mapping (`PORTFOLIO_DATA.benefits.items`, word for word)
- `01`: `items[0]` ("Independent Verifiers") → `paper` panel (8 hairlines).
- `02`: `items[3]` ("Explainable Logic") → `code` panel (9 bars, `clip-path` 380ms + `60ms * index` delay).
- `03`: `items[9]` ("Clean Stack Discipline") → `done` panel (`/projects/featured.png` or Constellation Lab title + subtitle on `#F4F4F5` per main-session decision).

## Part D QA results
- D.1 `npm run typecheck`: **PASS** (exit 0). `npm run build`: **PASS** (exit 0; 55 modules, CSS `42.96 kB` / gzip `8.13 kB`, JS `412.66 kB` / gzip `124.84 kB`).
- D.2 Grep (`GlowButton` / `glow-btn`, Home `OrbitalType` / `CapsuleStack` / `FooterHelix` / `FeaturedReel` / `.ph`): **PASS** (`glow_matches=0`, `home_forbidden_matches=0`).
- D.3 Live 5s scroll rAF frame time: **NOT RUN LIVE** (Chrome DevTools MCP not reachable; owner checks live).
- D.4 390px `scrollWidth <= innerWidth`: **NOT RUN LIVE** (Chrome DevTools MCP not reachable; owner checks live).
- D.5 Reduced motion live check: **NOT RUN LIVE** (Chrome DevTools MCP not reachable; verified in code).
- D.6 Animated properties grep (`top:`, `left:`, `height:` in transitions/keyframes): **PASS** (0 matches; only `transform`, `opacity`, `clip-path`, `color`, `background-color`).

## Deviations
- No `.story-mark` highlights in Story chapters (no verbatim AMOGHA phrases in `benefits.items[0,3,9]`).
- `SayHello` uses `identity.toastTitle` instead of AMOGHA's placeholder line.
- `done` panel renders Constellation Lab title + subtitle on `#F4F4F5` until `featured.png` exists (per main-session decision).
