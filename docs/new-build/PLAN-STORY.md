# PLAN-STORY: Om's About page as a copy of animated-storytelling

Owner, 2026-12-14 (away overnight): "copy the whole repo, modify it, don't build from scratch". Keep every section, scene, motion system and asset slot. Change all content and assets to Om. Reference analysis: `docs/new-build/STORY-ANALYSIS.md` (read A1–A6 first).

## Where it lives (done in S0, commit 8c04f76)
- Code: `portfolio-site/src/about-story/` (the reference's `src/`, copied as-is).
- Entry: `portfolio-site/about/index.html` → served at `/about/` (separate Vite page, so its global CSS, `html{font-size}` and WebGL never touch Home).
- Assets: `portfolio-site/public/{models,textures,audio,videos,draco}` and `public/fonts/*` (copied).
- Preview: `http://localhost:4341/about/` (my server). Click "Enter Site" to start.

## Global rules for every ticket
- Facts only from `portfolio-site/src/data/portfolio.ts` (import `PORTFOLIO_DATA` where possible, so text is not retyped). Name "Om M Doddamani" (no period). Third-year ISE student, VVCE, Mysuru. Founder at Cerenetics. Papers line exactly: "A few papers are under review. One is accepted at Elsevier and not yet published." Never write "PRISM accepted", never "presented at IEEE AIEI".
- Remove every trace of the reference author: "Sleep Well", "Victor", "VICTOR WORK", vwlab.io, "Webflow x Contra", their logo, their note letter, `@google/genai`. `grep -ri "victor\|vwlab\|contra\|sleep well\|sleepwell" src/about-story about` must end with only CSS file/class names.
- Keep: palette (cream `#fef1d0`, blue `#0042af`, dark blue `#010d6e`), fonts, fluid rem, all GSAP timings, Lenis, cursor, preloader, section-index rings, line-drawing loops, reveal shader, particles. Do not re-time anything unless a ticket says so.
- Banned words: visionary, passionate, cutting-edge, seamless, elevate, unleash, crafted, journey, empower, robust.
- `prefers-reduced-motion`: every timeline jumps to its end state; WebGL scenes show their final pose; no auto-scroll.
- Do not touch Home, `src/pages/*`, `src/components/*` except where a ticket says. No git, no installs, no `.env*`, no `portfolio-site/data/`, no screenshots saved.

## Beat map (every reference beat kept, in order)

| # | Reference | Om's version | Asset slot change |
|---|---|---|---|
| 0 | Preloader "Loading" / "Enter Site", outline logo | "Calibrating" + 4 dots / "Enter". Logo = outline monogram "OM" (SVG rects/paths, same draw loop) | `logo.svg`, `group31.avif`, `favicon.png` → OM monogram SVG |
| 1 | Hero "SLEEP / WELL / CREATIVE", sub "THE GUIDE FOR A BETTER RESTING", woman on dunes | "OM M / DODDAMANI / CERENETICS" (3 lines, same mask), sub = `hero.headline` joined in caps ("INSTRUMENTS BUILT TO SOLVE HARDER PROBLEMS"). Dunes kept; the woman node in `IntroScene2.glb` hidden (find by node name; log names). Header logo links to `/`. | page `<title>` "About — Om M Doddamani", meta from `hero.summary` |
| 2 | 01 "SLEEP ISN'T A LUXURY" | 01 "INSTRUMENTS EXPAND CAPABILITY"; description = readme "Why instruments matter" body[1] | — |
| 3 | Stats "Rebooting / The system.", digits, "PILLS – THE SHORTCUT TRAP" | "Verifying / the system."; body = readme "Why this portfolio exists" first sentence; three rolling numbers: `8921` (label "HYG STARS · COSTELLAR"), `74/74` ("TESTS PASSING"), `3m58s` ("LEARNING CRC VISUALLY"); subtitle "INSTRUMENTS OVER HYPE" (habit 009) | stats textures → see "Image slots" |
| 4 | Tunnel, 19 pills, headline swaps "Don't Pill Up / Respect your Body / Sleep Well" | Same tunnel. Pills → small white/black cubes and boxes built with three.js (`BoxGeometry`, 3 sizes, no GLB). Headlines: "Instruments Over Hype" / "Honest Provenance" / "Independent Verifiers" (habits 009, 002, 001) | `Pills*.glb` unused (delete files in S4) |
| 5 | 02 "The importance / of the right Beat." "THE PULSE WITHIN" / "HIGH RATE = LOW REST" | 02 "Honest cycles / of building." subtitles "BUILD · TEST · SHIP" and "LEARNING THROUGH HONEST CYCLES" (from `hero.summary`). Heartbeat line kept. | — |
| 6 | Woman scene + insight "You can't dream in daylight." | Om's portrait `public/om-portrait.png` (crop the bottom-right sparkle: use UVs 0–0.86) on a plane with the same RevealMaterial dissolve and silhouette clone. Insight = `identity`/about 001 first sentence (short) | `SceneWoman.glb` unused |
| 7 | 03 "Be on the Clock." 21 words on an oval, hover shows hour | 03 "Mysuru, / on the clock." Oval words = the 8 project names + 10 habit titles + "VVCE", "MYSURU", "IST" (21). Hover shows the live IST time `HH:MM` (Asia/Kolkata). Subtitles "BUILT IN MYSURU" / "INDIA STANDARD TIME" | — |
| 8 | 04 "Encounter the Balance / and sleep better." pendulums | 04 `pricingSection` heading split "Two tracks, / one engineering discipline."; subtitles "ENGINEERING" / "RESEARCH". Pendulum images → image slots | — |
| 9 | Cans carousel (64 cans) "AVOID IT AT ANY COST" / "Just drop the cans" | Same carousel and hover flip, but each item is a thin card (`BoxGeometry` 1×1.4×0.04) with a canvas texture of a project name + index (8 projects repeated to 64). Title "SELECTED SYSTEMS" / "Verified public / systems & research." (`showcaseIntro.heading`) | `CanCoffee2.glb` unused |
| 10 | Kinetic "The Blue Light / Will Be The New / Midnight Sun" | "Instruments / Expand / Capability" (about 002 title), same word motion, sun SVG → circle-in-square SVG | — |
| 11 | Phone scene, 3 descriptors | Hands+phone kept. Descriptors = 3 short facts from about 001 (Founder at Cerenetics; "a startup focused on intelligent, practical software solutions for real-world problems"; third-year ISE at VVCE) | `HandsPhone.glb`, `AssetsPhoneScene.glb` kept |
| 12 | 05 "An enemy called / the blue Glow." 2×2 | 05 "Founder / at Cerenetics." 2×2 = pricing Engineering rows: Primary Venture, Core Stack, Architecture, Verification (label + value) | — |
| 13 | Lamp scene 300svh, insight "Sleep isn't rest. It's maintenance." | Lamp kept (the research lamp). Insight = papers line exactly | `SceneLamp.glb` kept |
| 14 | 06 "The Layers of your / desirable sleep." 4 blocks + "The Sleep Cycle" | 06 "Five layers / behind each system." 5 blocks = `estimate` layers 01–05 (title + one line). Centre label "The build cycle" | cycle thumbs → image slots |
| 15 | 07 "How to redesign / for a better sleep." 6 tips, horizontal travel, 6 videos | 07 "TEN HABITS :" / `benefits.heading`. 10 tips = the 10 habits (number, title, first sentence). Each tip's video → a looping canvas (see Media) | videos unused |
| 16 | Ender "NOW IT'S TIME TO APPLY", 6 drifting videos, 2 paragraphs | "NOW, LET'S BUILD." p1 = about 001 first sentence; p2 = "Email, GitHub, LinkedIn below." built from identity links. Drifting media = 6 of the habit canvases | — |
| 17 | Footer, book opens | Book kept (research notebook). Copy: "Om M Doddamani", email, GitHub, LinkedIn, Cerenetics link, "© 2026 Om M Doddamani · Mysuru, India". Footer logo = OM monogram | `BookRigged...glb` kept |
| 18 | Note modal "THE NOTE", author letter, video | "A NOTE FROM OM": readme "Who is behind it" + about 001 paragraphs. Video player → the portrait (still) with the same mask animation; credits line = his links | `video_note.*` unused |

## Sound and insights
- Reference audio is another creator's voice and music: remove from use. Sound stays OFF by default.
- Background loop: replace with a WebAudio drone (two sine oscillators 110 Hz and 165 Hz, gain 0.04, 4 s fade) started only by the toggle. Wave toggle animation unchanged.
- Insights: keep overlay, counter "00 / 06", char fade. With no audio, each insight shows for `max(3.5, words × 0.32)` s, then hides. The 6 insight texts are the beats above (tunnel, importance, portrait, onclock, balance, lamp).
- Tab blur title "Did you fall asleep?" → "Still calibrating…".

## Media (image and video slots)
- No stock, no AI pictures. Image slots (stats centre, onclock centre, pendulum balls, cycle thumbs) use: crops of `om-portrait.png` (only About, allowed) and procedural black/white pixel textures generated on a canvas (8 px squares, seeded noise).
- Habit "videos": one reusable `HabitCanvas` (2D canvas, 60 fps, paused off-screen) drawing a slow line-drawing loop in cream on blue, seeded by habit index (orbit, automaton grid, rule graph, lock, waveform…). Same size/aspect as the video slot.

## Tickets (one at a time, AGY in the browser; I check live after each)
- **S1** plumbing + 0–1: `vite.config.ts` multi-page input (`index.html`, `about/index.html`); SPA route `/about` → `window.location.replace('/about/')`; Home header About link stays `/about`. Remove `@google/genai`/credits; monogram; preloader; hero copy; hide the woman; title/meta; favicon. Sound/insights rework (above).
- **S2** beats 2–7 (incl. portrait reveal, cubes, live IST oval).
- **S3** beats 8–14 (project cards carousel, kinetic type, phone, balance, lamp, 5-layer cycle).
- **S4** beats 15–18 + HabitCanvas + note modal; delete unused GLBs/videos/audio from `public/`.
- **S5** fixes from live checks: 1536×864, 1536×690, 390, 60 fps, no sideways scroll, reduced motion.

## Done
Live screenshots at 1536×864, 1536×690, 390; side by side with the reference (`refs/animated-storytelling`, run on my preview at the same scroll points); ASKS.md updated.
