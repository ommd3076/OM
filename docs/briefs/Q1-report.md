# Q1 Cleanup, Big Window & Tools Strip Report

## Files changed
- Deleted `src/components/ui/GlowButton.tsx` (and `.glow-btn*` rules in `src/styles/amogha.css`).
- Created `src/components/home/ToolsStrip.tsx` (6-cell stack strip: `TypeScript`, `React`, `Three.js`, `Express`, `Vite`, `Tailwind CSS v4`).
- Edited `src/components/shell/SiteHeader.tsx` — Solid `#0062ff` `Contact me` pill (`40px` desktop, `36px` mobile).
- Edited `src/components/home/HeroFan.tsx` — Solid `#0062ff` `See my work` pill and `.featured-window` (probes `/projects/featured.png`, falls back to `#F4F4F5` plate with `64px`-capped serif title + subtitle; `translate3d` rise from `t = 0.4` to `1.0`).
- Edited `src/pages/HomePage.tsx` — Set order: `HeroFan`, `ToolsStrip`, `#work` (empty slot for Q2), `NowBand`, `StoryPinned`, `CollegeBento`, `SayHello`.
- Edited `src/components/home/StoryPinned.tsx` — Removed `<OrbitalType palette="dark" />` and its import.
- Edited `src/components/home/SayHello.tsx` — Solid `#0062ff` `.cta-btn`.
- Edited `src/components/shell/SiteFooter.tsx` — Removed `FooterHelix` and its row entirely (per main-session decision).
- Edited `src/styles/amogha.css` — Replaced GlowButton styles with `.amogha-header-btn`, `.hero-btn`, `.cta-btn`, `.featured-window`, `.strip-wrap`/`.strip-grid`/`.strip-cell`, and `.frame-marker`.

## Check results
- `npm run typecheck`: **PASS** (exit code 0).
- `npm run build`: **PASS** (exit code 0; 54 modules, CSS `40.34 kB` / gzip `7.82 kB`, JS `405.72 kB` / gzip `123.46 kB`).
- `GlowButton` / `glow-btn` grep in `src/`: **PASS** (0 matches).
- Active Home imports grep (`OrbitalType`, `CapsuleStack`, `FeaturedReel`, `FooterHelix`): **PASS** (0 matches in `HomePage.tsx` and active Home components; `FeaturedReel.tsx` and `PrinciplesBand.tsx` remain on disk unimported until Q2).
- Reduced-motion & `transform`-only window checks: **NOT RUN LIVE** (Chrome DevTools MCP not reachable; verified in code).

## Deviations
- Fallback window title uses `clamp(40px, 5vw, 64px)` / `1.05` on `#F4F4F5` as specified in the brief.
- `FooterHelix` was removed from `SiteFooter.tsx` on all routes using `SiteFooter` per the main-session decision.
