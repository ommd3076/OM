# S6 — About story: second live-check fixes

Measured live after S5. Modify `portfolio-site/src/about-story/` only; keep timings.

1. **Hero at 390×844**: the h1 "OM M DODDAMANI CERENETICS" renders as one row with the 3rem letter-spacing and runs off both edges ("ODDAMANI CERENE"). Under 768px stack the three lines vertically, letter-spacing ≤ 0.35em, font-size so "DODDAMANI" fits 390 − 2×20px. Desktop unchanged.
2. **Cycle at 390**: the section-index ring "06" overlaps the first letters of "Five layers". Under 768px put the ring above the title (its own row, 24px gap). Check the same for every section-index (01–07) at 390.
3. **Ten habits at 390**: midway through `.solution` the screen is empty (only the travel line). Under 768px make sure the horizontal track still brings each tip through the viewport, or stack the 10 tips vertically with the HabitCanvas above each (preferred if the travel math can't fit).
4. **Book, right page**: the papers text on the right page is upside down / mirrored. Flip that page's canvas drawing (rotate 180° or mirror per the UV) so it reads correctly when the book is open at the end of the scroll.
5. **Phone scene**: the four BUILD/TEST/SHIP/VERIFY cards are not visible when the scene is at 50% (only the blue bend planes show). Make them visible: check their parent, scale (final scale 1 in world units may be tiny if the parent is scaled), and that they are inside the reveal timeline; target ~0.35 of the phone's width each.
6. **Ender**: the HabitCanvas tile still covers the middle of "Email, GitHub and LinkedIn are just below." at 40% through `.ender`. The text must sit above every drifting tile (z-index on the text wrapper higher than the media container, and the media container must not create a stacking context above it).

## Report
`docs/briefs/S6-report.md`: each item and what you did; typecheck/build tails.
