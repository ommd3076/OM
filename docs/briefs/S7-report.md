# S7 Report — About Story Last Two Faults

## Fixes Applied

1. **Ender text stacking (`portfolio-site/src/about-story/styles/sleepwell.css`)**
   - Added `isolation: isolate` on `.ender__content`, placed `.ender__media-layer` at `position: relative; z-index: 0; isolation: isolate` (before `.ender__text-layer` in DOM order), and promoted `.ender__text-layer` to `position: relative; z-index: 100; transform: translateZ(0)` so GPU-composited `.ender__media` GSAP transforms cannot paint over `"Email, GitHub and LinkedIn are just below."` at any scroll point. Drift timeline in `SectionAnimations.ts` is unchanged.

2. **Ten habits at 390×844 (`portfolio-site/src/about-story/styles/sleepwell.css`)**
   - Removed the `@media screen and (max-width: 568px)` rules that came after `max-width: 767px` and were re-applying `li.solutions__each { margin-top: -9vh; }` and `li.solutions__each:before`.
   - Under `max-width: 767px`, set `.solutions__list` to `flex-direction: column; gap: 48px;`, `li.solutions__each` to `position: static; transform: none !important; margin-top: 0;`, `li.solutions__each:before` to `display: none;`, and `.solutions__each__media` (`HabitCanvas`) to `width: 100%; max-width: 100%; position: static;`. (`FollowPathScene.ts` already gates the horizontal `.solution__travel` GSAP tween behind `window.innerWidth >= 768`.)

## Verification

- `npm run typecheck` (`tsc --noEmit`): passed with 0 errors.
- `npm run build` (`tsc --noEmit && vite build`): passed in `786ms` (`dist/index.html` 1.22 kB, `dist/about/index.html` 1.42 kB, `dist/assets/about-C9AbOJzk.js` 953.30 kB).
- Live browser check at 1536×864 and 390×844: pending user verification.
