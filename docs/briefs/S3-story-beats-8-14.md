# S3 — About story: beats 8 to 14

Read `docs/new-build/PLAN-STORY.md` (Global rules; beat map rows 8–14) and `docs/new-build/STORY-ANALYSIS.md` A1–A2. Modify the copied code in `portfolio-site/src/about-story/`; keep every timing, ease, pin and scroll length. Text from `PORTFOLIO_DATA` (`portfolio-site/src/data/portfolio.ts`), imported, not retyped.

## Do (components: EncounterAndCans.tsx, BalanceAndCycle.tsx, and the typog/phone markup wherever it lives; scenes: CansScene.ts, PhoneScene.ts, LampScene.ts; SectionAnimations.ts)
1. Beat 8 `section.encouter` (index 04): title = `pricingSection.heading` split "Two tracks, / one engineering discipline."; subtitles "ENGINEERING" / "RESEARCH". Pendulum ball images → "Image slots" rule below.
2. Beat 9 `.drop-cans`: stop loading `CanCoffee2.glb`. Each of the 64 items is a thin card `BoxGeometry(1, 1.4, 0.04)`; front face a CanvasTexture (512×716, cream `#fef1d0` background, blue `#0042af` text): index "001".."008" top-left (14px-equivalent mono), project title centred in the Editorial font (wait for `document.fonts.ready` before drawing), the project one-liner small at the bottom. The 8 showcase projects repeat to fill 64. Same carousel shift, scroll, hover lift/flip, raycast. Title: label "SELECTED SYSTEMS", heading = `showcaseIntro.heading` split "Verified public / systems & research.". Remove the warning emoji.
3. Beat 10 `.typog` kinetic words: "Instruments / Expand / Capability" (one word per line, same word motion). Replace the sun SVG with an outline circle inscribed in a square (same stroke style, same size).
4. Beat 11 phone scene: models kept. The 3 descriptors: "Founder at Cerenetics."; "A startup focused on intelligent, practical software solutions for real-world problems." (verbatim from about section 001); "Third-year ISE student at VVCE, Mysuru.".
5. Beat 12 `section.the-balance` (index 05): title "Founder / at Cerenetics."; the 2×2 text grid = `pricingSection` engineering rows Primary Venture, Core Stack, Architecture, Verification (label as the caps subtitle, value as text). Button "Turn down the Light!" → "Instruments over hype" (no link). Pointer SVG loops unchanged.
6. Beat 13 lamp: model and timeline unchanged. Its insight text exactly: "A few papers are under review. One is accepted at Elsevier and not yet published."
7. Beat 14 `section.cycle` (index 06): title "Five layers / behind each system."; the four text blocks become five (add one block using the same markup/classes; adjust the grid to 3+2 at ≥1024px, stacked below): `estimate` layers 01–05, title as caps subtitle and its first sentence as text. Centre label "The Sleep Cycle" → "The build cycle". Rotating circles unchanged. Thumbnails → Image slots.

## Image slots (all of: pendulum balls, cycle thumbs, stats centre/pattern, onclock centre)
Add `src/about-story/utils/pixelTexture.ts`: draws on a canvas a black/white pixel field (8 px squares, seeded value noise, ~35% black) and returns a data URL; seed per slot. Use it for every `<img>` that pointed to `tunnel_texture.webp`, `floor_texture.webp`, `floor_lamp_texture.webp`, `texture4.webp`. One slot only (cycle thumb 1) uses `/om-portrait.png` cropped with `object-position` so the bottom-right sparkle is out of frame.

## Do not
Touch beats 0–7 or 15+, Home, `src/pages`, `src/components`. No git, installs, `.env*`, `portfolio-site/data/`, screenshots.

## Report
`docs/briefs/S3-report.md`: files changed, anything not done, typecheck/build tails.
