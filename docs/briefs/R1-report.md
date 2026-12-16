# R1 Report — About Story Copy, No-Logo, Squares, Voice Removal

## Files Changed

- `C:\ommd3076\Proejcts\OM\portfolio-site\src\about-story\components\HudAndPreloader.tsx`
- `C:\ommd3076\Proejcts\OM\portfolio-site\src\about-story\components\HeroAndStats.tsx`
- `C:\ommd3076\Proejcts\OM\portfolio-site\src\about-story\components\ImportanceAndClock.tsx`
- `C:\ommd3076\Proejcts\OM\portfolio-site\src\about-story\components\EncounterAndCans.tsx`
- `C:\ommd3076\Proejcts\OM\portfolio-site\src\about-story\components\BalanceAndCycle.tsx`
- `C:\ommd3076\Proejcts\OM\portfolio-site\src\about-story\components\SolutionAndFooter.tsx`
- `C:\ommd3076\Proejcts\OM\portfolio-site\src\about-story\utils\sleepExperienceLogic.ts`
- `C:\ommd3076\Proejcts\OM\portfolio-site\motion\AudioAndInsightsController.ts` (`C:\ommd3076\Proejcts\OM\portfolio-site\src\about-story\motion\AudioAndInsightsController.ts`)
- `C:\ommd3076\Proejcts\OM\portfolio-site\src\about-story\motion\SectionAnimations.ts`
- `C:\ommd3076\Proejcts\OM\portfolio-site\src\about-story\webgl\Particles.ts`
- `C:\ommd3076\Proejcts\OM\portfolio-site\src\about-story\webgl\scenes\HeroIntroScene.ts`
- `C:\ommd3076\Proejcts\OM\portfolio-site\src\about-story\styles\sleepwell.css`

## Checklist (Rows 1–48 and Sections B–J)

- **Rows 1–4 (HP)**: Done. Updated note title (`From one builder to another`), role (`WRITTEN BY:`), credit (`OM M DODDAMANI`), letter body inside the first `<p className="parag note__parag">` (keeping `<br/>` and `<span>` wrappers), signature `— Om M Doddamani` (ZWJ removed), and `.note__list__a` href to `https://www.linkedin.com/in/om-m-doddamani/`.
- **Rows 5–13 (HS, UT, SectionAnimations)**: Done. Hero lines `OM` / `M` / `DODDAMANI`, subtitle `FOUNDER AT CERENETICS, ISE AT VVCE MYSURU`, `INSTRUMENTS EXPAND CAPABILITY`, `Verifying` / `the system.`, `Tests passing:`, rolling stats `00/00`, `37/74`, `74/74` (removed the `el.textContent = '08h00'` overwrite in `SectionAnimations.ts` so `SplitText` splits and rolls `/` per character with unchanged timing), `HYPE - THE SHORTCUT TRAP`, optimizer check copy, and tunnel headlines `Skip the hype` / `Check the work` / `Ship it` in HS and `getTunnelHeadlineForProgress` (`sleepExperienceLogic.ts`).
- **Rows 14–18 (IC)**: Done. `The importance` / `of the right Cycle.`, `BUILD, TEST, SHIP` / `SMALL LOOPS, HONEST RESULTS`, `Mysuru, on the Clock.`, all 24 ring words (`BUILD` ×8, `TEST` ×7, `SHIP` ×2, `READ` ×3, `WRITE` ×2, `REST` ×3) preserving exact counts, `INDIA STANDARD TIME` / `UTC +05:30`.
- **Rows 19–22 (EC)**: Done. `Two tracks,` / `one discipline`, `ENGINEERING` / `AND RESEARCH`, `EIGHT SYSTEMS ON ONE SHELF` (emoji/warning removed), `Pick one up,` / `turn it around`, `.typog` `The Night Sky` / `Was The First` / `Instrument`, and `.scene-phone` 3 descriptions.
- **Rows 23–34 (BC)**: Done. `A friend called` / `the blue Screen.`, 2×2 grid (`PRIMARY VENTURE:`, `CORE STACK:`, `ARCHITECTURE:`, `VERIFICATION:`), `Keep the screen honest!` block, `The Build` / `Cycle`, `The Layers` / `of every system.`, and 4 layers `01 PROBLEM AND CONSTRAINTS:` through `04 VERIFIER AND SECURITY:`.
- **Rows 35–48 (SF)**: Done. `HOW I WORK :` / `Six habits` / `behind each system.`, `Good instruments outlast hype.` / `These six keep mine honest.`, 6 habits `01 - FIRST HABIT:` through `06 - SIXTH HABIT:` (emojis removed), `NOW IT'S TIME TO BUILD`, `SEE THE WORK` -> `/work` (same tab), `BUILT IN MYSURU, INDIA`, `© ALL RIGHTS RESERVED <span className="year">2026</span>`, `BUILT BY:` / `OM M DODDAMANI`.
- **Section B (Insights & Tab Blur)**: Done. Replaced all 6 `data-insight` values (matched to each element's original `data-insight`; note DOM order in `App.tsx` renders `ImportanceAndClock` before `BalanceAndCycle`), updated `.insights__insight__text` to `“Look up first.<br/>Then build the instrument.”`, `.insights__text` to `Find the six insights`, and `awayTitle` in `AudioAndInsightsController.ts` to `'Still calibrating…'`.
- **Section C (Footer Links)**: Done. LinkedIn (`https://www.linkedin.com/in/om-m-doddamani/`), GitHub (`https://github.com/ommd3076`), Email (`mailto:ommd3076@gmail.com`, `target="_blank"` dropped).
- **Section D (Credits Removed)**: Done. Removed `EXPERIENCE CRAFTED WITH ANIMATIONS FROM:`, `footer__vwlab__svg`, and `footer__vwlab__link` while keeping `.footer__link__hold`. Updated `.footer__credits__link` href to `https://www.linkedin.com/in/om-m-doddamani/`.
- **Section E (Logo Removal & Wordmark)**: Done. Removed `.main-logo` anchor from `HudAndPreloader.tsx`; replaced preloader `<svg>` with `<span className="preloader__wordmark hero__title__h1">OM M DODDAMANI</span>` animated via `clipPath` (`inset(0 100% 0 0)` → `inset(0 0% 0 0)` over `2.2s`).
- **Section F (Loading Counter 000–100)**: Done. Replaced the 4 `.preloader__dots` divs with `<span className="preloader__count">000</span>`, styled `.preloader__count` in `sleepwell.css`, and added a `requestAnimationFrame` 000→100 counter (`1800ms`) in `HeroIntroScene.ts` cancelled on preloader complete / `destroy()`.
- **Section G (THE NOTE Button Icon)**: Done. Replaced the 4 dot rects with two 1px × 10px plus rects centred at `(26, 26)` keeping class `trg-note__dot`.
- **Section H (Square Stars/Particles)**: Done. Updated `createDotCanvas` in `Particles.ts` to draw a solid `#fef1d0` `38×38` square centred at `(46, 46)` on the `92×92` transparent canvas (renders ~2–3px squares at 1536×864). `useTextures` draws no fallback circles.
- **Section I & K (Voice Removal & Ducking)**: Done. Removed the 6 voice `<audio data-audio="...">` elements from `.audios` while keeping `<audio loop className="audio-bg">` and `.trg-sound`. Updated `AudioAndInsightsController.playInsightAudio` per Section K so background music still ducks to `0.3` (and restores to `1`) during an insight reveal even with voice elements removed.
- **Section J (Emoji)**: Done. Zero emoji/ZWJ hits in `src/about-story/components/*.tsx`.

## Strings Not Found

- None (all target strings in rows 1–48 and sections B–K matched in the reset files).

## Known Consequences

- **Music ducking**: Kept active per Section K (`playInsightAudio` ducks `.audio-bg` to `0.3` and restores to `1` after the 4.2s insight reveal), while voice `<audio>` elements are removed.
- **Rolling `/`**: Removed the `08h00` JS overwrite in `SectionAnimations.ts`; `SplitText` splits `00/00`, `37/74`, `74/74` into individual characters and rolls `/` alongside the digits with unchanged timings.
- **Wordmark mask & counter**: `.preloader__wordmark` reveals with `clipPath` (`2.2s`), and `.preloader__count` counts `000`–`100` via `requestAnimationFrame` (`1800ms`) independently of `masterIntro`.

## Verification

- `Select-String` copy check (`sleep|Sleep|SLEEP|VICTOR|Victor|Webflow|Contra|INSTAGRAM|TWITTER|pill|Pill|melatonin|bedtime|crafted`) on `src/about-story/components/*.tsx`: only preserved identifiers (`data-audio="sleep_maint"`, `data-insi-indic="sleep_maint"`, `/audio/healing-sleep_loop-05.mp3`).
- `Select-String` emoji/ZWJ check on `src/about-story/components/*.tsx`: 0 matches.
- `npm run typecheck` (`tsc --noEmit`): passed with 0 errors. (`npm run build` was not run per instruction.)
- Browser check on `http://localhost:4341/about/`: not completed because Chrome remote debugging (`DevToolsActivePort`) is not active in this environment; pending user live check.
