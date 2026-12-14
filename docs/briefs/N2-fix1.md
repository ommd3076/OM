# N2 fix round 1 (measured live at 1536x864)

1. **Frame rate, blocker.** With the hero on screen the page runs at **148.9 ms per frame (about 7 fps)**. With the hero off screen it runs at 16.7 ms. The cause is `OrbitalType.tsx` `drawFrame`: every frame it builds an object per glyph, sorts the whole array, and calls `save`, `translate`, `rotate`, `scale`, `fillText` and `restore` for every glyph, using a variable font. Rebuild the draw path so it does this instead:
   - Pre-render every unique glyph once into an offscreen **glyph atlas**, one atlas per text colour (ultramarine, cream, ink), at DPR. Rebuild the atlas only on resize or font load.
   - Draw each glyph with `ctx.setTransform(a,b,c,d,e,f)` and `ctx.drawImage(atlas, sx,sy,sw,sh, ...)`. Do not call `save()` or `restore()` per glyph. Do not call `fillText` in the loop.
   - Do not sort per frame. Draw in **two passes**: first the back half (z < 0) of every ring at 25% alpha, then the front half (z ≥ 0) at 100%. Order inside a pass does not matter.
   - Allocate nothing per frame: reuse typed arrays for the projected positions.
   - Target: `drawFrame` must take **under 4 ms** (measure with `performance.now()`), and the page must hold about 16.7 ms per frame with the hero on screen. Apply the same treatment to `HelixOpening.tsx`.
2. **Highlights are wrong.** Today each highlight is one straight rectangle at the word's middle. On the curved rings it shows as detached bars, and it covers parts of neighbouring words: the screen shows fragments like "FIERS", "LA", "PER" and "DIAN" inside blocks. Instead, draw the highlight **per glyph cell**: before drawing each glyph of a highlighted word, fill its own small rotated cell (glyph advance width × (font size + 4 px)). The block then bends with the ring, covers exactly that word, and nothing else. The ✱ separator is never highlighted.
3. **The text repeats per ring.** Every ring restarts the text, so the sphere only shows "FORMAL FOUNDATIONS ✱ HONEST PROVENANCE" over and over. Make the text **one continuous stream**: ring 2 continues where ring 1 ended, and so on. All ten principle titles must appear before any title repeats.
4. **The hero name breaks inside a word.** At 1536 wide it renders as "Om M / Doddaman / i": the h1 is 536 px wide at 138 px font size. Rules:
   - A word must never break. Set `overflow-wrap: normal; word-break: keep-all; hyphens: none;` on the h1, and render "Om M" and "Doddamani" as two lines with `white-space: nowrap` on each.
   - Lower the size to `clamp(52px, 7.2vw, 124px)` and give the copy column enough width that "Doddamani" fits on one line at every width from 390 to 1920.
   - Check at 1536x864, 1536x690, 1280x800 and 390x844.
5. **Opening helix:** apply items 1 to 3 to it as well (atlas, per-glyph highlight cells, whole words only).

The rules are the same as before: no git, no installs, no `.env`, no `portfolio-site/data/`, no `.codex/`, no saved screenshots. Change only `src/components/hero/OrbitalType.tsx`, `src/components/opening/HelixOpening.tsx`, the hero CSS in `src/styles/tokens.css`, and the hero markup in `src/pages/HomePage.tsx`. Write the report to `C:\ommd3076\Proejcts\OM\docs\briefs\N2-fix1-report.md`, including the measured `drawFrame` time if you can run it.
