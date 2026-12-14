# S6 Report — About Story Second Live-Check Fixes

## Items Fixed

1. **Hero at 390×844 (`portfolio-site/src/about-story/styles/sleepwell.css`)**
   - Inside `@media screen and (max-width: 767px)`, set `.hero__title` to `flex-direction: column; grid-row-gap: 1.2rem; width: 100%; padding-inline: 20px;` and `.hero__title__h1` to `letter-spacing: 0.28em; font-size: clamp(2.2rem, 7.6vw, 3.3rem); max-width: 100%;` so all three lines stack vertically and `"DODDAMANI"` fits inside `390 - 40px`. Desktop rules unchanged.

2. **Section-index rings 01–07 at 390 (`portfolio-site/src/about-story/styles/sleepwell.css`)**
   - Inside `@media screen and (max-width: 767px)`, set `.importance__top`, `.encouter__top`, `.onclock__top`, `.the-balance__top`, `.cycle__top`, and `.introduction__hold` to `flex-direction: column; align-items: center; gap: 24px;`, and set `.importance__index`, `.encouter__index`, `.onclock__index`, `.the-balance__index`, `.cycle__index`, `.introduction__index`, and `.solution__hero__index` to `position: static; left: auto; top: auto; margin-bottom: 0;`.

3. **Ten habits at 390 (`portfolio-site/src/about-story/styles/sleepwell.css` & `FollowPathScene.ts`)**
   - Inside `@media screen and (max-width: 767px)`, stacked `.solution`, `.solution__travel`, and `.solutions__list` vertically (`height: auto`, `min-width: 0`, `transform: none !important`), hid `.solutions__each__empty`, and stacked each `li.solutions__each` with `.solutions__each__media` (`HabitCanvas`) above `.solutions__each__texts`.
   - In `FollowPathScene.ts`, gated `.to('.solution__travel', { xPercent: -100, x: '100vw' }, 0)` behind `window.innerWidth >= 768`.

4. **Book right page (`portfolio-site/src/about-story/webgl/scenes/BookScene.ts`)**
   - Wrapped the right-page text drawing in `ctx.save()` / `ctx.translate(w * 0.75, h * 0.5)` / `ctx.rotate(Math.PI)` / `ctx.translate(-w * 0.75, -h * 0.5)` / `ctx.restore()` so it reads upright and left-to-right when open.

5. **Phone scene cards (`portfolio-site/src/about-story/webgl/scenes/PhoneScene.ts`)**
   - Increased card geometry from `BoxGeometry(0.5, 0.5, 0.04)` to `BoxGeometry(1.8, 1.8, 0.12)` (since `assetsGroup` is scaled by `0.27`, yielding `~0.49` world units = `~0.35` of phone width), positioned the 4 cards around the phone at `(-3.8, 1.4, 2.2)`, `(3.8, 1.2, 2.2)`, `(-3.4, -1.3, 2.8)`, `(3.5, -1.1, 2.8)`, and started `tlRevealAssets` at `0.8` in `tlAnimatePhone` so all 4 cards (`BUILD`, `TEST`, `SHIP`, `VERIFY`) are clearly visible at 50% scroll.

6. **Ender text layering (`portfolio-site/src/about-story/components/SolutionAndFooter.tsx` & `sleepwell.css`)**
   - Separated `.ender__content` children into `.ender__media-layer` (`z-index: 1`, `pointer-events: none`) and `.ender__text-layer` (`z-index: 20`), both overlaid on the same grid cell, so no drifting `HabitCanvas` tile can paint over `"Email, GitHub and LinkedIn are just below."`.

## Verification

- `npm run typecheck` (`tsc --noEmit`): passed with 0 errors.
- `npm run build` (`tsc --noEmit && vite build`): passed in `620ms` (`dist/index.html` 1.22 kB, `dist/about/index.html` 1.42 kB, `dist/assets/about-DymF9DPe.js` 953.30 kB).
- Live browser check at 1536×864 and 390×844: pending user verification.
