import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(__dirname, '..');
const require = createRequire(path.join(siteDir, 'package.json'));
const { chromium } = require('@playwright/test');

const ALL_SLUGS = [
  'palintrace',
  'tact',
  'super-harness',
  'constellation-lab',
  'rulecanvas',
  'zencmd',
  'seasify',
  'meridian-folio',
  'arq',
  'arcadeo',
  'costellar',
  'pensight',
  'agent-plane',
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.css': 'text/css; charset=utf-8',
};

const FONT_MAP = {
  '/fonts/inter.woff2': path.join(siteDir, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'),
  '/fonts/win95fa.woff2': path.join(siteDir, 'node_modules/@fontsource/win95fa/files/win95fa-latin-400-normal.woff2'),
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      if (urlPath === '/favicon.ico') {
        res.writeHead(204);
        res.end();
        return;
      }
      if (FONT_MAP[urlPath]) {
        res.writeHead(200, { 'Content-Type': 'font/woff2' });
        fs.createReadStream(FONT_MAP[urlPath]).pipe(res);
        return;
      }
      const rel = urlPath === '/' ? '/index.html' : urlPath;
      const full = path.resolve(__dirname, '.' + rel);
      if (!full.startsWith(__dirname) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const proc = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'pipe'] });
    let err = '';
    proc.stderr.on('data', (d) => (err += d.toString()));
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited ${code}: ${err.slice(-500)}`));
    });
  });
}

async function renderSlug(browser, port, slug) {
  const outDir = path.join(__dirname, 'out');
  const checkDir = path.join(outDir, 'check');
  fs.mkdirSync(checkDir, { recursive: true });

  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  page.on('console', (m) => { if (m.type() === 'error') console.error(`[${slug}]`, m.text()); });
  page.on('pageerror', (e) => console.error(`[${slug}] PAGEERR`, e.message));

  await page.goto(`http://127.0.0.1:${port}/index.html?f=${slug}&render=1`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.ready === true || Boolean(window.filmError), { timeout: 15000 });
  const err = await page.evaluate(() => window.filmError);
  if (err) throw new Error(`Failed loading ${slug}: ${err}`);

  const meta = await page.evaluate(() => window.filmMeta);
  const fps = 30;
  const totalFrames = Math.round(meta.duration * fps);
  const mp4Path = path.join(outDir, `${slug}.mp4`);
  const webpPath = path.join(outDir, `${slug}.webp`);

  const ffArgs = [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    '-framerate', String(fps),
    '-i', '-',
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-crf', '20',
    '-preset', 'medium',
    '-movflags', '+faststart',
    '-an',
    mp4Path,
  ];
  const proc = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
  let ffErr = '';
  proc.stderr.on('data', (d) => (ffErr += d.toString()));

  const checkIndices = Array.from({ length: 6 }, (_, i) =>
    Math.min(totalFrames - 1, Math.round(((i + 0.5) / 6) * totalFrames))
  );

  for (let i = 0; i < totalFrames; i++) {
    const t = i / fps;
    const dataUrl = await page.evaluate((time) => {
      window.seek(time);
      return document.getElementById('c').toDataURL('image/jpeg', 0.94);
    }, t);
    const buf = Buffer.from(dataUrl.split(',')[1], 'base64');
    if (!proc.stdin.write(buf)) {
      await new Promise((r) => proc.stdin.once('drain', r));
    }
    const ci = checkIndices.indexOf(i);
    if (ci !== -1) {
      fs.writeFileSync(path.join(checkDir, `${slug}-${ci + 1}.jpg`), buf);
    }
  }
  proc.stdin.end();
  await new Promise((resolve, reject) => {
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited ${code}: ${ffErr.slice(-500)}`));
    });
  });

  const posterData = await page.evaluate((pt) => {
    window.seek(pt);
    return document.getElementById('c').toDataURL('image/png');
  }, meta.poster);
  const posterPng = path.join(outDir, `.tmp-${slug}.png`);
  fs.writeFileSync(posterPng, Buffer.from(posterData.split(',')[1], 'base64'));
  await runFfmpeg(['-y', '-i', posterPng, '-c:v', 'libwebp', '-quality', '86', webpPath]);
  fs.unlinkSync(posterPng);

  await page.close();

  const mp4Size = fs.statSync(mp4Path).size;
  const webpSize = fs.statSync(webpPath).size;
  console.log(`${slug}: mp4=${(mp4Size / 1024).toFixed(1)} KB, webp=${(webpSize / 1024).toFixed(1)} KB, frames=${totalFrames}`);
}

const args = process.argv.slice(2);
const targets = args.length > 0 ? args : ALL_SLUGS;

const { server, port } = await startServer();
let browser;
try {
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  for (const slug of targets) {
    await renderSlug(browser, port, slug);
  }
} finally {
  if (browser) await browser.close();
  server.close();
}
