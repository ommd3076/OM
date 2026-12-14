# P4 brief: Home bands 6–8 (light, light, dark close) and mobile

Ticket P4 from `docs/new-build/PLAN-2.md` (bands 6–8). Run after P3 is checked live. `CLAUDE.md` rules apply. Do not run git, install packages, open `.env` files, `portfolio-site/data/`, or `.codex/`. Do not save screenshots to disk.

## Goal
After P3's band 5 on `/`, add:
- Band 6, light, tag [05], "College & papers": bento (Education, Papers, Contact).
- Band 7, light, tag [06], "Principles": `CapsuleStack` of the ten benefit items.
- Band 8, dark: "Say hello" band with `GlowButton`, then `SiteFooter` (giant name) with `FooterHelix` placed in it.
- Everything stacks at 390 wide with no horizontal scroll.

## Read first (read-only)
- AMOGHA `src\app\globals.css`: 260-270 (light and dark bands), 399-466 (intro), 1275-1325 (`.cta-band`, `.cta-heading`, `.cta-line`). Not used: the solid `.cta-btn`.
- AMOGHA `src\app\page.tsx`: `data-section="cta"` (Say hello) and `data-section="end"` (footer).
- OM `src\pages\AboutPage.tsx` lines 237-292 (`section#notes`, the bento markup). Read only.
- OM `src\styles\tokens.css` 246-325 (bento grid and card spans), 353-363 (`.footer-helix-wrap` 220x180, canvas 100%).
- OM `src\components\principles\CapsuleStack.tsx` (prop `items`), `src\components\footer\FooterHelix.tsx` (no props).
- P1 files: `src\components\ui\GlowButton.tsx` (props `href`, `size`), `src\components\shell\SiteFooter.tsx`, `src\App.tsx`.

## Files
- EXTEND `portfolio-site/src/pages/HomePage.tsx`: append bands 6–8 after P3's band 5.
- NEW `portfolio-site/src/components/home/CollegeBento.tsx`: copy the bento markup from `AboutPage.tsx` (same classes, same text). Do not import from `AboutPage` and do not edit it.
- NEW `portfolio-site/src/components/home/PrinciplesBand.tsx` (intro plus `CapsuleStack`).
- NEW `portfolio-site/src/components/home/SayHello.tsx`.
- EDIT `portfolio-site/src/components/shell/SiteFooter.tsx`: add `FooterHelix` (see footer below). Nothing else changes.
- EXTEND `portfolio-site/src/styles/amogha.css` (under `.amogha`).

Must not change: `AboutPage.tsx` (its bento and in-page footer stay), `src/components/work/*`, `src/components/principles/*`, `src/components/footer/*`, `src/styles/tokens.css`, `src/data/portfolio.ts` text, `package.json`, `public/om-portrait.png`, git.

## Band 6: `section#college` (light, `#ffffff`)
- Frame: top hairline `rgba(19,19,19,0.08)`; side hairlines at 700px and up, same colour.
- Intro block: padding `40px 20px 48px` below 700px; `60px 50px 80px` at 700px and up. Tag [05]: Inter 12/26, `rgba(19,19,19,0.56)`, tabular-nums. Heading "College & papers": Instrument Serif italic 26/39, `#131313`, margin-top 8px.
- Bento: markup as in `AboutPage` `section#notes`, classes `bento-grid`, `bento-card`, `bento-card--education`, `bento-card--papers`, `bento-card--contact`. Two cards are left, so set education and papers to `grid-column: span 6` at 768px and up, scoped to the Home bento only. Contact stays `span 12`. Do not edit `tokens.css`.
- Education card: heading "Education", body `identity.education`.
- Papers card: heading "Papers", body exactly: "A few papers are under review. One is accepted at Elsevier and not yet published."
- Contact card: heading "Contact", three links in `link-row`: `identity.email` (`mailto:`), `identity.githubUrl`, `identity.linkedinUrl`. External links use `target="_blank" rel="noreferrer"`.
- No portrait on Home (see decisions).

## Band 7: `section#principles` (light)
- Intro block as band 6, tag [06], heading "Principles".
- Caption: `benefits.heading` ("Ten habits behind every system I ship."), Inter 14/21, `rgba(19,19,19,0.56)`, margin-top 8px. Do not use `benefits.summary` on Home.
- Body: `<CapsuleStack items={PORTFOLIO_DATA.benefits.items} />`, unchanged. Wrapper padding `0 20px 80px`, and `0 50px 80px` at 700px and up.

## Band 8: dark close
### Say hello (`section#say-hello`, dark)
- Background `#131313`. Frame top `rgba(255,255,255,0.07)`; side hairlines at 700px and up, same colour.
- `.cta-band`: `min-height: 724px`; flex column, centred on both axes, text centred, padding `48px 20px` (`60px 50px` at 700px and up).
- Heading "Say hello": Instrument Serif italic 26/39, `#ffffff`.
- Line: `identity.toastTitle` ("Building something demanding? Write directly."), Inter 16/24, `rgba(255,255,255,0.56)`, margin-top 12px.
- Button: `<GlowButton size="md" href={"mailto:" + identity.email}>Contact me</GlowButton>` in a wrapper with margin-top 32px. Not AMOGHA's solid `.cta-btn`.

### Footer (`SiteFooter`, dark, P1 file)
- Keep P1's spec exactly: top row, giant name, entrance, pointer glow.
- Add `<FooterHelix />` in a row of its own between the top row and the giant name. Wrapper `.footer-helix-wrap` (220x180, from tokens.css), `margin: 0 auto`, centred. Top row `margin-bottom: 40px` (P1 had 80px). Giant-name clip follows the helix row with 40px above it.
- `FooterHelix` keeps its own canvas, `aria-hidden`, and reduced-motion rule.
- Confirm in `App.tsx` that `SiteFooter` renders on `/` and not on `/about` (P1 rule).

## Mobile 390 (all bands)
- Bento: one column (tokens.css below 768px is `1fr`).
- Capsules: as their component does.
- Say hello: the heading and line wrap inside 20px padding.
- Footer: top row wraps, giant name uses P1's clamp (min 42px), helix 220px wide fits in 350px.
- No horizontal scroll: `document.documentElement.scrollWidth <= clientWidth`.

## Checks (AGY reports measured numbers)
- `npm run typecheck` and `npm run build` (stop the dev server first).
- At 1536x864 and 1536x690: bento card spans (education 6, papers 6, contact 12, at 768px and up); CTA band height 724px; giant name 188px at 1536 wide (P1 expects it); helix canvas 220x180.
- 390 wide: no horizontal scroll; no element whose `getBoundingClientRect().right` exceeds `innerWidth`, except the pointer-glow copy, which is `aria-hidden` and clipped.
- Text: Papers sentence, `toastTitle`, `benefits.heading` and `identity.education` match `portfolio.ts` exactly.
- Frame timing while scrolling bands 6–8 and while hovering the footer name: under 16.7 ms average, no frame over 50 ms.
- Reduced motion emulated: no footer entrance, no pointer glow, no capsule animation beyond its own still state, helix as its own rule says.
- Report what was not checked.

## Decisions (main session logs them in QUESTIONS.md)
1. Portrait left off the Home bento. `CLAUDE.md` says `public/om-portrait.png` appears only on /about. If the owner wants it on Home, he must say so.
2. `CapsuleStack` has orange (`#F5A623`) in its palette. `CLAUDE.md` says orange stays only on `/work`. The component is not changed here. Owner to decide.
3. Bento colours (ultramarine, cream) come from the existing `tokens.css` classes, not AMOGHA white. Kept so Home matches /about.
4. "Say hello" line is `identity.toastTitle`, because the owner gave no line for this band.
5. `FooterHelix` sits in its own row above the giant name. AMOGHA's footer has no visual there, so this is an owner-requested addition.
6. The button is `GlowButton`, not AMOGHA's solid `.cta-btn`.

## Report
Write `C:\ommd3076\Proejcts\OM\docs\briefs\P4-report.md`: files changed, measured numbers, check results, what was not checked, and any conflict with this brief.
