# S1 — About story: plumbing, preloader, hero, sound

Read first, fully: `docs/new-build/PLAN-STORY.md` (the master plan; its "Global rules" bind you) and `docs/new-build/STORY-ANALYSIS.md` parts A1–A5.

Code: `portfolio-site/src/about-story/` (a copy of a reference story site). Entry `portfolio-site/about/index.html`. You modify this copy; do not rewrite it from scratch, keep all timings.

## Do
1. `portfolio-site/vite.config.ts`: add `build.rollupOptions.input` = `{ main: resolve(__dirname,'index.html'), about: resolve(__dirname,'about/index.html') }`.
2. `portfolio-site/src/App.tsx`: the `/about` route renders a tiny component that runs `window.location.replace('/about/')` (keep the existing import of AboutPage removed or unused-free so typecheck passes). Do not change anything else on Home.
3. `about/index.html`: title "About — Om M Doddamani", description = `hero.summary` text from portfolio.ts, og:image removed, favicon → `/about-story-mark.svg` (new file in `public/`, the OM monogram below), theme-color unchanged. Remove `class="w-mod-js"` only if unused.
4. OM monogram: an SVG of the letters O and M built from straight segments and one circle, stroke only, same stroke classes the preloader logo animation targets (`.rect-solid` etc.), so the existing draw loop runs on it. Use it in the preloader, `.main-logo` (href "/"), and the footer logo slot (replacing `group31.avif`).
5. Preloader: "Loading" → "Calibrating"; "Enter Site" → "Enter". Same dots, same timings.
6. Hero (beat 1): h1 lines "OM M" / "DODDAMANI" / "CERENETICS"; subtitle "INSTRUMENTS BUILT TO SOLVE HARDER PROBLEMS"; scroll cue "Scroll to explore". In `HeroIntroScene.ts` traverse the IntroScene GLTF, `console.info` every node name once, and hide (`visible=false`) the human figure node(s) (and their silhouette clone). Dunes, particles and mist stay.
7. Remove every reference-author item named in PLAN-STORY global rules (credits, links, note letter text can wait for S4 but no "Victor"/vwlab/Contra anywhere visible after S1; replace note credit with "Om M Doddamani").
8. Sound and insights exactly as PLAN-STORY "Sound and insights" (drone, no mp3 use, timed text insights, blur title "Still calibrating…"). Leave insight texts as the 6 in PLAN-STORY even if their sections are reworded later.
9. `npm run typecheck` and `npm run build` in `portfolio-site/` must pass (a dev server is running; build writes to `dist/`, that is fine).

## Do not
Change timings/eases, palette, fonts, other sections' copy (S2–S4 do those), Home, `src/pages`, `src/components`. No git, no installs, no `.env*`, no `portfolio-site/data/`, no screenshots.

## Report
Write `docs/briefs/S1-report.md`: files changed, the GLTF node names you logged and which you hid, typecheck/build output tail, anything you could not do.
