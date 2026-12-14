# Om M. Doddamani's portfolio

Om M. Doddamani's own portfolio. The app lives in `portfolio-site/` (Vite + React 19 + TypeScript + Tailwind v4).
Om is the owner and approves the design. Facts come only from him and from data already in the project.

## Direction

Updated 2026-12-09 00:45 from the owner's goal. This section beats briefs and research notes.

- **Home `/` (changed by the owner, 2026-12-13): an exact replica of the white-and-blue landing page in `C:\ommd3076\Proejcts\AMOGHA` (structure, CSS and motion copied; only Om's real content). It replaces the line below for the `main` variation. See `QUESTIONS.md` 2026-12-13.**
- ~~Home `/` (superseded):~~ exactly the owner's Figma "Home — Smoked glass" (https://www.figma.com/proto/6btQvlyUyAJgkzmi4QMvnR/Om-Doddamani-%E2%80%94-Portfolio-Home?node-id=3-25&starting-point-node-id=3%3A25): `#000`, 480px column, name Instrument Serif italic 24/29 `#F0EDE8`, Newsreader 18/29, two paragraphs, 32px gaps, scroll cue after 3s, the large smoked-glass "Menu" pill at the bottom, soft optical backdrop. **No portrait.**
- **Menu:** the Figma pill (on Home, About, Notes) opens a separate full page modelled on the menu of https://www.mariavasilyeva.com/ : huge stacked serif words, small numbering, thin rules, side-edge labels; hover slowly widens and spaces the letters, calm and consistent. No scribbles: black-and-white square pixels. Owner, 2026-12-09 morning: squares must be visible (about 3 to 8 px, replacing the earlier 1x1 / 2x2 for the menu), move dynamically, and never cross the words. Entries Home, Work, About, plus LinkedIn, GitHub, email (no Contact page). Optional subtle sound, off by default.
- **Projects `/work`:** the existing 7-section page. Never change its look or content; only integrate and update its pill-header links. Orange stays only here.
- **About:** the most creative page. The pixel portrait (`public/om-portrait.png`) appears ONLY here, with the bottom-right sparkle cropped out; it stays still, with a slow light-sweep shimmer on appear and hover.
- **Notes:** removed for now (owner, 2026-12-09 about 01:45: "remove entire notes module for now"). No Notes page, link, menu entry or API. This overrides every Notes line above and in the goal. The old code is in git at commit `d509943`; `portfolio-site/data/` stays untouched. Do not rebuild it unless the owner asks.
- **Opening:** first visit only, under 2s, skippable: tiny white pixels drift on black, settle into his name, resolve into real type.
- **Pixel details:** black and white only.
- **Motion rules:** `transform`, `opacity`, `clip-path` or canvas. 60 fps. Every animation has a still version under `prefers-reduced-motion`.
- **Taste:** quiet minimalism, Indian-tradition richness through rhythm and craft (not themed colour), pixel/techie, slow still motion. No AI slop, placeholders, component-library look, invented copy, or words like "visionary".
- **Git:** commit locally after each verified milestone, explicit paths only; never `.codex/`, `.env*`, `portfolio-site/data/`. No push, no deploy.
- **Until 07:00 on 2026-12-09:** work continuously; write `docs/MORNING-REPORT.md` by then.

## Commands

- Install: `npm ci` (in `portfolio-site/`)
- Dev server: `npm run dev` in `portfolio-site/` (start it only if you need it; don't stop servers you didn't start)
- Checks: `npm run typecheck` and `npm run build`. Don't build while the dev server is running, both write to the build output.

## Who does what

| Who | Job |
|---|---|
| Main session (Claude Code) | Plan, review, direct, report. Does not write the site's code. |
| One Haiku subagent at a time (low effort) | Reading, analysis, research, writing briefs, checks. Never code. |
| AGY (Antigravity) | All code. |

- Never run several agents or builders at once.
- The main session may code only the specific pieces the owner names.

## Using AGY

1. Haiku writes the full brief to a file in `docs/briefs/`. The main session reads it before sending.
2. A brief names the goal, files, exact sizes, timings and CSS selectors, what must not change, how to check it, and the report file to write. AGY may not run git, install packages, open `.env` files or save screenshots.
3. **Browser only** (the owner's rule; never the `agy` terminal): Claude in Chrome, instance `om-solar-crater`, project `OM`, at https://antigravity.google.com/u/4/r/e6ab82eb-d703-4bfa-a356-e905020b49c9-v2 (the bare root opens another account and shows Offline). Send one short paragraph pointing to the brief file.

- Fix rounds: continue the same AGY conversation.
- **If AGY runs out of quota** (owner's instruction, 2026-12-09): in Brave, switch from the current account (`ommdoddamni30@gmail.com`) to the default account `om.m.d0830@gmail.com` (`/u/0/`). Never type a password or approve a sign-in challenge. Under the default account the instance showed Offline at 00:23, so the desktop app may need that account too.
- Expect AGY's first pass to be broken even when tests pass. Check it live and send back measured faults.

## Design work

- Open each named reference site and measure it before building. Don't work from summaries.
- Use the UI Skills folder `.agents/skills` actively. Before every design task and design review, load the relevant SKILL.md files.
- Always required: `hallmark`, `impeccable` and `anti-slop`. Load their SKILL.md before designing or reviewing. Also load `design-taste-frontend` and `motion` when relevant.
- Add nothing the owner didn't ask for.

## Asking the owner

- The owner may be away. When he is away (he says so, or it is overnight work), open no question dialogs. Take the recommended answer, design choices included, and keep going.
- Record each such decision in `QUESTIONS.md`, with enough detail that it is easy to change.
- Being away never covers deleting, pushing, publishing, spending or inventing facts. Those wait for him.
- A skipped question is not a yes.
- A question must never freeze the work. Finish everything that doesn't depend on the answer first.

## Don't lose requests

- Log every ask in `ASKS.md` as it arrives: open, in progress, done (and how it was checked), waiting on the owner, or parked.
- A new message doesn't cancel earlier ones. Check the list before saying anything is finished.

## Facts

Never invent names, employers, projects, numbers, testimonials, dates or links. Sources: the owner's messages, `portfolio-site/src/data/portfolio.ts`, and his LinkedIn (https://www.linkedin.com/in/om-m-doddamani/, read-only). Leave unconfirmed items out (no placeholders) and log them in `QUESTIONS.md`.

Confirmed by the owner: third-year ISE student (Information Science and Engineering; he corrected CSE to ISE on 2026-12-13), VVCE, Mysuru. Name is written "Om M Doddamani" with no period after M. A few papers are under review; one is accepted at Elsevier and not yet published. **False, remove:** "PRISM accepted for presentation".

Never open `.env` files. Never open `portfolio-site/data/*.json`. Never touch `.codex/`.

## Done means

All three, every time:

1. Live screenshots at 1536x864, 1536x690 and 390 wide.
2. Side by side with the reference named in the brief.
3. The `ASKS.md` checklist with each item's status.

A passing build is not proof. Say plainly what was not checked.

## Git and safety

- Local commits after each verified milestone (owner's instruction, 2026-12-09). Push only when the owner says. Never force push.
- Keep disk use low: delete screenshots once they have been reviewed. Close any browser the session started.
- In scripts, attach only to a browser launched by the script, never to the owner's signed-in tabs.

## Long tasks

- Keep a progress note so a reset or cooldown can resume where it stopped.

## Replies

Short, plain and honest. Say what is visible now, and give the local link.
