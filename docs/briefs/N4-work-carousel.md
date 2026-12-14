# N4 build brief: work pill carousel and drum stack

For: Antigravity (AGY). Owner: OM. Do not start other tickets. Do not change code outside the files named here.

## Read first

- `docs/new-build/PLAN.md` (section 3 "Work", ticket N4)
- `docs/new-build/REFERENCE-STUDY.md` rows R3 (vertical liquid-glass step carousel) and R4 (drum card stack)
- `portfolio-site/src/pages/HomePage.tsx`: the current `<section id="work" className="section-block">` block (static grid of `Link` cards, `workProjects.map`). Replace only this section's body.
- `portfolio-site/src/styles/tokens.css`: palette variables (`--cream`, `--ultramarine`, `--cobalt`, `--orange`, `--ink`), font variables (`--font-display`, `--font-text`, `--font-label`), `.label-caps`, `.section-marker`.
- `portfolio-site/src/data/portfolio.ts`: read only these fields for the five projects. Slugs: `constellation-lab`, `costellar`, `rulecanvas`, `super-harness`, `meridian-folio`.
  - `slug`, `title`, `subtitle`, `previewSummary`, `stack` (array), `repoUrl` (present on all five; render the repo link only when it is set).
  - Do not copy or invent any other text. Use the data strings exactly.

Never open `.env` files, `portfolio-site/data/`, or `.codex/`.

## Do not touch

- `src/components/hero/`, `src/components/opening/`, `src/components/about/`, `src/components/text/` (other tickets).
- `package.json` and lockfiles. No new packages. No git commands.

## Files to create or change

- Create `portfolio-site/src/components/work/PillCarousel.tsx`.
- Create `portfolio-site/src/components/work/DrumStack.tsx`.
- Edit `portfolio-site/src/pages/HomePage.tsx`: replace the body of `<section id="work">` with the two components. Keep the `SectionMarker number="03"`, the heading and the summary.
- Edit `portfolio-site/src/styles/tokens.css` only if a new token is needed. Prefer a scoped stylesheet next to the components (for example `work/work.css`) imported by `PillCarousel.tsx`.

## A. Pinned pill carousel (R3): `src/components/work/PillCarousel.tsx`

Desktop (>= 900px):
- `<section id="work">` becomes a scroll-pinned stage. Outer wrapper is 500vh tall. Inner element is `position: sticky; top: 0; height: 100vh`.
- Two columns inside the sticky stage. Left column is 44% wide and holds a vertical column of five pill cards. Right column holds the drum stack (part B).
- Each pill card: 300px wide x 420px tall, `border-radius: 150px` (stadium).
- Card colours: background `#1C1C8C` (ultramarine), text cream.
  - Project title in Instrument Serif 44px, cream, centred.
  - Project index "01" to "05" in Geist Mono 11px at the top of the card.
  - First item of `stack` in Geist Mono 11px at the bottom of the card.
- Cards are stacked vertically with 24px gaps. The active card is vertically centred in the stage. The cards above and below are partly visible, cropped by the stage edges.

Stepping:
- Scroll progress through the 500vh wrapper maps to the active index 0 to 4. Each project owns 100vh of scroll.
- When the index changes, the column translates by exactly one slot (card height + gap = 444px) over 250ms with `cubic-bezier(0.65, 0, 0.35, 1)`.
- Then it HOLDS. No motion between steps. This is hold-then-snap. Never scrub the position continuously with scroll.
- Only `transform` and `opacity` animate.

Liquid-glass edge smear on non-active cards:
- Non-active cards get an SVG filter. The filter has:
  - `feTurbulence` with `baseFrequency="0 0.06"`
  - `feDisplacementMap` with `scale="18"` on the Y axis
  - a 1.5px RGB split made from two `feOffset` copies, coloured `#F5A623` and `#2348D8`, blended at 35% under the card
- Non-active cards also get `opacity: 0.55`.
- The active card has no filter and full opacity.
- The filter change is a class swap done instantly at the snap midpoint (125ms into the 250ms snap). Do not animate the filter.

Mobile (< 900px):
- No pinning. No SVG filter.
- A horizontal scroll-snap row of the same pills at 240 x 336 (radius 120px), `scroll-snap-type: x mandatory` on the row, `scroll-snap-align: center` on each pill.
- Under each pill, show that project's drum card as a simple card (the part B expanded card, no animation).

## B. Drum card stack (R4): `src/components/work/DrumStack.tsx`

- Right column, width 520px on desktop.
- The active project shows as an expanded card:
  - background `#FEF1D0` (cream)
  - 1px border in `#1C1C8C` at 20% opacity
  - `border-radius: 28px`
  - padding 32px
  - title in Instrument Serif 40px, ultramarine
  - subtitle in Geist 16px
  - `previewSummary` in Geist 18/28
  - `stack` as pill chips: Geist Mono 11px, uppercase, 1px border
  - a "View project" link to `/projects/<slug>`
  - a "Repository" link to `repoUrl`, only when `repoUrl` is set
- Above and below the expanded card, show collapsed pills for the previous and next project: height 56px, `border-radius: 28px`, showing only the title in Geist 15px.
- Index change (same moment as the 250ms snap, at the snap start):
  - the next pill grows into the full card
  - the current card collapses into a pill and moves to the other side
  - duration 330ms, `cubic-bezier(0.16, 1, 0.3, 1)`
  - animate with `transform` (scale/translate) and `opacity`, plus `clip-path: inset(...)` for the height change
  - no `height` or `width` animation

The two link labels "View project" and "Repository" are UI labels. They are the only text not taken from the data file.

## C. Reduced motion

- Under `prefers-reduced-motion: reduce`:
  - no pinning. Render a normal-flow list of five pill and card pairs (pill, then its expanded card).
  - no SVG filters
  - no transitions or animations
  - all cards are fully opaque

## Must not

- No new facts and no invented text. The only extra strings allowed are the two UI labels "View project" and "Repository", plus the index numbers "01" to "05".
- No new packages. No git commands. No `.env`, no `portfolio-site/data/`, no `.codex/`.
- No saved screenshots in the repo. Take checks in the browser only and do not write image files.
- Do not change the other sections, the data file, or the routes.
- Do not animate `height`, `width`, `top`, `left` or the filter property.

## Checks

1. `npm run typecheck` exits 0.
2. `npm run build` exits 0.
3. At 1536x864, scroll through the work section. Scrolling through the work steps should produce exactly five snaps (one per project). Each snap lasts 250ms, then the page holds still.
4. Edge (non-active) pill cards look smeared with the liquid-glass fringe. The active card is crisp.
5. The drum transition takes 330ms.
6. During snaps, frame time stays around 16.7ms (60 fps). Check in the browser Performance panel.
7. At 390px wide: no horizontal page overflow (`document.documentElement.scrollWidth <= window.innerWidth`). The pill row scroll-snaps, one pill centred at a time.
8. With reduced motion emulated, the section shows the plain list of five pill and card pairs, with no pinning and no motion.

## Report

Write the report to `C:\ommd3076\Proejcts\OM\docs\briefs\N4-report.md`. Include:
- files changed (absolute paths)
- typecheck and build exit codes
- results of checks 3 to 8 (pass or fail, with the measured number where relevant)
- any spec point you could not meet, and why
