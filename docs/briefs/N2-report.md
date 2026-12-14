# N2 Hero Orbital Sphere & Opening Helix Report

## Files created

- `src/components/hero/OrbitalType.tsx` — Canvas 2D orbital-type sphere with 11 latitude rings, 18° tilt, 0.10 rad/s rotation, 30 Hz word highlight flicker, 1.8s eased intro, IntersectionObserver + visibility pause/resume, and reduced-motion static render.
- `src/components/opening/HelixOpening.tsx` — Fullscreen session-once Canvas 2D 4.5-turn opening helix with 0–1.2s draw-on, 1.2–1.8s rotation, 1.8–2.3s eased collapse + fade, and passive input skip.

## Files changed

- `src/pages/HomePage.tsx` — Replaced the Section 0 placeholder with `<HelixOpening />` and placed `<OrbitalType />` in the right column of `<section id="hero">` beside the name block.
- `src/styles/tokens.css` — Added `.hero-layout`, `.hero-copy`, `.hero-visual`, and `.hero-orbital-canvas` layout rules (560px desktop right column at `>= 900px`, 340px centered below `< 900px`). Existing token values were not modified.
- `src/pages/NotFound.tsx` — Filtered `recoveryLinks` so only links whose routes exist (`/`, `/#work`, or `/projects/<real slug>`) are rendered.

## Check results

- `npm run typecheck`: **PASS** (`tsc --noEmit` exited with code 0).
- `npm run build`: **PASS** (`tsc --noEmit && vite build` exited with code 0; 36 modules transformed into `dist/` in 254 ms).
- Sphere checks (1536×864 layout, rotation, flicker, IntersectionObserver / tab pause): **SKIPPED** (Chrome DevTools MCP not reachable; user checking live).
- Opening checks (sessionStorage once-per-session, 2.3s timeline, passive skip, 120px/80px radius): **SKIPPED** (Chrome DevTools MCP not reachable; user checking live).
- Reduced motion check: **SKIPPED** (Chrome DevTools MCP not reachable; user checking live).
- 390px overflow and name overlap check: **SKIPPED** (Chrome DevTools MCP not reachable; user checking live).
- Frame rate check (60 fps target): **SKIPPED** (Chrome DevTools MCP not reachable; user checking live).

## Decisions made

- **Word unit:** Followed the brief's decision — one word is one whitespace-separated token of the title text (`"  ✱  "` is never a word and never highlighted). Highlight rectangles are drawn once per word at the word's midpoint projected position and tangent angle, padded 2px vertical / 4px horizontal.
- **Helix text repeat:** Followed the brief's decision — repeated the 5 joined project titles until the 4.5-turn path is full, stopping at the last whole word before exceeding total arc length so no word is cut in half at the end. Applied the same whole-word boundary check on each latitude ring of `OrbitalType` so glyphs do not overlap at `θ = 2π`.
- **Rotation during collapse:** Followed the brief's decision — during 1.8s to 2.3s, the helix continues rotating at 0.6 rad/s (`angle = 0.6 * (t - 1.2)`) while the radius collapses via `cubic-bezier(0.7, 0, 0.84, 0)`.
- **Perspective & depth sorting:** Kept perspective distance `D = 3 * rBase` constant during helix collapse (so `D - z` never approaches zero as `r` shrinks to 0) and sorted highlight rectangles and glyphs back-to-front by `z` (drawing `rect` before `glyph` at equal depth) for clean occlusion.
- **Font loading & StrictMode:** Loaded both `"Geist Mono Variable"` and `"Geist Mono"` via `document.fonts.load` before measuring glyphs, and set `om.opening.seen` inside the `useEffect` rather than the `useState` initializer so React StrictMode double-mounting in development does not suppress the opening on first load.

## Anything you could not do, and why

- **Live browser checks:** Skipped per user instruction because Chrome remote debugging (`DevToolsActivePort`) is not active in this environment.
