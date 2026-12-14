# Build brief N2 - Hero orbital sphere and opening helix

Project root: `C:\ommd3076\Proejcts\OM\portfolio-site\` (paths below are relative to it).
Source of truth: `docs\new-build\PLAN.md` (ticket N2) and `docs\new-build\REFERENCE-STUDY.md` (R8, R9).
Base: ticket N1 is done (`docs\briefs\N1-foundation.md`). `src/pages/HomePage.tsx` has `<section id="hero">` with the name, and section 0 is an empty slot. Tokens are in `src/styles/tokens.css`.

## 1. Goal

Add two canvas 2D pieces that use only text already in `src/data/portfolio.ts`: a rotating orbital-type sphere in the hero (A), and a one-time opening helix (B). Nothing else on the page changes.

## 2. Text (copy exactly, do not edit)

Principle titles (`benefits.items[].title`, in this order):
1. Independent Verifiers
2. Honest Provenance
3. Formal Foundations
4. Explainable Logic
5. Explicit Permission Gates
6. Local-First Cryptography
7. First-Principles Media
8. Unvarnished Failure Notes
9. Instruments Over Hype
10. Clean Stack Discipline

Project titles (`showcaseProjects[].title`, slugs constellation-lab, costellar, rulecanvas, super-harness, meridian-folio, in this order):
1. Constellation Lab
2. Costellar (AstroFA)
3. RuleCanvas
4. Super Harness
5. Meridian Folio

Separator: two spaces, U+2731 (the asterisk glyph), two spaces. Written as `"  ✱  "`.

Definition used in both parts: a "word" is one whitespace-separated token of the title text. The separator glyph is never a word, so it is never highlighted.

## 3. Files

Create:
- `src/components/hero/OrbitalType.tsx` (part A)
- `src/components/opening/HelixOpening.tsx` (part B)

Edit:
- `src/pages/HomePage.tsx`: place `<OrbitalType />` inside `<section id="hero">`, beside the name (layout in 4). Replace the section-0 placeholder with `<HelixOpening />`.
- `src/styles/tokens.css`: only if a size token is needed. Do not change existing values.

Keep all the drawing code inside the two component files. Duplicate any small helper (easing, flicker) rather than adding a shared file.

## 4. Part A: OrbitalType (reference R8)

Layout:
- 900px wide and above: canvas 560 x 560 CSS px in the right column of the hero. The name stays in the left column, on top. The canvas must never cover the name.
- Below 900px: canvas 340 x 340 CSS px, centred under the name block. The name is never overlapped.
- `aria-hidden="true"` on the canvas. No visible text is added.

Canvas setup:
- DPR = min(devicePixelRatio, 2). Size the backing store from the CSS size. Use ResizeObserver to resize. Reset the transform on each resize.
- Background transparent (the cream ground shows through).
- Font: 13px Geist Mono, uppercase. 11px below 900px wide. Before the first draw, `await document.fonts.load('13px "Geist Mono"')`.

Geometry:
- R = 0.42 x CSS canvas size. Camera distance D = 3R.
- 11 latitude rings at -75, -60, ..., +75 degrees (step 15). A ring at latitude φ has radius r = R cos φ and height y = R sin φ. Ring 0 is the top (+75).
- On each ring, lay glyphs one by one at constant arc spacing: advance = measured glyph width + 1px. The text stream repeats the joined title string to fill the ring.
- Each glyph is rotated in the screen plane to the projected tangent of its ring at that point.

Projection (every frame):
- Angle a = 0.10 rad/s x elapsed seconds, about the vertical axis. Then a fixed tilt of 18 degrees about the x axis. Linear, no easing.
- Perspective: s = D / (D - z), screenX = cx + x s, screenY = cy + y s. z is positive toward the viewer.
- Glyphs with z < 0 are drawn at alpha 0.25. Glyphs with z >= 0 are drawn at alpha 1. Draw back glyphs first, then front.
- Ink colour: ultramarine #1C1C8C on the cream ground.

Highlight blocks:
- At any moment about 12% of word tokens are highlighted. Each highlight is a filled rectangle behind the word, padded 2px 4px, rotated with the word. Draw it before the glyphs.
- Colours, picked at random with equal weight: ultramarine #1C1C8C (word text cream #FEF1D0), orange #F5A623 (word text ink #0E0E2C), cobalt #2348D8 (word text cream #FEF1D0).
- Re-pick the highlighted set every 2 animation frames (30 Hz). Rotation stays smooth; only the set changes.

Intro:
- On first paint the sphere grows from a point to full size over 1.8s. Size factor k = ease(clamp(t / 1.8s)), with ease = cubic-bezier(0.16, 1, 0.3, 1). Evaluate the bezier in JS (solve x, then read y).
- Rings appear top to bottom: ring i is visible from t = i x 60 ms.
- Rotation starts at t = 0.

Pause and resume:
- Run the RAF loop only while the canvas intersects the viewport (IntersectionObserver) and `document.visibilityState === 'visible'`.
- Advance time by the frame delta, clamped to 50 ms, so resuming does not jump the rotation.

Reduced motion (`matchMedia('(prefers-reduced-motion: reduce)')`):
- Draw one still frame after layout: k = 1, all rings visible, 18 degree tilt, rotation angle 0, and a fixed seeded set of 12% of words highlighted. No intro, no RAF loop. Redraw on resize only.

## 5. Part B: HelixOpening (reference R9)

Show rule:
- Render only if reduced motion is off and `sessionStorage.getItem('om.opening.seen') !== '1'`.
- When the opening starts, set `om.opening.seen` to `'1'`, so a reload does not replay it. Wrap all storage calls in try/catch.
- Once per browser session, not per page load.

Skip:
- Any pointerdown, keydown, wheel or touchstart on window ends it at once. Use passive listeners. Remove all listeners on unmount.
- A skip runs the 300 ms opacity fade (below) and then unmounts. It does not run the collapse.

Overlay:
- `position: fixed; inset: 0;` background #FEF1D0; z-index 1000 (above everything). One canvas fills it, `aria-hidden="true"`. No visible text.
- DPR cap 2, resize on window resize.

Helix:
- Text: the five project titles joined with `"  ✱  "`. One helix ribbon: repeat the joined string along the path until it fills the whole helix. (Five titles alone are about one turn; the helix is 4.5 turns.)
- Radius r = 120 px desktop, 80 px below 768px wide. Pitch 46 px per turn. 4.5 turns. Vertical axis, centred on the viewport.
- Parametrise by θ from 0 to 4.5 x 2π: x = r cos θ, z = r sin θ, y = (θ / 2π - 2.25) x 46. Glyphs laid at constant arc length along the path, starting at θ = 0 (top).
- Perspective D = 3r. Back glyphs (z < 0) at alpha 0.25, front at 1. Draw back first. Glyphs rotated to the projected path tangent.
- Ink ultramarine #1C1C8C. Highlight blocks: orange #F5A623 (text ink #0E0E2C) and cobalt #2348D8 (text cream #FEF1D0) only. About 12% of words, re-picked every 2 frames. Use no ultramarine block here.

Timeline (t = seconds since mount):
- 0.0 to 1.2: draw-on. Visible glyph count = linear(t / 1.2) x total glyphs, revealed in path order from the top. Angle stays 0.
- 1.2 to 1.8: rotation. Angle = 0.6 rad/s x (t - 1.2). Linear.
- 1.8 to 2.3: collapse. Radius = r x (1 - e), where e = cubic-bezier(0.7, 0, 0.84, 0) applied to clamp((t - 1.8) / 0.5). Rotation continues at 0.6 rad/s during the collapse. Pitch does not change.
- 2.0 to 2.3: overlay opacity = 1 - clamp((t - 2.0) / 0.3).
- At t = 2.3: stop the loop, remove the overlay from the DOM, remove listeners. Total under 2.4s.

Performance:
- Canvas drawing and overlay opacity only. No layout reads in the frame loop. Measure glyph widths once per font size. Target 60 fps.

## 6. Must not change

- Everything from N1 outside the two new component files and the hero layout in `HomePage.tsx`. That includes the other sections, the token values, Lenis, the routes and the data.
- No new text anywhere. Only the titles in section 2 appear.
- Do not edit `src/data/portfolio.ts`, `package.json`, `package-lock.json`, `tsconfig.json` or `vite.config.ts`.
- No new packages. No CSS transitions or keyframes for these pieces. Only canvas drawing and opacity.
- No git commands of any kind.
- Do not open any `.env` file.
- Do not read or write anything under `portfolio-site/data/` or `.codex/`.
- Save no screenshots or image files to disk. Look at the page in the browser only.
- Do not add console logs or debug code to committed files.

## 7. How to check

1. In `portfolio-site/`: `npm run typecheck` exits 0.
2. In `portfolio-site/`: `npm run build` exits 0.
3. `npm run dev`, open `/` at 1536 x 864:
   - The name is on the left and the sphere is on the right. The sphere rotates smoothly, and the highlight flicker is visible.
   - Scroll the sphere out of view: the RAF loop stops (DevTools Performance shows no frames for it). Hide the tab: the loop stops.
4. Reduced motion: DevTools, Rendering, emulate `prefers-reduced-motion: reduce`, then reload `/`. The sphere is still and tilted with a fixed highlight set. The opening never shows. Remove the emulation afterwards.
5. Opening: clear sessionStorage (or open a new tab). The helix shows, draws on, rotates, collapses and ends at about 2.3s. Reload the same tab: no opening. Click during the opening: it ends at once.
6. At 390px wide, on `/`: `document.documentElement.scrollWidth <= 390`. The name's bounding box does not intersect the sphere canvas's bounding box.
7. The helix radius is 80 px at 390 wide and 120 px at 1536 wide.
8. Frame rate: DevTools Performance during the sphere and the opening. Target 60 fps.

## 8. Report

Write `C:\ommd3076\Proejcts\OM\docs\briefs\N2-report.md` with:
- Files created and changed (path, one line each).
- Check results (typecheck, build, sphere checks, opening checks, reduced motion, 390px overflow and name overlap, frame rate), each pass or fail with a short output summary.
- Every place you had to decide something this brief did not settle. Include at least: the word unit, the helix text repeat, and whether rotation continues during the collapse.
- Anything you could not do, and why.

## Decisions already made (do not change)
- Highlight unit: one word = one run of characters between spaces or the ✱ separator. The ✱ itself is never highlighted.
- Helix text: repeat the joined project titles until the 4.5-turn path is full. Never cut a word in half at the end; stop at the last whole word.
- During the collapse (1.8 to 2.3 s) the helix keeps rotating at 0.6 rad/s.

## Small fix carried from the N1 check
- `src/pages/NotFound.tsx`: render only recovery links whose route exists now (`/`, `/#work`, or `/projects/<real slug>`). Drop the links to the old Projects index, About and Roadmap routes. Do not edit their text in `portfolio.ts`.
