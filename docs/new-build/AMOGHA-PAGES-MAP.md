# AMOGHA routes other than `/` (page map)

Source project: `C:\ommd3076\Proejcts\AMOGHA` (Next.js 15 App Router, React 19, Tailwind v4, GSAP + ScrollTrigger, Lenis). Companion to `AMOGHA-MAP.md` (landing `/`). Read-only. Every value below is quoted from the code. Nothing was run in a browser; this is a static read of the source.

Tailwind has no custom `@theme` block in `globals.css` (grep found none), so Tailwind v4 default breakpoints apply: `sm` 640px, `md` 768px, `lg` 1024px. Custom `min-[700px]` and `max-[1320px]` values are arbitrary.

## 1. Files used by the non-landing routes

| Role | File |
|---|---|
| Root layout (fonts, intro curtain, header, Lenis, footer, `<main>`) | `src/app/layout.tsx` |
| Route wrapper (fade-in on every route) | `src/app/template.tsx` |
| Global CSS (all classes below except the CSS Modules) | `src/app/globals.css` |
| Design tokens | `src/styles/tokens.css` |
| Header nav | `src/components/shell/FloatingNavPill.tsx` |
| Menu overlay (opened from header "Menu") | `src/components/home/DarkMenu.tsx` |
| Footer (returns null on `/`, `/about`, `/about-me`, `/work/*`) | `src/components/shell/QuietFooter.tsx` |
| Smooth scroll and GSAP ticker bridge | `src/components/shell/LenisGsapSync.tsx` |
| Contact modal (never opened anywhere) | `src/components/shell/ContactModal.tsx` |
| Context for the contact modal | `src/context/PortfolioContext.tsx` |
| Data (profile, projects, notes, library types) | `src/data/portfolio.ts`, `src/data/library.ts` |
| `/about-me` and `/about` | `src/app/about-me/page.tsx`, `src/app/about/page.tsx`, `src/components/about/SleepWellAboutExperience.tsx`, `src/components/about/SleepWellChrome.tsx`, `src/components/about/PointillistArtwork.tsx`, `src/components/about/sleepWellData.ts`, `src/components/about/sleep-well.module.css` |
| `/projects` | `src/app/projects/page.tsx` |
| `/work/[slug]` | `src/app/work/[slug]/page.tsx`, `src/components/showcase/ProjectCardVisual.tsx` |
| `/contact` | `src/app/contact/page.tsx` |
| `/notes`, `/notes/[slug]` | `src/app/notes/page.tsx`, `src/app/notes/[slug]/page.tsx` |
| `/library` | `src/app/library/page.tsx`, `src/app/library/Library.tsx`, `src/app/library/library.module.css`, `src/data/library.ts` |
| `/sketches` and `/lab` (same file) | `src/app/sketches/page.tsx`, `src/app/lab/page.tsx` (re-export), `src/components/sketches/SketchCanvas.tsx` |

Not used by any route in `src/app`: `src/components/home/HandNote.tsx`, `src/components/shell/TriangleCursor.tsx`, `src/components/about/DeskShelf.tsx`, `src/components/showcase/HomeGalleryGrid.tsx` (no importer found). `src/components/shell/DraftingGrid.tsx` is mounted in the layout but returns `null`.

No `not-found.tsx`, `error.tsx`, `loading.tsx`, or `/menu` route exists in `src/app`. No `/projects/[slug]` route exists; the detail route is `/work/[slug]`.

## 2. Route inventory

| Route | File | Metadata `title` | Data-backed today | Header shown | Footer shown |
|---|---|---|---|---|---|
| `/projects` | `src/app/projects/page.tsx` | `"Projects"` | No (`projects = []`) | yes | yes (`QuietFooter`) |
| `/work/[slug]` | `src/app/work/[slug]/page.tsx` | project title | No (`generateStaticParams` returns `[]`) | no (`FloatingNavPill` returns null) | no |
| `/about-me` | `src/app/about-me/page.tsx` | none (client component; falls back to layout default) | Copy is template text (see section 8) | yes | no (`QuietFooter` returns null; page has its own footer) |
| `/about` | `src/app/about/page.tsx` | none | Re-exports `/about-me` | yes | no |
| `/contact` | `src/app/contact/page.tsx` | none | No (`profile.email = ""`) | yes | yes |
| `/notes` | `src/app/notes/page.tsx` | `"Notes"`, description `"Notes by Amogha Shivaram."` | No (`notes = []`) | yes | yes |
| `/notes/[slug]` | `src/app/notes/[slug]/page.tsx` | note title | No (`generateStaticParams` returns `[]`, every slug 404s) | yes | yes |
| `/library` | `src/app/library/page.tsx` | `"Library"` | Works (client-side `localStorage`) | yes | yes |
| `/sketches` | `src/app/sketches/page.tsx` | `"Sketches"`, description `"Interactive systems experiments and component sketches by Amogha Shivaram."` | Static cards | yes | yes |
| `/lab` | `src/app/lab/page.tsx` | same as `/sketches` (re-export) | same | yes | yes |

Layout default metadata (`layout.tsx` lines 80-86): `title.default` = `"Amogha Shivaram — Computer science student"` (from `profile.name` and `profile.rolePrefix`); `title.template` = `"%s · Amogha Shivaram"`. So `/projects` renders `"Projects · Amogha Shivaram"` in the tab.

## 3. Shared infrastructure for these routes

### 3.1 `template.tsx`

```tsx
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="route-sheet">{children}</div>;
}
```

`.route-sheet` (globals.css ~line 133): `animation: helinRouteReveal 0.34s var(--ease-expo) both;` where `@keyframes helinRouteReveal` goes `opacity 0 / translateY(6px)` to `opacity 1 / translateY(0)`. `--ease-expo: cubic-bezier(0.16, 1, 0.3, 1)`. Runs on every route, including `/` and `/about-me`. Under `prefers-reduced-motion` the global `*` rule (section 7) sets the duration to `0.01ms`.

### 3.2 `layout.tsx` (order inside `<body>`)

1. `<div id="intro-curtain" className="intro-curtain" aria-hidden="true">` containing `<span id="intro-counter" className="intro-counter">0</span>`.
2. Inline script (INTRO_BODY_SCRIPT): runs only on first visit per browser session (`sessionStorage "intro-played"`) and only without reduced motion. Counter animates 0 to 100 over `dur = 1200` ms with ease-out cubic `1-(1-t)^3`; then the curtain gets `intro-lifting`. Failsafe `setTimeout(finish, 1280)`.
3. `<a className="skip-link" href="#main-content">Skip to content</a>`. `.skip-link` is fixed at `top: -100px; left: 16px; z-index: 100; padding: 8px 14px; background: var(--ink-primary); color: #ffffff; font-size: 12px; border-radius: 6px;` and `top: 16px` on `:focus`.
4. `<PortfolioProvider>` wraps:
   - `<LenisGsapSync />` (renders null)
   - `<DraftingGrid />` (renders null)
   - `<FloatingNavPill />` (header plus `DarkMenu`)
   - `<ContactModal />` (renders null unless `contactOpen`; `openContact` is never called anywhere, so the modal never opens)
   - `<main id="main-content" tabIndex={-1} className="relative z-10">{children}</main>`
   - `<QuietFooter />`

Fonts (`next/font/local`, files from `node_modules/@fontsource*`), exposed as CSS variables on `<html>`:

| Variable | Font file | Weights |
|---|---|---|
| `--font-inter-loaded` | `@fontsource-variable/inter` | 100 to 900 variable |
| `--font-caveat-loaded` | `@fontsource/caveat` | 400 normal |
| `--font-instrument-loaded` | `@fontsource/instrument-sans` | 400 normal |
| `--font-serif-loaded` | `@fontsource/instrument-serif` | 400 normal and 400 italic |
| `--font-roboto-loaded` | `@fontsource/roboto` | 400 italic only |

All use `display: "swap"`.

Metadata (`layout.tsx` lines 80-86): description is `profile.bioParagraphs[0] || "<name> — <rolePrefix>"`. `profile.bioParagraphs` is `[""]`, so the fallback is used.

### 3.3 Tokens (`src/styles/tokens.css`, `:root`)

| Token | Value |
|---|---|
| `--bg-canvas`, `--bg-surface` | `#ffffff` |
| `--bg-plate` | `#f7f7f7` |
| `--ink-primary` | `#131313` |
| `--ink-secondary`, `--ink-category` | `rgba(19, 19, 19, 0.56)` |
| `--ink-role` | `rgba(19, 19, 19, 0.32)` |
| `--ink-meta` | `rgba(19, 19, 19, 0.44)` |
| `--ink-footer` | `#a3a3a3` |
| `--accent-link` | `#2189ff` |
| `--sketches-cue` | `#ca0808` (red; used by `.font-helin-cue`) |
| `--blue`, `--blue-hover` | `#0062ff`, `#0055dd` |
| `--border-hairline` | `rgba(19, 19, 19, 0.08)` |
| `--border-strong` | `rgba(19, 19, 19, 0.16)` |
| `--rule-ink` | `#131313` |
| `--nav-height` | `52px` |
| `--menu-bg` | `#131313` |
| `--menu-ink` | `#ffffff` |
| `--menu-ink-muted` | `rgba(255, 255, 255, 0.56)` |
| `--menu-control-bg` / `--menu-control-hover` | `rgba(255, 255, 255, 0.14)` / `rgba(255, 255, 255, 0.24)` |
| `--container-home` | `1000px` |
| `--container-case` | `720px` |
| `--type-heading-size` / `-leading` / `-tracking` | `26px` / `39px` / `0.52px` |
| `--type-body-size` / `-leading` / `-tracking` | `16px` / `24px` / `0.32px` |
| `--type-caption-size` / `-leading` / `-tracking` | `14px` / `1.4` / `0.28px` |
| `--ease-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `--ease-menu` | `cubic-bezier(0.19, 1, 0.22, 1)` |
| `--ease-curtain` | `cubic-bezier(0.76, 0, 0.24, 1)` |

Font stacks: `--font-ui: var(--font-inter-loaded), system-ui, -apple-system, sans-serif`; `--font-serif: var(--font-serif-loaded), Georgia, serif`; `--font-hand: var(--font-caveat-loaded), Georgia, serif`; `--font-roboto: var(--font-roboto-loaded), "Roboto", sans-serif`; `--font-instrument: var(--font-instrument-loaded), sans-serif`.

### 3.4 Shared container and typography classes (globals.css)

| Class | Values |
|---|---|
| `.helin-home-container` | `width: 100%; max-width: var(--container-home); margin-inline: auto; padding-inline: 20px;` and at `min-width: 1060px` `padding-inline: 0` |
| `.helin-case-container` | `width: 100%; max-width: var(--container-case); margin-inline: auto; padding-inline: 20px;` and at `min-width: 780px` `padding-inline: 0` |
| `.font-helin-italic` | `font-family: var(--font-serif); font-style: italic;` |
| `.font-helin-cue` | `font-family: var(--font-roboto); font-style: italic; color: var(--sketches-cue); letter-spacing: 0.28px;` |
| `.font-helin-ui` | `font-family: var(--font-ui);` |
| `.type-heading` (`@layer components`) | `font-family: var(--font-serif); font-style: italic; font-weight: 400; font-size: var(--type-heading-size); line-height: var(--type-heading-leading); letter-spacing: var(--type-heading-tracking); color: var(--ink-primary); font-synthesis: none;` (no media override) |
| `.type-body` | `font-family: var(--font-ui); font-weight: 400; font-size: 16px; line-height: 24px; letter-spacing: 0.32px; color: var(--ink-primary);` |
| `.type-caption` | `font-family: var(--font-ui); font-weight: 400; font-size: 14px; line-height: 1.4; letter-spacing: 0.28px; color: var(--ink-secondary);` |
| `.type-note` | `font-family: var(--font-hand); font-size: var(--type-note-size) (28px); line-height: 1.2;` (not used on these routes) |
| `.helin-arrow` | `display: inline-block; transition: transform 240ms var(--ease-expo);` (hover `translateX(4px)` under `hover: hover`; not used by the routes below) |

The intro counter, `.skip-link`, and `.route-sheet` are described above.

### 3.5 Lenis / GSAP (`LenisGsapSync.tsx`)

- On mount, if `prefers-reduced-motion` does not match, it dynamically imports Lenis and creates it with `duration: 1.05`, `easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))`, `smoothWheel: true`, `touchMultiplier: 1.4`, `anchors: true`, `stopInertiaOnNavigate: true`. Each frame: `lenis.raf(time * 1000)` on `gsap.ticker`; `gsap.ticker.lagSmoothing(0)`; `lenis.on("scroll", ScrollTrigger.update)`.
- On `pathname` change: if there is no hash, scroll to top (`lenis.scrollTo(0, { immediate: true })` or `window.scrollTo({ top: 0, behavior: "auto" })`), then `ScrollTrigger.refresh()` on the next frame.
- Changing the reduced-motion media query destroys or recreates Lenis.
- `import "lenis/dist/lenis.css"` is loaded in the layout.

### 3.6 Contact modal (`ContactModal.tsx`)

Not reachable from any route (no caller of `openContact`). If it were opened: fixed overlay `bg-[rgba(19,19,19,0.2)] backdrop-blur-[4px]`, panel `max-w-[420px] rounded-[16px] border border-[var(--border-hairline)] bg-white p-7 shadow-[0_16px_44px_rgba(0,0,0,0.08)]`, GSAP `fromTo` opacity 0 to 1, y 10 to 0, scale 0.985 to 1, `0.25s`, `power3.out` (`0.08s` under reduced motion). It contains `[add availability note]` and `[add email]` slots (see section 8).

## 4. Routes, in page order

### 4.1 `/projects` (`src/app/projects/page.tsx`)

Page order:

1. Container: `<div className="helin-home-container pt-[76px] pb-[96px] md:pt-[108px]">`. Max width 1000px, padding 20px, no side padding at 1060px+.
2. Heading: `<h1 className="type-heading mb-6 text-left">Projects</h1>`. Font Instrument Serif italic, 26px / 39px, tracking 0.52px, colour `#131313`. Margin-bottom 24px.
3. Rule: `<div className="h-[2px] w-full bg-[var(--rule-ink)]" aria-hidden="true" />`. 2px solid `#131313`.
4. Three rows, always (`Array.from({ length: 3 }, (_, idx) => projects[idx] ?? null)`). Each row: `flex h-[120px] items-center justify-between gap-6 border-b border-[var(--rule-ink)]`. Height 120px; bottom border is Tailwind `border-b` (1px) in `#131313`.
   - Index: `<span className="type-body tabular-nums">01</span>` (16px / 24px, Inter, `#131313`).
   - If a project exists: `<Link href="/work/{slug}" className="type-caption text-right hover:underline">` with title (`text-[var(--ink-primary)]`), two non-breaking spaces, category (`text-[var(--ink-secondary)]`). Not reachable today.
   - If null (every row today): `<span className="type-caption text-right text-[var(--ink-role)]">—</span>` in `rgba(19,19,19,0.32)`.

Typography, colours, borders: heading `#131313`; index `#131313`; caption 14px Inter `rgba(19,19,19,0.56)`; borders `#131313` 1px.

Animation: none on this page apart from `.route-sheet`. Hover: link underline only.

Reduced motion: global rule only.

Responsive: container width (1000px to 20px padding; 0 padding at `min-width: 1060px`). Top padding 76px, then 108px at `md`. Rows are fixed at 120px at every width. No other breakpoints on this page.

Header and footer: uses the layout header (`FloatingNavPill`, with Projects as active nav item) and the `QuietFooter` (copyright only; `profile.footerLinks` is empty, so the link nav is omitted). Does not use a CTA component.

Text slots:
- `Projects` (heading): real.
- `—` in each of 3 rows: placeholder (empty state, by design of the code). Titles, categories, and links are absent until `projects` in `src/data/portfolio.ts` is filled.

### 4.2 `/work/[slug]` (`src/app/work/[slug]/page.tsx`)

Not reachable: `generateStaticParams()` returns `projects.map(...)`, which is `[]`, and the page calls `notFound()` for any slug. The layout hides the header and footer for `/work/*`.

Page order (for when data exists):

1. Wrapper: `<div className="pt-[60px] pb-16">` with `.helin-case-container` (max 720px).
2. Card: `rounded-[12px] border border-[var(--border-hairline)] bg-white px-6 py-8 sm:px-10 sm:py-10`.
3. Back link: `inline-flex h-[30px] items-center gap-1.5 rounded-[8px] border border-[rgba(19,19,19,0.12)] px-3 text-[14px] leading-[17.5px] text-[rgba(19,19,19,0.44)] transition-colors hover:border-[rgba(19,19,19,0.28)] hover:text-[#131313]`. Text `<span aria-hidden="true">&larr;</span><span>Back to home</span>`. Link to `/`.
4. Header block: `mt-10 pb-10 border-b border-[var(--border-hairline)] text-center sm:text-left`.
   - `h1`: `font-helin-italic text-[34px] sm:text-[40px] font-normal leading-[1.2] tracking-[0.2px] text-[#131313]`.
   - Org line: `mt-2 text-[18px] leading-[24px] tracking-[0.2px] text-[#131313]` with `<span className="text-[var(--ink-role)]">| {year}</span>`.
   - External link: `mt-3 inline-block font-helin-cue text-[14px] leading-[19.6px] hover:underline`, `target="_blank" rel="noreferrer"`, text `{displayUrl} →`.
5. Overview section: `py-10 border-b`. `h2` `text-[16px] font-normal leading-[20px] text-[rgba(19,19,19,0.32)]` text "Overview". Paragraphs: `mt-5 space-y-6 text-[15px] leading-[22px] tracking-[0.15px] text-[#131313]`.
6. Visual section: `py-10 border-b`. Frame `h-[340px] sm:h-[400px] w-full overflow-hidden rounded-[8px] border border-[rgba(19,19,19,0.05)]` containing `<ProjectCardVisual type={visualType} large />`.
7. Two-column grid: `mt-10 grid grid-cols-1 gap-8 md:grid-cols-2`.
   - Architecture: `h2` as above, list `mt-4 space-y-3 text-[14px] leading-[20px]`; bullets `—` in `rgba(19,19,19,0.32)`.
   - Benchmarks: `h2` as above; table `mt-4 divide-y divide-[var(--border-hairline)] rounded-[10px] border border-[var(--border-hairline)]`; rows `flex items-center justify-between gap-3 px-3.5 py-2.5 text-[13px]`; metric `#131313`; `baseline → achieved` at `text-[11px] text-[rgba(19,19,19,0.44)] tabular-nums`; delta `text-[12px] font-medium text-[var(--sketches-cue)] tabular-nums italic` (red `#ca0808`).
8. Next project: `py-8 border-b flex items-center justify-between text-[13px]`; label `rgba(19,19,19,0.44)` "Next project"; link `inline-flex items-center gap-1.5 text-[#131313] hover:text-[var(--sketches-cue)] transition-colors` with title and `→`. Note: with one project, `nextProject` is the same project.
9. Footer: `pt-8 grid grid-cols-1 gap-6 sm:grid-cols-[1.6fr_1fr] sm:items-end`. Left `text-[13px] leading-[19.5px] text-[rgba(19,19,19,0.44)]` with a sentence containing `{profile.name}`; right `text-[12px] leading-[18px] text-[rgba(19,19,19,0.32)] sm:text-right` with `profile.copyright` (`© 2026 Amogha Shivaram`).

Animation: `.route-sheet` only. `ProjectCardVisual` has Tailwind hover transitions (`transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:...`) and CSS keyframes `helinFloatSlow` / `helinPulseSoft` (`.helin-float-slow`, `.helin-eq-bar`), which are not defined in a reduced-motion block except by the global rule. Both `group-hover` classes reference a `group` parent that this page does not set (`.group` is not on the wrapper), so the card hover motion does not trigger on this page.

Responsive: `sm` 34px/40px heading and 10/12 px padding; `md:grid-cols-2`; `sm:grid-cols-[1.6fr_1fr]` footer; `h-[340px]` to `sm:h-[400px]`.

Header and footer: layout header and footer are both hidden on `/work/*`. The page has its own "Back to home" link in the place of the header nav.

Text slots: `{project.title}`, `{project.org}`, `{project.year}`, `{project.displayUrl}`, overview, architecture, benchmarks, `{profile.name}`, `{profile.copyright}`. All come from the empty `projects` array, so none show today.

Placeholder-looking copy in the template itself (not from data): `"All engineering systems and interfaces shown here are portfolio architecture specs by {profile.name} stored in a decoupled data catalog."`. This is an unsourced claim about the work and should be checked with Amogha before any project data is added.

### 4.3 `/about-me` (and `/about`) (`src/app/about-me/page.tsx`, `src/components/about/SleepWellAboutExperience.tsx`)

`/about` (`src/app/about/page.tsx`) re-exports the `/about-me` default export. Same DOM, same behaviour, no metadata of its own.

`/about-me` is a client component with a separate visual system ("Sleep Well" template). It does not use the landing tokens (white and `#0062ff`). Its palette is:

| Name | Value | Where |
|---|---|---|
| cream | `#fdf1d0` (`--sw-cream`) | section backgrounds, hero, footer |
| cream-alt | `#fcefd2` | defined, not used in the component |
| navy | `#010d6e` (`--sw-navy`) | navy sections, cards, cobalt text |
| blue | `#2451b5` (`--sw-blue`) | cream-section text, hero title, `.hoverBtn` border |
| cobalt | `#286ff9` (`--sw-cobalt`) | ender section background (`.sectionCobalt`) |
| ring active | `#2575f6` | SectionBadge stroke on navy, cradle accents |
| gold | `#fde7af` | tilted ring, sunset illustration |
| ice | `#eef4ff` | body text on navy (`text-[#EEF4FF]/80` etc.) |
| sky | `#9ac0ff` | tilted ring |
| glow blue | `#94b8f2` (`--sw-glow-blue`) | titles, labels on navy, borders |
| stroke blue | `#0042af` | dome curve stroke |

Section background classes:
- `.sectionCream`: `background-color: var(--sw-cream); color: var(--sw-blue);`
- `.sectionNavy`: `background-color: var(--sw-navy); color: #ffffff;`
- `.sectionCobalt`: `background-color: var(--sw-cobalt); color: var(--sw-navy);`
- `.root`: `position: relative; z-index: 20; width: 100%; background-color: var(--sw-cream); color: var(--sw-blue); font-family: var(--font-ui); overflow-x: clip;`

Typography helpers (CSS Module `sleep-well.module.css`):
- `.titleSerif`: `font-family: var(--font-serif); font-weight: 400; letter-spacing: -0.02em; line-height: 1.02;` (Instrument Serif)
- `.titleSans`: `font-family: var(--font-ui); font-weight: 400; letter-spacing: -0.03em; line-height: 1.04;` (Inter)
- `.dotSubtitle`: `display: inline-flex; align-items: center; gap: 0.85rem; font-family: var(--font-ui); font-size: 0.72rem; font-weight: 500; letter-spacing: 0.14em; text-transform: uppercase;`
- `.dotBullet`: 5px circle, `background-color: currentColor`.
- `.maskReveal`: diagonal mask `linear-gradient(-15deg, transparent calc(100% - var(--mask-progress)), #000 calc(145% - var(--mask-progress)))`, `--mask-progress: 100%` by default.

Page order (sections, with theme for the HUD contrast logic):

| # | Section (`data-*` attribute) | Theme | Heading or key text (data key) |
|---|---|---|---|
| 0 | Preloader (portal to body, `role="dialog"` `aria-label="Welcome curtain"`) | cream | "Loading ..." then button "Enter Site" |
| 1 | Hero `data-hero-section`, `data-hud-theme="cream"`, `min-h-[92svh] pt-36 md:pt-40 pb-10` | cream | `hero.subtitle`, `hero.titleLines` ("SLEEP", "WELL", "CREATIVE"), `hero.scrollPrompt` |
| 2 | Introduction 01 `data-intro-section`, `py-28 md:py-40` | cream | `introduction.index`, `.subtitle`, `.statement` |
| 3 | Stats / dome `data-hud-theme="navy"`, `pt-24 pb-32` | navy | `stats.titleSerif`, `.titleSans`, `.body`, clock (`clockLabel`, `clockStops`, `clockTarget`), `bottomLabel`, `bottomBody` |
| 4 | Spacer 1 (button, insight trigger) `min-h-[48svh]` | navy | `spacer1.text` ("Sleep Well") |
| 5 | Importance 02 (ECG) `py-28` | navy | `importance.*` (titles, `leftLabel`, `leftBody`, `rightLabel`, `rightBody`) |
| 6 | Spacer 2 (orb button) `min-h-[40svh]` | navy | `spacer2.label` |
| 7 | On the clock 03 (word orbit) `py-28` | navy | `onClock.*` (24 `orbitWords`) |
| 8 | Encounter the balance 04 (cradle) `py-28` | cream | `encounter.*` |
| 9 | Drop the cans (rotating rings) `py-28 text-center` | navy | `dropCans.*` |
| 10 | Blue light quote `min-h-[55svh] py-24` | navy | `phoneSpacer.quote` |
| 11 | The balance 05 (3D rings) `data-balance-section` `py-28` | navy | `theBalance.*` |
| 12 | Spacer 3 (pill button) `min-h-[36svh] py-14` | navy | `spacer3.label` |
| 13 | Sleep cycle 06 (2 x 2 grid of stages) `py-28` | navy | `cycle.*`, `stages` |
| 14 | Solution 07 (6 tip cards) `py-28` | navy | `solution.*`, `tips` |
| 15 | Ender `data-ender-section`, `sectionCobalt py-36 text-center` | cobalt | `ender.subtitle`, `ender.statements` (2) |
| 16 | Footer `<footer data-hud-theme="footer">`, `sectionCream pt-24 pb-14` | cream | `footer.*`, `CrescentEmblem` |

Details per section (quoted from code):

- Hero title: `text-[clamp(4.2rem,14vw,11.5rem)] leading-[0.88] tracking-[-0.03em] text-[#2451B5]`, `titleSerif maskReveal block`, each line `data-hero-line`. Subtitle `text-[#2451B5] justify-center` (`.dotSubtitle`). Scroll prompt `flex items-center gap-3 text-xs tracking-[0.06em] text-[#2451B5]` with a 24px circle `bg-[#2451B5] text-[#FDF1D0]` containing `↓`.
- Introduction statement: `text-[clamp(2rem,4.4vw,4.1rem)] leading-[1.12] text-[#2451B5]`, `titleSerif maskReveal`, `data-intro-statement`. The section is `max-w-5xl space-y-10`.
- Stats heading: `h2` with `titleSerif` `text-5xl md:text-7xl text-[#FDF1D0]`, `titleSans` `text-4xl md:text-6xl text-[#94B8F2]`. Body `max-w-md text-base leading-relaxed text-[#EEF4FF]/80`.
- Clock: `data-clock-face` `h-72 w-72 md:h-88 md:w-88 rounded-full border border-[#94B8F2]/30 p-5`. Numbers `titleSerif h-12 text-[2.6rem] leading-[3rem] text-[#FDF1D0]`, scrolled by `translateY(-{clockStep * 3}rem)` with `transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]`. `clockStops`: `"00.00"`, `"04.12"`, `"06.57"`, `"08.00"`. `clockTarget` `text-xs tracking-[0.14em] text-[#2575F6]`.
- SVG path draw (`data-draw-path`): `viewBox="0 0 900 180"`, four `stroke` paths in `#94B8F2` and `#FDF1D0`, `stroke-width` 1.2 to 1.4.
- Insight buttons (spacers 1, 2, 3 and the ECG and orbit and balance headings): hover tooltip via `InsightCursor` (fixed, `max-width: 240px`, `padding: 0.7rem 1rem`, `border-radius: 14px`, `background-color: var(--sw-navy)`, `border: 1px solid rgba(148,184,242,0.35)`, `color: var(--sw-cream)`, `font-family: var(--font-serif)`, `font-size: 0.95rem`, `box-shadow: 0 12px 30px rgba(1,13,110,0.32)`). Discovered insights light up in the HUD dots.
- Importance ECG: `viewBox="0 0 900 220"`, `stroke="#2575F6" strokeWidth="2.5"` draw path; base path at `rgba(148,184,242,0.22)`.
- Word orbit: `.orbitRing` `width/height: clamp(270px, 60vmin, 560px)`, `border: 1px solid rgba(37,117,246,0.4)`, `border-radius: 999px`. Words `.orbitWord` `font-size: clamp(0.62rem, 1.05vmin, 0.82rem)`, `letter-spacing: 0.14em`, `color: rgba(255,255,255,0.5)`, hover `#ffffff`.
- Cradle: three orbs `h-16 w-16 md:h-24 md:w-24 rounded-full border-2 border-[#2451B5]`; arms `h-40 w-[1.5px]` and `w-[1px]`, `bg-[#2451B5]`.
- Drop the cans: `h-72 w-72 md:h-88 md:w-88` ring stack; `svg viewBox="0 0 240 240"` with `strokeDasharray="6 10"`.
- Blue-light quote: `text-[clamp(2.2rem,5vw,4.5rem)] leading-[1.1] text-[#FDF1D0]`, `max-w-3xl`.
- 3D rings: `.ringsPerspective { perspective: 900px }`, `.ringsStack { width/height: clamp(260px, 52vw, 520px); transform: rotateX(55deg); transform-style: preserve-3d; }`, `.tiltedRing { position: absolute; inset: 0; margin: auto; border-radius: 999px; filter: drop-shadow(0px 32px 16px rgba(0,0,0,0.45)); transition: transform 400ms cubic-bezier(0.23,1,0.32,1); }`. Ring fills `#FDE7AF`, `#EEF4FF`, `#9AC0FF`, `#2575F6`, `#010D6E` at 100%, 80%, 60%, 42%, 22%.
- Sleep cycle stages: cards `flex items-start gap-6 rounded-2xl border border-[#94B8F2]/15 bg-[#010D6E]/60 p-6`; orbs `h-28 w-28 md:h-36 md:w-36 rounded-full border border-[#94B8F2]/50 p-1.5`.
- Solution tips: `data-tip-card`, `grid gap-8 md:grid-cols-12`; alternating order with `md:[&>*:first-child]:order-2`; title `titleSerif text-3xl md:text-5xl text-[#FDF1D0]`, prefix `{tip.emoji}`; description `max-w-md text-base leading-relaxed text-[#EEF4FF]/80`. Visual `PointillistCardVisual` with `aspect-square w-full rounded-[22px] border border-[#94B8F2]/25 .pointillistBg`.
- Ender: `sectionCobalt relative overflow-hidden px-6 py-36 text-center`; two `PointillistCardVisual` cards `w-36 md:w-52` rotated `-6deg` and `6deg`; statements `text-[clamp(2rem,4.5vw,3.8rem)] leading-[1.12] text-[#010D6E]`.
- Footer: `CrescentEmblem className="h-10 w-7"` then `span font-serif text-xl tracking-wide text-[#010D6E]` (Tailwind `font-serif`, not the project serif; see section 9). CTA: `Link className={styles.hoverBtn}` to `footer.ctaHref` = `/projects`. Links `.linedLink` uppercase, `tracking 0.14em`, `text-xs`: HOME `/`, PROJECTS `/projects`, CONTACT `/contact`. Credits `text-[11px] tracking-[0.1em] text-[#2451B5]/70 uppercase`. Copyright row `text-xs tracking-[0.1em] text-[#2451B5] uppercase`. A bottom horizon `svg viewBox="0 0 1440 220" preserveAspectRatio="none"` `h-36 opacity-45`.
- `.hoverBtn`: `padding: 0.9rem 2rem; border-radius: 999px; border: 1px solid var(--sw-blue); color: var(--sw-blue); font-size: 0.78rem; letter-spacing: 0.12em; text-transform: uppercase; overflow: hidden;` hover `background-color: var(--sw-blue); color: var(--sw-cream);` in 220ms.

HUD (fixed, portalled to `document.body` inside `.swVars`, shown on every section):
- `.hudTopEmblem`: `top: calc(var(--nav-height) + 1rem); left: 50%; z-index: 35;` `CrescentEmblem h-14 w-10`.
- `.hudNoteTrigger`: `top: calc(var(--nav-height) + 1rem); right: 1.5rem; z-index: 36;`, label "THE NOTE" shown `sm:inline`, circle `.noteCircle` 44px with 2x2 dots SVG that rotates 180deg on hover.
- `.insightsPanel`: `left: 1.25rem; bottom: 1.25rem; z-index: 36; padding: 0.55rem 0.9rem; border-radius: 999px; background-color: rgba(253,241,208,0.9); backdrop-filter: blur(8px); border: 1px solid rgba(36,81,181,0.18); font-size: 0.75rem;`. Label "Insights", hover "Find the sleeping Insights". Six dots `.insightDot` 6px; active `.insightDotActive` 20px wide in `#2575F6`. Hidden (`opacity-0 pointer-events-none`) on the footer section.
- `.soundToggle`: `right: 1.5rem; bottom: 1.25rem; z-index: 36; width: 48px; height: 34px;`. Sound is a generated Web Audio tone pair (174 Hz and 261.63 Hz sine, gain 0.025), not an audio file. Off by default. `aria-label` "Play ambient sound" / "Mute ambient sound".
- `TheNoteModal` (fixed `z-[80]`, `bg-[#FDF1D0]`, `px-6 py-10 md:px-14 md:py-12`): opens from the HUD "THE NOTE" button. Its visual is a placeholder: `"Visual Note Slot"` and `"00:00 / 00:36"` (or `"Playing Visual Note"` and `"00:12"` while "playing", which only toggles state). See section 8.
- Preloader (`.preloader`): fixed, z 70, cream. Dots `.loadingDot` animate `floatFade 0.9s ease-in-out infinite` with delays 0, 160, 320 ms. "Enter Site" button `.enterBtn` `border-radius: 999px; padding: 0.75rem 2.2rem; font-family: var(--font-serif); font-size: 1.55rem;`, hover `letter-spacing: 0.08em` (260ms). On enter, `.preloaderExiting` (opacity 0, `translateY(-2.5%)`) and `gone` after 620 ms.

Animation (GSAP, `gsap.context` inside a `useEffect` keyed on `entered`):
- Hero lines: `fromTo("[data-hero-line]", { opacity: 0, y: 26, "--mask-progress": "0%" }, { opacity: 1, y: 0, "--mask-progress": "100%", duration: 0.9, stagger: 0.12, ease: "power3.out" })`, starts only after the preloader is entered.
- Scroll prompt: `to("[data-scroll-prompt]", { opacity: 0, y: -12, scrollTrigger: { trigger: "[data-hero-section]", start: "top top", end: "bottom 70%", scrub: true } })`.
- Intro statement: scrubbed `fromTo` opacity 0.28 to 1 and mask 20% to 100%, trigger `[data-intro-section]`, `start: "top 75%", end: "center 45%"`.
- Draw paths: `strokeDashoffset` to 0, `ease: "none"`, `scrub: true`, trigger = `path.closest("section")`, `start: "top 75%", end: "center 35%"`.
- Clock: `ScrollTrigger.create({ trigger: "[data-clock-face]", start: "top 80%", end: "bottom 25%", scrub: true, onUpdate })` sets the `clockStep` state.
- Tilted rings: `to("[data-tilted-ring]", { y: (i) => (i - 1.5) * -14, scale: (i) => 1 + i * 0.015, scrub, trigger "[data-balance-section]", start "top 75%", end "bottom 35%" })`.
- Solution ornament: `fromTo("[data-solution-ornament]", { scale: 0.72, opacity: 0.45 }, { scale: 1.08, opacity: 1, scrub, start "top 85%", end "bottom 35%" })`.
- Tip cards: `fromTo(card, { opacity: 0, y: 34, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.72, ease: "power3.out", scrollTrigger: { start: "top 82%", once: true } })`.
- Ender parallax: `to(card, { y: idx % 2 === 0 ? -48 : 42, scrub, trigger "[data-ender-section]", start "top bottom", end "bottom top" })`.
- CSS keyframes: `pendulumLeft`/`pendulumRight` 2.8s `cubic-bezier(0.45,0.05,0.55,0.95)` infinite (cradle arms); `rotateSlow` 45s linear infinite (`.orbitalDirections`); `waveFlow` 1.2s linear infinite (sound wave when on).

Reduced motion (about-me): `PreloaderOverlay` skips straight to `onEnter()` and renders nothing; GSAP block returns right after the HUD-theme trigger setup (hero entrance, scrubs, draws, parallax all skipped); CSS `.loadingDot`, `.soundWaveActive`, `.pendulumArmLeft`, `.pendulumArmRight`, `.orbitalDirections` get `animation: none !important`; `.maskReveal` mask removed; global rule also applies. Note: `.tiltedRing` and `.enterBtn` transitions are not disabled apart from the global `transition-duration: 0.01ms`.

Responsive (about-me): 
- Hero title `clamp(4.2rem,14vw,11.5rem)` (mobile floor about 67px at 390 wide).
- Sections: `px-6`; `py-28` to `md:py-40` on intro; `md:grid-cols-12`, `md:col-span-6`, `md:col-span-7`, `md:col-span-5` for splits; `md:grid-cols-2` for two-column text blocks.
- Titles: `text-4xl md:text-6xl` (about 36px / 60px); `text-5xl md:text-7xl` on stats serif; `text-3xl md:text-5xl` on tips and cycle sans.
- Clock and rings: `h-72 w-72 md:h-88 md:w-88` (288px / 352px).
- HUD on mobile: nothing in the HUD is hidden by breakpoint except the "THE NOTE" text label, which is `hidden sm:inline`. The emblem, the note circle, the insights panel and the sound toggle stay fixed in place at every width.

Header and footer: the layout header (sticky, 52px, `bg-[var(--bg-canvas)]`) sits above the `.root` (z 20) because the header is z 40. The layout footer is not shown. The page uses its own footer (section 16). The "Contact" nav link goes to `/about-me#contact`, but no element with `id="contact"` exists on this page (see section 5).

Text slots: every heading, body and label comes from `sleepWellData.ts`. The data is template copy (section 8), not Amogha's.

### 4.4 `/contact` (`src/app/contact/page.tsx`)

Client component. Page order:

1. Container: `<div className="pt-[124px] pb-16 md:pt-[144px]">` then `helin-case-container flex flex-col items-center text-center`.
2. Back link: `inline-flex h-[30px] items-center gap-1.5 rounded-[8px] border border-[rgba(19,19,19,0.12)] bg-white px-3 text-[14px] text-[rgba(19,19,19,0.44)] transition-colors hover:border-[rgba(19,19,19,0.28)] hover:text-[#131313]`. Text "Back to home", arrow `&larr;`. Link to `/`.
3. Header block: `header.mt-10 flex flex-col items-center`.
   - `h1`: `bg-white px-3 py-0.5 font-helin-italic text-[32px] font-normal leading-[1.32] tracking-[0.32px] text-[#131313]`. Text: "Let's start a conversation!"
   - Subline: `p.mt-2 max-w-[500px] bg-white px-3 py-1 text-[16px] sm:text-[18px] leading-[1.4] tracking-[0.36px] text-[#131313]`. Shows `profile.availabilityNote` when set, otherwise `<span data-slot className="text-[var(--ink-category)]">[add availability note]</span>`. Today: the placeholder shows.
   - Cue: `p.mt-6 bg-white px-3 py-0.5 font-helin-cue text-[14px] leading-[19.6px]` (red `#ca0808`, Roboto italic). Text: "Copy email or click directly to compose".
4. Contact card: `section.mt-10 flex w-full max-w-[460px] flex-wrap items-center justify-between gap-4 rounded-[12px] border border-[var(--border-hairline)] bg-white px-5 py-4 text-left`.
   - Email: when set, `<a href="mailto:...">` with `text-[17px] font-medium tracking-[-0.02em] text-[#131313] hover:text-[var(--accent-link)]`. Otherwise `[add email]` placeholder span `text-[17px] text-[var(--ink-category)]`. Today: the placeholder shows.
   - Copy button: `rounded-[8px] border border-[rgba(19,19,19,0.16)] px-3.5 py-1.5 text-[13px] text-[#131313] hover:bg-[var(--bg-plate)] disabled:cursor-not-allowed disabled:opacity-55`. Disabled while `profile.email` is empty. Label "Copy address", or "Copied" for 2200 ms after clicking.

Colours and borders: `#131313` text; card border `rgba(19,19,19,0.08)`; button border `rgba(19,19,19,0.16)`; `--bg-plate #f7f7f7` on hover.

Animation: none beyond `.route-sheet`. Transitions: `transition-colors` on the back link; the email link has no transition class.

Reduced motion: global rule only.

Responsive: container (`helin-case-container`: 720px max, 20px padding, 0 at 780px+). Heading `text-[32px]` at all widths (no `sm` override on this page). Subline `sm:text-[18px]`. Card `flex-wrap` so the button wraps under the email on narrow screens. Card max 460px.

Header and footer: layout header (nav active state: none, because `/contact` is not in `FloatingNavPill`). Layout `QuietFooter` shows (copyright only). The page does not reuse the landing CTA component; the "Contact me" pill in the header is the only CTA and points to `/about-me#contact`.

Text slots:
- `Let's start a conversation!`: template-style copy; owner to confirm.
- Cue line: template-style copy; owner to confirm.
- Subline and email: placeholders (`[add availability note]`, `[add email]`).
- "Copy address": functional button; disabled today.

### 4.5 `/notes` (`src/app/notes/page.tsx`)

Page order:

1. Container: `pt-[124px] pb-16 md:pt-[144px]` then `helin-case-container`.
2. Centered block (`text-center`): back link `Back to home` (same class string as `/contact`).
3. `header.mt-8 flex flex-col items-center`:
   - `h1`: `bg-white px-3 py-0.5 font-helin-italic text-[30px] sm:text-[32px] font-normal leading-[1.32] tracking-[0.32px] text-[#131313]`. Text "Welcome to my engineering notes!"
   - Subline: `p.mt-2 max-w-[520px] bg-white px-3 py-1 text-[16px] sm:text-[18px] leading-[1.4] tracking-[0.36px]` containing `<span data-slot className="text-[var(--ink-category)]">[add notes intro]</span>`.
   - Cue: `p.mt-6 bg-white px-3 py-0.5 font-helin-cue text-[14px] leading-[19.6px]`. Text "Select any essay below to read the full field report".
4. List: `div.mt-12 divide-y divide-[var(--border-hairline)] rounded-[12px] border border-[var(--border-hairline)] bg-white px-6 sm:px-8`.
   - Empty today: `<p data-slot className="py-7 text-center text-[14px] text-[var(--ink-category)]">[add notes]</p>`.
   - When notes exist, each item is `Link` `group block py-7 transition-opacity` with:
     - meta row `flex flex-wrap items-baseline justify-between gap-2 text-[12px] text-[rgba(19,19,19,0.44)]` (topic and readTime left, date right);
     - title `h2.mt-2 text-[18px] font-medium tracking-[-0.02em] text-[#131313] group-hover:text-[var(--accent-link)] transition-colors`;
     - excerpt `p.mt-2 text-[14px] leading-[20px] text-[rgba(19,19,19,0.62)]`.

Animation: none beyond `.route-sheet`. `transition-opacity` on the row link has no visible change; title colour changes to `#2189ff` on hover (Tailwind `transition-colors`).

Reduced motion: global rule only.

Responsive: heading `text-[30px] sm:text-[32px]`; subline `sm:text-[18px]`; list padding `px-6 sm:px-8`; meta row wraps (`flex-wrap`).

Header and footer: layout header and `QuietFooter` (copyright only). Does not reuse the landing CTA.

Text slots: heading, cue: template copy. `[add notes intro]` and `[add notes]`: placeholders. Note rows: will come from `notes` in `src/data/portfolio.ts`, currently `[]`.

### 4.6 `/notes/[slug]` (`src/app/notes/[slug]/page.tsx`)

Not reachable: `generateStaticParams` returns `[]`, and the page calls `notFound()`.

Page order (for when data exists):

1. `<article className="pt-[124px] pb-16 md:pt-[144px]">`, `.helin-case-container`.
2. Card: `rounded-[12px] border border-[var(--border-hairline)] bg-white px-6 py-8 sm:px-10 sm:py-10`.
3. Back link "All notes" to `/notes`, same class as the back link on `/contact` but without `bg-white`.
4. `header.mt-10 pb-8 border-b`: meta line `font-helin-cue text-[13.5px]` with `{topic} · {date} · {readTime}`; `h1.mt-2 font-helin-italic text-[30px] sm:text-[34px] font-normal leading-[1.22] tracking-[0.2px] text-[#131313]`.
5. Body: `div.py-8 space-y-6 text-[15px] leading-[1.68] text-[#131313]`. Excerpt `p.text-[17px] leading-[1.5] text-[rgba(19,19,19,0.72)]`, then each `body` paragraph.

Animation: `.route-sheet` only. Reduced motion: global rule only. Responsive: `sm` heading 34px, card padding `sm:px-10 sm:py-10`.

Header and footer: layout header and `QuietFooter`. No CTA reuse.

Text slots: all from `notes` (empty today).

### 4.7 `/library` (`src/app/library/page.tsx`, `Library.tsx`, `library.module.css`)

Functional page: a personal list stored in the browser (`localStorage` key `amogha-local-library`). Not in the nav. Server page reads `searchParams.category`; `"Harry Potter"` maps to `"Fiction"`, `"Reading"` stays, anything else is matched against `categories` (`["Fiction", "Series"]`) or falls back to `"All"`. Component is keyed on the initial category to remount.

Page order:

1. `<div className="editorial-shell ${styles.page}">`. `editorial-shell` has no CSS rule anywhere (grep found none). Only `styles.page` applies:
   - `.page`: `min-height: 78vh; padding-block: clamp(110px, 12vw, 150px) clamp(80px, 12vw, 140px); max-width: 720px; margin-inline: auto; padding-inline: 20px;`.
2. `header.heading`: `display: grid; grid-template-columns: 0.65fr 1.35fr; gap: 24px; padding-bottom: clamp(44px, 7vw, 86px); border-bottom: 1px solid var(--border-hairline);`.
   - `h1.title`: `grid-column: 1 / -1; margin: 0; font: 400 clamp(2.2rem, 5vw, 3rem)/1.05 var(--font-serif); font-style: italic; letter-spacing: -0.02em;` Text "Library".
   - `p` (last child): `grid-column: 2; max-width: 48ch; margin: 26px 0 0; color: var(--ink-secondary); font-size: 15px; line-height: 1.65;` Text "Keep a reading and series list on this device."
3. Add form: `form.add`: `display: grid; grid-template-columns: minmax(180px, 2fr) minmax(145px, 0.8fr) auto; gap: 10px 22px; align-items: end; margin-top: 30px; max-width: 810px;`. Labels 11px uppercase `letter-spacing: 0.04em`, colour `--ink-secondary`. Inputs and select `height: 44px; margin-top: 6px; padding: 0 10px; border: 1px solid var(--border-strong); border-radius: 8px; background: var(--bg-surface);`. Button `min-height: 44px; padding: 0 14px; border-radius: 8px; background: var(--ink-primary); color: white; font-size: 12px;` hover `opacity: 0.88`, disabled `opacity: 0.45`. Button label "Add title" with `Plus` icon (lucide, 17px, stroke 1.5).
4. Notice / empty: `.notice, .empty { margin: 26px 0 0; color: var(--ink-meta); font-size: 13px; }`. Texts: "Saving on this device is unavailable." and "Add a book or series to start your list."
5. When items exist: `.filters` (`display: flex; align-items: end; justify-content: space-between; gap: 10px 20px; margin-top: clamp(48px, 7vw, 82px); padding-bottom: 10px; border-bottom: 1px solid var(--border-hairline);`) with buttons `All`, `Reading`, `Fiction`, `Series`. Active button `aria-pressed="true"` (colour `#131313`, underline `::after` `background: var(--accent-link)` `#2189ff`, `transition: transform 220ms var(--ease-expo)`), and a Search `input` (`width: min(220px, 40%)`).
6. Results list `.results`: `li` grid `minmax(0, 1fr) 120px 128px 38px`, `min-height: 72px; padding: 10px 0; border-bottom: 1px solid var(--border-hairline);`. Title `strong` `font: 500 clamp(1.1rem, 2vw, 1.35rem)/1.2 var(--font-ui); letter-spacing: -0.02em;`. Category and any `span` `font-size: 11px; color: var(--ink-meta)`. Status `select` `min-height: 40px; border-radius: 8px;`. Remove `button` `min-height: 44px; color: var(--ink-secondary)`, hover `#2189ff`, with `X` icon.
7. Empty filter text "No titles match this filter." (`.empty`).

Animation: underline `scaleX` 220ms on the filter. Otherwise none; the route fade (`.route-sheet`) applies. No reduced-motion rule beyond the global one (the underline transition is covered by the global `transition-duration: 0.01ms`).

Responsive (`library.module.css` line 140, `@media (max-width: 700px)`): heading becomes one column; `.add` becomes `minmax(0, 1fr) auto` with the first label full width; `.filters` stacks vertically and labels become `width: 100%`; `.results li` becomes `minmax(0, 1fr) auto` with `row-gap: 4px`; strong spans full width.

Header and footer: layout header and `QuietFooter` (the `/library` path is not excluded). Uses `lucide-react` icons, which are not used on the landing page.

Text slots: "Library", "Keep a reading and series list on this device.", "Title", "Category", "Search", "Add title", "Saving on this device is unavailable.", "Add a book or series to start your list.", "No titles match this filter.", "Status for {title}", "Remove {title}", and the category options. These are functional UI strings, not placeholders. Whether this list belongs on the public portfolio is an owner decision (not in the brief). Also note the `aria-label` on the `Filter by category` group.

### 4.8 `/sketches` and `/lab` (`src/app/sketches/page.tsx`, `src/app/lab/page.tsx`, `src/components/sketches/SketchCanvas.tsx`)

`/lab` is `export { default, metadata } from "../sketches/page";`. Same page.

Page order:

1. Wrapper: `<div className="min-h-[100svh] pt-[124px] md:pt-[144px]">`.
2. Header: `header.mx-auto flex max-w-[540px] flex-col items-center px-5 text-center`.
   - `h1`: `bg-white px-3 py-0.5 font-helin-italic text-[28px] sm:text-[32px] font-normal leading-[1.32] tracking-[0.32px] text-[#131313]`. Text "Welcome to my engineering sketches!"
   - Subline: `p.mt-2 bg-white px-3 py-1 text-[16px] sm:text-[18px] leading-[1.4] tracking-[0.36px] text-[#131313]`. Text: "Don't be misled by the word 'sketch', most of the tools here belong to projects I've been building." then `<span className="text-[var(--ink-role)]">` "Enjoy browsing!" (note: the span is `text-[var(--ink-role)]` in JSX; the value is `rgba(19,19,19,0.32)`).
   - Cue: `p.mt-6 bg-white px-3 py-0.5 font-helin-cue text-[14px] leading-[19.6px]`. Text "Feel free to drag and explore the sketches".
3. `SketchCanvas`: container `relative mx-auto w-full max-w-[1160px] px-5 pt-10 pb-24`. Grid `grid grid-cols-1 gap-6 md:grid-cols-2 lg:block lg:relative lg:min-h-[650px]`. At `lg` the five nodes are absolutely positioned: `lg:absolute lg:left-[var(--desk-left)] lg:top-[var(--desk-top)]`.

Five draggable cards (pointer events, no library; `data-sketch-node`; node class `rounded-[20px] cursor-grab active:cursor-grabbing select-none touch-none transition-shadow duration-300 hover:shadow-[0_14px_34px_rgba(0,0,0,0.06)]`):

| Card (id) | Desk left / top | Width at `lg` | Content |
|---|---|---|---|
| `bloom` | 4% / 24px | `lg:w-[310px]` | Bloom filter: 32-cell grid (`grid-cols-8 gap-1`), keys `raft`, `wal`, `crdt`, probe input, "Insert" button; `k = 3 · m = 32` |
| `quorum` | 64% / 10px | `lg:w-[310px]` | Dark card `bg-[#161616] text-white rounded-[14px] p-5`: "Alignment on Quorum", "Raft WAL batching & fsync budget", "4:15 PM", "Peers 3 / 3 healthy", "Tail p99 target ≤ 2.0 ms" (`#4EA4FF`), Yes / No / Maybe toggle (default Yes) |
| `spring` | 34% / 155px | `lg:w-[320px]` | "Spring Settling": SVG 240 x 68 polyline, sliders stiffness 80 to 420 (default 210) and damping 8 to 50 (default 28), `ζ` readout |
| `receipt` | 8% / 355px | `lg:w-[250px]` | `rounded-[4px] bg-[#FCFCFB]`: "Latency Receipt #408", "San Francisco · io_uring 6.8", "WAL group commit 1.80 ms", "Snapshot stream 4.12 ms", "Linearizable read 0.41 ms", "Delta vs baseline -62.5%" |
| `empty` | 67% / 320px | `lg:w-[280px]` | "No alerts firing", "Every cluster shard settled under its tail-latency budget.", "Run Verification" (a `div`, not a button) |

Values for the common card: `rounded-[14px] border border-[rgba(19,19,19,0.08)] bg-white p-4 shadow-[0_6px_22px_rgba(0,0,0,0.04)]`. Bloom bits: on `border-[#131313] bg-[#131313] text-white`; off `bg-[#FAFAFA] text-[rgba(19,19,19,0.38)]`; highlighted `ring-1 ring-[#2189FF]`. Insert button `bg-[#131313] text-white`.

Colours: `#131313`, `#161616`, `#4EA4FF`, `#2189FF`, `#FCFCFB`, `#FAFAFA`, `#F4F4F5`.

Animation: GSAP `fromTo("[data-sketch-node]", { opacity: 0, y: 18, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.07, ease: "power3.out" })` inside `gsap.context` on mount, skipped under reduced motion (the nodes then render visible). Hover shadow `transition-shadow duration-300`. Dragging is direct pointer tracking (no tween). `zIndex` rises on `bringToFront`.

Reduced motion: GSAP skipped in JS; the global CSS rule still applies to the shadow transition.

Responsive: heading `text-[28px] sm:text-[32px]`; subline `sm:text-[18px]`; grid one column below `md`, two columns from `md` (`md:grid-cols-2`), free-positioned desk from `lg` (1024px) with `lg:min-h-[650px]`; canvas `max-w-[1160px] px-5 pt-10 pb-24`. Card widths are `lg` only; below `lg` cards are in normal flow and full column width.

Header and footer: layout header (nav active state: none) and `QuietFooter` (copyright only). No CTA reuse.

Text slots: the heading, subline, cue, and card copy above. The card copy includes invented figures (`1.80 ms`, `4.12 ms`, `0.41 ms`, `-62.5%`, `4:15 PM`, `≤ 2.0 ms`, `3 / 3 healthy`, `#408`, `San Francisco · io_uring 6.8`). These are not sourced from Amogha (section 8). Code comments say "Helin's exact ... from /sketches", which shows the content was borrowed from the reference site.

### 4.9 Not found (no `not-found.tsx`)

Next.js default 404 is used, inside the root layout. The header is shown (nothing hides it for unknown paths); the footer shows (`QuietFooter` only hides a fixed list). `/notes/[slug]` with an unknown slug and `/work/[slug]` with any slug both reach this.

## 5. Header nav mapping and the Menu

Header (`FloatingNavPill.tsx`, mounted in the layout, hidden only for `pathname.startsWith("/work/")`). Sticky, `h-[var(--nav-height)]` (52px), `bg-[var(--bg-canvas)]`, `max-w-[1320px]`, `px-[20px] min-[700px]:px-[32px]`.

| Element | Route | Notes |
|---|---|---|
| Wordmark "Amogha Shivaram" | `/` | `font-helin-ui text-[16px] font-normal leading-[24px] text-[var(--ink-primary)]` |
| "Home" | `/` | active when `pathname === "/"` |
| "Projects" | `/projects` | active when `pathname === "/projects"` |
| "About" | `/about-me`, with `altHref: "/about"` | active when `pathname` is `/about-me` or `/about` |
| "Menu" | opens the overlay `#dark-menu`, no route | `aria-expanded`, `aria-controls="dark-menu"` |
| "Contact me" (blue pill) | `/about-me#contact` | `h-[40px] min-w-[105px] rounded-[999px] bg-[var(--blue)] px-[22px] text-[15px] text-[var(--bg-canvas)]`, hover `#0055dd`. `#contact` anchor does not exist (section 9) |

The three nav links are `hidden min-[700px]:inline-flex`, so below 700px the header shows the wordmark, "Menu", and "Contact me" only. Link colour: active `#131313`, inactive `rgba(19,19,19,0.56)`, hover and focus `#131313`, `transition-[color] duration-200`.

Active state does not light up on `/contact`, `/notes`, `/notes/[slug]`, `/library`, `/sketches`, `/lab`.

"Menu" (`DarkMenu.tsx`, `#dark-menu`): a full-screen overlay, not a separate route. Entries (index label, text, href):

| Index | Label | href |
|---|---|---|
| (01) | Home | `/` |
| (02) | Projects | `/projects` |
| (03) | About | `/about-me` |
| (04) | Contact | `/about-me#contact` |

Overlay: `.amogha-dark-menu` `position: fixed; inset: 0; z-index: 50; background: var(--menu-bg); color: var(--menu-ink); clip-path: inset(0 0 100% 0)` closed, `inset(0 0 0 0)` open. Open transition `clip-path 800ms var(--ease-menu)`; close `clip-path 500ms` with `visibility 0s linear 500ms`. Top bar: "Menu" label `text-[14px] leading-[18.48px] text-[var(--menu-ink-muted)]`; "Close" button `h-[40px] rounded-[6px] bg-[var(--menu-control-bg)] px-4 text-[14px] font-medium leading-[16.8px]`.

Links: `.amogha-menu-link` `font-family: var(--font-serif); font-style: italic; font-size: 26px; line-height: 39px; letter-spacing: 0.52px;` and at `min-width: 768px` `font-size: 39px; line-height: 1.5`. Index `(01)` absolute, `right: calc(100% + 16px)`, Inter 14px, muted colour. Label rises from `translateY(110%)` to 0 with `900ms var(--ease-expo)`, delay `260ms + i * 70ms`. Hover shifts the word right 12px in 400ms. List padding `pl-[56px] sm:pl-[88px]`, gap `gap-3 sm:gap-4`.

Behaviour: `document.querySelector("main")` gets `inert` while open; Escape closes; Tab is trapped; focus goes to "Close" on open and back to the Menu button on close. Clicking a link closes it and removes `inert`. For `/about-me#contact` on `/about-me` the code calls `document.getElementById("contact")?.scrollIntoView()`, which does nothing because no such element exists.

The menu is not rendered on `/work/*` (the whole `FloatingNavPill` returns null there).

## 6. Animation inventory (non-landing routes)

| Where | What | Library | Trigger | Duration and easing | Stagger or notes | Reduced motion |
|---|---|---|---|---|---|---|
| All routes | `.route-sheet` fade and rise | CSS keyframes `helinRouteReveal` | mount of `template.tsx` | 0.34s `cubic-bezier(0.16,1,0.3,1)`, `both` | none | duration 0.01ms (global) |
| All routes, first visit per session | Intro curtain (counter 0 to 100, then lift) | inline script, CSS `transform` | page load | counter 1200ms ease-out cubic; lift `transform 500ms cubic-bezier(0.76,0,0.24,1)`; failsafe 1280ms and CSS `introFailsafe 0s 4s` | none | class not added; `.intro-curtain { display: none !important }` |
| All routes | Smooth scroll | Lenis + GSAP ticker | mount | `duration: 1.05`, custom expo easing | none | Lenis not started (`matchMedia`) |
| All routes | Header link colour | Tailwind `transition-[color] duration-200` | hover/focus | 200ms | none | global |
| All routes | Header "Contact me" background | Tailwind `transition-[background-color] duration-200` | hover | 200ms | none | global |
| All routes | Menu overlay open/close | CSS `clip-path` + `visibility` | `data-open` | open 800ms, close 500ms, `cubic-bezier(0.19,1,0.22,1)` | rise labels delay `260ms + i*70ms` | `transition: none !important`; `display` none/flex; `clip-path: none` |
| `/projects` | link underline | Tailwind `hover:underline` | hover | none | none | n/a |
| `/contact`, `/notes`, `/notes/[slug]` | back link colour and border | Tailwind `transition-colors` (Tailwind default 150ms) | hover | default | none | global |
| `/notes` | title colour | Tailwind `transition-colors` | hover on row | default | none | global |
| `/library` | filter underline | CSS `transform: scaleX` | `aria-pressed` | 220ms `var(--ease-expo)` | none | global |
| `/library` | remove and select states | none | n/a | n/a | n/a | n/a |
| `/sketches`, `/lab` | five cards enter | GSAP `fromTo` | mount (`gsap.context`) | 0.6s `power3.out` | `stagger: 0.07` | skipped entirely in JS |
| `/sketches`, `/lab` | card shadow on hover | Tailwind `transition-shadow duration-300` | hover | 300ms | none | global |
| `/about-me`, `/about` | preloader dots | CSS `floatFade` | constant | 0.9s ease-in-out infinite | delays 0, 160, 320 ms | `animation: none !important` |
| `/about-me`, `/about` | preloader exit | CSS `transition` | "Enter Site" click | opacity 500ms `cubic-bezier(0.23,1,0.32,1)`, transform 650ms `cubic-bezier(0.76,0,0.24,1)` | none | skipped (auto-enter) |
| `/about-me`, `/about` | hero lines | GSAP `fromTo` | after entering the preloader | 0.9s `power3.out` | `stagger: 0.12` | skipped in JS |
| `/about-me`, `/about` | scroll prompt fade | GSAP `to` with `scrub: true` | scroll | scroll-linked | none | skipped in JS |
| `/about-me`, `/about` | intro statement mask and opacity | GSAP `fromTo` with `scrub` | scroll | scroll-linked | none | skipped in JS; `.maskReveal` mask removed by CSS |
| `/about-me`, `/about` | SVG path draws | GSAP `strokeDashoffset` with `scrub` | scroll | `ease: "none"` | none | skipped in JS |
| `/about-me`, `/about` | clock odometer | ScrollTrigger `onUpdate` + CSS `transition-transform duration-500` | scroll | 500ms `cubic-bezier(0.23,1,0.32,1)` | steps 0 to 3 | the state still updates; CSS transform still applies (only `transition` is shortened globally) |
| `/about-me`, `/about` | tilted rings | GSAP `to` with `scrub` | scroll | scroll-linked | y and scale per index | skipped in JS |
| `/about-me`, `/about` | solution ornament | GSAP `fromTo` with `scrub` | scroll | scroll-linked | none | skipped in JS |
| `/about-me`, `/about` | tip cards | GSAP `fromTo` with `once: true` | scroll past `top 82%` | 0.72s `power3.out` | none | skipped in JS |
| `/about-me`, `/about` | ender cards parallax | GSAP `to` with `scrub` | scroll | scroll-linked | y -48 and 42 | skipped in JS |
| `/about-me`, `/about` | pendulum cradle | CSS `pendulumLeft`/`pendulumRight` | constant | 2.8s `cubic-bezier(0.45,0.05,0.55,0.95)` infinite | arms opposite | `animation: none !important` |
| `/about-me`, `/about` | orbital directions ring | CSS `rotateSlow` | constant | 45s linear infinite | none | `animation: none !important` |
| `/about-me`, `/about` | sound wave | CSS `waveFlow` | sound on | 1.2s linear infinite | none | `animation: none !important` |
| `/about-me`, `/about` | enter button | CSS `transition` | hover | letter-spacing 260ms; colours 220ms | none | global |
| `/about-me`, `/about` | insight cursor | JS `pointermove` + CSS `transition` | pointer | `transform 120ms`, `opacity 200ms` | none | global |
| `/about-me`, `/about` | footer CTA fill, linked underline | CSS `transition` | hover | 220ms and 240ms `cubic-bezier(0.23,1,0.32,1)` | none | global |

Not used on these routes: `motion` (Motion library, installed but unused in the landing), `ContactModal` GSAP fade (never opened), `ProjectCardVisual` hover keyframes (route unreachable; hover classes need a `group` ancestor that is not present on `/work/[slug]`).

## 7. Reduced-motion handling (summary)

- Global (`globals.css` lines ~243-251): `*` gets `animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important;`.
- Global (lines ~1620-1660, inside `@media (prefers-reduced-motion: reduce)`): `.amogha-dark-menu { transition: none; clip-path: none }`, `[data-open="false"] { display: none }`, `[data-open="true"] { display: flex }`; `.amogha-menu-rise`, `.amogha-menu-shift`, `.helin-arrow`, `.about-card`, `.story-*` transitions none; `.intro-curtain { display: none !important }`; `.hero-*` and `.featured-scroll-canvas` animation none (not used on these routes); `.marquee` (not used here).
- JS: `LenisGsapSync` does not start Lenis; `DarkMenu` skips the clip-path `willChange`; `PreloaderOverlay` skips to entered; `SleepWellAboutExperience` returns early from GSAP; `SketchCanvas` returns before GSAP; `ContactModal` uses a near-zero duration.
- Intro: the head script only adds `intro-pending` when `prefers-reduced-motion` does not match.
- Route fade: no JS switch; it is shortened by the global rule.

## 8. Placeholder and copy audit

No `.ph` class and no "long screenshot" marker is used on these routes (grep found none in `src/app` or `src/components`). The placeholder convention on these routes is a bracketed `data-slot` span, rendered as visible text.

### 8.1 Visible placeholders (rendered today)

| Route | File and line | Text shown |
|---|---|---|
| `/contact` | `src/app/contact/page.tsx` ~41-43 | `[add availability note]` |
| `/contact` | `src/app/contact/page.tsx` ~60-62 | `[add email]` (the Copy address button is disabled) |
| `/notes` | `src/app/notes/page.tsx` ~28-30 | `[add notes intro]` |
| `/notes` | `src/app/notes/page.tsx` ~61-63 | `[add notes]` (empty list) |
| `/projects` | `src/app/projects/page.tsx` ~41-43 | `—` in each of the 3 rows |
| `/about-me` | `src/components/about/SleepWellChrome.tsx` ~386-390 | `Visual Note Slot`, `00:00 / 00:36` (note modal, opened from HUD) |

`ContactModal.tsx` also has `[add availability note]` and `[add email]` (~96-116), but the modal is never opened.

### 8.2 Template copy (not Amogha's; must be replaced or confirmed)

- `/about-me` and `/about`: every string in `src/components/about/sleepWellData.ts` is from the Sleep Well Creatives template. It says so itself:
  - footer `description`: `"A creative about-page template exploring rhythm, rest, and motion — ready for Amogha's personal stories."`
  - footer `credits`: `"CLONED MOTION ARCHITECTURE FROM SLEEP-WELL-CREATIVES"`, `"CUSTOMIZABLE ABOUT EXPERIENCE FOR AMOGHA SHIVARAM"`
  - note paragraphs: `"Every section here is built to be customized later with Amogha's own stories, books, college notes, and favorite things..."`
  - hero `"THE GUIDE FOR A BETTER RESTING"`, the sleep, light, pills and tips copy, and the 24-word orbit (`"SLEEP", "WORK", "EAT", ...`), plus the insight quotes.
  - Health and science claims in the copy (melatonin, pills, blue-light timing, sleep-cycle stages) are generic template text; they are not facts about Amogha and should not ship without a decision.
- `/notes`: heading "Welcome to my engineering notes!" and cue "Select any essay below to read the full field report" are template-style; owner to confirm.
- `/sketches` and `/lab`: heading "Welcome to my engineering sketches!"; subline "Don't be misled by the word 'sketch', most of the tools here belong to projects I've been building." (a claim about Amogha's work; owner to confirm).
- `/sketches` cards: invented figures and names (no source): "Alignment on Quorum", "Raft WAL batching & fsync budget", "4:15 PM", "Tail p99 target ≤ 2.0 ms", "3 / 3 healthy", "Latency Receipt #408", "San Francisco · io_uring 6.8", "WAL group commit 1.80 ms", "Snapshot stream 4.12 ms", "Linearizable read 0.41 ms", "Delta vs baseline -62.5%", "Every cluster shard settled under its tail-latency budget.". Code comments say they were copied from helin.design ("Helin's exact ... from /sketches").
- `/contact`: heading "Let's start a conversation!" and cue "Copy email or click directly to compose" are template-style; owner to confirm.
- `/work/[slug]` (unreachable today): footer sentence "All engineering systems and interfaces shown here are portfolio architecture specs by {name} stored in a decoupled data catalog." This claims work exists; not usable without the owner.
- `ProjectCardVisual.tsx` (only used by `/work/[slug]`): invented text: "QuorumWAL", "1.8 ms p99 · Raft Ring", "Kernel Attach", "CPU Flame", "Off-CPU Stalls", "Syscall Rings", "Partitioned IR", "48 kHz · 0.31 ms", "RV32I Execution", "Snapshot #19", "64 KB delta", "Bounded Consistent Ring", "11 ms p99.9", "Shard North", "Shard Central", "Shard West", "Got any conflicts?", "Replay peer timeline...", "Inspect DAG". Also `/images/stamp.jpg` (exists in `public/images`) and the card's SVG and gradients.

### 8.3 Functional UI copy (real UI, not placeholders)

- `/library`: "Library", "Keep a reading and series list on this device.", "Add title", "Add a book or series to start your list.", "No titles match this filter.", "Saving on this device is unavailable.". This is a working tool, not portfolio content. Whether it belongs on the public site is an owner decision.
- `/contact`: "Back to home", "Copy address", "Copied".
- Breadcrumb-like back links on `/contact`, `/notes`, `/notes/[slug]`, `/work/[slug]`: "Back to home" and "All notes".

### 8.4 Facts check

`src/data/portfolio.ts` holds the only profile source: `name: "Amogha Shivaram"`, `rolePrefix: "Computer science student"`, `copyright: "© 2026 Amogha Shivaram"`, `bioGreeting: "Nice to meet you!"`, `bioParagraphs: [""]`, `email: ""`, `availabilityNote: ""`, `footerLinks: []`, `projects: []`, `notes: []`, `experienceRows: []`, `deskBooks: []`, `endorsements: []`. "Computer science student" is the role prefix set in this codebase; confirm it with Amogha before it is used as a fact.

## 9. Issues found while mapping

1. `/about-me#contact` (header "Contact me", Menu entry (04), landing `page.tsx` line ~1416): no element with `id="contact"` exists on `/about-me`. The DarkMenu handler scrolls to `document.getElementById("contact")`, which is `null`. The link lands at the top of the page.
2. `ContactModal` is mounted but never opened (`openContact` has no caller). Its `[add ...]` placeholders are unreachable.
3. `.home-page` is referenced in `globals.css` (lines 26-27, `html:has(.home-page)`), but no element has that class. The rule never applies.
4. `editorial-shell` (`Library.tsx` line 84) has no CSS rule. Only `styles.page` from the module applies.
5. Tailwind `font-serif` (no `@theme` override): used in `SleepWellChrome.tsx` (preloader "Loading", the `SectionBadge` numerals, and the footer brand) and `SleepWellAboutExperience.tsx` (footer brand `span`). These render in Tailwind's default serif stack, not Instrument Serif (`--font-serif`).
6. `.font-helin-cue` colour is `--sketches-cue` (`#ca0808`, red). Cue lines on `/contact`, `/notes`, `/sketches`, `/work/[slug]`, and the work-detail link are red.
7. `/work/[slug]` and `/notes/[slug]` can never render content with the current data, and `/work/*` hides the header and footer, so a user who lands there has no nav back except "Back to home".
8. `/about` has no metadata of its own; it inherits the layout's default title.
9. `/library` is a working local-storage feature that is not in the nav or footer and is not mentioned in any brief in this repo summary. Owner decision.
10. Unused files that still exist: `HandNote.tsx`, `TriangleCursor.tsx`, `DeskShelf.tsx`, `HomeGalleryGrid.tsx` (no importer). `DraftingGrid.tsx` is mounted but renders null. `.speckleBg` in the about CSS is used only by `CycleStageOrb` for the `dots` pattern.

## 10. Not checked

- No browser run. No measurement of computed styles, contrast, or real frame rates. Values are read from source only.
- Not read: `src/components/home/HandNote.tsx`, `src/components/showcase/HomeGalleryGrid.tsx`, `src/components/shell/TriangleCursor.tsx`, `src/components/about/DeskShelf.tsx`, `src/components/shell/ContactModal.tsx` (lines 80-end), `src/components/showcase/ProjectCardVisual.tsx` (lines 60-380 only grepped), `src/components/sketches/SketchCanvas.tsx` (fully read), `src/app/page.tsx` (landing, covered by `AMOGHA-MAP.md`).
- `public/art/beagle.svg`, `public/art/signal.svg`, `public/images/avatar.jpg`, `public/images/shelf.jpg` not checked (no route in this map imports them; `stamp.jpg` is referenced by `ProjectCardVisual`).
- Root `CLAUDE.md`, `PRODUCT.md`, `DESIGN.md`, `prd.md`, `ASKS.md` in the AMOGHA repo not read.
- `.env` files: never opened (by rule).
- Accessibility (focus order, contrast ratios of `rgba` text on white, e.g. `rgba(19,19,19,0.32)` for `--ink-role`) not measured.
- Mobile breakpoints at 390px not rendered; only the class rules are listed.

## 11. Route list and section order (summary)

1. `/projects`: header, h1 "Projects", 2px rule, 3 rows (all "—" today), footer (copyright).
2. `/work/[slug]`: not reachable. Back link, title block, overview, visual (340/400px frame), architecture and benchmarks grid, next project, footer. No header or footer chrome.
3. `/about-me` (and `/about`): preloader curtain, HUD (emblem, THE NOTE, insights, sound), then hero (cream), intro 01 (cream), stats and dome (navy), spacer 1, importance 02 ECG (navy), spacer 2, clock 03 orbit (navy), encounter 04 cradle (cream), drop the cans (navy), blue-light quote (navy), balance 05 rings (navy), spacer 3, sleep cycle 06 (navy), solution 07 tips (navy), ender (cobalt), footer (cream). No layout footer.
4. `/contact`: back link, h1, subline (placeholder), cue, email card (placeholder, disabled copy button), footer (copyright).
5. `/notes`: back link, h1, subline (placeholder), cue, list (placeholder "[add notes]"), footer.
6. `/notes/[slug]`: not reachable. Back link "All notes", card with meta, h1, excerpt, body, footer.
7. `/library`: heading block (title plus line), add form, notice or empty state, filters with search, results list, footer.
8. `/sketches` and `/lab`: header (h1, subline, cue), five draggable cards (bloom, quorum, spring, receipt, empty), footer.
9. 404: default Next.js page inside the layout (header shown, footer shown).

`template.tsx` wraps every route above in `.route-sheet`. `layout.tsx` wraps all of them with the intro curtain, skip link, Lenis, header (hidden on `/work/*`), `main`, and footer (hidden on `/`, `/about`, `/about-me`, `/work/*`).
