# R1: hero scroll sequence (owner's spec, measured against audienceful)

## The fault, measured live at 1536x864
- Our 5 hero cards start at top 530–590 px and end at 1100–1160 px, below the 864 fold.
- From scroll 450 px they already slide outward and sink (by scroll 1575 the centre card is at 842 px).
- So **the full cards are never seen.**
- On audienceful (1536x864), cards are 225 px wide and 495–571 px tall. After about 200 px of scroll the whole fan is visible (centre card at 242–813 px). Then the large app window (1131x774) slides up over them.

## What the owner wants, in order
1. Scroll down, and the **full five cards come into view** and sit there.
2. Then the cards **slowly separate** (the outer ones spread sideways) and **move out**.
3. Then the **big window rises slowly**.
4. Then, after **generous spacing**, the tools strip (TypeScript, React, …).

## Build it (file: `src/components/home/HeroFan.tsx` and `src/styles/amogha.css`; Home only)
One sticky scene. The outer wrapper is `height: 420vh`. Inside it, the stage is `position: sticky; top: 52px; height: calc(100vh - 52px); overflow: hidden`. Progress `p` runs 0→1 across the wrapper. It is computed in one rAF from a cached wrapper top, with no layout reads per frame. Each phase maps `p` through `smoothstep`. Only `transform` and `opacity` are written.

| Phase | p range | What happens |
|---|---|---|
| A, lift | 0 → 0.18 | The hero text block (name, lines, button) moves up `translateY(0 → -42vh)` and fades out (opacity 1 → 0 between p 0.08 and 0.18). The card row moves up `translateY(0 → -T)`, where T brings the **centre card's top to 15vh** of the stage. Every card's bottom must stay inside the stage. If 570 px cards don't fit at short heights, scale the whole row by `min(1, (stageH*0.8)/570)`. |
| B, hold | 0.18 → 0.30 | Nothing moves. The full fan is visible: 5 cards, centre highest, the same staggered tops as now (offsets 0, 60, 120 px from the centre outward). |
| C, separate | 0.30 → 0.55 | Card i moves `translateX(dir × (220 + 140×rank) px)`, where rank is 1 for the inner pair and 2 for the outer pair and dir is ±1. It also rotates `dir × 6°` (outer pair) or `dir × 3°` (inner pair) and lifts `translateY(-40px)`. Opacity runs 1 → 0 from p 0.42 to 0.55. The **centre card stays** where it is. |
| D, window rises | 0.50 → 0.82 | The big window (the existing Constellation Lab window, 1131 px wide, 620 px tall, radius 18 px, `#efefef` frame) starts at `translateY(calc(100vh))` with scale 0.92. It reaches `translateY(0)` and scale 1, **centred** in the stage. The centre card fades out under it from p 0.60 to 0.72. Easing: smoothstep, so the rise is slow at both ends. |
| E, hold | 0.82 → 1 | The window sits still, fully visible. Then the scene unpins and the page scrolls normally. |

After the scene:
- **Spacing:** 160 px of white, then the tools strip.
- **Tools strip:** each of the 6 cells fades and rises (`translateY(16px → 0)`, opacity 0 → 1, 500 ms, `cubic-bezier(0.16,1,0.3,1)`, 70 ms stagger) once, when the strip enters the viewport (IntersectionObserver, threshold 0.4).
- Then 160 px before Selected projects.

## Other sizes
- **1536x690:** the same phases. Scale the cards with the rule in phase A and the window to `min(1131px, 92vw)` × `min(620px, stageH - 80px)`.
- **390 wide:** no pinning. Stack: text, then the 5 cards in a horizontal scroll-snap row (each 72vw, 4/5 ratio), then the window (full width, 16/10). No sideways page scroll.
- **Reduced motion:** no pinning. Text, then the full fan as a static row, then the window. No movement.

## Must not
- Change any other section, `/about`, data text, packages or git.
- Open `.env`.
- Leave any card label or "screenshot" text.

## Checks
- typecheck and build.
- At 1536x864, scroll in 100 px steps and confirm:
  - (a) at some scroll position, all 5 cards are fully inside the viewport, top and bottom;
  - (b) they separate and leave;
  - (c) the window rises after that.
- 16.7 ms per frame.
- 390 has no overflow.

Report to `C:\ommd3076\Proejcts\OM\docs\briefs\R1-report.md`.
