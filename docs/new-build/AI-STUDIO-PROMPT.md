# AI Studio prompt: Om M Doddamani's About story

Open the "animated-storytelling" app in Google AI Studio, click Remix, then paste the whole block below as your first message. It is self-contained: AI Studio cannot see our project files, so every fact and rule it needs is in the block. Judgment calls that were made without you: the particles keep their motion but lose the dot sprite, and the About letter (beat 18) stays as a letter, not a Notes page.

```text
ROLE AND GOAL

You are rebuilding the scroll-driven "Sleep Well" experience in this remixed app into the About story for Om M Doddamani, a third-year Information Science and Engineering (ISE) student at Vidyavardhaka College of Engineering (VVCE), Mysuru, India, and Founder at Cerenetics. Keep the app's structure, motion, cards, layout system, fonts, sizes and timings exactly as they are. Change only the content (text, numbers, labels, captions, quotes), the listed 3D objects and the listed media. The result must read as Om's story in his calm, precise, builder voice, and must look and move like the original.

HARD RULES

1. Keep every original motion: GSAP timelines, ScrollTrigger scrubs and pins, SplitText char reveals, the angled paragraph mask, DrawSVG line loops, the noise dissolve shader, particle timing, the preloader, the insights overlay, the custom cursor, the sound toggle wave and the note modal. Do not re-time anything unless this block says so.
2. Keep every original card design and section layout. Do not replace any card with a plain placeholder card. Do not remove a section. If a card's content changes, its markup, classes and motion stay the same.
3. Keep font families, font sizes, line heights, root font-size rule (fluid rem), gaps, section heights (for example 150svh spacers, the 300svh lamp spacer, the 140svh hero) and the palette: cream #fef1d0, blue #0042af, dark blue #010d6e, #2451b5, #4589f7, white, black.
4. Replace only the content and objects named in the beat table. Every sleep, girl, insomnia, pill, coffee, can, phone-warning, woman, lamp, dream and "Sleep Well" text, label, number, chart and caption must become Om's content. Keep each new text about the same length as the original so the layouts do not break.
5. No lorem ipsum, no "Lorem", no placeholder text, no "TBD", no "coming soon", no empty boxes. Never invent names, employers, projects, numbers, dates, testimonials, metrics or links. If a beat needs a fact that is not in the FACTS section below, use the nearest real fact from FACTS or remove that element and keep the layout intact.
6. Banned words anywhere on the page (text, alt, titles, code comments visible to users): visionary, passionate, cutting-edge, seamless, elevate, unleash, crafted, journey, empower, robust.
7. Name written exactly: Om M Doddamani (no period after M). Uppercase display labels such as OM M DODDAMANI are allowed only in the big display type. The document title and any metadata use "Om M Doddamani".
8. Do not say that any paper was accepted or presented, except the exact papers line in FACTS. Do not write "PRISM accepted", "accepted for presentation", or "presented at IEEE AIEI" anywhere.
9. Remove every trace of the original author and vendor: the words Sleep Well, Sleepwell, Victor, VICTOR WORK, Victor Costa, vwlab.io, Webflow, Contra, "Webflow x Contra challenge", the original footer credits and agency links, the original author's note letter, and the original audio and video files in use. Remove any call to a generative AI library or API key use in the client code. No API keys in code.
10. Do not show the girl anywhere. Do not show the lamp anywhere. Do not show any sleep-related icon, moon, pillow, bed or sleep-cycle chart.
11. Motion rules: animate only transform, opacity, clip-path or canvas. Target 60 fps. Every animation has a still version under prefers-reduced-motion: every timeline jumps to its end state, WebGL scenes show their final pose, nothing auto-scrolls.
12. Do not add features, sections, menus, links, pages or buttons that are not in this block.

GLOBAL CHANGES

A. Top logo removed. Remove the top HUD logo and monogram completely, and remove the header logo link. There is no symbol, monogram or logo mark anywhere on the page. The preloader's outline logo loop keeps its draw timing but draws onto a thin horizontal rule of the same width as the original logo box. The footer logo mark is removed; the footer shows the name as text.
B. No dots. Remove the four animated loading dots in the preloader. Remove every dot and pixel-dot decoration that is not part of the original motion, and remove any dot pattern background. The particle system keeps its motion, count, timing, drift, sway and opacity fades, but its sprite changes from the yellow dot texture to a thin white vertical stroke about 1 px wide and 4 px tall. No dots anywhere.
C. Main character is Om, a man. The original girl is replaced by a stylised low-poly man built from three.js primitives (no GLB needed): a sphere head, short dark hair as a flattened sphere, a box torso wearing a plain cream t-shirt (#fef1d0), capsule arms and legs, dark blue trousers (#010d6e), simple shoes, natural medium-brown skin tone, a neutral expression, no glasses, no props. He uses the same poses, camera moves, scale, rotation and dissolve shader as the original figure, and the same silhouette clone in #00025b. If a new man GLB is available, you may use it instead. Never show the girl.
D. Lamp replaced by a laptop. The lamp object (SceneLamp) becomes a laptop on a small desk: a dark grey laptop, open about 110 degrees, its screen glowing. The lamp's job stays the same: it switches on, lights the scene, and the vapour trail becomes a soft glow from the screen. Keep the lamp scene's timeline, timings, scrub and camera exactly. The laptop screen shows the terminal line from the FACTS block (see beat 13), typed on in white on black.
E. Page title: "About — Om M Doddamani". Meta description: the hero summary from FACTS. Favicon: a plain black square with a white square, no letters.
F. Footer and credits: remove every original credit, agency name and link. Footer links are only the ones listed in section F of this block.
G. Audio: remove the original voice clips and the original background music files. Keep the sound toggle and its wave animation. Sound is OFF by default. When turned on, generate a soft drone with WebAudio: two sine oscillators at 110 Hz and 165 Hz, gain 0.04, a 4-second fade in, and a 4-second fade out when turned off. No recorded audio.
H. Video: replace every looping video with a canvas loop (see beat 15). No video files are loaded.
I. Tab title when the window loses focus: "Still calibrating…" (the original title was a question; replace it). When focus returns, restore "About — Om M Doddamani".

BEAT BY BEAT

Each beat lists: original, what it becomes for Om (exact new text and objects), and "keep" (the motion that must not change). Text in quotes is exact copy. Uppercase is a CSS text-transform, so keep the DOM text in sentence case where possible.

0. Preloader (original: "Loading" with four dots, "Enter Site", outline logo)
   Becomes: "Calibrating" text (no dots), button text "Enter". Thin rule draws where the logo was.
   Keep: preloader fade (0.6 s, power2.inOut, scale 1.1), outline draw loop timing (0.7 power2.in stagger 0.15, then 1.5 power2.out, timeScale 0.5), the Enter button behaviour, the no-WebGL fallback.

1. Hero (original h1 "SLEEP / WELL / CREATIVE", subtitle "THE GUIDE FOR A BETTER RESTING", cue "Scroll to Explore", woman on dunes)
   Becomes: h1 three lines: "Om M" / "Doddamani" / "Cerenetics". Subtitle: "Instruments built to solve harder problems." Cue: "Scroll to dive in". The dune environment stays. The woman node in the hero model is hidden and replaced by the low-poly man (rule C), in the same place and pose.
   Keep: the hero intro master timeline (6 s nominal reveal, power4.out, timeScale 0.75), the staggered title masks (index times 0.2), the silhouette-then-model dissolve, the hero scroll scrub (group y 0 to 1.5, rotations, scale 1 to 1.1), particles, mist plane.

2. Section 01 (original "SLEEP ISN'T A LUXURY", description "Without this nightly system reboot...", index ring)
   Becomes: title "Instruments expand capability". Description: "Like Newton's fluxions and Leibniz's notation, well-designed instruments turn ambiguous problems into tractable calculations." Index label "01".
   Keep: section index ring draw (2 s power3.inOut), ring rotation -360 to 0, number fade, SplitText title reveal, paragraph angled mask.

3. Stats section (original "Rebooting / The system.", body on brain, stats "00.00", "06.57", "08h00", "Minimum duration:", subtitle "PILLS - THE SHORTCUT TRAP")
   Becomes: title "Verifying / the system." Body: "Every system I build is checked independently of the code that produced it." Three rolling numbers, in this order: "8921" with label "HYG stars · Costellar"; "74/74" with label "Tests passing"; "3m58s" with label "Learning CRC Visually". Subtitle: "Instruments over hype".
   Keep: circle scale-in (expo.out, stagger 0.2), pattern image scale 2 to 1, digit roll (power3.out, stagger 0.075, delay i times 0.1, 110% steps), spiral stroke draw loops (1.5 in power3.in stagger 0.175, 3 out power3.out).

4. Tunnel turning point (original pills "Don't Pill Up", headline swap: below 0.3 "Don't Pill Up", below 0.4 "Respect your Body", else "Sleep Well"; rope tunnel; 19 pill models)
   Becomes: the same tunnel with 19 small cubes and boxes built from BoxGeometry in three sizes (black and white, no GLB, no dots). Headline swap at the same thresholds: below 0.3 "Instruments over hype", below 0.4 "Honest provenance", else "Independent verifiers". Pill button text (the insight button) is "Instruments over hype".
   Keep: 19 tween offsets and stagger (i times 1.5), timeline duration 6 linear repeat -1, velocity coupling (timeScale max(0.2, 1 + velocity times 0.01) for cubes and 0.002 for the tunnel), group z travel, exit scale 1 to 15.

5. Section 02 (original "The importance / of the right Beat.", "THE PULSE WITHIN", "HIGH RATE = LOW REST", heartbeat path)
   Becomes: title "Honest cycles / of building." Subtitles: "BUILD · TEST · SHIP" (left) and "LEARNING THROUGH HONEST CYCLES" (right).
   Keep: the heartbeat path draw (1.8 s once, then the repeating in/out loop with repeat -1 and delay 1).

6. Interlude with the figure (original insight "You can't dream in daylight.", the woman figure revealed by silhouette)
   Becomes: the figure slot shows Om's own portrait, public/om-portrait.png, on a plane with the RevealMaterial dissolve and the silhouette clone. Crop out the bottom-right sparkle by using texture UVs 0 to 0.86 horizontally and 0 to 0.86 vertically. The insight for this beat is insight 3 in section E.
   Keep: the reveal (clone rotation.y pi/2 to 0 over 3 power4.out; clone progress -0.58 to 0.7 over 8 power3.out; textured rotation at 0.25 over 3), the scroll scrub (group y -1.5 to 0.75, rotation.y to -0.1 pi, scale 1 to 1.1), pointer parallax (expo.out 3 s, plus or minus 0.05 rad). The portrait stays still, with a slow light sweep shimmer on appear and hover.

7. Section 03 (original "Be on the Clock.", ring words SLEEP / WORK / EAT / EXERCISE / STUDY / REST, "WE OVERCLOCK OUR MACHINES", "THEN WONDER THE OVERHEAT")
   Becomes: title "Mysuru, / on the clock." Ring words: exactly 21 words on the oval: the 8 project names (Constellation Lab, Costellar, RuleCanvas, Super Harness, Meridian Folio, arQ, Learning CRC Visually, Cerenetics), the 10 habit titles from FACTS (habits 001 to 010), and "VVCE", "MYSURU", "IST". Hover or focus on a word shows the live time in Asia/Kolkata as HH:MM instead of the word. Subtitles: "BUILT IN MYSURU" and "INDIA STANDARD TIME".
   Keep: the oval placement (radius = half width times 1.6), word scale and opacity (1.2 s power3.out, stagger amount 1, at 1.5), the spiral line loops, the hover/focus swap.

8. Section 04 (original "Encounter the Balance / and sleep better.", "THE SECRET IS RHYTHM", "AND NOT INTENSITY", three pendulum balls with images)
   Becomes: title "Two tracks, / one engineering discipline." Subtitles: "ENGINEERING" and "RESEARCH". The two columns hold these lines (exact): Engineering: "Founder at Cerenetics. Applied AI." Research: "Third-year ISE student at VVCE, Mysuru." The pendulum balls show procedural black-and-white pixel textures made on a canvas (8 px squares, seeded noise), or crops of Om's portrait. No dots.
   Keep: pendulum swing (plus or minus 35 degrees, 0.85 s, power1.out out and power1.in back, repeat -1), image fade on each swing, active only while on screen.

9. Cans carousel (original warning "DURING NIGHT: AVOID IT AT ANY COST", "Just drop the cans, no more heart-racing", 64 cans)
   Becomes: title "Selected systems" as a subtitle, and the large text "Verified public systems & research." Keep the ORIGINAL 64 can models, their shape, materials, lighting and spin. Only the can label changes: each can's label texture becomes a canvas texture in the original label style, showing one project name and its index (8 projects repeated to 64, index 001 to 008). Do not swap the cans for flat cards or boxes. Use only the 8 project names from FACTS.
   Keep: the carousel shift (x to -spacing x 16, over shiftDist/2, ease none, repeat -1), scroll group y -4.5 to 4.5, hover lift (y 0 to 2, z 0 to -1 over 0.25 power3.out, back over 0.5 power1.out), the 2pi spin over 1 power2.out, raycast on mouse move.

10. Kinetic type (original "The Blue Light / Will Be The New / Midnight Sun" with sun SVG)
    Becomes: "Instruments / Expand / Capability" with the same word motion (rotateX 90, rotateY 45, scale 0.75, stagger 0.1, opacity to 0). The sun SVG becomes a plain circle inside a square outline, same size and line weight.
    Keep: the scrubbed timeline (top top to bottom -25%), container scale 0.6 and yPercent 10.

11. Phone scene (original three descriptors: "Your phone scrolls. Your brain doesn't stop." / "Blue light is the new midnight sun." / "You can't rest if you're still refreshing.")
    Becomes: three descriptors (exact): "Founder at Cerenetics." / "A startup focused on intelligent, practical software solutions for real-world problems." / "Third-year ISE student at VVCE, Mysuru."
    Keep: HandsPhone and AssetsPhoneScene models and their timing (scale 3.57 to 0.47, the asset reveal stagger 0.12, the noise wipe, colour #0042AF, amplitude 0.212, frequency 0.66). The hands and phone stay. Hide only the sleep props in AssetsPhoneScene (the Z letters, STOP signs, balls, moons); every other prop and its motion stays. The phone screen shows nothing new.

12. Balance section (original "An enemy called / the blue Glow.", 2x2 text grid, "Turn down the Light!")
    Becomes: title "Founder / at Cerenetics." The 2x2 grid holds four label and value pairs (exact): "Primary Venture: Applied AI at Cerenetics" / "Core Stack: TypeScript, React 19, Tailwind v4" / "Architecture: Deterministic & local-first systems" / "Verification: Independent verifiers & test suites". The "Turn down the Light!" line becomes "Open to technical collaborations, co-building, and engineering conversations." (exact, from the Engineering track footnote).
    Keep: pointer rotateX 180 for rows 0 and 2, the loop at timeScale 0.5 (line A 1.5 power2.inOut stagger 0.15, line B 1.5 stagger 0.175), rings.

13. Lamp spacer (original insight "Sleep isn't rest. It's maintenance.", lamp object, vapour trail)
    Becomes: laptop on desk (rule D). The insight line is the papers line exactly: "A few papers are under review. One is accepted at Elsevier and not yet published." The laptop screen shows this terminal text, typed on, from the Costellar test command: "npm test" then "74 / 74 Passing — ε-closure, powerset construction, minimization, simulation".
    Keep: the 300svh spacer, the lamp's timeline (clone position z -2 to 0 over 4 power4.out, clone rotation y -pi/2 to 0 over 3, clone progress -0.58 to 0.7 over 6 power3.out, group scale 1 to 1.2 over 6 power4.out at less than 15%, the scroll scrub). The "vapour trail" scales from 0 to 1 over 3 at less than 10%, now as a soft glow from the screen.

14. Cycle section (original "The Layers of your / desirable sleep.", four blocks, "The Sleep Cycle", three rotating circles, four thumbnails)
    Becomes: title "Five layers / behind each system." Five blocks (not four) in the same card style, each with the layer title and one line made from the layer rows (exact): "01 PROBLEM & CONSTRAINTS": "LEO windows & energy · CRC-16 polynomials · Rule precedence". "02 FORMAL & PHYSICAL MODEL": "Kepler + SRA-RHR · NFA to DFA minimize · AND/OR graph schema". "03 INTERACTIVE INSTRUMENT": "Three.js 8,921 stars · SVG node workbench · KaTeX + Kokoro TTS". "04 VERIFIER & SECURITY": "Independent verifier · Automata test suite (74 / 74 passing) · Client AES-256-GCM". "05 RESEARCH & FIELD NOTES": "Offline AI paper · Game systems DRL · Applied AI & lessons". Centre label: "The build cycle". The four thumbnails become procedural black-and-white pixel textures (no dots); the cycle rotation keeps its CSS motion.
    Keep: the three rotating circles and the is-cycles-active class toggle.
    Note: the fifth block has no separate media slot; give it the same card as the others.

15. Solution section (original "IT'S TIME TO LEARN :" / "How to redesign / for a better sleep.", six tips with six videos, horizontal travel)
    Becomes: label "TEN HABITS :" and title "Ten habits behind every system I ship." Ten tips in the horizontal track, one per habit from FACTS (001 to 010). Each tip: the number, the habit title, and the habit description from FACTS as its short body. If a description is longer than the original tip body (about 25 words), use its first clause, up to the first dash, semicolon or full stop, and do not change the words. Each tip's video slot becomes a looping 2D canvas (see Media).
    Keep: the track translation (xPercent -100, x 100vw, linear, scrub), the decor circles (scale 0.6 to 1, 3 s, stagger 0.2, elastic.out(0.6, 0.4)), the follow-path particles and tube (CatmullRom, 200 segments, radius 0.0025, 16 sides).

16. Ender (original "NOW IT'S TIME TO APPLY", two paragraphs, six looping videos drifting)
    Becomes: title "Now, let's build." Paragraph 1 (exact): "I am a third-year Information Science and Engineering student at Vidyavardhaka College of Engineering (VVCE) in Mysuru, and Founder at Cerenetics—a startup focused on intelligent, practical software solutions for real-world problems." Paragraph 2 (exact): "Write to ommd3076@gmail.com, or find the code on GitHub and LinkedIn below." The six drifting media are six of the habit canvases.
    Keep: the sticky 300svh ender, media y 50svh to -50svh, horizontal sway wrap of plus or minus 15vw, descriptor fades at 1.5 and 0.5.

17. Footer and book (original "© ALL RIGHTS RESERVED", creator's footer copy, rigged book opens on scroll)
    Becomes: heading "Om M Doddamani". Body (exact): "Third-year ISE student at VVCE Mysuru and Founder at Cerenetics. Building verifiable AI systems, optimization tools, and deterministic software." Line: "Good instruments outlast hype." Links: GitHub, LinkedIn, Email (see section F). Bottom line (exact): "© 2026 Om M Doddamani · Mysuru, India". The book is kept as the research notebook; its pages use flat black-and-white text panels if the book has no page texture.
    Keep: the book scrub (rotation.x pi/2 to 0.54, z 2pi to 0.1, position x -0.2 to 0.71, y 0 to -0.9, scale 0.55 to 0.79), the footer decor path loops and CTA outline loop, the under-570px rule.

18. Note modal (original "THE NOTE", the author's letter, a video)
    Becomes: button text "A note from Om". The letter has two parts, both exact from FACTS: "I am Om M Doddamani, a third-year Information Science and Engineering student at Vidyavardhaka College of Engineering (VVCE) in Mysuru and Founder at Cerenetics." and "I work at the intersection of artificial intelligence, optimization, and practical software engineering—learning through direct cycles of building, testing assumptions, and shipping." The video player shows Om's portrait as a still frame with the same mask and word fade. Its credit line is the footer links. This is a letter on the About page only. It is not a Notes page, has no route, no list and no link to notes.
    Keep: the modal fader (0.6 s), word fade (1.2 s, stagger 0.02, sine.out), mask 100 and 150 to 0, close and Escape behaviour, the ducking of the background audio (now the drone) to volume 0.15.

E. INSIGHTS OVERLAY

Keep the overlay, counter "00 / 06" updating to "06 / 06", the character fade (1 s, stagger 0.1, power1.out), and the six indicator dots. Note: the indicator dots are the only dots allowed; they are UI controls, not decoration. Each insight shows for max(3.5 s, words times 0.32 s) and then hides (autoAlpha 0 over 1, power1.out). The six lines, in order (exact):
1. Tunnel (beat 4): "Like Newton's fluxions and Leibniz's notation, well-designed instruments turn ambiguous problems into tractable calculations."
2. Section 02 (beat 5): "Optimizers can subtly exploit model shortcuts if they grade themselves." (FAQ Q.003, real text.)
3. Figure (beat 6): "I build verifiable simulations, formal pattern engines, deterministic rule tools, and local-first software."
4. Clock (beat 7): "TypeScript strict mode, React 19, Tailwind CSS v4 tokens, and focused verification suites keep projects fast to inspect, adapt, and maintain across unfamiliar domains."
5. Balance (beat 12): "Documenting mismatched scope assumptions openly keeps later architecture grounded."
6. Lamp (beat 13): "A few papers are under review. One is accepted at Elsevier and not yet published."

Use only these six lines. Do not add quotes from anyone else.

F. FOOTER AND LINKS (exact)

- GitHub: https://github.com/ommd3076
- LinkedIn: https://www.linkedin.com/in/om-m-doddamani/
- Email: mailto:ommd3076@gmail.com (label "Email")
No other links. Open external links in a new tab with rel="noopener".

G. MEDIA

- Image slots (stats centre, clock centre, pendulum balls, cycle thumbs): crops of the portrait public/om-portrait.png (sparkle cropped as in beat 6) or procedural black-and-white pixel textures made on a canvas, 8 px squares, seeded noise. No stock images, no AI images, no dots.
- Habit canvases (replace the tip videos and the ender videos): one reusable component, a 2D canvas at 60 fps, paused when off-screen. It draws a slow line-drawing loop in cream on blue, seeded by the habit index: 001 an orbit with a verifier ring, 002 a provenance tag grid, 003 a finite-state graph, 004 a branching decision graph, 005 a gate line that opens and closes, 006 a lock glyph built from squares, 007 a polynomial division bar, 008 a broken then mended line, 009 a set of tilted instruments, 010 a stacked grid of bars. Same aspect as the original video slot.
- Delete the original video, audio and GLB files that are no longer loaded. Keep the Draco decoder and the environment cube map only if still used.

FACTS (the only facts you may use; exact wording where quoted)

- Name: Om M Doddamani (no period after M).
- Education: Third-year ISE (Information Science and Engineering) student at Vidyavardhaka College of Engineering (VVCE), Mysuru.
- Company: Founder at Cerenetics, an applied AI startup focused on intelligent, practical software solutions for real-world problems.
- Email: ommd3076@gmail.com. GitHub: github.com/ommd3076. LinkedIn: linkedin.com/in/om-m-doddamani.
- Papers (exact): "A few papers are under review. One is accepted at Elsevier and not yet published."
- Hero summary (exact): "Third-year ISE student at VVCE Mysuru and Founder at Cerenetics. I build verifiable simulations, formal pattern engines, deterministic rule tools, and local-first software—learning through honest cycles of building, testing, and shipping."
- Ten habits (titles, exact): 001 Independent Verifiers; 002 Honest Provenance; 003 Formal Foundations; 004 Explainable Logic; 005 Explicit Permission Gates; 006 Local-First Cryptography; 007 First-Principles Media; 008 Unvarnished Failure Notes; 009 Instruments Over Hype; 010 Clean Stack Discipline.
- Habit descriptions (exact, use the clause rule in beat 15): 001 "Decouple schedule generation from backend/src/validation/verifier.ts so every slew transition, eclipse interval, and resource trace is checked independently of the solver." 002 "Tag model parameters with explicit provenance (VERIFIED_SOURCE, MODEL_ESTIMATE, SYNTHETIC_ASSUMPTION, UNVERIFIED) and state plainly wherever quantum advantage is not established." 003 "Turn classic Theory of Computation algorithms—ε-closure, powerset determinization, and partition minimization—into live engines querying 8,921 stars from the HYG database." 004 "Replace brittle nested conditionals with typed schemas, interactive SVG flow graphs, reachability validation, boundary-case test runners, and versioned scenario replay." 005 "Super Harness separates clarification questions from high-impact execution using declarative schemas, conditional follow-ups, and an explicit permission-gate confirmation before actions apply." 006 "Meridian Folio encrypts workspace snapshots client-side with Web Crypto AES-256-GCM and role-based permissions before syncing opaque envelopes to Cloudflare Workers KV." 007 "Learning CRC Visually renders CRC-16-CCITT polynomial division frame-by-frame in Remotion 4.0 with KaTeX math typesetting and local Kokoro-82M narration across 3m 58s." 008 "Documenting mismatched scope assumptions openly keeps later architecture grounded." 009 "Like Newton's fluxions and Leibniz's notation, well-designed instruments turn ambiguous problems into tractable calculations—one reliable tool makes room for the next." 010 "TypeScript strict mode, React 19, Tailwind CSS v4 tokens, and focused verification suites keep projects fast to inspect, adapt, and maintain across unfamiliar domains."
- Projects (names): Constellation Lab (LEO orbital scheduling and independent feasibility verifier); Costellar (AstroFA) (8,921 HYG stars, 74 / 74 tests passing); RuleCanvas (visual workbench for deterministic decision rules, by ENNORM); Super Harness (declarative UI workbench with explicit permission gates); Meridian Folio (editorial data explorer and client-side AES-256-GCM vault); arQ (local-first fleet dispatch prototype); Learning CRC Visually (3m 58s Remotion and KaTeX math video); Cerenetics (applied AI startup).
- Section headings (exact): "Verified public systems & research."; "Two tracks, one engineering discipline."; "Instruments expand capability" (section 002 title).
- Five layers (exact titles): 01 PROBLEM & CONSTRAINTS; 02 FORMAL & PHYSICAL MODEL; 03 INTERACTIVE INSTRUMENT; 04 VERIFIER & SECURITY; 05 RESEARCH & FIELD NOTES.
- Footer line (exact): "© 2026 Om M Doddamani · Mysuru, India".
- Pricing rows (exact): Primary Venture "Applied AI at Cerenetics"; Core Stack "TypeScript, React 19, Tailwind v4"; Architecture "Deterministic & local-first systems"; Verification "Independent verifiers & test suites".
- Engineering footnote (exact): "Open to technical collaborations, co-building, and engineering conversations."

Do NOT use any other facts. Do NOT use: "PRISM accepted", "presented at IEEE AIEI", any claim of quantum advantage, any metric not listed here, the testimonials, the endorsements, the fallback showcase notes, any student club, any award, the name EVA, any employer other than Cerenetics.

MOBILE (390 px wide)

- No sideways scroll anywhere: body and sections use overflow-x clip. Check that no 3D object or canvas is wider than the viewport.
- The hero stacks: name lines, subtitle, cue, all above the figure. Text never sits under a 3D object; if they overlap, move the object down or hide it behind a gradient with no dots.
- Cards and tips stack in one column. The ten-habit track still scrolls horizontally, but only inside its own section, never the page.
- Smooth scroll (Lenis) stays desktop-only above 1024 px, as in the original. Cursor stays desktop-only above 1024 px.
- Reduced motion: every timeline jumps to its end state, WebGL scenes show their final pose, the particles hide, the insights show as still text.

ACCEPTANCE CHECKLIST (self-check before you finish; list each item as pass or fail)

1. Loads without console errors at 1536 by 864, 1536 by 690, and 390 wide.
2. No top logo, monogram or logo mark anywhere. No dots anywhere except the insight indicators.
3. No girl visible in any scene. The main figure is Om (low-poly man or portrait). No lamp; the laptop replaces it.
4. Every card, section, spacer, scroll length and animation from the original is still present, with the same timing.
5. Every sleep, girl, lamp, dream, pill, coffee, phone-warning and "Sleep Well" text is gone. grep the output for: sleep, Sleep, Victor, vwlab, Webflow, Contra, Sleep Well, pill, dream, blue light, midnight, coffee, can, lamp, girl, woman, insomnia. Each match must be a code identifier, not visible text.
6. Name appears as "Om M Doddamani" (no period) in the title, the footer and the letter.
7. Papers line appears exactly, and "accepted" appears only in that line. "presented" appears nowhere.
8. Banned words appear nowhere.
9. Links are only the ones in section F.
10. Sound is off by default; the drone starts only from the toggle; no recorded audio or video is loaded.
11. Reduced motion shows still end states; no auto-scroll.
12. 60 fps: animations use transform, opacity, clip-path or canvas only.
13. Report back: a short list of what changed, any beat where you had to drop or shorten content for lack of facts, and any element you kept but could not verify visually.
```
