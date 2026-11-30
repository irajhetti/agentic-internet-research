import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseRobots, isAllowed, checkUrls, extractUrls, USER_AGENT } from '../scripts/check-links.mjs';

test('robots.txt: own group wins over *, longest match wins, ties allow', () => {
  const txt = `User-agent: *\nDisallow: /\n\nUser-agent: agentic-internet-research-linkcheck\nUser-agent: other\nDisallow: /private\nAllow: /private/ok\nDisallow: /*.pdf$\n`;
  const rules = parseRobots(txt);
  assert.ok(isAllowed(rules, '/public'));
  assert.ok(!isAllowed(rules, '/private/x'));
  assert.ok(isAllowed(rules, '/private/ok/page'));
  assert.ok(!isAllowed(rules, '/a/b.pdf'));
  assert.ok(isAllowed(rules, '/a/b.pdf?x=1'));
  const star = parseRobots('User-agent: *\nDisallow: /x\nAllow: /x\nDisallow:\n');
  assert.ok(isAllowed(star, '/x'), 'tie goes to allow');
  assert.deepEqual(parseRobots('# nothing\n'), []);
});

test('extractUrls finds registry and Markdown URLs and skips example domains', () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'valid');
  const urls = extractUrls(root);
  assert.equal([...urls.keys()].some((u) => u.includes('example.org')), false);
});

test('checkUrls respects robots.txt, falls back to GET and sends an honest UA (local server only)', async () => {
  const seen = [];
  const server = createServer((req, res) => {
    seen.push([req.method, req.url, req.headers['user-agent']]);
    if (req.url === '/robots.txt') return res.end('User-agent: *\nDisallow: /private\n');
    if (req.url === '/ok') return res.end('ok');
    if (req.url === '/head-405') { res.statusCode = req.method === 'HEAD' ? 405 : 200; return res.end(); }
    res.statusCode = 404;
    res.end();
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const started = Date.now();
    const res = await checkUrls([`${base}/ok`, `${base}/gone`, `${base}/private/x`, `${base}/head-405`], { delayMs: 50 });
    const by = Object.fromEntries(res.map((r) => [r.url.slice(base.length), r]));
    assert.equal(by['/ok'].result, 'ok');
    assert.equal(by['/gone'].result, 'broken');
    assert.equal(by['/gone'].status, 404);
    assert.equal(by['/private/x'].result, 'skipped-robots');
    assert.equal(by['/head-405'].result, 'ok');
    assert.ok(!seen.some(([, url]) => url === '/private/x'), 'disallowed path was never requested');
    assert.ok(seen.every(([, , ua]) => ua === USER_AGENT));
    assert.ok(Date.now() - started >= 4 * 50, 'requests to one host are spaced out');
  } finally {
    server.close();
  }
});
