# Brief Q2: Selected projects reel

Plan (measured timing, do not change): `C:\ommd3076\Proejcts\OM\docs\new-build\PLAN-3.md`, section "The project reel". Rules: `C:\ommd3076\Proejcts\OM\CLAUDE.md`.
Depends on Q1 (empty `div.amogha-work-body` slot inside `#work` in `pages\HomePage.tsx`).
Report file: `C:\ommd3076\Proejcts\OM\docs\briefs\Q2-report.md`.

## Goal
Replace the Home "Selected projects" slot with a time-driven vertical reel of capsule pills, inside a white rounded frame, with a details panel beside it that cross-fades with each step. It loops while on screen and stops when off screen. It is not scroll-driven.

## Files (under `C:\ommd3076\Proejcts\OM\portfolio-site\src\`)
- NEW `components\home\ProjectReel.tsx`. Props: `projects: ShowcaseProject[]`, the five projects in `WORK_SLUGS` order (`constellation-lab`, `costellar`, `rulecanvas`, `super-harness`, `meridian-folio`).
- EDIT `pages\HomePage.tsx`: render `<ProjectReel projects={workProjects} />` in the Q1 empty slot.
- EDIT `styles\amogha.css`: add `reel-*` rules.
- DELETE `components\home\FeaturedReel.tsx` and its `reel-*` CSS. Grep first; nothing else may use them.
- Data (read only): `PORTFOLIO_DATA.showcaseProjects` in `src\data\portfolio.ts`, fields `slug`, `title`, `subtitle`, `stack`, `repoUrl`, `liveUrl`.

## Timing (PLAN-3 measured values; name them as constants)
- `HOLD_MS = 1400`, `MOVE_MS = 600`, easing `cubic-bezier(0.7, 0, 0.2, 1)` on the move. Use a bezier solver so the value is exact, or use the same curve in code.
- One cycle is 2000 ms: hold, then move one slot up. Loop forever while in view.
- Clock: one `requestAnimationFrame` loop driven by `performance.now()`. Position is computed from elapsed time, not from scroll and not from `setInterval` drift. Advance the step index when a move ends.
- `IntersectionObserver` on the reel (threshold 0). When it is off screen, cancel the rAF and stop everything. Resume on re-entry. Also pause when `document.hidden`.
- Clean up the rAF, the observer and the listeners on unmount.

## Geometry
- Frame: white `#FFFFFF`, `border-radius:24px`, `border:1px solid rgba(19,19,19,0.08)`, `overflow:hidden`, position relative. Height 568px desktop, 460px below 700px (one full pill plus half a pill above and below, with 24px gaps: 130+24+260+24+130 and 103+24+206+24+103). These two heights are computed; log them in the report.
- Pill: `position:absolute; left:50%; border-radius:999px; overflow:hidden;` Desktop 190 x 260px. Below 700px 150 x 206px. Vertical pitch is pill height + 24px gap (284px desktop, 230px mobile). The 24px gap below 700px is an assumption; log it.
- Pill fill: `<img>` with `object-fit:cover` from `public\projects\hero-{i}.png`, then `.jpg`, then `.webp` (probe in order, like HeroFan, `i` = index + 1). None exist yet, so the fallback is used: index even gets solid `#0062ff`, index odd gets solid `#131313`. Title in white, `font-family: var(--font-serif); font-style: italic; font-weight: 400; font-size: 22px; line-height: 1.1;` centred, padding 16px.
- Corner labels: four `span`s at 20px from each frame corner. `font: 400 12px/16px var(--font-ui); font-variant-caps: all-small-caps; letter-spacing: 0.04em; color: rgba(19,19,19,0.56)`. Text is `stack[0]` to `stack[3]` of the CURRENT project, skipping missing entries. They update with each step.

## Pill states (slot offset d, where d = -1 is above centre and d = +1 is below)
- Centre (d = 0): scale 1, opacity 1, blur 0.
- Below (d = +1, rest): scale 0.86, opacity 1, blur 0. When it moves into the centre it grows from 0.86 to 1 over MOVE_MS (incoming).
- Above (d = -1, rest): the outgoing pill ends at scale 0.86, opacity 0.55, `filter: blur(6px)`.
- During the move only: the outgoing pill gets a thin chromatic rim, blue on top, `filter: drop-shadow(0 -1px 0 #0062ff)`. Combine with the blur. Remove the rim when the move ends. AMOGHA-style orange is NOT used here: CLAUDE.md keeps orange on /work only. The bottom rim is `drop-shadow(0 1px 0 rgba(19,19,19,0.5))`. Log this conflict.
- Animate `transform`, `opacity` and `filter` only. Never animate top, left, width, height or box-shadow.
- Render slots d = -2 to +2. The frame clips the rest.

## Details panel (next to the frame; under it below 700px)
- Shows the current project: `title` (serif italic, 26px/39px, `var(--ink-primary)`), `subtitle` (one line, 16px/24px, `var(--ink-secondary)`), `stack.join(' · ')` (14px/20px), then links: `View project` (react-router `Link` to `/projects/${slug}`, styled as `.helin-arrow-link`-style text, 14px) and `Repository` (external, `repoUrl`, only when not null; `target="_blank" rel="noreferrer"`).
- Cross-fade: opacity only, 200ms `ease-out`. Start it at the moment each move starts, so it stays in sync. Two stacked layers are fine; the old one fades out while the new one fades in.
- Layout: desktop two columns, frame on the left at 50% width, panel vertically centred on the right. Below 700px the panel sits under the frame with 24px gap.

## Reduced motion
`prefers-reduced-motion: reduce`: no rAF, no timers, no blur or rim. The column is static with the first project (`constellation-lab`) centred. The panel shows the first project with no fade. Corner labels show that project's stack.

## Must NOT change
- Anything outside Home's Selected projects slot. /work and /about stay as they are (PillCarousel and DrumStack remain for /about).
- Data text in `portfolio.ts`. No new facts. Do not invent live URLs (liveUrl is null for all projects today).
- Packages, git, `.env*`, `portfolio-site\data\`, `.codex\`. No screenshots saved.
- Colours: black, white and blue `#0062ff` only on Home. No orange.

## Checks
1. Stop the dev server, then `npm run typecheck` and `npm run build` in `C:\ommd3076\Proejcts\OM\portfolio-site`.
2. Name these constants in the file: `HOLD_MS`, `MOVE_MS`, `EASE`, `PILL_W`, `PILL_H`, `GAP`, `FADE_MS`, and the mobile values. Report their values.
3. Off-screen check: with the reel scrolled out of view, the rAF count per second is 0 (count calls in a 2-second window and report).
4. The move uses only `transform`, `opacity` and `filter` (grep the file for `top:`, `left:` or `height:` inside transitions/keyframes; there should be none in animated rules).
5. Reduced motion: static as described above.
6. Report the average and worst rAF frame delta over 5 seconds while the reel is on screen (use `performance.now()` in the browser console). Target: average 16.7ms or less, no frame over 33ms. The main session will measure this live; say if you did not.

## Report
Write `C:\ommd3076\Proejcts\OM\docs\briefs\Q2-report.md` (under 40 lines): files changed, constant values, the 460px and 568px heights, the 24px mobile gap, check results, and any deviation.
