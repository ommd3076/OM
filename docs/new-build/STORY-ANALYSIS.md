# STORY-ANALYSIS

Date: 2026-12-14. Read-only analysis. No code edited, no git, no installs, no `.env` or `portfolio-site/data/*.json` opened, `.codex/` not touched.

Method and limits: I read the reference's App, all 7 components, all motion files, Experience, World, Camera, Particles, RevealMaterial, all 8 scenes, Resources.ts (asset map), and targeted ranges of sleepwell.css (`:root`, fonts, type sizes, section heights, spacers). I did not render the 3D models or videos, so model and video content below is inferred from file names and how the code uses them. The helper `sleepExperienceLogic.ts` was read only for the functions the scenes call. Renderer, Environment, Sizes, Time, EventEmitter were not read.

---

## PART A. Reference: `refs/animated-storytelling` ("Sleep Well")

Stack: React 19 + GSAP (ScrollTrigger, SplitText, DrawSVGPlugin) + Lenis + three.js (GLTF + Draco, custom GLSL). The page is a fixed full-screen WebGL canvas (`.webgl`) behind normal DOM sections. Scroll-driven 3D scenes are switched on and off by DOM triggers.

**Copyright and credit warning.** The reference's copy, credits ("VICTOR WORK", "Victor Costa", vwlab.io links, "Webflow x Contra challenge"), videos, audio and models belong to another creator. Do not reuse them for Om. Every asset slot in A5 needs a replacement.

### A1. Story arc, in DOM order

Layout values are CSS heights. Root font-size is fluid (see A4). Copy is quoted short.

| # | Element (class) | Narrative role | On-screen copy (short) | Visuals | Layout |
|---|---|---|---|---|---|
| 0 | `.preloader` (fixed, z 20, bg `--soft`) | gate | "Loading" + 4 dots; "Enter Site" | outline logo SVG (`.rect-solid` loop) | full viewport, fixed |
| 1 | `.hero` (height 140svh; `.hero__hold` 100svh) | hook | h1 "SLEEP" / "WELL" / "CREATIVE"; sub "THE GUIDE FOR A BETTER RESTING"; cue "Scroll to Explore" | IntroScene2 reveal; particles 6000; Nevoa trail plane | centred column, h1 5.1rem |
| 2 | `section.introduction` (idx 01) | problem frame | "SLEEP ISN'T A LUXURY"; "Without this nightly 'system reboot,' we accumulate bugs..." | index ring draws | desc width 78rem, centred, 5rem |
| 3 | `section.stats.section-reboot.section-blue` | mechanism + numbers | "Rebooting / The system."; body on brain "silent update"; stats "00.00", "06.57", "08h00" (JS overwrites last); "Minimum duration:"; subtitle "PILLS - THE SHORTCUT TRAP" | stats arc SVG, 7 spiral strokes, rolling digits | 2-col flex, gaps 24rem |
| 4 | `.spacer-fs.scene-tunnel` (150svh) | turning point | pill button "Don't Pill Up" (insight). Headline swaps by progress: <0.3 "Don't Pill Up", <0.4 "Respect your Body", else "Sleep Well" | Rope tunnel (27 segments), 19 pill models, fog | sticky-feel via scrub; button 2.3rem |
| 5 | `section.importance` (idx 02) | beat | "The importance / of the right Beat."; "THE PULSE WITHIN"; "HIGH RATE = LOW REST" | heartbeat path (drawn) | title + 2 bottom columns |
| 6 | `.spacer-fs.scene-woman` (150svh) | interlude | insight "You can't dream in daylight." | SceneWoman reveal | spacer |
| 7 | `section.onclock` (idx 03) | symptom | "Be on the Clock."; ring words SLEEP/WORK/EAT/EXERCISE/STUDY/REST; "WE OVERCLOCK OUR MACHINES"; "THEN WONDER THE OVERHEAT" | 7-line spiral, 21 words on an oval, hour label on hover | oval radius = half width x1.6 |
| 8 | `section.encouter` (idx 04) | remedy | "Encounter the Balance / and sleep better."; "THE SECRET IS RHYTHM"; "AND NOT INTENSITY" | 3 pendulum balls with images | 2 bottom columns |
| 9 | `section.drop-cans.scene-cans` | warning | "(warning emoji) DURING NIGHT: AVOID IT AT ANY COST"; "Just drop the cans, / no more heart-racing" | CanCoffee carousel, 64 cans, hover flips | title top, svg centre |
| 10 | `.spacer-fs.typog` (150svh) | kinetic type | "The Blue Light / Will Be The New / Midnight Sun" with sun SVG | DOM words only | scrubbed |
| 11 | `.spacer-fs.scene-phone` (height not verified) | pacing | "Your phone scrolls. Your brain doesn't stop."; "Blue light is the new midnight sun."; "You can't rest if you're still refreshing." | HandsPhone + AssetsPhoneScene + full-screen noise wipe | 3 descriptors |
| 12 | `section.the-balance` (idx 05) | enemy | "An enemy called / the blue Glow."; "THE BIOLOGICAL CONFUSION"; "YOUR BODY LISTENS TO LIGHT"; "LIGHT, SCREENS, DURING THE NIGHT"; "ALIGNMENT WITH NATURE'S TIMING"; "Turn down the Light!" | 3 rounded-rect pointer SVGs, 4 rings | 2x2 text grid |
| 13 | `.spacer-fs.scene-lamp` (300svh) | reveal | insight "Sleep isn't rest. It's maintenance.." | SceneLamp reveal, vapour trail | long spacer |
| 14 | `section.cycle` (idx 06) | explainer | "The Layers of your / desirable sleep."; "THE GATEWAY (PRE-LIGHT SLEEP)"; "THE STABILIZER (LIGHT-SLEEP)"; "THE SLOW-WAVE (DEEP SLEEP)"; "THE DREAM SPACE (REM)"; "The Sleep Cycle" | 3 rotating circles, 4 thumbnails | 2 rows of 2 text blocks |
| 15 | `.solution.spacer-fs.scene-follow` (idx 07) | solution | "IT'S TIME TO LEARN :" / "How to redesign / for a better sleep."; "Now, we rebuild. Sleep hygiene isn't a trend. It's UX for your biology." Six tips: 01 bedtime ritual, 02 dim the lights, 03 design your space, 04 watch your inputs, 05 move daily, 06 mindful buffer | FollowPath 30-unit tube + particles; 6 tip videos | horizontal track `.solution__travel` translates -100% |
| 16 | `.ender` (300svh; `.ender__holder` sticky 100svh) | close | "NOW IT'S TIME TO APPLY"; two paragraphs (fade in/out) | 6 looping videos drifting | sticky stage |
| 17 | `footer.footer` (100svh) | sign-off | "© ALL RIGHTS RESERVED"; footer copy (creator's, not reusable) | Book (rigged), opened on scroll | full viewport |
| 18 | `.note` (modal, from "THE NOTE" button) | personal note | author's letter (creator's, not reusable) | video_note player | overlay |

### A2. Choreography

Units: seconds unless marked. "Trigger" is ScrollTrigger start/end. "Scrub" means tied to scroll position.

**Global text reveals** (`motion/SectionAnimations.ts`, lines 27-92)
- Titles (`.title_serif`, `.title_sans`, `.description`): SplitText chars+words; chars `opacity 0 -> 1`, duration 2, `power1.out`, stagger 0.02. Trigger `top 80%`, plays once.
- Paragraphs (`.parag`): `--mask` custom property to `linear-gradient(-15deg, transparent -50%, black 0%)`, duration 3, `sine.out`. Trigger `top 80%`. Text is revealed by an angled mask, not by opacity.
- Subtitles (`.subtitle__text`): chars fade, duration 2, stagger 0.02, `power1.out`. Plays on `top 100%`; toggles class `is-subt`.
- Section index (`.section-index`): solid ring `drawSVG 0% -> 100%` duration 2 `power3.inOut`; SVG `rotation -360 -> 0` duration 2 (`<`); number opacity 0 -> 1 duration 0.8 at `<50%`. Trigger `top 80%`.

**Stats** (`SectionAnimations.ts` 94-135)
- Trigger `.stats` `top 70%`. Circles `scale 0 -> 1` duration 2 `expo.out` stagger 0.2; pattern image `scale 2 -> 1` 2 `expo.out`; span list `scale 0 -> 1` 2 `expo.out` at `<25%`; paragraphs opacity 0 -> 1 duration 3 at 1.5.
- Digits: each row set to `yPercent = 110 * i`; chars move up by `-=110 * (rows-1)`, duration 2, `power3.out`, stagger 0.075, delay `i * 0.1`. Last digit text is replaced by "08h00".

**Stats spiral lines** (`SectionAnimations.ts` 137-170): opacity lines `drawSVG 0 -> 100%` duration 3 stagger 0.2 `power3.inOut`; then an endless loop of solid lines: draw in 1.5 `power3.in` stagger 0.175, then out 3 `power3.out` (`<50%`). Trigger `.stats` `top 80%` to `bottom top`. Pauses off-screen (`onLeave`).

**Importance beats** (`SectionAnimations.ts` 172-193): wave path `drawSVG` 1.8 once (`top 90%`), then loop (`repeat -1`, delay 1) with the same in/out pattern as the stats loop.

**Onclock** (`SectionAnimations.ts` 249-333): words placed on an ellipse (radius = half width x 1.6). Hover or focus replaces a word with its clock hour via `formatClockHour` (`HH:00`). Word text `scale 0 -> 1`, opacity 0 -> 1, duration 1.2 `power3.out`, stagger `{amount:1}`, at 1.5 into the timeline. Spiral lines as stats. Trigger `top 80%` to `bottom top`.

**Encounter pendulums** (`SectionAnimations.ts` 195-247): left and right balls swing ±35 degrees, duration 0.85, `power1.out` out and `power1.in` back, `transformOrigin` top right / top left, repeat -1. Image fades on each swing. Active while the section is on screen.

**Balance** (`SectionAnimations.ts` 335-382): pointers `rotateX 180` for 0 and 2; loop at `timeScale 0.5`: line A 1.5 `power2.inOut` stagger 0.15, line B 1.5 stagger 0.175 at position 0.

**Cycle** (`SectionAnimations.ts` 384-393): `ScrollTrigger` only toggles class `is-cycles-active` (CSS drives the motion).

**Solution hero** (`SectionAnimations.ts` 395-417): decor circles `scale 0.6 -> 1`, duration 3, stagger 0.2, `elastic.out(0.6,0.4)`; decor wrapper opacity 0 -> 1 and y 20 -> 0, duration 0.5 at `<`. Trigger `.solution__hero` `top 80%`.

**Typog travel** (`SectionAnimations.ts` 419-438): scrubbed (`scrub: true`), trigger `top top` to `bottom -25%`. Words: `y 0`, `x -5rem`, `scale 0.75`, `rotateX 90`, `rotateY 45`, stagger 0.1, default `power4.inOut`, duration 1. Word opacity to 0, duration 0.8, stagger 0.1. Container: `scale 0.6`, `yPercent 10`, duration 2, `linear`.

**Ender** (`SectionAnimations.ts` 440-469): `onUpdate` drives a paused timeline with `progress = scroll progress` (trigger `top 100%` to `bottom 0%`). Media `y 50svh -> -50svh` (`yPercent 50 -> -50`), `linear`, duration 1, stagger 0.6. Horizontal sway `x` wrap of ±15vw, duration 0.5, stagger 0.6, `power1.out` in and `power1.in` out (at 0.5). Descriptor 2 fades in at 1.5; descriptor 1 fades out.

**Footer** (`SectionAnimations.ts` 471-511): footer decor paths draw loop (2 `power3.in` stagger 0.3, then 3 `power3.out`); CTA outline draw loop (2 `power3.inOut`, stagger 0.2, then 2 `power3.out`). Trigger `.footer` `top 100%`; pauses off-screen.

**Preloader to hero intro** (`webgl/scenes/HeroIntroScene.ts` 278-369): one master timeline `masterIntro`, `paused`, `timeScale 0.75` (so it runs 1.33x slower than its nominal length), default duration 1.2 `expo.out`.
- Preloader: `autoAlpha 0`, `scale 1.1`, duration 0.6, `power2.inOut`; then hides, sets `body.is-loading` off and `experienceState = entered`.
- Reveal timeline (nominal 6s, `power4.out`):
  - Silhouette clone (`#00025b`, MeshBasic): `rotation.y pi/2 -> 0` over 3; `progress -0.8 -> 0.8` over 6 at 0.
  - Textured model: `progress -0.8 -> 0.8` at `<5%`; `rotation.y pi/2 -> 0` over 3 at 0.25; scale 0.7 -> 1 over 3 (`power4.inOut`) at 0.
  - Nevoa trail opacity 0 -> 0.3 over 3 at `<20%`; particle opacity 0 -> 1 over 3 at `<20%`.
- Text masks: each `.hero__title__h1` mask 100/150 -> 0/0 over 6 (`<25%`), each title delayed by index x 0.2. Hero subtitle mask to visible over 3 (`sine.out`). UI items (`.hero__scroll, .trg-sound, .insigh-pannel, .main-logo, .trg-note`) fade in with `sine.out` at `<30%`.
- Clicking "Enter Site" plays this. Without WebGL the preloader just hides on click (`motion/initExperience.ts` 15-31).

**Hero scroll** (`webgl/scenes/HeroIntroScene.ts` 233-276): trigger `.hero`, `start top 1%`, `end bottom 0%`, `scrub: true`. Group `y 0 -> 1.5` (linear), `rotation.x 0 -> 0.1pi`, `rotation.y 0 -> -0.1pi`, scale 1 -> 1.1 (`power3.out`). `.hero__content` `y -> 80vh` and opacity 0 over 0.85; scroll cue opacity 0 over 0.2. Class `is-hero` is toggled.

**Tunnel** (`webgl/scenes/TunnelScene.ts` 133-217): trigger `.scene-tunnel`, `start top 100%`, `endTrigger` = next sibling, `end bottom 200%`, `scrub: true`.
- Pill tweens: 19 pills, each `x -> offset`, `y -> offset (+/-4)`, `z -100 -> 8`, rotations random +/-pi/2pi; staggered `i * 1.5`; timeline `duration 6`, `linear`, repeat -1.
- Tunnel travel: group z 0 -> loopDistance x 0.333 over 6, `ease none`, repeat -1 (reset to 0 on repeat).
- Velocity coupling: `onUpdate` sets timeScale to `max(0.2, 1 + velocity x 0.01)` for pills and `max(0.2, 1 + velocity x 0.002)` for tunnel.
- Headline text swaps with `progress` (see A1 row 4).
- Exit: group `scale 1 -> 15` over 1, `linear`; title opacity 0 over 0.1.

**Importance to woman** (`webgl/scenes/WomanScene.ts` 58-144): trigger `.scene-woman`, `top 100%` to `bottom 0%`, `scrub`. On enter `tlRevealScene` plays: clone `rotation.y pi/2 -> 0` (3, `power4.out`); clone `progress -0.58 -> 0.7` over 8 (`power3.out`); textured model at `<5%` with same; textured rotation at 0.25 over 3. Scroll: group `y -1.5 -> 0.75`, `rotation.y -> -0.1pi`, scale 1 -> 1.1 (`power3.out`). Pointer parallax `expo.out` 3s, ±0.05 rad.

**Cans** (`webgl/scenes/CansScene.ts`): 64 cans, group scale 0.5, rotation (0.3, -0.5, 0). Shift timeline: `x -> -spacing x 16` over `shiftDist/2`, `ease none`, repeat -1. Scroll: trigger `.drop-cans__svg`, `top 100%` to `bottom 0%`, `scrub`: group `y -4.5 -> 4.5` (linear). Hover: `y 0 -> 2`, `z 0 -> -1` (0.25, `power3.out`), back (0.5, `power1.out`); rotation +2pi over 1 (`power2.out`). Raycast on mouse move.

**Lamp** (`webgl/scenes/LampScene.ts` 149-228): on enter `tlRevealScene` plays: clone `position.z -2 -> 0` (4, `power4.out`), clone `rotation.y -pi/2 -> 0` (3); clone progress `-0.58 -> 0.7` over 6 (`power3.out`); textured progress at `<1%`; textured `position.z` and rotation at 0 and 0.25; group `scale 1 -> 1.2` over 6 (`power4.out`) at `<15%`; group `rotation.x -> -0.02pi` over 6; vapour trail `scale.x 0 -> 1` over 3 at `<10%`. Scroll: trigger `.scene-lamp`, `top 100%` to `bottom 0%`, `scrub`: group `y -1.5 -> 0` (linear), rotation.y from -0.1pi.

**Phone** (`webgl/scenes/PhoneScene.ts` 113-307):
- Hands and phone: `scale 3.57 -> 0.47` over 1.5 (`power2.inOut`); `position.z 0 -> -3` over 1.5; `rotation.z + pi` over 1.5; then `position -> (0,-0.4,0)` and `rotation -> (0.43, 0.9, +pi)` over 3 (`expo.inOut`).
- Asset reveal (`tlRevealAssets`, 3 `power3.out`): each named child (`STOP*`, `*_*`, `BALLZ`) `position.y -5 -> 0` and `scale 0.001 -> full` (1.5), staggered `index x 0.12`; rotation `-pi -> 0`. Added at `<50%` of the phone timeline.
- Bend planes rotate `rotation.y -= dt` (1 rad/s).
- Scroll 1: trigger `.scene-phone` `start top 200%`, `end top 100%`, scrub: previous spacer opacity -> 0 (linear).
- Scroll 2: trigger = previous spacer, `start bottom 150%`, `endTrigger` = next section, `end bottom 200%`, `scrub`: drives the phone timeline; adds class `is-phone-active`.
- Scroll out: `position.y +2`, `rotation.x 0.75pi`, `scale 1.5`, noise-wipe `uProgress 0.14 -> 1` (linear), next section opacity 0 -> 1 at 0.65. Noise wipe: full-screen plane, colour `#0042AF`, noise amp 0.212, freq 0.66.

**Follow path** (`webgl/scenes/FollowPathScene.ts` 202-302):
- Trigger `.scene-follow`, `top 0%` to `bottom 100%`, `scrub`: horizontal track `.solution__travel` `xPercent -100`, `x 100vw` (linear); particle group `x 4.5 -> -4.5`; curve progress 0 -> 1 over 30 units (linear); curve position `x -> -0.9925 x totalLength`; group `rotation.y` to pi over 1.5 then to -2pi over 5.1; particle opacity 0 -> 1 over 5.1. Clone tube hidden at progress 0.1672.
- Second trigger `bottom 100%` to `bottom 0%`: particle opacity `1 - progress x 2` (clamped 0-1); group `y -> 3.82`.
- Tube: 2 CatmullRom curves (centripetal), 200 segments, radius 0.0025, 16 sides.

**Book** (`webgl/scenes/BookScene.ts` 88-134): trigger `.footer`, `start clamp(top bottom)`, `end +=footer height x 1.01` (x 1.05 under 570px), `scrub`. Book timeline (3, `linear` container): `rotation.x pi/2 -> 0.54`, `z 2pi -> 0.1` (`power1.in`); `position.x -0.2 -> 0.71`, `y 0 -> -0.9` (`power4.in`); scale 0.55 -> 0.79 (`power2.in`). Baked clips play to 80% of their length, paused, scrubbed. Under 570px: group y -0.315, scale 0.5.

**Note modal** (`motion/NoteModalController.ts` 176-238): opening sets `is-note-open`; fader autoAlpha 0 -> 1 over 0.6; words opacity 0 -> 1 over 1.2 with stagger 0.02 (`sine.out`, default duration 3); mask 100/150 -> 0/0 over 3; credits and close fade over 1.2 at `<50%`. Music ducked to volume 0.15 and rate 0.5. Closing: 0.6 fade; music volume back to 1 over 1 (`sine.out`), rate back to 1. Escape closes.

### A3. Global systems

- **Renderer / loop:** `Experience` ties the `Time` tick to `World.update` and `Camera.update` and `Renderer.update`. On software WebGL it skips frames when nothing is visible and caps particles at 350 (`Particles.ts` line 49).
- **World visibility:** each scene only updates when its `group.visible` is true (`World.ts` 57-63). Scenes show and hide through their ScrollTriggers.
- **Camera:** `PerspectiveCamera`, fov 35, z 6, near 0.1, far 100 (`Camera.ts`). OrbitControls exist but are disabled (`enabled = false`). Motion comes from moving object groups, never the camera.
- **Resources:** DRACO decoder at `/draco/`; GLTFs by name; env cube map from `px.jpeg` x6; `ready` event fires once all loaded, then scenes are created (`World.ts` 27-38).
- **Particles** (`webgl/Particles.ts`): instanced quads; per-instance `aPosition`, `aScale 0.015-0.055`, `aSpeed 0.3-1.1`, `aPhase`, sway. Fall cycle is 8 units; `uTime = elapsed x 0.0002`. Dot texture: 92px canvas, radial gradient yellow `rgba(252,219,0)` to 65%, opaque black ring at 68-80%, transparent at edge. Opacity is faded per scene.
- **Reveal shader** (`webgl/RevealMaterial.ts`): patches MeshStandard via `onBeforeCompile`. Fragment `discard`s when `dist - noise x amp > progress`, where `dist = |worldPos - centre| / revealRadius` and `revealRadius` is half the bounding-box diagonal. Noise is 2D value noise on (x, z). **Note:** `uEdgeTimeScale` is set to 0, so the edge noise is static; `uWarpAmp/uWarpFreq` are declared but unused.
- **Nevoa mist** (`HeroIntroScene.ts`): 14 x 10 plane, additive blend, white to `#87ceeb`, flow speed 1.5, `uTime = elapsed x 0.001`.
- **Preloader (HUD):** `.preloader` is fixed, bg `--soft` (`#fef1d0`). "Loading" with 4 dots, each `floatFade` 0.8s infinite, delays 0 / 0.1 / 0.2 / 0.25s. Logo outline loops (`rect-solid` draw 0.7 `power2.in` stagger 0.15, then 1.5 `power2.out`), timeScale 0.5.
- **Custom cursor** (`motion/CustomCursor.ts`): only above 1024px. Follower `gsap.to` x/y, duration 1.2, `expo.out`. Scale-X and rotation from mouse speed (threshold 20). Shows label "Play insight" over `[data-iscursor]` (adds `is-cursor`).
- **Smooth scroll** (`motion/SmoothScroll.ts`): only when `innerWidth > 1024`. `new Lenis({})` (no options set in code, so library defaults apply). Lenis `scroll` calls `ScrollTrigger.update`; `gsap.ticker` drives `lenis.raf(time x 1000)`; `lagSmoothing(0)`. Sets `scrollRestoration = manual` and `scrollTo(0,0)` on start. Sets `--vh` on resize.
- **Sound toggle** (`motion/AudioAndInsightsController.ts` 165-195): first body click starts the bg loop (`healing-sleep_loop-05.mp3`, currentTime 0). Toggle ON: `amplitude 0 -> 10` and `frequency 0.6 -> 1.2` over 0.6 (`power2.inOut`), all audio volume 1, wave animates via rAF (`time += 0.02` per frame). Toggle OFF: amplitude -> 0 over 1.4 (`power3.inOut`), volume 0, wave stops at completion. Wave is a 10-point `<polyline>` (stroke `#2451b5`).
- **Insights** (`AudioAndInsightsController.ts` 207-243): clicking a `[data-insight]` opens overlay `.insights` (`autoAlpha 0 -> 1` over 0.5). Quote chars fade 0 -> 1 (1, stagger 0.1, `power1.out`). Text tween over `audio duration x 1.2` (`power1.inOut`). Bg music volume 0.3 and rate 0.5 during the clip, back to 1 after. Auto-hides after the clip length: `autoAlpha 0` over 1 (`power1.out`). Counter "00 / 06" updates. Six indicator dots (1-6).
- **Tab focus:** window blur sets document title "Did you fall asleep?" and pauses the bg music; focus restores title and resumes if sound was on.
- **Lazy video:** `video[data-lazy-video]` plays only when on screen (IntersectionObserver, rootMargin 200px) (`initExperience.ts` 46-63).
- **Keyboard:** Enter or Space on any `role="button"` triggers click (`App.tsx` 13-23).
- **Note video player** (`bunny-player`): custom controls, hover UI hides after 2.5s, timeline via transforms. **Observed gap:** the `.bunny-player__video` element has no `src` attribute, and `data-player-src` is not read by any code I reviewed.

### A4. Design system

- **Root font-size is fluid:** `html { font-size: calc(100vw / 1920 * 10) }` (`sleepwell.css` 5568-5570). 1rem = 10px at 1920 wide, 8px at 1536, about 2px at 390. Mobile needs its own overrides (media blocks near lines 4587, 4715, 4999, 5030, 5087; not all read).
- **Fonts** (`@font-face`, lines 2081-2110): `Editorial` (`editorial-regular.woff2`, serif, display, fallback Georgia); `NM_Regular` (`nm-regularar.woff`, sans body/titles, fallback Arial); `NM_Medium` (`nm-medium.woff2`, labels, subtitles, buttons); `NM_Light` (`nm-light.woff2`, declared as `--light`).
- **Type scale** (rem / px at 1920; from CSS):
  - `.hero__title__h1`: 5.1rem (51px), line-height 130%, letter-spacing 3rem.
  - `.title_serif` and `.title_sans`: 8.72rem (87px), line-height 130%. `.title_serif__cycle` 6.9rem. `.encounter__title__sans__title` 6.79rem. Pill `.title_serif__tunnel` 2.3rem.
  - `.description`: 4rem (40px), line-height 130%, Editorial. `.intro-descr` 5rem (50px).
  - `.parag`: 2.4rem (24px), line-height 140%. Footer `.parag__footer` 2rem.
  - `.small-parag`: 2.2rem (22px), line-height 140%; `.minimum` 1.9rem.
  - `.subtitle__text`: 1.9rem (19px), NM_Medium-style caps. `note__role` and `note__credit` 1.6rem.
  - `.preloader__span`: 25px (fixed px, not rem).
- **Colours** (`:root`, lines 2114-2126):
  - `--soft #fef1d0` (cream, text on blue)
  - `--color #0042af` (blue, lines and icons)
  - `--color-medium #2451b5` (wave, scroll text)
  - `--dark-blue #010d6e` (section background, `.section-blue` at line 5614)
  - `--color-soft #4589f7` (index rings, section dots)
  - `--white #fff`, `--black #010101`
  - Other in JS: `#0042AF` noise wipe; `#00025b` silhouette; `#f8e8b8` lamp; `#ffd400` vapour fill; `#fef0d0` tunnel fog; `#001d82` rope dark; dot `rgb(252,219,0)` with black ring.
  - Note the mix of cream text on blue sections (`.section-blue .title_serif { color: var(--soft) }`, line 5619).
- **Grid and gaps:** `--gap: 13rem` on desktop (line 2119), `7rem` and `4rem` in media overrides; `--gap-section: 30rem` -> `15rem` -> `7rem`. `.introduction__descr` width 78rem; `.stats__text__parag` width 42rem; `.stats__hold` gaps 24rem. Section widths are `100svw`; body overflow hidden with `overflow-y: auto`.
- **Section index marker:** 117 x 117 SVG ring (circle r 58, opacity 0.1 base plus solid stroke), 2-digit label 01-07.
- **Vertical rhythm** (height, from CSS): hero 140svh (hold 100svh); `.spacer-fs` 150svh default; `.spacer-fs.scene-lamp` 300svh; `.ender` 300svh with sticky 100svh holder; footer 100svh; preloader 100svh.
- **Motion vocabulary:** GSAP `expo.out` (reveals), `power1-4` (text and objects), `sine.out` (mask/opacity), `elastic.out(0.6,0.4)` (decor). Durations mostly 0.2-6s.

### A5. Asset slots

Replacement is needed for every row: the reference's files are another creator's work and their rights are unknown. The "Replacement" column says what kind of stand-in Om needs.

**public/models** (`webgl/Resources.ts` 25-36 list)

| File | Used by | What it does (from code; not visually checked) | Replacement needs |
|---|---|---|---|
| `IntroScene2.glb` | HeroIntroScene (`IntroScene`) | main hero object revealed by the masked dissolve | one 3D hero object, or a still image with the same mask reveal |
| `HandsPhone.glb` | PhoneScene (`handsPhoneGroup`) | hands holding a phone, scaled and moved | hand/phone object, or a flat image in the same slot |
| `AssetsPhoneScene.glb` | PhoneScene (`assetsGroup`, named parts `STOP`, `Z_BEGE`, `Z_BLUE`, `BALLZ`, `BEND_PLANES`) | floating UI-like objects that assemble in sequence | a set of 4-6 separate objects with names |
| `Pills.glb`, `Pills2.glb`, `Pills3.glb` | TunnelScene (Pill1/2/3) | pill models flying past the tunnel | 3 small objects or sprites |
| `Rope.glb` | TunnelScene (`rope` cloned 27x along z) | tunnel segments; children named "Light" are cream | a repeating tunnel ring |
| `SceneLamp.glb` | LampScene | lamp object revealed with vapour trail | one lamp object |
| `CanCoffee2.glb` | CansScene (64 clones) | can repeated on a carousel | one can object |
| `SceneWoman.glb` | WomanScene | person/figure, revealed with a silhouette | one figure object |
| `BookRiggedwithTexture.glb` | BookScene (has animation clips) | book that opens on scroll | a book with an open animation (or flat pages) |
| `Butterfly.glb` | loaded in Resources, **no scene uses it** | none | none (drop it) |

**public/videos** (used by `SolutionAndFooter.tsx`, `NoteModalController`, `HudAndPreloader.tsx`)

| File | Used by | What it shows (by name) | Replacement |
|---|---|---|---|
| `sunset.webm` | tip 01 "Set a bedtime ritual" and `.ender` | sunset | muted loop, same aspect |
| `candle.webm` | tip 02 "Dim the lights" and `.ender` | candle | same |
| `bedroom.webm` | tip 03 "Design your space" and `.ender` | bedroom | same |
| `mug.webm` | tip 04 "Watch your inputs" and `.ender` | mug | same |
| `running.webm` | tip 05 "Move daily" and `.ender` | running | same |
| `book.webm` | tip 06 "Mindful buffer" and `.ender` | book | same |
| `video_note.webm` | note modal background loop (`.note__video__vector`) | personal note clip | a clip Om owns, or remove |
| `video_note.mp4` | note modal fallback; bunny player (no `src` set, see A3) | same | as above |

**public/audio** (all used by `AudioAndInsightsController` via `data-audio` keys)

| File | Key | Used at | Replacement |
|---|---|---|---|
| `healing-sleep_loop-05.mp3` | bg loop (`.audio-bg`) | plays on first click, ducked during insights | a soft loop Om owns, or none |
| `its_preparation.mp3` | `its_preparation` | "Don't Pill Up" pill (tunnel), indicator 1 | a voice or sound clip, quote: "Rest is not escape — it's preparation." |
| `your_body_wont_rest.mp3` | `wont_rest` | importance beats, indicator 2 | quote: "If your brain still works, your body won't rest." |
| `cant_dream_daylight.mp3` | `cant_dream` | woman spacer, indicator 3 | quote: "You can't dream in daylight." |
| `overheat.mp3` | `overheat` | onclock spiral, indicator 4 | quote: "We overclock our machines... Then wonder why they overheat." |
| `mind_logoff.mp3` | `mind_logoff` | balance title, indicator 5 | quote: "When your mind can't log off, neither can your body." |
| `sleep_maint.mp3` | `sleep_maint` | lamp spacer, indicator 6 | quote: "Sleep isn't rest. It's maintenance." |

**public/textures**

| File | Used by | Shows | Replacement |
|---|---|---|---|
| `tunnel_texture.webp` | stats centre and pattern, onclock centre, pendulum ball 1, cycle thumb 2 | a texture image | Om's own image or a flat pattern |
| `floor_texture.webp` | pendulum ball 3, cycle thumb 1 | a texture | same |
| `floor_lamp_texture.webp` | cycle thumb 3 | a texture | same |
| `texture4.webp` | cycle thumb 4 | a texture | same |
| `ender_cover.webp` | poster for the note video player | poster frame | a poster Om owns |
| `group31.avif` | footer logo | a logo mark | Om's wordmark (no reuse) |
| `logo.svg` | `.main-logo` header link to an external site | the reference's logo | Om's wordmark |
| `pattern.webp` | CSS background, `sleepwell.css` line 5761 | a repeating pattern | optional |
| `z.png` | BookScene particle atlas (`useTextures`) | a small sprite | a dot sprite |
| `px.jpeg` | env cube map (6 identical faces) | a sky or environment image | a neutral env map, or none |
| `cover.png` | `og:image` only (`index.html` 16) | social preview | Om's own cover |
| `favicon.png` | `shortcut icon` (`index.html` 20) | favicon | Om's favicon |

Also in `public/`: `fonts/` (4 woff/woff2 listed above), `draco/` (DRACO decoder: `draco_decoder.js`, `.wasm`, `draco_wasm_wrapper.js`; needed only if the GLBs are Draco-compressed).

### A6. Eight techniques that make it feel cinematic (ranked)

1. **Scroll-scrubbed 3D inside pinned spacers.** Each scene's timeline is driven by `progress` of a section-long DOM spacer (`LampScene.ts` 194-228; `TunnelScene.ts` 133-163; spacer heights `sleepwell.css` 2907-2917). The page stays still while the object changes. This is the core of the feel.
2. **Noise-threshold dissolve with a silhouette ahead.** A dark clone (`#00025b`) reveals before the textured model, both on one GSAP `progress` (`HeroIntroScene.ts` 121-185; shader `RevealMaterial.ts` 34-40). Objects appear as if carved from the page.
3. **Text that writes itself.** SplitText char fades plus an angled `--mask` gradient on paragraphs (`SectionAnimations.ts` 27-59). Slow (2-3s) and staggered 0.02s per char.
4. **Kinetic type scrubbed on scroll.** Words rotate, shift and fade with scroll (`typog`, `SectionAnimations.ts` 419-438).
5. **Velocity-coupled timeline speed.** Scroll speed changes the timeline's `timeScale` (`TunnelScene.ts` 155-158), so the scene responds to how you scroll.
6. **Line-drawing as ambient motion.** SVG strokes draw in and out forever (1.5s in, 3s out, stagger 0.175-0.3), paused off-screen (`SectionAnimations.ts` 137-170, 249-333).
7. **One master intro with overlaps.** Preloader fade (0.6s) overlaps a 6s reveal and staggered title masks (0.2s); UI fades in at `<30%` (`HeroIntroScene.ts` 299-344).
8. **Sound as state, eased.** Toggle eases wave amplitude and volume (0.6s in, 1.4s out) and ducks the bg loop under each insight (`AudioAndInsightsController.ts` 165-243).

Not ranked but worth knowing: Lenis smooth scroll only above 1024px (`SmoothScroll.ts` 26-34); all scenes skipped when not visible (`World.ts` 57-63).

---

## PART B. Om's content (never invent)

Sources: `portfolio-site/src/pages/AboutPage.tsx` and its imports; `portfolio-site/src/data/portfolio.ts` (all 1963 lines read).

### B1. Current About page (`AboutPage.tsx`)

Imports: `HelixOpening` (`components/opening/HelixOpening.tsx`), `SpiralClock` (`components/about/SpiralClock.tsx`), `FooterHelix` (`components/footer/FooterHelix.tsx`), `OrbitalType` (`components/hero/OrbitalType.tsx`), `CapsuleStack` (`components/principles/CapsuleStack.tsx`), `InkReveal` (`components/text/InkReveal.tsx`), `PillCarousel` (`components/work/PillCarousel.tsx`, which imports `DrumStack.tsx` (not read), `work.css`, `capsules.css` (not read)), and `react-router` `Link`. Data: `PORTFOLIO_DATA`.

Right-hand dot rail with 6 markers: 01 hero, 02 about, 03 work, 04 principles, 05 notes, 06 footer. Active section is set by IntersectionObserver (threshold 0.5; 0.12 for `#work`).

- **HelixOpening (first visit only, sessionStorage key `om.opening.seen`):** full-screen overlay with cream bg `#FEF1D0`; streams the 5 work titles in a helix (`CONSTELLATION LAB`, `COSTELLAR (ASTROFA)`, `RULECANVAS`, `SUPER HARNESS`, `MERIDIAN FOLIO`) on a rotating helix; skip on any key, pointer, wheel or touch; ends at 2.3s. Off when reduced-motion is set.
- **01 Hero:** label `AI Systems & Software Engineering`; h1 "Om M" / "Doddamani"; body (InkReveal) = `hero.summary`; cue "Scroll to dive in". Right side: `OrbitalType` orbits the 10 benefit titles.
- **02 About:** eyebrow `PROFILE · OM M DODDAMANI`; title "Building verifiable instruments across AI and software systems."; deck "Third-year Information Science & Engineering student at Vidyavardhaka College of Engineering (VVCE), Mysuru, and Founder at Cerenetics."; four sections (see B2). Beside the text: `SpiralClock`, a canvas clock labelled "MYSURU · IST" that moves with real IST time. An arc-shaped band clips in with scroll (AboutPage.tsx 81-147).
- **03 Work:** heading "Verified public systems & research."; summary "Eight public repositories and initiatives spanning orbital optimization, finite automata, deterministic rule graphs, local-first cryptography, programmatic math video, and applied AI at Cerenetics."; `PillCarousel` over 5 projects (constellation-lab, costellar, rulecanvas, super-harness, meridian-folio).
- **04 Principles:** heading "Ten habits behind every system I ship."; summary (see B2); `CapsuleStack` of 10 items.
- **05 Notes (section id "notes"):** bento grid: portrait card (`/om-portrait.png`, alt "Portrait of Om M Doddamani"); Education card (`identity.education`); Papers card, hard-coded: "A few papers are under review. One is accepted at Elsevier and not yet published."; Contact card: email, GitHub and LinkedIn as raw URLs.
- **06 Footer:** h2 "Om M Doddamani"; `footerBio`; `FooterHelix` (LinkedIn, GitHub, Email); link row GitHub, LinkedIn, Email, Cerenetics (`/projects/cerenetics`); line "© 2026 Om M Doddamani · Mysuru, India".

Not rendered on About: `about.metadata` (NAME, LOCATION, EDUCATION, ROLE, FOCUS, EMAIL) and `hero.eyebrow`.

### B2. Facts in `portfolio.ts` (verbatim where short)

- **identity:** fullName `Om M Doddamani`; wordmark `OM M DODDAMANI`; handle `ommd3076`; roleHeadline `AI Systems & Software Engineering`; education `Third-year ISE student at Vidyavardhaka College of Engineering (VVCE), Mysuru`; company `Founder at Cerenetics`; email `ommd3076@gmail.com`; GitHub `https://github.com/ommd3076`; LinkedIn `https://www.linkedin.com/in/om-m-doddamani/`; locationLabel `Mysuru, India (VVCE)`; ticker: `OM M DODDAMANI · MYSURU`, `FOUNDER · CERENETICS`, `VVCE · ISE YEAR 03`, `HYBRID AI · OPTIMIZATION · FORMAL SYSTEMS`, `INSTRUMENTS EXPAND CAPABILITY`; footerBio `Third-year ISE student at VVCE Mysuru and Founder at Cerenetics. Building verifiable AI systems, optimization tools, and deterministic software.`; copyrightLine `© 2026 Om M Doddamani · Mysuru, India`; footerResurfaceHeading `Good instruments outlast hype.`.
- **readme (3 sections):** "Why this portfolio exists" (verified software systems, formal models, research notes; no inflated metrics); "Why instruments matter" (Newton's fluxions, Leibniz's calculus and notation); "Who is behind it" ("I am Om M Doddamani, a third-year Information Science and Engineering student at Vidyavardhaka College of Engineering (VVCE) in Mysuru and Founder at Cerenetics.").
- **hero:** eyebrow `OM M DODDAMANI · CERENETICS · VVCE`; headline `Instruments built` / `to solve harder problems.`; summary "Third-year ISE student at VVCE Mysuru and Founder at Cerenetics. I build verifiable simulations, formal pattern engines, deterministic rule tools, and local-first software—learning through honest cycles of building, testing, and shipping."; CTAs `Explore systems`, `System index`; reel: ORBITAL Constellation Lab; AUTOMATA Costellar (AstroFA) "8,921 HYG stars ... (74/74 tests passing)"; LOGIC RuleCanvas; SECURITY Meridian Folio; RESEARCH PRISM & IEEE AIEI "Offline AI research and Deep RL for game systems (presented at IEEE AIEI)".
- **estimate (5 layers):** "Ten public systems and research efforts structured across five repeatable engineering layers." Layers: 01 Problem & constraints; 02 Formal & physical model; 03 Interactive instrument; 04 Verifier & security (74/74 passing); 05 Research & field notes (Offline AI paper PRISM; Game systems DRL IEEE AIEI; Applied AI & lessons Cerenetics + EVA).
- **benefits (10):** heading "Ten habits behind every system I ship."; items: 001 Independent Verifiers; 002 Honest Provenance; 003 Formal Foundations; 004 Explainable Logic; 005 Explicit Permission Gates; 006 Local-First Cryptography; 007 First-Principles Media; 008 Unvarnished Failure Notes; 009 Instruments Over Hype; 010 Clean Stack Discipline. Each has a full description in the data.
- **showcaseIntro:** heading "Verified public systems & research."; summary above.
- **showcaseProjects (8):**
  - 001 Constellation Lab, "LEO orbital scheduling & independent feasibility verifier", stack TypeScript, Express, React, Three.js, repo `quantum-space-satellite-conjucture-optimization`.
  - 002 Costellar (AstroFA), "8,921 HYG stars + ε-NFA to minimized DFA engine", "74 / 74 Tests Passing".
  - 003 RuleCanvas, "Visual SVG workbench for deterministic decision rules", "by ENNORM · Public Repo".
  - 004 Super Harness, "Declarative UI workbench with explicit permission gates", "21 Primitives · Local-First".
  - 005 Meridian Folio, "Editorial data explorer & client-side AES-256-GCM vault", repo `interactive-pdf`.
  - 006 arQ, "Local-first fleet dispatch & solver evidence prototype", "Quant-A-Maze 3.0 Prototype".
  - 007 Learning CRC Visually, "3m 58s Remotion + KaTeX mathematical video explainer", "v1.0.0 Released".
  - 008 Cerenetics, "Applied AI startup building practical software tools", "Active Venture".
- **pricingSection (two tracks):** heading "Two tracks, one engineering discipline."; Engineering rows (Primary Venture "Applied AI at Cerenetics"; Core Stack; Architecture; Verification; Open Source "Public code on github.com/ommd3076"); Research rows (Focus Areas "Hybrid AI, QML & optimization"; Offline AI "PRISM (Offline AI research)"; Game Systems "Deep RL presented at IEEE AIEI"; Formal Systems; Pedagogy).
- **faqSection (12 Q&A):** questions include "What does 'Instruments expand capability' mean in your work?"; "What are you building at Cerenetics?"; "Why does Constellation Lab separate its verifier from its solvers?"; "How does Costellar connect finite automata to astronomy?"; "What problem does RuleCanvas solve?"; "Why did you add explicit permission gates to Super Harness?"; "How does Meridian Folio protect local-first workspace data?"; "What is the honest scope of arQ?"; "Where are the formal citations for PRISM and your IEEE AIEI paper?"; "Why include EVA if that hackathon project did not work out?"; "How was Learning CRC Visually built without manual video editing?"; "How can founders, researchers, or peers get in touch?". Answers are in the data.
- **caseStudies (8):** roles: Constellation Lab "Author & Systems Architect"; Costellar "Author"; RuleCanvas "Author (by ENNORM)"; Super Harness "Author"; Meridian Folio "Author"; arQ "Author / Prototype Engineer"; Learning CRC Visually "Author & Animator"; Cerenetics "Founder". Status labels as in B2 showcase list.
- **about (4 sections):**
  - 001 "Education & Cerenetics" (three paragraphs; "I am a third-year Information Science and Engineering student at Vidyavardhaka College of Engineering (VVCE) in Mysuru, and Founder at Cerenetics—a startup focused on intelligent, practical software solutions for real-world problems.").
  - 002 "Instruments Expand Capability" (Newton and Leibniz; "I treat this as a builder's working perspective rather than a grand claim...").
  - 003 "Research Notes (PRISM & IEEE AIEI)": bullets "PRISM (Offline AI research)."; "Deep Reinforcement Learning for Game Systems: Presented at IEEE AIEI. Exact paper title, year, and proceedings link are marked pending verification in TODO_FIELDS.ieeeAieiPaper."
  - 004 "Early Lessons (EVA) & Community Systems": EVA hackathon "did not work as intended"; a Mysuru textile business blueprint (SOMU, "kept high-level"); "a 90-second 1920×1080 Remotion family film featuring custom Kannada (Nudi 08 k) typography".
- **roadmapPage (10):** heading "Systems shipped, active, and planned". Shipped: Constellation Lab & Verifier; Costellar (AstroFA); Learning CRC Visually v1.0.0; Meridian Folio Vault. In progress: Cerenetics Core Platform; RuleCanvas Test & Diff Flows; Super Harness Runtime. Planned: PRISM Citation & Artifact Link; IEEE AIEI Proceedings Record; High-Level Commerce Blueprint Notes.
- **TODO_FIELDS (pending, not public):** locationDisplay (Mysuru, India (VVCE)); socialXAndDomain (omitted, null); liveDemoUrls (all null); prismCitation (venue, dates, author order, URL all null); ieeeAieiPaper (title, year, proceedings URL all null); cereneticsAndEnnormLinks (URLs null, publicBlurbApproved false); vocalsPublicDisclosure (private, omitted); mediaAssets (portrait URL null in data, though `public/om-portrait.png` now exists); endorsements (null, so `showcaseNotes` falls back to three self-written field notes).
- **showcaseNotes (fallback, 3):** quotes written as project voice, attributed to "CONSTELLATION LAB", "OM M DODDAMANI", "COSTELLAR & PRISM". Not external testimonials. Not used on the About page. Do not publish as testimonials.
- **notFound:** "404 / Route not found in this instrument."

### B3. Checks against the known corrections

- **ISE, not CSE:** portfolio.ts and About use "ISE" everywhere. `grep` for "CSE" and "Computer Science" in `portfolio-site/src` finds nothing. **Confirmed.**
- **Name "Om M Doddamani" (no period):** correct in identity, hero, footer and About. Upper-case forms (`OM M DODDAMANI`) appear only as display labels. **Confirmed.**
- **"PRISM accepted for presentation":** not present anywhere in `portfolio-site/src`. The only paper-status line is the Papers card: "A few papers are under review. One is accepted at Elsevier and not yet published." **Not found, so nothing to remove.**
- **Still needs the owner:** the data says the IEEE AIEI deep-RL work was "presented at IEEE AIEI" (roadmap, about, FAQ), and PRISM has no status or venue anywhere. Confirm before showing. Other claims in the data that the owner has not confirmed in CLAUDE.md: Kannada "Nudi 08 k" family film; SOMU textile blueprint; the arQ / Quant-A-Maze entry; the Cerenetics repo names (`cerenetics-core`); "Kokoro-82M" and "Remotion 4.0" details; the EVA story.
- **Notes module:** the owner removed Notes (2026-12-09), but About still renders a section with id `notes` and rail label 05 (a bento grid). Decide whether that section stays.
- **Portrait:** `public/om-portrait.png` is used only on About (AboutPage.tsx 240-246), as CLAUDE.md requires. The sparkle crop is a separate job.

### B4. Files

`C:/ommd3076/Proejcts/OM/portfolio-site/public` (recursive, complete list):
- `fonts/inter-latin-wght-normal.woff2`
- `om-portrait.png`

`C:/ommd3076/Proejcts/OM/refs` (top level):
- Folder `animated-storytelling/` (the reference; git repo)
- Images: `Screenshot 2026-11-24 224847.png`, `c76e45e3bf8946763050adc370312260.jpg`, `Screenshot 2026-12-12 071358.png`, `Screenshot 2026-12-12 071509.png`, `Screenshot 2026-12-12 071827.png`, `Screenshot 2026-12-12 071834.png`, `Screenshot 2026-12-12 071837.png`, `Screenshot 2026-12-12 071848.png`, `Screenshot 2026-12-12 071858.png`, `Screenshot 2026-12-12 071908.png`, `Screenshot 2026-12-12 072402.png`, `Screenshot 2026-12-12 073632.png`
- Videos: `Screen Recording 2026-12-12 071547.mp4`, `Screen Recording 2026-12-12 072233.mp4`, `Screen Recording 2026-12-12 073548.mp4`, `Screen Recording 2026-12-13 005744.mp4`
- Other: `brand-img-06.avif`, `brand-img-07.avif`, `brand-img-08.avif`, `links.txt`

### Not checked

- The 3D models, videos and images were not rendered, so their content is inferred from names and code.
- Not read: `DrumStack.tsx`, `work.css`, `capsules.css`, the reference's Renderer, Environment, Sizes, Time, EventEmitter, and the reference's `index.css`.
- Only targeted ranges of `sleepwell.css` were read. Section heights for `.scene-phone` and `.solution` were not confirmed.
- Nothing was run. No build, no browser.
