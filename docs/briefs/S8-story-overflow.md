# S8 — About story: sideways scroll on desktop

Measured at 1536×690 (also likely 1536×864) on `/about/`: `document.body.scrollWidth` = 18432 (the ten-habit horizontal track), body has `overflow-x: hidden` but `html` is `overflow-x: visible`, so `window.scrollTo(800, y)` moves the page sideways (`scrollX` = 800). Trackpads can do this.

Fix in `portfolio-site/src/about-story/styles/sleepwell.css` (about page only): make the page unable to scroll horizontally at every width — e.g. `html { overflow-x: clip; }` and `body { overflow-x: clip; }` (clip, not hidden, so `position: sticky` and the ScrollTrigger pins keep working). Do not change the travel animation. Then verify mentally that ScrollTrigger pins and Lenis still use the window scroller.

Typecheck and build. Report `docs/briefs/S8-report.md`.
