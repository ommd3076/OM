# Brief R1: About story copy, no-logo, squares, voice removal

Source of truth: `docs/new-build/DIRECTION-V2.md` (round R1). Project: `portfolio-site/`. Scope: `portfolio-site/src/about-story/` only. Dev server already runs at http://localhost:4341 (use it, do not start another).

## HARD RULES (read first)

1. Change TEXT only, plus the named icons, sprites and voice references listed below. Nothing else.
2. Do NOT delete or retime any animation, timeline, ScrollTrigger, card, section, spacer, class or element. The only elements you may remove are the ones named in this brief (HUD logo anchor, preloader SVG, four note-button dots, six voice `<audio>` tags, footer credit links). When removing an element, keep its wrapper and layout.
3. Keep text lengths close to the original so layouts hold.
4. No new dependencies. Do not install packages.
5. Do NOT run git. Do NOT open any `.env` file, `portfolio-site/data/*.json` or anything under `.codex/`. Do NOT save screenshots (look at the page, delete nothing you did not create).
6. No emoji anywhere in JSX or text (the original tips and warning contain emoji: remove them).
7. Only `npm run typecheck` in `portfolio-site/`. Do NOT run `npm run build` (the dev server is running and both write output).
8. Write your report to `C:\ommd3076\Proejcts\OM\docs\briefs\R1-report.md`: list every file changed, each item done or not done, and every string you could not find.
9. Copy in JSX: keep curly apostrophes and quotes as they are in the file (the original uses ’ and “ ”). Where a deck row says `"quoted"`, the quote marks delimit the text and are NOT printed.
10. If a string is not found exactly, search for its nearest fragment, do not guess, and report it.

## Two notes on how the text is stored

- JSX splits many texts with `<br/>`, `<span>` or nested `<p>`. Each deck row below names the exact current node text. Match that text node; keep the `<br/>` or wrapper that already exists and replace only the words.
- Uppercase in the original is CSS (`text-transform`). Keep the original casing of each text node. Write the replacement in the casing the deck shows.

---

## A. Copy deck (original -> new)

Files: `components/HeroAndStats.tsx` (HS), `components/BalanceAndCycle.tsx` (BC), `components/EncounterAndCans.tsx` (EC), `components/ImportanceAndClock.tsx` (IC), `components/HudAndPreloader.tsx` (HP), `components/SolutionAndFooter.tsx` (SF), `utils/sleepExperienceLogic.ts` (UT), `motion/AudioAndInsightsController.ts` (AI).

| # | File | Current text in code (exact node) | Replacement |
|---|---|---|---|
| 1 | HP | `From a Creative to another Creative` (in `.note__title` `description note__descr`) | `From one builder to another` |
| 2 | HP | `DESIGN, DEVELOPMENT, 3D ASSETS:` (`subtitle__text note__role`) | `WRITTEN BY:` |
| 3 | HP | `VICTOR WORK` (`subtitle__text note__credit`) | `OM M DODDAMANI` |
| 4 | HP | Note letter body: the first `<p class="parag note__parag">` begins `This website isn’t a product.` then `It’s a personal experiment.` then the `<br/>` lines, `You can’t create sustainably without rest.`, `Let’s keep designing — but also keep dreaming.`, the emoji-free signature `— Victor Costa` | Put this one paragraph in the first `<p>`: `I am Om M Doddamani, a third-year Information Science and Engineering student at Vidyavardhaka College of Engineering (VVCE) in Mysuru and Founder at Cerenetics. I work at the intersection of artificial intelligence, optimization, and practical software engineering, learning through direct cycles of building, testing assumptions, and shipping. A few papers are under review. One is accepted at Elsevier and not yet published.` Empty the text of the other paragraphs (keep the elements and the `<br/>`s so spacing holds). Signature `— Victor Costa` becomes `— Om M Doddamani` (decision, see report). Remove the zero-width joiner `‍` before it. |
| 5 | HS | `SLEEP` / `WELL` / `CREATIVE` (three spans in the hero title, each node on its own line) | `OM` / `M` / `DODDAMANI` |
| 6 | HS | `THE GUIDE FOR A BETTER RESTING` | `FOUNDER AT CERENETICS, ISE AT VVCE MYSURU` |
| 7 | HS | `SLEEP ISN’T A LUXURY` | `INSTRUMENTS EXPAND CAPABILITY` |
| 8 | HS | `Rebooting` / `The system.` | `Verifying` / `the system.` |
| 9 | HS | `Minimum duration:` | `Tests passing:` |
| 10 | HS | counter digits `00.00`, `06.57`, `8:00h` (`stats__stats__number`, rolling) | `00/00`, `37/74`, `74/74`. Check the rolling component first: if it only handles digits and `.`, make `/` render correctly without changing the roll timing; report what you did. |
| 11 | HS | `PILLS - THE SHORTCUT TRAP` | `HYPE - THE SHORTCUT TRAP` |
| 12 | HS | `Sleeping pills promise peace, but often steal the rhythm your body needs to heal itself. They mute the symptoms, not the cause.` | `Optimizers can subtly exploit model shortcuts if they grade themselves. So every result is checked apart from the code that produced it.` |
| 13 | HS and UT | `Don't Pill Up` (HS, JSX entity `Don&#x27;t Pill Up`) and `"Don't Pill Up"`, `'Respect your Body'`, `'Sleep Well'` in `getTunnelHeadlineForProgress` (UT, lines 4 to 19) | `Skip the hype` / `Check the work` / `Ship it`. Keep the same three return points. |
| 14 | IC | `The importance` / `of the right Beat.` | `The importance` / `of the right Cycle.` |
| 15 | IC | `THE PULSE WITHIN` / `HIGH RATE = LOW REST` | `BUILD, TEST, SHIP` / `SMALL LOOPS, HONEST RESULTS` |
| 16 | IC | `Be on the Clock.` | `Mysuru, on the Clock.` |
| 17 | IC | ring words (repeated nodes): `SLEEP` (x8), `WORK` (x7), `EAT` (x2), `EXERCISE` (x3), `STUDY` (x2), `REST` (x3) | Per word: `SLEEP`->`BUILD`, `WORK`->`TEST`, `EAT`->`SHIP`, `EXERCISE`->`READ`, `STUDY`->`WRITE`, `REST`->`REST`. Keep the count of each node. |
| 18 | IC | `WE OVERCLOCK OUR MACHINES` / `THEN WONDER THE OVERHEAT` | `INDIA STANDARD TIME` / `UTC +05:30` |
| 19 | EC | `Encounter the Balance` / `and sleep better` | `Two tracks,` / `one discipline` |
| 20 | EC | `THE SECRET IS RHYTHM` / `AND NOT INTENSITY` | `ENGINEERING` / `AND RESEARCH` |
| 21 | EC | `⚠️ DURING NIGHT: AVOID IT AT ANY COST` | `EIGHT SYSTEMS ON ONE SHELF` (drop the emoji and the warning sign) |
| 22 | EC | `Just drop the cans,` / `no more heart-racing` | `Pick one up,` / `turn it around` |
| 23 | BC | `An enemy called` / `the blue Glow.` | `A friend called` / `the blue Screen.` |
| 24 | BC | `THE BIOLOGICAL CONFUSION` (+ body `Your body listens to light. …`) | Heading `PRIMARY VENTURE:`; body: `Applied AI at Cerenetics, a startup focused on intelligent, practical software for real-world problems.` |
| 25 | BC | `YOUR BODY LISTENS TO LIGHT` (+ body `This delay shifts melatonin …`) | Heading `CORE STACK:`; body: `TypeScript strict mode, React 19 and Tailwind v4, kept honest by focused verification suites.` |
| 26 | BC | `LIGHT, SCREENS, DURING THE NIGHT` (+ body `Every source — phone, monitor, lamp …`) | Heading `ARCHITECTURE:`; body: `Deterministic and local-first. Workspaces are encrypted on the client with AES-256-GCM before anything syncs.` |
| 27 | BC | `ALIGNMENT WITH NATURE’S TIMING` (+ body `When this rhythm drifts …`) | Heading `VERIFICATION:`; body: `Independent verifiers and test suites. The automata engine in Costellar passes 74 of 74.` |
| 28 | HS, HP | Lamp insight `“Sleep isn’t rest. It’s maintenance.”` (HS text node; HP `.insights__insight__text` default, which has `<br/>` between the two sentences) | `“Look up first. Then build the instrument.”` Keep the `<br/>` if it is there (after `First`/`build`, break the same way). Keep the curly quotes. |
| 29 | BC | `The Sleep` / `Cycle` (`cycle__title`) | `The Build` / `Cycle` |
| 30 | BC | `The Layers of your` / `desirable sleep.` | `The Layers` / `of every system.` |
| 31 | BC | `THE GATEWAY (PRE-LIGHT SLEEP)` (+ body `A few minutes between waking and dreaming …`) | Heading `01 PROBLEM AND CONSTRAINTS:`; body: `LEO windows and energy budgets, CRC-16 polynomials, rule precedence.` |
| 32 | BC | `THE STABILIZER (LIGHT-SLEEP)` (+ body `You enter light sleep …`) | Heading `02 FORMAL MODEL:`; body: `Kepler with SRA-RHR, NFA to DFA minimization, an AND/OR graph schema.` |
| 33 | BC | `THE SLOW-WAVE (DEEP SLEEP)` (+ body `Your brain performs deep maintenance …`) | Heading `03 THE INSTRUMENT:`; body: `8,921 stars in Three.js, an SVG node workbench, KaTeX with local narration.` |
| 34 | BC | `THE DREAM SPACE (REM)` (+ body `Logic dissolves …`) | Heading `04 VERIFIER AND SECURITY:`; body: `An independent verifier, 74 of 74 automata tests, client-side AES-256-GCM.` |
| 35 | SF | `IT&#x27;S TIME TO LEARN :` / `How to redesign` / `for a better sleep.` | `HOW I WORK :` / `Six habits` / `behind each system.` (keep the JSX entity `&#x27;` or use `’`; it is the same display text) |
| 36 | SF | `Now, we rebuild.` / `Sleep hygiene isn’t a trend. It’s UX for your biology.` | `Good instruments outlast hype.` / `These six keep mine honest.` |
| 37 | SF | Habit 01: title `01  - FIRST TIP`, tip `🌗  Set a bedtime ritual.`, body `Wind down with consistency — your brain loves patterns.` | Title `01 - FIRST HABIT:`; tip `Independent verifiers.`; body `Check every result apart from the code that made it.` |
| 38 | SF | Habit 02: title `02 - SECOND TIP`, tip `🕯 Dim the lights.`, body `Let your body feel the night.` | Title `02 - SECOND HABIT:`; tip `Honest provenance.`; body `Tag each parameter: verified, estimated, synthetic or unverified.` |
| 39 | SF | Habit 03: title `03 - THIRD TIP`, tip `🛏 Design your space.`, body `Cool, dark, quiet. Like a minimalist interface.` | Title `03 - THIRD HABIT:`; tip `Formal foundations.`; body `Turn textbook theory into engines you can query live.` |
| 40 | SF | Habit 04: title `04 - FOURTH TIP`, tip `☕ Watch your inputs`, body `Caffeine, heavy meals, and late stress all crash your system.` | Title `04 - FOURTH HABIT:`; tip `Explicit permission gates.`; body `Ask first. High-impact actions wait for a yes.` |
| 41 | SF | Habit 05: title `05 - FITH TIP`, tip `🏃 Move daily.`, body `Activity by day improves sleep by night — the most natural reset.` | Title `05 - FIFTH HABIT:`; tip `Local-first cryptography.`; body `Encrypt on the device before anything leaves it.` |
| 42 | SF | Habit 06: title `06 - SIXTH TIP`, tip `🌿 Mindful buffer.`, body `Meditate, stretch, or read — give thoughts a soft landing.` | Title `06 - SIXTH HABIT:`; tip `Failure notes, in the open.`; body `Write down what broke and why. It keeps the next design grounded.` |
| 43 | SF | `NOW IT&#x27;S TIME TO APPLY` | `NOW IT&#x27;S TIME TO BUILD` |
| 44 | SF | Footer socials: `LINKEDIN` (keep), `INSTAGRAM` -> `GITHUB`, `X/TWITTER` -> `EMAIL` | As in section C. |
| 45 | SF | `THIS PROJECT IS  PART OF THE WEBFLOW X CONTRA CHALLENGE` (`parag__footer participation`) | `BUILT IN MYSURU, INDIA` |
| 46 | SF | `EXPERIENCE CRAFTED WITH ANIMATIONS FROM:` (+ its vwlab link and svg) | Remove the text and the link (section D). |
| 47 | SF | `DESIGNED AND DEV:` / `VICTOR WORK` (footer credit, `subtitle__text__victor`) | `BUILT BY:` / `OM M DODDAMANI` |
| 48 | SF | `© ALL RIGHTS RESERVED | <span class="year">2025</span>` | `© ALL RIGHTS RESERVED 2026` (drop the `|`, set the year span text to `2026`) |

## B. Insights (six, text only, original timing)

The six `data-insight` values are read by `motion/AudioAndInsightsController.ts` by index (`trgInsights` = `querySelectorAll('[data-insight]')`, in document order). Document order is: HS (1), BC (2 and 3), IC (4, 5 and 6). Replace them as follows (keep the curly quotes that are already there):

| Doc order | File | Current `data-insight` | New |
|---|---|---|---|
| 1 | HS | `“Rest is not escape — it’s preparation.”` | `“Skip the hype. Check the work.”` |
| 2 | BC | `“When your mind can’t log off, neither can your body.”` | `“A model that grades itself finds the shortcut.”` |
| 3 | BC | `“Sleep isn’t rest. It’s maintenance..”` | `“Look up first. Then build the instrument.”` |
| 4 | IC | `“If your brain still works, your body won’t rest.”` | `“Small loops, honest results.”` |
| 5 | IC | `“You can’t dream in daylight.”` | `“Write down what broke, and why.”` |
| 6 | IC | `“We overclock our machines... Then wonder why they overheat.”` | `“Good instruments outlast hype.”` |

Check the order at runtime (log `document.querySelectorAll('[data-insight]')` in the console, then remove the log) and report if it differs.

Also change the overlay default text in HP (`.insights__insight__text`, see row 28) and keep `insights__counter__static` `/ 06` as it is.

Tab title: `motion/AudioAndInsightsController.ts` line 146, `const awayTitle = 'Did you fall asleep?';` -> `const awayTitle = 'Still calibrating…';` (use the ellipsis character as given).

## C. Footer links

In SF, the three social anchors (`footer__socials__link`):
- LinkedIn: keep `https://www.linkedin.com/in/om-m-doddamani/` (check the current href; set it to this exact URL if different).
- `INSTAGRAM` (href `https://instagram.com/victorwork_`) -> text `GITHUB`, href `https://github.com/ommd3076`.
- `X/TWITTER` (href `https://x.com/victorwork_`) -> text `EMAIL`, href `mailto:ommd3076@gmail.com`.
Keep `target`, `rel` and the classes. For the email link, drop `target="_blank"`.

## D. Credits removed

- The "EXPERIENCE CRAFTED WITH ANIMATIONS FROM:" text, its `footer__vwlab__svg` logo and its link to vwlab: remove the text, the svg and the anchor. Keep the parent wrapper so the grid keeps its place.
- The `LEARN CREATIVE ANIMATION` footer link (`footer__cta__link__span`): not in the deck. Do not change it; report its exact container and href (it is most likely a vwlab link) so the main session can decide.
- The credit anchor `footer__credits` (href `https://vwlab.io/pages/report`) carries the `DESIGNED AND DEV:` / `VICTOR WORK` text (row 47). Keep the anchor but change its href to `https://www.linkedin.com/in/om-m-doddamani/` so it does not point to vwlab (report it).

## E. Logo (HUD and preloader)

1. HUD logo: `components/HudAndPreloader.tsx`, the anchor `<a href="https://vwlab.io/products/memorable-web-experience" … className="main-logo w-inline-block"> … <img src="/textures/logo.svg" className="main-logo__svg" /></a>`. Remove this whole anchor. Keep everything else. (`HeroIntroScene.ts` line 283 selects `.main-logo`: it is fine if nothing matches. Do not change that file.)
2. Preloader logo: `<div className="preloader__svg w-embed"><svg …>…</svg></div>` inside `.preloader__content`. Remove the `<svg>` only, keep the `div.preloader__svg` wrapper but give it the wordmark: text `OM M DODDAMANI` in the hero display type (the same font class as `.hero__title__h1`, or the same family as `.preloader__span` if the hero type is not available there). Keep the existing classes.
3. Mask timing: the logo's outline was drawn by `HeroIntroScene.ts` `setupPreloaderTransition` on `.preloader .rect-solid` with `drawSVG` (lines 279 to 297). Those are SVG-only. Keep those tweens exactly as they are (do not retime). For the wordmark, reveal it on the same tweens' timing with `clip-path: inset(0 100% 0 0)` -> `inset(0 0 0 0)`, using the same durations, stagger and ease, by adding the wordmark element as a target of the same timeline (for example a `.preloader__wordmark` added to a new `fromTo` with the same numbers). Allowed: `clip-path`. Do not change `masterIntro`.

## F. Loading dots -> counter 000 to 100

- In `HudAndPreloader.tsx` remove the four `<div className="preloader__dots"></div>` nodes and put one `<span className="preloader__count">000</span>` in their place. Keep the `Loading` label and `Enter Site`.
- In `HeroIntroScene.ts` `setupPreloaderTransition` (or the existing loading code), add a counter that counts from 0 to 100 and writes three digits (`String(n).padStart(3,'0')`) into `.preloader__count`. Use the same total time as the current loading loop (about the `animalines` cycle, 1.5 to 2 s) and hold at `100` until the preloader is hidden. Do not change timelines, only add the text update. Use `requestAnimationFrame` and cancel it when the preloader hides.
- CSS: `.preloader__dots` rules (styles/sleepwell.css around lines 3982, 5628 to 5665 and 6091 to 6095) are circles. Leave them as they are (they match nothing now). Add `.preloader__count` font size to match `.preloader__span`. Keep it in the same flex row.

## G. THE NOTE button icon

`HudAndPreloader.tsx`, the `.trg-note__svg` svg (viewBox 0 0 52 52) contains four `<rect className="trg-note__dot" …>`. Replace those four rects with two thin plus lines, 10 px long and 1 px thick, centred at (26, 26), fill `#002E77`:
- `<rect className="trg-note__dot" x="21" y="25.5" width="10" height="1" fill="#002E77"/>`
- `<rect className="trg-note__dot" x="25.5" y="21" width="1" height="10" fill="#002E77"/>`
Keep the class `trg-note__dot` (the hover fill in CSS line 5977 to 5995 depends on it). Keep the circle background and border exactly as they are. The `.trg-note:hover svg` rotate stays.

## H. Stars and particles -> squares

File: `webgl/Particles.ts`, function `createDotCanvas` (lines 30 to 46).
- Current: a 92x92 canvas with a radial gradient of `rgba(252, 219, 0, 1)` (yellow) and black rings, filled over 64x64.
- New: a solid cream square `#fef1d0` (rgb 254,241,208). Fill the canvas centre with a square of about 40% of the tile (for example `ctx.fillStyle = '#fef1d0'; ctx.fillRect(…)` with a 36 to 40 px square centred on 46,46), and leave the rest transparent. Remove the gradient and the black stops.
- The count (`particleCount`), drift, twinkle and the shader are not touched. Only the texture changes.
- Tune the square size so that the rendered sprites read as 2 to 3 px squares at 1536x864 (by eye, from the canvas size and the existing `aScale`). Report the value used. Do not change the `uSize` or `particleCount` values.
- No round sprites anywhere: check that `useTextures` in the same file (the fallback comment "procedural dot texture") draws no circle. If a circle is drawn there, make it the same square.

## I. Voice clips removed, music and toggle kept

`components/HudAndPreloader.tsx`, inside `<div className="audios">`: remove the six `<audio data-audio="…" className="audio-chapter …"><source src="/audio/….mp3" …/></audio>` elements (wont_rest, sleep_maint, its_preparation, mind_logoff, overheat, cant_dream). Keep the `<div className="audios">` wrapper (it stays empty).
- Keep `<audio loop className="audio-bg"><source src="/audio/healing-sleep_loop-05.mp3" …/></audio>` (the music loop) and the `.trg-sound` toggle.
- Known consequence (report it): `AudioAndInsightsController.playInsightAudio` returns early when `data-audio` has no match, so the music no longer ducks to 0.3 on an insight. Do NOT change the controller for this. The insight timing still uses the 4.2 s fallback in `animateInsightReveal`.
- The `data-audio="…"` attributes on the insight elements in BC, HS, IC (and HP) may stay; they now match nothing. Do not remove them (they are harmless).

## J. Emoji

Remove every emoji and pictograph from JSX: `🌗 🕯 🛏 ☕ 🏃 🌿 ⚠️ 😴 😊` and the zero-width joiner `‍` (in HP, the signature line). Grep for them after the edits (see acceptance).

## K. Remaining texts (main session copy: APPLY these too)

Replace each body text by matching the opening words below. Keep the element, classes and line breaks (use the same number of <br> or spans when the original splits lines). If a node is not listed and still talks about sleep, rest, nights, light, melatonin or the body, rewrite it in the same spirit and list it in the report.

- HS "Without this nightly “system reboot,”…" -> "Without a check that stands apart from the solver, small errors compound: wrong orbits, silent drift, results nobody can trust."
- HS "Every night, our brain runs a silent update…" -> "Every system I build ships with its own verifier, run apart from the code that produced the answer."
- BC "Turn down the Light!" -> "Keep the screen honest!"
- BC "Blue lights signal to your brain…" -> "A screen is where a model meets a person. What it shows has to match what was computed."
- BC "Warm light tells the body…" -> "Show the provenance: verified, estimated, synthetic or unverified."
- BC "Every source — phone, monitor, lamp —…" -> "Every value on screen should trace back to a source, a model or a stated assumption."
- BC "This delay shifts melatonin release…" -> "Clear labels keep a demo from becoming a claim."
- BC "When this rhythm drifts…" -> "When provenance drifts, a good result and a guessed one look the same."
- BC any remaining sleep-stage body -> use the four layer lines from DIRECTION-V2.md rows 01 to 04.
- EC "Our bodies were never built for static creation…" -> "Two tracks run side by side: building software at Cerenetics and studying Information Science at VVCE."
- EC "Movement isn’t the opposite of productivity…" -> "Research feeds the engineering, and the engineering tests the research."
- EC "The day is in motion…" -> "A few papers are under review. One is accepted at Elsevier and not yet published."
- EC "Your heartbeat shapes your sleep…" -> "Each project keeps a steady loop: build, test, ship, then write down what broke."
- EC "The Blue Light Will Be The New Midnight Sun" -> "The Night Sky / Was The First / Instrument" (keep the three-line split and the word motion)
- EC its two paragraphs -> "Costellar puts 8,921 stars from the HYG database into a live, queryable sky." and "Constellation Lab schedules satellites in low Earth orbit and checks every plan with an independent verifier."
- IC "Your heart sets the tempo…" -> "The loop sets the tempo: small changes, tested, then shipped."
- IC "A steady rhythm is not just health…" -> "A steady loop is not just speed. It is how mistakes surface early."
- IC "Designers and developers share a trait…" -> "Builders share a trait: we keep adding features before checking the last one."
- IC "Over time, this constant “on” state…" -> "So every release waits for its tests. 74 of 74 is the bar, not the goal."
- SF "Make it part of your routine, not a challenge…" -> "Make them defaults, not rules to remember."
- SF "Now that you know what to do…" -> "If you are building something that needs to be checked, not just shown, write to me."
- SF "A creative project exploring how to rest and sleep better…" -> "An About page told as one night under the sky over Mysuru."
- SF "I hope you find it helpful. Thank you 😊" -> "Thank you for scrolling this far."
- SF "Handcrafted…" -> "Built by Om M Doddamani in Mysuru, India."
- SF "LEARN CREATIVE ANIMATION" link -> label "SEE THE WORK", href "/work" (same tab).
- HP "Find the sleeping Insights" -> "Find the six insights".
- Note signature "— Victor Costa" -> "— Om M Doddamani" (confirmed). footer__credits href -> https://www.linkedin.com/in/om-m-doddamani/ (confirmed).
- "Play insight", "Close", "Enter Site", "Loading", "Scroll to Explore": keep. aria-label "Enter Sleep Well Creatives" -> "Enter site".
- Insight music ducking: keep the ducking behaviour (duck music to 0.3 while an insight text shows, restore after) even though the voice clips are gone.
- The rolling stat with "/": if the digit roller can't render "/", render it as a static separator between two rolled pairs.

## Acceptance

1. Grep `src/about-story` for `sleep|Sleep|SLEEP|VICTOR|Victor|Webflow|Contra|INSTAGRAM|TWITTER|pill|Pill|melatonin|bedtime|crafted`. Every remaining hit must be a code identifier or filename (`initSleepWellExperience`, `sleepExperienceLogic`, `styles/sleepwell.css`, `.sleep…` class names, `Pills` in `webgl/scenes`, `CSS` names). There should be no visible sleep text left.
2. No emoji in JSX: grep for the list in section J; zero hits in JSX.
3. `npm run typecheck` in `portfolio-site/` passes. Do not run `npm run build`.
4. Open http://localhost:4341/about/ in the built-in browser or Chrome, reload once, check the console: no errors (warnings from third-party libraries are fine, report them).
5. Visually (no screenshots saved): HUD has no top logo; preloader shows `OM M DODDAMANI` and a 000 to 100 counter; THE NOTE button shows a thin plus; the sparkle particles are cream squares.
6. Report every string you could not find exactly, and every file changed.

## Report

Write `C:\ommd3076\Proejcts\OM\docs\briefs\R1-report.md` with:
- Files changed (absolute paths).
- For each row 1 to 48, section B, C, D, E, F, G, H, I, J: done / not done / how checked.
- Strings not found.
- Known consequences (music ducking, rolling `/`, the wordmark mask, the counter).
- Typecheck result.
- Console result on /about/.
