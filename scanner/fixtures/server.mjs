// Static fixture server for tests: serves a fixture site directory on 127.0.0.1 with an ephemeral port.
// Optional <site>/_fixture.json: { "status": { "/path": 403 }, "soft404": true }.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';

const TYPES = { '.html': 'text/html; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.json': 'application/json' };

export async function startFixture(dir, handler) {
  const config = JSON.parse(await readFile(join(dir, '_fixture.json'), 'utf8').catch(() => '{}'));
  const requests = [];
  const server = http.createServer(async (req, res) => {
    const path = new URL(req.url, 'http://x').pathname;
    requests.push({ path, ua: req.headers['user-agent'], cookie: req.headers.cookie, authorization: req.headers.authorization });
    res.setHeader('set-cookie', 'session=fixture; Path=/'); // the scanner must never send it back
    if (handler && (await handler(req, res, path)) !== false) return;
    const file = path === '/' ? 'index.html' : path.slice(1);
    if (file.includes('..') || file.startsWith('_')) { res.writeHead(404); return res.end(); }
    try {
      const body = await readFile(join(dir, file));
      res.writeHead(config.status?.[path] ?? 200, { 'content-type': TYPES[extname(file)] ?? 'application/json' });
      res.end(body);
    } catch {
      if (config.soft404) { res.writeHead(200, { 'content-type': 'text/html' }); return res.end('<!doctype html><html><title>Page not found</title><p>Sorry, that page does not exist.</p></html>'); }
      res.writeHead(404, { 'content-type': 'text/plain' }); res.end('Not found');
    }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  return { port, url: `http://127.0.0.1:${port}/`, requests, server, close: () => new Promise((r) => server.close(r)) };
}
