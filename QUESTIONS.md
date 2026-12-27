# QUESTIONS

Decisions taken while the owner was away (from 2026-12-09). Each one can be changed; tell the main session what to redo.

## Decisions already taken

1. **Work route is `/work`.** The projects page moves there unchanged.
2. **Work keeps its pill header,** with its links updated to the new routes.
3. **Facts come from you, your project data and your LinkedIn.** Unconfirmed items are omitted, not invented.
4. **Local commits after each verified milestone** (your instruction, 00:41). No push, no deploy.
5. **Top pill on `/work`:** "Work" was replaced by About and Notes; your name/logo goes Home.
6. **`.gitignore` fix:** the rule `data` also hid `src/data/portfolio.ts`, so your site text had never been committed. Now `/data`. Your GitHub copy still lacks the file until you push.
7. **Menu pixels:** a loose 1–2px thread through each word that weaves into a pulli kolam on hover (instead of Maria's scribbles).
8. **Menu sound:** off by default; soft notes from raga Mohanam, one per entry.
9. **Menu address:** `/menu`. `/work` has no Menu pill.
10. **PRISM:** every "accepted for presentation" claim is removed, including inside `/work` data. Nothing new is claimed in its place.
11. **Commits hold site code only.** CLAUDE.md, ASKS.md, QUESTIONS.md, docs/ and skills stay uncommitted.
12. **About, research:** lists "Offline conversational AI, presented at ICIDTSM 2026 (IIT Madras)" and "Deep RL for game AI, presented at IEEE AIEI 2026" (from your LinkedIn), plus your Elsevier line. PRISM is not named there, because I don't know if it is that ICIDTSM paper. **Please check these two.**
13. **Cerenetics:** shown as "Founder". Your LinkedIn also names a co-founder; the site doesn't mention them.
14. **Elsewhere on the site, PRISM still appears by name** (on `/work` and in a seeded note), with no acceptance claim.
15. **Portrait:** cropped to 4:5 to leave out the corner sparkle. The OneDrive original is unchanged.

## 16. What About should look like (asked 2026-12-09 about 01:50)
The owner wrote that Home and About are mixed up and that About "should have been something like this with picture and all". No picture was attached and the Figma file has no About frame. Default if no answer: rebuild About as one quiet 480px column like the Figma Home (same type, same Menu pill) with the portrait, no huge name, no ledger columns, no kolams. The current About stays in git at commit d509943.

## 17. "Field notes & blog" cards on the Projects page
The Notes module is removed, including the "Read all notes" link. The cards themselves are Projects page content, which the owner said not to change, so they stay unless he asks.

## 18. Four-variation plan: decisions taken while away (2026-12-13)

Each can be changed before the ticket named in `docs/ultra-plan/05_ANTIGRAVITY_BUILD_RUNBOOK.md`.

- `main` Home becomes the new hero, marquee and portal; the Figma Home moves to `minimal-editorial`. The earlier Home stays in git at `6d2cc3b`. (T12)
- `indian-modern` opens with "Namaste." and "I am Om. I build software you can check." (T17)
- Four of Gemini's points were not applied: changing the portal glow colours and arc, changing the Figma Menu pill, removing the soft light inside the doorways, and making `hyper-saas` dark. Reasons in `docs/ultra-plan/BUILD_PROGRESS.md`.
- New packages: `motion`, and Playwright for tests. (T01)

To confirm before publishing:
- The facts marked "Owner confirms: yes" in 04 section 2. Most important: Cerenetics team and scope, the Costellar minimization claim, RuleCanvas "by ENNORM", the arQ stack line, the ICIDTSM and IEEE AIEI lines, the paper status, and the "Beyond code" facts.
- Project screenshots for the `main` marquee. Until they exist, drawings are shown.

## 2026-12-13 build marathon (decided while the owner is away; easy to change)

- **Hyper pill face colours.** 02 §3.7 copies the prototype pill face for hyper-saas with amber `#F6B62B` and blue `#1F45C8`. CLAUDE.md says pixel details are black and white; that rule is about the menu squares, and the portal pill faces are variation art. Decision: follow 02 §3.7. Change in `src/variations/portal/pills.tsx` (`PILL_HYPER`) if you want it greyscale.
- **CRC initial value (R11).** Plan uses 0x0000 (XMODEM), giving 0x31C3 for `123456789`; 0xFFFF would give 0x29B1. Decision: 0x0000, matching the project's generated data. Owner item.
- **Playwright browser.** Bundled chromium does not start on this machine; tests use the system Edge (`channel: 'msedge'`).

## 2026-12-13: main Home becomes a replica of the AMOGHA landing page (owner away or mid-task: recommended answers taken)

Owner said: copy the landing page of C:\ommd3076\Proejcts\AMOGHA exactly, white and blue, tell Neon, start. Rulings (easy to change):
1. **Direction:** `/` in the main variation is the AMOGHA replica. The old "Smoked glass" Home line in CLAUDE.md no longer applies to `/`. `/work` stays untouched.
2. **Counter intro:** kept (first visit per session, count 0 to 100), as in the source. Replaces the old pixel-name opening on main only.
3. **Nav pill "Contact me":** label `Email`, href `mailto:` from portfolio.ts. No Contact page.
4. **Nav "Projects":** `Work` (route `/work`). Menu button goes to the existing `/menu` page.
5. **Hero line 1:** "Third-year CSE student at VVCE, Mysuru." (owner-confirmed). Line 2: existing Om string `I like beginning with the friction people have learned to work around.` Not used: "Founder at Cerenetics" (unconfirmed).
6. **Hero cards and marquee captions:** the first five project names from content.ts PLATES. No screenshots exist; no placeholder text ships.
7. **Dark "Where I am now" cards:** only slots with real data. Candidates: Studying (education), Research (owner-confirmed papers line), Based in (Mysuru, India). Titles are descriptive labels, no invented claims.
8. **Sections with no real Om source** (story "How a project goes", about cards, featured project) are filled only from facts in portfolio.ts (Haiku survey in docs/briefs/T12b-content.md); otherwise omitted and listed here.
9. **View switcher on the white page:** the existing four-view nav ("Views") sits in the footer row, small muted type. The 40vw glow portal and pill reel move to a later Menu overlay (Gemini checkpoint 2026-12-13); not part of T12b.
10. **Fact risks not shown on Home:** venue claims (ICIDTSM, IEEE AIEI), "Active. Founded by Om" for Cerenetics.
11. **Content fill (from docs/briefs/T12b-content.md), recommended answers taken 2026-12-13:** tools strip = TypeScript, React 19, Tailwind CSS v4, Three.js, Vite, Remotion 4.0, Next.js, Cloudflare KV. Dark cards = Studying (education line) / Right now (P 1907 RuleCanvas roadmap line) / Based in (Mysuru, India). Featured project = Constellation Lab (most real copy), shown with its plate art. Story = three Constellation Lab chapters from P 1495 to 1526. About cards = EDUCATION, Instruments Expand Capability, Early Lessons (EVA) & Community Systems. CTA line "Good instruments outlast hype." with button "Email". No papers sentence until you supply one.
12. **"its ise" (owner, 2026-12-13):** read as "it's ISE", the course is Information Science and Engineering, not CSE. Applied everywhere as "Third-year ISE student at VVCE, Mysuru". CLAUDE.md fact line updated. If this was wrong, say so and I revert (single sweep, ticket T12b-7).
13. **Variants:** five modes in the registry: main, indian-modern, minimal-editorial (Figma dark Home + minimal pixel-portrait About), hyper-saas, workbench (the current orange /work look). Selector at /views; header slot "Menu" becomes "Views"; /menu page stays reachable by URL.

## 2026-12-13: indian-modern briefs T16 to T22 (recommended answers taken while writing the briefs)

1. **Portrait crop values (BLOCKER for T21).** 03 section 4.5 says the sparkle crop uses "the same crop values as `components/about/AboutPortrait.tsx`". That file has no crop (plain `img`, 1304 x 1630). No crop is written anywhere in the repo. T21 is not sent until the owner or session gives x, y, width and height in source pixels.
2. **Name without period on indian.** Applied "Om M Doddamani" (06 section 0) everywhere on indian, against 04 and 03, which still have "Om M. Doddamani". The h1 sentence "I am Om." is unchanged.
3. **Course ISE on indian.** Applied the T13 section 5 rule (ISE, owner item 12). CLAUDE.md still lists "third-year CSE student" as owner-confirmed. The owner must settle this: the briefs follow item 12 until he says otherwise.
4. **"Founder at Cerenetics".** 04 marks it owner-confirm yes (F3). Kept as 04 writes it. Owner to confirm before publication.
5. **Plate text.** 02 section 4.5 puts text inside the plate (`.lp-copy`). R1 and 03 put the lead-in and h1 above the plate. Used R1: no `.lp-copy` on the plate.
6. **Plate gradient.** Kept 02's sRGB hex stops. oklch equivalents are in T16 section 5.2 for reference. Switch to `in oklch` only if the T16 question 1 (grey band) fails.
7. **Sarvam emblem system not in T16 to T22.** The guidelines (section 5B: Gateway, Under Load, In Context) are not in 02, 03 or the runbook tickets, so no brief places them. Owner to say whether they should enter at T22 or later.
8. **Motion id and timing conflicts.** 03 section 4 wins over the Pinterest notes (scale 1.045, 820 ms, 640 ms) and over the runbook T22 wording: About portrait and Work names use IN-11 (900 ms aperture); 404 HairGate uses IN-04; Home drawings use IN-10.
9. **Header "Views" link.** 03 section 4.0 links it to `#views` in the footer. 06 section 2 says the footer Views opens `/views`. T17 uses `#views`. Revisit with T12b-8.
10. **Roadmap columns (T20).** The runbook and R10 use the item's column (from the data) as the left label. 03 section 4.6 says the page does not group by column. T20 follows the runbook.
11. **Threshold top edge (T18).** The threshold section starts at the page top (`margin-top: -72px`) so the lead-in and plate tops match R1 measured from the top.
12. **Not placed (unused keys).** Work hero items and Work files search and terminal (03 gives no place); About research intro, building, how I work, beyond, elsewhere (03 section 4.5 gives only deck, now, facts and research lines); Projects subtitles (03 section 4.3 gives title and read link only); Menu lead; 404 lines. The briefs list them so the session can place them later.
13. **Home "Three projects, read first" heading** is shown (T18), though 03 names no visible heading for that row group.
14. **Projects desktop drawing default (T19).** One sticky drawing; it shows Constellation Lab until a row is hovered or focused.
15. **Route change (T22).** Only the entry half of IN-07 is built; the exit half needs a router change (T22 section 4.7).
16. **Gate names.** Runbook T16 says "Gate G0", which section 2 does not define. T16 uses the full Gate G commands.
17. **Start order.** The briefs assume T13 to T15 (minimal) are committed first, because T16 depends on T15 in the runbook. At 2026-12-13 they are not built.

## 14. Venue claims in minimal-editorial copy (2026-12-13)

minimal-editorial Work/About copy carries "presented at ICIDTSM 2026 (IIT Madras)" and "IEEE AIEI 2026", taken from the existing `src/pages/AboutPage.tsx`. main Home leaves venue claims out (no confirmed source). Owner: confirm or remove these venue lines. Default taken: keep, since they come from the owner's existing page.

## 15. Portrait sparkle crop (2026-12-13)

Measured `public/om-portrait.png` (1304x1630, exactly 4:5): there is no sparkle in the file (the lower-right half has only skin-tone pixels around x 652-799, y 815-1002; the corner is dark clothing). Default taken: no crop, show the full image. Owner: if a sparkle should still be removed, name the file that has it.

## 2026-12-14 decisions taken without asking (easy to change)
- The owner's message mentioned the main/minimal/Indian variations, then said "it is too much clutter, clear out everything". Taken: one new site, no variations. Plan in docs/new-build/PLAN.md.
- The new repo ommd3076/cerenetics-work-page was made PRIVATE (the owner can make it public on GitHub).
- posts.design has no connector here; its two posts were studied in the browser instead.
- Palette and section map follow the references (cream and ultramarine from sleep-well-creatives, capsules from the shader and carousel posts). See PLAN.md.
- Work heading (portfolio.ts showcaseIntro) says "Eight public repositories and initiatives" while the new page shows five projects. Not changed (it is the owner's text). Owner: keep, or give the right number?

## 2026-12-14 Plan 2 (owner answered)
- Home = AMOGHA order + audienceful light/dark rhythm + AMOGHA taste; blue page -> /about; owner supplies hero screenshots. Full map in docs/new-build/PLAN-2.md.
- My calls (easy to change): hero cards show the project name in type until screenshots land in `portfolio-site/public/projects/hero-1..5`; spiral clock sits in the dark "Where I am now" band; pill reel is the Featured project; orbital sphere illustrates "How a project goes"; capsules follow the bento.

## 2026-12-14 P3/P4 calls (easy to change)
- Pill reel uses blue and black pills (no orange, no photos); the centre card shows Constellation Lab.
- Portrait stays only on /about (CLAUDE.md rule), so the Home bento has Education, Papers and Contact.
- "How a project goes" uses three of your existing principle lines word for word; those also appear in the capsules further down. Say if you want different text there.
- "Say hello" line uses your existing toast title text from portfolio.ts.

## 2026-12-14 Plan 3 calls (easy to change)
- Big window after the hero holds Constellation Lab; drop a screenshot at portfolio-site/public/projects/featured.png.
- Project reel pills use the same hero-1..5 screenshots; until then solid blue/black pills with the title.
- Capsules and the sphere leave Home (they stay on /about). Clock stays in the dark band.
- Plan 3 details: blue is AMOGHA's #0062ff; marquee cells are TypeScript, React, Three.js, Express, Vite, Tailwind CSS v4 (Python is not in your data, so it is left out); story uses your principles Independent Verifiers, Explainable Logic, Clean Stack Discipline; the reel's moving edge is blue and black (no orange).

## 2026-12-14 overnight: About story (owner away, my calls; easy to change)
- About is now a copy of github.com/ommd3076/animated-storytelling, served as its own Vite page at `/about/` (code in `portfolio-site/src/about-story/`). The old blue About page stays in git (`src/pages/AboutPage.tsx`, last at 85f94f1); SPA `/about` redirects to `/about/`.
- Beat-by-beat remap in `docs/new-build/PLAN-STORY.md`. Kept: every section, motion system, palette (cream/blue), fonts, the 3D dunes, hands+phone, lamp and book models. Replaced: the woman (hidden in the hero; the portrait scene uses om-portrait.png), pills (cubes), cans (project cards), videos (procedural canvases), all copy.
- Reference voice/music clips removed from use (another creator's). Sound off by default; the toggle plays a quiet generated drone. Insights show as timed text. Ask: do you want your own voice clips for the 6 insights?
- Rights: the 3D models, fonts and textures came with that repo. If they are not yours to use, say so and they get replaced.
- Not shown (unconfirmed in data): "presented at IEEE AIEI", PRISM status, EVA, SOMU, Kannada film.

## 2026-12-15: AI Studio prompt choices (easy to change in docs/new-build/AI-STUDIO-PROMPT.md)
- Lamp replaced by an open laptop on a desk with a glowing terminal screen (same timing as the lamp).
- The man: low-poly figure built from three.js primitives unless AI Studio can load a man GLB; the figure slot in beat 6 uses om-portrait.png.
- Particles keep their motion with a thin stroke sprite instead of dots; insight indicator dots kept as UI.
- "A note from Om" letter modal kept on the About page (not a Notes page).

## 2026-12-16 "ship one main" calls (easy to change)
- Work, Projects and About use the white T12b-9 pages (owner, 2026-12-13: "main /work and /about should look like this white page"). The orange seven-section page is no longer routed. To bring it back at /work, change `work` in `portfolio-site/src/variations/main/pages.tsx`.
- Header fourth link is "Menu" (/menu), as in AMOGHA, instead of "Views".
- No project screenshots exist, so cards show the existing line drawings on dark plates (white-on-light made them invisible). Send screenshots to replace them.
- The hero window shows an index of the five projects; the featured box shows the Constellation Lab plate (static, no fake scrolling screenshot).
- /roadmap is no longer routed (it showed PRISM and IEEE AIEI items, and CLAUDE.md's menu is Home, Work, About). It now shows the white 404. The old page is in git (portfolio-site/src/pages/RoadmapPage.tsx).
- Footer note forms (only on pages using SiteFooter) now open the visitor's mail app addressed to Om, instead of saying "Note received" while sending nothing.
- Open for the owner: the white About/Work pages hide any paragraph that mentions Founder or Cerenetics (filter in pagesContent.ts:24). Say if "Founder at Cerenetics" should show there.
- Open for the owner: portfolio.ts has self-written quotes as showcaseNotes (lines about 1322-1340). Nothing renders them now; remove or confirm.

## 2026-12-16: AMOGHA ditto, all pages
- Home is AMOGHA's page.tsx itself (in `portfolio-site/src/site/pages/Home.tsx`). Grey placeholder boxes stay where AMOGHA has them, captioned with project names, because there are no project screenshots. Send screenshots to fill them.
- Hero lines: "Third-year ISE student at VVCE, Mysuru." and "I like beginning with the friction people have learned to work around." (the second line is from the existing Home copy). Change in Home.tsx.
- Story chapters use the Constellation Lab case study text word for word.
- About cards on Home: Education, Papers ("A few papers are under review. One is accepted at Elsevier and not yet published."), Cerenetics ("Founder at Cerenetics.").
- "Looking for" card removed (no fact for it); its place is "Based in Mysuru, India" with the spiral clock.
- Pill carousel (R3/R4) replaces the grey "featured project" box and pins for 300vh while it steps through 7 projects. If it feels long, change `.featured-monitor-reel .work-stage-outer` height in `src/site/styles/site.css`.
- AMOGHA's 0-to-100 intro counter was not ported (CLAUDE.md's opening is a different pixel intro). Say if you want AMOGHA's.
- The old `src/variations/` and `src/components/` code is no longer used by the app but is not deleted (deleting waits for you).

## 2026-12-25 owner's answers (question sprint)
- Role: AI product engineer, not "full stack". Audience: recruiters. Main action: email. Voice: plain and confident with bold founder lines.
- AMOGHA hero stays; Audienceful structure after it. Off-white, black, blue. Indian richness only on About, decided later (maybe a small Shiva).
- Six projects, Palintrace leads. Cards use hypersaturated designed artwork from prompts, not screenshots.
- Cerenetics is shut down. Papers: accepted ones only; submitted ones are added as they are accepted.
- New inspirations go to version 2; his own UI elements and references are allowed.
- My calls, easy to change: which six projects, card colours, spiral clock, carousel and capsules leave Home, ZenCMD as sixth.

## 2026-12-25 build: my calls, easy to change
- AI tools list and order: Claude Code, Antigravity, Gemini, Claude Haiku (`src/site/home/Tools.tsx`). Om to confirm.
- Story text is in `src/site/home/StoryPills.tsx`. Each chapter stays 2.6 s plus 0.3 s a word.
- Each Palintrace number names its source under the cards. The dialog card shows designed behaviour, not a recorded run.
- The numbered tags stay although the design skills advise against them: they come from the approved Audienceful reference.
- Waiting on Om: six images, paper details, resume, the site's web address (needed for the share image), a small Shiva for About.

## 2026-12-26 rework: my calls, easy to change
- The tool list is `portfolio-site/src/site/data/tools.ts`. It mixes installed apps, stacks from his repos and bookmarked tools; Om to remove any he does not know. If the length changes, change `TOOL_COUNT` in `Home.tsx`.
- Reading topics on About come from sites in his bookmarks (`READS` in `About.tsx`). Om to confirm.
- The portrait and the arch around it left About, because Helin's structure opens with text. Both are in git.
- Ganesha is the gold line drawing from the SOMU website.
- One number per project on the Projects screen (`fact` in `portfolio.ts`), all from his READMEs.
- Story speed: change `N * 85` in `StoryPills.tsx`.
- Added projects (2026-12-26): my pick of six from his public GitHub. Order and text are in `portfolio.ts`; Home still shows the first six (`featured`). Screenshots in `films/shots/` contain the apps' own sample data. Left out: SIH, Enclave, Tact-like private work, coursework and forks.

## 2026-12-26 Projects page: my calls, easy to change
- Which 24 projects follow the main six, and their order: `ORDER` in `portfolio-site/src/site/data/more.ts`. Lines and numbers come from each repo's README or status file.
- 15 films: six full screen, nine inside sections. Nothing appears twice.
- Left out as coursework: Enclave, Atlas Journey, Sluice, UPI demo, steganography, lab repos. Sluice is strong but its README says it began as a lab project.
- FleetGraph (repo SIH-123) shows as "Private code" with no link, because the public repo has a committed `.env` file. I did not open it.
- AI Tribunal says "back at the drawing board" because its own notes say the first version was dropped.
- `vaultdocs.pages.dev` is someone else's app, so VaultDocs has no live link.
- GitHub counts (88 repositories, 2,426 contributions) are typed in by hand in `counts`, read on 2026-12-26.

## 2026-12-26 Projects page, second pass: my calls
- Farm India has no date on the page. He calls it his first website, but its first commit is 3 April 2026 while the site says "Building AI products since 2023". Ask him which year he built it.
- "15 public repositories by others": GitHub's figure, but all 15 belong to one account (AmoghShivaram). Remove the last item of `FACTS` in `Numbers.tsx` if that is not what he means by open source.
- GitHub data is a snapshot in `portfolio-site/src/site/data/github.ts` (2,431 contributions, 371 days, private work included).
- Chapter names and which project sits where: `chapters` in `portfolio-site/src/site/data/more.ts`.

## 2026-12-26 Projects page, third pass: my calls
- The book: title, cover and link are unknown, and he was not sure it was on Gumroad, so the page says only "a digital book, early 2023". This replaces the Farm India year question above.
- Hero background: `portfolio-site/src/site/pages/Hopf.tsx`. Words: `Greeting.tsx`.
- Scroll step timing: `MOVE` and `HOLD` in `portfolio-site/src/site/pages/useSteps.ts`. Overall wheel speed on this page: `virtualScroll` in `shell/LenisGsapSync.tsx`.
- Drawings, one function per project: `portfolio-site/src/site/pages/scenes.ts`. They illustrate the idea; they are not recordings of the product.
- FleetGraph has no entry of its own any more. The count stays at 30 because the book was added.

## 2026-12-26 Main six redrawn: my calls
- Drawings: `portfolio-site/src/site/pages/scenesMain.ts`, one function per project. They act out the idea; they are not recordings of the products.
- Palintrace's fast replays take 0.40 s on screen, the project's own number. The slow first pass is shortened; it does not last 34.12 s.
- The old films and `pages/Film.tsx` are kept but no longer used. Delete them once he is happy.

## 2026-12-26 Tools, story, gold, circle: my calls
- The emulator dials (cores, memory, frame rate, density) are typical settings with made-up example values, not his real ones. (Replaced later that night by four unnumbered rings: `RINGS` in `portfolio-site/src/site/home/ToolsStory.tsx`.)
- No tool count is shown, since he has used far more than the 105 listed. Add missing ones to `data/tools.ts`.
- The founders chapter gives no names or dates. Text: `CHAPTERS` in `StoryPills.tsx`.

## 2026-12-26 Hero, 404, SEO: my calls
- "Best AI engineer" is not claimed anywhere: nobody can check it, and search engines and AI assistants discount self-praise. The pages use "AI engineer" and "AI product engineer" with the evidence. Text: `portfolio-site/src/site/data/seo.ts` and `seoText.ts`.
- agents.txt has no official format; ours is plain advice.
- Build for the real domain with `SITE_URL=https://... npm run build`.

## 2026-12-26 Final pass: my calls
- Card loops: `portfolio-site/src/site/home/cardMotion.ts`, one entry per project (colours, words, drawing).
- About portrait: the engraving was reverted on his review; it is in commit 0fbca77.
- Tools: "I never stopped trying tools." and the line beside it are mine, built from what he told me. Text and speeds: `portfolio-site/src/site/home/ToolsStory.tsx`. Only tools in `data/tools.ts` plus BlueStacks are shown; he can send more names.
- Trishul: my own drawing, `Trishul` in `portfolio-site/src/site/about/Ornament.tsx`.

## 2026-12-26 Big refactor: my calls
- `/lab` on the dev server now has only the Palintrace card (A line, B record) and the trishul colour (A red, B black, C blue, D burnt orange). The rejected window and tools versions are in commit c37890b.
- Window: card colours `SKINS` and clashing backgrounds `GROUNDS` in `portfolio-site/src/site/home/ribbon.ts`; timing `HOLD` and `MOVE` in `FieldScreen.tsx`. The project list became six marks, and the only words left are the front project's name, which links to it.
- Tools: `portfolio-site/src/site/home/ToolsBoard.tsx` (`HOLD`, `SPEED`, `SWELL` for timing, `GRID` for dot fineness, `glow` for colours). The lens version is in commit d8ebcb6.
- Trishul shape: `stops` in `portfolio-site/src/site/about/trishul.ts`. Pill width: `pillWidth` there. Colour: `--kolam` in `about.css`.

## 2026-12-27 Site lines: my calls
- All wording is mine, built only on facts he gave. Closest to interpretation: "The person who walked in is not the one who walked out" (he said "that's how I grew"), "The mind was the first machine." and "Now I need a crew."
- Idea behind them: what can't be undone. Hero line: `opening` in `portfolio-site/src/site/data/portfolio.ts`. Story: `CHAPTERS` in `home/StoryPills.tsx`. Headings: `pages/Home.tsx`, `home/ToolsStory.tsx`, `pages/About.tsx`, `pages/FarmStory.tsx`, `data/more.ts`.
- "Building AI products since 2023." left the hero but stays in llms.txt, and About still says since 2023.

## 2026-12-27 Logo: my calls
- Picked from six drawings: the others were an M cut from a disc, a sideways damaru, a plain M, a damaru in a ring, and this mark in a rounded square. Files: `portfolio-site/public/icon.svg` and `src/site/shell/Mark.tsx` (same drawing, change both).
