# N1 Foundation Report

## Files deleted

- `src/components/` (whole folder):
  - `src/components/about/AboutPortrait.tsx`
  - `src/components/about/PortraitShimmer.tsx`
  - `src/components/home/BenefitsSection.tsx`
  - `src/components/home/EstimateSection.tsx`
  - `src/components/home/FaqSection.tsx`
  - `src/components/home/FocusTicketSection.tsx`
  - `src/components/home/HeroSection.tsx`
  - `src/components/home/IdeSection.tsx`
  - `src/components/home/ShowcaseSection.tsx`
  - `src/components/layout/Layout.tsx`
  - `src/components/layout/PageMinimap.tsx`
  - `src/components/layout/ReadmeDialog.tsx`
  - `src/components/layout/SiteFooter.tsx`
  - `src/components/layout/SiteHeader.tsx`
  - `src/components/menu/MenuHomeAccent.tsx`
  - `src/components/menu/MenuPill.tsx`
  - `src/components/menu/MenuRows.tsx`
  - `src/components/menu/menuPixels.ts`
  - `src/components/menu/menuPrefs.ts`
  - `src/components/menu/menuSound.ts`
  - `src/components/opening/HomeOpening.tsx`
  - `src/components/ui/AsciiCanvas.tsx`
  - `src/components/ui/AsciiTable.tsx`
  - `src/components/ui/Icons.tsx`
  - `src/components/ui/OdometerText.tsx`
  - `src/components/ui/RailToc.tsx`
  - `src/components/ui/SpiralCanvas.tsx`
  - `src/components/ui/SplitPillButton.tsx`
  - `src/components/ui/StatusDot.tsx`
  - `src/components/ui/TicketCard.tsx`
- `src/pages/AboutPage.tsx`
- `src/pages/MenuPage.tsx`
- `src/pages/NotFoundPage.tsx`
- `src/pages/ProjectDetailPage.tsx`
- `src/pages/ProjectsPage.tsx`
- `src/pages/RoadmapPage.tsx`
- `src/pages/WorkPage.tsx`
- `src/lib/highlight.ts`
- `src/styles/about.css`
- `src/styles/menu.css`
- `e2e/` (whole folder)
- `DESIGN_SPEC.md`

## Files created

- `src/styles/grain.css` — Fixed full-page CSS-only noise grain overlay at 3.5% opacity (`pointer-events: none`).
- `src/lib/lenis.ts` — Lenis smooth-scroll initializer (`startLenis`) and cleanup (`stopLenis`) that respects `prefers-reduced-motion: reduce`.
- `src/pages/ProjectDetail.tsx` — Case study detail view for `/projects/:slug`, falling back to `NotFound` when no slug matches.
- `src/pages/NotFound.tsx` — 404 view rendering `PORTFOLIO_DATA.notFound` and its recovery links.

## Files changed

- `src/data/portfolio.ts` — Updated display occurrences of `CSE` / `Computer Science` to `ISE` / `Information Science` and removed the period from `Om M.` / `OM M.` (leaving line 402 untouched).
- `index.html` — Updated `<title>` and meta description to `Om M Doddamani` and `ISE`.
- `src/styles/tokens.css` — Rewrote with CSS custom properties for palette, Instrument Serif / Geist / Geist Mono fonts, layout widths, type sizes, and static section primitives (no Tailwind, no CSS motion).
- `src/main.tsx` — Added `@fontsource/instrument-serif/400.css` and `./styles/grain.css`, and removed Manrope and Newsreader imports.
- `src/App.tsx` — Rewrote to mount `/`, `/projects/:slug`, and `*` routes and manage Lenis lifecycle.
- `src/pages/HomePage.tsx` — Rewrote as the static six-section foundation (`hero`, `about`, `work`, `principles`, `notes`, `footer`), Section 0 placeholder, numbered section markers (`01`–`06`), and static lower-left dot progress rail.

## Check results

- `npm run typecheck`: **PASS** (`tsc --noEmit` exited with code 0).
- `npm run build`: **PASS** (`tsc --noEmit && vite build` exited with code 0; built 34 modules into `dist/` in 354 ms).
- `src/data/portfolio.ts` text search (`CSE|Computer Science|Om M\.`): **PASS** (only line 402 `TODO_FIELDS.endorsements` reason remains).
- Browser route check (`/`, `/projects/constellation-lab`, `/nope`): **NOT RUN** (see below).
- 390px horizontal overflow check (`/` and `/projects/constellation-lab`): **NOT RUN** (see below).

## Anything you could not do, and why

- **Live browser route & 390px overflow checks:** The `browser` subagent could not connect to Chrome via `chrome_devtools` MCP because `C:\Users\ommd3\AppData\Local\Google\Chrome\User Data\DevToolsActivePort` was not found (Chrome remote debugging was not enabled). `npm run dev` started cleanly on `http://localhost:5173/`, and was stopped after the connection failure.
