# About story: progress note (v2, 2026-12-16)

The owner rejected v1 (S1 to S8) and gave full control ("smooth, polished, ultra refined, not AI slop"). He is studying on another desktop: do not disturb him and use only Chrome tabs. The direction is in `docs/new-build/DIRECTION-V2.md`.

## Done (local commits)

| Commit | What |
|---|---|
| `ef30270` | **R0:** `src/about-story` reset to the clean original copy, all original assets restored |
| `5c12c47` | **R1:** all copy is Om's; no logo; stars are squares; credits and links replaced |
| R2 commits | **R2:** man, telescope with moonlight, keycaps, can labels, phone props, book pages |
| `343083a` | **R2c/d:** man built by deforming the woman's own meshes (coat, short hair); stays visible; no dotted textures |
| `b93af52` | **R3:** six HabitLoop canvases replace the stippled videos; portrait in the note; pendulum and cycle images |
| `b92c71e` | **R4:** ender text above cards; ender copy; no sideways scroll at 390; reduced-motion paths |

## In progress

**R4b** (sent to AGY): the portrait-aspect camera fix for every WebGL scene, plus a centred preloader wordmark on mobile.
- This fault came with the copy: the original is also blank, then shows a giant navy shape, at 390x844 with a mobile user agent.
- AGY appends its result to `docs/briefs/R4-report.md` under "R4b".

## AGY

- Instance `om-solar-crater` is online under the default account `/u/0/` (NOT `/u/6/`).
- Conversation: OM project, "N1 Foundation New Build".
- Chrome tab group of this session. The message box is around (700,620) in the 1536x702 frame.

## Checks so far

- **1536x864:** all sections checked live.
- **1536x690:** the hero is fine.
- **390:** no sideways scroll; the hero is broken (R4b).
- **Console:** only stale HMR errors from earlier loads.

## Next

1. Check R4b live at 390x844 and 1536x864, then commit.
2. Final pass: screenshots at the three sizes, and an ASKS.md entry.
3. Then, only if budget allows: a Home polish pass (see "Whole portfolio" in DIRECTION-V2).

The weekly hard stop is 63%. Usage was 57% at the last check.
