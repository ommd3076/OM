// Draws the tab icon: "Om" in the gold italic of the name on About. Run: node scripts/icon.mjs
// Writes public/icon.svg (font embedded) and public/apple-touch-icon.png.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const at = (path) => new URL(`../${path}`, import.meta.url);
const font = readFileSync(at("node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2")).toString("base64");
const gold = ["#b8560a 0", "#ffb43a .22", "#fff0c2 .38", "#f58a16 .58", "#ffd27a .8", "#b8560a 1"]
  .map((stop) => { const [colour, offset] = stop.split(" "); return `<stop offset="${offset}" stop-color="${colour}"/>`; }).join("");
const icon = (radius) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><style>@font-face{font-family:om;src:url(data:font/woff2;base64,${font}) format("woff2")}</style>` +
  `<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="64" y2="56">${gold}</linearGradient>` +
  `<rect width="64" height="64" rx="${radius}" fill="#0b0b0b"/><text x="31" y="45" text-anchor="middle" font-family="om" font-size="46" fill="url(#g)">Om</text></svg>\n`;

writeFileSync(at("public/icon.svg"), icon(14));
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 180, height: 180 } });
await page.setContent(`<style>body{margin:0}svg{display:block;width:180px;height:180px}</style>${icon(0)}`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "public/apple-touch-icon.png" });
// A sheet for looking at the icon at real sizes, loaded as an image the way a tab loads it.
if (process.argv[2]) {
  const src = `data:image/svg+xml;base64,${Buffer.from(icon(14)).toString("base64")}`;
  await page.setViewportSize({ width: 300, height: 150 });
  await page.setContent(`<body style="margin:20px;background:#2b2b2b;display:flex;gap:20px;align-items:center">${[16, 32, 48, 96].map((s) => `<img width="${s}" height="${s}" src="${src}">`).join("")}</body>`);
  await page.waitForTimeout(500);
  await page.screenshot({ path: process.argv[2] });
}
await browser.close();
