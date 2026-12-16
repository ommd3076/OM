# R2 Report — Story Objects (3D) & R1 Leftovers

## Summary of Changes (Items 1–6)

1. **The Man replaces the Woman (`webgl/objects/Man.ts`, `webgl/scenes/HeroIntroScene.ts`, `webgl/scenes/WomanScene.ts`)**
   - Built `buildMan()` (`THREE.Group` named `'Man'`): 24-segment `LatheGeometry` torso/jacket (`scale.z = 0.62`), neck, head, hair cap (`#111111`), ±6° splayed arms + `#8d5a3b` hands, `#0b0b1a` legs + shoes, and `MeshStandardMaterial` (`roughness: 0.8, metalness: 0`) with a 64×64 `#010d6e` / `#fef1d0` 4px square-pixel weave `CanvasTexture` (`RepeatWrapping`, `repeat(4,4)`, `SRGBColorSpace`, `anisotropy: 4`).
   - `replaceWomanWithMan(model, useAxisWoman)` measures `Dress`, `Hair`, `Legs` Box3 height (`wH`) before hiding them (`visible = false`), scales `'Man'` to match `wH`, mounts at `AxisWoman` in `HeroIntroScene` (fallback to Box3 base) and at Box3 base in `WomanScene`, and adds `'Man'` **before** `.clone()` and `new RevealModelWrapper(...)` so both the textured model and `#00025b` silhouette clone reveal identically.

2. **The Telescope replaces the Lamp (`webgl/objects/Telescope.ts`, `webgl/scenes/LampScene.ts`)**
   - Built `buildTelescope(lampHeight)` (`THREE.Group` named `'Telescope'`): tapered wood tripod (`#5a3d25`), mount box (`#222222`), `#fef1d0` tube aimed up 35° toward `Wall`, `#010d6e` dew cap (`DoubleSide`) & eyepiece, `#c9a45c` brass focuser (`metalness: 0.6, roughness: 0.35`), and finder scope, all using `MeshStandardMaterial`.
   - In `LampScene.ts`, measured `Lampshade` height (`LH`, fallback `0.5`), hid `Base`, `Lampshade`, `TopDecor`, `LAMP axes`, and `BallDecor*` (`visible = false`), placed `'Telescope'` at `Base` world position converted to `lampModel` local space (before `.clone()`), and added `DirectionalLight('Moonlight', '#cfe0ff', 0.8)` at `(-2, 4, 1)` to `this.group`.

3. **Keycaps replace the Pills (`webgl/objects/Keycap.ts`, `webgl/scenes/TunnelScene.ts`)**
   - Built `buildKeycap(sizeIndex, instanceIndex)` using `RoundedBoxGeometry` (`three/examples/jsm/geometries/RoundedBoxGeometry.js`) in 3 shared sizes (`0.18×0.07×0.18`, `0.27×0.07×0.18`, `0.36×0.07×0.18`, radius `0.02`).
   - Created 8 cached 256×256 serif `CanvasTexture` legends (`O`, `M`, `⌘`, `⏎`, `Esc`, `∑`, `ε`, `λ`) alternating cream `#fef1d0` and blue `#010d6e` on index `2` (top face), keeping `qty = 19`, `staggerFactor = 5.25`, `tlPills`, and velocity coupling unchanged, scaled proportionally to the original pill max dimension.

4. **Can Labels show Project Names (`webgl/objects/CanLabels.ts`, `webgl/scenes/CansScene.ts`)**
   - Created `computeLabelAspect()` and `createCanLabelTextures()` for the 8 projects (`001`–`008`: `Constellation Lab`, `Costellar`, `RuleCanvas`, `Super Harness`, `Meridian Folio`, `arQ`, `Learning CRC Visually`, `Cerenetics`) with `#0042af` background, `#fef1d0` serif title (auto-shrunk to fit), mono index, and 4px cream square-pixel mark.
   - Cloned the label material once per distinct `k = i % 8` (8 materials total) and assigned it to `label_energy_front` and `label_energy_back` across all 64 cans. Hover lift/spin and `tlMoveCans` unchanged.

5. **Phone Scene (`webgl/scenes/PhoneScene.ts`)**
   - Hid `STOP_BLACK`, `Z_BEGE`, `Z_BLUE`, `STOP` (`visible = false`) via exact `===` name checks and skipped adding `tlRevealAssets` tweens for them while keeping the `indexAsset` increment so `BALLZ` and `BEND_PLANES` retain their exact original stagger delays and motion.

6. **Book Pages (`webgl/objects/BookPages.ts`, `webgl/scenes/BookScene.ts`)**
   - Created `buildPageTexture(side, paperColor, flipY, rotate180)` (1024×1400):
     - **Left page**: `"Field notes"`, thin rule, and the 4 layer titles per Main-session correction (`"01 Problem and constraints"`, `"02 Formal model"`, `"03 The instrument"`, `"04 Verifier and security"`).
     - **Right page**: `"A few papers are under review. One is accepted at Elsevier and not yet published."` (wrapped, rotated 180° for the right page UV).
   - Cloned non-cover textured materials in `applyBookPageTextures()` so the cover is unaffected; kept `z.png` particles, `mixer`, `actions`, `tlOpenBook`, and `scrollGroup()` unchanged.

## R1 Leftovers Fixed

1. **Preloader (`HudAndPreloader.tsx`, `HeroIntroScene.ts`)**: Removed `.hero__title__h1` from `.preloader__wordmark` (its `--mask: transparent 100%` had hidden the wordmark) and styled `.preloader__wordmark` directly in `Editorial` serif so `OM M DODDAMANI` is visible. Placed `.preloader__count` on its own line `24px` below the wordmark and faded `.preloader__count` + `.preloader__span` out (`opacity: 0, 0.4s`) before fading `.preloader__enter` in.
2. **Insight indicators (`.insights__dot` in `sleepwell.css`)**: Changed to `4px × 4px`, `border-radius: 0`.
3. **`.subtitle__dot` (`sleepwell.css`)**: Changed to `4px × 4px`, `border-radius: 0`.
4. **Other decorative dots (`sleepwell.css`)**: Changed `.hero__subt__dot` to `4px × 4px, border-radius: 0` and `.solution__hero__dot` to `border-radius: 0`.
5. **Stats section pattern & dotted textures (`utils/pixelPattern.ts`, `HeroAndStats.tsx`, `ImportanceAndClock.tsx`, `EncounterAndCans.tsx`, `BalanceAndCycle.tsx`, `sleepwell.css`)**:
   - Dotted textures identified: `/textures/pattern.webp` (`.pattern` overlay in `sleepwell.css`), `/textures/tunnel_texture.webp` (stats ring, stats center, onclock center, pendulum left, cycle thumb 2), `/textures/floor_texture.webp` (pendulum right, cycle thumb 1), `/textures/floor_lamp_texture.webp` (cycle thumb 3), `/textures/texture4.webp` (cycle thumb 4). (`/textures/group31.avif` is the footer logo mark.)
   - Replaced `.pattern` `background-image` in `sleepwell.css` with an inline SVG of cream `#fef1d0` 3–4px squares, and replaced all dotted `<img>` sources with `getSquarePixelPatternUrl()` (`#fef1d0` 3–5px random squares on `#010d6e`), keeping every scale animation intact.

## Verification & Pending Live Checks

- `npm run typecheck` (`tsc --noEmit`): **passed** with 0 errors. (`npm run build` not run per instruction.)
- **Pending live browser verification** (Chrome remote debugging `DevToolsActivePort` not active in this environment):
  - Runtime measurements for `wH`, `LH`, `Dress` material class, `LampScene` light nodes, `BookScene` mesh/material inventory, right-page UV orientation check, console error check, and 60fps check at `http://localhost:4341/about/`.
