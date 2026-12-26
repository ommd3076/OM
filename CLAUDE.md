# Om M. Doddamani's portfolio

Om M. Doddamani's own portfolio. The app lives in `portfolio-site/` (Vite + React 19 + TypeScript + Tailwind v4).
Om is the owner and approves the design. Facts come only from him and from data already in the project.

## Direction

Updated 2026-12-26 (owner approved). The plan is `docs/rework/PLAN.md`; it beats `docs/PRODUCTION-PLAN.md` and older notes.

- **Who it is for:** recruiters at early-stage AI companies. Om is an **AI product engineer**, never "full stack". Main action: email him.
- **Look:** off-white `#fdfcfc`, black `#0b0b0b`, blue `#0062ff`. Saturated colour only in project artwork, the story pills and the dot waves. Rich ornament only on About.
- **Type:** Inter, plus the pixel font (`WIN95FA`) on one phrase per heading and on numbers. Instrument Serif italic is only for Om's large name and "Work is worship.", which is gold (owner, 2026-12-26).
- **Home:** hero (cards pin, split, leave; nothing rises), dot-field screen, Palintrace, tools as a wall of light dots (all his tools, not only BlueStacks; owner, 2026-12-27), scroll-driven story, contact. Cerenetics is one chapter of the story, with no section of its own (owner, 2026-12-26).
- **Home cards:** five, each a saturated motion-graphics loop about its project (owner, 2026-12-26).
- **About:** his pixel portrait in a pill of moving light; it arrives once and stays. Ganesha at the top; a giant flat kolam-red trishul holds the pill, faint until scrolling inks it; then the damaru as an infinity, "Work is worship.", and the rest. No engraving style, no pixel strip (owner, 2026-12-26). No pill in the Home hero.
- **Pages:** Home, Projects, About. No menu and no Contact page; contact is `/about#contact`.
- **Films:** drawn by code in `portfolio-site/films/`, copied to `src/site/assets/films/<slug>.mp4` and `.webp`.
- **References are matched as recorded** (plan section 12), not from memory.
- **Cerenetics is shut down.** Never write "Founder at Cerenetics" as a current role.
- **Papers:** accepted ones only, once Om sends the details.
- **Project artwork:** `portfolio-site/src/site/assets/projects/<slug>.webp` replaces the flat colour automatically.
- **Motion:** 60 fps, and every animation has a still version under `prefers-reduced-motion`.
- **Taste:** no AI slop, placeholders, invented copy, or words like "visionary".
- **Git:** commit locally after each verified milestone, explicit paths only; never `.codex/`, `.env*`, `portfolio-site/data/`. No push, no deploy.

## Commands

- Install: `npm ci` (in `portfolio-site/`)
- Dev server: `npm run dev` in `portfolio-site/` (start it only if you need it; don't stop servers you didn't start)
- Checks: `npm run typecheck` and `npm run build`. Don't build while the dev server is running, both write to the build output.

## Who does what

Claude Code plans, writes the code and checks it (owner, 2026-12-25). Subagents only when the owner asks, one at a time.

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
