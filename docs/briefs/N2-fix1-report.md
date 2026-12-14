# N2 Fix Round 1 Report

## Files changed

- `src/components/hero/OrbitalType.tsx` — Rebuilt with offscreen DPR glyph atlases (ultramarine, cream, ink), zero per-frame heap allocations (pre-allocated `Float32Array` / `Int32Array` / `Uint16Array` / `Int8Array` buffers), two-pass draw (`z < 0` at 25% alpha then `z >= 0` at 100% alpha with no per-frame sort), `setTransform` + `drawImage` (no `save`/`restore`/`fillText`), per-glyph highlight cells (`advance × (fontSize + 4)`), and a single continuous token stream across all 11 rings.
- `src/components/opening/HelixOpening.tsx` — Applied the same glyph atlas, pre-allocated typed arrays, two-pass draw, and per-glyph highlight cell pipeline (orange and cobalt only, whole words only).
- `src/styles/tokens.css` — Set `--hero-name-size: clamp(52px, 7.2vw, 124px)`, added `overflow-wrap: normal; word-break: keep-all; hyphens: none;` on `.hero-name`, added `.hero-name-line { display: block; white-space: nowrap; }`, and adjusted `.hero-layout` gap (`32px` at `>= 900px`, `48px` at `>= 1200px`).
- `src/pages/HomePage.tsx` — Split `identity.fullName` into two `<span className="hero-name-line">` lines (`"Om M"` and `"Doddamani"`).

## Check results

- `npm run typecheck`: **PASS** (`tsc --noEmit` exited with code 0).
- `npm run build`: **PASS** (`tsc --noEmit && vite build` exited with code 0; 36 modules transformed into `dist/` in 267 ms).
- `drawFrame` live measurement & viewport checks (`1536×864`, `1536×690`, `1280×800`, `390×844`): **NOT RUN** (Chrome DevTools MCP not reachable in this environment; user checks live).

## Anything you could not do, and why

- **Live `drawFrame` timing & browser viewport checks:** Chrome remote debugging (`DevToolsActivePort`) is not active in this environment, so `performance.now()` timings for `drawFrame` and live DOM bounding-box checks at `1536×864`, `1536×690`, `1280×800`, and `390×844` could not be measured here.
