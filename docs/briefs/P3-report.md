# P3 Home Dark Block (Bands 3–5) Report

## Files created & changed

- `C:\ommd3076\Proejcts\OM\portfolio-site\src\components\home\NowBand.tsx` — Band 3 (`#now`, `[02]`, `Where I am now`): `#1b1b1b` card with `identity.education`, `identity.company`, and `identity.roleHeadline` on the left, and `<SpiralClock />` (360×460 on `>= 900px`) on the right.
- `C:\ommd3076\Proejcts\OM\portfolio-site\src\components\home\FeaturedReel.tsx` — Band 4 (`#featured`, `[03]`, `Featured project`): pinned white pill reel for `Constellation Lab` (`showcaseProjects[0]`), repeating blue (`#0062ff`), grey card (`#e6e6e6`), and black (`#131313`) pills with `scrub 0.6` exponential smoothing, `translate3d` transforms only, `will-change` gated by `IntersectionObserver`, and static/mobile fallbacks.
- `C:\ommd3076\Proejcts\OM\portfolio-site\src\components\home\StoryPinned.tsx` — Band 5 (`#story`, `[04]`, `How a project goes`): pinned 3-chapter story (`benefits.items[2]`, `benefits.items[0]`, `benefits.items[3]`) with `scrub 1.0` word-by-word opacity lighting (`0.32 -> 1`), `<mark>` `scaleX` highlights (`rgba(0,98,255,0.4)`), and `<OrbitalType />` in a 4:3 frame on the right.
- `C:\ommd3076\Proejcts\OM\portfolio-site\src\pages\HomePage.tsx` — Appended `<NowBand />`, `<FeaturedReel />`, and `<StoryPinned />` after `#work`.
- `C:\ommd3076\Proejcts\OM\portfolio-site\src\styles\amogha.css` — Added scoped styles for `.amogha-dark-band`, `.amogha-frame-dark`, `.now-grid`, `.now-card`, `.now-clock`, `.reel-scene`, `.reel`, `.reel-pill`, `.reel-card`, `.story-wrap`, `.story-chapter`, `.story-mark`, `.story-visual-frame`, and reduced-motion overrides.

## Check results

- `npm run typecheck`: **PASS** (exit code 0, `tsc --noEmit`).
- `npm run build`: **PASS** (exit code 0, `tsc --noEmit && vite build`; 53 modules transformed in 214 ms; CSS `35.08 kB` / gzip `7.18 kB`, JS `404.91 kB` / gzip `123.41 kB`).
- **Live browser checks** (1536×864 & 1536×690 reel/clock dimensions, scroll frame timing < 16.7ms, Band 5 chapter progression and exact string match, 390px overflow, reduced motion): **NOT RUN** (Chrome DevTools MCP not reachable in this environment).

## Decisions & notes

- `SpiralClock` and `OrbitalType` were reused without modification; `.now-clock .spiral-clock-panel` overrides dimensions to `360×460` under `.amogha` while keeping `SpiralClock`'s `--cobalt` (`#2348D8`) background as flagged in the brief.
- `OrbitalType` is rendered inside `.story-visual-frame` (`aspect-ratio: 4 / 3`, `overflow: clip`).
