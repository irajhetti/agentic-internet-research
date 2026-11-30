import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createFetcher, detectBlock, isPrivateAddress, assertPublicUrl, USER_AGENT } from '../src/net.mjs';

async function server(handler) {
  const requests = [];
  const s = http.createServer((req, res) => {
    requests.push({ path: req.url, ua: req.headers['user-agent'], cookie: req.headers.cookie, at: Date.now() });
    if (req.url === '/robots.txt' && !handler.robots) { res.writeHead(404); return res.end(); }
    handler(req, res);
  });
  await new Promise((r) => s.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${s.address().port}`, port: s.address().port, requests, close: () => new Promise((r) => { s.closeAllConnections(); s.close(r); }) };
}
const fast = { allowPrivate: true, delayMs: 0 };

test('challenge and restriction detection', () => {
  assert.equal(detectBlock(403, {}, '').confidence, 'high');
  assert.equal(detectBlock(429, {}, '').reason, 'HTTP 429');
  assert.ok(detectBlock(401, {}, ''));
  assert.equal(detectBlock(503, {}, '').confidence, 'medium');
  assert.ok(detectBlock(200, { 'cf-mitigated': 'challenge' }, ''));
  assert.ok(detectBlock(200, {}, '<!DOCTYPE html><html><head><title>Just a moment...</title></head></html>'));
  assert.ok(detectBlock(200, {}, '<html><body><h1>Access Denied</h1>You don\'t have permission</body></html>'));
  assert.ok(detectBlock(200, {}, '<html><script>window._cf_chl_opt={}</script></html>'));
  assert.ok(detectBlock(200, {}, '<html><head><title>Robot check: CAPTCHA</title></head></html>'));
  assert.equal(detectBlock(200, {}, '<html><title>Bakery</title><div class="g-recaptcha"></div></html>'), null, 'reCAPTCHA on a form is not a challenge');
  assert.equal(detectBlock(200, {}, 'User-agent: *\nDisallow: /captcha\n'), null, 'plain text is never a challenge page');
  assert.equal(detectBlock(404, {}, 'Not found'), null);
});

test('SSRF guard: private, loopback, link-local, CGNAT, multicast, ULA and mapped addresses are refused', () => {
  for (const ip of ['10.1.2.3', '127.0.0.1', '169.254.169.254', '172.16.0.1', '172.31.255.255', '192.168.1.1', '100.64.0.1',
    '100.127.255.254', '224.0.0.1', '0.0.0.0', '255.255.255.255', '::1', '::', 'fe80::1', 'fc00::1', 'fd12:3456::1', 'ff02::1',
    '::ffff:127.0.0.1', '::ffff:7f00:1', '::ffff:10.0.0.1', '::7f00:1', '::ffff:0:7f00:1', '64:ff9b:1::a00:1', 'fec0::1', '192.88.99.1',
    'not-an-ip']) assert.equal(isPrivateAddress(ip), true, ip);
  for (const ip of ['8.8.8.8', '1.1.1.1', '172.32.0.1', '100.128.0.1', '2a00:1450:4009:81f::200e', '::ffff:8.8.8.8']) assert.equal(isPrivateAddress(ip), false, ip);
});

test('SSRF guard: URL checks refuse private literals, localhost via DNS, odd schemes and credentials', async () => {
  for (const u of ['http://127.0.0.1/', 'http://[::1]/', 'http://0x7f.1/', 'http://2130706433/', 'http://[::ffff:127.0.0.1]/', 'http://localhost/']) {
    await assert.rejects(assertPublicUrl(u), /refused/, u);
  }
  await assert.rejects(assertPublicUrl('ftp://example.test/'), /only http and https/);
  await assert.rejects(assertPublicUrl('https://user:pw@example.test/'), /credentials/);
  assert.ok(await assertPublicUrl('http://127.0.0.1/', true));
});

test('SSRF guard is applied at connect time (DNS) and again after a redirect to a private address', async () => {
  const target = await server((req, res) => res.end('secret'));
  const s = await server((req, res) => { res.writeHead(302, { location: `${target.url}/internal` }); res.end(); });
  try {
    // localhost resolves through DNS (the lookup hook), not the literal-IP path.
    const viaDns = await createFetcher({ delayMs: 0 }).get(`http://localhost:${s.port}/`, { checkRobots: false });
    assert.equal(viaDns.code, 'ERR_SSRF');
    assert.equal(s.requests.length, 0);
    // First hop allowed (test-only allowance for the name "localhost"), redirect to 127.0.0.1 refused.
    const f = createFetcher({ delayMs: 0, allowPrivate: ['localhost'] });
    const res = await f.get(`http://localhost:${s.port}/start`, { checkRobots: false });
    assert.equal(res.code, 'ERR_SSRF');
    assert.match(res.error, /non-public/);
    assert.equal(target.requests.length, 0, 'the private target was never contacted');
  } finally { await s.close(); await target.close(); }
});

test('body is streamed and the download aborted at the size limit', async () => {
  let sent = 0;
  const s = await server((req, res) => {
    res.writeHead(200, { 'content-type': 'text/plain' });
    const chunk = Buffer.alloc(64 * 1024, 97);
    const pump = () => { while (sent < 50 * 1024 * 1024) { sent += chunk.length; if (!res.write(chunk)) return res.once('drain', pump); } res.end(); };
    res.on('close', () => { sent = Infinity; });
    pump();
  });
  try {
    const res = await createFetcher({ ...fast, maxBytes: 100_000 }).get(`${s.url}/big`);
    assert.equal(res.truncated, true);
    assert.equal(res.body.length, 100_000);
    assert.equal(res.status, 200);
  } finally { await s.close(); }
});

test('timeouts end slow requests', async () => {
  const s = await server(() => { /* never answers */ });
  try {
    const res = await createFetcher({ ...fast, timeoutMs: 200 }).get(`${s.url}/slow`);
    assert.match(res.error, /timeout/);
  } finally { await s.close(); }
});

test('per-host rate limit, request cap, honest UA and no cookies', async () => {
  const s = await server((req, res) => { res.writeHead(200, { 'set-cookie': 'a=b' }); res.end('ok'); });
  try {
    const f = createFetcher({ allowPrivate: true, delayMs: 150, maxRequests: 4 });
    const results = [];
    for (let i = 0; i < 6; i++) results.push(await f.get(`${s.url}/p${i}`));
    assert.equal(f.count, 4, 'robots.txt + 3 pages, then the cap');
    assert.equal(s.requests.length, 4);
    assert.deepEqual(results.slice(3).map((r) => r.skipped), ['cap', 'cap', 'cap']);
    for (let i = 1; i < s.requests.length; i++) assert.ok(s.requests[i].at - s.requests[i - 1].at >= 140, `gap ${i}`);
    assert.ok(s.requests.every((r) => r.ua === USER_AGENT && r.cookie === undefined));
  } finally { await s.close(); }
});

test('redirects: followed up to 5, then refused; each hop counted', async () => {
  const s = await server((req, res) => {
    const n = Number(req.url.slice(1)) || 0;
    if (n < 10) { res.writeHead(301, { location: `/${n + 1}` }); return res.end(); }
    res.end('done');
  });
  try {
    const f = createFetcher(fast);
    const res = await f.get(`${s.url}/5`);
    assert.equal(res.body, 'done');
    assert.equal(f.count, 1 + 6);
    const bad = await createFetcher(fast).get(`${s.url}/0`);
    assert.match(bad.error, /more than 5 redirects/);
  } finally { await s.close(); }
});

test('robots.txt is obeyed for ARI-Scanner before every fetch; unreadable robots means disallow all', async () => {
  const s = await server(Object.assign((req, res) => {
    if (req.url === '/robots.txt') return res.end('User-agent: *\nDisallow: /\n\nUser-agent: ARI-Scanner\nDisallow: /private\n');
    res.end('page');
  }, { robots: true }));
  const down = await server(Object.assign((req, res) => { res.writeHead(req.url === '/robots.txt' ? 500 : 200); res.end('x'); }, { robots: true }));
  try {
    const f = createFetcher(fast);
    assert.equal((await f.get(`${s.url}/public`)).body, 'page');
    const skipped = await f.get(`${s.url}/private/x`);
    assert.equal(skipped.skipped, 'robots');
    assert.match(skipped.reason, /ARI-Scanner/);
    assert.deepEqual(s.requests.map((r) => r.path), ['/robots.txt', '/public']);
    const g = createFetcher(fast);
    assert.equal((await g.get(`${down.url}/page`)).skipped, 'robots');
    assert.deepEqual(down.requests.map((r) => r.path), ['/robots.txt']);
  } finally { await s.close(); await down.close(); }
});

test('a malformed redirect Location is an error result, not a thrown exception (pages and robots.txt)', async () => {
  const s = await server(Object.assign((req, res) => { res.writeHead(302, { location: 'http://[zz' }); res.end(); }, { robots: true }));
  try {
    const f = createFetcher(fast);
    const robots = await f.robotsFor(s.url);
    assert.equal(robots.mode, 'disallow-all');
    assert.equal(robots.res.error, 'invalid redirect Location');
    const page = await createFetcher(fast).get(`${s.url}/x`, { checkRobots: false });
    assert.equal(page.error, 'invalid redirect Location');
  } finally { await s.close(); }
});

test('HTTP 429 or 503 stops every later request to that host', async () => {
  for (const status of [429, 503]) {
    const s = await server((req, res) => { res.writeHead(req.url === '/' ? status : 200, { 'retry-after': '3600' }); res.end('x'); });
    try {
      const f = createFetcher(fast);
      assert.equal((await f.get(`${s.url}/`)).status, status);
      const later = await f.get(`${s.url}/next`);
      assert.equal(later.skipped, 'stopped');
      assert.match(later.reason, new RegExp(`HTTP ${status} \\(Retry-After: 3600\\)`));
      assert.deepEqual(s.requests.map((r) => r.path), ['/robots.txt', '/']);
    } finally { await s.close(); }
  }
});
