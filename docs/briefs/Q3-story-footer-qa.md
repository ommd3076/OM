# Brief Q3: "How a project goes", Say hello, footer, then QA

Plan: `C:\ommd3076\Proejcts\OM\docs\new-build\PLAN-3.md` (bands 6 and 8, tickets Q3). Rules: `C:\ommd3076\Proejcts\OM\CLAUDE.md`.
Reference, read only: `C:\ommd3076\Proejcts\AMOGHA\src\app\page.tsx` (story, cta, footer), `src\app\globals.css` lines 927-1208 (story), 1281-1470 (cta and footer), `src\styles\tokens.css`.
Depends on Q1. Q2 can run before or after this brief.
Report file: `C:\ommd3076\Proejcts\OM\docs\briefs\Q3-report.md`.

## Part A: "How a project goes" (story)
Files: `C:\ommd3076\Proejcts\OM\portfolio-site\src\components\home\StoryPinned.tsx` (rewrite in place, same export name), plus `styles\amogha.css` (`story-*` rules). Keep the file name so `HomePage.tsx` is unchanged.

Heading: `[04]` tag and h2 "How a project goes" (intro-block of AMOGHA: tag 12px/26px, h2 serif italic 26px/39px).

Chapters: the text comes from `PORTFOLIO_DATA.benefits.items` in `src\data\portfolio.ts`. AMOGHA's own story text is placeholder and must NOT appear. This mapping is a proposal for the owner to confirm:
- Chapter `01`: title `items[0].title` ("Independent Verifiers"), text `items[0].description`, panel "paper".
- Chapter `02`: title `items[3].title` ("Explainable Logic"), text `items[3].description`, panel "code".
- Chapter `03`: title `items[9].title` ("Clean Stack Discipline"), text `items[9].description`, panel "done".
Copy the description text exactly, including punctuation. Do not edit it.

Scroll scene (AMOGHA `.story.story-motion`):
- Section height `calc((100svh - var(--nav-height)) + 300svh)`, only at `min-width:900px` and `min-height:600px` with motion allowed.
- Stage: `position:sticky; top:var(--nav-height); height:calc(100svh - var(--nav-height)); overflow:clip; display:grid; grid-template-columns:minmax(0,5fr) minmax(0,7fr); column-gap:60px; align-items:center; padding-inline:50px;`
- Progress `p` (0 to 1) maps the story section from `top 52px` to `bottom bottom` onto the scroll. Smooth it like HeroFan (exp decay, tau 1s, AMOGHA scrub 1).
- Active chapter: `p < 0.33` is 0, `< 0.66` is 1, else 2. Chapter local progress: for chapters before active, 1; for the active one, `(p - start)/(end - start)` where starts are 0, 0.33, 0.66 and ends are 0.33, 0.66, 1.
- Words: each word `i` of `n` in a chapter starts at `wStart = (i/n) * 0.78` and runs `0.14` wide. Word opacity is `0.32 + 0.68 * progress`, set as CSS variable `--w-op` (AMOGHA `.story-word`).
- Rail: 9px dots (`border:1px solid #131313; border-radius:50%`) with a dotted line. Active dot fills `#131313` over 200ms. Keep the rail, since it is AMOGHA's.
- Chapter text: `padding:0 0 0 28px; opacity 0 -> 1` and `translateY(16px) -> 0`. Active transition 400ms `cubic-bezier(0.16,1,0.3,1)`; inactive fades out 200ms.
- Chapter number: 12px/26px `var(--ink-secondary)`, tabular nums. Title margin-top 8px. Paragraph 16px/24px, margin-top 16px, `var(--ink-primary)`.
- No highlight marks. AMOGHA highlights phrases with `.story-mark`. The chosen sentences have no verbatim phrase to highlight. Drop the highlight and log it.

Panels (right column, `.story-visual`): aspect 4/3, `border:1px solid #e4e4e4; background:#ffffff; overflow:clip`. The active panel reveals with `clip-path: inset(0 0 0 100%) -> inset(0)` and opacity over 500ms `cubic-bezier(0.16,1,0.3,1)`. Inactive slots use the 0ms/200ms hide from AMOGHA.
- "paper": 8 hairlines, `height:1px; width:100%; background:rgba(19,19,19,0.12)`, 24px top margin, `gap:36px`, padding `24px 32px`. No placeholder label.
- "code": 9 bars, `height:10px; background:#e4e4e4`, `gap:12px`, padding 32px, centred vertically. Widths in order: 52%, 78%, 44%, 68%, 34%, 80%, 58%, 40%, 64%. Each bar reveals with `clip-path: inset(0 100% 0 0) -> inset(0)`, 380ms, delay `index * 60ms`.
- "done": a card `background:#f5f5f5; border:1px solid #e4e4e4; padding 24px`, filled with `public\projects\featured.png` if it loads (object-fit cover). If it does not load, the card stays empty. No placeholder label.

Reduced motion or narrow screens: no scene. Show the three chapters one after another in normal flow (padding 60px top, 24px bottom), each with its panel below it as a 4:3 block, all words at full opacity.

## Part B: Say hello (AMOGHA `.cta-band`)
File: `components\home\SayHello.tsx`. Section `dark` (background `#131313`), frame with the seam markers.
- Wrapper `min-height:724px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:48px 20px` (`60px 50px` at 700px and up).
- Heading "Say hello": serif italic 400, 26px/39px, `#ffffff`.
- Line: `PORTFOLIO_DATA.identity.toastTitle` ("Building something demanding? Write directly."). 16px/24px, `rgba(255,255,255,0.56)`, margin-top 12px. This replaces AMOGHA's placeholder line. Log it.
- Button "Contact me": `class cta-btn`, `<a href={`mailto:${identity.email}`}>`. Margin-top 32px. `height:44px; padding-inline:26px; border-radius:999px; background:#0062ff; color:#ffffff; font:400 16px/24px var(--font-ui); text-decoration:none; box-shadow:none;` hover `#0055dd`.

## Part C: footer (AMOGHA `footer.dark-band`, `.end-inner`, `.end-giant-name`)
File: `components\shell\SiteFooter.tsx` and its CSS. Keep the existing JS glow spotlight. Fix the CSS to these values.
- Background `#131313`. `.frame-footer` top border `rgba(255,255,255,0.14)`. Vertical hairlines at 700px and up `rgba(255,255,255,0.07)`.
- `.end-inner` padding `80px 20px 0`; at 700px and up `120px 32px 0`.
- Top row: flex, wrap, align baseline, space-between, gap 24px, margin-bottom 80px, 14px/20px, `rgba(255,255,255,0.56)`. Left: `identity.copyrightLine`. Right: links `GitHub`, `LinkedIn`, `Email` from `identity.footerProfileLinks` (filter as SiteFooter already does), gap 24px, hover underline with `text-underline-offset: 4px`.
- Giant name: `display:block; width:100%; text-align:center; font: italic 400 clamp(42px, 12.4vw, 188px)/1.3 var(--font-serif); letter-spacing:-0.02em; color:#ffffff; white-space:nowrap; padding:0.1em 0.08em 0.3em; user-select:none`. Text `identity.fullName` ("Om M Doddamani").
- Glow colour: `linear-gradient(115deg, #0062ff 0%, #3d8bff 34%, #0050d8 68%, #0062ff 100%)`. Reduced-motion fallback `rgba(0,98,255,0.18)`.
- Home footer has no helix (Q1). Other routes keep the helix; see the Q1 conflict note.

## Part D: QA (after A to C)
Run in this order, and report each result with numbers.
1. Stop the dev server. Run `npm run typecheck` and `npm run build` in `C:\ommd3076\Proejcts\OM\portfolio-site`.
2. Grep `portfolio-site\src`: `GlowButton` returns nothing. On Home, `OrbitalType`, `CapsuleStack`, `FooterHelix` and `FeaturedReel` are not used by the Home components. No `.ph` placeholder text appears on Home.
3. Frame time: in the browser console on `/`, sample rAF deltas for 5 seconds while scrolling from the top through the hero, the window, the tools strip, the reel and the story. Report the average and the worst frame. Target: 16.7ms average, no frame over 33ms. A longer frame is a fault to report, not to hide.
4. Overflow: at 390px wide, `document.documentElement.scrollWidth <= window.innerWidth` on `/`. Report the value.
5. Reduced motion (DevTools rendering "prefers-reduced-motion: reduce"): window static, story fully readable with all words at full opacity, reel static with the first project centred, no rAF running.
6. Animated properties in every new rule are `transform`, `opacity`, `clip-path` or canvas. Grep for `top:`, `left:`, `height:` in transition or keyframe blocks. None should appear.
7. Do not save screenshots and do not run git. The main session takes the screenshots at 1536x864, 1536x690 and 390 wide, and compares them with AMOGHA.

## Must NOT change
- /about's look and components. /work's look. Data text in `src\data\portfolio.ts`. Packages. Git. `.env*`, `portfolio-site\data\`, `.codex\`.
- AMOGHA's copy is only used where the plan says so ("How a project goes", "Say hello", "Contact me"). Everything else comes from `portfolio.ts`.

## Report
Write `C:\ommd3076\Proejcts\OM\docs\briefs\Q3-report.md` (under 50 lines): files changed, the chapter mapping you used, the check numbers from D.1 to D.6, and every deviation with its reason.

## Decisions from the main session (these override the text above)
- No empty panels. Until `public/projects/featured.png` exists, the "done" panel shows the Constellation Lab title (italic serif) and its one-line description from portfolio.ts on #F4F4F5.
- Story chapters: use benefits items [0], [3], [9] word for word, as proposed.

## Carry from the Q2 live check
- Reel details panel: the old and new texts overlap mid-cross-fade, so both are readable on top of each other. Make it sequential. The old text fades out over 180 ms (opacity, plus translateY 0 to -6px), then the new text fades in over 220 ms (translateY 6px to 0). Start the swap when the reel move starts. Only one text may be visible at any moment.
