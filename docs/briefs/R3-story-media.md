# R3 brief: About story media (canvas loops, portrait, crops)

Owner direction: `docs/new-build/DIRECTION-V2.md`, section "Media (2D)". Round R3.
Code lives in `portfolio-site/src/about-story/`. Write code, do not run git, do not install packages, do not open `.env` files, `portfolio-site/data/*.json` or `.codex/`, and do not save screenshots. Report to `docs/briefs/R3-report.md`.

## Goal

1. Replace the six habit `<video>` elements (solution section cards and the six ender drift cards) with six live canvas loops, built by one reusable component.
2. Replace the note modal video with Om's portrait still, with a slow diagonal light sweep.
3. Replace the pendulum ball images and the cycle thumbnails with crops of `public/om-portrait.png` (sparkle cropped), or with square-pixel fields.

Replace ONLY the `<video>` element (or the `<img>`) inside each card. Keep the wrapper, classes, sizes, aspect ratio, border radius, masks and every animation.

## Current state (read, not changed)

### (a) Habit videos

Solution section, `components/SolutionAndFooter.tsx`. Each card is `li.solutions__each > div.solutions__each__media > video.solutions__each__video[data-lazy-video]`. The `<video>` has `muted playsInline loop preload="metadata"` and two identical `<source>` tags. Order and source:

| # | Card title (copy) | Current source |
|---|---|---|
| 01 | Independent verifiers. | `/videos/sunset.webm` |
| 02 | Honest provenance. | `/videos/candle.webm` |
| 03 | Formal foundations. | `/videos/bedroom.webm` |
| 04 | Explicit permission gates. | `/videos/mug.webm` |
| 05 | Local-first cryptography. | `/videos/running.webm` |
| 06 | Failure notes, in the open. | `/videos/book.webm` |

Ender drift, same file, `div.ender__media[data-zindex] > video.solutions__each__video[data-lazy-video]`. The six `.ender__media` divs use the same order: sunset, candle, bedroom, mug, running, book. Their `data-zindex` values are 1, 0, 1, 2, 0, 1. Keep those values.

CSS (`styles/sleepwell.css`):
- `.solutions__each__media`: aspect-ratio 1, border-radius 1.5rem, flex centred, width 22.2rem, overflow hidden.
- `.solutions__each__video`: object-fit cover, aspect-ratio 1, width 100%, height 100%.
- `.ender__media`: aspect-ratio 1, border-radius 1.5rem, width 22.2rem, position relative, overflow hidden.
- `.solution__travel` (horizontal travel): do not touch. No JS in `motion/` touches it. It must stay unchanged.

JS that touches these videos:
- `motion/initExperience.ts` lines 46 to 62: `document.querySelectorAll('video[data-lazy-video]')`, one IntersectionObserver with rootMargin `200px 0px`. On intersect it calls `vid.play()`. Off screen it calls `vid.pause()`. The observer is disconnected in the cleanup.
- `motion/SectionAnimations.ts` `initEnderSection()` (around line 437): GSAP timeline on `.ender__media` (y, yPercent, x stagger), driven by ScrollTrigger. It animates the wrapper divs, not the video. Keep it.

### (b) Note modal video

`components/HudAndPreloader.tsx`, inside `section.note > .note__content > .note__video__wrap`:
- `div.bunny-player[data-bunny-player-init][data-player-src="/videos/video_note.mp4"]` holds `video.bunny-player__video` with no `src` attribute. Nothing in `motion/` sets it, so it is blank in code. Treat it as dead.
- `img.bunny-player__placeholder` with `/textures/ender_cover.webp`.
- Full bunny control UI: `.bunny-player__playpause`, `.bunny-player__interface` with play/pause, time, timeline, mute, fullscreen.
- A second element after the player: `video.note__video__vector[data-lazy-video]` (`muted playsInline loop preload="metadata"`, sources `/videos/video_note.webm` and `/videos/video_note.mp4`). CSS `.note__video__vector` has `display: none`. It still makes a network request for the video, so it must go.

JS in `motion/NoteModalController.ts`:
- Constructor: `.note__video__wrap`, `.bunny-player__video`, `.note__parag`, `.note__close`, `.audio-bg`.
- `initBunnyPlayerControls()`: `querySelector('[data-bunny-player-init]')`, then `querySelector('video')`. If either is missing it returns early (no error). Wires play/pause, mute, timeline, `timeupdate`, `loadedmetadata`, `ended`, and fullscreen.
- `onBlur` and `exitNote()` call `this.videoEl?.pause()`.
- `enterNote()` (around line 170 onward): GSAP timeline, 3 s `sine.out` defaults, fader 0.6 s, text fade-in, and the `--mask` tween on `.note__video__wrap` and `.note__parag` from `linear-gradient(-15deg, transparent 100%, black 150%)` down to 0%.
- `exitNote()`: 0.6 s `sine.out` close, mask back to the initial value.

Timing must stay as it is. Opening and closing must look the same.

### (c) Pendulum balls and cycle thumbnails

Encounter section, `components/EncounterAndCans.tsx`. The `<img>` tags in this file are:
- `/textures/tunnel_texture.webp` (one `img` inside `.pendulum__ball__img`)
- `/textures/floor_texture.webp` (second `img`, inside another ball)

The middle ball `.pendulum__ball__img.pendulum__ball__img__middle` has no image and is solid white (`--white`). Leave it as is. Confirm the exact ball-to-image mapping by grepping `pendulum__ball__img` in the TSX.

Cycle section, `components/BalanceAndCycle.tsx`: four `img.cycle__thumbs__img` tags, in order:
1. `/textures/floor_texture.webp`
2. `/textures/tunnel_texture.webp`
3. `/textures/floor_lamp_texture.webp`
4. `/textures/texture4.webp`

CSS:
- `.pendulum__ball__img`: circle (`border-radius: 100%`), 3px coloured border, width 94%, aspect 1, overflow hidden.
- `.cycle__thumbs__img`: `border: 2px solid var(--color)`, `border-radius: 50%`.

## Spec 1: `HabitLoop` (one reusable canvas component)

Location: new file `portfolio-site/src/about-story/components/media/HabitLoop.tsx`, plus `media/habitScenes.ts` for the six scene functions. Export `HabitLoop({ scene: 1 | 2 | 3 | 4 | 5 | 6, className, style })`.

It renders a single `<canvas>` with the same className as the video it replaces (`solutions__each__video`, or `ender` the same). CSS: `display:block; width:100%; height:100%; object-fit` not needed. The canvas keeps the parent sizes exactly.

### Drawing rules (all six)

- Size: canvas width and height = parent's bounding box × `min(devicePixelRatio, 2)`. Use a ResizeObserver on the parent. Set the CSS size to 100% of the parent.
- Loop length: 7 s. Time `t = (now - start) mod 7 s`, normalised to `u = t / 7`.
- Frame cap: 30 fps. Skip the draw when the elapsed time since the last draw is under 1000/30 ms. Use one rAF loop per canvas.
- Easing: every movement goes through sine in/out, `e = 0.5 - 0.5*cos(π·p)`.
- Background: flat `#0042af`, with a soft vertical gradient to `#010d6e` at the bottom (linear gradient from the top 0% to bottom 100%).
- Shapes: cream `#fef1d0`. Lines are 1.5 px at 1x (scale with DPR).
- Square pixels only. Filled shapes are built from squares. Thin stroked circles and ellipses (orbits and rings) are allowed. No filled circles.
- Film grain: pre-render a 128 px noise tile once (random greys/cream, alpha). Draw it with `createPattern`, at 6% alpha, with a random offset each frame.
- Pixel grid for the planet and the lock: 4 px squares at 1x.

### Reduced motion

If `matchMedia('(prefers-reduced-motion: reduce)')` matches, draw one still frame at `u = 0.35` on mount and on resize, and do not run rAF. Grain still applies.

### Visibility

IntersectionObserver on the canvas with `rootMargin: '200px 0px'`, matching the existing observer. When intersecting, start the rAF loop. When not intersecting, stop it (cancel rAF). Also pause when `document.hidden`.

### Play/pause hooks

`initExperience.ts` currently calls `play()` and `pause()` on every `video[data-lazy-video]`. Do not give the canvas `data-lazy-video`. The `HabitLoop` owns its own IntersectionObserver and the loop lifecycle. `initExperience.ts` keeps working as before because the canvas is no longer matched by its selector. Do not change `initExperience.ts`.

If you still want an imperative handle, expose `play()` and `pause()` on the component (via `forwardRef` with `useImperativeHandle`). Nothing in the current code needs it.

### The six scenes (geometry in % of the canvas, origin top-left)

**1. Independent verifiers**
- Ellipse orbit: centre (50%, 55%), rx 34% of width, ry 14% of height, tilted -12°. Stroked, cream, 1.5 px.
- Satellite: a 6 px square that travels the orbit once per loop, with sine easing on the angle.
- Planet: a square-pixel disc, 18% of the canvas width, centred at (50%, 55%), made of 4 px squares (fill only the cells inside a circle).
- Dashed ring around the planet: radius 1.25 × planet radius, stroked, dashed (4 px on, 4 px off).
- Tick mark: each time the satellite passes the top point of the ring, add one short tick (6 px) on the ring, up to 4 ticks. Clear the ticks at loop start.

**2. Honest provenance**
- Grid: 4 columns × 3 rows of tag rectangles. Each tag is 18% wide × 10% tall. Columns centred across the width with 4% gaps, rows evenly spaced vertically between 22% and 78%.
- Each tag: 1 px cream stroke, no fill.
- Labels, in this order: VERIFIED, ESTIMATED, SYNTHETIC, UNVERIFIED (cycle through the four labels per tag, offset by tag index).
- Font: read the computed `font-family` of `.subtitle__text` at runtime and use it. Size 10 px at 1x (scaled by DPR).
- Flip: one tag at a time flips to its next label with a vertical clip wipe (top to bottom, 0.6 s sine in/out within the loop). Tags flip in index order, one every 7 s / 12.
- Text is centred inside its tag.

**3. Formal foundations**
- 7 state nodes, each a 10 px cream square.
- NFA layout: nodes on a loose curve, positions (% of width/height): (12,50), (26,22), (40,70), (54,28), (68,66), (82,30), (90,72).
- DFA layout: 4 nodes, positions (25,40), (42,62), (62,40), (80,62).
- Thin curved arrows (1.5 px cream, quadratic curve, arrowhead a small square-pixel triangle drawn from squares or a short line pair) between connected nodes. Connections for NFA: 0→1, 0→2, 1→3, 2→3, 3→4, 4→5, 5→6, 4→2 (loop-back). Connections for DFA: 0→1, 1→2, 2→3, 3→0.
- Timeline in the loop (u): 0.00 to 0.35 hold NFA; 0.35 to 0.65 nodes ease from NFA to DFA positions (sine); the three extra nodes fade (alpha) out as they move onto DFA nodes; 0.65 to 0.90 hold DFA; 0.90 to 1.00 ease back to NFA.

**4. Explicit permission gates**
- A horizontal baseline at 50% of height, from 8% to 92% of width, 1 px cream.
- Gate: two vertical bars, 3 px wide × 44% of height, at 70% and 76% of width, centred vertically.
- Packets: 6 small 6 px squares travelling left to right along the baseline. They stop at the first gate (x just before 70%).
- Label "yes?" above the gate in the same mono font, 10 px. It blinks (on/off, 0.4 s period) between u 0.25 and 0.55.
- At u 0.55 the label reads "yes" (static), and the gate opens: the two bars slide apart (to 60% and 86%, sine) between u 0.60 and 0.72.
- After the gate opens, packets pass through (they continue to x 92%), then reset to the left edge at the loop start.
- Packets are drawn as squares, never circles.

**5. Local-first cryptography**
- Data block: 6 columns × 4 rows of data squares, each 4% of width, centred at (50%, 50%). Squares filled cream, on a 1 px grid gap of 1 px.
- Lock: outline built from squares: a shackle (an upside-down U of 2 squares per side at top) and a body (a rectangle of squares around the block, 1 square thick), positioned around the block's bounding box with 2 squares of padding. Draw it as filled square cells, cream.
- Timeline: u 0.00 to 0.30 the lock is open (shackle lifted, 1 square up); u 0.30 to 0.45 the shackle closes (eases down); u 0.45 to 1.00 the block scrambles: a random subset of data squares flip (fill toggles between cream and background) at 0.5-second intervals, seeded so the same frame is drawn for the same u.
- Scrambling stops at u 0.95 with the block restored, so the loop joins smoothly.

**6. Failure notes**
- Straight line, 1.5 px cream, from (10%, 50%) to (90%, 50%), drawn left to right from u 0.00 to 0.35 (sine). It breaks at 60% of its length: a 2-square gap (about 2% width) centred at x 60%.
- Seam: from u 0.40 to 0.70, short diagonal strokes (each 2% wide, 45°, 1.5 px) are stitched one by one across the gap, from x 58% to 62% (3 strokes). After the seam is drawn the line reads as closed.
- Note label: "fixed" appears at u 0.75 to 0.85, in the mono font, 10 px, below the line at (50%, 62%), fade (alpha) in.
- Hold to u 1.00, then reset.

## Spec 2: `PortraitCrop` (note still and pendulum/cycle crops)

New file `portfolio-site/src/about-story/components/media/PortraitCrop.tsx`. Props: `src` (default `/om-portrait.png`), `className`, `sweep?: boolean`, `sweepTone?: 'cream'`.

Crop: draw the source rectangle `(0, 0, 0.86 × naturalWidth, 0.86 × naturalHeight)` (top-left 86% × 86%) into the canvas. Scale to the parent's box, `object-fit: cover` behaviour (centre-crop the 86% rectangle to a square canvas).

Use a canvas, not CSS `object-fit`, so the crop is exact.

### Note sweep

- The sweep is a diagonal light band: a 35% wide band, cream, alpha 0 to 0.18 to 0, angled 25° across the image.
- Band position moves from -40% to +140% of the diagonal over 9 s, sine in/out, then pauses for 3 s, then repeats (12 s cycle).
- Draw the band into the same canvas over the image (or composite with `globalCompositeOperation = 'soft-light'` if it reads better; pick one and note it).
- Pixel grain: none.
- Reduced motion: draw the portrait with no sweep, one still.
- Frame cap 30 fps. Pause when off screen (same IntersectionObserver rule as `HabitLoop`).

### Pendulum balls and cycle thumbnails

- Use `PortraitCrop` with `sweep={false}` inside the existing `.pendulum__ball__img` and `.cycle__thumbs__img` elements. Keep every class and the circular border.
- Pendulum ball 1 (currently tunnel_texture.webp): PortraitCrop.
- Pendulum ball 2 (currently floor_texture.webp): PortraitCrop, with the same crop but offset by 0. Option: use a different square-pixel field instead. Decision (recorded in QUESTIONS.md): use the portrait crop for both, to keep the portrait the only photograph in the site.
- Pendulum middle ball: unchanged (solid white).
- Cycle thumbnails: all four become `PortraitCrop` (sparkle cropped). If four identical crops look repeated, offset each thumbnail by a different 0 to 10% crop origin inside the 86% rectangle. Decision recorded in QUESTIONS.md.

Note: the portrait is the only photograph in the about story after this round. The `HabitLoop` cards are the only other visuals.

## Spec 3: Note modal (`HudAndPreloader.tsx`)

- Remove `video.note__video__vector` entirely (the lazy `webm` and `mp4` element after the bunny player).
- Remove `data-player-src` from the bunny player wrapper.
- Replace `video.bunny-player__video` with `<canvas>` rendered by `PortraitCrop sweep`, keeping class `bunny-player__video` on the canvas so the `.bunny-player__video` CSS (position, cover, mask) still applies.
- The `.bunny-player__playpause` button and the `.bunny-player__interface` bar become dead controls. Hide them with `display: none` in `styles/sleepwell.css` scoped to `.note__video__wrap` (do not change the global rules). Keep the placeholder image hidden too (`.bunny-player__placeholder` set to `display: none` in the note scope).
- NoteModalController: `initBunnyPlayerControls` returns early when `video` is not found. No JS change is required. `this.videoEl?.pause()` stays optional-chained. Do not change its timing or the mask tween.
- The mask (`--mask`) and the open/close timing stay exactly as in `NoteModalController.ts`.

## Things to keep unchanged

- All section timing, the ScrollTrigger setup, the pendulum and cycle motion (`SectionAnimations.ts`), the solution horizontal travel, the ender GSAP timeline, the note open/close timing and masks, the preloader, and `initExperience.ts` (no edits).
- Card sizes, `aspect-ratio`, `border-radius`, the mask CSS, and the copy text.
- No new colours outside `#0042af`, `#010d6e`, `#fef1d0`, and black/white. The pendulum border colour (`--color`) stays as it is.

## Decisions AGY must apply (owner away: record in QUESTIONS.md)

1. Verifier ring: DIRECTION-V2 says "ticks green". This brief says cream only (palette rule). Use cream. Log the conflict in `QUESTIONS.md`.
2. Pendulum ball 2 and cycle thumbnails: portrait crops, not square fields, for consistency. Log in `QUESTIONS.md`.
3. Note sweep: canvas draw with a cream alpha band (not soft-light), 12 s cycle.
4. Note controls: hidden with CSS, not removed from the DOM. Log in `QUESTIONS.md`.

## How to check

1. `cd portfolio-site` then `npm run typecheck`. Do not run `npm run build` while the dev server is running.
2. Start the dev server only if needed; do not stop a server you did not start.
3. Open the About page at 1536x864 in a browser. Check the network panel: after load, no request for `/videos/*.webm` or `/videos/*.mp4`.
4. Each of the six solution cards and six ender cards draws and animates on desktop. Scroll them off screen: the rAF loop stops (check the console or a counter).
5. Reduced motion (emulate `prefers-reduced-motion: reduce`): each canvas shows a still, the note portrait shows no sweep.
6. No console errors on load, on note open, and on note close.
7. Solution section horizontal travel is unchanged (compare the scroll position of `.solution__travel` before and after at the same scroll progress).
8. Note modal opens and closes with the same timing and shows the portrait.
9. Live screenshots at 1536x864, 1536x690 and 390 wide, compared with the reference (the About page as it is in git commit `5c12c47`). Delete screenshots after review. Do not save screenshots.

## Report

Write `docs/briefs/R3-report.md` with: files changed (absolute paths), the scene implementation per habit, any decision that differs from this brief and why, what was not checked, and the console and network results.

## Main-session correction (overrides anything above)
- Cycle thumbnails (four): do NOT use four portrait crops. Use the HabitLoop component in still mode (one frame, no animation) with scenes 1, 3, 5 and 2 in that order, so each thumb shows a different instrument.
- Pendulum ball images: ball 1 = portrait crop (sparkle removed), ball 3 = HabitLoop scene 4 still. Middle ball stays solid white.
- The portrait appears only in the note modal and pendulum ball 1. Nowhere else.
