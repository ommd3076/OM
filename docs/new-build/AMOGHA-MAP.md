# AMOGHA landing page (`/`) map

Source project: `C:\ommd3076\Proejcts\AMOGHA` (Next.js 15, React 19, Tailwind v4, GSAP + ScrollTrigger, Lenis, Motion installed but not used on `/`).
Read-only map. Every value below is quoted from the code. Line numbers refer to the files as they are today.

## 1. Files used by the landing page

| Role | File |
|---|---|
| Page entry (client component, all sections) | `src/app/page.tsx` (1504 lines) |
| Root layout (fonts, intro curtain, header, Lenis mount, footer slot) | `src/app/layout.tsx` |
| Route wrapper (route fade-in) | `src/app/template.tsx` |
| Global CSS (all landing classes, reduced-motion overrides) | `src/app/globals.css` (1681 lines) |
| Design tokens (CSS variables) | `src/styles/tokens.css` (imported by globals.css line 2) |
| Header nav | `src/components/shell/FloatingNavPill.tsx` |
| Dark full-screen menu (opened from header "Menu") | `src/components/home/DarkMenu.tsx` |
| Smooth scroll + GSAP ticker bridge | `src/components/shell/LenisGsapSync.tsx` |
| Footer (returns null on `/`) | `src/components/shell/QuietFooter.tsx` |
| Contact modal (only renders when open) | `src/components/shell/ContactModal.tsx` |
| Context for contact modal | `src/context/PortfolioContext.tsx` |
| Copy/data: `profile`, `heroCards` | `src/data/portfolio.ts` |
| Shell exports | `src/components/shell/index.ts` |
| Placeholder-only, mounted nowhere | `src/components/shell/DraftingGrid.tsx` (returns null), `src/components/shell/TriangleCursor.tsx` (not imported anywhere) |

Not used on `/`: `src/components/home/HandNote.tsx`, `src/components/showcase/*`, `src/components/about/*`, `src/components/sketches/*`, `src/data/library.ts`.

Dependencies from `package.json`: `gsap ^3.15.1`, `@gsap/react ^2.1.2`, `lenis ^1`, `motion ^12` (not imported on `/`), `lucide-react` (not used on `/`), `next ^15.5.9`, `react ^19.1.0`, `tailwindcss ^4`, `@tailwindcss/postcss ^4`.

## 2. Global setup

### 2.1 Root layout (`src/app/layout.tsx`)

- `<html lang="en">` with the five font variable classes; `suppressHydrationWarning`.
- Metadata: `title.default` = `"Amogha Shivaram — Computer science student"`; `title.template` = `"%s · Amogha Shivaram"`; `description` = `profile.bioParagraphs[0] || "Amogha Shivaram — Computer science student"` (bioParagraphs[0] is `""`, so the fallback is used).
- `<head>` runs an inline script (INTRO_HEAD_SCRIPT) that adds class `intro-pending` on `<html>` before paint when `sessionStorage["intro-played"]` is unset and the user does not prefer reduced motion.
- `<body>` order, in DOM order:
  1. `<div id="intro-curtain" class="intro-curtain" aria-hidden="true">` containing `<span id="intro-counter" class="intro-counter">0</span>`.
  2. Inline script INTRO_BODY_SCRIPT (counter + curtain lift, details in section 3).
  3. `<a class="skip-link" href="#main-content">Skip to content</a>`.
  4. `<PortfolioProvider>` wrapping: `<LenisGsapSync/>`, `<DraftingGrid/>` (null), `<FloatingNavPill/>` (header + DarkMenu), `<ContactModal/>` (null unless open), `<main id="main-content" tabIndex={-1} class="relative z-10">{page}</main>`, `<QuietFooter/>` (null on `/`).
- `template.tsx` wraps each page in `<div class="route-sheet">`.
- Imports: `lenis/dist/lenis.css`, then `./globals.css`.

### 2.2 Fonts (`next/font/local`, files from node_modules)

| Variable (on `<html>`) | Font file | Weight / style | Used on `/` by |
|---|---|---|---|
| `--font-inter-loaded` | `@fontsource-variable/inter/files/inter-latin-wght-normal.woff2` | 100–900, normal | `--font-ui` (body, nav, most text) |
| `--font-caveat-loaded` | `@fontsource/caveat/files/caveat-latin-400-normal.woff2` | 400 | `--font-hand` (not used on `/`) |
| `--font-instrument-loaded` | `@fontsource/instrument-sans/files/instrument-sans-latin-400-normal.woff2` | 400 | `--font-instrument` (not used on `/`) |
| `--font-serif-loaded` | `@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2` and `...-400-italic.woff2` | 400 normal + 400 italic | `--font-serif` (all headings, name, giant footer name, menu links, intro counter) |
| `--font-roboto-loaded` | `@fontsource/roboto/files/roboto-latin-400-italic.woff2` | 400 italic | `--font-roboto` (only `.font-helin-cue`, ContactModal; not on `/`) |

All `display: "swap"`.

### 2.3 Global tokens (`src/styles/tokens.css`, `:root`)

```
--bg-canvas: #ffffff;        --bg-surface: #ffffff;
--bg-plate: #f7f7f7;         --bg-plate-soft: #f5f5f5;
--ink-primary: #131313;
--ink-secondary: rgba(19, 19, 19, 0.56);
--ink-category: rgba(19, 19, 19, 0.56);
--ink-role: rgba(19, 19, 19, 0.32);
--ink-meta: rgba(19, 19, 19, 0.44);
--ink-footer: #a3a3a3;
--bg-dark: #131313;          --bg-dark-card: #1b1b1b;
--border-dark: #333333;      --connector-dark: #555555;
--ink-dark-primary: #ffffff;
--ink-dark-secondary: rgba(255, 255, 255, 0.56);
--ink-dark-body: rgba(255, 255, 255, 0.72);
--accent-link: #2189ff;      --sketches-cue: #ca0808;
--blue: #0062ff;             --blue-hover: #0055dd;
--border-hairline: rgba(19, 19, 19, 0.08);
--border-strong: rgba(19, 19, 19, 0.16);
--rule-faint: #ececec;       --card-border: #e4e4e4;
--window-bg: #efefef;        --window-border: #d6d6d6;
--nav-height: 52px;
--menu-bg: #131313;          --menu-ink: #ffffff;
--menu-ink-muted: rgba(255, 255, 255, 0.56);
--menu-note: rgba(255, 255, 255, 0.72);
--menu-control-bg: rgba(255, 255, 255, 0.14);
--menu-control-hover: rgba(255, 255, 255, 0.24);
--focus-ring: #131313;       --focus-ring-dark: #ffffff;
--font-ui: var(--font-inter-loaded), system-ui, -apple-system, sans-serif;
--font-serif: var(--font-serif-loaded), Georgia, serif;
--font-hand: var(--font-caveat-loaded), Georgia, serif;
--font-roboto: var(--font-roboto-loaded), "Roboto", sans-serif;
--font-instrument: var(--font-instrument-loaded), sans-serif;
--ease-expo: cubic-bezier(0.16, 1, 0.3, 1);
--ease-curtain: cubic-bezier(0.76, 0, 0.24, 1);
--ease-menu: cubic-bezier(0.19, 1, 0.22, 1);
--ease-beagle: cubic-bezier(0.23, 1, 0.32, 1);
--ease-hand-draw: cubic-bezier(0.25, 0.46, 0.45, 0.94);
--container-desk: 1320px;
--container-home: 1000px;
--container-case: 720px;
--container-bio: 804px;
--type-heading-size: 26px;
--type-heading-leading: 39px;
--type-heading-tracking: 0.52px;
--type-body-size: 16px;
--type-body-leading: 24px;
--type-body-tracking: 0.32px;
--type-caption-size: 14px;
--type-caption-leading: 1.4;
--type-caption-tracking: 0.28px;
--type-note-size: 28px;
```

Note: `--container-home` (1000px) is used only by `.helin-home-container` (header is 1320px, DarkMenu uses helin-home-container). Landing sections use `.frame` (1320px).

### 2.4 Global base rules (`globals.css` lines 4–55, 225–252)

- `html`: bg `var(--bg-canvas)` (#ffffff), color `#131313`, font-family `var(--font-ui)`, `overflow-x: clip`, `-webkit-font-smoothing: antialiased`, `-moz-osx-font-smoothing: grayscale`, `text-rendering: optimizeLegibility`, `overscroll-behavior: none`.
- `body`: `position: relative; min-height: 100svh;` bg `#ffffff`, color `#131313`, same font, `overflow-x: clip`, `overscroll-behavior: none`.
- `html:has(.home-page), body:has(.home-page) { background-color: var(--bg-dark) }`. **Dead rule on `/`:** the page root `<div ref={rootRef}>` in `page.tsx` has no `home-page` class, so the background stays white. Replicate only if you want it; the current site does not do it.
- `::selection`: bg `rgba(19, 19, 19, 0.08)`, color `#131313`.
- Focus: `:where(a, button, summary, input, textarea, select, [tabindex]):focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 3px; }`. On `.dark-band`: `outline: 2px solid var(--focus-ring-dark)` (#ffffff), offset 3px. Default `outline: none` on a, button, etc.
- `.skip-link`: fixed, `top: -100px`, `left: 16px`, z 100, padding `8px 14px`, bg `#131313`, color `#ffffff`, 12px, radius 6px, `transition: top 180ms var(--ease-expo)`; `:focus` → `top: 16px`.
- Scrollbar: 6px wide/high, track transparent, thumb `rgba(19,19,19,0.15)` radius 999px, hover `rgba(19,19,19,0.3)`.
- `@media (prefers-reduced-motion: reduce)` (globals 243–252): all `*` animation-duration/transition-duration `0.01ms !important`, iteration 1, `scroll-behavior: auto !important`. Plus the block at lines 1620–1680 (see section 3.9).

### 2.5 Smooth scroll (Lenis + GSAP)

`src/components/shell/LenisGsapSync.tsx`:
- Imports Lenis dynamically (`await import("lenis")`) only when `prefers-reduced-motion: no-preference`. Listens for media change and destroys/creates Lenis.
- Options: `duration: 1.05`, `easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))`, `smoothWheel: true`, `touchMultiplier: 1.4`, `anchors: true`, `stopInertiaOnNavigate: true`.
- `lenis.on("scroll", ScrollTrigger.update)`.
- `gsap.ticker.add((time) => lenis.raf(time * 1000))`; `gsap.ticker.lagSmoothing(0)`.
- On pathname change: if no hash, `lenis.scrollTo(0, { immediate: true })` (or `window.scrollTo(0)` without Lenis); then `ScrollTrigger.refresh()` on next frame.
- Lenis CSS: `import "lenis/dist/lenis.css"` in layout.

GSAP plugin: `gsap.registerPlugin(ScrollTrigger)` in page.tsx and LenisGsapSync.tsx. `gsap/ScrollTrigger` imported from `gsap/ScrollTrigger`.

### 2.6 Global reusable classes

- `.ph` (placeholder marker): `color: var(--ink-secondary); text-decoration-line: underline; text-decoration-thickness: 1px; text-underline-offset: 4px; text-decoration-color: currentColor;`. `.dark-band .ph { color: var(--ink-dark-secondary) }`. **Important:** every placeholder, and also every story word (`className="story-word ph"`), carries this underline. Decide whether to keep it; it marks unfilled content.
- `.helin-home-container`: width 100%, max-width `var(--container-home)` (1000px), margin-inline auto, padding-inline 20px; at `min-width: 1060px` padding-inline 0. (Used by DarkMenu, footer, not by landing sections.)
- `.font-helin-ui`: Inter. `.font-helin-italic`: serif italic. `.font-helin-cue`: Roboto italic, `#ca0808`, letter-spacing 0.28px (ContactModal only).
- `.light-band`: width 100%, bg `#ffffff`, color `#131313`.
- `.dark-band`: width 100%, bg `#131313`, color `#ffffff`.
- `.helin-arrow`: inline-block, `transition: transform 240ms var(--ease-expo)`; under `@media (hover: hover)` `.helin-arrow-link:hover .helin-arrow` (and focus-visible) → `translateX(4px)`.

## 3. Page entry and sections (page order)

`src/app/page.tsx` is one `"use client"` component `HomePage`. Its root is `<div ref={rootRef}>` containing `<noscript><style>` (hides `hero-name, hero-desc, hero-btn, hero-card` animations when JS is off) and then the sections below in this order:

1. `section[data-section="hero"]` - Hero and scroll scene
2. `section[data-section="tools"]` - Languages and tools strip
3. `section#work[data-section="work"]` - Selected projects marquee
4. `div[data-section="spacer-light"]` - Framed spacer 241px
5. `section[data-section="now"]` - Dark band "Where I am now"
6. `section[data-section="featured"]` - Featured project
7. `section[data-section="story"]` - How a project goes (sticky chapters)
8. `section[data-section="about"]` - Three about cards
9. `div[data-section="spacer-pre-cta"]` - Framed spacer 161px
10. `section[data-section="cta"]` - Say hello (dark)
11. `footer[data-section="end"]` - Dark footer with giant name

Section numbers in the source comments (0, 1, 2, 4, 7, 8, 9, 10, 11, 12, 13) do not match the DOM count and are not meaningful.

### 3.0 Shared frame system (used by sections 2–11 except hero)

- `.frame`: `position: relative; width: 100%; max-width: var(--container-desk) (1320px); margin-inline: auto; border-top: 1px solid var(--border-hairline)` (`rgba(19,19,19,0.08)`).
  - `.dark-band .frame { border-top-color: rgba(255,255,255,0.07) }`
  - `.frame.frame-hero { border-top: 0 }`
  - `.frame.frame-footer { border-top-color: rgba(255,255,255,0.14) }` (footer frame)
- At `min-width: 700px`:
  - `.frame { padding-inline: 1px }`
  - `.frame::before` / `::after`: absolute, `top: -1px; bottom: 0; width: 1px; background-color: var(--border-hairline); z-index: 2; pointer-events: none;` `::before` left 0, `::after` right 0. Dark band: `rgba(255,255,255,0.07)`.
  - `.frame.frame-hero::before/::after`: `top: 0` and mask `linear-gradient(transparent, black 20%)`.
  - `.frame-marker` (only visible at ≥700px): absolute, `top: -9px; width: 17px; height: 17px; z-index: 10; pointer-events: none;` with a radial dot (1px, dot colour) and four small bars drawn with gradients; default `--dot: #131313; --bg-top: #ffffff; --bg-bottom: #ffffff`.
    - `.frame-marker-left { left: -8px }`, `.frame-marker-right { right: -8px }`.
    - Dark band markers: `--dot: rgba(255,255,255,0.6); --bg-top: #131313; --bg-bottom: #131313`.
    - `.frame-marker-seam-l2d` (light-to-dark seam): `--dot: rgba(255,255,255,0.6); --bg-top: #ffffff; --bg-bottom: #131313`.
    - `.frame-marker-seam-d2l` (dark-to-light seam): `--dot: #131313; --bg-top: #131313; --bg-bottom: #ffffff`.
  - Below 700px `.frame-marker` is `display: none`.

### 3.1 Section: Hero (`section[data-section="hero"]`, aria-label "Introduction", classes `light-band hero-section`)

Structure: `div.frame.frame-hero` > `div[data-hero-scene].hero-scene` > `div.hero-stage` > (`div.hero-canvas` + `div.hero-window-layer`).

**Layout**
- `.hero-section`: relative, width 100%.
- `.hero-canvas`: relative, flex column, align-items center, `min-height: max(600px, calc(100svh - 52px))`, `padding-inline: 20px` (32px at ≥700px), `overflow: hidden`.
- `.hero-text`: relative, `z-index: 4`, flex column centered, width 100%.
- `.hero-window-layer`: flex, centred, `padding: 48px 20px` (`64px 32px` at ≥700px).

**Text slots** (all inside `.hero-text`)
1. `h1.hero-name` - name. Slot text = `profile.name` split: first word `Amogha` then `<span class="hero-name-second">Shivaram</span>`. (`{firstName}{" "}<span>{lastName}</span>`.)
2. `p.hero-desc` - two block spans:
   - `span.block`: "Computer science student." (hardcoded)
   - `span[data-slot="name-sentence"].block`: "Plans on paper, programs that run." (hardcoded)
3. `a.hero-btn` href `#work`: "See my work".

Hero text styles:
- `.hero-name`: margin-top 64px; text-align center; serif italic 400; `font-size: 64px; line-height: 1; letter-spacing: 0; color: #131313; font-synthesis: none; animation: heroFadeUp 600ms var(--ease-expo) 0ms both`.
  - ≥700px: `margin-top: 80px; font-size: clamp(72px, 12.2vw, 112px); line-height: 1.05; white-space: nowrap`; `.hero-name-second { display: inline }` (mobile: `display: block`).
- `.hero-desc`: `margin-top: 16px; max-width: 560px; margin-inline: auto; text-align: center; font-family: Inter; font-weight 400; font-size 17px; line-height 26px; color: rgba(19,19,19,0.56); animation: heroFadeUp 600ms var(--ease-expo) 80ms both`.
  - ≥700px: `margin-top: 24px; font-size: 19px; line-height: 27.55px`.
- `.hero-btn`: `margin-top: 32px; display: inline-flex; height: 44px; align-items: center; justify-content: center; padding-inline: 26px; border-radius: 999px; background-color: #0062ff; color: #ffffff; font: Inter 400 16px/24px; text-decoration: none; box-shadow: none; animation: heroFadeUp 600ms var(--ease-expo) 160ms both`. Hover: `background-color: #0055dd` (no transition set).

**Card slots** (`heroCards`, 5 items from `src/data/portfolio.ts`, labels "Project 1" to "Project 5", no images)
- Rendered in `heroCards` order: idx 0 = "Project 4" (k = -2), idx 1 = "Project 2" (k = -1), idx 2 = "Project 1" (k = 0, centre), idx 3 = "Project 3" (k = +1), idx 4 = "Project 5" (k = +2).
- Each track: `div.hero-card-track[data-hero-card-track={k}]` with CSS vars `--k`, `--card-top-desktop`, `--card-top-mobile`, `--card-z`. Each card: `div.hero-card[data-hero-card={k}]` with `--card-delay`.
- Top values: centre (|k|=0) desktop `418px`, mobile `388px`, delay `300ms`, z 3. |k|=1: desktop `478px`, mobile `448px`, delay `390ms`, z 2. |k|=2: desktop `538px`, mobile `508px`, delay `480ms`, z 1.
- If `image` is set, `<img class="block h-full w-full object-cover">`; otherwise `<p class="hero-card-caption"><span class="ph">{label} screenshot</span></p>`. (Current data: no images, so captions show.)

Card geometry:
- `.hero-card-track`: `position: absolute; top: var(--card-top-mobile); left: calc(50% + (var(--k) * 162px) - 75px); width: 150px; height: 570px; z-index: var(--card-z)`.
  - ≥700px: `--card-w: min(248px, (100vw - 88px) / 5); top: var(--card-top-desktop); left: calc(50% + (var(--k) * (var(--card-w) + 14px)) - (var(--card-w) / 2)); width: var(--card-w)`.
- `.hero-card`: width/height 100%; radius 12px; bg `#f5f5f5`; border 1px solid `#e4e4e4`; no shadow; `overflow: hidden`; `animation: heroCardRise 800ms var(--ease-expo) var(--card-delay) both`.
- `.hero-card-caption`: margin-top 16px; padding-inline 12px; centred; Inter 400 12px, line-height 1.4; colour `rgba(19,19,19,0.56)`.
  - Captions hidden on non-centre tracks below 700px; shown on all tracks at ≥700px.

**Featured window** (`div[data-featured-window].featured-window` inside `.hero-window-layer`)
- `position: relative; z-index: 5; display: flex; align-items: center; justify-content: center; width: min(1100px, calc(100vw - 64px), calc((100svh - 52px - 48px) * 1.6)); aspect-ratio: 16 / 10; padding: 24px; border-radius: 12px; background-color: #efefef; border: 1px solid #d6d6d6; box-shadow: none`.
- Content: `span.ph.text-[14px]` "featured project screenshot".

**Scroll scene (desktop only)**
- Active only when the GSAP `mm` matches `(min-width: 900px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)`.
- `.hero-scene.hero-scene-active { height: calc(100svh - 52px + 220svh) }`.
- `.hero-scene.hero-scene-active .hero-stage { position: sticky; top: 52px; height: calc(100svh - 52px); overflow: hidden }`.
- `.hero-scene.hero-scene-active .hero-canvas { position: absolute; inset: 0; height: 100%; min-height: 0; overflow: visible }`.
- `.hero-scene.hero-scene-active .hero-window-layer { position: absolute; inset: 0; z-index: 5; padding: 24px 32px; pointer-events: none }`; `.featured-window` gets `pointer-events: auto`.
- GSAP timeline (ScrollTrigger): `trigger: heroScene; start: "top 52px"; end: "bottom bottom"; scrub: 1.2; invalidateOnRefresh: true`. `onToggle` toggles `will-change` only.
  - `heroText`: `fromTo {opacity:1, y:0} → {opacity:0, y:-24}`, 0.35s, ease `none`, at position 0.
  - Each track (k = -2..2): `x: 0 → k * 0.12 * window.innerWidth` and `rotation: 0 → k * 4` (deg), 0.6s, `power2.inOut`, at 0. Then `y: 0 → 640`, 0.45s, `power2.in`, at `sinkDelay` = 0.15 (|k|=2), 0.30 (|k|=1), 0.45 (k=0).
  - `featuredWindow`: `y: window.innerHeight → 0`, 0.6s, `power2.out`, at position 0.4.

Motion (non-scene, all viewports, no-preference):
- Text and cards use the CSS keyframes in section 3.9. Hero text does not play `heroFadeUp` while `html.intro-pending` (animation-play-state paused).

### 3.2 Section: Languages and tools strip (`section[data-section="tools"]`, aria-label "Languages and tools", class `light-band`)

Structure: `div.frame` > two `span.frame-marker` (left/right) > `div.strip-wrap` > `div.strip-grid` > 6 × `div.strip-cell`.

Layout:
- `.strip-wrap`: `padding-inline: 12px`; at ≥700px `padding-inline: 0`.
- `.strip-grid`: `display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); row-gap: 12px; padding-block: 15px`; at ≥700px `grid-template-columns: repeat(6, minmax(0, 1fr))`.
- `.strip-cell`: `display: flex; min-width: 0; min-height: 120px; align-items: center; justify-content: center; padding: 16px; text-align: center; Inter 16px/24px; color: #131313`; at ≥700px `min-height: 200px`.
- Borders: below 700px `.strip-cell:nth-child(odd) { border-right: 1px solid rgba(19,19,19,0.08) }`. At ≥700px `.strip-cell:not(:last-child) { border-right: 1px solid rgba(19,19,19,0.08) }`.

Text slots (6 cells; from `profile.languages[0..2]` then `profile.tools[0..2]`):
- Cells 1–3: languages. Cells 4–6: tools.
- Current data: `languages` and `tools` are empty arrays, so every cell shows `span.ph` with placeholder "language 1", "language 2", "language 3", "tool 1", "tool 2", "tool 3".

### 3.3 Section: Selected projects marquee (`section#work[data-section="work"]`, aria-labelledby `heading-work`, class `light-band scroll-mt-[52px]`)

Structure: `div.frame` > frame markers > `div.intro-block` > `div.intro-header` > (`div.intro-copy` + `Link`) ; then `div.showcase-pad` > `div[data-marquee].marquee` > `div[data-marquee-track].marquee-track` > two `div.marquee-set` (second one is `data-marquee-duplicate aria-hidden inert`).

Intro block (shared style, see 3.0 and section 3.10 list):
- `.intro-block`: `padding: 40px 20px 48px 20px`; at ≥700px `padding: 60px 50px 80px 50px`.
- `.intro-header`: flex, wrap, align flex-start, justify space-between, `gap: 16px 24px`.
- `.intro-copy`: `max-width: 860px; min-width: 0`.
- `.intro-tag` (`span[aria-hidden]`): block; Inter 400 12px; line-height 26px; letter-spacing 0; tabular numbers; colour `rgba(19,19,19,0.56)`. Dark band: `rgba(255,255,255,0.56)`. Text: `[01]`.
- `h2.intro-heading` (`#heading-work`): `margin-top: 8px`; serif italic 400; `font-size: 26px` (`--type-heading-size`); `line-height: 39px` (`--type-heading-leading`); letter-spacing 0; colour `#131313`; font-synthesis none. Text: "Selected projects". Dark band colour: `rgba(255,255,255,0.56)`.
- `p.intro-caption`: `margin-top: 8px`; Inter 400 14px/21px; colour `rgba(19,19,19,0.56)`. Text slot: `span.ph` "one line about the selected work".
- Right link: `Link href="/projects"` class `helin-arrow-link inline-flex items-baseline gap-1.5 text-[14px] leading-[1.4] text-[var(--ink-primary)] whitespace-nowrap`. Children: `span` "All projects" and `span.helin-arrow` (aria-hidden) "→". Gap 6px (gap-1.5). Arrow hover translateX(4px) at 240ms expo (hover-capable devices only).

Marquee:
- `.showcase-pad`: `padding: 15px`.
- `.marquee`: `overflow: clip`. `.marquee:not(.marquee-on) [data-marquee-duplicate] { display: none }`. `marquee-on` class is added by JS.
- `.marquee-track`: `display: flex; gap: 12px; width: max-content`.
- `.marquee-set`: `display: flex; gap: 12px; flex-shrink: 0`.
- `.marquee-item`: `flex-shrink: 0; display: flex; flex-direction: column; width: 240px`; ≥700px `width: 300px`.
- `.marquee-card`: `width: 240px; height: 512px; background-color: #f5f5f5; border: 1px solid #e4e4e4; border-radius: 0; box-shadow: none; overflow: hidden; padding: 16px`. ≥700px: `width: 300px; height: 640px`. With image (`.marquee-card-has-img`): `padding: 0`. Image: `object-cover object-top`.
- `.marquee-caption`: `margin-top: 14px; Inter 14px/21px; colour rgba(19,19,19,0.56)`. Text = card label.
- Card content when no image: `span.ph.text-[14px] leading-[21px]` "{label} long screenshot".
- Items: `marqueeCards` order = `[heroCards[2], heroCards[1], heroCards[3], heroCards[0], heroCards[4]]` = "Project 1", "Project 2", "Project 3", "Project 4", "Project 5". The set is duplicated for the seamless loop.

Marquee motion (JS, `useEffect` in page.tsx, runs only when `prefers-reduced-motion` is not reduce):
- Uses the Web Animations API on `trackEl`: keyframes `transform: translate3d(0,0,0)` → `translate3d(-{loopDistance}px,0,0)`, `iterations: Infinity`, `easing: "linear"`.
- `loopDistance` = `duplicateSet.offsetLeft` (fallback `scrollWidth/2`).
- Speed: `140` px/s when `innerWidth >= 700`, `90` px/s below 700. `durationMs = loopDistance / speed * 1000`.
- Scroll boost: a ScrollTrigger `create({start:0,end:"max"})` records last scroll time. Per frame (rAF): `rawVel = (now - lastScroll > 100) ? 0 : |getVelocity()|`; `targetBoost = min(3, rawVel / 600)`; `currentBoost += (target - current) * 0.08`; `anim.playbackRate = 1 + currentBoost`.
- Visibility: `IntersectionObserver` on the section with `rootMargin: "200px 0px"`. In view → `play()` and rAF loop; out of view → `pause()` and stop loop.
- `matchMedia("(max-width: 699px)")` change rebuilds the animation (keeps progress).

### 3.4 Spacer (`div[data-section="spacer-light"]`, class `light-band`)

- `div.frame.spacer-light` with frame markers. `.spacer-light { height: 241px }`.
- No content.

### 3.5 Section: Dark band "Where I am now" (`section[data-section="now"]`, aria-labelledby `heading-now`, class `dark-band`)

- `div.frame` with markers `frame-marker-seam-l2d` (left/right).
- `.intro-block` (dark variant): mobile `padding: 40px 20px 48px 20px`; ≥700px `padding: 60px 50px 60px 50px`. `.intro-copy` > `.intro-tag` "[02]" + `h2#heading-now.intro-heading` "Where I am now". Heading colour: dark band `.intro-heading` gives `rgba(255,255,255,0.56)`. Tag colour `rgba(255,255,255,0.56)`.
- `.now-grid`: `display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; padding: 15px`. ≥900px `repeat(3, minmax(0, 1fr))`.
- `.now-card` (x3): `min-width: 0; min-height: 260px; padding: 24px; background-color: #1b1b1b; border: 1px solid #333333; border-radius: 0; box-shadow: none`.
  - `h3.now-card-title`: Inter 500 16px/24px, colour `#ffffff`.
  - `p.now-card-body`: `margin-top: 12px`; Inter 400 16px/24px; colour `rgba(255,255,255,0.72)`.
- Text slots:
  1. "Studying" → `profile.studying.trim()` or placeholder `span.ph` "college, degree and year". Current: placeholder.
  2. "Looking for" → `profile.lookingFor` or placeholder "role and start date". Current: placeholder.
  3. "Right now" → hardcoded placeholder `span.ph` "what I am working on now".

### 3.6 Section: Featured project (`section[data-section="featured"]`, aria-labelledby `heading-featured`, class `light-band`)

- `div.frame` with markers `frame-marker-seam-d2l`.
- `.intro-block` (light) with `[03]` and `h2#heading-featured.intro-heading` "Featured project".
- `.showcase-pad` (padding 15px) > `div[data-featured-monitor].featured-monitor`:
  - `.featured-monitor`: `width: min(1086px, 100%); aspect-ratio: 1086 / 640.9; margin-inline: auto; border: 1px solid #e4e4e4; border-radius: 0; background-color: #ffffff; overflow: hidden; box-shadow: none`. ≥1120px: `height: 640.9px; aspect-ratio: auto`.
  - `.featured-scroll-canvas`: `width: 100%; height: 2000px; background-color: #f5f5f5; padding: 24px; animation: featuredMonitorScroll 40s linear infinite; animation-play-state: paused`. `.featured-monitor.is-visible .featured-scroll-canvas { animation-play-state: running }`.
  - Keyframes `featuredMonitorScroll`: `0%` translate3d(0,0,0) → `100%` translate3d(0, -1359.1px, 0).
  - Content: `span.ph.text-[14px]` "featured project screenshot".
- Off-screen pause: `IntersectionObserver` (rootMargin `150px 0px`) toggles class `is-visible`. Skipped entirely under reduced motion.

### 3.7 Section: How a project goes (`section[data-section="story"]`, aria-labelledby `heading-story`, class `light-band`)

- `div.frame` with markers. `.intro-block` with `[04]` and `h2#heading-story.intro-heading` "How a project goes".
- `div[data-story].story` (`position: relative`) > `div.story-stage` (`position: relative; padding-inline: 20px`; ≥700px `padding-inline: 50px`).
- Inside `.story-stage`: `.story-rail` (aria-hidden), `.story-visual-frame` (aria-hidden), then for each chapter a `div[data-story-chapter].story-chapter` and a `div[data-story-panel].story-panel-slot`.

Three chapters (`STORY_CHAPTERS` in page.tsx). Titles and panel types exactly:
1. `num "01"`, `title "On paper"`, `panel "paper"`.
2. `num "02"`, `title "In code"`, `panel "code"`.
3. `num "03"`, `title "Done"`, `panel "done"`.

Body text is placeholder copy written in the source (starts "Placeholder text for ...") and split into segments; segments flagged `mark: true` get a highlight. Marked phrases: ch1 "sketch first", "the plan"; ch2 "small modules", "edge cases"; ch3 "shipping", "reliably". The `fullText` of each chapter is set as `aria-label` on the paragraph. Words are wrapped in `span.story-word.ph` with `data-story-word` index. Marks: `<mark class="story-mark" data-story-mark data-last-word-index>`.

Static (non-motion) styles:
- `.story-chapter`: `padding-top: 60px; padding-bottom: 24px`.
- `.story-num`: Inter 12px, line-height 26px, tabular numbers, colour `rgba(19,19,19,0.56)`.
- `.story-title`: `margin-top: 8px`; serif italic 400; 26px/39px (`--type-heading-*`); colour `#131313`.
- `.story-para`: `margin-top: 16px`; Inter 16px/24px; colour `#131313`. `.story-para .ph { color: #131313 }`.
- `.story-mark`: `position: relative; z-index: 0; background: transparent; color: inherit`. `::before`: `content: ""; position: absolute; inset: -1px -2px; z-index: -1; background-color: rgba(0,98,255,0.14); transform: scaleX(1); transform-origin: left center`.
- `.story-panel-slot`: `padding-bottom: 60px`.
- `.story-visual`: `position: relative; width: 100%; aspect-ratio: 4 / 3; border: 1px solid #e4e4e4; background-color: #ffffff; border-radius: 0; overflow: clip`.
- Panel `paper` (`.story-paper`): `height: 100%; padding: 24px 32px`; content `span.ph.text-[14px]` "handwritten note"; `.story-paper-lines` `margin-top: 24px; display: flex; flex-direction: column; gap: 36px` with 8 × `.story-paper-line` (`height: 1px; width: 100%; background-color: rgba(19,19,19,0.12)`).
- Panel `code` (`.story-code`): `height: 100%; display: flex; flex-direction: column; justify-content: center; gap: 12px; padding: 32px`; 9 × `.story-code-bar` (`height: 10px; background-color: #e4e4e4; clip-path: inset(0)`) with widths `52%, 78%, 44%, 68%, 34%, 80%, 58%, 40%, 64%`.
- Panel `done` (`.story-done`): `height: 100%; padding: 24px`; `.story-done-card` `height/width 100%; display flex centred; padding: 24px; background-color: #f5f5f5; border: 1px solid #e4e4e4`; content `span.ph.text-[14px]` "finished project screenshot".

Motion version (class `story-motion` added by GSAP when the mm matches desktop, `min-width: 900px and min-height: 600px and no-preference`):
- `.story.story-motion { height: calc((100svh - 52px) + 300svh) }`.
- `.story.story-motion .story-stage { position: sticky; top: 52px; height: calc(100svh - 52px); overflow: clip; display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); column-gap: 60px; align-items: center; padding-inline: 50px }`.
- `.story-rail` (motion): grid col 1 row 1, justify start, align center, `position: relative; display: flex; flex-direction: column; gap: 28px; z-index: 2`. `.story-rail-line`: absolute, `left: 4px; top: 4px; bottom: 4px; width: 1px; border-left: 1px dotted rgba(19,19,19,0.32)`. `.story-rail-node`: `position: relative; width: 9px; height: 9px; border-radius: 50%; border: 1px solid #131313; background-color: #ffffff`. `.story-rail-fill`: absolute, `inset: -1px`, radius 50%, bg `#131313`, opacity 0, `transition: opacity 200ms var(--ease-expo)`; active node → opacity 1.
- `.story-chapter` (motion): grid col 1 row 1; `padding: 0 0 0 28px`; `opacity: 0; transform: translateY(16px); pointer-events: none`; transition opacity 200ms expo, transform 0ms 200ms. Active (`data-active="true"`): opacity 1, translateY(0), transition opacity 400ms expo and transform 400ms expo.
- `.story-word` (motion): `opacity: var(--w-op, 0.32)` where JS sets `--w-op = 0.32 + 0.68 * wordProgress`.
- `.story-mark::before` (motion): `transform: scaleX(0); transition: transform 350ms expo`; `[data-lit="true"]` → `scaleX(1)`.
- `.story-visual-frame` (motion): displayed; grid col 2 row 1; aspect 4/3; border 1px `#e4e4e4`; bg `#ffffff`; pointer-events none.
- `.story-panel-slot` (motion): grid col 2 row 1; padding 0; `opacity: 0; clip-path: inset(0 0 0 100%); pointer-events: none; transition: opacity 200ms expo, clip-path 0ms linear 200ms`. Active: `opacity: 1; clip-path: inset(0 0 0 0); transition: opacity 500ms expo, clip-path 500ms expo`. Its `.story-visual` gets transparent border and background.
- `.story-code-bar` (motion): `clip-path: inset(0 100% 0 0); transition: clip-path 380ms expo; transition-delay: calc(var(--bar-i) * 60ms)`; active panel → `inset(0)`.

Motion (JS): `gsap.to(storyState, { p: 1, ease: "none", scrollTrigger: { trigger: storyEl, start: "top 52px", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true } })`.
- Chapter index from `p`: `< 0.33 → 0`, `< 0.66 → 1`, else `2`. Chapter ranges start 0 / 0.33 / 0.66, end 0.33 / 0.66 / 1.
- Word i of N in a chapter: `wStart = (i / N) * 0.78`, `wEnd = wStart + 0.14`; `opacity = 0.32 + 0.68 * clamp((lp - wStart)/(wEnd - wStart))`.
- Mark is lit when its last word progress ≥ 0.99.
- Non-motion (mobile / reduced motion): all chapters stacked, the rail, visual-frame and `.story-visual` panels are hidden/normal, all words at full opacity (`.story-word { opacity: 1 }`).

### 3.8 Section: About cards (`section[data-section="about"]`, aria-label "About Amogha", class `light-band`)

- `div.frame` with markers. `.about-grid`: `display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; padding: 15px`; ≥900px `repeat(3, minmax(0, 1fr))`.
- Three `Link href="/about-me"` with class `about-card`:
  - `.about-card`: `display: flex; flex-direction: column; min-width: 0; padding: 24px; background-color: #ffffff; border: 1px solid #ececec; border-radius: 0; box-shadow: none; text-decoration: none; transition: transform 150ms cubic-bezier(0.4, 0, 0.2, 1)`. Hover (hover-capable): `transform: translateY(-4px)`.
  - `.about-card-media`: flex centred; width 100%; `aspect-ratio: 16 / 10`; `padding: 16px`; bg `#f5f5f5`. Content `span.ph.text-[14px]`: "College photo", "Books photo", "Planner photo".
  - `h2.about-card-title`: `margin-top: 20px`; Inter 500 16px/24px; colour `#131313`. Text: "College", "Books", "Planner".
  - `p.about-card-body`: `margin-top: 8px`; Inter 400 16px/24px; colour `rgba(19,19,19,0.56)`. Content `span.ph` "one line about college", "one line about books", "one line about planner".
  - `span.about-card-link`: `margin-top: 20px`; Inter 400 14px/21px; colour `#131313`. Text "Read more →".

### 3.9 Spacer (`div[data-section="spacer-pre-cta"]`, class `light-band`)

- `div.frame.spacer-pre-cta` with markers. `.spacer-pre-cta { height: 161px }`. No content.

### 3.10 Section: Say hello CTA (`section[data-section="cta"]`, aria-labelledby `heading-cta`, class `dark-band`)

- `div.frame` with markers `frame-marker-seam-l2d`.
- `.cta-band`: `min-height: 724px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 48px 20px`; ≥700px `padding: 60px 50px`.
- `h2#heading-cta.cta-heading`: serif italic 400; 26px/39px; letter-spacing 0; colour `#ffffff`; text "Say hello".
- `p.cta-line`: `margin-top: 12px`; Inter 16px/24px; colour `rgba(255,255,255,0.56)`. Content `span.ph` "one short line to say hello".
- `Link href="/about-me#contact" class="cta-btn"`: "Contact me". `margin-top: 32px; display: inline-flex; height: 44px; align-items: center; justify-content: center; padding-inline: 26px; border-radius: 999px; background-color: #0062ff; color: #ffffff; Inter 400 16px/24px; text-decoration: none; box-shadow: none`. Hover `background-color: #0055dd`.

### 3.11 Footer (`footer[data-section="end"]`, class `dark-band`)

- `div.frame.frame-footer` (border-top `rgba(255,255,255,0.14)`) with markers.
- `.end-inner`: `padding: 80px 20px 0`; ≥700px `padding: 120px 32px 0`.
- `.end-top-row`: flex, wrap, align baseline, justify space-between, `gap: 24px`, `margin-bottom: 80px`; Inter 14px/20px; colour `rgba(255,255,255,0.56)`.
  - Left: `<span>{profile.copyright}</span>` = "© 2026 Amogha Shivaram".
  - Right: `.end-links` (flex wrap, baseline, `gap: 24px`). `profile.footerLinks` is empty, so three placeholders `span.ph.end-footer-link` "link 1", "link 2", "link 3".
  - `.end-footer-link`: Inter 14px/20px; colour `rgba(255,255,255,0.56)`; no underline. Hover underline with `text-underline-offset: 4px`. External links open `_blank` with `rel="noreferrer"`.
- `.end-giant-clip`: `overflow-x: clip; overflow-y: visible`.
- `p[data-giant-name].end-giant-name` (ref `giantNameRef`):
  - `display: block; position: relative; width: 100%; text-align: center; font-family: serif; font-style: italic; font-weight: 400; font-size: clamp(42px, 12.4vw, 188px); line-height: 1.3; letter-spacing: -0.02em; color: #ffffff; white-space: nowrap; min-width: 0; padding-inline: 0.08em; padding-block: 0.1em 0.3em; font-synthesis: none; cursor: default; user-select: none`.
  - Text: `{profile.name}` = "Amogha Shivaram".
- Glow layers (rendered only after JS sets `glowMode`; SSR shows the grey base name only):
  - `glowMode === "pointer"` or `"drift"`: `span.end-glow` (`position: absolute; inset: 0; padding: inherit; box-sizing: border-box; pointer-events: none; user-select: none; opacity: 0; will-change: opacity; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat`) containing `span.end-glow-text`.
  - `.end-glow-text`: `display: block; font: inherit; line-height: inherit; letter-spacing: inherit; text-align: inherit; white-space: inherit; color: transparent; background-image: linear-gradient(115deg, #0062ff 0%, #3d8bff 34%, #0050d8 68%, #0062ff 100%); background-size: 200% 200%; background-clip: text; animation: endGlowDrift 7s ease-in-out infinite`. Keyframes `endGlowDrift`: `background-position: 0% 50%` → `100% 50%` (0%→50%→100%).
  - `glowMode === "reduced"`: `span.end-giant-glow.end-giant-glow-reduced` with colour `rgba(0,98,255,0.18)`, `clip-path: none`.
  - `.end-giant-glow` base colour `rgba(0,98,255,0.3)` (only the reduced variant is used).
- Glow mask logic (page.tsx ~680–822):
  - Mask: `radial-gradient(${r}px at ${x}px ${y}px, #000 0%, #000 34%, rgba(0,0,0,0.65) 58%, rgba(0,0,0,0.2) 76%, transparent 88%)` set on `mask-image` and `-webkit-mask-image`; element opacity `min(1, r / (maxR * 0.25))`.
  - `maxR = min(200, max(95, nameWidth * 0.145))`.
  - Pointer mode (`hover: hover`, not reduced): `pointerenter/pointermove` on the name sets target x/y (cursor relative to the name box) and `hovering = true`; `pointerleave` sets hovering false. Position lerp: `posAlpha = 1 - (1 - 0.085)^(dt*60)`. Radius alpha: `0.09` when hovering, `0.055` when not. Radius target = maxR when hovering, else 0. When radius < 0.25 and not hovering, the mask is set to `none` and loop stops.
  - Drift mode (`hover: none`): IntersectionObserver on the footer (`rootMargin: 100px 0px`) starts/stops the loop. `x = w*0.5 + w*0.32*sin(t*0.16)`, `y = h*0.45 + h*0.14*sin(t*0.24 + 1)`, `r = maxR*0.9`.
- Entrance (GSAP, `mm` no-preference): `gsap.fromTo(giantName, {yPercent: 40}, {yPercent: 0, duration: 0.85, ease: EASE_EXPO_OUT, clearProps: "willChange", scrollTrigger: {trigger: giantClip, start: "top 92%", once: true}})`. `EASE_EXPO_OUT = cubicBezierEase(0.16, 1, 0.3, 1)` (custom bezier solver in page.tsx lines 10–42). `will-change: transform` is set during the tween.

## 4. Header / navigation (`FloatingNavPill.tsx`, mounted in layout on every route except `/work/*`)

Structure:
- `header.sticky.top-0.z-40.h-[var(--nav-height)].w-full.bg-[var(--bg-canvas)]` (sticky, z-index 40, height 52px, bg `#ffffff`). No border or shadow.
- `nav[aria-label="Primary navigation"]`: `mx-auto flex h-[var(--nav-height)] w-full max-w-[1320px] items-center justify-between px-[20px] min-[700px]:px-[32px]`.

Slots (left to right):
1. Brand link `Link href="/"`: class `font-helin-ui shrink-0 text-[16px] font-normal leading-[24px] text-[var(--ink-primary)] no-underline whitespace-nowrap`. Text "Amogha Shivaram" (hardcoded, not from `profile.name`).
2. Right group `div`: `ml-auto mr-[16px] flex items-center gap-[32px] min-[700px]:mx-0`.
   - Three nav links (`NAV_ITEMS`): "Home" → `/`; "Projects" → `/projects`; "About" → `/about-me` (alt `/about`). Class: `font-helin-ui hidden min-[700px]:inline-flex items-center text-[15px] font-normal leading-[1.4] no-underline whitespace-nowrap transition-[color] duration-200`. Active colour `#131313`; inactive `rgba(19,19,19,0.56)`, hover/focus `#131313`. `aria-current="page"` on active. **Hidden below 700px.** Active rule: `/` exact match; others exact or alt.
   - "Menu" `button` (type button, `aria-expanded`, `aria-controls="dark-menu"`): class `font-helin-ui inline-flex cursor-pointer items-center border-0 bg-transparent p-0 text-[15px] font-normal leading-[1.4] text-[var(--ink-secondary)] whitespace-nowrap transition-[color] duration-200 hover:text-[var(--ink-primary)]`. Toggles DarkMenu.
3. Contact pill `Link href="/about-me#contact"`: class `font-helin-ui inline-flex h-[40px] min-w-[105px] shrink-0 items-center justify-center rounded-[999px] bg-[var(--blue)] px-[22px] text-center text-[15px] font-normal leading-none text-[var(--bg-canvas)] no-underline shadow-none whitespace-nowrap transition-[background-color] duration-200 hover:bg-[var(--blue-hover)]`. Text "Contact me". Blue `#0062ff`, hover `#0055dd`, text `#ffffff`, height 40px, radius 999px, padding-inline 22px, min-width 105px.

Note the header is a normal sticky bar, not a floating pill, despite the component name. Nav items are not shown below 700px; only "Amogha Shivaram", "Menu" and "Contact me" show on mobile.

### 4.1 DarkMenu (`src/components/home/DarkMenu.tsx`, `#dark-menu`)

- Always mounted. `div#dark-menu.amogha-dark-menu.flex.flex-col.overflow-y-auto.py-6` with `role="dialog" aria-modal="true" aria-label="Navigation menu"`, `data-open`, `inert` when closed.
- `.amogha-dark-menu`: `position: fixed; inset: 0; z-index: 50; background: #131313; color: #ffffff; overscroll-behavior: contain; clip-path: inset(0 0 100% 0); visibility: hidden; pointer-events: none; transition: clip-path 500ms var(--ease-menu), visibility 0s linear 500ms`. `[data-open="true"]`: `clip-path: inset(0 0 0 0); visibility: visible; transition: clip-path 800ms var(--ease-menu), visibility 0s linear 0s`. `--ease-menu` = `cubic-bezier(0.19, 1, 0.22, 1)`.
- Top row (`helin-home-container flex justify-between`): "Menu" label 14px/18.48px, colour `rgba(255,255,255,0.56)`; "Close" button 40px high, radius 6px, bg `rgba(255,255,255,0.14)`, hover `rgba(255,255,255,0.24)`, text 14px/16.8px weight 500, colour `#ffffff`.
- Nav: `nav.helin-home-container.my-auto.py-8` > `ul.flex.flex-col.gap-3.pl-[56px].sm:gap-4.sm:pl-[88px]`.
  - Items: `(01)` Home → `/`; `(02)` Projects → `/projects`; `(03)` About → `/about-me`; `(04)` Contact → `/about-me#contact`.
  - Index: `.amogha-menu-index` absolute, `top: 0.55em; right: calc(100% + 16px)`; Inter 14px; line-height 1; colour `rgba(255,255,255,0.56)`.
  - Label: `.amogha-menu-link` serif italic; 26px/39px (`--type-heading-*`), letter-spacing 0.52px, colour `#ffffff`; ≥768px `font-size: 39px; line-height: 1.5`.
  - `.amogha-menu-clip`: `display: block; overflow: hidden; padding: 0.06em 18px 0.14em 0.04em; margin: -0.06em 0 -0.14em -0.04em`.
  - `.amogha-menu-rise`: `transform: translateY(110%)`, closed transition 350ms expo; open: `translateY(0)`, transition 900ms expo, `transition-delay: calc(260ms + var(--menu-i) * 70ms)`.
  - Hover `.amogha-menu-shift` `translateX(12px)` in 400ms expo.
  - Focus: `.amogha-menu-focus:focus-visible { outline: 2px solid #ffffff; outline-offset: 3px }`.
- Reduced motion: `.amogha-dark-menu { transition: none; clip-path: none }`, closed → `display: none`, open → `display: flex`; rise/shift transitions off.
- Keyboard: Escape closes; Tab trapped. `main` gets `inert` while open.

## 5. Footer (`QuietFooter.tsx`)

`QuietFooter` returns `null` for `/`, `/about`, `/about-me` and `/work/*`. The landing page uses its own `<footer data-section="end">` (section 3.11). Do not replicate the QuietFooter markup for `/`.

## 6. Animation inventory (on `/`)

| # | What | Library / mechanism | Trigger | Duration / easing | Transform / property | Reduced-motion |
|---|---|---|---|---|---|---|
| A1 | Route fade-in (`.route-sheet`) | CSS keyframes `helinRouteReveal` | page mount | 0.34s, `var(--ease-expo)`, both | opacity 0→1, translateY 6px→0 | `animation-duration 0.01ms` (global) |
| A2 | Intro counter and curtain | Inline script + CSS, first visit only (sessionStorage) | page load | counter 0→100 over 1200ms with cubic ease-out (`1-(1-t)^3`); curtain `transform` 500ms `var(--ease-curtain)` = `cubic-bezier(0.76,0,0.24,1)` to `translateY(-100%)`; failsafe removes after 4s | counter text, curtain translateY | `.intro-curtain { display: none !important }` |
| A3 | Hero name | CSS `heroFadeUp` | load | 600ms expo, delay 0ms, both | opacity 0→1, translateY 16px→0 | animation none |
| A4 | Hero description | CSS `heroFadeUp` | load | 600ms expo, delay 80ms | same | none |
| A5 | Hero button | CSS `heroFadeUp` | load | 600ms expo, delay 160ms | same | none |
| A6 | Hero cards | CSS `heroCardRise` | load | 800ms expo, delay 300 / 390 / 480ms (centre / ±1 / ±2) | opacity 0→1, translateY 80px→0 | none |
| A7 | Hero scroll scene (desktop) | GSAP ScrollTrigger timeline, `scrub: 1.2` | scroll; `start: top 52px`, `end: bottom bottom` | see 3.1 (0.35s to 0.6s tweens, sink delays 0.15/0.30/0.45s) | text y 0→-24 and opacity 1→0; tracks x (k×0.12×innerWidth), rotation (k×4deg), then y 0→640; featured window y innerHeight→0 at 0.4s | disabled by mm |
| A8 | Hero button hover | CSS | hover | none (instant) | background `#0055dd` | n/a |
| A9 | Marquee loop | Web Animations API (`trackEl.animate`) | section in view (IO, rootMargin 200px) | linear; speed 140px/s (90px/s below 700px) | translate3d X loop; playbackRate 1→4 with scroll velocity | JS not started; duplicate hidden |
| A10 | Marquee scroll boost | rAF + ScrollTrigger velocity | scroll | lerp 0.08/frame, cap 3x | playbackRate | as A9 |
| A11 | Featured monitor scroll | CSS keyframes `featuredMonitorScroll` | `.is-visible` (IO rootMargin 150px) | 40s linear infinite | translate3d Y 0→-1359.1px | `transform: none !important`, `animation: none` |
| A12 | Story scrub (desktop) | GSAP tween scrubbed by ScrollTrigger | scroll; `top 52px` to `bottom bottom`, scrub 1 | ease none | JS sets `--w-op`, `data-active`, `data-lit` | mm disabled |
| A13 | Story chapter / panel transitions | CSS transitions on data-active | driven by A12 | chapter opacity 400ms, translateY 400ms expo; panel opacity 500ms, clip-path 500ms expo; rail fill opacity 200ms; mark highlight scaleX 350ms expo; code bars clip-path 380ms expo with 60ms×index delay | opacity, translateY, clip-path, transform | `transition: none !important` (rail, chapter, mark, panel, code bars) |
| A14 | About card hover | CSS transition (hover-capable only) | hover | 150ms cubic-bezier(0.4,0,0.2,1) | translateY(-4px) | `transition: none !important` |
| A15 | "All projects" arrow | CSS transition | hover / focus-visible (hover-capable) | 240ms expo | translateX(4px) | `transform: none !important` |
| A16 | Giant footer name entrance | GSAP tween + ScrollTrigger (`once`) | enter at `top 92%` of the clip element | 0.85s, custom expo-out (0.16,1,0.3,1) | yPercent 40→0 | mm no-preference only |
| A17 | Footer glow (pointer or drift) | rAF loop (JS), CSS `endGlowDrift` 7s | pointer over name (pointer) or footer in view (drift) | pos alpha 0.085/frame, radius alpha 0.09 (hover) / 0.055 (leave) | radial mask position and radius; gradient background-position | reduced: static `end-giant-glow-reduced` only |
| A18 | Contact modal | GSAP fromTo (not on `/` unless open) | open | 0.25s power3.out | opacity, y 10→0, scale 0.985→1 | 0.08s, no move |
| A19 | Dark menu open/close | CSS clip-path transition + staggered rise | header Menu button | open 800ms, close 500ms (`--ease-menu`); links rise 900ms expo with 260ms + 70ms×index delay | clip-path inset; translateY 110%→0; hover translateX 12px 400ms | `transition: none !important`, display toggled |
| A20 | Smooth scroll | Lenis (`duration 1.05`) bridged to GSAP ticker | wheel / touch | Lenis easing above | scroll | not started under reduced motion |
| A21 | Header link colour | CSS transition | hover / focus | 200ms | color | global transition 0.01ms |

Motion library summary: GSAP 3 with ScrollTrigger (A7, A12, A16 and marquee boost) plus `gsap.matchMedia` gating; Lenis (A20); native CSS keyframes and transitions (A1–A6, A11, A13, A14, A15, A17, A19); Web Animations API (A9). `motion` (Framer) is installed but not imported on `/`.

## 7. Responsive rules

Breakpoints used on `/`:
- `min-width: 700px` - tablet/desktop frame, nav links shown, frame hairlines and markers, larger paddings, 6-column strip, 300px marquee items.
- `min-width: 900px` - three columns for now-grid and about-grid; hero scroll scene needs `min-width: 900px` AND `min-height: 600px`; story sticky mode.
- `min-width: 1060px` - `.helin-home-container` padding 0 (not used on home sections).
- `min-width: 1120px` - featured monitor fixed height 640.9px.
- `min-width: 768px` - menu link 39px/1.5.
- `sm:` (640px, Tailwind default) - menu list gap 16px and padding-left 88px.
- `max-width: 699px` - strip odd-cell right border; marquee speed 90px/s; marquee rebuild.
- `hover: hover` - about-card lift, arrow nudge, hover transitions.
- `hover: none` - footer glow drift instead of pointer.
- `prefers-reduced-motion: reduce` - see section 9.

Key values by width:
- Under 700px: hero name 64px, hero desc 17px/26px, cards at 150px width and `left: calc(50% + k*162px - 75px)`, tops 388/448/508px, captions only centre card, strip 2 columns and 120px min height, marquee items 240px / card 512px, story stacked, about cards 1 column, CTA padding 48px 20px, footer padding-top 80px and bottom margin 80px, giant name `clamp(42px, 12.4vw, 188px)` (42px floor).
- 700px and up: hero name `clamp(72px, 12.2vw, 112px)` with nowrap, hero desc 19px/27.55px, card width `min(248px, (100vw - 88px)/5)` with 14px gap, marquee 300px/640px, strip 6 columns (200px min height), frame hairlines, sections padding 60px 50px and 80px bottom (dark now band 60px bottom).
- 900px and up (with 600px height for hero scene): 3 columns for now-grid and about-grid, hero sticky scene and story sticky scene.

Layout breakpoints are also in the CSS for `.hero-window-layer`, `.featured-window` (`min(1100px, calc(100vw - 64px), ...)`), `.intro-counter` (44px to 64px at 700px), `.end-inner` (80px to 120px top, 20px to 32px side).

## 8. Colours, borders, radii, shadows: full list used on `/`

- Backgrounds: `#ffffff` (light bands, about cards, hero), `#131313` (dark bands, dark menu, footer), `#1b1b1b` (now cards), `#f5f5f5` (hero cards, marquee cards, featured canvas, done card, about media), `#efefef` (featured window), `#0062ff` (buttons, glow gradient), `#0055dd` (button hover), `rgba(0,98,255,0.14)` (story highlight), `rgba(255,255,255,0.14)` / `0.24` (menu close button), `#f7f7f7` (token only), `#e4e4e4` (card-border on cards, monitor, story visual, code bars), `#ececec` (about card border), `#333333` (now card border), `#d6d6d6` (featured window border).
- Text: `#131313`, `rgba(19,19,19,0.56)`, `rgba(19,19,19,0.32)` (token only), `rgba(19,19,19,0.44)` (token only), `#a3a3a3` (footer token, not used on `/`), `#ffffff`, `rgba(255,255,255,0.56)`, `rgba(255,255,255,0.72)`.
- Hairlines: `rgba(19,19,19,0.08)` (frame top, vertical hairlines, strip dividers, mobile strip borders); dark: `rgba(255,255,255,0.07)` (dark frame top and vertical hairlines); footer frame `rgba(255,255,255,0.14)`; paper lines `rgba(19,19,19,0.12)`; rail dotted line `rgba(19,19,19,0.32)`.
- Radii: 999px (hero button, CTA button, header Contact pill, pill-shaped), 12px (hero cards, featured window), 6px (menu close, skip link), 0 (marquee cards, about cards, now cards, featured monitor, story visual, done card), 50% (rail nodes).
- Shadows: none on the landing page (`box-shadow: none` on every component). (ContactModal has its own shadow, not on `/`.)
- Blur: none on `/`. (ContactModal uses `backdrop-blur-[4px]`, not on `/`.)

## 9. Reduced-motion and no-JS behaviour

- Global CSS: all animations and transitions shortened to 0.01ms.
- Lines 1620–1680 of globals.css: `.amogha-dark-menu` no transition and `display` toggled; `.intro-curtain { display: none !important }`; `.hero-name, .hero-desc, .hero-btn, .hero-card, .featured-scroll-canvas { animation: none !important }`; `.featured-scroll-canvas { transform: none }`; `.marquee [data-marquee-duplicate] { display: none !important }`; `.marquee-track { transform: none !important }`; `.about-card`, `.story-*`, `.helin-arrow` transitions off.
- JS: Lenis not started; GSAP scroll scenes not created (`mm` no-preference); marquee effect returns early; featured pause effect returns early; footer glow uses `reduced` mode (static).
- No-JS: `<noscript><style>` sets hero animations to none. The story is rendered as stacked chapters (no motion), the glow is not present.

## 10. Text slots summary

| Section | Slot | Source | Current content |
|---|---|---|---|
| Header | brand | hardcoded | "Amogha Shivaram" |
| Header | nav | hardcoded | Home, Projects, About (hidden below 700px); Menu; Contact me |
| Hero | name | `profile.name` | "Amogha Shivaram" (first word / second word) |
| Hero | sub line 1 | hardcoded | "Computer science student." |
| Hero | sub line 2 | hardcoded | "Plans on paper, programs that run." |
| Hero | CTA | hardcoded | "See my work" -> `#work` |
| Hero | cards | `heroCards` | five cards "Project 4, 2, 1, 3, 5" with placeholder captions "{label} screenshot" |
| Hero | featured window | hardcoded | placeholder "featured project screenshot" |
| Tools | six cells | `profile.languages[0..2]`, `profile.tools[0..2]` | placeholders "language 1-3", "tool 1-3" |
| Work | heading | hardcoded | "Selected projects", tag "[01]" |
| Work | caption | hardcoded | placeholder "one line about the selected work" |
| Work | link | hardcoded | "All projects →" -> `/projects` |
| Work | marquee cards | `heroCards` reordered | five cards with placeholder "{label} long screenshot", captions = labels |
| Now | heading | hardcoded | "Where I am now", tag "[02]" |
| Now | cards | `profile.studying`, `profile.lookingFor`, hardcoded | "Studying" (placeholder "college, degree and year"), "Looking for" (placeholder "role and start date"), "Right now" (placeholder "what I am working on now") |
| Featured | heading | hardcoded | "Featured project", tag "[03]" |
| Featured | canvas | hardcoded | placeholder "featured project screenshot" |
| Story | heading | hardcoded | "How a project goes", tag "[04]" |
| Story | chapters | `STORY_CHAPTERS` (hardcoded in page.tsx) | "01 On paper", "02 In code", "03 Done", each with placeholder paragraph and marked phrases |
| About cards | three cards | `ABOUT_CARDS` (hardcoded) | "College", "Books", "Planner" with media placeholders "College photo" etc., body placeholders "one line about college" etc., link "Read more →" |
| CTA | heading | hardcoded | "Say hello" |
| CTA | line | hardcoded | placeholder "one short line to say hello" |
| CTA | button | hardcoded | "Contact me" -> `/about-me#contact` |
| Footer | copyright | `profile.copyright` | "© 2026 Amogha Shivaram" |
| Footer | links | `profile.footerLinks` (empty) | placeholders "link 1", "link 2", "link 3" |
| Footer | giant name | `profile.name` | "Amogha Shivaram" |

Only `profile.name`, `profile.copyright`, `heroCards` labels and the hardcoded copy are filled. Everything else is a placeholder.

## 11. Things to be careful about when replicating

1. `html:has(.home-page)` is dead on `/` (no `home-page` class), so the page background is white.
2. Hero scene, story scene and marquee are desktop/no-preference only; mobile uses static stacks.
3. The `.ph` underline is on every placeholder and every story word.
4. `TriangleCursor.tsx` and `DraftingGrid` are not mounted; no custom cursor on `/`.
5. `motion` and `lucide-react` are not used on `/`.
6. The header is a sticky bar, not a floating pill.
7. The page uses the Inter variable font for UI text, Instrument Serif for display text. Caveat, Instrument Sans and Roboto are loaded in layout but not used by `/`.
8. The hero card width formula depends on `100vw`; GSAP reads `window.innerWidth` and `innerHeight` at tween time.
9. Scroll geometry (`start: "top 52px"`, `calc(100svh - 52px + 220svh)` and `calc((100svh - 52px) + 300svh)`) depends on the 52px nav height.
10. Lenis and GSAP ScrollTrigger are coupled: Lenis `scroll` event calls `ScrollTrigger.update`, and GSAP ticker drives `lenis.raf`.

## 12. Not checked

- Visual render in a browser: not done (read-only task, no dev server run).
- Tailwind v4 output for arbitrary classes beyond those listed: taken from source, not compiled.
- `src/app/about-me`, `/projects`, and other routes: not mapped (not part of `/`).
- Mobile and tablet exact pixel results: derived from CSS, not measured.
