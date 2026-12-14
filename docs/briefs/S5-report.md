# S5 Report — About Story Live-Check Fixes

## Faults Fixed

1. **Phone scene sleep props (`portfolio-site/src/about-story/webgl/scenes/PhoneScene.ts`)**
   - Logged all `AssetsPhoneScene.glb` child names once via `console.info('[PhoneScene] AssetsPhoneScene children:', childNames)`.
   - Hid every child whose name starts with `STOP`, `Z_`, or `BALLZ` (`child.visible = false`).
   - Added 4 `THREE.BoxGeometry(0.5, 0.5, 0.04)` cards textured with cream `#fef1d0` and blue `#0042af` `NM_Medium` caps text (`"BUILD"`, `"TEST"`, `"SHIP"`, `"VERIFY"`), placed at the 4 hidden prop slots and animated in the same `tlRevealAssets` stagger (`position.y`, `scale`, `rotation`). `BEND_PLANES` kept.

2. **Footer book particle sprites (`portfolio-site/src/about-story/webgl/scenes/BookScene.ts` & `Particles.ts`)**
   - Added `Particles.useCanvasAtlas(canvas, cols, rows)` and replaced `/textures/z.png` with a 3-tile procedural canvas atlas of small square pixels in cream (`#fef1d0`) and blue (`#0042af`) at 3 sizes (`14px`, `22px`, `32px`).
   - Deleted `portfolio-site/public/textures/z.png`.

3. **Book page texture (`portfolio-site/src/about-story/webgl/scenes/BookScene.ts`)**
   - Added `replaceBookTextures(book)` which logs all mesh and material names once via `console.info('[BookScene] meshes:', meshNames, 'materials:', materialNames)` and replaces each textured material's `map` with a matching-size `CanvasTexture` (`flipY` preserved, `SRGBColorSpace`):
     - Left page: `"Research notes"` + 6 ruled lines in `#0042af` on `#fef1d0`.
     - Right page: `"A few papers are under review. One is accepted at Elsevier and not yet published."` in `Editorial`, wrapped, redrawn on `document.fonts.ready`.

4. **Ender overlap (`portfolio-site/src/about-story/styles/sleepwell.css`)**
   - Set `z-index: 10` on `.ender__content__subt`, `.ender__content__descr`, and `.ender__content__descr2` (and `z-index: 1` on `.ender__media`).
   - Widened `.ender__content__descr, .ender__content__descr2` to `width: min(96rem, 90vw)` so p2 (`"Email, GitHub and LinkedIn are just below."`) fits on a single line at 1536px.

5. **Console & StrictMode SplitText cleanup (`SectionAnimations.ts`, `AudioAndInsightsController.ts`)**
   - Stored all `SplitText` instances in `SectionAnimations.splits` and `AudioAndInsightsController.insightSplit` and called `.revert()` on `destroy()` (and before re-splitting in `AudioAndInsightsController`) so React never encounters mutated DOM nodes on unmount/remount.

6. **Leftover sleep words grep**
   - Ran `Select-String` across `about/index.html` and `src/about-story/components/*.tsx` for `\b(sleep|sleeping|dream|dreaming|pill|pills|can|coffee|rest|rem|bedtime|night|blue light|fall asleep)\b`: 0 matches.

7. **Mobile 390×844 & 1536×690 (`portfolio-site/src/about-story/styles/sleepwell.css`)**
   - Inside the existing `@media screen and (max-width: 568px)` block, added `overflow-x: clip; max-width: 100%` on `html, body`, `overflow-wrap: break-word` on `.title_serif, .title_sans`, responsive `clamp` on `.hero__title__h1`, and constrained widths for `.solution__hero`, `.solutions__each`, `.ender__content__descr*`, and `.cycle__hold`.

8. **Reduced motion (`SmoothScroll.ts`, `HeroIntroScene.ts`, `SectionAnimations.ts`)**
   - `SmoothScrollController`: skips `Lenis` when `prefers-reduced-motion: reduce` matches.
   - `HeroIntroScene`: immediately sets `masterIntro.progress(1)`, hides `.preloader`, and marks `entered` under `prefers-reduced-motion: reduce`.
   - `SectionAnimations`: sets section reveal timelines to `progress(1)` under `prefers-reduced-motion: reduce`.

## Verification

- `npm run typecheck` (`tsc --noEmit`): passed with 0 errors.
- `npm run build` (`tsc --noEmit && vite build`): passed in `655ms` (`dist/index.html` 1.22 kB, `dist/about/index.html` 1.42 kB, `dist/assets/about-ChTAXive.js` 953.07 kB).
- Runtime `console.info` GLTF child/mesh/material logs & live browser check at 1536×864, 1536×690, 390×844: pending live browser check (Chrome DevTools MCP not run).
