# Brief Q1: Home cleanup, solid blue buttons, big window, tools strip

Plan: `C:\ommd3076\Proejcts\OM\docs\new-build\PLAN-3.md` (order, removals). Rules: `C:\ommd3076\Proejcts\OM\CLAUDE.md`.
Reference, read only: `C:\ommd3076\Proejcts\AMOGHA\src\app\page.tsx` and `C:\ommd3076\Proejcts\AMOGHA\src\app\globals.css`, `src\styles\tokens.css`, `src\components\shell\FloatingNavPill.tsx`.
Report file: `C:\ommd3076\Proejcts\OM\docs\briefs\Q1-report.md`.

## Goal
Home `/` reads, top to bottom: header with a solid blue "Contact me"; hero with a solid blue "See my work" and AMOGHA's big window rising in during the hero scroll; the six-cell tools strip; the "Selected projects" heading with an empty slot for Q2; "Where I am now"; "How a project goes" (Q3 finishes it); college bento; "Say hello" with a solid blue button; footer without the helix. No glow buttons anywhere.

## Files (absolute, under `C:\ommd3076\Proejcts\OM\portfolio-site\src\`)
- DELETE `components\ui\GlowButton.tsx`, and the `/* GlowButton */` block in `styles\amogha.css`. Grep `GlowButton` first; remove only rules that nothing uses.
- EDIT `components\shell\SiteHeader.tsx`: "Contact me" becomes the header pill below, `href={`mailto:${identity.email}`}`.
- EDIT `components\home\HeroFan.tsx`: "See my work" becomes `<a href="#work" className="hero-btn">`. Add the big window (below) inside the hero scene.
- EDIT `pages\HomePage.tsx`: new order (below). Remove the Home imports of FeaturedReel, PrinciplesBand and PillCarousel.
- NEW `components\home\ToolsStrip.tsx`: the six-cell strip.
- EDIT `components\home\StoryPinned.tsx`: delete the `<OrbitalType palette="dark" />` line and its import only.
- EDIT `components\home\SayHello.tsx`: replace GlowButton with `<a className="cta-btn" href={`mailto:${identity.email}`}>Contact me</a>`. Q3 finishes the copy.
- EDIT `components\shell\SiteFooter.tsx`: when `pathname === '/'`, do not render the `FooterHelix` row. Other routes keep it.
- Do NOT delete: CapsuleStack, OrbitalType, FooterHelix, SpiralClock, PillCarousel, DrumStack, CollegeBento, NowBand, FeaturedReel (Q2 deletes it). /about uses several of these.

## Solid blue button (AMOGHA values; `--blue` is `#0062ff`, hover `#0055dd`)
Hero and CTA (AMOGHA `.hero-btn`, `.cta-btn`):
- `display:inline-flex; height:44px; align-items:center; justify-content:center; padding-inline:26px; border-radius:999px;`
- `background-color:#0062ff; color:#ffffff; font:400 16px/24px var(--font-ui); text-decoration:none; box-shadow:none;`
- hover `background-color:#0055dd`. Hero margin-top 32px.
Header (AMOGHA `FloatingNavPill` "Contact me"):
- `height:40px; min-width:105px; padding-inline:22px; border-radius:999px; background:#0062ff; color:#ffffff; font:400 15px/1 var(--font-ui); text-decoration:none; box-shadow:none;`
- hover `#0055dd`, `transition: background-color 200ms`.
Note: PLAN-3 writes the blue as `#0A66FF`. That conflicts with AMOGHA's token. Use `#0062ff`.

## Big window (AMOGHA `.featured-window`, `.hero-window-layer`, `.hero-scene.hero-scene-active`)
Pinned case uses HeroFan's existing `pinned` flag (min-width 900, min-height 600, motion allowed):
- Scene height `calc(100svh - var(--nav-height) + 220svh)`. Stage sticky at `top: var(--nav-height)`, height `calc(100svh - var(--nav-height))`, overflow hidden. Check HeroFan's current value and match it.
- Layer: `position:absolute; inset:0; z-index:5; padding:24px 32px; pointer-events:none;`
- Window: `position:relative; z-index:5; width:min(1100px, calc(100vw - 64px), calc((100svh - 52px - 48px) * 1.6)); aspect-ratio:16/10; padding:24px; border-radius:12px; background:#efefef; border:1px solid #d6d6d6; pointer-events:auto;`
- Motion: use HeroFan's smoothed progress `t` (0 to 1 over 2.2 x vh). Window `translateY = innerHeight * (1 - easeOutQuad(clamp((t - 0.4) / 0.6)))`. This matches AMOGHA's tween from `y: innerHeight` to 0, duration 0.6, power2.out, starting at timeline 0.4. Only `transform` is animated.
Static case (narrow, short, or reduced motion): the window sits in normal flow after the hero copy and cards, centred, padding `64px 32px` (48px 20px below 700px), no transform. Width `min(1100px, 100vw - 64px)` (mobile `100vw - 40px`), 16:10.
Content: `public/projects/featured.png` does not exist yet. Probe it like HeroFan probes `hero-{i}`. If it loads, show it `object-fit:cover` filling the window. Otherwise the window holds a `#F4F4F5` plate with `PORTFOLIO_DATA.showcaseProjects[0].title` in serif italic 400 at `clamp(40px, 5vw, 64px)` / 1.05, and `showcaseProjects[0].subtitle` below at 16px/24px `var(--ink-secondary)`. The 64px cap is a choice (not in AMOGHA); log it in the report.

## Tools strip (AMOGHA section "tools": `.strip-wrap`, `.strip-grid`, `.strip-cell`)
- Section `aria-label="Languages and tools"`, inside `.amogha-frame-light` (or the equivalent frame), with two `frame-marker` spans, left and right.
- Wrap: padding-inline 12px below 700px, 0 at 700px and up.
- Grid: below 700px `repeat(2, minmax(0,1fr))`, row-gap 12px, padding-block 15px. At 700px and up `repeat(6, minmax(0,1fr))`.
- Cell: `display:flex; min-width:0; min-height:120px` (200px at 700px and up); `align-items:center; justify-content:center; padding:16px; text-align:center; font:400 16px/24px var(--font-ui); color:#131313`.
- Borders: below 700px, odd children get `border-right:1px solid rgba(19,19,19,0.08)`. At 700px and up, every cell except the last gets the same border.
- Cell text, in this order: `TypeScript`, `React`, `Three.js`, `Express`, `Vite`, `Tailwind CSS v4`. Each appears in a `stack` array of `PORTFOLIO_DATA.showcaseProjects` in `src\data\portfolio.ts`. Do not use Python (not in the data). Real names carry no underline; AMOGHA underlines only the `.ph` placeholder class.
- This is the strip PLAN-3 calls the marquee. Do NOT port AMOGHA's project-card marquee (section 2). Q2's reel replaces it.

## Home order (`pages\HomePage.tsx`)
1. `<HeroFan />` (hero plus big window)
2. `<ToolsStrip />`
3. `<section id="work" aria-labelledby="heading-work" className="amogha-section scroll-mt-52">`: tag `[01]`, h2 "Selected projects" (existing), caption `PORTFOLIO_DATA.showcaseIntro.summary`, then an EMPTY `<div className="amogha-work-body" />` slot for Q2. No PillCarousel here.
4. `<NowBand />`
5. `<StoryPinned />` (without OrbitalType)
6. `<CollegeBento />`
7. `<SayHello />`
The footer comes from `App.tsx` (`SiteFooter`). Keep `WORK_SLUGS` only if Q2 uses it; otherwise remove it.

## Footer on Home (`SiteFooter.tsx`)
Remove the `amogha-footer-helix-row` div and `FooterHelix` import only when `pathname === '/'`. Keep the giant name, links and glow. Q3 makes the footer exact.
Conflict: the footer is shared, so the helix stays on /work. Note this for the owner.

## Must NOT change
- /about's look or its components: OrbitalType, CapsuleStack, FooterHelix, SpiralClock and PillCarousel stay in use there.
- /work's look. The only change allowed there is the header button (owner asked for the header on all routes).
- Any text in `src\data\portfolio.ts`. Add no facts.
- Packages, `package.json`, git, `.env*`, `portfolio-site\data\`, `.codex\`. Do not save screenshots. Do not run git.
- No orange on Home. Black, white and the one blue pill only. No visible placeholder text (no `.ph` labels on Home).

## Checks
1. Stop any dev server, then run `npm run typecheck` and `npm run build` in `C:\ommd3076\Proejcts\OM\portfolio-site`.
2. `Grep` for `GlowButton` under `portfolio-site\src` must return nothing.
3. On Home, `OrbitalType`, `CapsuleStack`, `FeaturedReel` and `FooterHelix` must not be imported by `HomePage.tsx` or the Home components.
4. Reduced motion (DevTools "prefers-reduced-motion: reduce"): the window is static and no rAF loop runs for it.
5. Animated properties in the window are `transform` only.

## Report
Write `C:\ommd3076\Proejcts\OM\docs\briefs\Q1-report.md` (under 40 lines): files changed, the check results, and any deviation with its reason.

## Decisions from the main session (these override the text above)
- There is no `/work` route in this app; the routes are `/`, `/about`, `/projects/:slug` and 404. Remove FooterHelix from `SiteFooter` entirely (it is used on every route except /about), not only on `/`.
- Blue is `#0062ff` (hover `#0055dd`) everywhere on Home and in the header.
