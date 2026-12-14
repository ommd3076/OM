# R1 Hero Scroll Sequence Report

## Files changed

- `C:\ommd3076\Proejcts\OM\portfolio-site\src\components\home\HeroFan.tsx` — Rebuilt the hero scroll sequence across a `420vh` sticky wrapper (`p` 0→1 in a single rAF from cached `sceneTop`, smoothstep per phase, `transform`/`opacity` only):
  - **Phase A (0 → 0.18, lift):** Text moves `0 → -42vh` and fades `1 → 0` (`0.08 → 0.18`). `.hero-fan-row` lifts the centre card top to `15vh` of the stage (clamped at short heights so all 5 card bottoms stay inside the stage) and scales by `min(1, (stageH * 0.8) / 570)`.
  - **Phase B (0.18 → 0.30, hold):** Full 5-card staggered fan holds in view.
  - **Phase C (0.30 → 0.55, separate):** Inner/outer pairs spread `dir * (220 + 140 * rank)` px, rotate `±3°` / `±6°`, lift `-40px`, and fade `1 → 0` (`0.42 → 0.55`), while the centre card stays.
  - **Phase D (0.50 → 0.82, window rises):** `.featured-window` rises from `translateY(100vh) scale(0.92)` to `translateY(0) scale(1)` while the centre card fades `1 → 0` (`0.60 → 0.72`).
  - **Phase E (0.82 → 1, hold):** Window holds centred before unpinning.
- `C:\ommd3076\Proejcts\OM\portfolio-site\src\components\home\ToolsStrip.tsx` — Added `IntersectionObserver` (`threshold: 0.4`) to trigger the one-shot 500ms `translateY(16px → 0)` / `opacity(0 → 1)` reveal with `70ms` per-cell stagger.
- `C:\ommd3076\Proejcts\OM\portfolio-site\src\styles\amogha.css` — Updated `.hero-scene.is-pinned` (`420vh`), `.hero-fan-row`, `.featured-window` (`min(1131px, 92vw)` × `min(620px, calc(100vh - 132px))`, radius `18px`), `.amogha-tools-section` (`160px` top and bottom padding), `.strip-cell` reveal rules, mobile `< 900px` `72vw` 4:5 scroll-snap row, and reduced-motion static row.

## Check results

- `npm run typecheck`: **PASS** (exit code 0, `tsc --noEmit`).
- `npm run build`: **PASS** (exit code 0, `tsc --noEmit && vite build`; 55 modules, CSS `44.19 kB` / gzip `8.39 kB`, JS `413.16 kB` / gzip `124.97 kB`, 262 ms).
- **Live browser checks** (`1536×864` 100px scroll step check for phases A–E, `1536×690` scaling, 16.7ms frame timing, `390px` overflow): **NOT RUN LIVE** (Chrome DevTools MCP not reachable in this environment; ready for owner live check).
