// Optional dependency-free, loopback-only static preview server. Not needed to open index.html.
import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.argv[2] ?? 8761);
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

const server = http.createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  let urlPath;
  try {
    urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch {
    res.writeHead(400).end('bad path');
    return;
  }
  const segments = urlPath.replaceAll('\\', '/').split('/').filter(Boolean);
  if (segments.some(part => part.startsWith('.') || part.includes(':') || part.includes('\0') || part === 'node_modules')) {
    res.writeHead(403).end('forbidden');
    return;
  }
  const full = path.join(root, ...segments, ...(urlPath.endsWith('/') ? ['index.html'] : []));
  try {
    if (!(await stat(full)).isFile()) throw new Error('not a file');
    res.writeHead(200, {
      'Content-Type': mime[path.extname(full).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    if (req.method === 'HEAD') res.end();
    else createReadStream(full).on('error', () => res.destroy()).pipe(res);
  } catch {
    res.writeHead(404).end('not found');
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`vitrine-02 serving http://127.0.0.1:${server.address().port}/`);
});
