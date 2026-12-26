// node films/posters.mjs <out folder>: draws the hero card artwork from posters.html as webp.
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { chromium } from '@playwright/test';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(process.argv[2] ?? path.join(here, 'out/posters'));
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
for (const slug of ['tact', 'super-harness', 'palintrace', 'constellation-lab', 'rulecanvas']) {
  await page.goto(`${pathToFileURL(path.join(here, 'posters.html'))}?p=${slug}`);
  const png = path.join(out, `${slug}.png`);
  await page.screenshot({ path: png });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-quality', '88', path.join(out, `${slug}.webp`)]);
  fs.unlinkSync(png);
}
await browser.close();
