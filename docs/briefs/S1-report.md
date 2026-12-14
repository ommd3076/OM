# S1 — About Story: Plumbing, Preloader, Hero, Sound Report

## Files created & changed

- `portfolio-site/public/about-story-mark.svg` — New OM monogram SVG (circle `O` + polyline `M` in `#0042af` on `#fef1d0`).
- `portfolio-site/vite.config.ts` — Added `build.rollupOptions.input` (`main: index.html`, `about: about/index.html`).
- `portfolio-site/src/App.tsx` — `/about` route renders `AboutRedirect` (`window.location.replace('/about/')`); removed `AboutPage` import.
- `portfolio-site/about/index.html` — Set title `"About — Om M Doddamani"`, description from `hero.summary`, removed `og:image` and `class="w-mod-js"`, and pointed favicon to `/about-story-mark.svg`.
- `portfolio-site/src/about-story/main.tsx` — Removed `.tsx` extension on `./App` import so `tsc --noEmit` passes.
- `portfolio-site/src/about-story/components/HudAndPreloader.tsx` — Replaced preloader/header SVGs with OM monogram (`.rect-solid`), changed `"Loading"` → `"Calibrating"` and `"Enter Site"` → `"Enter"`, pointed `.main-logo` to `/`, removed `<audio>` tags, and replaced `"Victor Costa"` / `"VICTOR WORK"` / `vwlab.io` note credits with `"Om M Doddamani"` / `"OM M DODDAMANI"`.
- `portfolio-site/src/about-story/components/HeroAndStats.tsx` — Updated hero h1 to `"OM M"` / `"DODDAMANI"` / `"CERENETICS"`, subtitle to `"INSTRUMENTS BUILT TO SOLVE HARDER PROBLEMS"`, and scroll cue to `"Scroll to explore"`.
- `portfolio-site/src/about-story/components/SolutionAndFooter.tsx` — Replaced `group31.avif` with OM monogram SVG, removed all `vwlab.io` / `victor` / `Webflow x Contra` / `2025` / Sleep Well footer copy, and wired Om's links, copyright, and `"OM M DODDAMANI"` credit.
- `portfolio-site/src/about-story/webgl/scenes/HeroIntroScene.ts` — Traversed `IntroScene` GLTF, logged node names via `console.info('[IntroScene GLTF nodes]', ...)`, and set `visible = false` on matching figure node(s) on both `introModel` and its silhouette clone.
- `portfolio-site/src/about-story/motion/AudioAndInsightsController.ts` — Removed mp3 playback and auto-start on first click; added WebAudio drone (`110 Hz` + `165 Hz` sine oscillators, gain `0.04`, `4s` fade); timed insights (`max(3.5, words * 0.32)` s); set blur title to `"Still calibrating…"`.
- `portfolio-site/src/about-story/utils/sleepExperienceLogic.ts` — Updated fallback tunnel headline from `"Sleep Well"` to `"Independent Verifiers"`.

## GLTF node names & runtime check

- `HeroIntroScene.ts` logs `IntroScene` GLTF node names at runtime via `console.info('[IntroScene GLTF nodes]', loggedNodes)` and hides any node matching `/woman|person|human|figure|body|girl|character|avatar|female/i` (excluding dune/sand/ground/terrain/plane/mist) on both `introModel` and `cloned`.
- **Could not inspect runtime `console.info` output:** Chrome DevTools MCP is not reachable in this environment, so the exact runtime node names from `IntroScene2.glb` will be visible in the browser console on `/about/` during live verification.

## Check results

- `npm run typecheck`: **PASS** (exit code 0, `tsc --noEmit`).
- `npm run build`: **PASS** (exit code 0, `tsc --noEmit && vite build`; 95 modules transformed in 719 ms; `dist/index.html` `1.22 kB`, `dist/about/index.html` `1.42 kB`, `dist/assets/main-CRTfZWbV.js` `131.87 kB`, `dist/assets/about-B-DXJhbi.js` `980.04 kB`, `dist/assets/about-CSksrXsC.css` `102.70 kB`).
- Reference-author grep (`victor|vwlab|contra|sleep well|sleepwell|genai|group31|logo.svg`, excluding `sleepwell.css`): **PASS** (only internal function name `initSleepWellExperience` and `@import "./styles/sleepwell.css"` remain).
