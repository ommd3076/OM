# P2 brief: Home bands 1 and 2 (hero with fanned cards, Selected projects)

Ticket P2 from `docs/new-build/PLAN-2.md`. Owner rules in `CLAUDE.md` apply (Home is an exact replica of AMOGHA's white-and-blue landing page). Run after P1 is checked live. Do not change code outside the files listed. Do not run git, npm install, or open `.env` files, `portfolio-site/data/`, or `.codex/`. Do not save screenshots to disk.

## Goal
Fill `/` (the empty `<main>` from P1) with two bands, ported from AMOGHA:
1. Hero: "Om M Doddamani", two real lines, a GlowButton, five fanned cards that rise on scroll.
2. Selected projects (`#work`): AMOGHA heading style and the existing drum (`PillCarousel`, which renders `DrumStack`).

## Read first (read-only)
- `C:\ommd3076\Proejcts\AMOGHA\src\app\page.tsx` lines 843-932 (hero markup), 966-1010 (Selected projects markup), and the scroll effect lines 195-260 and 236-324.
- `C:\ommd3076\Proejcts\AMOGHA\src\app\globals.css` lines 260-300 (bands, frame), 399-470 (intro block), 472-720 (hero, cards, keyframes), 1275-1300 (CTA type for reference only).
- Tokens: `C:\ommd3076\Proejcts\AMOGHA\src\styles\tokens.css`.
- P1 files: `src/components/ui/GlowButton.tsx`, `src/styles/amogha.css`.

## Files
- REWRITE `portfolio-site/src/pages/HomePage.tsx`: keep the P1 shell (header and footer are in App). Render `<main>` with `<section id="hero">` and `<section id="work">`.
- NEW `portfolio-site/src/components/home/HeroFan.tsx` (hero section, card fan, scroll driver)
- EXTEND `portfolio-site/src/styles/amogha.css` (hero and intro rules, all scoped under `.amogha`)
- Public folder `portfolio-site/public/projects/` (the owner will add `hero-1` to `hero-5` later; do not create images)

Must not change: `AboutPage.tsx`, `src/components/work/*` (PillCarousel and DrumStack keep their look and props), `src/data/portfolio.ts`, `src/styles/tokens.css`, `package.json`, git, packages.

## Data (no new copy)
- Hero lines: `PORTFOLIO_DATA.hero.headlineLines` (two strings: "Instruments built" and "to solve harder problems."). Render each in its own block.
- Name: `PORTFOLIO_DATA.identity.fullName` split on the first space: "Om" on line one, "M Doddamani" as the second part (AMOGHA's `firstName` and `lastName` split).
- Button: GlowButton, label "See my work", `href="#work"`.
- Cards: the first five of `PORTFOLIO_DATA.showcaseProjects` (order: Constellation Lab, Costellar (AstroFA), RuleCanvas, Super Harness, Meridian Folio). Card i (i = 1..5) uses `showcaseProjects[i-1]`.
- Section heading: "Selected projects" (owner wording, not `showcaseIntro.heading`). Caption: `PORTFOLIO_DATA.showcaseIntro.summary`, clamped to two lines.
- Tag: "[01]".

## Band 1: hero (`section#hero`, `aria-label="Introduction"`, `.amogha-hero`)
- Background `#ffffff`. `.frame.frame-hero` with no top border. At 700px and up, 1px side hairlines (`rgba(19,19,19,0.08)`) that fade in from the top (mask `linear-gradient(transparent, black 20%)`). Container max-width 1320px.
- `.hero-canvas`: `position: relative; display: flex; flex-direction: column; align-items: center; min-height: max(600px, calc(100svh - 52px)); padding-inline: 20px` (`32px` at 700px and up); `overflow: hidden`.
- Name (h1): Instrument Serif italic 400; `margin-top: 64px`, `font-size: 64px`, `line-height: 1`, centred, colour `#131313`. At 700px and up: `margin-top: 80px`, `font-size: clamp(72px, 12.2vw, 112px)`, `line-height: 1.05`, `white-space: nowrap`, and the second part sits inline. Below 700px the second part is its own line.
- Lines: `<p>` with `margin-top: 16px; max-width: 560px; margin-inline: auto; font: 400 17px/26px 'Inter AMOGHA'; color: rgba(19,19,19,0.56)`. At 700px and up: `margin-top: 24px; font-size: 19px; line-height: 27.55px`. Each line is a block span.
- Button: GlowButton md, `margin-top: 32px`.
- Entrance (CSS, not scroll): name fades up 600ms `cubic-bezier(0.16,1,0.3,1)` delay 0ms; lines delay 80ms; button delay 160ms. Keyframe `heroFadeUp`: opacity 0 to 1, translateY 16px to 0. Use `both` fill.

## Fanned cards
- Five tracks, each absolutely positioned inside `.hero-canvas`. Track k = i - 3 (k from -2 to 2). Card 3 is the centre (k = 0).
- Desktop (700px and up): `top` is 418px for k=0, 478px for |k|=1, 538px for |k|=2. Width `min(248px, (100vw - 88px) / 5)`. `left: calc(50% + k * (width + 14px) - width / 2)`. Height 570px.
- Mobile (below 700px): `top` is 388px / 448px / 508px. Width 150px. `left: calc(50% + k * 162px - 75px)`. Height 570px.
- Z-index: 3 (k=0), 2 (|k|=1), 1 (|k|=2).
- Inner `.amogha-card`: `width: 100%; height: 100%; border-radius: 12px; background: #f5f5f5; border: 1px solid #e4e4e4; overflow: hidden`. Rise keyframe `heroCardRise` (opacity 0 to 1, translateY 80px to 0), 800ms `cubic-bezier(0.16,1,0.3,1)`, `both`, delay 300ms (k=0), 390ms (|k|=1), 480ms (|k|=2).
- Image: if `/projects/hero-{i}.png`, then `.jpg`, then `.webp` loads, show it with `object-fit: cover; width: 100%; height: 100%`, alt = project title. Try in that order at mount with `new Image()`. Until one loads, show the fallback.
- Fallback (no image): the project title in Instrument Serif italic, 34px / 1.05, colour `#131313`, padding 20px, top-left aligned, on the `#f5f5f5` card. Never a grey box, never the word "screenshot", never the caption placeholder.
- AMOGHA's small captions are not used.

## Scroll driver (desktop, hover-capable, no reduced motion; min-width 900px and min-height 600px)
- Scene wrapper `.hero-scene` height: `(100svh - 52px) + 220svh`. The stage is `position: sticky; top: 52px; height: calc(100svh - 52px); overflow: hidden`. The canvas becomes `position: absolute; inset: 0`.
- No GSAP. GSAP is not installed in `portfolio-site` (no `gsap` in package.json or node_modules), and packages are not installed by AGY. Use a window scroll listener plus `requestAnimationFrame`.
- Raw progress: `p = clamp((scrollY - (sceneTop - 52)) / (2.2 * innerHeight), 0, 1)`, where `sceneTop` is the scene's document top.
- Smoothing (AMOGHA scrub 1.2): each frame, `t += (p - t) * (1 - Math.exp(-dt / 1.2))`, with dt in seconds.
- Timeline T = t (length 1.0). Easing helpers: `in2(x) = x*x`; `out2(x) = 1-(1-x)^2`; `inOut2(x) = x<0.5 ? 2x*x : 1-(-2x+2)^2/2`. All clamped to 0..1.
- Hero text (name, lines, button wrapper): `opacity = 1 - clamp(T/0.35)`; `translateY = -24px * clamp(T/0.35)`. Linear.
- Track k: `translate3d(k * 0.12 * innerWidth * inOut2(clamp(T/0.6)), sink, 0) rotate(k * 4 * inOut2(clamp(T/0.6)) deg)`, where `sink = 640px * in2(clamp((T - s_k) / 0.45))` and `s_k = 0.45` for k=0, `0.30` for |k|=1, `0.15` for |k|=2.
- Featured window from AMOGHA is not ported. It was a screenshot placeholder with no content.
- Write transforms only; never change layout properties per frame. Set `will-change: transform` only while the scene is active.
- Below 900px or below 600px tall, or reduced motion: no scene, no scroll driver, cards static at their positions, text static, only the entrance keyframes (which the reduced-motion rule below removes).

## Reduced motion
- `prefers-reduced-motion: reduce`: no entrance, no rise, no scroll driver, no rAF loop. Everything is at its final state.

## Band 2: Selected projects (`section#work`, `scroll-mt-[52px]`, `.amogha-section`)
- Background `#ffffff`. Frame as band 1 with the 1px side hairlines.
- `.intro-block`: padding `40px 20px 48px` (below 700px); `60px 50px 80px` (700px and up).
- Tag "[01]": Inter 12px / 26px, `tabular-nums`, colour `rgba(19,19,19,0.56)`, block.
- Heading "Selected projects": Instrument Serif italic 400, 26px / 39px, `margin-top: 8px`, colour `#131313`.
- Caption: `showcaseIntro.summary`, Inter 14px / 21px, `margin-top: 8px`, colour `rgba(19,19,19,0.56)`, max two lines.
- Body: `<PillCarousel projects={workProjects} />` with the five projects above. Keep PillCarousel's own drum (`DrumStack`) unchanged. Its state (activeIndex, direction, hasInteracted) lives in PillCarousel, so do not refactor it to pass state from outside.
- Dropped from AMOGHA: the "All projects" link. OM has no `/projects` index route. Also dropped: the AMOGHA "Languages and tools" strip (band at about line 935). `portfolio.ts` has no languages or tools list, so it holds no real content.

## Checks
- `npm run typecheck` and `npm run build` (stop the dev server first).
- Measure at 1536x864 and 1536x690: canvas height, name font size (expected 112px at 1536 wide), card positions for k = -2..2 (`top` 418 / 478 / 538, width 248), card centre x.
- Frame timing during a scripted scroll through the hero scene (scrollY from `sceneTop - 52` to the end): average under 16.7ms per frame, no frame over 50ms.
- No horizontal scroll at 390 (`scrollWidth <= clientWidth`). Cards overflow only inside `.hero-canvas`, which clips them.
- Reduced motion emulated: no transforms on tracks, no entrance animation, text and cards at final positions.
- Fallback: with no `public/projects/hero-*` files, each card shows its project title in serif, and no "screenshot" text appears in the DOM (`document.body.innerText` must not contain "screenshot").
- Confirm `/projects/hero-1.png` is served as a static file (the Node server in `server/index.mjs` falls back to `index.html` for missing files; a missing image should give a 404 for the image request, not the page).
- Report what was not checked.

## Decisions taken (main session logs them in QUESTIONS.md)
1. Card order: card 3 is the centre (k=0), so `hero-3` is the centre image.
2. GSAP is not used. The scroll mapping is ported by hand, with the same timings.
3. Featured window and the tools strip are dropped (see above).
4. Fallback card type: serif title, 34px, as described. Owner may change it when the screenshots arrive.

## Must not
- No new copy. Only `portfolio.ts` text and the labels "See my work" and "Selected projects" and "[01]".
- No change to PillCarousel or DrumStack visuals. No change to `AboutPage.tsx`.
- No placeholders, no grey boxes, no "screenshot" text.

## Report
Write `C:\ommd3076\Proejcts\OM\docs\briefs\P2-report.md`: files changed, measured numbers, check results, what was not checked, and any conflict with this brief. Do not change the decisions above silently.
