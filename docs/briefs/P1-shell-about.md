# P1 brief: shell (header, footer, glow button) and /about

Ticket P1 from `docs/new-build/PLAN-2.md`. Owner rules in `CLAUDE.md` apply. Do not change any code outside the files listed here. Do not run git, npm install, or open `.env` files, `portfolio-site/data/`, or `.codex/`. Do not save screenshots to disk.

## Goal
1. Move today's blue page (`src/pages/HomePage.tsx`, all content and timing) to a new `/about` route, unchanged.
2. Add a shared shell on `/`, `/about`, `/projects/:slug` and the 404: AMOGHA's sticky header and AMOGHA's dark footer, with a glow-border button.
3. `/` becomes an empty shell for now: header, an empty `<main>`, footer. P2 fills it.

## Read first (read-only)
- `C:\ommd3076\Proejcts\AMOGHA\src\components\shell\FloatingNavPill.tsx` (header markup and classes)
- `C:\ommd3076\Proejcts\AMOGHA\src\app\page.tsx` lines 1420-1500 (footer markup)
- `C:\ommd3076\Proejcts\AMOGHA\src\app\globals.css` lines 297-340 (frame hairlines), 387-400 (`.ph`), 1332-1460 (footer CSS, pointer glow masks)
- `C:\ommd3076\Proejcts\AMOGHA\src\styles\tokens.css` (colours, nav height, easing)
- Button reference: `C:\ommd3076\Proejcts\OM\refs\Screenshot 2026-12-12 072402.png`

## Files
- NEW `portfolio-site/src/pages/AboutPage.tsx`: exact copy of the current `HomePage.tsx`, with the function renamed `AboutPage`. Nothing else changes.
- REWRITE `portfolio-site/src/pages/HomePage.tsx`: returns only `<main className="amogha-home" />`.
- EDIT `portfolio-site/src/App.tsx`: import `./styles/amogha.css`; wrap everything in `<div className="amogha">`; render `<SiteHeader />`, then the routes, then `<SiteFooter />`. Routes: `/` HomePage, `/about` AboutPage, `/projects/:slug` ProjectDetail, `*` NotFound. Keep the existing `startLenis` effect.
- NEW `portfolio-site/src/components/ui/GlowButton.tsx`
- NEW `portfolio-site/src/components/shell/SiteHeader.tsx`
- NEW `portfolio-site/src/components/shell/SiteFooter.tsx`
- NEW `portfolio-site/src/styles/amogha.css` (every rule scoped under `.amogha`)
- COPY (file copy only, no install): `C:\ommd3076\Proejcts\AMOGHA\node_modules\@fontsource-variable\inter\files\inter-latin-wght-normal.woff2` to `portfolio-site\public\fonts\inter-latin-wght-normal.woff2`. AMOGHA's UI font is Inter, and OM has no Inter installed.

Must not change: `src/styles/tokens.css` (the `:root` palette stays cream and ultramarine for /about and /work), `src/components/work/*`, `src/data/portfolio.ts` text, `package.json`, `package-lock.json`, `public/om-portrait.png`, `server/`.

## Tokens (scoped to `.amogha`, measured from AMOGHA)
- Light surface `#ffffff`. Dark surface `#131313` (AMOGHA `--bg-dark`). Use `#131313`, not the `#0B0B0B` in PLAN-2; the code is the source.
- Ink `#131313`. Secondary ink `rgba(19,19,19,0.56)`. Blue `#0062ff`, hover `#0055dd` (not used by the shell, which uses GlowButton).
- Dark-band text `#ffffff`; dark secondary `rgba(255,255,255,0.56)`. Dark hairline `rgba(255,255,255,0.07)`. Dark footer top rule `rgba(255,255,255,0.14)`. Light hairline `rgba(19,19,19,0.08)`.
- Ease `cubic-bezier(0.16,1,0.3,1)`.
- Fonts: UI `'Inter AMOGHA'` (`@font-face`, `src: url('/fonts/inter-latin-wght-normal.woff2')`, weight 100 900, `font-display: swap`). Serif `'Instrument Serif'`, already loaded in `src/main.tsx` at 400 normal and italic.

## SiteHeader (`.amogha-header`)
- `position: sticky; top: 0; z-index: 40; height: 52px; background: #ffffff; color: #131313; width: 100%`.
- Inner: `max-width: 1320px; margin-inline: auto; height: 52px; padding-inline: 20px` (`32px` at 700px and up). `display: grid; grid-template-columns: 1fr auto 1fr; align-items: center`.
- Left: name link to `/`, text `PORTFOLIO_DATA.identity.fullName`. Inter 16px / 24px, weight 400, no underline, `white-space: nowrap`.
- Centre: links Home `/`, Work `/#work`, About `/about`. Inter 15px / 1.4, weight 400, colour `rgba(19,19,19,0.56)`. Hover and focus-visible: `#131313`. Current page (`/` exact, `/about` exact): `#131313` and `aria-current="page"`. Flex row, gap 32px. Hidden below 700px (`display: none`).
- Right: `<GlowButton size="sm" href={"mailto:" + identity.email}>Contact me</GlowButton>`, justified to the end.
- Below 700px the header is just name left and button right. Do not add a menu.

## GlowButton (`src/components/ui/GlowButton.tsx`)
- Props: `to?: string` (renders react-router `Link`) or `href?: string` (renders `<a>`), `size?: 'sm' | 'md'` (default `md`), `children`.
- Markup: `<a|Link class="glow-btn glow-btn--{size}"><span class="glow-btn__fill">{children}</span></a|Link>`.
- Outer `.glow-btn`: `position: relative; display: inline-flex; isolation: isolate; border-radius: 999px; padding: 1px; background: linear-gradient(90deg, #0062ff 0%, #7c3aed 30%, #f5a623 60%, #22c55e 85%, #0062ff 100%); text-decoration: none`. This 1px gradient is the thin rainbow edge.
- Glow `.glow-btn::after`: `content: ''; position: absolute; inset: -8px; border-radius: inherit; background: inherit; filter: blur(14px); opacity: 0.35; z-index: -1; pointer-events: none; transition: opacity 300ms cubic-bezier(0.16,1,0.3,1)`. On `:hover` and `:focus-visible`: `opacity: 0.9`.
- Fill `.glow-btn__fill`: `display: inline-flex; align-items: center; justify-content: center; height: 100%; border-radius: 999px; background: #0b0b0b; color: #ffffff; font: 400 16px/24px 'Inter AMOGHA'; white-space: nowrap; padding: 0 25px`.
- Sizes: `--md` height 44px. `--sm` height 40px, min-width 105px, label 15px, padding `0 21px`.
- Reduced motion (`prefers-reduced-motion: reduce`): `.glow-btn::after { transition: none }`. The glow stays at its rest opacity.
- No icon and no sparkle. The reference has a sparkle, but the owner did not ask for one.

## SiteFooter (`.amogha-footer`), dark
- `background: #131313; color: #ffffff`. At 700px and up, a `.amogha-frame` with 1px hairlines at left and right edges, colour `rgba(255,255,255,0.07)`, inside a 1320px container, and a top rule `rgba(255,255,255,0.14)`.
- Inner: `padding: 80px 20px 0`; at 700px and up `120px 32px 0`.
- Top row: flex, wrap, `justify-content: space-between`, `align-items: baseline`, gap 24px, `margin-bottom: 80px`. Inter 14px / 20px, colour `rgba(255,255,255,0.56)`.
  - Left: `identity.copyrightLine` (it already reads "© 2026 Om M Doddamani · Mysuru, India").
  - Right: from `identity.footerProfileLinks`, only GitHub, LinkedIn and Email (drop Cerenetics). External links open in a new tab with `rel="noreferrer"`. Hover: underline, `text-underline-offset: 4px`, colour `#ffffff`.
- Giant name: `.amogha-giant-clip { overflow-x: clip }`, containing a `<p class="amogha-giant">{identity.fullName}</p>`. Instrument Serif italic 400; `font-size: clamp(42px, 12.4vw, 188px)`; `line-height: 1.3`; `letter-spacing: -0.02em`; `color: #ffffff`; `text-align: center`; `white-space: nowrap`; `padding: 0.1em 0.08em 0.3em`; `display: block; width: 100%`.
- Entrance: once, when the name's top reaches 92% of the viewport height (IntersectionObserver with `rootMargin: '0px 0px -8% 0px'`). `transform: translateY(40%)` to `translateY(0)` over 850ms `cubic-bezier(0.16,1,0.3,1)`. No GSAP (not installed). Reduced motion: no entrance.
- Pointer glow (desktop, hover-capable pointers only): a second copy of the name, `aria-hidden`, colour `#0062ff`, with the three radial mask gradients copied exactly from AMOGHA `globals.css` lines 1414-1427 (`.end-glow`). Its opacity rises toward 1 while the pointer is over the name and falls to 0 after it leaves. Per frame, position lerps toward the pointer by factor `1 - (1 - 0.12)^(dt*60)`, and opacity by `1 - (1 - 0.1)^(dt*60)`. Only `transform` and `opacity` change. Letters stay still: the inner text is counter-transformed by `scale(1/s)` as AMOGHA does. Stop the rAF loop when it settles. Touch (`hover: none`) and reduced motion: no pointer glow; reduced motion shows the static glow at `rgba(0,98,255,0.18)` with no mask.

## Checks (AGY reports measured numbers in its report file)
- `npm run typecheck` and `npm run build`. Stop the dev server first.
- At 1536x864, 1536x690 and 390 wide: header height is 52px; header stays at `top: 0` after scrolling 600px; footer name reaches 188px at 1536 wide; no horizontal scroll (`document.documentElement.scrollWidth <= clientWidth`) at 390.
- `/about` renders the same content as before. `AboutPage.tsx` differs from the old `HomePage.tsx` only by the function name.
- Glow hover transition is 300ms (check computed style).
- Reduced motion emulated: no glow transition, no entrance, no pointer glow.
- Frame timing while the pointer moves over the footer name: under 16.7ms per frame on average.
- Report what was not checked.

## Decisions taken (main session logs them in QUESTIONS.md)
1. Header links hidden below 700px, as in AMOGHA. No mobile menu is specified.
2. `/about` keeps its own in-page footer (FooterHelix section) unchanged. `SiteFooter` renders below it, so `/about` has two footers. Do not remove the in-page one. Report it with a screenshot.
3. Inter is copied from AMOGHA's node_modules. If the owner rejects it, the fallback is Geist Variable, which is installed.
4. Dark surface is `#131313` from AMOGHA code, not the `#0B0B0B` in PLAN-2.

## Report
Write `C:\ommd3076\Proejcts\OM\docs\briefs\P1-report.md`: files changed, measured numbers, check results, what was not checked, and any conflict with this brief. Do not change the decisions above silently.

## Decision from the main session
- `/about` keeps its own footer section (with the footer helix) and does NOT render `SiteFooter`, so there is only one footer. All other routes render `SiteFooter`.
- Dark band colour: use AMOGHA's `#131313`.
