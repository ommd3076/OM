# P3 brief: Home bands 3–5 (dark block)

Ticket P3 from `docs/new-build/PLAN-2.md` (bands 3–5). Run after P2 is checked live. `CLAUDE.md` rules apply. Do not run git, install packages, open `.env` files, `portfolio-site/data/`, or `.codex/`. Do not save screenshots to disk.

## Goal
Add three continuous dark bands (`#131313`, no light gap) after `#work` on `/`:
- Band 3, `#now`, tag [02], "Where I am now": status text left, spiral clock right.
- Band 4, `#featured`, tag [03], "Featured project": pinned pill reel for Constellation Lab.
- Band 5, `#story`, tag [04], "How a project goes": pinned three-chapter story, orbital sphere on the right.

## Read first (read-only)
- `C:\ommd3076\Proejcts\OM\refs\Screenshot 2026-11-24 224847.png` (the reel; numbers below are measured from it).
- AMOGHA `src\app\globals.css`: 260-300 (bands, frame, dark hairline at 326-329), 399-466 (intro), 834-1062 (now grid, featured, story base), 1064-1210 (story motion), 1700-1745 (reduced motion).
- AMOGHA `src\styles\tokens.css` (values below are already copied from it).
- AMOGHA `src\app\page.tsx`: find by `data-section="now"`, `"featured"`, `"story"`, and by `applyStoryProgress` and `gsap.to(storyState`. Line numbers drift while AMOGHA is edited, so search by name.
- OM: `src\styles\amogha.css` and `src\pages\HomePage.tsx` (from P1 and P2), `src\components\about\SpiralClock.tsx`, `src\components\hero\OrbitalType.tsx`, `src\styles\tokens.css` 468-490 (`.spiral-clock-panel`).

## Files
- EXTEND `portfolio-site/src/pages/HomePage.tsx`: append the three bands after the `#work` section. Do not change P2 markup.
- NEW `portfolio-site/src/components/home/NowBand.tsx`
- NEW `portfolio-site/src/components/home/FeaturedReel.tsx`
- NEW `portfolio-site/src/components/home/StoryPinned.tsx`
- EXTEND `portfolio-site/src/styles/amogha.css` (every rule under `.amogha`).
- REUSE, do not rewrite: `SpiralClock` (default export, `components/about/SpiralClock.tsx`), `OrbitalType` (default export, `components/hero/OrbitalType.tsx`).

Must not change: `AboutPage.tsx`, `src/components/work/*`, `src/components/hero/*`, `src/styles/tokens.css`, `src/data/portfolio.ts` text, `package.json`, `public/om-portrait.png`, git.

## Data (name each field; no new copy)
- Band 3: `identity.education` ("Third-year ISE student at Vidyavardhaka College of Engineering (VVCE), Mysuru"), `identity.company` ("Founder at Cerenetics"), `identity.roleHeadline` ("AI Systems & Software Engineering").
- Band 4: `showcaseProjects[0]` (Constellation Lab): `title`, `subtitle`, `stack` (TypeScript, Express, React, Three.js), `slug` (`constellation-lab`).
- Band 5: `benefits.items[2]` (003 Formal Foundations), `benefits.items[0]` (001 Independent Verifiers), `benefits.items[3]` (004 Explainable Logic). Use `title` and `description` word for word.
- Allowed labels only: "Where I am now", "Featured project", "How a project goes", "View project", tags "[02]", "[03]", "[04]".
- Dropped from AMOGHA: the "Studying", "Looking for" and "Right now" cards. `portfolio.ts` has no data for "looking for" or "right now". Do not invent it.

## Band 3: `section#now` (dark)
- Background `#131313`, text `#ffffff`. `.frame` top border `rgba(255,255,255,0.07)`. At 700px and up, side hairlines `rgba(255,255,255,0.07)`.
- Intro block (AMOGHA `.intro-block`): padding `40px 20px 48px` below 700px; `60px 50px 60px` on the dark band at 700px and up. Tag [02]: Inter 12/26, tabular-nums, `rgba(255,255,255,0.56)`. Heading: Instrument Serif italic 26/39 (`--type-heading-size`), margin-top 8px, colour `rgba(255,255,255,0.56)`.
- Grid `.now-grid`: padding 15px. Below 900px one column, gap 12px. At 900px and up: `grid-template-columns: minmax(0,1fr) 360px; column-gap: 60px; align-items: center`.
- Left: one `.now-card`: background `#1b1b1b`, border 1px `#333333`, padding 24px, radius 0. Three paragraphs (education, company, roleHeadline), Inter 16/24 400, `rgba(255,255,255,0.72)`, 12px apart. No card titles.
- Right: `SpiralClock` inside `.now-clock`. Override only under `.amogha`: at 900px and up `.spiral-clock-panel { width: 360px; height: 460px; aspect-ratio: auto; }`; below 900px `width: 100%; max-width: 360px; aspect-ratio: 360 / 460; height: auto`. The component is unchanged. Its panel background is `--cobalt` (tokens.css 468-482); keep it and report it (see decisions).

## Band 4: `section#featured` (dark)
- Intro block as band 3, tag [03], heading "Featured project".
- Scene wrapper: height `calc((100svh - 52px) + 200svh)`. Stage: `position: sticky; top: 52px; height: calc(100svh - 52px); display: flex; align-items: center; justify-content: center; overflow: hidden`.
- Reel (`.reel`): height `min(640.9px, calc(100svh - 116px))`; width `calc(min(640.9px, 100svh - 116px) * 1.6944)` (ratio 1086 / 640.9); `max-width: 100%`; background `#ffffff`; border-radius 20px; `overflow: hidden`; `position: relative`.
- Pills, as fractions of the reel (measured from the reference: pill 191 of 956 wide, 256 of 716 tall, pitch about 290): width 20% of reel width; height 36% of reel height; pitch 40.5% of reel height; `border-radius: 999px`; `position: absolute; left: 50%`.
- Pill fills: blue `#0062ff`, grey `#e6e6e6` (the card pill), black `#131313`. No orange (see decisions). No photos, no faces.
- Card pill: the grey pill nests `.reel-card`: width 86% and height 67% of the pill, centred, radius 12px, background `#f5f5f5`, padding 16px, flex column, space-between. Contents: title `title` (Instrument Serif italic 28/29, `#131313`); `subtitle` (Inter 14/21, `rgba(19,19,19,0.56)`, two lines max); stack line `stack.join(" · ")` (Inter 12/16, `#131313`); link "View project" to `/projects/constellation-lab` (react-router `Link`, Inter 14/21, underline, `#131313`). If the card is too small, drop the title to 22px. Never hide content.
- Corner labels (fixed, not moving), Inter 11/16, uppercase, letter-spacing 0.08em, weight 500, `#131313`: top-left `stack[0]`, top-right `stack[1]`, bottom-left `stack[2]`, bottom-right `stack[3]`. Inset 16px from the left and right edges, 20px from the top and bottom edges.
- Motion: travel `T = clamp(scrollY - (sceneTop - 52), 0, 2 * innerHeight)`, 1 px of scroll = 1 px of rise. Smooth each frame with `t += (T - t) * (1 - Math.exp(-dt / 0.6))`, dt in seconds. Let `k = floor(t / pitch)` and `frac = t - k * pitch`. For pill index j from -3 to +3: centre y `= reelH / 2 + j * pitch - frac`; type `= (j + k + 1) mod 3` (0 blue, 1 grey card, 2 black). Per frame write only `transform: translate3d(-50%, y - pillH / 2, 0)`. Read sizes with `getBoundingClientRect` on mount and on resize only.
- At rest the centre pill is the grey card; blue sits above it and black below.
- `will-change: transform` on the pills only while the scene is in view (IntersectionObserver). Stop the rAF loop when `|T - t| < 0.1`.
- Below 700px: no scene and no column. The reel is 100% wide and 440px tall, radius 20px, and shows only the grey card pill, centred, with the card at 86% width and 86% height.
- Reduced motion, below 900px width, or below 600px height: no scene, no rAF. Static column at rest (blue, card, black).

## Band 5: `section#story` (dark)
- Intro block as band 3, tag [04], heading "How a project goes".
- Pin at 900px and up only. Wrapper height `calc((100svh - 52px) + 300svh)`. Stage: `position: sticky; top: 52px; height: calc(100svh - 52px); display: grid; grid-template-columns: minmax(0,5fr) minmax(0,7fr); column-gap: 60px; align-items: center; padding-inline: 50px; overflow: clip`.
- Raw progress `p = clamp((scrollY - (wrapperTop - 52)) / (wrapperHeight - stageHeight), 0, 1)`. Smooth it per frame with `t += (p - t) * (1 - Math.exp(-dt / 1.0))`. Use `t` as the timeline T.
- Active chapter: 0 if `T < 0.33`, 1 if `T < 0.66`, else 2. Chapter progress `lp`: 1 for chapters before the active one, 0 for chapters after it, and for the active one `clamp((T - cStart) / (cEnd - cStart))` with cStart = 0, 0.33, 0.66 and cEnd = 0.33, 0.66, 1.
- Word lighting (AMOGHA): for word i of N in a chapter, `wStart = (i / N) * 0.78`, `wEnd = wStart + 0.14`, `wProg = clamp((lp - wStart) / (wEnd - wStart))`, opacity `0.32 + 0.68 * wProg`. Words are white at full opacity.
- Chapters sit in one grid cell (column 1, row 1), `padding: 0 0 0 28px`. Inactive: opacity 0, translateY 16px, pointer-events none, transition opacity 200ms and transform 0ms 200ms. Active: opacity 1, translateY 0, transition 400ms `cubic-bezier(0.16, 1, 0.3, 1)`.
- Each chapter: number (Inter 12/26, tabular-nums, `rgba(255,255,255,0.56)`); title `h3` (Instrument Serif italic 26/39, `#ffffff`, margin-top 8px); paragraph (Inter 16/24, margin-top 16px, `rgba(255,255,255,0.72)` base, lit words via the opacity above).
- Chapter 01: title "Formal Foundations" (`benefits.items[2]`). Marks: "live engines", "8,921 stars".
- Chapter 02: title "Independent Verifiers" (`benefits.items[0]`). Marks: "every slew transition", "checked independently of the solver".
- Chapter 03: title "Explainable Logic" (`benefits.items[3]`). Marks: "reachability validation", "versioned scenario replay".
- Marks: a `mark` with the AMOGHA `::before` highlight, scaleX 0 to 1 over 350ms once the mark's last word is at opacity 1. Colour on dark: `rgba(0,98,255,0.4)` (AMOGHA's 0.14 is too faint on black).
- Right cell (column 2, row 1): `.story-visual-frame`, 4:3, `border: 1px solid rgba(255,255,255,0.14)`, `overflow: clip`. It holds one `OrbitalType` (no props). Read how it sizes itself from its container and centre it. No paper, code or finished-card panels.
- Below 900px or reduced motion: no pin. Stack the three chapters in order, all fully lit, and show the sphere once after chapter 03 at full width in 4:3. No transitions.

## Reduced motion (all three bands)
Everything at rest. Band 4 shows the static column. Band 5 shows the static stack. The clock and sphere use their own still states.

## Checks (AGY reports measured numbers)
- `npm run typecheck` and `npm run build` (stop the dev server first).
- At 1536x864 and 1536x690: reel height and width match the formulas; the grey card pill is centred at rest; card text is not clipped; clock box is 360x460 at 900px and up.
- Scroll through bands 4 and 5 with a script: average frame time under 16.7 ms, no frame over 50 ms. Only `transform` and `opacity` change per frame.
- Band 5: at the top of the pin chapter 01 is active; at the end chapter 03 is active and fully lit.
- Text: each chapter paragraph equals its `benefits.items[n].description` (string compare in the browser).
- 390 wide: `document.documentElement.scrollWidth <= clientWidth`; no pin; reel shows only the card.
- Reduced motion emulated: bands 4 and 5 are static, no rAF loop running.
- Report what was not checked.

## Decisions taken (main session logs them in QUESTIONS.md)
1. Orange is withheld from Home. `CLAUDE.md` says orange stays only on `/work`. Coloured pills use blue and black.
2. The reel stage is white, as in the reference, inside the dark band.
3. Pill order repeats blue, card, black. The card pill repeats and shows the same project each time.
4. Story chapters are the three benefit items above, in process order (formal model, verification, explanation). Band 7 repeats these items by design.
5. The story pin runs only at 900px and up. AMOGHA's mobile story was not measured.
6. The clock is shrunk to 360x460 by an override in `amogha.css`. The component is unchanged. Its `--cobalt` background is kept and flagged.

## Report
Write `C:\ommd3076\Proejcts\OM\docs\briefs\P3-report.md`: files changed, measured numbers, check results, what was not checked, and any conflict with this brief.
