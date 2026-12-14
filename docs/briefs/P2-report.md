# P2 Home Hero (Fanned Cards) & Selected Projects Report

## Files created & changed

- `C:\ommd3076\Proejcts\OM\portfolio-site\src\components\home\HeroFan.tsx` — Ported AMOGHA hero (`Om` + `M Doddamani`, `hero.headlineLines`, `See my work` `GlowButton`), 5 fanned card tracks (`k = -2..2`) with `/projects/hero-{i}.{png,jpg,webp}` probing and 34px serif title fallback, and a hand-ported scroll driver (`scrub 1.2` exponential smoothing, `translate3d`/`rotate` transforms only, `will-change` only while active, stops rAF when settled).
- `C:\ommd3076\Proejcts\OM\portfolio-site\src\pages\HomePage.tsx` — Rendered `<HeroFan />` and `<section id="work">` (`[01]`, `Selected projects`, 2-line clamped `showcaseIntro.summary`, and `<PillCarousel projects={workProjects} />`).
- `C:\ommd3076\Proejcts\OM\portfolio-site\src\styles\amogha.css` — Added `heroFadeUp` / `heroCardRise` keyframes, `.amogha-hero`, `.amogha-frame-light`, `.hero-scene`, `.hero-canvas`, `.hero-card-track`, `.amogha-card`, `.amogha-section`, `.intro-block`, and reduced-motion overrides.

## Check results

- `npm run typecheck`: **PASS** (exit code 0, `tsc --noEmit`).
- `npm run build`: **PASS** (exit code 0, `tsc --noEmit && vite build`; 50 modules transformed in 305 ms; CSS `28.74 kB` / gzip `6.21 kB`, JS `394.95 kB` / gzip `121.25 kB`).
- **Live browser checks** (1536×864 & 1536×690 measurements, frame timing during hero scroll, 390px horizontal overflow, reduced motion, fallback text check, `/projects/hero-1.png` 404 check): **NOT RUN** (Chrome DevTools MCP not reachable in this environment).

## Decisions & notes

- Kept `PillCarousel` and `DrumStack` completely unchanged.
- Hand-ported AMOGHA's GSAP scroll scrub using `window.scrollY`, cached `sceneTop` (updated on resize only), `requestAnimationFrame` with `1 - Math.exp(-dt / 1.2)` smoothing, and automatic rAF stop when settled.
