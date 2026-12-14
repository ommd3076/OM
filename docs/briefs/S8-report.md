# S8 Report — About Story Sideways Scroll Fix

## Fix Applied

- **`portfolio-site/src/about-story/styles/sleepwell.css`**:
  - Added `overflow-x: clip;` on `html`.
  - Changed `body` from `overflow: hidden; overflow-y: auto;` to `overflow-x: clip; overflow-y: visible;` (preserving `width: 100svw; scrollbar-width: none;`).
  - Using `overflow-x: clip` (and keeping `overflow-y: visible` on `body`) prevents horizontal scrolling (`scrollX` remains `0`) at every viewport width while ensuring neither `html` nor `body` becomes an inner scroll container—so `position: sticky`, ScrollTrigger pins, and Lenis all continue using the `window` scroller and the `.solution__travel` horizontal animation is unchanged.

## Verification

- `npm run typecheck` (`tsc --noEmit`): passed with 0 errors.
- `npm run build` (`tsc --noEmit && vite build`): passed in `867ms` (`dist/index.html` 1.22 kB, `dist/about/index.html` 1.42 kB, `dist/assets/about-BAvnuZ9r.js` 953.30 kB).
- Live browser check at 1536×690 / 1536×864: pending user verification.
