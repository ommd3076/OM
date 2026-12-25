# Films brief: six short product films, drawn by code

Build six looping films, one per project. They play inside a monitor on the Projects page. No sound, no stock, no AI images. Everything is drawn on a 2D canvas.

## Rules
- Work ONLY inside `portfolio-site/films/`. Do not touch any other file. No git commands. Never open `.env*` or `portfolio-site/data/`.
- Add no npm packages. Use what is installed: `@playwright/test` (launch with `channel: "msedge"`), fonts from `node_modules/@fontsource-variable/inter` and `node_modules/@fontsource/win95fa`, and `ffmpeg` on PATH.
- Plain JavaScript modules, small files. No comments that narrate the code.
- Use only the words and numbers written below. Do not add claims, numbers, names, URLs or logos.

## Files to make
- `films/lib.js`: easing, text, guide lines, crosshairs, halftone dissolve, cursor, window and phone frames.
- `films/scenes/{palintrace,tact,super-harness,constellation-lab,rulecanvas,zencmd}.js`: each exports `{ duration, poster, draw(ctx, t) }`. `draw` is pure: the same `t` gives the same picture. No `Date`, no `Math.random` (use a seeded hash).
- `films/index.html`: `?f=<slug>` plays the film live; exposes `window.seek(t)` and `window.ready`.
- `films/render.mjs`: `node films/render.mjs [slug]`. Serves the folder itself on a free port, seeks frame by frame, pipes frames to ffmpeg, writes `films/out/<slug>.mp4` and `films/out/<slug>.webp` (the frame at `poster`). 1600x900, 30 fps, H.264 yuv420p, crf 20, faststart, under 2.5 MB each. Close the browser and server at the end.

## Look
- References, chosen by the owner. Open each page and watch it before you write code. Borrow framing, pacing and movement only; never copy artwork, logos or words.
  - Main one: https://posts.design/will-king-we-built-the-foundation-2026-12-17 (19.9 s, 2 cuts). One small accent square sits in the centre; handles appear on its corners, guide lines run out from them, and the square is stretched into every later layout. Tiny labels pop around it. Then one huge word fills the frame and illustrated panels slide in behind its outline. It ends on the same small square. EVERY film here starts and ends on that small accent square, holding the project's own simple mark.
  - https://posts.design/openai-we-are-extending-the-frontier-of-ai-2026-12-21 (78 s). Wireframe objects on graph paper; flat coloured panels laid out on one large board, with the camera gliding and tilting between them instead of cutting. Use this for constellation-lab and rulecanvas (project 3D points by hand, no library).
  - https://posts.design/north-code-cohere-s-sovereign-ai-coding-platform-2026-12-17 (36 s, 2 cuts). Dot-matrix streams and short dashes moving in one direction, a thin cockpit frame with cut corners and tick marks. Use its dot streams for zencmd and for palintrace's replay.
- Almost no hard cuts: at most two per film. One thing becomes the next thing.
- Paper `#fdfcfc`, ink `#0b0b0b`, one accent per film (below). Grey only as ink at 8, 40 or 60 percent. No gradients, glows, shadows, purple-blue haze or emoji.
- Thin 1px guide lines cross the whole frame and carry a small `+` where they meet. Between shots the guides SLIDE to the next layout first, then content appears inside them. This is the signature move.
- Type: Inter 500, tracking -0.03em, big: headline 92 to 120 px. Numbers and one key word in WIN95FA. At most 7 words on screen besides the interface being shown. Smallest text 26 px.
- Text enters by a line mask rising from its baseline, 500 ms, expo out. Leaves in 250 ms. Nothing bounces.
- Shot changes to full accent use a halftone: a 16 px dot grid whose radius grows from one point outward.
- Interface shapes are flat, 2px ink outlines, radius 14, real layout, no lorem ipsum. Grey bars are fine for text nobody needs to read.
- Last 0.6 s returns to the first frame so the loop has no jump.

## Films (10 to 12 s each)
1. **palintrace**, accent `#ff1f0f`. A cursor fills a three-field form and presses Save; each action drops a numbered chip into a trace on the right, 1 to 9. Headline "Learn it once." Then the same form fills itself instantly as the nine chips light in a run: "Then repeat it." with `34.12 s` turning into `0.40 s`. Then a dialog the trace never saw covers the form; the cursor freezes in place, the chips stop. "Not sure? It asks." with a button "Needs your approval".
2. **tact**, accent `#ffe600` (ink text on it). A phone in the centre. A voice line pulses, "Open Clock", the clock opens at once: "Simple things just run." Next "Send the message": a message is typed, the finger moves to Send and stops short. A sheet rises: "Send this?" with Yes and No. "It asks first."
3. **super-harness**, accent `#ff0a8a`. Five panels slide in on the guides: Conversations, Study, Project runs, Research, Voice. "One workbench." They snap into one window. A question passes straight through: "Asking is free." An action hits a gate that needs a press: "Acting needs a yes."
4. **constellation-lab**, accent `#1400ff`. An Earth made of dots turns. Three satellites orbit; short arcs light when a target is in view. "Short windows." The arcs unroll into timeline bars and a schedule packs itself. "One solver plans." A second line sweeps the bars from the other side and ticks each one, rejecting one that then moves. "Another one checks."
5. **rulecanvas**, accent `#2bff00` (ink text on it). Nodes drop in and wires draw themselves into a decision graph. "Draw the rules." A pulse runs the graph and stops at a loop, which is marked. Four labels tick in turn: Dead rules, Loops, Missing paths, Gaps. "Catch the broken ones." The loop's wire is redrawn, the pulse reaches the end, a lock closes: "Then publish."
6. **zencmd**, accent `#ff5a00`. A block of code is pasted into a box and folds down into one line: `curl … | sh`. "One command." Three terminals of different shapes slide in, the same line lands in each, and the code unfolds in all three. "Any terminal."

## Done means
Render all six, extract six evenly spaced frames from each into `films/out/check/<slug>-1.jpg` … `-6.jpg`, look at every one, and fix overlaps, cut-off text, empty frames and anything under 26 px. Then report file sizes and what you did not check.
