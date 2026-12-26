import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const DIST_DIR = path.join(process.cwd(), 'dist');
const PORT = Number.parseInt(process.env.PORT || '4173', 10);
const HOST = process.env.HOST || '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url || '/', `http://${HOST}:${PORT}`);
  const reqPath = decodeURIComponent(urlObj.pathname);
  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(DIST_DIR, safePath === '/' ? 'index.html' : safePath);

  // Each page has its own index.html. Old addresses still open the app, which redirects them; anything else is a real 404.
  let status = 200;
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) filePath = path.join(filePath, 'index.html');
  if (!fs.existsSync(filePath)) {
    const old = /^\/(work|contact|menu)(\/|$)/.test(reqPath);
    status = old ? 200 : 404;
    filePath = path.join(DIST_DIR, old ? 'index.html' : '404.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(status, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`om-portfolio server listening at http://${HOST}:${PORT}`);
});
