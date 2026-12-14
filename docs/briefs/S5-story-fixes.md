# S5 — About story: live-check fixes

Measured live at 1536×864 on `/about/` after S4. Modify the copied code in `portfolio-site/src/about-story/`; keep timings. Same rules as `docs/new-build/PLAN-STORY.md`.

## Faults to fix
1. **Phone scene still shows sleep props** (`PhoneScene.ts`, `AssetsPhoneScene.glb` children `STOP*`, `Z_BEGE`, `Z_BLUE`, `BALLZ`): blue "Z" letters, a ball with a "Z", stop signs. Hide every child whose name starts with `STOP`, `Z_` or `BALLZ` (log all child names once with `console.info`). In their place add 4 three.js cards (`BoxGeometry(0.5, 0.5, 0.04)`, CanvasTexture cream `#fef1d0` with blue `#0042af` caps text in the NM font) reading "BUILD", "TEST", "SHIP", "VERIFY", each parented and positioned where one hidden prop was, and include them in the same `tlRevealAssets` stagger (position.y −5→0, scale 0.001→1, rotation −π→0). `BEND_PLANES` stay.
2. **Footer book shows "Z z z" sprites** (`BookScene.ts` particle atlas `textures/z.png`): draw the atlas instead on a canvas as small square pixels (cream and blue, 3 sizes) and delete `public/textures/z.png`.
3. **Book page texture reads "The Better Sleeping Book"** (baked in `BookRiggedwithTexture.glb`): find the page/cover material(s) in the GLTF (log material and mesh names once), and replace their `map` with a CanvasTexture of the same size and UV layout: cream page, blue text — left page title "Research notes", 6 ruled lines; right page the papers line "A few papers are under review. One is accepted at Elsevier and not yet published." in the Editorial font, wrapped. Keep the book's animation.
4. **Ender overlap**: at 40% through `.ender`, the HabitCanvas tile sits on top of the second paragraph and the text wraps "…are just / below." under it. Give the ender text a higher z-index than the drifting media and widen the paragraph box so p2 fits on one line at 1536 (it is ~45 characters).
5. **Console**: after a fresh load (no HMR) and a full scroll to the bottom, there must be no errors. If the React `removeChild` NotFoundError appears, it comes from SplitText/GSAP moving DOM that React owns: wrap such text in an element React doesn't re-render or revert SplitText in cleanup (`split.revert()`), and make `App` effects idempotent under StrictMode.
6. **Leftover sleep words in visible text or aria/alt/title attributes**: grep again (sleep, dream, pill, can, coffee, rest, REM, bedtime, night, blue light, "Did you fall asleep"). Fix any.
7. **Mobile 390×844** and **1536×690**: no horizontal scroll (`document.documentElement.scrollWidth` equals the viewport width), all headings fit their line, the 10-tip horizontal track and the 5-block cycle stack readably at 390. Use the reference's existing media blocks; add rules inside them only.
8. **Reduced motion** (`prefers-reduced-motion: reduce`): skip the intro reveal (models shown at final state), timelines set to progress 1, no Lenis, HabitCanvas still frame, no drone autostart (it never autostarts anyway).

## Report
`docs/briefs/S5-report.md`: each fault and what you did, child/material names you logged, typecheck/build tails.
