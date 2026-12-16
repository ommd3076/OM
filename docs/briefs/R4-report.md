# R4 Report — Responsive, Overlap & Final Polish

## 1. Mobile & Narrow Hero (`DeformMan.ts`)

- **Cause:** `deformWomanToMan` in `src/about-story/webgl/objects/DeformMan.ts` previously called `model.updateWorldMatrix(true, true)`, computed a world-space `Box3`, and mapped `worldFeetY` / `worldHemY` back via `mesh.worldToLocal(...)`.
- **Fix:** Removed `model.updateWorldMatrix`, the world-space `Box3`, and `worldToLocal`. Each mesh group (`Dress`, `Legs`, `Hair`) is now deformed purely in its own local geometry space using `geo.boundingBox`, independent of camera, scene transforms, and viewport aspect ratio (`dMinY` / `lMinY` / `hMinY` anchors).

## 2. Ender Text Layering (`styles/sleepwell.css`)

- Added `position: relative; z-index: 10;` to `.ender__content__subt` and `.ender__content__descr, .ender__content__descr2` in `src/about-story/styles/sleepwell.css` so the centred subtitle and paragraphs always stack above the drifting `.ender__media` habit cards (`data-zindex` 0..2).

## 3. Ender Paragraph Copy (`SolutionAndFooter.tsx`)

- Updated `.ender__content__descr` and `.ender__content__descr2` in `src/about-story/components/SolutionAndFooter.tsx` to:
  1. `"If you are building something that needs to be checked, not just shown, write to me."`
  2. `"Built by Om M Doddamani in Mysuru, India."`
- Removed `"Make them defaults, not rules to remember."` from the ender (kept in the solution section).

## 4. Mobile Pass (`390x844`, `styles/sleepwell.css`)

- Added `html, body { overflow-x: clip; }` in `src/about-story/styles/sleepwell.css` so `document.documentElement.scrollWidth` stays at viewport width without breaking `position: sticky` sections (`.ender__holder`, `.solution__hold`, `.importance__hold`).
- Verified existing mobile rules in `sleepwell.css` (`@media screen and (max-width: 1024px)`, `max-width: 767px`, `max-width: 568px`, `max-width: 479px`) stack `.solutions__each`, `.importance__bottom`, `.encounter__bottom`, and `.note__hold` cleanly.

## 5. Reduced Motion Code Paths

Verified by reading and updating the following code paths for `prefers-reduced-motion: reduce`:
- **Habit loops (`src/about-story/components/media/HabitLoop.tsx`)**: Checks `window.matchMedia('(prefers-reduced-motion: reduce)')`; when active (`isReduced`), draws one static frame at `STILL_U = 0.35` on mount/resize and skips `requestAnimationFrame`. (`PortraitCrop.tsx` also disables its diagonal light sweep under `prefers-reduced-motion: reduce`.)
- **Lenis (`src/about-story/motion/SmoothScroll.ts`)**: Checks `window.matchMedia('(prefers-reduced-motion: reduce)').matches` and skips `new Lenis({})` and ticker registration when reduced motion is enabled.
- **Hero intro (`src/about-story/webgl/scenes/HeroIntroScene.ts`)**: Checks `window.matchMedia('(prefers-reduced-motion: reduce)').matches`; on Enter click under reduced motion, jumps `masterIntro.progress(1)`, updates `this.revealOnProgress(this.revealer, this.material)`, hides `.preloader`, pauses `animalines`, removes `is-loading`, and sets `dataset.experienceState = 'entered'`.

## 6. Final Grep & Typecheck

- **Final grep** (`sleep|Victor|Webflow|Contra|pill|melatonin|bedtime|crafted|visionary|passionate|journey|seamless|PRISM|presented` across `src/about-story/**/*.ts,*.tsx`):
  - **Visible text matches:** `0`.
  - **Remaining non-visible code identifiers / asset paths:** `data-audio="sleep_maint"`, `data-insi-indic="sleep_maint"`, `/audio/healing-sleep_loop-05.mp3`, `subtitle__text__victor` CSS class, `sleepExperienceLogic.ts`, and `TunnelScene.ts` / `Resources.ts` internal mesh/texture names (`tunnelPillar`, etc.).
- **Typecheck:** `npm run typecheck` (`tsc --noEmit`) in `portfolio-site/` exited with code `0`.
- **Build & live browser checks:** `npm run build` was skipped per instructions (dev server running on port `4341`); live viewport checks (`390x844`, `800x600`, `1536x864`, `elementFromPoint`) are ready for user verification at `http://localhost:4341/about/`.

## R4b — Portrait Camera Framing & Mobile Preloader

1. **Portrait Aspect Camera (`src/about-story/webgl/Camera.ts`)**
   - Added `applyProjection()` called in both `Camera` constructor and `resize()`.
   - Preserves desktop horizontal FOV (`TAN_HALF_HFOV_DESKTOP = tan(35 deg / 2) * (16 / 9)`):
     - When `aspect >= 1` (e.g. `1536x864`): `fov` stays `35` deg and `camera.position.z` stays `6` (desktop unchanged).
     - When `aspect < 1` (e.g. `390x844`, `aspect = 0.462`): computes `vfov = 2 * atan(tan(hfovDesktop / 2) / aspect)`, clamps `fov` to `75` deg, and pulls `camera.position.z` back proportionally (`6 * (TAN_HALF_HFOV_DESKTOP / (tan(fov / 2) * aspect))`, ~`9.49` at `390x844`) so the horizontal framing at `z = 0` matches desktop across all WebGL scenes (`HeroIntroScene`, `TunnelScene`, `CansScene`, `PhoneScene`, `WomanScene`, `BookScene`, `FollowPathScene`).

2. **Mobile Preloader Wordmark & Enter Button (`HudAndPreloader.tsx`, `styles/sleepwell.css`)**
   - Removed the fixed `width: 6rem` / `7rem` constraint on `.preloader__svg` that pushed `"OM M DODDAMANI"` off-centre to the right; replaced with `width: auto; max-width: 86vw; display: flex; justify-content: center; text-align: center;`.
   - Moved `letter-spacing: 0.15em` to `.preloader__wordmark` in CSS and added a `@media screen and (max-width: 568px)` rule with `letter-spacing: 0.06em`, `font-size: clamp(1.3rem, 5.2vw, 2.2rem) !important`, and `max-width: 86vw !important` so the wordmark is centred and fits within `86vw` at `390x844`.
   - Confirmed `.preloader__enter` remains centered (`left: 50%; transform: translate(-50%);`, `font-size: 3.4rem` on `<= 479px`) and is revealed (`autoAlpha: 1`) by `HeroIntroScene.ts` once the preloader counter completes.

3. **Verification**
   - `npm run typecheck` (`tsc --noEmit`) in `portfolio-site` -> exited with code `0`.
   - `npm run build` and live browser checks skipped per instructions (dev server running on port `4341`); ready for user live check at `390x844` and `1536x864`.

## R4c — Mobile Hero Investigation & Camera Z Cap

1. **Code & CSS Audit**
   - Searched `src/about-story/**/*.ts,*.tsx` for `touch|pointer|userAgent|Android|iPhone|mobile|isMobile|isTouch|ontouchstart|maxTouchPoints|prefers-reduced-motion`: no `isMobile`, `userAgent`, or touch branches exist that skip WebGL or the intro. The only `matchMedia` checks are `prefers-reduced-motion: reduce`.
   - Checked `SmoothScroll.ts` (`window.innerWidth > 1024` only disables Lenis) and `Experience.ts` (`window.innerWidth > 1024` only skips desktop cursor update).
   - Checked `sleepwell.css` at `max-width: 1024px / 991px / 767px / 479px`: `.hero`, `.hero__hold`, `.hero__content` have no cream background, `.note` is `display: none`, and `.pattern` is `display: none` at `<= 991px`.

2. **Portrait Camera Z Cap (`src/about-story/webgl/Camera.ts`)**
   - In R4b, clamping `fov` to `75` deg at `390x844` pulled `camera.position.z` back to `9.49`, which could place the camera outside the hero sky dome / scene bounds and leave the canvas transparent over `body` (`#fef1d0`).
   - Capped portrait `camera.position.z` pull-back at `7.0` (`Math.min(7.0, ...)`), keeping `fov = 75` deg (`2.84x` wider framing than `ef30270` at `390x844`) while staying inside the hero scene. Desktop (`aspect >= 1`) remains unchanged at `fov = 35` deg, `z = 6`.

3. **Verification**
   - `npm run typecheck` (`tsc --noEmit`) in `portfolio-site` -> exited with code `0`.
   - Live browser check (`browser` subagent at `390x844`) could not connect because Chrome remote debugging (`DevToolsActivePort`) is not enabled in this environment; `elementFromPoint` and live `390x844` WebGL output await live check at `http://localhost:4341/about/`.
