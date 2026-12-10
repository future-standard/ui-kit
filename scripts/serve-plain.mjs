#!/usr/bin/env node
/**
 * Serve the repository as static files, to view the plain-HTML example (`apps/plain`).
 *
 *   pnpm build && pnpm plain        → http://localhost:5180/apps/plain/
 *
 * It is deliberately nothing more than a file server: the point of that page is that the kit's
 * built files run in a browser as they are, with no bundler and no framework.
 */
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT ?? 5180);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

createServer(async (request, response) => {
  const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
  const target = path.join(root, pathname.endsWith('/') ? `${pathname}index.html` : pathname);
  // Never serve anything outside the repository.
  if (target !== root && !target.startsWith(root + path.sep)) {
    response.writeHead(403).end('Forbidden');
    return;
  }
  try {
    const body = await readFile(target);
    response.writeHead(200, {
      'Content-Type': TYPES[path.extname(target)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    response.end(body);
  } catch {
    response.writeHead(404).end('Not found');
  }
}).listen(port, '127.0.0.1', () => {
  process.stdout.write(`Plain-HTML example: http://localhost:${port}/apps/plain/\n`);
});
