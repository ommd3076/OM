// Draws the tab icon: a 16 by 16 pixel Om, after public/om-m-doddamani.webp. Run: node scripts/icon.mjs
// Writes public/icon.svg (awake), icon-wink.svg and icon-sleep.svg. src/site/shell/tabIcon.ts swaps them.
import { writeFileSync } from "node:fs";

const COLOURS = { K: "#17141f", S: "#dc9660", s: "#b87345", T: "#8f5636", m: "#a85a48", W: "#ffffff", N: "#2a2838", b: "#7a4529" };
const face = (upper, lower) => [
  "................",
  ".....KKKKKK.....",
  "...KKKKKKKKKK...",
  "...KKKKKKKKKK...",
  "...KKKSSSKKKK...",
  "...KSSSSSSSSK...",
  "..KKKKKKKKKKKK..",
  `..S${upper}S..`,
  `..S${lower}S..`,
  "...SKKKSSKKKS...",
  "...SSSSssSSSS...",
  "...TSSmmmmSST...",
  "....TTTTTTTT....",
  ".....ssssss.....",
  "...NNNNNNNNNN...",
  ".NNNNNNNNNNNNNN.",
];
const FACES = {
  icon: face("KWWWKKWWWK", "KWKWKKWKWK"),
  "icon-wink": face("KWWWKKSSSK", "KWKWKKbbbK"),
  "icon-sleep": face("KSSSKKSSSK", "KbbbKKbbbK"),
};

for (const [name, rows] of Object.entries(FACES)) {
  const paths = {};
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/([^.])\1*/g)) paths[run[1]] = `${paths[run[1]] ?? ""}M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`;
  });
  const body = Object.entries(paths).map(([k, d]) => `<path fill="${COLOURS[k]}" d="${d}"/>`).join("");
  writeFileSync(
    new URL(`../public/${name}.svg`, import.meta.url),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><clipPath id="c"><rect width="16" height="16" rx="3.5"/></clipPath><g clip-path="url(#c)"><path fill="#ffe600" d="M0 0h16v16H0z"/><g shape-rendering="crispEdges">${body}</g></g></svg>\n`,
  );
}
