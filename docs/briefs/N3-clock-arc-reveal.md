# N3 build brief: spiral clock, arc horizon, ink reveal

For Antigravity (AGY). Work in `portfolio-site/`. Do not touch `src/components/hero/` or `src/components/opening/`: another ticket is editing them right now. Edit only the files named below.

## Read first
- `docs/new-build/PLAN.md` (section 2, About and time)
- `docs/new-build/REFERENCE-STUDY.md` rows R1 (spiral clock) and R6 (arc horizon, word ink)
- `src/pages/HomePage.tsx`: `<section id="about" className="section-block">` has `section-marker` (01 to 06 numbering, "02"), `label-caps` eyebrow (`about.eyebrow`), `section-heading` (`about.title`), `body-copy` deck (`about.deck`), then a grid of `about.sections`. The hero summary is `<p className="body-copy">{hero.summary}</p>` inside `<section id="hero">`.
- `src/styles/tokens.css`: `--cream #FEF1D0`, `--ultramarine #1C1C8C`, `--cobalt #2348D8`, `--orange #F5A623`, `--ink #0E0E2C`; fonts `--font-display` (Instrument Serif), `--font-text` (Geist), `--font-label` (Geist Mono).

## Part A: golden-spiral clock
File: `src/components/about/SpiralClock.tsx` (new). Render it inside `<section id="about">` as the right column.

Layout
- Desktop (min-width 768px): the about section becomes a two-column grid. Text left, panel right. Panel is 440px wide and 560px tall.
- Mobile (below 768px): panel sits under the text at full width, `aspect-ratio: 440 / 560`.

Panel
- Fill `#2348D8`, radius 28px.
- All lines white, 1px. Canvas 2D or inline SVG. Scale for `devicePixelRatio`, capped at 2.
- Golden rectangle split into 8 Fibonacci squares. The logarithmic golden spiral runs through them as one white 1px path.
- Thin outer frame inset 24px, white 1px.

Numerals
- 1 to 12 in Instrument Serif 22px white, sitting on the spiral at 12 equally spaced points by arc length.
- 12 sits at the outer start, and the numbers run inward.
- Decision: at panels narrower than 440px, scale the numerals with panel width, minimum 14px.

Hands
- Hour: white rounded bar, 6px wide, length 34% of panel width.
- Minute: white rounded bar, 4px wide, length 46% of panel width.
- Pivot at the spiral's eye (the point the spiral converges to).
- Hour angle = ((h % 12) + m/60 + s/3600) x 30 degrees. Minute angle = (m + s/60) x 6 degrees. Both move smoothly, not in ticks.

Tracer
- Orange `#F5A623` dot, 6px, moves along the spiral.
- One full pass per 60 s. Constant speed by arc length: linear, no easing.
- Compute the spiral as a sampled polyline (about 400 points) with cumulative arc length. Position = ((seconds + ms/1000) / 60 mod 1) x total length, so the tracer stays in step with the IST seconds.
- Comet trail behind the dot along the path, length 14% of the total path, opacity fading 1 to 0.
- The numeral the tracer most recently passed is drawn orange. All other numerals stay white.

Time
- Live time from `Intl.DateTimeFormat` with `timeZone: 'Asia/Kolkata'`.
- Update each animation frame.

Corner labels
- Geist Mono 10px, white at 70% opacity, uppercase, 0.12em tracking.
- Top-left: `MYSURU · IST`.
- Top-right: live time as `HH:MM:SS`.
- No other text in the panel.

Loop control
- Pause the RAF loop when the panel is off screen (IntersectionObserver) or the tab is hidden (`visibilitychange`).

Reduced motion (`prefers-reduced-motion: reduce`)
- No RAF loop and no trail. Redraw once per second, aligned to second boundaries, showing the dot only.

## Part B: arc horizon
- The top edge of `<section id="about">` is a giant arc.
- Build a full-width ultramarine `#1C1C8C` band behind the top of the section, using `clip-path` on an ellipse. The ellipse is 140% of the viewport width. Its visible top is a shallow arc that rises 9vh in the centre.
- Scroll-scrub: while the section enters the viewport, the arc rises from 9vh to 0 (flattens), tied to scroll position. Animate `clip-path` only. No transform or height animation on the band.
- Text on the band is cream `#FEF1D0`.
- Reduced motion: static arc at its resting shape, no scrub.
- The band sits behind the section's top content (marker, eyebrow, heading, deck). Below the band the cream ground resumes.

## Part C: word-by-word ink reveal
File: `src/components/text/InkReveal.tsx` (new). Reusable component.

Behaviour
- Split the paragraph into words. Keep the spaces. Keep punctuation attached to its word.
- Each word starts at opacity 0.18.
- Word opacity goes from 0.18 to 1 as the word's top edge moves from the bottom of the viewport (100% of viewport height) to 75% of the viewport height. Clamp progress to 0 to 1.
- Scrub to scroll position, not time. Update opacity via rAF with refs, no React state per frame.

Apply to
- `about.deck` in `#about`.
- `hero.summary` in `#hero` (change only that `<p>` line in `HomePage.tsx`).

Accessibility
- The wrapper gets `aria-label` with the full plain sentence.
- Each word span is `aria-hidden="true"`.

Reduced motion
- Plain text at full opacity. No scroll listener.

## Must not
- No new visible text beyond the clock labels (`MYSURU · IST`, the live time) and numerals 1 to 12.
- No new packages. Lenis is already in the project; use what exists.
- No git commands.
- Do not open or edit any `.env` file, `portfolio-site/data/`, or `.codex/`.
- Do not touch `src/components/hero/` or `src/components/opening/`.
- No saved screenshots or other files written to the repo. Use the browser only for checks.
- Animate only `transform`, `opacity`, `clip-path`, or canvas.
- No easing on the tracer. No bounce.
- Do not change `src/data/portfolio.ts` or the copy.

## Checks
1. `npm run typecheck` exits 0.
2. `npm run build` exits 0.
3. Clock shows the correct IST time (compare with a reference clock in the same minute).
4. Tracer completes one full pass per minute at even speed. Sample positions over 10 s and check the step size is constant.
5. The numeral the tracer passes turns orange, and only one is orange at a time.
6. Arc flattens as the section scrolls into view (clip-path changes, band height unchanged).
7. Words ink in on scroll: the first word of the deck is at 0.18 before it reaches the viewport, and at 1 once the word passes 75% of the viewport height.
8. Reduced-motion emulation shows still versions: static clock with a once-per-second redraw, static arc, plain text.
9. At 390px width there is no horizontal overflow (`document.documentElement.scrollWidth <= 390`).

## Report
Write `C:\ommd3076\Proejcts\OM\docs\briefs\N3-report.md` with: files changed, the result of each check (pass or fail with the number), and any decision you made beyond this brief (for example the numeral scaling rule).
