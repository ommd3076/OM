# Q2 Selected Projects Reel Report

## Files changed
- Deleted `src/components/home/FeaturedReel.tsx` and its old `.reel-*` CSS in `src/styles/amogha.css`.
- Created `src/components/home/ProjectReel.tsx` — Time-driven vertical pill reel (`d = -2..+2`) with `cubic-bezier(0.7, 0, 0.2, 1)` solver, IntersectionObserver + `visibilitychange` rAF pause, `/projects/hero-{i}.{png,jpg,webp}` probing with `#0062ff`/`#131313` fallback, synced corner labels, 200ms cross-fading details panel, and reduced-motion static state.
- Edited `src/pages/HomePage.tsx` — Rendered `<ProjectReel projects={workProjects} />` inside `#work`'s `.amogha-work-body`.
- Edited `src/styles/amogha.css` — Added `.reel-layout`, `.reel-frame` (`568px` desktop, `460px` mobile), `.reel-corner`, `.reel-pill` (`190×260` desktop, `150×206` mobile), `.reel-details`, and `.reel-detail-layer` 200ms opacity cross-fade.

## Constants & geometry
- `HOLD_MS = 1400`, `MOVE_MS = 600`, `EASE = [0.7, 0, 0.2, 1]`, `FADE_MS = 200`.
- Desktop: `PILL_W = 190`, `PILL_H = 260`, `GAP = 24`; frame height `568px` (`130 + 24 + 260 + 24 + 130`).
- Mobile (`< 700px`): `MOBILE_PILL_W = 150`, `MOBILE_PILL_H = 206`, `MOBILE_GAP = 24` (assumed 24px gap); frame height `460px` (`103 + 24 + 206 + 24 + 103`).

## Check results
- `npm run typecheck`: **PASS** (exit code 0).
- `npm run build`: **PASS** (exit code 0; 55 modules, CSS `40.54 kB` / gzip `7.79 kB`, JS `411.38 kB` / gzip `124.93 kB`).
- Animated property check (`transform`, `opacity`, `filter` only; 0 layout writes in rAF): **PASS**.
- Off-screen rAF count, reduced-motion live check, and 5-second `performance.now()` frame delta: **NOT RUN LIVE** (Chrome DevTools MCP not reachable; ready for owner live check).

## Deviations & conflicts
- Outgoing pill chromatic rim during the move uses `drop-shadow(0 -1px 0 #0062ff) drop-shadow(0 1px 0 rgba(19,19,19,0.5))` (no orange on Home, per `CLAUDE.md`).
