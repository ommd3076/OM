# Plan 2 — Home in AMOGHA style, today's blue page becomes /about

Owner's answers, 2026-12-14:
- Home uses **AMOGHA's section order** (source `C:\ommd3076\Proejcts\AMOGHA\src\app\page.tsx`, live at localhost:4331), **audienceful's light/dark rhythm** (https://www.audienceful.com/), and AMOGHA's overall taste: its big type and its designed footer.
- Several AMOGHA sections get swapped for the animated pieces from `refs/links.txt` and `refs/` (Indian ones left out).
- Today's blue single page moves whole to `/about`.
- The owner will supply the hero card screenshots.

## Home `/` (white #FDFCFC and AMOGHA blue, dark bands #0B0B0B)
| # | Band | AMOGHA section | What goes in it |
|---|---|---|---|
| 0 | light | Sticky header | AMOGHA nav: name left; Home, Work, About centre; **glow-border "Contact me" button** (ref 072402) right |
| 1 | light | Hero | "Om M Doddamani" in AMOGHA's big italic serif, two real lines from `portfolio.ts`, glow "See my work" button, 5 fanned cards that rise on scroll (AMOGHA motion). Images come from `public/projects/hero-1..5.(png/jpg/webp)`. Until those exist, each card shows its project's name in type, with no grey "screenshot" box |
| 2 | light | Selected projects (#work) | **Drum card stack** (ref link 4), using the existing `DrumStack` |
| 3 | dark | Where I am now | AMOGHA dark band. Left: current status (third-year ISE, VVCE Mysuru, founder at Cerenetics). Right: **spiral clock** (Mysuru time) |
| 4 | dark | Featured project | **Pill reel** (ref 224847): rising column of solid pills, with the centre one nesting an inset rounded card for Constellation Lab |
| 5 | dark | How a project goes | AMOGHA's pinned 3-chapter story with Om's real steps (text from `portfolio.ts` principles only; no invented copy), plus the **orbital type sphere** as its visual |
| 6 | light | College / Papers | **Bento** (ref link 5): Education, Papers (exact owner wording), portrait |
| 7 | light | Principles | **Gradient capsules** (ref link 2) |
| 8 | dark | Say hello + footer | AMOGHA's "Say hello" with glow button, then AMOGHA's big-name footer with the **footer helix** (LinkedIn, GitHub, Email) |

Rhythm: light (0–2), a dark block (3–5), light (6–7), dark close (8), as on audienceful.

## /about
Today's page as it is: opening helix, sphere hero, arc and spiral clock, pill carousel, and so on. Only its route changes, and the header switches to the shared AMOGHA header.

## Tickets (AGY, one at a time, checked live after each)
- **P1:** move the blue page to `/about`. Add the shared AMOGHA header and footer shell and the glow-border button component.
- **P2:** Home bands 1–2 (hero port from AMOGHA with fanned cards, and the drum).
- **P3:** Home bands 3–5 (dark block: status with clock, pill reel, story with sphere).
- **P4:** Home bands 6–8 (bento, capsules, say hello, footer) and mobile.
- **P5:** QA at 1536×864, 1536×690 and 390; reduced motion; side by side with 4331 and audienceful.

Rules as before: facts only from the owner and `portfolio.ts`, no placeholders, 60 fps, still versions, no git, packages or `.env` for AGY.
- P5 carry: on Home only, the #work pill carousel and drum use the /about colours (ultramarine pills, cream card). Restyle them on Home to AMOGHA's blue and light-grey card; leave /about as it is.
