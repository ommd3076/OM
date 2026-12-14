# Build brief N7: final polish and QA pass

Project: `C:\ommd3076\Proejcts\OM\portfolio-site` (React + Vite). Work on branch `work-page`. Do not commit, do not add or remove packages, do not touch git, `.env` files, `portfolio-site/data/`, `.codex/`, or any saved screenshots. Do not change any visible text. Do not invent text or claims.

Scope: fix only the items below. Everything that already passed (sphere, helix, clock, arc, reveal, carousel, drum, capsules, bento, footer) keeps its look and timing except for the fixes listed here.

## 1. PLAN carry items (exact fixes)

**1a. SpiralClock tracer by clock angle.** File: `src/components/about/SpiralClock.tsx`.
- Current: lines 276-278 place the tracer by arc length (`pos = frac * totalLen`, `sampleAtArc(pos)`). Replace this.
- New: the tracer sits on the spiral at clock angle `secTotal * 6` degrees, measured clockwise from 12 o'clock around the pivot (`eyeX, eyeY`). Use the outermost spiral turn, the same ray test the numerals use (lines 197-229).
- Implementation: in `buildGeometry`, precompute a lookup of about 720 entries (0.5 degree steps) that maps clock angle to the spiral arc position of the outermost hit. In `drawFrame`, interpolate that lookup for the tracer. Keep the comet trail running along the spiral and ending at the tracer.
- Reduced motion: `secTotal` is whole seconds, so the tracer jumps once per second with no trail (already the case; keep it).

**1b. SpiralClock numerals 5 and 8.** Same file, lines 226-227 (`pull = Math.max(22, ...)`).
- Numerals 5 and 8 currently sit about 15 px from the pivot. Push them to the next turn outward: at least 40 px from the pivot, on the outer turn.
- Other numerals keep their current placement.

**1c. Progress rail hidden below 900px.** File: `src/styles/tokens.css`.
- The `.dot-rail` rule (lines 161-190) has no width rule below 900px. Add a `@media (max-width: 899px) { .dot-rail { display: none; } }` block after it. Leave the existing 767px block as it is.
- Reason: at 390px the rail overlaps the hero sphere. The rail markup is in `src/pages/HomePage.tsx` lines 123-132; do not change the markup.

## 2. Reduced motion (`prefers-reduced-motion: reduce`)

Check each piece in the reduced branch and fix any that still move. Expected still state in brackets.

- Opening helix (`src/components/opening/HelixOpening.tsx`, check near line 155): never shows. [skip the opening entirely]
- Hero sphere (`src/components/hero/OrbitalType.tsx`, check near line 219): still. [no rotation, no block re-assignment]
- Clock (`SpiralClock.tsx`, lines 293 and 386-391): ticks once per second, no trail. [already implemented; verify]
- Arc horizon (`src/pages/HomePage.tsx`, lines 77-79): static. [already implemented; verify]
- Word ink reveal (`src/components/text/InkReveal.tsx`, lines 11 and 21): plain text.
- Work carousel (`src/components/work/PillCarousel.tsx`, lines 34 and 51): plain list, no snap steps.
- Drum stack (`src/components/work/DrumStack.tsx`): no 330 ms grow or collapse; show the active card state directly.
- Principle capsules (`HomePage.tsx`, the `principles-list` block): no morphing. Check `src/styles/tokens.css` for any animation or transition on `.principle-item`; add a reduced-motion rule that removes it.
- Footer helix: see section 7. If not present in `src/`, say so in the report; do not build it.
- Lenis: `src/lib/lenis.ts` line 7 returns early under reduced motion. Verify `startLenis` returns null in that case and `stopLenis` in `src/App.tsx` (lines 9-14) handles null.
- Also search `src/styles/` and `src/components/` for `transition` and `animation` rules, and make each one `none` under `@media (prefers-reduced-motion: reduce)`.

## 3. Accessibility

- One h1 on `/`: the hero name in `HomePage.tsx` line 142 is the only h1 rendered on `/`. `NotFound.tsx` and `ProjectDetail.tsx` render their own h1 on their routes only. Confirm, do not add.
- Section headings are h2 (`HomePage.tsx` lines 162, 188, 195, 259). The sub-headings are h3 (line 173). Principle titles use `<strong>` (line 203) and stay as they are.
- Every canvas has `aria-hidden="true"`: `SpiralClock.tsx` line 458, `OrbitalType.tsx` line 606, `HelixOpening.tsx` line 575 already do. Check that no other canvas exists. Fix any that lacks it.
- Visible focus ring on every link and button: `src/styles/tokens.css` lines 67-70 use `outline: 2px solid var(--ultramarine); outline-offset: 2px;`. Change the offset to `3px`. Search `src/` for `outline: none` or `outline: 0` and remove any that would hide the ring on a link or button.
- Contrast at least 4.5:1 for body text. Body is ink `#0E0E2C` on cream `#FEF1D0`, and cream `#FEF1D0` on ultramarine `#1C1C8C` in the about arc band. Both are well above 4.5:1; compute and record the two ratios in the report. Check the label text colour on the cobalt clock panel too (white at 0.7 alpha on `#2348D8`); if it falls below 4.5:1, report it and do not change the colour.
- `lang="en"`: `index.html` line 2 already has it. Verify only.

## 4. Meta

- `index.html` line 12: change the title from `Om M Doddamani — AI Systems &amp; Software Engineering` to `Om M Doddamani`.
- Keep the existing description (`index.html` lines 13-16) exactly as it is.
- No favicon work. Keep the existing inline icon as it is.
- Known conflict: `HomePage.tsx` line 42 sets `document.title` at runtime to `${fullName} — ${roleHeadline}`, which overrides the static title on `/`. Do not change that line. Note the conflict in the report so the owner can decide.

## 5. Remove unused code

- Delete `src/hooks/useReducedMotion.ts`. Its only match in `src/` is its own definition; nothing imports it.
- In `src/styles/tokens.css`, delete the `.work-grid` block with its 767px-and-up media query (lines 192-204) and the `.work-card` block (lines 206-216). No file in `src/` uses either class.
- All other files in `src/` are imported (checked: `main.tsx` imports `tokens.css` and `grain.css`; `App.tsx` imports `lib/lenis`, `HomePage`, `NotFound`, `ProjectDetail`; `PillCarousel.tsx` imports `work.css`). Do not delete any other file.
- Report the list of deleted files and selectors.

## 6. Must not

- No visible text changes, no new copy, no new packages, no git operations, no edits to `.env`, `portfolio-site/data/`, `.codex/`, or screenshot files.
- Do not change the look or timing of the sphere, helix, clock, arc, reveal, carousel, drum, capsules, bento, or footer, except the fixes in sections 1 to 5.

## 7. Known gaps to report (do not build)

- The footer helix (N6) is not in `portfolio-site/src/`. The helix in `src/components/opening/HelixOpening.tsx` is the only helix component. Report whether the footer helix exists anywhere else in the project, and stop there.
- The bento (N6) is static markup in `HomePage.tsx` (lines 213-255). Leave it.
- The 60 fps check and the 1536x864, 1536x690 and 390 wide live checks are owner checks. Note them as pending.

## 8. Checks and report

1. Run `npm run typecheck` in `portfolio-site`. It must exit 0.
2. Run `npm run build` in `portfolio-site`. It must exit 0.
3. Record the build output size: total size of `dist/` and the largest JS and CSS files, with gzip sizes if the build prints them.
4. Write `C:\ommd3076\Proejcts\OM\docs\briefs\N7-report.md` containing:
   - files changed, each with a one-line summary;
   - files and selectors deleted;
   - reduced-motion checklist result, one line per piece;
   - contrast ratios;
   - typecheck and build exit codes and build size;
   - the title conflict (section 4) and the known gaps (section 7);
   - owner checks still pending.
5. Keep the report short. No screenshots.

## Fault found in the N5 live check (fix first)
- At 390 x 844 the page scrolls sideways: `document.documentElement.scrollWidth` is **858**. `<section id="principles">` has scrollWidth 834 because the capsules' oversized drifting gradient layers and translateX run past the section. Fix in `src/components/principles/CapsuleStack.tsx` and its CSS: give each capsule `overflow: hidden` (its own rounded box) and the stack `overflow-x: clip`, without changing the look or the motion. Also add `overflow-x: clip` on `html` as a safety net. After the fix, `document.documentElement.scrollWidth` must be 390 at 390 wide and 1536 at 1536 wide.
- Footer helix reads small and cramped at 1536: raise its radius to 90px and pitch to 36px (3 turns), keeping the same drawing pipeline.
