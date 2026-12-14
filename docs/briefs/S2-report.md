# S2 Report — About Story Beats 2 to 7

## Summary of Changes

All edits were confined to `portfolio-site/src/about-story/` while keeping GSAP timings, eases, pins, and scroll lengths unchanged:

1. **`portfolio-site/src/about-story/webgl/Resources.ts`**
   - Removed `Pill1`, `Pill2`, `Pill3`, and `womanScene` from `WEBGL_SOURCES` and `LoadedItems`.

2. **`portfolio-site/src/about-story/webgl/scenes/TunnelScene.ts` & `portfolio-site/src/about-story/utils/sleepExperienceLogic.ts`**
   - Replaced the 19 GLTF pill clones with 19 `THREE.BoxGeometry` meshes across 3 sizes (`0.18`, `0.12`, `0.08`) and alternating `MeshStandardMaterial`s (`#fef1d0` and `#010d6e`), preserving the exact `qty = 19`, stagger, tween timeline, and scroll velocity coupling.
   - Updated `getTunnelHeadlineForProgress` to swap between `'Instruments Over Hype'`, `'Honest Provenance'`, and `'Independent Verifiers'`.

3. **`portfolio-site/src/about-story/webgl/scenes/WomanScene.ts`**
   - Replaced `womanScene.glb` with a `2.2`-unit tall `PlaneGeometry` textured with `/om-portrait.png` (aspect-scaled from the loaded texture dimensions, UVs cropped to `0–0.86` on both axes) and a `#00025b` silhouette clone, preserving `RevealModelWrapper`, `RevealShaderManager`, scroll timeline, and pointer parallax.

4. **`portfolio-site/src/about-story/components/HeroAndStats.tsx`**
   - **Beat 2 (`.introduction`, `01`)**: Updated subtitle to `INSTRUMENTS EXPAND CAPABILITY` and description to `PORTFOLIO_DATA.identity.readmeSections[1].body[1]`.
   - **Beat 3 (`.stats`)**: Updated title to `Verifying` / `the system.`, paragraph to the first sentence of `PORTFOLIO_DATA.identity.readmeSections[0].body[0]`, rolling values to `8921`, `74/74`, `3m58s` with labels `HYG STARS · COSTELLAR`, `TESTS PASSING · COSTELLAR`, `LEARNING CRC VISUALLY`, label `Minimum duration:` to `Measured:`, and bottom subtitle to `INSTRUMENTS OVER HYPE` with `PORTFOLIO_DATA.benefits.items[8].description`.
   - **Beat 4 (`.scene-tunnel`)**: Updated initial headline and insight button label to `Instruments Over Hype` and `data-insight` to `PORTFOLIO_DATA.identity.footerResurfaceHeading`.

5. **`portfolio-site/src/about-story/components/ImportanceAndClock.tsx`**
   - **Beat 5 (`.importance`, `02`)**: Updated title to `Honest cycles` / `of building.`, subtitles to `BUILD · TEST · SHIP` and `LEARNING THROUGH HONEST CYCLES`, and paragraphs from `PORTFOLIO_DATA`. Kept the heartbeat SVG unchanged.
   - **Beat 6 (`.scene-woman`)**: Updated `data-insight` to the first sentence of `PORTFOLIO_DATA.about.sections[0].paragraphs[0]`.
   - **Beat 7 (`.onclock`, `03`)**: Updated title to `Mysuru,` / `on the clock.`, populated the 21 oval words with the 8 showcase project titles (shortened before parentheses, e.g. `Costellar`), the 10 `PORTFOLIO_DATA.benefits.items` titles, plus `VVCE`, `MYSURU`, and `IST`, and updated bottom subtitles to `BUILT IN MYSURU` and `INDIA STANDARD TIME`.

6. **`portfolio-site/src/about-story/motion/SectionAnimations.ts`**
   - Removed the `el.textContent = '08h00'` overwrite in `initStatsSection` so `8921`, `74/74`, and `3m58s` roll per character.
   - Updated `initOnClockSection` hover/focus handler to display live IST `HH:MM` via `Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false })`.

## Verification

- `npm run typecheck` (`tsc --noEmit`): passed with 0 errors.
- `npm run build` (`tsc --noEmit && vite build`): passed in 652ms (`dist/index.html`, `dist/about/index.html`, `dist/assets/about-*.js` built).
- Live browser visual check: pending user verification (Chrome DevTools MCP not used).
