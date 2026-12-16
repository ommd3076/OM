# R2b Report — Live-Check Fixes for R2

## Fixes Applied (Items 1–9)

1. **Hero Man visibility & scroll-back (`webgl/objects/Man.ts`, `webgl/scenes/HeroIntroScene.ts`)**
   - Updated `replaceWomanWithMan(model)` to always compute position from the world-space `Box3` of the hidden `Dress`/`Hair`/`Legs` nodes (after `model.updateWorldMatrix(true, true)`), removing the `AxisWoman` offset that placed the figure in the sky.
   - Added `onLeaveBack: () => { this.group.visible = true; }` to `HeroIntroScene.scrollGroup()` so scrolling back to the top keeps the man and dunes visible.

2. **Refined Man geometry (`webgl/objects/Man.ts`)**
   - Rebuilt `buildMan()` with the exact R2b recipe: 32-segment `LatheGeometry` coat (`y = 0.48..0.90`, `scale.z = 0.7`, smooth normals), short neck, `r = 0.062` sphere head, tight top/back hair cap (`r = 0.063`), ±2.5° / 4° forward-angled arms with slightly flared sleeve ends (hands inside sleeves), tapered legs (`0.05` → `0.035`) with a `0.03` gap, and subtle `0.08` alpha square-pixel jacket weave.

3. **Square pixels in interlude sky/dune & lamp wall (`utils/pixelPattern.ts`, `webgl/scenes/WomanScene.ts`, `webgl/scenes/LampScene.ts`)**
   - Added `createSceneSquarePixelTexture(baseColor, pixelColor, seed, flipY)` (1024×1024, 3–6px square pixels).
   - Replaced dotted sky/dune maps in `WomanScene` (`#0042af` / `#fef1d0`, preserving smooth dark patches) and the navy dotted `Wall` map in `LampScene` (`#010d6e` / `#0042af`).

4. **Keycap size, material & legend (`webgl/objects/Keycap.ts`, `webgl/scenes/TunnelScene.ts`)**
   - Removed the extra `2 *` scale multiplier in `TunnelScene.ts` so each keycap's max dimension equals its corresponding pill `Box3` max dimension (`pillMaxDim / keycapMaxDim`).
   - Updated `Keycap.ts` materials to `MeshStandardMaterial` (`roughness: 0.5`, subtle `emissiveIntensity: 0.22`/`0.18` in `#fef1d0` and `#010d6e`) so cream and blue read cleanly instead of grey, and sized legends to ~55% of the 256×256 top face (`140px` / `92px`).

5. **Can label centering (`webgl/objects/CanLabels.ts`)**
   - Centred both the `001`–`008` index and the project name in the middle 40% of the label UV (`maxTextW = width * 0.38`), shrinking the serif font until it fits without cropping at the cylinder edges.

6. **Lamp glow cone & grounded telescope (`webgl/scenes/LampScene.ts`, `webgl/objects/Telescope.ts`)**
   - Hid `LampVaporTrail` (`this.vaporTrail.group.visible = false`) and any GLB `*glow*` mesh, and added `MoonlightShaft` (`CylinderGeometry(0.15, 0.9, 3.2, 32, 1, true)` in `#fef1d0`, `opacity: 0.08`, `AdditiveBlending`, `depthWrite: false`, `DoubleSide`) animated by the same `tlRevealScene` `scale.x` tween.
   - Measured `fullLampHeight` from `Base` + `Lampshade` combined `Box3`, sized the telescope to match (`tubeRadius = tubeLen * 0.06`, diameter = 12% of length), and grounded the tripod feet on `tableBox.max.y` (`localBase.y - teleBox.min.y`).

7. **Footer leftovers & book pages (`components/SolutionAndFooter.tsx`, `webgl/scenes/BookScene.ts`, `webgl/Particles.ts`)**
   - Replaced `/textures/group31.avif` in `.footer__logo` with `Om M Doddamani` in `Editorial` serif.
   - Replaced `z.png` book particles with `particleCount: 6` tiny `4px` cream `#fef1d0` square pixels via `Particles.useCanvasAtlas`.
   - Updated `BookScene.applyBookPageTextures()` to also match page/paper/sheet-named materials without an existing `map` and set `cloned.color.set('#ffffff')` so `"Field notes"`, the 4 layer lines, and the Elsevier papers line render visibly.

8. **Preloader wordmark (`components/HudAndPreloader.tsx`)**
   - Added `whiteSpace: 'nowrap'`, `fontSize: 'clamp(1.4rem, 3.2vw, 3.2rem)'`, and `maxWidth: '80vw'` to `.preloader__wordmark` so `"OM M DODDAMANI"` stays on one line.

9. **Grep & Typecheck Verification**
   - `Select-String` for `\b(Sleep|Z|zzz|moon|logo)\b` across `components/*.tsx` and `webgl/scenes/*.ts`: 0 hits in `components/*.tsx`; only 3D `z:` axis properties and `.main-logo` selector string in `webgl/scenes/*.ts`.
   - `npm run typecheck` (`tsc --noEmit`): **passed** with 0 errors. (`npm run build` skipped per instruction.)
   - Live browser scroll check at `http://localhost:4341/about/` (1536×864): pending user live verification (Chrome remote debugging unavailable in this session).
