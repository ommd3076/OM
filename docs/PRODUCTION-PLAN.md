# Production plan: go / no-go

2026-12-25. Status: approved by Om and built. This beats every older brief, plan and direction note.

**Goal:** a recruiter at an early-stage AI company understands Om in 30 seconds and emails him.
**The sentence they should repeat:** "He's an AI product engineer who builds agents that know when to stop."
**Tonight's finish line:** finished and checked on Om's laptop. Om publishes after a look.

## 1. Go / no-go

| Area | GO | NO-GO |
|---|---|---|
| Identity | AI product engineer | "Full stack", "I do everything", "visionary" |
| Hero | Current AMOGHA hero and its scroll sequence | Any new hero concept |
| Structure after hero | Audienceful: numbered sections, thin frame lines, white to black to white | A new layout idea per section |
| Base colour | `#fdfcfc`, `#0b0b0b`, blue `#0062ff` | A second accent in the interface |
| Saturated colour | Only inside project artwork | Saturated section backgrounds, gradients behind text |
| Type | Inter, with the pixel font W95FA on one phrase per heading and on numbers; Instrument Serif italic for Om's name only | Serif headings, any other font |
| Motion | The three recorded references, matched to section 12, one per section | Two of them on screen together; motion from memory instead of the recordings |
| Ornament | About only: medallion, layered arches, one carpet edge (section 12) | Ornament on Home, pattern behind text |
| Projects | Six | A wall of repositories, college lab repos |
| Voice | Plain and confident, with bold founder lines at key points | Hype, invented numbers, AI-sounding copy |
| Main action | Email Om | Several competing buttons |
| Research | Accepted papers only, once Om sends details | Submitted or under-review papers |
| Claims | Benchmarks shown with their conditions | "Founder at Cerenetics" as a current job; any OpenAI comparison on Home |
| New inspiration | "Version 2" list at the end of this file | Changing direction before launch |
| Om's own UI elements and references | Go in when Om sends them, fitted into an existing slot | Adding a new section to hold one |

## 2. Home, in order

| # | Band | Section | Content | Reuses |
|---|---|---|---|---|
| 0 | White | Hero | Name, new line, email button, five project posters, then the window | Current hero |
| 01 | White | Palintrace | What it does, replay demo, results, GitHub link | New section |
| 02 | White | Selected work | The other five projects | Current work section |
| 03 | White | My story | Vertical pill carousel; header left, body right, text animated | Section 12 C |
| 04 | Black | The AI tools I build with | Tools Om really uses | New section |
| later | Black | Research | Accepted papers. Hidden until details arrive | Small new section |
| 05 | White | Cerenetics | The closing story, three lines | Current card section |
| - | Black | Contact | One line, email, GitHub, LinkedIn, resume when supplied | Current footer |

Removed from Home: card wheel, spiral clock, gradient capsules, "Where I am now". The vertical pill carousel stays and is rebuilt to section 12.

## 3. Copy

- **Hero:** "AI product engineer. Building AI products since 2023."
- **Palintrace:** "Agents that know when to stop." / "Palintrace records a browser task once, then replays it without calling the model. When the page changes, it hands control back. When it can't verify a step that can't be undone, it asks a human."
- **Palintrace results:** replay without guards failed 47.5% of runs. With guards: 77.5% completed, 22.5% stopped to ask, none failed. Always shown with: "360-run benchmark on a mock app with a scripted model."
- **Cerenetics:** "I founded Cerenetics. Then I shut it down, on purpose. The next one gets a better engineer."
- **Contact:** "Building something with AI? Email me."

## 4. Projects

| Order | Project | One line | Link |
|---|---|---|---|
| Lead | Palintrace | Computer-use agents that replay, check and stop | GitHub |
| 2 | Tact | A voice-driven Android agent that asks before it can't undo | None. Label: "In progress" |
| 3 | Super Harness | A browser workbench for AI conversations, study and research | GitHub |
| 4 | Constellation Lab | Satellite scheduling with an independent checker | GitHub |
| 5 | RuleCanvas | Draw decision rules, and catch the broken ones before publishing | GitHub |
| 6 | ZenCMD | Send code to any terminal with one command | GitHub and live site |

Hero posters, left to right: Tact, Super Harness, **Palintrace (centre)**, Constellation Lab, RuleCanvas.

## 5. Card artwork

Audienceful's hero cards are complete little designs, each with its own world, not screenshots. Ours follow that: tall posters with one object, one flooding colour and a lot of confidence.

**Rules:** one dominant colour per project, never repeated. One object that explains the idea. No text in the generated image: name and line are real page text on top. Export 1240 x 2850 (the card is 248 x 570), plus a 1600 x 1200 crop for the work section. Keep the top 25% calm for the title.

**Shared ending, added to every prompt:**
> Tall vertical poster, 248:570 ratio. Single hero object, centred in the lower two thirds, top quarter empty flat colour. Hypersaturated, near-neon pigment colour, glossy studio 3D render, hard key light, deep coloured shadows, subtle film grain, crisp edges, premium software launch campaign. No text, no letters, no logos, no people, no user interface, no purple-blue AI gradient, no glowing brain, no robot.

1. **Palintrace, signal red `#FF1F0F`:** "A glossy red ribbon of track loops perfectly through a row of identical chrome gates and halts exactly one millimetre before the last gate, which is closed. A small polished steel ball rests on the track at the stopping point. Everything flooded in pure signal red."
2. **Tact, electric yellow `#FFE600`:** "A giant glossy yellow fingertip-shaped capsule hovers just above a single oversized black button, not touching it, with concentric sound ripples pressed into the soft yellow surface beneath. Everything flooded in electric yellow."
3. **Super Harness, hot magenta `#FF0A8A`:** "A precise modular rack of glossy magenta blocks, each a different simple shape, clicking into one frame, with one block still suspended in mid-air above its empty slot. Everything flooded in hot magenta."
4. **Constellation Lab, ultramarine `#1400FF`:** "A swarm of small chrome satellites in clean orbital rings around a glossy ultramarine sphere, one thin beam from a single satellite touching one point on the surface. Everything flooded in ultramarine."
5. **RuleCanvas, acid green `#2BFF00`:** "A glossy acid-green marble run that splits into several branching channels, one channel visibly broken and sealed off with a black stopper, a single black marble taking the correct path. Everything flooded in acid green."
6. **ZenCMD, blaze orange `#FF5A00`:** "A glossy orange paper plane folded from a thick sheet, flying straight into a narrow black slot in an orange wall, half of it already through. Everything flooded in blaze orange."

Om generates these in his image tool and saves them in `portfolio-site/public/projects/` as `palintrace.webp`, `tact.webp`, `super-harness.webp`, `constellation-lab.webp`, `rulecanvas.webp`, `zencmd.webp`. Until then each card shows its flat colour and title, which already looks intentional.

## 6. Other pages

- **Projects:** the six, same artwork. **Project page:** problem, what I built, decisions, limits, link.
- **About:** corrected facts, plus the ornament in section 12. A small Shiva element is parked until Om decides.
- **Contact, 404:** keep. **Menu:** Home, Work, About, email.

## 7. For AI agents and search

Real text in the HTML of every page, `llms.txt`, page titles and descriptions, structured data for a person, and a share image. A resume PDF is linked once Om supplies it.

## 8. Build order

1. Correct facts and copy everywhere (Cerenetics, role, projects).
2. Home: remove the four parked pieces, set the section order and bands.
3. Palintrace section and replay demo.
4. Poster cards, colour first, artwork when it arrives.
5. Projects, project pages, About facts.
6. `llms.txt`, page details, share image.
7. Checks, then Om's review.

**If time runs short, cut in this order:** share image, Projects page restyle, interactive demo (becomes a still diagram). Never cut: correct facts, phone layout, email button.

## 9. Done means

- Viewed live at 1536x864, 1536x690 and 390 wide, next to Audienceful.
- No sideways scroll, no console errors, typecheck and build pass.
- Keyboard walk-through and reduced-motion both checked. Neither has been checked so far.
- Every link opens. Every number matches its source.

## 10. Needed from Om

| Item | Blocks tonight? |
|---|---|
| The six images | No, colour cards stand in |
| Accepted paper details (title, venue, status) | No, section stays hidden |
| His own UI elements and references | No |
| Resume PDF | No |
| Bold Cerenetics line approved | Yes, it is public and personal |

## 11. Version 2 list

About with Shiva; the Raga idea; a Lab page for experiments; spiral clock; gradient capsules; submitted papers as they are accepted.

## 12. Om's references, measured from the recordings (2026-12-25)

Rule: match composition and motion as recorded, with Om's own content. Each one is compared side by side with its recording before it counts as done.

**A. Dot-matrix cards** (`refs/Screen Recording 2026-12-12 072233.mp4`)
- Light grey rounded cards on near-white, black pill buttons, dot-matrix numerals, small Inter labels.
- On click the button turns to dots. A coloured halftone wave rises from the button in an arc and crosses the card. Old text smears into dots as the front passes; new text resolves out of dots behind it. Dots then thin out to a sparse border.
- One colour family per card: red to yellow, violet to pink, mint to cyan.
- Playback in the recording is slowed and paused, so its exact speed cannot be read from it. Tune by eye against it.
- Build: one WebGL or canvas shader per card. Not CSS dots.
- Fits Palintrace: Replay, then "Stopped. Needs your approval."

**B. Card wheel**: rejected by Om on 2026-12-25. The AI tools section took its place.

**C. Vertical pill carousel** (`refs/Screen Recording 2026-12-13 005744.mp4`)
- One pill sharp in the centre, one above and one below cut off by the frame, four small caps labels in the corners.
- **A new step every 2.0 s.** Fastest around 0.2 s in, then a long ease-out that settles at about 1.6 s.
- Only the edge pills distort: they flare wider like a lens, stretch vertically, blur, and split into colour fringes. The centre is always clean.
- Why the old build failed: it was built to a 0.25 s snap and used random noise for the distortion. The recording uses a smooth lens. Needs a WebGL shader.

**D. About ornament** (Om's four images, `brand-img-06.avif`, `brand-img-07.avif`)
- Scalloped medallion with fine finials, as the frame for the portrait or opening line.
- The same outline repeated outward in layers with grainy gradients, opening slowly.
- One carpet edge down a single side of the page, on paper texture.
- 06 and 07 look like another company's brand work: use the idea and geometry, draw our own shapes, never ship those files.
