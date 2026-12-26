import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { ALL, LOST, metaFor } from './src/site/data/seo';
import { agents, jsonLd, llms, llmsFull, plain, robots, sitemap } from './src/site/data/seoText';

// The public address. Set SITE_URL when building for the real domain; canonical links, the sitemap and
// share images need it, so without it they are left out rather than guessed.
const SITE = (process.env.SITE_URL || '').replace(/\/$/, '');

const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function render(html: string, at: string) {
  const m = metaFor(at);
  const lost = m === LOST;
  const head = [
    `<title>${attr(m.title)}</title>`,
    `<meta name="description" content="${attr(m.description)}" />`,
    `<meta name="robots" content="${lost ? 'noindex' : 'index, follow, max-image-preview:large, max-snippet:-1'}" />`,
    '<meta name="author" content="Om M Doddamani" />',
    `<meta property="og:type" content="${at === '/' || at === '/about' ? 'profile' : 'website'}" />`,
    '<meta property="og:site_name" content="Om M Doddamani" />',
    `<meta property="og:title" content="${attr(m.title)}" />`,
    `<meta property="og:description" content="${attr(m.description)}" />`,
    `<meta property="og:image" content="${SITE}/share.png" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    '<link rel="alternate" type="text/plain" href="/llms.txt" title="Plain-text summary" />',
    ...(SITE && !lost ? [`<link rel="canonical" href="${SITE}${at}" />`, `<meta property="og:url" content="${SITE}${at}" />`] : []),
    ...(lost ? [] : [`<script type="application/ld+json">${JSON.stringify(jsonLd(at, SITE)).replace(/</g, '\\u003c')}</script>`]),
  ].join('\n    ');
  return html
    .replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, () => `<!--seo-->\n    ${head}\n    <!--/seo-->`)
    .replace(/<noscript>[\s\S]*?<\/noscript>/, () => `<noscript>${plain(at)}</noscript>`);
}

const FILES: Record<string, () => string> = {
  'llms.txt': () => llms(SITE),
  'llms-full.txt': () => llmsFull(SITE),
  'agents.txt': () => agents(SITE),
  'robots.txt': () => robots(SITE),
  ...(SITE ? { 'sitemap.xml': () => sitemap(SITE) } : {}),
};

export function seo(): Plugin {
  let out = 'dist';
  return {
    name: 'om-seo',
    configResolved(c) { out = path.resolve(c.root, c.build.outDir); },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const file = FILES[(req.url || '').split('?')[0].slice(1)];
        if (!file) return next();
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end(file());
      });
    },
    transformIndexHtml: { order: 'post', handler: (html, ctx) => render(html, (ctx.originalUrl || '/').split(/[?#]/)[0].replace(/(.)\/$/, '$1')) },
    generateBundle() {
      for (const [fileName, source] of Object.entries(FILES)) this.emitFile({ type: 'asset', fileName, source: source() });
    },
    // One real HTML file per page, so every address has its own title, description and text.
    closeBundle() {
      const file = path.join(out, 'index.html');
      if (!fs.existsSync(file)) return;
      const html = fs.readFileSync(file, 'utf8');
      for (const { path: at } of ALL) {
        if (at === '/') continue;
        fs.mkdirSync(path.join(out, at), { recursive: true });
        fs.writeFileSync(path.join(out, at, 'index.html'), render(html, at));
      }
      fs.writeFileSync(path.join(out, '404.html'), render(html, LOST.path));
    },
  };
}
