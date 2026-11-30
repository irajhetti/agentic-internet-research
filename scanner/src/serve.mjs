// Local web UI. Binds 127.0.0.1 only, one scan at a time, SSRF guard always on.
import http from 'node:http';
import { scan } from './scan.mjs';
import { page, reportBody, esc } from './render.mjs';

const form = (value = '', message = '') => `<h1>ARI passive scanner</h1>
<p>Checks what a polite, honestly identified scanner can observe on a public website. The result is a passive indicator, not an Agent Readiness Index score.</p>
${message ? `<p role="alert" class="note">${esc(message)}</p>` : ''}
<form method="post" action="/scan"><label for="url">Website address</label>
<input id="url" name="url" type="url" required placeholder="https://www.example.co.uk" value="${esc(value)}">
<br><button type="submit">Scan</button></form>
<p class="muted">A scan makes at most 20 requests, one per second, and obeys robots.txt. It can take about 30 seconds.</p>`;

export function createServer(scanOptions = {}) {
  let busy = false;
  const server = http.createServer(async (req, res) => {
    const send = (status, body) => {
      res.writeHead(status, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff',
        'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'" });
      res.end(page('ARI passive scanner', body));
    };
    const port = server.address().port;
    // Host check defeats DNS rebinding; Origin check stops other sites submitting the form.
    if (![`127.0.0.1:${port}`, `localhost:${port}`].includes(req.headers.host)) return send(403, '<h1>Forbidden host</h1>');
    const url = new URL(req.url, 'http://127.0.0.1');
    if (req.method === 'GET' && url.pathname === '/') return send(200, form());
    if (req.method !== 'POST' || url.pathname !== '/scan') return send(404, '<h1>Not found</h1><p><a href="/">Back</a></p>');
    if (req.headers.origin && ![`http://127.0.0.1:${port}`, `http://localhost:${port}`].includes(req.headers.origin)) return send(403, '<h1>Forbidden origin</h1>');
    let raw = '';
    for await (const c of req) { raw += c; if (raw.length > 4096) return send(413, form('', 'Request too large.')); }
    const target = new URLSearchParams(raw).get('url')?.trim() ?? '';
    if (busy) return send(429, form(target, 'A scan is already running. Try again when it has finished.'));
    busy = true;
    try {
      const report = await scan(target, { ...scanOptions, allowPrivate: false });
      send(200, `${reportBody(report)}<p><a href="/">Scan another site</a></p>`);
    } catch (e) {
      send(400, form(target, `Scan refused or failed: ${e.message}`));
    } finally { busy = false; }
  });
  return server;
}
