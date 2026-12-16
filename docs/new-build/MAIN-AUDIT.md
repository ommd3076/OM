# Main variation audit (read-only)

Snapshot: 2026-12-16, about 18:45 local. Branch `work-page`. Read-only: nothing was edited except this file.
Project: `C:\ommd3076\Proejcts\OM\portfolio-site`. Not opened: `.env*`, `portfolio-site/data/*.json`, `.codex/`.

## 0. Read this first: the tree was moving during the audit

The first reads were at about 18:35. The following files changed while the audit ran, so line numbers below are for the 18:45 state. Re-run the checks in section 1 before acting.

- 18:38 to 18:42: `home/HeroCards.tsx`, `home/ProjectPlate.tsx` (new), `home/WorkMarquee.tsx`, `home/FeaturedMonitor.tsx`, `home/StoryScroll.tsx`, `home/HeroIndex.tsx` (new), `home/HeroSection.tsx`, `home/landing.css`.
- 18:43: `src/App.tsx`, `src/main.tsx`, `variations/main/Shell.tsx`, `home/Footer.tsx`, `home/HomeFooter.tsx`, `home/HomeHeader.tsx`, `home/landingContent.ts`.
- 18:44: `variations/main/copy.ts`, `variations/main/pages.tsx`, and new `variations/main/pages/` (`AboutPageMain.tsx`, `ProjectDetailMain.tsx`, `ProjectGridMain.tsx`, `ProjectsPageMain.tsx`, `WorkPageMain.tsx`, `pages.css`, `pagesContent.ts`, `useFontsReady.ts`).
- The engine is already mostly gone from disk. `src/variations/` now holds only `main/` and `types.ts`. `registry.ts`, `resolve.ts`, `boot.ts`, `transition.ts`, `links.tsx`, `VariationOutlet.tsx`, `VariationProvider.tsx`, `portal/`, `views/`, and the four other variation folders are no longer on disk. Git still tracks them, so check `git status` before any commit.
- `index.html` no longer has the boot script. It has a static `data-variation="main"` attribute and a light background.

Not run: `npm run typecheck`, `npm run build`, Playwright tests, any browser check. Nothing here is proof the site works.

## 1. Files the main variation really uses

Method: static import graph from `src/main.tsx`, `src/App.tsx`, `src/variations/main/index.ts` and `src/styles/entry.css`, following every `from`, `import` and `@import`. Result at 18:45: **65 live files** under `src/`, **38 unreachable**. Dynamic `import()` is not used any more. The graph was checked again after the file edits above.

### 1a. Live files

Entry and app
- `src/main.tsx`, `src/App.tsx`, `src/styles/entry.css`, `src/styles/theme.css`, `src/styles/tokens.css`, `src/styles/menu.css`
- `src/variations/types.ts`, `src/variations/main/index.ts`, `src/variations/main/Home.tsx`, `src/variations/main/Shell.tsx`, `src/variations/main/pages.tsx`, `src/variations/main/copy.ts`, `src/variations/main/main.css`

Content and data (shared by all pages)
- `src/content/adapter.ts`, `src/content/facts.ts`, `src/content/types.ts`
- `src/data/portfolio.ts` (read only)

Layout (shared)
- `src/components/layout/Layout.tsx`, `SiteHeader.tsx`, `SiteFooter.tsx`, `ReadmeDialog.tsx`

Menu page (shared)
- `src/pages/MenuPage.tsx`, `src/components/menu/MenuRows.tsx`, `menuPixels.ts`, `menuPrefs.ts`, `menuSound.ts`

Other shared pages still routed
- `src/pages/NotFoundPage.tsx` (route `*`, wrapped in Layout), `src/pages/RoadmapPage.tsx` (route `/roadmap`, wrapped in Layout)

Shared UI used by the live pages
- `src/components/ui/AsciiCanvas.tsx`, `Icons.tsx`, `OdometerText.tsx`, `SpiralCanvas.tsx`, `SplitPillButton.tsx`, `StatusDot.tsx`

Main home (main only)
- `src/variations/main/home/`: `AboutCards.tsx`, `CtaBand.tsx`, `FeaturedMonitor.tsx`, `HeroCards.tsx`, `HeroIndex.tsx`, `HeroSection.tsx`, `HomeFooter.tsx`, `HomeHeader.tsx`, `IntroCurtain.tsx`, `NowBand.tsx`, `ProjectPlate.tsx`, `SmoothScrollHome.tsx`, `SpacerBand.tsx`, `StoryScroll.tsx`, `ToolsStrip.tsx`, `WorkMarquee.tsx`, `landing.tsx`, `landing.css`, `landingContent.ts`, `plateArt.tsx`, `ease.ts`, `smooth.ts`
- `content.ts` is live only because `Shell.tsx:2` imports `HOME_LABELS` from it, and that import is used only by dead code in `Shell.tsx`. Effectively dead.

Main pages (main only, new at 18:44)
- `src/variations/main/pages/`: `AboutPageMain.tsx`, `ProjectDetailMain.tsx`, `ProjectGridMain.tsx`, `ProjectsPageMain.tsx`, `WorkPageMain.tsx`, `pages.css`, `pagesContent.ts`, `useFontsReady.ts`

### 1b. Shared with other variations

At HEAD these files were used by other variations. The other variation folders are no longer on disk, so they are now shared only with the Git history.
- `components/layout/Layout.tsx`: used by `variations/workbench/index.ts`.
- `pages/AboutPage.tsx`, `WorkPage.tsx`, `ProjectDetailPage.tsx`, `NotFoundPage.tsx`, `RoadmapPage.tsx`: used by `variations/workbench/index.ts:11-31`. `NotFoundPage` and `RoadmapPage` are still live for main.
- `components/menu/MenuPill.tsx` and `components/about/AboutPortrait.tsx`: used by `minimal-editorial`.
- `content/types.ts`, `adapter.ts`, `facts.ts`: used by every variation's `index.ts`.
- `styles/tokens.css`: also used by `indian-modern` at HEAD.

## 2. What must change to remove the engine

Status column: DONE means already true on disk at 18:45.

| # | File:line | What it does now | Change needed | Status |
|---|---|---|---|---|
| 1 | `src/main.tsx:1-16` | Plain `createRoot` + `BrowserRouter` + `App`. | None. | DONE. HEAD version used `bootVariation`, `VariationProvider` and a contact fallback. |
| 2 | `src/App.tsx:3-4` | Imports `site` from `./variations/main` and `PageKey`. | Keep, or import pages and Shell directly. | Plain. |
| 3 | `src/App.tsx:12-34` | `Page` sets `document.title` and the meta description from `site.titleFor` and `site.copy.routes[page].description`, then wraps the page in `site.Shell`. | Keep the title and description logic. Drop `site.Shell` once `Shell.tsx` is deleted. | Still uses `site.Shell` (line 30). |
| 4 | `src/variations/main/index.ts:1-22` | Builds a `VariationModule` object (`pages`, `Shell: MainShell` at :17, `copy`, `titleFor` at :19). | Delete the object. Export `pages`, `copy` and `titleFor`, or move them into `App.tsx`. Keep the CSS imports at :1-6. | Still present. |
| 5 | `src/variations/types.ts:7-21` | `VariationModule` (used by `App`, `index.ts` and `pages.tsx`) and `VariationEntry`, `ColorScheme` (registry types, now dead). | Delete `VariationEntry` and `ColorScheme`. Delete `VariationModule`. | Still present. |
| 6 | `src/variations/main/Shell.tsx:50-52` | `MainShell` is now a passthrough. | Delete the file and the `Shell` hop. | Still present. |
| 7 | `src/variations/main/Shell.tsx:2, 9-47` | `ScrollCue` (:9-33) and `MenuRow` (:36-47) have no importers, and they are the only users of `HOME_LABELS`. | Delete both. Delete `home/content.ts` with them. | Dead code. |
| 8 | `src/variations/main/pages.tsx:13, 22-31` | `Pages = VariationModule['pages']` and a `pages` map. `withLayout` (:15-20) wraps Roadmap and NotFound. | Replace the type with a plain record. Keep `withLayout`. | Still uses the type. |
| 9 | `src/content/types.ts:11-18` | `VariationCopy` requires `portal` (:14), `switcher` (:15), `system` (:17), all engine-only. Comment at :16 mentions the registry. | Remove the three keys and the comment. Keep `PageKey` (:1) and `RouteCopy`. | Still present. |
| 10 | `src/variations/main/copy.ts:26-32` | `portal` (:26), `switcher` (:27, label `'Views'`), `system` (:28-32: load timeout, load error, announce). | Delete all three. | Still present. |
| 11 | `src/variations/main/copy.ts:11-24` | Two prose paragraphs in `routes.home.lines` (:13-14), and `heading` and `lines` on every route. Nothing renders them. `copy.ts:2` imports `PAGES` from `pages/pagesContent.ts` for some descriptions. | Delete the prose and the unused keys, or confirm the owner wants them. | Unused. |
| 12 | `src/content/adapter.ts:5-14` | `makeTitleFor(copy: VariationCopy, facts)`. | Change the parameter type to the routes type only. | Works. |
| 13 | `index.html:2` | `<html lang="en" data-variation="main" style="color-scheme: light; background-color: #ffffff">`. | Remove `data-variation` after the CSS in rows 15 and 16 is rewritten. Decide the colour scheme (see section 4E). | Attribute still needed by CSS. |
| 14 | `index.html:6` | `<meta name="theme-color" content="#ffffff">`. | Set to the chosen colour. | Light. HEAD boot script set `#000000` for main. |
| 15 | `src/styles/tokens.css` | 44 selectors `html[data-variation="main"]` (first at :13, last at :307). Lines :14 and :37 set the `--v-*` tokens. | Rewrite to `:root` or `html`. Without this nothing gets the tokens. | Still gated. |
| 16 | `src/variations/main/main.css` | 175 selectors `html[data-variation="main"]`. Line 1 comment and line 2 `@layer variation`. `entry.css:1` declares the `variation` layer. | Rewrite the selectors, then drop the layer name if unused. Delete the dead blocks in section 4D. | Still gated. |
| 17 | `src/styles/base.css:34` | `html[data-variation]` print rule. `base.css` is not imported anywhere. | Delete the file, or import it and fix the selector. | Dead file. |
| 18 | `src/styles/entry.css:15-27` | `::view-transition-old(root)` rules. Only `transition.ts` used view transitions, and that file is gone. | Delete the rules. | Dead. |
| 19 | `src/variations/main/home/landing.css:1561-1581` | `.home-landing .foot-views` styles for the removed Views links. | Delete. | Dead. |
| 20 | `src/variations/main/home/landingContent.ts:15` | `header.views: 'Views'`, unused. | Delete. | Dead key. |
| 21 | `scripts/scope-scan.mjs:46-49` | Expects `html[data-variation=(main|indian-modern|...)]` in layers `tokens` and `variation`. | Update to the new selector, or delete the script. | Will report false results. |
| 22 | `package.json` dependencies | `motion` (used only by removed hyper-saas and indian-modern files), `@fontsource-variable/manrope` and `@fontsource-variable/geist-mono` (removed indian-modern and hyper-saas). `@fontsource-variable/geist`, `newsreader`, `inter`, `instrument-serif`, `gsap`, `lenis` are still used by main. | Remove the three unused packages, after a grep confirms no import. | Unused. |

Views link: no `/views` route is in `App.tsx`, and `HomeHeader.tsx` and `HomeFooter.tsx` no longer import `ViewsLink` or `ViewLinks`. The string `Views` is left only in `copy.ts:27` and `landingContent.ts:15`, and as CSS (`landing.css:1561-1581`, `main.css:255-340`).

## 3. Files that become dead once only main remains

### 3a. Unreachable from main (38 files, at 18:45)

Main home, dead
- `variations/main/home/Footer.tsx` (old footer, replaced by `HomeFooter.tsx`), `Hero.tsx`, `Marquee.tsx`, `Stack.tsx`, `crcData.ts`, `GlowBorder.tsx` (only `Portal.tsx` used it; `Portal.tsx` is already gone).

Shared pages and components, dead because main's pages are now in `variations/main/pages/`
- `pages/AboutPage.tsx`, `pages/WorkPage.tsx`, `pages/ProjectsPage.tsx`, `pages/ProjectDetailPage.tsx`, `pages/HomePage.tsx`
- `components/home/`: `BenefitsSection.tsx`, `EstimateSection.tsx`, `FaqSection.tsx`, `FocusTicketSection.tsx`, `HeroSection.tsx`, `IdeSection.tsx`, `ShowcaseSection.tsx`
- `components/about/AboutPortrait.tsx`, `PortraitShimmer.tsx`
- `components/menu/MenuPill.tsx`, `MenuHomeAccent.tsx`
- `components/layout/PageMinimap.tsx`
- `components/ui/AsciiTable.tsx`, `RailToc.tsx`, `TicketCard.tsx`
- `components/opening/HomeOpening.tsx` (the pixel opening; see section 4E)
- `drawings/projectDrawings.tsx`, `lib/highlight.ts`, `hooks/useReducedMotion.ts`
- `motion/inview.ts`, `pause.ts`, `playScore.ts`, `spring.ts`, `tokens.ts`
- `styles/about.css`, `styles/base.css`
- `env.d.ts` is a type declaration. Keep it.

Decision needed: `WorkPageMain.tsx` replaces `src/pages/WorkPage.tsx` for `/work`. CLAUDE.md says `/work` must keep its look and content. Section 4E.

### 3b. Engine, already removed from disk (still tracked by Git)
`src/variations/registry.ts`, `resolve.ts`, `boot.ts`, `transition.ts`, `links.tsx`, `VariationOutlet.tsx`, `VariationProvider.tsx`, `portal/pills.tsx`, `main/Portal.tsx`, `main/views/*` (`ViewsPage`, `ViewsReel`, `ViewsLink`, `viewsContent`, `viewsPhysics`, `viewsTiles`, `views.css`), and the four folders `hyper-saas/`, `indian-modern/`, `minimal-editorial/`, `workbench/`.

### 3c. Tests and scripts that target variations
- `tests/engine/boot-failures.spec.ts`, `resolution.spec.ts`, `switch.spec.ts`: test `?v=` and the switcher. Delete.
- `tests/hyper/*` (7 files), `tests/indian/*` (3 files), `tests/minimal/zero-motion.spec.ts`: delete.
- `tests/copy/copy.spec.ts:40-44`: scans `src/variations/*/copy.ts`. It still works with one folder. Its banned-word list is the right one. Keep.
- `e2e/tests/tier1-4.spec.mjs`, `e2e/helpers.mjs`, `e2e/visual-compare.mjs`: no variation references found. Check the routes still exist.
- `scripts/scope-scan.mjs`: section 2 row 21.
- `server/index.mjs`: used by `npm start`. Keep.
- `playwright.config.ts`: `testDir: 'tests'`. Keep.

## 4. Quality problems in main's code and copy

Line numbers are for 18:45. "Live" means reached from section 1. "Dead" means on disk but not reached, so it does not ship but still sits in the repo.

### 4A. Forbidden words, names, degree, unsourced claims

- **`src/variations/main/home/content.ts:31`** (dead): "presented at ICIDTSM 2026 (IIT Madras)". `ICIDTSM` and `IIT Madras` appear nowhere in `src/data/portfolio.ts` (grep). Invented. Delete the file.
- **`content.ts:32`** (dead): "presented at IEEE AIEI 2026". `portfolio.ts:362-366` says the exact title, year and proceedings are still pending. The year is unsourced. Breaks the "IEEE" and "presented at" rules. Delete the file.
- **`content.ts:30`** (dead): "Active. Founded by Om; public code on GitHub." Not verbatim in data. Dead, so not shipped.
- **`src/variations/main/pages/pagesContent.ts:25`** (live): the regex `PRISM|IEEE|AIEI|ICIDTSM|Cerenetics|ENNORM|CSE|Founder|Computer Science` is applied at render time (`visibleParagraphs`, lines 27-29). Case-study and About paragraphs that contain "Founder" or "Cerenetics" silently disappear. The guard is a patch over source text that should be fixed in `portfolio.ts`, not hidden at render. "CSE" is wrong for the owner's degree (ISE), and it is listed only as a guard.
- **`pagesContent.ts:4, 43, 76`** (live): `EXCLUDED_SLUGS = ['cerenetics']` removes the Cerenetics project from the grid and from its detail page. That is a content decision, not a code detail. Owner to confirm.
- **`src/components/ui/AsciiCanvas.tsx:13-14`** (live, rendered by `SiteFooter.tsx:221`, `RoadmapPage.tsx`, `NotFoundPage.tsx`): `SEAM_PHRASE` = "OM M. DODDAMANI · ... · PRISM · IEEE AIEI · ". Visible on live pages. Breaks the name rule (period after M) and the PRISM/IEEE rule.
- **`src/components/ui/SpiralCanvas.tsx:45`** (live, rendered by `SiteFooter`): `DEFAULT_PHRASE = 'OM M. DODDAMANI · AI SYSTEMS · CERENETICS · '`. Period after M.
- **`src/components/ui/Icons.tsx:75`** (live, `BrandWordmark` used by `SiteFooter.tsx:5`): text "OM M. DODDAMANI". Period after M.
- **`src/pages/MenuPage.tsx:381, 414`** (live): "▸ OM M DODDAMANI". Upper case, no period. Acceptable as styling; flagged low.
- **`src/pages/AboutPage.tsx:252`** (dead for main): "I am studying computer science". Wrong: the degree is ISE. Dead, but it would be wrong if the file came back.
- **`AboutPage.tsx:282, 285`** (dead): "presented at ICIDTSM 2026 (IIT Madras)" and "presented at IEEE AIEI 2026". Same problem as content.ts.
- **`AboutPage.tsx:290`** (dead): "One is accepted at Elsevier and not yet published." The owner's words (CLAUDE.md) allow this. Fine.
- **`AboutPage.tsx:249`** (dead): "systems behind real world organisations." Not in `portfolio.ts`.
- **`src/variations/main/home/landingContent.ts:23`** (live, `HeroSection`): "I like beginning with the friction people have learned to work around." Not verbatim in `portfolio.ts`. The comment says it came from the old `pages/HomePage.tsx`. Owner to confirm it is approved copy.
- **`src/variations/main/copy.ts:10`** (live, page title): "Om M Doddamani — AI Systems & Software Engineering". The subtitle is in `portfolio.ts:418` as the role headline. Fine.
- **`src/variations/main/copy.ts:13-14`** (unused): two paragraphs ("Making rarely follows a clean line...", "I learn by building..."). Not in `portfolio.ts`. Unshipped. Delete unless owner approves.
- Name and degree: all live main text says "Om M Doddamani" or "Third-year ISE" (`landingContent.ts:22`, `:51`, `:91`; `pagesContent.ts` about cards). Good. `landingContent.ts:20-21` splits the name into "Om" and "M Doddamani" for the hero, which renders as "Om M Doddamani".
- Banned words (visionary, passionate, cutting-edge, seamless, elevate, unleash, crafted, journey, empower, robust): none in live main code. `journey` and `robust` appear only in dead files and in `portfolio.ts`.

### 4B. Placeholders, fake behaviour, testimonials

- **`src/components/layout/SiteFooter.tsx:131-132, 142-143`** (live on every Layout page): the footer and toast "contact" forms set a `submitted` flag and clear the email. Nothing is sent. Success text: "Note received — you can also write directly to {email}." (`:272`) and "Note received — {email}" (`:422`). A visitor who types an address is told it was received, and it goes nowhere. High priority. Either wire it to a real endpoint with the owner's approval, or remove the form.
- **`src/data/portfolio.ts:1322-1340`** (data, used only by dead `ShowcaseSection`): `showcaseNotes` falls back to self-written "quotes" attributed to "CONSTELLATION LAB" and similar. `TODO_FIELDS.endorsements` (`:404`) is `OPTIONAL_OMIT` and says supply approved quotes. CLAUDE.md forbids invented testimonials. Dormant now. Remove the fallback at the next data edit.
- **`src/components/home/ShowcaseSection.tsx:211-215`** (dead): "FIELD NOTES & BLOG" on `/work`. The Notes module was removed (CLAUDE.md, 2026-12-09). Dead for main now.
- **`src/pages/ProjectDetailPage.tsx:91, 154`** (dead): visible "Pending" when `repoUrl` is null, and "Pending" in the fallback manifest. Placeholder text. The new `ProjectDetailMain` does not show it (grep found no "pending" in `variations/main`).
- **`src/variations/main/home/landingContent.ts:53`**: comment cites `TODO_FIELDS.locationDisplay`. Comment only. The live text says "Mysuru, India", but `portfolio.ts:315` value is "Mysuru, India (VVCE)". Small mismatch.
- No `console.*`, `debugger`, `lorem`, `FIXME` or `XXX` in any live file. `TODO` appears only in comments.

### 4C. Copy not from `portfolio.ts` (verbatim check, 18:45)

A script compared every string of 25+ characters in the main copy files with `portfolio.ts`. These did not match verbatim:
- `landingContent.ts:35-39` plate lines, paraphrased from `portfolio.ts:508`, `:513`, `:518`, `:523`, `:636`. Example: "LEO orbital scheduling and an independent feasibility verifier." vs "LEO Earth-observation scheduler with decoupled constraint verifier and provenance tags." Owner to confirm wording.
- `landingContent.ts:68-82` story chapters, paraphrased from `portfolio.ts:1495-1526`. Owner to confirm.
- `content.ts:23-29` plate lines and `:36-40` stack facts, paraphrased (dead file).
- Contact details are repeated in four places: `landingContent.ts:100` and `:107-109`, `content.ts:13-18` (dead), and `portfolio.ts:446-455` (`footerProfileLinks`) next to `identity` (`:415-426`). Use one source, `identity`.
- `landingContent.ts:105` copyright is hard-coded. `portfolio.ts:491` has the same text with a middle dot. Acceptable under the copy rule (the dot is replaced by a comma), but it is duplicated.
- `pagesContent.ts:128` about card body "Third-year ISE student at VVCE, Mysuru" is hard-coded. Matches `portfolio.ts:419` in substance.

### 4D. Dead or leftover code and CSS

- `src/variations/main/Shell.tsx:9-47` (`ScrollCue`, `MenuRow`): no importers.
- `src/variations/main/home/landingContent.ts:2-4`: comments name internal files (`docs/briefs/T12b-content.md`, `QUESTIONS.md`, `docs/reference/amogha/*.tsx`). Not visible to visitors. Strip before ship, or keep.
- `landingContent.ts:15`: `views: 'Views'`, unused.
- `src/variations/main/home/HomeHeader.tsx:41`: email link reads `LANDING.footer.links[2].href`. Index coupling. If the links array is reordered, the header breaks silently. Use a named constant.
- `src/variations/main/home/HeroCards.tsx:6-10`: plates chosen by index (`LANDING.plates[3]`, `[1]`, `[0]`, `[2]`, `[4]`). Same risk.
- `src/variations/main/home/FeaturedMonitor.tsx:5`: prop `ready: _ready` is unused. Remove the prop or the caller's argument.
- `src/variations/main/pages/pagesContent.ts:136`: About narrative filters `portfolio.ts` sections by index `'002'` and `'004'`. If the owner renumbers, the narrative empties with no fallback.
- `src/variations/main/home/IntroCurtain.tsx:8, 30`: uses `sessionStorage` key `intro-played`. Fine. No skip control anywhere (section 4E).
- `src/variations/main/home/IntroCurtain.tsx:43, 67, 83`: 1200 ms count, 560 ms lift, 1280 ms failsafe. Total under 2 s.
- Class names in the CSS that no live TSX uses (checked by scanning the live `.tsx`/`.ts` for each class name). Dead candidates, but check each one before deleting, because dynamic class strings can hide uses:
  - `main.css`: 71 of 100 classes unused. Blocks for `hero-*` (≈ :72-185), `menu-stage/menu-row/menu-pill` (≈ :187-255), `views-*` (≈ :255-341), `glow*` (≈ :342-414), `portal*/panel*/reel*/fringe*/corner*` (≈ :415-655), `plates-*` / `plate-*` (≈ :656-778), `foot*` (≈ :780-850, :911-921), `copy-p` and `stack-*` (≈ :937-1120), `main-switch*` (≈ :1156-1175).
  - `landing.css`: 16 of 156 unused, including `foot-views` (:1561-1581), `design`, `font-helin-*`, `intro-caption`, `hero-card-caption`, `featured-scroll-canvas`, `story-paper*`, `story-code`, `story-done-card`, `about-card-media`, `featured-plate`, `pplate-mini`.
  - `tokens.css`: 5 of 7 unused (`ticket-notches`, `ticket-perforation`, `scrollbar-invisible`, `seam-room`, `dive-track`).
  - `about.css`: all 6 unused (the About page is now `AboutPageMain`).
  - `menu.css`: 4 of 42 unused (`menu-pill-stage`, `menu-pill-backdrop`, `menu-scroll-cue`, `menu-scroll-arrow`).

### 4E. Spec mismatches to decide (owner)

- **Opening.** CLAUDE.md (2026-12-09) says: tiny white pixels drift on black, settle into the name, under 2 s, skippable. Live Home uses `IntroCurtain`, a 0 to 100 counter with no skip control. The pixel opening (`components/opening/HomeOpening.tsx`) is now dead. The 2026-12-13 AMOGHA direction may override this. Owner to decide, and say so in the handoff.
- **Home colour and theme.** `index.html:2` and `:6` set light (`#ffffff`). `tokens.css:13-14` sets `color-scheme: dark` and `--v-bg: #000` for the same `html[data-variation="main"]`. Menu, About and Roadmap are dark. The light `index.html` background shows before first paint on dark pages. Owner to decide the scheme. Note that CLAUDE.md says the AMOGHA replica is white-and-blue for Home.
- **Menu entries.** `components/menu/MenuRows.tsx:24-27` (`MENU_ROWS`) has Home, Work, About. `MenuPage.tsx` footer links are LinkedIn, GitHub, Email. This matches CLAUDE.md. The Home pill is superseded by the AMOGHA replica (2026-12-13).
- **Roadmap.** `/roadmap` is routed (`variations/main/pages.tsx:29`, `App.tsx:8`) and linked from `portfolio.ts:443-447` (footer nav) and `portfolio.ts:1959` (404 links). CLAUDE.md's menu list has no Roadmap. Owner to decide.
- **Work page.** `variations/main/pages.tsx:25` routes `/work` to `WorkPageMain` (new). CLAUDE.md says `/work` is the existing seven-section page and must not change its look or content. `src/pages/WorkPage.tsx` has the seven sections. The new file looks like a redesign. Owner to confirm.
- **Sound.** `menuPrefs.ts:4-6` returns true only for stored `'on'`, so sound is off by default. Matches CLAUDE.md.
- **Pixels in the menu** and the menu's square size are not audited here.

## 5. Fields main reads from `src/data/portfolio.ts`

Field types are in `portfolio.ts:1-100` and the `SiteIdentity` interface. All `SiteIdentity` fields are required (no `?`). Optional fields are listed below.

| Field (line) | Used at | Missing or nullable? | Guard |
|---|---|---|---|
| `identity.fullName` (:415), `roleHeadline` (:418) | `content/adapter.ts:10-11` | Required. | None needed. |
| `identity.navItems` (:432), `footerNavLinks` (:439), `footerProfileLinks` (:446) | `SiteHeader.tsx`, `SiteFooter.tsx`, `MenuPage.tsx` (footer link lookup) | Required. `NavItem.isRoute?`, `hasAccentDot?`, `external?` (:49-52) are optional. | `SiteHeader.tsx:138, 197` (`hasAccentDot`), `SiteFooter.tsx:310` (`external`). `MenuPage.tsx` uses `byId.get('p-linkedin') ?? {fallback}`. |
| `identity.toastPlaceholder` (:490), `toastTitle`, `copyrightLine` (:491) | `SiteFooter.tsx` | Required. | None needed. |
| `identity.locationLabel` (:424) = `TODO_FIELDS.locationDisplay.value` (:315) | Not read by main. Main hard-codes "Mysuru, India". | String. | None needed. Mismatch noted in 4B. |
| `TODO_FIELDS.endorsements.value` (:404) | `portfolio.ts:1322` `showcaseNotes` fallback | `null`. | `?? [ ...self-written quotes ]`. Dormant (section 4B). |
| `caseStudies` (:1480), `[].repoUrl` (:229) | `pages/ProjectDetailPage.tsx` (dead), `pagesContent.ts:71, 86` | `string \| null`. | `pagesContent.ts` types it nullable. `ProjectDetailMain` must show a fallback when null. Check when reviewing that file. |
| `caseStudies[].sections[].bullets?` (:218, :254) | `pagesContent.ts:61, 90`, `ProjectDetailMain.tsx:69` | Optional. | `ProjectDetailMain.tsx:69` checks `bullets && length > 0`. |
| `caseStudies[].verificationNote?` (:232), `codeBlock?` | `ProjectDetailPage.tsx` (dead) | Optional. | Not read by the new main detail page. |
| `showcaseProjects` (:1191), `[].repoUrl` (:167), `liveUrl` (:168) | `pagesContent.ts:39, 54`, `WorkPageMain.tsx:55`, `ProjectGridMain.tsx:18` | `string \| null`. | `WorkPageMain.tsx:40 and :55` guard `featured` and `repoUrl`. `ProjectGridMain.tsx:18-21` filters nulls. |
| `projectsPage` (:1473) | `pagesContent.ts` (`PAGES.projects.heading`, `.description`) | Required. | None needed. |
| `about` (:1798), `about.sections` | `pagesContent.ts:135-140` (narrative) | Required, but the filter by index `'002'`, `'004'` has no fallback. | None. Fragile. |
| `roadmapPage` (:1851), `items[].link?` | `RoadmapPage.tsx:176` | `link` optional. | `RoadmapPage.tsx:176` checks `item.link ?`. |
| `notFound` (:1950), `recoveryLinks` | `NotFoundPage.tsx:29` | Required. | None needed. |
| `identity.email` (:415 area) | `MenuPage.tsx`, `SiteFooter.tsx` | Required. | None needed. |

MARQUEE_ART lookups (`plateArt.tsx:349`) are typed `Record<string, ...>`, so TypeScript does not flag a missing key. All five landing plates have entries. `WorkPageMain.tsx:21-22` uses `MARQUEE_ART[PAGES.work.featuredSlug]`, which is `constellation-lab`, also present.

Typecheck note: `tsconfig.json` has `noUnusedLocals` and `noUnusedParameters`, and `include: ["src"]`, so dead files still type-check. Removing them will not change the typecheck result, but it will shrink what it checks.

## 6. What was not checked

- Build, typecheck, Playwright, screenshots, and live behaviour. None run.
- The new `variations/main/pages/*` files are unreviewed beyond the grep and import checks above. They were written during this audit.
- Git: no `git status` review of staged versus unstaged deletions. Two stashes exist (`stash@{0}`, `stash@{1}`), not inspected.
- `.env.local` was not opened, as instructed.
