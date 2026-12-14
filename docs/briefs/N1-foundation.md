# Build brief N1 - Foundation

Project root: `C:\ommd3076\Proejcts\OM\portfolio-site\` (all paths below are relative to it unless absolute).
Source of truth: `C:\ommd3076\Proejcts\OM\docs\new-build\PLAN.md` (ticket N1) and `REFERENCE-STUDY.md`.

## 1. Goal

Clear the old Cerenetics-era pages, components and e2e tests, and leave a clean base with design tokens, grain, Lenis smooth scroll, three routes, and a static (no motion) home page made of six sections that use only real text from `src/data/portfolio.ts`.
The data file gets two display fixes only: CSE becomes ISE, and "Om M." becomes "Om M" (no period).

## 2. Delete list

Delete these exact paths. Nothing else under `src/components/`, `src/pages/`, `src/hooks/`, `src/lib/`, `src/styles/` is kept except as stated in section 4.

Whole folder (delete the folder and everything in it): `src/components/`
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

Pages (old versions; `src/pages/HomePage.tsx` is kept and rewritten, see section 4):
- `src/pages/AboutPage.tsx`
- `src/pages/MenuPage.tsx`
- `src/pages/NotFoundPage.tsx`
- `src/pages/ProjectDetailPage.tsx`
- `src/pages/ProjectsPage.tsx`
- `src/pages/RoadmapPage.tsx`
- `src/pages/WorkPage.tsx`

Lib and styles:
- `src/lib/highlight.ts`
- `src/styles/about.css`
- `src/styles/menu.css`

Other:
- `e2e/` (whole folder)
- `DESIGN_SPEC.md`

## 3. Data fixes in `src/data/portfolio.ts` (only this file)

Change only the strings listed here. Do not change any other fact, URL, number or wording.

CSE to ISE, and "Computer Science and Engineering" to "Information Science and Engineering":
- line 419: `Third-year CSE student at ...` gives `ISE`
- line 428: `VVCE · CSE YEAR 03` gives `VVCE · ISE YEAR 03`
- line 480: `a third-year Computer Science and Engineering student` gives `Information Science and Engineering`
- line 488: `Third-year CSE student at VVCE Mysuru` gives `ISE`
- line 498: `Third-year CSE student at VVCE Mysuru` gives `ISE`
- line 1337: `3RD YEAR CSE, VVCE MYSURU` gives `3RD YEAR ISE, VVCE MYSURU`
- line 1378: `Year CSE · VVCE Mysuru` gives `Year ISE · VVCE Mysuru`
- line 1801: `Computer Science & Engineering` gives `Information Science & Engineering` (keep the ampersand)
- line 1805: `3rd Year CSE · VVCE, Mysuru` gives `3rd Year ISE · VVCE, Mysuru`
- line 1815: `a third-year Computer Science and Engineering student` gives `Information Science and Engineering`

"Om M." to "Om M" (display strings, mixed case, period removed):
- line 415: `fullName: 'Om M. Doddamani'` gives `'Om M Doddamani'`
- line 480: `I am Om M. Doddamani` gives `I am Om M Doddamani`
- line 491: `copyrightLine` gives `© 2026 Om M Doddamani · Mysuru, India`
- line 1767: `Startup founded by Om M. Doddamani` gives `Startup founded by Om M Doddamani`
- line 1803: `{ key: 'NAME', value: 'Om M. Doddamani' }` gives `'Om M Doddamani'`

Also change (owner rule: the name never has a period after M, in any case):
- Uppercase `OM M. DODDAMANI` at lines 416, 426, 458, 495, 1336 and 1799 becomes `OM M DODDAMANI`.
- Leave line 402 alone (an internal TODO note, not shown).
- `index.html`: in the `<title>` and the meta description, "Om M." becomes "Om M" and "CSE" becomes "ISE". Change nothing else in that file.

## 4. Files to create or rewrite

- `src/styles/tokens.css` (rewrite; the file exists). CSS custom properties only, no Tailwind imports.
  - Colours: `--cream: #FEF1D0` (ground), `--ultramarine: #1C1C8C`, `--cobalt: #2348D8`, `--orange: #F5A623`, `--ink: #0E0E2C` (body text).
  - Display font: Instrument Serif. Text font: Geist. Label font: Geist Mono. Use the installed `@fontsource` packages (imported in `src/main.tsx`).
  - Spacing and size tokens for the values in section 5.
- `src/styles/grain.css` (new). A fixed full-page overlay with a CSS-only noise texture at 3 to 4% opacity, on the cream ground, `pointer-events: none`. Imported from `src/main.tsx`.
- `src/lib/lenis.ts` (new). Creates a Lenis smooth-scroll instance and runs its RAF loop. Returns `null` and does nothing when `window.matchMedia('(prefers-reduced-motion: reduce)').matches` is true. Export a `startLenis()` that returns the instance or `null`, and a `stop` path that calls `destroy()`. Lenis is already in `package.json`; do not install it.
- `src/App.tsx` (rewrite). Routes exactly:
  - `/` renders `Home`
  - `/projects/:slug` renders `ProjectDetail`
  - `*` renders `NotFound`
  Start Lenis in a `useEffect` and destroy it on unmount. Keep a document title per route: home uses `identity.fullName` and `identity.roleHeadline`; project uses the case study `title`; not-found uses `identity.fullName`.
- `src/pages/HomePage.tsx` (rewrite, same file name). It renders the sections below in order.
- `src/pages/ProjectDetail.tsx` (new). Reads `slug` from `useParams`, finds the entry in `PORTFOLIO_DATA.caseStudies` by `slug`, and renders `title`, `deck`, `role`, `statusLabel`, `stack`, each section's `heading` and `paragraphs`, and links `repoUrl` and `liveUrl` only when they are not null. If there is no match, render the same content as `NotFound`.
- `src/pages/NotFound.tsx` (new). Renders `PORTFOLIO_DATA.notFound` (`code`, `heading`, `summary`) and the `recoveryLinks` as links.
- `src/main.tsx` (edit). Keep the Geist, Geist Mono and Instrument Serif imports. Make sure the Instrument Serif regular 400 CSS is imported (the current file imports only 400-italic). Remove the Manrope and Newsreader imports (the packages stay installed). Import `./styles/grain.css`.

Home page sections (IDs and content; the text comes only from `src/data/portfolio.ts`):
- Section 0 (opening): a placeholder that renders nothing yet. Keep the slot in the code as a comment or empty component.
- `<section id="hero">`, numbered marker `01`. Name from `identity.fullName`. Small caps line from `identity.roleHeadline`. Paragraph from `hero.summary`. Scroll cue from `hero.scrollCue`. The name is the large serif element (section 5).
- `<section id="about">`, marker `02`. From `PORTFOLIO_DATA.about`: `eyebrow`, `title`, `deck`, and the `sections` headings and paragraphs as they are in the data.
- `<section id="work">`, marker `03`. Heading and summary from `showcaseIntro`. Five cards for the slugs `constellation-lab`, `costellar`, `rulecanvas`, `super-harness`, `meridian-folio`, taken from `showcaseProjects` (title, subtitle, previewSummary, stack). Each card links to `/projects/<slug>`. Static list, no carousel yet.
- `<section id="principles">`, marker `04`. Heading and summary from `benefits`. Ten items from `benefits.items` (index, title, description). Static stacked list, no capsules yet.
- `<section id="notes">`, marker `05`. Education from `identity.education`. The portrait `/om-portrait.png` (from `public/`, with alt text "Portrait of Om M Doddamani"). Contact: `identity.email` as a mailto link, `githubUrl`, `linkedinUrl`. Papers status, with this exact owner-confirmed wording and nothing more: "A few papers are under review. One is accepted at Elsevier and not yet published." Do not name any paper or venue.
- `<section id="footer">`, marker `06`. `identity.fullName`, `footerBio`, `copyrightLine`, and `footerProfileLinks` (GitHub, LinkedIn, Email, Cerenetics). The Cerenetics link goes to `/projects/cerenetics`, which is a real slug in the data.

Shared elements:
- A numbered circle marker (01 to 06) at the top of each section. A circle, static, Geist Mono label.
- A fixed dot progress rail at the lower left with six dots, one per section, each a link to its `#id`. Static. No scroll tracking yet.

Must not invent text. If a piece of text is not in `portfolio.ts`, leave the piece out.

## 5. Exact sizes

- Content max width: 1240px, centred.
- Side padding: 24px below 768px wide, 48px at 768px and above.
- Hero name: `font-size: clamp(56px, 9vw, 152px); line-height: 0.95;` Instrument Serif.
- Small caps labels: 11px, Geist Mono, letter-spacing 0.12em, uppercase.
- Body text: 18px font-size, 28px line-height, Geist, colour ink.
- Section vertical padding: 160px at 768px and above, 96px below 768px.

## 6. Must not

- Install or remove any package. Do not edit `package.json` or `package-lock.json`.
- Run `git` of any kind.
- Open any `.env` file (this includes `.env.local`).
- Read, write or delete anything under `portfolio-site/data/` or under `.codex/`.
- Save screenshots or any image files to disk. Look at pages in the browser only.
- Add any motion except Lenis. No CSS transitions, keyframes, GSAP, canvas, or scroll-linked effects in N1.
- Invent any text not in `src/data/portfolio.ts`.
- Touch `server/`, `public/om-portrait.png`, `tsconfig.json`, `vite.config.ts`, `.gitignore`, or the installed fonts.
- Change any fact, URL, number or wording in `portfolio.ts` other than section 3.

## 7. How to check

1. In `portfolio-site/`: `npm run typecheck` exits 0.
2. In `portfolio-site/`: `npm run build` exits 0.
3. Start `npm run dev` (do not install anything). In the browser, these render with no error in the console: `/`, `/projects/constellation-lab`, and `/nope` (shows the 404 page).
4. At 390px wide, the page has no horizontal overflow: `document.documentElement.scrollWidth <= 390` on `/` and on `/projects/constellation-lab`.
5. Confirm with a text search that `CSE` and `Computer Science` no longer appear in `src/data/portfolio.ts` except the open items listed in section 3.

## 8. Report when done

Write `C:\ommd3076\Proejcts\OM\docs\briefs\N1-report.md` with:
- Files deleted (every path from section 2 that was removed)
- Files created (path and one line each)
- Files changed (path and one line each)
- Check results (typecheck, build, the three routes, the 390px overflow check), each as pass or fail with the command output summary
- Anything you could not do, and why
