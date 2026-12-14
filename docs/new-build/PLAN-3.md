# Plan 3: calm Home, AMOGHA exact (owner feedback 2026-12-14)

The owner's verdict on Plan 2: too cluttered, AI slop. The glow buttons look bad. The sequence after the hero is missing AMOGHA's big window and marquee. The project reel isn't smooth. The "instruments over hype" sphere and the footer helix look bad.

## What AMOGHA actually does after the hero (measured live at 1536x864)
1. **Hero (scroll 0–~900):** the 5 cards rise and tilt, and the name and button fade.
2. **Big window (scroll ~900–2100):** the centre card grows into one large rounded window, about 1150x620, filling the frame. The side cards slide away under it. It holds, then scrolls off.
3. **Marquee (~2100–2650):** a full-width row of 6 thin-ruled cells (languages and tools), each with an underlined label. A thin rule runs above and below.
4. **Selected projects:** a heading, then a row of tall project cards.

Ours skipped steps 2 and 3. That's why scrolling "jumps straight to the second section".

## The project reel, measured from `refs/Screen Recording 2026-12-13 005744.mp4` at 10 fps
- A white rounded frame, with small caps labels in the four corners, sits on the page.
- Inside it, a **vertical column of capsule pills** advances **upward by one slot** on a timer.
  - It **holds for 1.4 s**, then **moves for about 0.6 s**, with a strong ease-in-out: `cubic-bezier(0.7,0,0.2,1)`.
  - It loops for ever while in view and pauses when off screen.
- **Centre pill:** full size and sharp.
  - The **outgoing pill** above shrinks to about 0.86 scale as it leaves. It also blurs: `filter: blur(6px)` and opacity 0.55, with a thin chromatic rim of blue at the top and orange at the bottom during the move only.
  - The **incoming pill** below grows from 0.86 to 1.
- Pill size is about 190x260, with full-radius ends and about 24 px gaps. One full pill is visible, with about half a pill showing above and below.
- Pill content is a picture filling the capsule (`object-fit: cover`). Our pictures are the owner's project screenshots, `public/projects/hero-1..5`.
  - Until they exist, a pill is a solid fill in the AMOGHA blue `#0A66FF` or `#131313`, with the project title in the italic serif in white.
- Next to the frame, the **current project's details** (title, one line, stack, View project / Repository) cross-fade in sync with each step (200 ms opacity).

## New Home order (light = #FFFFFF, dark = #131313, accent = AMOGHA blue #0A66FF only)
| # | Band | Content |
|---|---|---|
| 0 | light | AMOGHA header exactly: the **solid blue pill "Contact me"** (no glow) |
| 1 | light | Hero as now, with a **solid blue "See my work"** pill (no glow) |
| 2 | light | **Big window**, ported exactly from AMOGHA. It holds Constellation Lab's screenshot (`public/projects/featured.png`), else the title and one line in large type on #F4F4F5 |
| 3 | light | **Marquee**, AMOGHA's 6 cells: real stack names from `portfolio.ts` (TypeScript, Python, React, Three.js and so on; only names that exist there) |
| 4 | light | **Selected projects**: AMOGHA heading, then the **project reel** above (time-driven, not scroll-driven). Replaces the pill carousel and drum on Home |
| 5 | dark | "Where I am now" with the spiral clock (kept, not criticised) |
| 6 | light | "How a project goes": AMOGHA's story **with AMOGHA's own paper / code / done panels**, and real text. **No sphere** |
| 7 | light | College and papers bento (AMOGHA grey and blue) |
| 8 | dark | AMOGHA "Say hello" with the solid blue button, then **AMOGHA's footer exactly** (giant name, small links). **No helix** |

**Removed from Home:** the glow buttons (everywhere), the dark pill reel from P3, the sphere, the capsules (still on /about), and the footer helix. `GlowButton` is deleted; the header uses AMOGHA's solid button on every route.

## Tickets
- **Q1:** remove the glow buttons and the removed pieces; port AMOGHA's big window and marquee exactly; set the new order.
- **Q2:** build the project reel to the measured timing above, plus its synced details panel. Mobile: same reel at 150x206 pills, details below.
- **Q3:** "How a project goes" with AMOGHA's panels, and the AMOGHA footer exactly. Then QA (60 fps, 1536x864, 1536x690, 390, reduced motion: the reel shows a static column with the first project centred).
