# New portfolio plan (2026-12-14)

The owner's brief from 2026-12-14 is this: clear the clutter, move the old Cerenetics work page out (done: private repo `ommd3076/cerenetics-work-page`), and build one new portfolio from the motion references in `refs/links.txt`. See `REFERENCE-STUDY.md`. It has no variations and no variation engine.

## Direction

One long, calm, scroll-told page in two inks. It takes its world from R6 (cream and ultramarine, serif type and grain) and its moving pieces from the other references. Each motion appears once, in the section where it means something.

- **Colours:** cream `#FEF1D0` (ground), ultramarine `#1C1C8C` (ink and deep panels), cobalt `#2348D8` (the clock panel), orange `#F5A623` (the tracer accent, used rarely) and ink `#0E0E2C` (body text). Grain sits on cream at 3 to 4% opacity.
- **Type:** Instrument Serif for display, Geist for text, Geist Mono for labels. Tiny caps labels use 0.12em tracking.
- **Shape:** the capsule (pill) is the one recurring shape.
- **Motion law:** constant-speed loops or hold-then-snap steps only. Animate only `transform`, `opacity`, `clip-path` or canvas. Lenis smooth scroll. Every piece has a still version under `prefers-reduced-motion`.
- **Facts:** only from `src/data/portfolio.ts` and the owner. The name is "Om M Doddamani" and he is a third-year ISE student at VVCE, Mysuru. On papers: a few are under review and one is accepted at Elsevier, not yet published. Never "PRISM accepted".

## Page `/` (sections in order)

| # | Section | Reference | Content | Motion |
|---|---|---|---|---|
| 0 | Opening (first visit, skippable, under 2.4 s) | R9 helix | Words from the project names draw on as a helix in ultramarine on cream | The helix draws on, then collapses into the hero name. Session-once. |
| 1 | Hero | R6 and R8 | The name in large serif, a small caps tagline "• THIRD-YEAR ISE STUDENT · VVCE, MYSURU •", and "Scroll to explore" | An orbital-type sphere (canvas 2D) built from the 10 principle titles, with highlight blocks in ultramarine, orange and cream only. It rotates slowly and blocks re-assign every 2 frames. |
| 2 | About and time | R1 and R6 | The summary paragraph from `portfolio.ts`, revealed word by word, beside a golden-spiral clock showing **live Mysuru time (IST)** | The clock tracer sweeps linearly and leaves an orange trail. A giant arc horizon cuts into the section. |
| 3 | Work | R3 and R4 | The five projects: Constellation Lab, Costellar, RuleCanvas, Super Harness, Meridian Folio | A pinned vertical pill carousel steps on scroll (250 ms ease-in-out snap per project), with liquid-glass smear on the edge cards (SVG displacement, blur and RGB offset). Beside it, a drum card stack shows the active project's summary, layer and repo link (330 ms grow and collapse). |
| 4 | Principles | R2 | The 10 principle titles, as stacked capsules | Capsule widths and offsets morph continuously (6 s loop). Mesh gradients stay within the palette. |
| 5 | Notes bento | R5 | Education, papers status (confirmed wording only), the portrait `om-portrait.png`, and contact | Static layout. List edges fade. |
| 6 | Footer | R9 | Links to LinkedIn, GitHub and email, plus the name | A small contact helix and the section progress dots (R6 "Insights ••••••"). |

Throughout, sections are marked with numbered circles (01 to 06) and a dot progress rail sits at the lower left.

Route `/projects/:slug` holds a project detail page in the same system. There is also a 404 page.

## Tickets (AGY builds; one Haiku brief per ticket)

1. **N1 Foundation:** clean slate. Remove the old pages, components and e2e. Keep `src/data/portfolio.ts`, `public/om-portrait.png` and the fonts. Add tokens, grain, Lenis, routes, the section shell with real content and no motion, and the ISE and name fix in the data file.
2. **N2:** the hero orbital sphere and the opening helix.
3. **N3:** the spiral clock, the arc horizon and the word reveal.
4. **N4:** the work pill carousel and the drum stack.
5. **N5:** the principle capsules. **N6:** the bento, footer helix and progress rail.
6. **N7:** a QA pass covering reduced motion, 390 px mobile and 60 fps checks.

Checks for every ticket are `npm run typecheck` and `npm run build`, plus my live check at 1536x864, 1536x690 and 390 wide.
- N7 carry: hide the lower-left progress rail below 900px wide (it overlaps the hero sphere at 390).
- N7 carry: SpiralClock tracer should sit at the spiral point on the clock angle seconds × 6° (as R1), not move by arc length; numerals 5 and 8 sit within about 15 px of the pivot, so push them to the next turn outward.
