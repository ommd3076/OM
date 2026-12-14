# S2 — About story: beats 2 to 7

Read `docs/new-build/PLAN-STORY.md` (Global rules bind you; beat map rows 2–7) and `docs/new-build/STORY-ANALYSIS.md` A1–A2. Modify the copied code in `portfolio-site/src/about-story/`; keep every timing, ease, pin and scroll length. Text comes from `PORTFOLIO_DATA` in `portfolio-site/src/data/portfolio.ts` (import it; do not retype long text).

## Do (components: HeroAndStats.tsx, ImportanceAndClock.tsx; scenes: TunnelScene.ts, WomanScene.ts; motion: SectionAnimations.ts)
1. Beat 2 `section.introduction` (index 01): title "Instruments expand capability" (same split into the existing title spans); description = readme section "Why instruments matter" body[1].
2. Beat 3 `.stats`: title "Verifying / the system."; paragraph = readme "Why this portfolio exists" body[0] first sentence; rolling numbers become `8921`, `74/74`, `3m58s` with labels "HYG STARS · COSTELLAR", "TESTS PASSING · COSTELLAR", "LEARNING CRC VISUALLY". Remove the JS that overwrites the last digit with "08h00"; the digit roll must still work for each string (characters roll per row, same timings). "Minimum duration:" label → "Measured:". Subtitle "INSTRUMENTS OVER HYPE".
3. Beat 4 tunnel: replace the 19 pill GLTF instances with three.js boxes (3 sizes: 0.18, 0.12, 0.08 units; materials MeshStandard white `#fef1d0` and dark `#010d6e`, alternating), same tween code, same counts, same velocity coupling. Do not load `Pills*.glb` any more (remove from Resources list). Headline swaps: "Instruments Over Hype" / "Honest Provenance" / "Independent Verifiers". The insight button label "Instruments Over Hype".
4. Beat 5 `section.importance` (index 02): title "Honest cycles / of building."; subtitles "BUILD · TEST · SHIP" and "LEARNING THROUGH HONEST CYCLES". Heartbeat line unchanged.
5. Beat 6 woman scene: stop loading `SceneWoman.glb`. Build a plane (aspect of `public/om-portrait.png`, height ~2.2 units) textured with the portrait, UV-cropped to 0–0.86 on both axes to cut the bottom-right sparkle. Apply the same RevealMaterial dissolve and the dark silhouette clone (`#00025b`) with the same timeline values, same scroll group motion and pointer parallax. Insight text: first sentence of about section 001.
6. Beat 7 `section.onclock` (index 03): title "Mysuru, / on the clock."; 21 oval words = 8 showcase project titles + 10 benefit titles + "VVCE", "MYSURU", "IST" (shorten nothing; if a word is too long for the oval at 1536 wide, use the project's short name before any parenthesis). Hover/focus shows live IST time `HH:MM` (Intl, timeZone "Asia/Kolkata") instead of `HH:00`. Subtitles "BUILT IN MYSURU" / "INDIA STANDARD TIME".
7. `npm run typecheck` and `npm run build` pass.

## Do not
Touch beats 8+, Home, `src/pages`, `src/components`. No git, installs, `.env*`, `portfolio-site/data/`, screenshots.

## Report
`docs/briefs/S2-report.md`: files changed, anything not done, typecheck/build tails.
