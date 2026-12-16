# Home diff: Om's `/` against the AMOGHA landing page

Read-only audit. No source file was edited. Nothing was run in a browser, so every claim below is from reading the code. Items marked "calc" are arithmetic from the CSS and need a browser check.

Legend: **MATCH** same. **DIFF** both have it, values or behaviour differ. **ADDED** Om has it, AMOGHA does not. **MISSING** AMOGHA has it, Om does not.

## Sources and caveats

- AMOGHA side: `C:\ommd3076\Proejcts\AMOGHA\src\app\page.tsx`, `src\app\globals.css`, `src\app\layout.tsx`, `src\app\template.tsx`, `src\styles\tokens.css`, `src\components\shell\FloatingNavPill.tsx`, `src\components\home\DarkMenu.tsx`, `src\components\shell\LenisGsapSync.tsx`, `src\components\shell\QuietFooter.tsx`.
- Om side: `C:\ommd3076\Proejcts\OM\portfolio-site\src\variations\main\` (Home.tsx, home\*.tsx, home\landing.css, home\landingContent.ts, main.css, index.ts), `portfolio-site\index.html`, `portfolio-site\src\styles\tokens.css`.
- **AMOGHA `page.tsx` and `globals.css` have uncommitted working-tree changes** (git shows `M`; 65 and 48 lines). This audit uses the working tree. HEAD is `5ff7985`, which may differ.
- **Om's `landing.tsx` is a react-router port of an AMOGHA snapshot** (its comments cite `docs/reference/amogha/*.tsx`, which is not on disk). The comparison is against the live AMOGHA files, so some differences may come from the snapshot rather than from a deliberate edit.
- `portfolio-site/data/*.json`, `.env` files and `.codex/` were not opened.

## 0. Top-level structure

| Item | AMOGHA | Om | Type |
|---|---|---|---|
| Page wrapper | `page.tsx:840` `<div ref={rootRef}>`, no class | `landing.tsx:36` `<div className="home-landing [intro-pending]">` | DIFF (Om scopes CSS to `.home-landing`) |
| Route fade-in | `template.tsx:2` `<div className="route-sheet">`; `globals.css:122-135` `helinRouteReveal 0.34s var(--ease-expo) both` (opacity 0→1, translateY 6px→0) | No wrapper, no route reveal | **MISSING** |
| Dead rule | `globals.css:26-29` `html:has(.home-page)` sets `--bg-dark`. No element has `home-page`, so the rule never applies. | Not present | MATCH (dead in AMOGHA) |
| Skip link | `layout.tsx:111-113` `#main-content`, "Skip to content" | `landing.tsx:37` `#main`, `LANDING.skip` | DIFF (href only) |
| Main | `layout.tsx:119` `<main id="main-content" class="relative z-10">` | `landing.tsx:41` `<main id="main" class="landing-main">`; `landing.css:351-354` z-index 10 | MATCH (equivalent) |
| Section order | Hero, tools, work, spacer-light, now, featured, story, about, spacer-pre-cta, cta, footer | Same order (`landing.tsx:40-53`) | MATCH |
| Scrollbar styling | `globals.css:225-241` 6px track, thumb `rgba(19,19,19,.15)` | Not in `landing.css`; no `webkit-scrollbar` rule for Home | **MISSING** |
| Scroll-to-top on load | `LenisGsapSync.tsx:70-83` (route change) | `SmoothScrollHome.tsx:5-10` `window.scrollTo(0)` if no hash | MATCH (equivalent) |

## 1. Intro curtain and counter

| Item | AMOGHA | Om | Type |
|---|---|---|---|
| Where it lives | Body sibling `layout.tsx:105-109` `#intro-curtain` + counter; vanilla inline script `layout.tsx:88-90` | React component `IntroCurtain.tsx:20-103`, rendered inside `.home-landing` (`landing.tsx:39`) | DIFF (mechanism) |
| Gating | `html.intro-pending` set by head script (`layout.tsx:88`) if not reduced and not in sessionStorage | `shouldPlayIntro()` `IntroCurtain.tsx:4-13` (same rules, `intro-played` key) | MATCH |
| Counter duration | `layout.tsx:90` `dur=1200`, eased `1-(1-t)^3` | `IntroCurtain.tsx:43` `duration = 1200`, same easing (line 73) | MATCH |
| Counter size | `globals.css:190-208` 44px, 64px at ≥700px; serif italic; tabular | `landing.css:181-199` same | MATCH |
| Counter position | `globals.css:191-194` right 32px, bottom 32px | `landing.css:182-184` same | MATCH |
| Lift transition | `globals.css:168-188` `transition: transform 500ms var(--ease-curtain)`; lift class `intro-lifting` on `<html>` | `landing.css:158-179` same transition; class `is-lifting` on curtain | MATCH (class name differs) |
| Lift cleanup | `layout.tsx:90` `setTimeout(off,560)` | `IntroCurtain.tsx:67` `liftTimer = 560` | MATCH |
| Failsafe | `layout.tsx:90` `setTimeout(finish,1280)`; CSS `introFailsafe 0s 4s` | `IntroCurtain.tsx:83` `1280`; `landing.css:169-171` `4s` | MATCH |
| Counter updates | Direct DOM write | `setCount` every frame (React re-render), `IntroCurtain.tsx:74` | DIFF (performance only) |
| Hero paused during intro | `globals.css:218-223` on `html.intro-pending` | `landing.css:209-214` on `.home-landing.intro-pending` | MATCH |
| Reduced motion | `globals.css:1658-1660` `display:none !important` | `landing.css:1614-1616` same | MATCH |

## 2. Header (AMOGHA `FloatingNavPill`, Om `HomeHeader`)

| Item | AMOGHA | Om | Type |
|---|---|---|---|
| Bar | `FloatingNavPill.tsx:29` `sticky top-0 z-40 h-[52px] w-full bg-[var(--bg-canvas)]`; `globals.css` tokens | `landing.css:232-239` same values | MATCH |
| Inner nav | `FloatingNavPill.tsx:30-32` max-w 1320px, px 20 / 32 at ≥700 | `landing.css:241-256` same | MATCH |
| Wordmark | `FloatingNavPill.tsx:34-39` "Amogha Shivaram", 16/24, `font-helin-ui`, `no-underline` | `HomeHeader.tsx:17-19`, `landing.css:258-267` 16/24 `Inter`, no underline. Text is "Om M Doddamani" (`landingContent.ts:11`) | DIFF (text) |
| Links | `FloatingNavPill.tsx:8-12` Home `/`, Projects `/projects`, About `/about-me`; 15px; `hidden min-[700px]:inline-flex` | `HomeHeader.tsx:4-8` Home `/`, Work `/work`, About `/about`; `landing.css:283-300` same look | DIFF (labels and hrefs) |
| Link colours | Active `ink-primary`, inactive `ink-secondary`, hover to ink-primary, `duration-200` | `landing.css:302-306` and transition 200ms (`:292`) | MATCH |
| Gap and margin | `FloatingNavPill.tsx:41` `ml-auto mr-[16px] gap-[32px] min-[700px]:mx-0` | `landing.css:269-281` same | MATCH |
| Menu control | `FloatingNavPill.tsx:65-74` a **`<button>`** that toggles `DarkMenu` (`aria-controls="dark-menu"`), colour `ink-secondary` | `HomeHeader.tsx:36-38` `<Link to="/menu">` navigates to the separate MenuPage. `landing.css:308-324` | **MISSING** (overlay) and DIFF (behaviour) |
| CTA pill | `FloatingNavPill.tsx:77-82` "Contact me" → `/about-me#contact`; `h-[40px] min-w-[105px] px-[22px] rounded-[999px] bg-[var(--blue)] text-[15px]`, `duration-200` | `HomeHeader.tsx:41-43` "Email" `<a href="mailto:…">`; `landing.css:326-349` same dimensions | DIFF (text, target) |

## 3. Dark menu overlay

| Item | AMOGHA | Om | Type |
|---|---|---|---|
| Overlay | `DarkMenu.tsx:123-134` `fixed inset-0 z-50`, `bg #131313`; `globals.css:1528-1541` clip-path closed `inset(0 0 100% 0)`, 500ms out | **Not present** | **MISSING** |
| Open animation | `globals.css:1543-1550` `clip-path 800ms var(--ease-menu)` (`cubic-bezier(0.19,1,0.22,1)`) | — | **MISSING** |
| Close button | `DarkMenu.tsx:140-147` "Close", 40px high, `bg rgba(255,255,255,.14)`, `rounded-[6px]` | — | **MISSING** |
| Header label | `DarkMenu.tsx:135-138` "Menu", 14px, muted | — | **MISSING** |
| Links | `DarkMenu.tsx:6-11` (01) Home, (02) Projects, (03) About, (04) Contact | — | **MISSING** |
| Link size | `globals.css:1557-1573` Instrument Serif italic 26px/39px; 39px/1.5 at ≥768 | — | **MISSING** |
| Index numbers | `globals.css:1575-1587` Inter 14px, `right: calc(100% + 16px)`, top 0.55em | — | **MISSING** |
| Rise text | `globals.css:1596-1607` `translateY(110%)` → 0, 900ms `ease-menu`, delay `260ms + i*70ms` | — | **MISSING** |
| Hover shift | `globals.css:1609-1618` `translateX(12px)` 400ms | — | **MISSING** |
| Inert main | `DarkMenu.tsx:24-37` sets `inert` on `<main>` | — | **MISSING** |
| Focus trap / Esc | `DarkMenu.tsx:39-107` | — | **MISSING** |
| Tokens | `styles/tokens.css` `--menu-bg`, `--menu-ink`, `--menu-control-bg` | Same tokens defined in `landing.css:54-62` (unused) | MATCH (tokens only) |

Om's `Shell.tsx:35-47` has a `MenuRow` and `Shell.tsx:8-33` a `ScrollCue`. Neither is rendered on the Home (`pages.tsx:13` uses `Home`), so they are dead code, not part of the page.

## 4. Hero (section 0)

### 4.1 Layout and text

| Item | AMOGHA (page.tsx / globals.css) | Om (HeroSection.tsx / landing.css) | Type |
|---|---|---|---|
| Section | `page.tsx:845-849` `light-band hero-section`, `aria-label="Introduction"` | `HeroSection.tsx:123-128`, same | MATCH |
| Scene / stage / canvas | `page.tsx:852-854`; `globals.css:483-499` min-height `max(600px, 100svh-52px)`, px 20/32 | `HeroSection.tsx:133-135`; `landing.css:581-603` same | MATCH |
| Name | `page.tsx:856-864` first word + `hero-name-second` last words of `profile.name` ("Amogha" / "Shivaram") | `HeroSection.tsx:137-140` "Om" + "M Doddamani" (`landingContent.ts:20-21`) | DIFF (text) |
| Name CSS | `globals.css:516-546` 64px, 80px margin-top at ≥700, `clamp(72px,12.2vw,112px)`, lh 1.05, nowrap; heroFadeUp 600ms 0ms | `landing.css:614-644` same | MATCH |
| Description | `page.tsx:866-871` two spans: "Computer science student." / "Plans on paper, programs that run." | `HeroSection.tsx:142-147` `LANDING.hero.line1` / `line2` ("Third-year ISE student at VVCE, Mysuru." / "I like beginning with the friction people have learned to work around.") | DIFF (text) |
| Description CSS | `globals.css:548-567` 17px/26px, 19px/27.55px ≥700, `#131313` secondary, heroFadeUp 80ms | `landing.css:646-669` same | MATCH |
| Button text | `page.tsx:874` "See my work" | `landingContent.ts:24` "See the work" | DIFF (text) |
| Button target | `page.tsx:873` `href="#work"` (anchor, same page) | `HeroSection.tsx:149-151` `<Link to="/work">` (route change) | DIFF (behaviour) |
| Button CSS | `globals.css:569-590` 44px high, px 26, radius 999, blue, lh 24, heroFadeUp 160ms, hover blue-hover | `landing.css:671-692` same | MATCH |

### 4.2 Hero cards (five tracks)

| Item | AMOGHA | Om | Type |
|---|---|---|---|
| Track markup | `page.tsx:890-902` `hero-card-track` with `--k`, `--card-top-desktop`, `--card-top-mobile`, `--card-z` | `HeroCards.tsx:24-36`, identical custom properties | MATCH |
| Top / delay / z values | `page.tsx:881-887`: desktop 418/478/538, mobile 388/448/508, delay 300/390/480ms, z 3/2/1 | `HeroCards.tsx:18-21`, identical | MATCH |
| Track CSS | `globals.css:592-608` width 150 mobile, `--card-w: min(248px, (100vw-88px)/5)` ≥700, left calc with 14px gap | `landing.css:694-710` same | MATCH |
| Card CSS | `globals.css:610-619` `bg #f5f5f5`, border `#e4e4e4`, radius 12, heroCardRise 800ms | `landing.css:712-721` same geometry, **but** `landing.css:1816-1819` overrides to `bg #111`, border `#1f1f1f` | **ADDED** (dark) |
| Card content | `page.tsx:908-918` `<img>` if image, else `<p class="hero-card-caption"><span class="ph">{label} screenshot</span></p>` | `HeroCards.tsx:42` `<ProjectPlate size="mini">` (dark screen, drawing, index, title) | **ADDED** (ProjectPlate.tsx:13-40, plateArt.tsx) |
| Caption under centre card | `globals.css:621-640`; shown only on track 0 at ≥700 (`page.tsx:915-917`) | Not rendered (CSS at `landing.css:723-742` is unused) | **MISSING** |
| Card order | `heroCards` order (0..4 → k=-2..2) | `HeroCards.tsx:5-11` maps plates 3,1,0,2,4 | DIFF (content order) |

### 4.3 Featured window (hero window)

| Item | AMOGHA | Om | Type |
|---|---|---|---|
| Window box | `globals.css:655-668` `width: min(1100px, 100vw-64px, (100svh-100px)*1.6)`, 16:10, `bg #efefef`, `border #d6d6d6`, radius 12, padding 24 | `landing.css:757-770` same geometry; `landing.css:2019-2026` overrides to `bg #111`, `border #1f1f1f`, padding 0, overflow hidden | **ADDED** (dark, padding removed) |
| Content | `page.tsx:927-929` `<span class="ph">featured project screenshot</span>` | `HeroSection.tsx:158-160` `<HeroIndex/>` | **ADDED** (`HeroIndex.tsx:6-35`, dark list of five projects with numbers, drawings, titles, lines) |
| Index CSS | — | `landing.css:2028-2164` (bar, five rows, container queries) | **ADDED** |

### 4.4 Hero scroll scene (GSAP)

| Item | AMOGHA (`page.tsx:233-324`) | Om (`HeroSection.tsx:20-111`) | Type |
|---|---|---|---|
| Media query | `(min-width:900px) and (min-height:600px) and (prefers-reduced-motion: no-preference)` | Same | MATCH |
| Start / end / scrub | `top 52px` / `bottom bottom` / `scrub: 1.2` | Same | MATCH |
| Text fade | `opacity 1→0`, `y 0→-24`, 0.35s, `ease none` at 0 | Same | MATCH |
| Track horizontal | `x: k*0.12*innerWidth`, `rotation: k*4`, 0.6s `power2.inOut` at 0 | Same | MATCH |
| Track sink | `y: 640`, 0.45s `power2.in`, delay 0.15/0.3/0.45 by distance | Same | MATCH |
| Window rise | `y: innerHeight→0`, 0.6s `power2.out`, at 0.4 | Same | MATCH |
| Start gate | Runs immediately in `useEffect` | **Waits for `ready` (`HeroSection.tsx:13`)**, which is set when `document.fonts.ready` resolves | DIFF (timing) |
| Scroll height | `globals.css:670-672` `calc(100svh - 52px + 220svh)` | `landing.css:772-774` same | MATCH |
| Sticky stage | `globals.css:674-695` | `landing.css:776-801` same | MATCH |
| ScrollTrigger refresh | `page.tsx:456-478` refresh on mount, 380ms, resize, fonts ready | `landing.tsx:26-34` fonts ready only (ScrollTrigger autorefreshes on resize) | DIFF (minor) |

## 5. Tools strip (section 1)

| Item | AMOGHA | Om | Type |
|---|---|---|---|
| Markup | `page.tsx:952-963` `strip-wrap` / `strip-grid` / `strip-cell` | `ToolsStrip.tsx:13-21`, same | MATCH |
| Cells | `page.tsx:828-837` 3 languages + 3 tools; empty values shown as `.ph` placeholders ("language 1" …) | `ToolsStrip.tsx:15-18` six fixed values: TypeScript, React 19, Tailwind CSS v4, Three.js, Vite, Remotion 4.0 (`landingContent.ts:31`) | DIFF (text) |
| Placeholder treatment | `.ph` (underline, `ink-secondary`) on empty cells | No `.ph` used | DIFF (follows content) |
| Grid CSS | `globals.css:728-771`: 2 cols mobile, 6 cols ≥700, row gap 12, padding-block 15, cell min-height 120/200, borders | `landing.css:826-873` same | MATCH |
| Cell font | 16/24 Inter, `ink-primary` | Same | MATCH |

## 6. Selected projects marquee (section 2)

| Item | AMOGHA | Om | Type |
|---|---|---|---|
| Heading row | `page.tsx:985-1009` `[01]` tag, "Selected projects", `intro-caption` with `ph` "one line about the selected work" (line 995), link "All projects →" | `WorkMarquee.tsx:165-196`: tag `[01]`, "Selected projects", **no caption paragraph**; link "All projects" with an SVG arrow, href `/work` | **MISSING** (caption) and DIFF (arrow glyph and href) |
| Link CSS | `page.tsx:1001` `helin-arrow-link` text 14px/1.4 | `landing.css:1650-1659` same | MATCH |
| Arrow | `globals.css:1515-1526` `→` text glyph, `translateX(4px)` on hover | `WorkMarquee.tsx:179-192` inline 10×10 SVG path (`stroke 1`), same hover | DIFF (glyph vs drawn arrow) |
| Section | `page.tsx:969-973` `id="work"`, `scroll-mt-[52px]` | `WorkMarquee.tsx:153-160` `work-section` class, scroll-margin in `landing.css:1646-1648` | MATCH |
| Padding | `globals.css:473-475` `showcase-pad` 15px | `landing.css:571-573` same | MATCH |
| Card | `globals.css:801-810` 240×512 (300×640 ≥700), `bg #f5f5f5`, border `#e4e4e4`, radius 0, padding 16 | `landing.css:903-912` same size/border, but `padding:0` via `marquee-card-has-img` and `landing.css:1821-1824` `bg #111` `border #1f1f1f` | **ADDED** (dark) |
| Card content | `page.tsx:1029-1031` `<span class="ph">{label} long screenshot</span>` | `WorkMarquee.tsx:206` `<ProjectPlate size="bare">` (dark, drawing) | **ADDED** |
| Caption | `page.tsx:1034` `<p class="marquee-caption">{label}</p>`, 14/21 `ink-secondary` | `WorkMarquee.tsx:208-211` two spans: `marquee-title` (ink) and `marquee-line` (one-line description) | **ADDED** (description line) |
| Card order | `page.tsx:1014-1015` `[2,1,3,0,4]` | `WorkMarquee.tsx:202` plates 0..4 | DIFF (order) |
| Track CSS | `globals.css:778-788` flex, gap 12, `max-content`, sets | `landing.css:880-890` same | MATCH |
| Speed and loop | `page.tsx:534-547` 140 px/s (90 under 700), linear, WAAPI | `WorkMarquee.tsx:60-73` same | MATCH |
| Pause offscreen / velocity boost | `page.tsx:513-606` `velTrigger`, `rafId`, 0.08 lerp, max 3× | `WorkMarquee.tsx:37-103` same | MATCH |
| Observer margin | `page.tsx:605` `200px 0px` | `WorkMarquee.tsx:133` same | MATCH |
| Start gate | Immediate | `WorkMarquee.tsx:13` waits for `ready` | DIFF (timing) |

### 6.1 Leaked global rules from `main.css` (affects this section only)

Om's `main.css` is in `@layer variation`. Its selectors are scoped to `html[data-variation="main"]`, which `index.html:2` always sets. `landing.css` is in `@layer components`, which wins over `variation`, but it does not set every property, so these still apply:

| Leak | Source | Effect on Home |
|---|---|---|
| `.marquee { margin-top: 40px; overflow: hidden; }` | `main.css:690-693` | **Adds a 40px gap above the card row that AMOGHA does not have** (`landing.css:876-878` only sets `overflow: clip`). |
| `.marquee-track { padding: 0 var(--v-pad); animation: plates-drift var(--loop, 111.4s) linear infinite; }` | `main.css:695-701`; `--v-pad` is `clamp(20px, 2.5vw, 48px)` at `styles/tokens.css:26` | **Adds left padding to the track (about 38px at 1536px wide).** calc: the duplicate set's `offsetLeft` now includes that padding, so the loop distance is wrong and the cards likely **jump about 38px at each loop seam**. Also runs a second CSS transform animation (`main.css:709-717`) on the same element. Verify in browser. |
| `.marquee:hover .marquee-track` pauses CSS animation | `main.css:703-707` | Harmless with the WAAPI loop, but it is another leaked rule. |

## 7. Spacers (sections 4 and 11)

| Item | AMOGHA | Om | Type |
|---|---|---|---|
| Spacer light | `page.tsx:1074-1090`, `globals.css:836-838` 241px | `SpacerBand.tsx:5-12`, `landing.css:938-940` 241px | MATCH |
| Spacer pre-CTA | `page.tsx:1375-1391`, `globals.css:840-842` 161px | `SpacerBand.tsx`, `landing.css:942-944` 161px | MATCH |

## 8. Dark "Where I am now" band (section 7)

| Item | AMOGHA | Om | Type |
|---|---|---|---|
| Band | `page.tsx:1093-1097` `dark-band`, seam markers `l2d` | `NowBand.tsx:5-18`, same | MATCH |
| Heading | "Where I am now", `[02]` | `landingContent.ts:47-49`, same | MATCH |
| Card 1 | "Studying", body = `profile.studying` or `ph` "college, degree and year" (`page.tsx:1121-1127`) | "Studying", body "Third-year ISE student at Vidyavardhaka College of Engineering (VVCE), Mysuru" (`landingContent.ts:51`) | DIFF (text) |
| Card 2 | "Looking for", `ph` "role and start date" (`page.tsx:1130-1136`) | **"Right now"**, "Refining boundary-case scenario replay…" (`landingContent.ts:52`) | DIFF (title and content) |
| Card 3 | "Right now", `ph` "what I am working on now" (`page.tsx:1138-1143`) | **"Based in"**, "Mysuru, India" (`landingContent.ts:53`) | DIFF (title and content). "Based in" is an addition. |
| Card CSS | `globals.css:858-883` `bg #1b1b1b`, border `#333`, padding 24, min-height 260, radius 0 | `landing.css:960-985` same | MATCH |
| Grid | `globals.css:845-856` 1 col, 3 cols ≥900, gap 12, padding 15 | `landing.css:947-958` same | MATCH |

## 9. Featured project monitor (section 8)

| Item | AMOGHA | Om | Type |
|---|---|---|---|
| Heading | "Featured project", `[03]` | `landingContent.ts:57-58`, same | MATCH |
| Frame | `globals.css:886-902` `min(1086px,100%)`, aspect `1086/640.9`, border `#e4e4e4`, `bg #fff`, radius 0; height 640.9 at ≥1120 | `landing.css:988-1004` same geometry; `landing.css:1838-1841` overrides `bg #111`, border `#1f1f1f` | **ADDED** (dark) |
| Content | `page.tsx:1176-1182` `featured-scroll-canvas` (2000px tall, `bg #f5f5f5`, padding 24) with `ph` "featured project screenshot" | `FeaturedMonitor.tsx:66-68` `featured-sheet` with `ProjectPlate size="card"` (dark drawing, title, line) | **ADDED** (ProjectPlate) and **MISSING** (scroll canvas) |
| Scrolling | `globals.css:904-924` `featuredMonitorScroll 40s linear infinite`, `translate3d(0,-1359.1px,0)`, runs when `.is-visible` | Keyframe defined (`landing.css:1019-1026`) but **no element uses it** | **MISSING** |
| Reveal | None | `landing.css:1837-1852` `.featured-sheet` opacity 0.001 → 1 and translateY 18px → 0 over 900ms `ease-expo` when `.is-visible` | **ADDED** |
| Visibility toggle | `page.tsx:626-650` IntersectionObserver `150px`, toggles `is-visible` | `FeaturedMonitor.tsx:9-29` same | MATCH |
| Monitor label | none | `FeaturedMonitor.tsx:62-63` `role="img"` + aria | ADDED (accessibility only) |

## 10. Story, "How a project goes" (section 9)

### 10.1 Chapter text and scroll maths

| Item | AMOGHA | Om | Type |
|---|---|---|---|
| Heading | "How a project goes", `[04]` | `landingContent.ts:62-64`, same | MATCH |
| Chapter titles | "On paper", "In code", "Done" (`page.tsx:63, 93, 107`) | "Problem & Operational Constraints", "Architecture & Independent Verifier", "Key Engineering Takeaways" (`landingContent.ts:67-83`) | DIFF (text) |
| Chapter body | Placeholder paragraph, split into `segments` with `mark` flags (`page.tsx:60-140`) | Real text from portfolio, one `mark` phrase each (`landingContent.ts:69, 75, 81`); split by `indexOf` (`StoryScroll.tsx:18-51`) | DIFF (text and mark phrases) |
| Scroll progress maths | `page.tsx:353-411`: 3 windows (0/0.33/0.66/1), word start `(i/total)*0.78`, 0.14 width, opacity `0.32+0.68p` | `StoryScroll.tsx:96-157` same values | MATCH |
| Scrub and range | `page.tsx:418-430` `scrub: 1`, `top 52px` to `bottom bottom` | `StoryScroll.tsx:164-176` same | MATCH |
| Start gate | Immediate | `StoryScroll.tsx:58` waits for `ready` | DIFF (timing) |
| Story height and stage | `globals.css:1070-1084` `calc((100svh-52px)+300svh)`, grid 5fr/7fr, gap 60, padding 50 | `landing.css:1168-1182` same | MATCH |
| Word placeholder style | `page.tsx:1255` each word `className="story-word ph"`; `globals.css:982-984` `.ph` keeps the underline | `StoryScroll.tsx:262` `className="story-word"` (no `ph`) | DIFF (AMOGHA underlines every word; Om does not) |

### 10.2 Rail

| Item | AMOGHA | Om | Type |
|---|---|---|---|
| Rail line | `globals.css:1098-1105` 1px **dotted** `rgba(19,19,19,.32)`, left 4 | `landing.css:1196-1203` solid, then `landing.css:1991-1994` **solid** `rgba(19,19,19,.16)` | DIFF (dotted → solid, lighter) |
| Node | `globals.css:1107-1114` 9px **circle** (`border-radius: 50%`), `1px` ink border, `bg #fff` | `landing.css:1205-1212` 9px, then `landing.css:1986-1989` **`border-radius: 0` (square)** | DIFF (square nodes) |
| Node fill | `globals.css:1116-1127` `opacity` 200ms `ease-expo`, `inset -1px`, circle | `landing.css:1214-1225` same, then square (`:1986-1989`) | DIFF (square) |
| Rail gap | `gap: 28px` (`globals.css:1094`) | `landing.css:1192` same | MATCH |

### 10.3 Chapter visuals (the three panels)

| Panel | AMOGHA | Om | Type |
|---|---|---|---|
| Panel frame | `globals.css:1011-1019` 4:3, border `#e4e4e4`, `bg #fff`; motion frame `1163-1172`; panel slot transparent at `1186-1189` | `landing.css:1109-1117` same, then **dark** `landing.css:1891-1895` (`bg #111`, border `#1f1f1f`, colour `#f0ede8`); motion frame dark `landing.css:2011-2014` | **ADDED** (dark) |
| Panel 1 | **Paper note**: `page.tsx:1288-1303` `story-paper`, `ph` "handwritten note" + 8 horizontal rules (`globals.css:1021-1037`, gap 36px) | `StoryScroll.tsx:293-300` **`story-flow`**: four numbered steps ("solver heuristics", "proposed schedule", "physical check", "orbital and hardware constraints"), serif italic | **MISSING** (paper note) and **ADDED** (flow, `landing.css:1897-1936`) |
| Panel 2 | **Code bars**: `page.tsx:1305-1318` nine bars at widths `CODE_BAR_WIDTHS` (`page.tsx:142-152`), wipe `clip-path` reveal 380ms with 60ms stagger (`globals.css:1200-1208`) | `StoryScroll.tsx:301-310` **`story-tags`**: heading "provenance" + five tags (VERIFIED_SOURCE, …) in monospace (`landing.css:1938-1980`) | **MISSING** (code bars) and **ADDED** (tags) |
| Panel 3 | **Done card**: `page.tsx:1320-1326` `story-done-card` with `ph` "finished project screenshot" (`globals.css:1054-1068`, `bg #f5f5f5`) | `StoryScroll.tsx:311-315` `ProjectPlate size="mini"` (dark) | **ADDED** (ProjectPlate), **MISSING** (grey card) |
| Flow step reveal | None | `landing.css:1997-2008` per-step opacity and translate, 420ms, stagger 90ms | ADDED |

## 11. About cards (section 10)

| Item | AMOGHA | Om | Type |
|---|---|---|---|
| Section | `page.tsx:1339-1343` `light-band`, `aria-label="About Amogha"` | `AboutCards.tsx:6-10`, label from `landingContent.ts:87` | DIFF (text) |
| Grid | `globals.css:1211-1222` 1 col, 3 cols ≥900, gap 12, padding 15 | `landing.css:1309-1320` same | MATCH |
| Card | `globals.css:1224-1235` flex column, padding 24, `bg #fff`, border `#ececec`, radius 0, hover `translateY(-4px)` 150ms | `landing.css:1322-1339` same | MATCH |
| Media box | `page.tsx:1361-1363` `about-card-media`: 16:10, `bg #f5f5f5`, `ph` "{mediaLabel}" (globals.css:1243-1251) | **Not rendered** (`AboutCards.tsx:15-43` has no media); CSS `landing.css:1341-1349` unused | **MISSING** |
| Title | `page.tsx:1364`, 16/24 weight 500 | `AboutCards.tsx:22`, same CSS (`landing.css:1351-1358`) | MATCH (text differs) |
| Titles and body | "College" / "Books" / "Planner" with `ph` body labels | "Education", "Instruments Expand Capability", "Early Lessons (EVA) & Community Systems" (`landingContent.ts:91-93`) | DIFF (text). **"Instruments" is the kind of content the brief forbids.** |
| Link | `page.tsx:1368` "Read more →" as text glyph, href `/about-me` | `AboutCards.tsx:24-40` "Read more" + SVG arrow, href `/about` (`landingContent.ts:89`) | DIFF (arrow glyph, href) |
| Link CSS | `globals.css:1271-1278` 14/21 | `landing.css:1369-1376` same, plus `display:inline-flex` (`:1687-1691`) | MATCH (layout tweak ADDED) |

## 12. CTA band (section 12)

| Item | AMOGHA | Om | Type |
|---|---|---|---|
| Band | `page.tsx:1394-1398` dark, seam `l2d`, `cta-band` min-height 724 | `CtaBand.tsx:5-20`, `landing.css:1379-1393` same | MATCH |
| Heading | "Say hello" (`page.tsx:1411`) | "Say hello" (`landingContent.ts:97`) | MATCH |
| Line | `page.tsx:1413-1415` `<span class="ph">one short line to say hello</span>` | `CtaBand.tsx:24` "Good instruments outlast hype." (`landingContent.ts:98`) | DIFF (text). **"instruments" again, brief forbids it.** |
| Button | `page.tsx:1416-1418` `<Link href="/about-me#contact">` "Contact me" | `CtaBand.tsx:25-27` `<a href="mailto:ommd3076@gmail.com">` "Email" | DIFF (text, target) |
| Button CSS | `globals.css:1316-1336` 44px, px 26, radius 999, blue, hover | `landing.css:1414-1434` same | MATCH |

## 13. Footer (section 13) and giant name

| Item | AMOGHA | Om | Type |
|---|---|---|---|
| Frame and padding | `page.tsx:1423-1427`, `globals.css:1339-1347` end-inner padding 80/20 then 120/32 ≥700 | `HomeFooter.tsx:221-232`, `landing.css:1437-1445` same | MATCH |
| Top row | `page.tsx:1436-1470`, `globals.css:1349-1360` margin-bottom 80, 14/20, `ink-dark-secondary` | `HomeFooter.tsx:233-261`, `landing.css:1447-1458` same | MATCH |
| Copyright | `profile.copyright` | `landingContent.ts:105` "© 2026 Om M Doddamani, Mysuru, India" | DIFF (text) |
| Links | `page.tsx:1439-1469` from `profile.footerLinks`; empty → `ph` "link 1..3" | `HomeFooter.tsx:236-259` GitHub, LinkedIn, Email (`landingContent.ts:106-110`); GitHub and LinkedIn open in a new tab | DIFF (text). Placeholder style not used. |
| Link CSS | `globals.css:1369-1385` 14/20, underline on hover offset 4 | `landing.css:1467-1483` same | MATCH |
| Giant name text | `profile.name` "Amogha Shivaram" | `LANDING.footer.name` "Om M Doddamani" (`landingContent.ts:104`) | DIFF (text) |
| Giant name CSS | `globals.css:1392-1411` `clamp(42px,12.4vw,188px)`, lh 1.3, `-0.02em`, `padding-block 0.1em 0.3em`, `cursor: default`, `user-select: none` | `landing.css:1490-1507` same, but **no `cursor` or `user-select`** | DIFF (minor) |
| Entrance tween | `page.tsx:204-231` `yPercent 40→0`, 0.85s, expo-out, `top 92%`, once | `HomeFooter.tsx:23-50` same | MATCH |
| Glow, pointer | **Mask spotlight**: `page.tsx:682-822`. Lerp 0.085, radius lerp 0.09 in, 0.055 out, `maxR = clamp(95, w*0.145, 200)`, radial mask set by JS (`page.tsx:740-743`), opacity `r/(maxR*0.25)`. Text is the **gradient** (`globals.css:1435-1454`: `linear-gradient(115deg, #0062ff, #3d8bff, #0050d8, #0062ff)`, `background-size 200%`, `endGlowDrift 7s`). | **Transform spotlight**: `HomeFooter.tsx:82-219`. Lerp 0.12, and a **rotation `r = t*0.18` and scale wobble that runs continuously** (`:134-136`). The glow text is a flat solid `#0062ff` (`landing.css:1553`), and the mask is a static three-ellipse radial (`landing.css:1530-1537`). | **DIFF** (different effect; Om's rotates and scales constantly, AMOGHA's is a fixed-mask spotlight with an animated gradient) |
| Glow, drift (touch) | `page.tsx:710-718` sinusoidal `x`/`y`, radius `maxR*0.9` | `HomeFooter.tsx:112-119` sinusoidal `cx`/`cy`, `v=0.7` | DIFF (different maths) |
| Glow, reduced motion | `globals.css:1413-1420` and `1466-1469`, colour `rgba(0,98,255,.18)` | `landing.css:1509-1516`, `1556-1559` | MATCH |
| Glow text | Gradient, animated | Solid `#0062ff` | DIFF (see above) |

## 14. Global background, fonts, tokens, motion

| Item | AMOGHA | Om | Type |
|---|---|---|---|
| Page background | `globals.css:26-29` (dead, see §0). html and body `var(--bg-canvas)` = `#fff` (`globals.css:5-19`). | `index.html:2` inline `background-color:#ffffff; color-scheme:light`, which beats `styles/tokens.css:16-18` `color-scheme: dark` and `main.css:10-12`. `.home-landing` bg `#fff` (`landing.css:97`). | MATCH on screen. Note: `main.css` html rule (`background: var(--v-bg)` = #000) is overridden only by the inline style. |
| Colour tokens | `styles/tokens.css:5-95` | `landing.css:6-92` same values (checked each: ink, ink-secondary, border, card, window, blue, nav-height, containers, easing) | MATCH |
| Heading font | Instrument Serif 400 and italic, `--font-serif-loaded` (`layout.tsx:51-66`) | `landing.tsx:2` imports italic, `main/index.ts:1-2` imports both. `landing.css:66` `'Instrument Serif', Georgia, serif` | MATCH |
| UI font | Inter variable, `layout.tsx:15-25` | `landing.tsx:1` `@fontsource-variable/inter`, `landing.css:65` `'Inter Variable'` | MATCH (family name differs) |
| Body font | Inter | Inter | MATCH |
| Font loading | `layout.tsx` `display: swap` | Loaded through npm packages; `landing.tsx:26-34` waits for `fonts.ready` and sets `data-fonts-ready` | DIFF (timing) |
| Reduced motion | `globals.css:243-252` global `*` `0.01ms`; `1620-1680` per-component | `landing.css:216-226` and `1598-1637` scoped to `.home-landing` | MATCH |
| Selection colour | `globals.css:31-34` | `landing.css:106-109` | MATCH |
| Focus ring | `globals.css:51-54` 2px, offset 3px | `landing.css:126-129` | MATCH |
| Skip link style | `globals.css:57-72` | `landing.css:131-146` | MATCH |
| Dark band focus ring | `globals.css:278-281` | `landing.css:376-379` | MATCH |

## 15. Smooth scroll (Lenis and GSAP)

| Item | AMOGHA (`LenisGsapSync.tsx:33-43`) | Om (`smooth.ts:36-52`) | Type |
|---|---|---|---|
| Duration | 1.05 | 1.05 | MATCH |
| Easing | `Math.min(1, 1.001 - 2^(-10t))` | Same | MATCH |
| smoothWheel, touchMultiplier, anchors, stopInertiaOnNavigate | true, 1.4, true, true | Same | MATCH |
| ScrollTrigger bridge | `lenis.on('scroll', ScrollTrigger.update)` (line 43) | `smooth.ts:46` same | MATCH |
| Ticker | `gsap.ticker.add` + `lagSmoothing(0)` (lines 48-49) | `smooth.ts:51-52` same | MATCH |
| Reduced motion | `media` listener destroys Lenis | `smooth.ts:55-70` same | MATCH |
| Scope | Global, all routes (`layout.tsx:115`) | Home only (`SmoothScrollHome.tsx`, mounted in `landing.tsx:38`) | DIFF (scope) |

## 16. Items present in Om only (ADDED) and not on the AMOGHA landing

| Item | Om location | Notes |
|---|---|---|
| `ProjectPlate` dark screen | `home\ProjectPlate.tsx:13-40` | Used in hero cards (`HeroCards.tsx:42`), marquee (`WorkMarquee.tsx:206,227`), featured (`FeaturedMonitor.tsx:67`) and story panel 3 (`StoryScroll.tsx:313`). |
| `HeroIndex` dark project index | `home\HeroIndex.tsx:6-35` | Replaces the grey featured window content. Includes the string "om-m-doddamani / work" (`HeroIndex.tsx:15`). |
| `plateArt.tsx` line drawings | `home\plateArt.tsx:28-349`, `MARQUEE_ART` at `:349` | Ten SVG drawings. The owner's brief forbids line drawings on Home. |
| Story flow panel | `home\StoryScroll.tsx:293-300`, `landing.css:1897-1936` | |
| Story tags panel | `home\StoryScroll.tsx:301-310`, `landing.css:1938-1980` | |
| "Based in" card | `landingContent.ts:53` | |
| Marquee description lines | `WorkMarquee.tsx:210`, `landing.css:1661-1664` | |
| Featured reveal | `landing.css:1837-1852` | |
| Hero index CSS (container queries) | `landing.css:2017-2164` | |
| Dark overrides for hero card, marquee card, featured monitor, story panel and frame, featured window | `landing.css:1816-1824`, `1838-1841`, `1891-1895`, `2011-2014`, `2019-2026` | |
| Extra `@layer components` blocks appended at the end | `landing.css:1694-1835`, `1837-1887`, `1889-1995`, `1997-2008`, `2010-2015`, `2017-2164` | |
| Unused CSS for ~20 classes (`.hero-card-caption`, `.about-card-media`, `.featured-scroll-canvas`, `.story-paper`, `.story-code`, `.story-done-card`, `.hero-card-track` caption rules) | `landing.css:723-742`, `1341-1349`, `1006-1017`, `1119-1135`, `1137-1150`, `1157-1166` | Not rendered by any Om component. |
| `ScrollCue` and `MenuRow` | `variations\main\Shell.tsx:8-47` | Dead code; not mounted on Home. |
| `content.ts` (`HOME_LABELS`) | `variations\main\home\content.ts:42` | Used only by the dead `Shell.tsx`. |

## 17. Items on AMOGHA's landing that Om lacks (MISSING)

| Item | AMOGHA location | Notes |
|---|---|---|
| Dark menu overlay (Menu button, four links, clip-path, rise, focus trap) | `FloatingNavPill.tsx:65-74, 86-90`, `DarkMenu.tsx:1-180`, `globals.css:1528-1618` | §3 |
| Route fade-in `.route-sheet` | `template.tsx:1-3`, `globals.css:122-135` | §0 |
| Grey placeholder boxes (`.ph` captions) | `page.tsx:915-917, 927-929, 1029-1031, 1178-1180, 1362, 1414, 1322-1324` | Om has no placeholders, so the whole placeholder treatment is absent. |
| Hero card caption under centre card | `page.tsx:915-917`, `globals.css:621-640` | |
| Work intro caption | `page.tsx:994-996`, `globals.css:464-471` | |
| Story paper note panel | `page.tsx:1288-1303`, `globals.css:1021-1037` | |
| Story code-bar panel with wipe | `page.tsx:1305-1318`, `globals.css:1039-1052`, `1200-1208` | |
| Featured scrolling canvas (40s) | `page.tsx:1176-1182`, `globals.css:904-924` | |
| About card media box | `page.tsx:1361-1363`, `globals.css:1243-1251` | |
| Story word `ph` underline | `page.tsx:1255`, `globals.css:982-984` | |
| Global scrollbar styling | `globals.css:225-241` | |
| Contact modal, route-level footer on other pages | `layout.tsx:118`, `QuietFooter.tsx` | Not on `/`, but `QuietFooter` returns null on `/` anyway. |

## 18. Matches (checked, no difference)

- Intro counter timings, easing, sizes and reduced-motion handling (§1).
- Hero scroll tweens: every value (§4.4).
- Hero card geometry and stagger (§4.2).
- Hero text sizes, leading, button geometry (§4.1).
- Marquee speed, observer margin, velocity boost (§6).
- Spacers 241px and 161px (§7).
- Now band grid and card CSS (§8).
- Story scroll maths and rail gap (§10.1-10.2).
- About grid and card CSS (§11).
- CTA band height and button CSS (§12).
- Footer top row, link CSS, giant-name entrance tween (§13).
- Lenis options and ScrollTrigger bridge (§15).
- Colour, container, easing and nav tokens (§14).

## 19. Top 20 differences by visual impact

1. **No dark menu overlay.** Om's Menu navigates to a separate page. AMOGHA opens a full-screen dark overlay with four large serif links (§3).
2. **Dark project plates replace the grey boxes** in the hero cards, the marquee, the featured monitor and story panel 3, with line drawings inside (§4.2, §6, §9, §10.3; `ProjectPlate.tsx`, `plateArt.tsx`).
3. **Hero window is a dark project index** with five rows, not the grey `#efefef` window with a placeholder (§4.3; `HeroIndex.tsx`).
4. **Marquee gets a 40px gap above the cards** from a leaked `main.css` rule (§6.1; `main.css:690-693`).
5. **Marquee track gets about 38px of leaked left padding and a second CSS animation**, likely causing a jump at each loop seam. Calc only; verify in browser (§6.1; `main.css:695-701`, `styles/tokens.css:26`).
6. **Featured monitor has no scrolling grey canvas**; the 40s scroll keyframe is defined but unused, and Om shows a dark card that fades in instead (§9).
7. **Story panels 1 and 2 are replaced**: AMOGHA's paper note and code bars are missing; Om has a numbered flow list and a provenance tag list instead (§10.3).
8. **Story panels and frame are dark** (`#111`) where AMOGHA's are white or transparent (§10.3; `landing.css:1891-1895`, `2011-2014`).
9. **Footer giant-name glow is a different effect.** AMOGHA: fixed radial mask with an animated blue gradient. Om: a flat `#0062ff` layer that rotates and scales continuously (§13; `HomeFooter.tsx:117-140`, `landing.css:1530-1554`).
10. **About cards have no 16:10 grey media box** (§11; `AboutCards.tsx:15-43`).
11. **Story rail is square with a solid light line**, where AMOGHA has circular nodes and a dotted rail (§10.2; `landing.css:1986-1994`).
12. **Hero button text and target differ**: "See my work" anchors to `#work`; Om's "See the work" navigates to `/work` (§4.1).
13. **Header CTA differs**: AMOGHA's "Contact me" pill goes to the contact section; Om's "Email" pill is a `mailto:` link. Nav labels also differ ("Projects" vs "Work") (§2).
14. **Work and about links differ**: "All projects" goes to `/projects` and the arrow is a text glyph in AMOGHA; Om's arrow is an SVG and its link goes to `/work`. The about links also differ (`/about-me` vs `/about`) (§6, §11).
15. **Work section has no caption line** under "Selected projects" (§6; `page.tsx:994-996` vs `WorkMarquee.tsx:165-196`).
16. **Now band cards differ**: AMOGHA's cards are "Studying", "Looking for", "Right now" with placeholders; Om's are "Studying", "Right now", "Based in" (§8; `landingContent.ts:51-53`).
17. **Forbidden "instrument" copy on Home**: "Instruments Expand Capability" (about card) and "Good instruments outlast hype." (CTA line) (§11, §12; `landingContent.ts:92, 98`).
18. **Hero card caption and the story word underline are missing** (§4.2, §10.1).
19. **Route fade-in is missing** (`.route-sheet`, §0; `template.tsx:2`).
20. **Global scrollbar styling and the header Menu/CTA text are missing or changed** (§0, §2; `globals.css:225-241`).

## 20. Suggested next step (not done)

Per the brief, this is a read-only comparison. To make Home an exact ditto, the plates, hero index, extra story panels, marquee caption and dark overrides would all need to come out of `landing.tsx`, `landing.css` and the Home components, and `main.css` leaks would need a scoped fix. The owner should first decide whether "instrument" copy and the Menu overlay are wanted. Then browser-check items 4-5 at 1536×864 and 390 wide.
