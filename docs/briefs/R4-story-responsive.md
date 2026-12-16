# R4: responsive, overlap and final polish (measured live by the main session)

Same hard rules as before: keep every timeline, card and animation. Typecheck only. No git, no installs, no .env, no saved screenshots. Report to `docs/briefs/R4-report.md`.

## 1. Mobile and narrow hero broken (highest priority)

- At 390x844 (and at 800x600), the hero after Enter shows a plain cream page with one giant dark navy shape in the lower half, like a huge coat shoulder or dune seen from far too close. No dunes, no sky, no title.
- At 1536x864 and 1536x690 the hero is correct.
- The original copy at commit ef30270 rendered the dunes and the figure correctly at 390. The likely cause is the man deformation (`DeformMan.ts`): it runs on world-space values computed before the mobile camera and scene transforms settle, or it scales around the wrong origin, so the geometry blows up at narrow aspect ratios.
- **Fix:** do the deformation in each mesh's local geometry space, independent of the camera and viewport, so it gives identical results at every size.
- **Verify:** load at 390x844, 800x600 and 1536x864, and confirm the dunes, sky, title and man match the desktop composition. On mobile, the man stands on the dune below the title and is fully in view.
- **Check the interlude scene at 390 too.**

## 2. Ender text covered by a card (1536x864)

- In the ender ("NOW IT'S TIME TO BUILD"), a drifting habit card sits on top of the two centred paragraphs and hides words ("Om M Doddamani" is covered).
- **Fix:** the text must always be on top. Give the text layer a higher z-index than the drifting media. The media may pass behind the text, never over it.
- Check `elementFromPoint` at the centre of each paragraph during the drift.

## 3. Ender paragraph copy

Set the two ender paragraphs to:
1. "If you are building something that needs to be checked, not just shown, write to me."
2. "Built by Om M Doddamani in Mysuru, India."

Use "Make them defaults, not rules to remember." only in the solution section, where it belongs. If it currently appears in both places, remove it from the ender.

## 4. Mobile pass (390x844), whole page

- No sideways scroll: `document.documentElement.scrollWidth` must stay 390 at every scroll point.
- Text never sits under a 3D object or a card.
- Cards, tips and the 2x2 grid stack cleanly.
- Report any section that looks broken, and fix it in the original's own mobile style. The original has mobile rules in `sleepwell.css`: extend those, don't invent new layouts.

## 5. Reduced motion

Under `prefers-reduced-motion: reduce`:
- habit loops draw one still frame;
- Lenis is off;
- the intro jumps to its end state.

Confirm by reading the code paths. List each one in the report.

## 6. Final grep

Search `src/about-story` for visible text containing: sleep, Victor, Webflow, Contra, pill, melatonin, bedtime, crafted, visionary, passionate, journey, seamless, PRISM, presented. Report what is left (code identifiers are fine).
