# Reference study (2026-12-14)

All nine links from `refs/links.txt` were opened in the browser. Video references were sampled frame by frame: overview sheets across the whole clip, then strips of consecutive frames at 1/60 s around the key moves. Live sites were scrolled and inspected with scripts.

| # | Link | What it is | Measured motion |
|---|---|---|---|
| R1 | collectui animation 35df7461 | Golden-spiral clock. Saturated blue ground (about `#2348D8`), white 1 px hairlines, Fibonacci squares, serif numerals placed along the spiral, small mono labels in the corners | 60 s loop. An orange (`#F5A623`-ish) second tracer sweeps **linearly** along the spiral with a short fading comet trail. The numeral it passes turns orange. Hour and minute hands are thick white bars. Nothing eases: everything is constant-speed and calm. |
| R2 | collectui shader e16d9bfe | Five stacked capsules (stadium shapes) on a warm off-white (`#EFEBE6`), filled with soft mesh gradients (cobalt, orange, pink, yellow, green) | 6 s seamless loop. Capsule widths and x-offsets morph **continuously** (sub-pixel per frame, no steps). The gradient blobs inside drift slowly. The stack height stays fixed. |
| R3 | vibrant liquid-glass carousel | A vertical column of pill-shaped cards (portraits, number tiles) on white. Tiny mono caps labels sit in the four corners | Step carousel. Each card holds for about **1.45 s**, then snaps up one slot in about **250 ms (15 frames)**, ease-in-out (slow start, fastest at mid, soft settle). Cards at the top and bottom edges are **smeared vertically with chromatic fringing**, like liquid glass, and only the centre card is crisp. |
| R4 | collectui features 62fb0896 | A light-grey ground with one expanded white card. Collapsed pill rows sit above and below it, so the stack works like a drum | One step every about 1.34 s. The transition takes about **330 ms**: the pill above grows into the full card while the current card collapses into a pill and slides below. Ease-out with a slight spring. |
| R5 | collectui features 9c3c40b8 | Still image. A bento grid on warm grey (`#E9E6E2`) with black and white cards (radius about 14 px), light serif headings, small sans body, and list items that fade at the top and bottom edges | None (static). It is a layout and type reference. |
| R6 | sleep-well-creatives.com | A WebGL scroll story. Cream ground `#FEF1D0` with grain, deep ultramarine `#1C1C8C`, cow-spot dunes, and a figure. Type is an "Editorial" serif plus an NM grotesk. Small caps taglines with bullet dots | An "Enter site" gate leads into a WebGL camera fly-through (about 2 s) into the hero. Lenis smooth scroll runs over a page about 30,600 px tall. Text reveals word by word in ink. Sections are cut by a giant circle arc (a horizon). A ring holds an odometer of digits. A numbered circle ("01") marks each section, and "Insights ••••••" dots show progress. |
| R7 | collectui interaction 46344f57 | The case video of R6 (48 s): hypnotic concentric rings, spotted 3D objects, card-in-hand, an eclipse over water | Scroll-scrubbed 3D. Objects tumble in, then hold. Colour washes cross the whole frame between scenes. |
| R8 | posts.design orbital type | Words wrapped on latitude rings to form a sphere, on black. Random words are highlighted with flat colour blocks | 8 s. It grows from a point (0 to 2.2 s), rotates slowly, then collapses back to nothing (6.5 to 7.5 s). The highlight blocks re-assign every 2 frames (a 30 Hz flicker) while the rotation stays smooth. |
| R9 | posts.design helix type | The same type ribbon wound into a single helix | It draws itself on from the top (0 to 2.3 s), rotates, then un-draws. It has the same flicker highlights. |

## What the set has in common

- **Two inks:** a warm cream ground and a saturated ultramarine or cobalt. Accents stay small and rare (orange, R1).
- **One shape:** the capsule or pill (R2, R3, R4, the R6 logo).
- **Calm, rhythmic motion:** constant-speed loops (R1, R2) and hold-then-snap steps (R3, R4). Nothing bounces.
- **Type as image:** serif display, tiny mono or caps labels, and kinetic text structures (R8, R9).
