# N3 Spiral Clock, Arc Horizon & Ink Reveal Report

## Files created

- `src/components/about/SpiralClock.tsx` — Canvas 2D golden-spiral clock with cached offscreen static layer (`#2348D8` fill, 24px white inset frame, 8 Fibonacci squares, 400-sample golden spiral, `MYSURU · IST` label), pre-allocated polyline & numeral typed arrays, smooth IST (`Asia/Kolkata`) hands, 60s linear arc-length tracer with 14% comet trail, active orange numeral, IntersectionObserver + `visibilitychange` loop pause, and 1 Hz reduced-motion redraw.
- `src/components/text/InkReveal.tsx` — Reusable word-by-word scroll-scrubbed ink reveal (`0.18` to `1` opacity as each word's top moves from `100vh` to `75vh`), batched DOM reads via rAF with refs, `aria-label` on wrapper + `aria-hidden="true"` on spans, and plain text fallback under `prefers-reduced-motion: reduce`.

## Files changed

- `src/pages/HomePage.tsx` — Applied `<InkReveal />` to `hero.summary` and `about.deck`; added the full-width ultramarine arc-horizon band (`clip-path: ellipse(...)` scrubbed from 9vh rise to 0 on scroll) behind `#about` header content; placed `about.sections` and `<SpiralClock />` in the two-column grid below the band.
- `src/styles/tokens.css` — Added `.about-section`, `.about-arc-band`, `.about-content-grid`, `.spiral-clock-panel`, and `.spiral-clock-canvas` styles (440×560 at `>= 768px`, full-width `aspect-ratio: 440 / 560` below 768px).

## Check results

- `1. npm run typecheck`: **PASS** (`tsc --noEmit` exited with code 0).
- `2. npm run build`: **PASS** (`tsc --noEmit && vite build` exited with code 0; 38 modules transformed into `dist/` in 278 ms).
- `3. IST time accuracy`: **NOT RUN** (Chrome DevTools MCP not reachable in this environment; user checks live).
- `4. Tracer 60s even speed`: **NOT RUN** (Chrome DevTools MCP not reachable in this environment; user checks live).
- `5. Active numeral orange`: **NOT RUN** (Chrome DevTools MCP not reachable in this environment; user checks live).
- `6. Arc horizon clip-path scrub`: **NOT RUN** (Chrome DevTools MCP not reachable in this environment; user checks live).
- `7. Word ink reveal 0.18 -> 1`: **NOT RUN** (Chrome DevTools MCP not reachable in this environment; user checks live).
- `8. Reduced motion still versions`: **NOT RUN** (Chrome DevTools MCP not reachable in this environment; user checks live).
- `9. 390px horizontal overflow`: **NOT RUN** (Chrome DevTools MCP not reachable in this environment; user checks live).

## Decisions made beyond the brief

- **Numeral scaling rule:** Followed the brief's rule (`Math.max(14, Math.round(22 * (panelW / 440)))` when `panelW < 440`, `22px` at `440px` and above).
- **Numeral order on the spiral:** Placed `12` at the outer start (`arc = 0`) and `1` through `11` running inward at `i / 12` of total arc length (`activeNumeralIdx = Math.floor(frac * 12) % 12`).
- **Golden rectangle orientation:** Centered a vertical golden rectangle (`rectW = Math.min(innerW, innerH / PHI)`, `rectH = rectW * PHI`) inside the 24px inset frame so all 8 Fibonacci squares and the spiral sit cleanly inside the 440×560 portrait panel.
- **Arc horizon ellipse flattening:** Kept `ry >= Math.max(bandH, maxRise / 0.30015)` and widened `rx` (`50 / sqrt(1 - (1 - rise / ry)^2)`) while shifting `cy` downward as `rise` goes from `9vh` to `0`, ensuring the ellipse never clips the bottom of `.about-arc-band` at any band height.
- **Performance:** Pre-rendered the `#2348D8` background, inset border, 8 Fibonacci squares, golden spiral, and `MYSURU · IST` label into an offscreen `staticCanvas` rebuilt only on resize/font load, and batched all `getBoundingClientRect()` reads before style writes in `InkReveal.tsx`.
