# About story, version 2: direction (2026-12-16)

The owner's verdict on v1 (S1 to S8): most animations removed, the original cards turned into placeholders, too little changed, a logo on top, dots, a girl, a lamp. He gave full control and creative freedom: "smooth, polished, ultra refined, not AI slop".

## What changed in approach

- **R0 (done, ef30270):** `src/about-story` was reset to the clean copy of the original (8c04f76). All original models, videos, audio and textures are back. Every original animation, card, scroll length and timing is back.
- **The rule for every round:** only change content, the named objects and the named media. Never delete an animation, a card, a section, a spacer or a timeline. Never swap a designed card for a plain box. Each text keeps about the original length so layouts hold.
- **Kept from v1:** the Vite multi-page entry (`about/index.html`, `/about` redirect, `vite.config.ts`), Om's title and meta, and the lessons (mobile overflow, `overflow-x: clip`, reduced motion).

## The idea

The original is one night told in scenes: a figure on dunes under a blue sky, then a long scroll through what keeps her awake.

Om's version keeps the night, the dunes and the blue. A young man stands on the dunes looking up at the sky, and the scroll becomes how he works: look up, measure, build the instrument, verify it, ship it. The sky stands for his real work (a star atlas of 8,921 stars, orbital scheduling), so the night is the subject, not a mood.

The motif is the **instrument**: his own line, "well-designed instruments turn ambiguous problems into tractable calculations".

- **Pixels, not dots.** Every dot in the original (stars, the dress pattern, the loading dots, the note-button dots, the stippled videos) becomes a small square pixel or is removed. This matches Om's pixel identity on the rest of the site.
- **No logo anywhere.** The name is the mark.

## Global changes

1. **Top logo:** the HUD logo (the moon in an oval) and the preloader's outline logo are removed. The preloader shows the wordmark "OM M DODDAMANI" in the hero's display type, revealed with the same mask timing the logo used. The loading dots become a three-digit counter, 000 to 100.
2. **"THE NOTE" button:** keep the button and its motion. The four-dot icon becomes a thin plus, two 1px lines, 10px long.
3. **Stars and particles:** the same count, drift and twinkle, but each sprite is a crisp square of 2 to 3 px in cream `#fef1d0` instead of a yellow round dot. No round sprites anywhere.
4. **Emoji:** none (the original tips and warning have emoji).
5. **Credits:** remove VICTOR WORK, SLEEPWELLCREATIVE, Webflow x Contra, "EXPERIENCE CRAFTED WITH ANIMATIONS FROM", and the Instagram and X links.
6. **Audio:** remove the six voice clips (they speak sleep lines). Keep the music and the sound toggle as they are, unless the music is itself a voice. The insights still appear on their original timing, as text only.
7. **Tab blur title:** "Still calibrating…".
8. **Banned words:** visionary, passionate, cutting-edge, seamless, elevate, unleash, crafted, journey, empower, robust.
9. **Facts:** the name is "Om M Doddamani". Never "PRISM accepted" and never "presented at IEEE".

## Copy deck (original → Om)

Uppercase in the original is CSS; keep the original casing of each node.

| Original | Om |
|---|---|
| THE NOTE | THE NOTE |
| From a Creative to another Creative | From one builder to another |
| DESIGN, DEVELOPMENT, 3D ASSETS: / VICTOR WORK | WRITTEN BY: / OM M DODDAMANI |
| Note letter text | "I am Om M Doddamani, a third-year Information Science and Engineering student at Vidyavardhaka College of Engineering (VVCE) in Mysuru and Founder at Cerenetics. I work at the intersection of artificial intelligence, optimization, and practical software engineering, learning through direct cycles of building, testing assumptions, and shipping. A few papers are under review. One is accepted at Elsevier and not yet published." |
| SLEEP / WELL / CREATIVE | OM / M / DODDAMANI |
| THE GUIDE FOR A BETTER RESTING | FOUNDER AT CERENETICS, ISE AT VVCE MYSURU |
| SLEEP ISN'T A LUXURY | INSTRUMENTS EXPAND CAPABILITY |
| Rebooting / The system. | Verifying / the system. |
| Minimum duration: + rolling 00.00, 06.57, 08h00 | Tests passing: + rolling 00/00, 37/74, 74/74 |
| PILLS - THE SHORTCUT TRAP | HYPE - THE SHORTCUT TRAP |
| Sleeping pills promise peace… | "Optimizers can subtly exploit model shortcuts if they grade themselves. So every result is checked apart from the code that produced it." |
| Tunnel swap: Don't Pill Up / Respect your Body / Sleep Well | Skip the hype / Check the work / Ship it |
| The importance / of the right Beat. | The importance / of the right Cycle. |
| THE PULSE WITHIN / HIGH RATE = LOW REST | BUILD, TEST, SHIP / SMALL LOOPS, HONEST RESULTS |
| Be on the Clock. | Mysuru, on the Clock. |
| Ring words SLEEP WORK EAT EXERCISE STUDY REST | BUILD TEST SHIP READ WRITE REST |
| WE OVERCLOCK OUR MACHINES / THEN WONDER THE OVERHEAT | INDIA STANDARD TIME / UTC +05:30 |
| Encounter the Balance / and sleep better | Two tracks, / one discipline |
| THE SECRET IS RHYTHM / AND NOT INTENSITY | ENGINEERING / AND RESEARCH |
| ⚠️ DURING NIGHT: AVOID IT AT ANY COST | EIGHT SYSTEMS ON ONE SHELF |
| Just drop the cans, / no more heart-racing | Pick one up, / turn it around |
| An enemy called / the blue Glow. | A friend called / the blue Screen. |
| THE BIOLOGICAL CONFUSION + text | PRIMARY VENTURE: "Applied AI at Cerenetics, a startup focused on intelligent, practical software for real-world problems." |
| YOUR BODY LISTENS TO LIGHT + text | CORE STACK: "TypeScript strict mode, React 19 and Tailwind v4, kept honest by focused verification suites." |
| LIGHT, SCREENS, DURING THE NIGHT + text | ARCHITECTURE: "Deterministic and local-first. Workspaces are encrypted on the client with AES-256-GCM before anything syncs." |
| ALIGNMENT WITH NATURE'S TIMING + text | VERIFICATION: "Independent verifiers and test suites. The automata engine in Costellar passes 74 of 74." |
| Lamp insight "Sleep isn't rest. It's maintenance." | "Look up first. Then build the instrument." |
| The Layers of your / desirable sleep. | The Layers / of every system. |
| THE GATEWAY (PRE-LIGHT SLEEP) + text | 01 PROBLEM AND CONSTRAINTS: "LEO windows and energy budgets, CRC-16 polynomials, rule precedence." |
| THE STABILIZER (LIGHT-SLEEP) + text | 02 FORMAL MODEL: "Kepler with SRA-RHR, NFA to DFA minimization, an AND/OR graph schema." |
| THE SLOW-WAVE (DEEP SLEEP) + text | 03 THE INSTRUMENT: "8,921 stars in Three.js, an SVG node workbench, KaTeX with local narration." |
| THE DREAM SPACE (REM) + text | 04 VERIFIER AND SECURITY: "An independent verifier, 74 of 74 automata tests, client-side AES-256-GCM." |
| The Sleep / Cycle | The Build / Cycle |
| IT'S TIME TO LEARN : / How to redesign / for a better sleep. | HOW I WORK : / Six habits / behind each system. |
| Now, we rebuild. Sleep hygiene isn't a trend. It's UX for your biology. | Good instruments outlast hype. These six keep mine honest. |
| 01 FIRST TIP 🌗 Set a bedtime ritual. | 01 - FIRST HABIT: Independent verifiers. "Check every result apart from the code that made it." |
| 02 🕯 Dim the lights. | 02: Honest provenance. "Tag each parameter: verified, estimated, synthetic or unverified." |
| 03 🛏 Design your space. | 03: Formal foundations. "Turn textbook theory into engines you can query live." |
| 04 ☕ Watch your inputs | 04: Explicit permission gates. "Ask first. High-impact actions wait for a yes." |
| 05 🏃 Move daily. | 05: Local-first cryptography. "Encrypt on the device before anything leaves it." |
| 06 🌿 Mindful buffer. | 06: Failure notes, in the open. "Write down what broke and why. It keeps the next design grounded." |
| NOW IT'S TIME TO APPLY | NOW IT'S TIME TO BUILD |
| LINKEDIN / INSTAGRAM / X/TWITTER | LINKEDIN / GITHUB / EMAIL |
| WEBFLOW X CONTRA line | BUILT IN MYSURU, INDIA |
| EXPERIENCE CRAFTED WITH ANIMATIONS FROM: | (removed, with its links) |
| DESIGNED AND DEV: | BUILT BY: OM M DODDAMANI |
| © ALL RIGHTS RESERVED 2026 | © ALL RIGHTS RESERVED 2026 |

**Links:**
- LinkedIn: https://www.linkedin.com/in/om-m-doddamani/
- GitHub: https://github.com/ommd3076
- Email: mailto:ommd3076@gmail.com

**Insights (six, text only, original timing):**
1. Skip the hype. Check the work.
2. A model that grades itself finds the shortcut.
3. Look up first. Then build the instrument.
4. Small loops, honest results.
5. Write down what broke, and why.
6. Good instruments outlast hype.

## Objects (3D)

All new objects use the scene's existing materials, lights, RevealMaterial dissolve, silhouette clone and timelines.

- **The man** replaces the woman in `IntroScene2` (hide Dress, Hair and Legs; mount at AxisWoman) and in `SceneWoman` (hide Dress, Hair and Legs; keep Plane and Cylinder).
  - Seen mostly from behind, matching the woman's height and placement.
  - Built in three.js as a low-poly figure in the same flat, smooth, shaded style as the woman:
    - a lathe torso with shoulders wider than the hips;
    - a long jacket in dark blue `#010d6e`, falling to mid-thigh like the dress did;
    - capsule arms hanging slightly away from the body;
    - legs in near-black `#0b0b1a`, with shoes;
    - a head sphere with short black hair as a slightly flattened cap;
    - a faint cream square-pixel weave texture on the jacket (4 px squares, 12% opacity), no dots.
  - One mesh group. It takes the same reveal and silhouette passes the woman got.
- **The telescope** replaces the lamp in `SceneLamp`: hide Base, Lampshade, TopDecor and every BallDecor; keep the table, floor and wall.
  - A refractor on a wooden tripod stands on the table, pointing up toward the window side:
    - a cream tube `#fef1d0` with a dark blue dew cap;
    - a brass focuser `#c9a45c`;
    - a small finder scope.
  - The lamp's light becomes a soft cool light from above (moonlight). It keeps the lamp's timeline, timings, scrub and camera.
- **Keycaps** replace the pills in the tunnel (Pills, Pills2, Pills3). They are RoundedBoxGeometry keycaps in three sizes (1u, 1.5u, 2u), cream and dark blue, each with one legend in Instrument-like serif: O, M, ⌘, ⏎, Esc, ∑, ε, λ. They keep the same 19 instances, offsets, stagger, velocity coupling and exit scale.
- **Cans** stay as the original can model with every motion. Only the label texture changes: a canvas texture in the original label layout carrying one project name (Constellation Lab, Costellar, RuleCanvas, Super Harness, Meridian Folio, arQ, Learning CRC Visually, Cerenetics) and its index 001 to 008, in cream on blue. Hover keeps the lift and spin.
- **Phone scene:** hide only Z_BEGE, Z_BLUE, STOP and STOP_BLACK. Keep BALLZ and BEND_PLANES and every motion.
- **Book:** keep it. Its page texture shows "Field notes" with the papers line and the five layer titles, in the original page style.

## Media (2D)

- **Six video cards** (solution tips plus the ender drift) keep their frames, masks and motion.
  - The stippled illustration videos are replaced by six still-to-slow loops rendered live on canvas in the site's own language: flat blue `#0042af` / `#010d6e` fields, cream `#fef1d0` shapes, film grain, square pixels, no dots. One per habit:
    1. Two orbits, a satellite crossing, and a verifier ring that ticks green.
    2. A grid of parameter tags flipping between VERIFIED, ESTIMATED, SYNTHETIC and UNVERIFIED.
    3. A state graph collapsing from NFA to DFA.
    4. A gate that holds, then opens on "yes".
    5. A lock built from squares closing over a block of data.
    6. A line that breaks, then is mended with a visible seam.
  - Every loop is 6 to 8 s, eased with sine in/out, 30 fps maximum, paused when off screen.
- **Pendulum ball images and cycle thumbnails:** crops of `om-portrait.png` (sparkle cropped) and the same canvas pixel fields.
- **Note video:** Om's portrait still, with a slow light sweep.

## Whole portfolio

The owner asked for "the whole portfolio like that". This round finishes About to the bar first.
- **Home** (the AMOGHA replica the owner approved) gets the same polish pass afterwards: motion timing, type rhythm, and one shared page transition into About.
- **/work** keeps its look and content by the standing rule.
- This is recorded in `QUESTIONS.md`.

## Rounds

- **R1:** all copy, the no-logo change, no dots in the HUD and preloader, stars as squares, emoji removed, credits, links, audio voice removed, insights.
- **R2:** the man, the telescope, the keycaps, the can labels, the phone props, the book pages.
- **R3:** the six media loops, the images, the note portrait.
- **R4:** live fixes at 1536x864, 1536x690 and 390, reduced motion, and a sideways-scroll check.

Each round must also pass typecheck, keep 60 fps, and produce a live screenshot.
