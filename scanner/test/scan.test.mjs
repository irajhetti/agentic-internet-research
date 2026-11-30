import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import http from 'node:http';
import { join } from 'node:path';
import { startFixture } from '../fixtures/server.mjs';
import { scan, CATEGORIES } from '../src/scan.mjs';
import { toMarkdown, toHtml } from '../src/render.mjs';
import { batch } from '../src/batch.mjs';
import { createServer } from '../src/serve.mjs';
import { USER_AGENT } from '../src/net.mjs';

const dir = (name) => new URL(`../fixtures/${name}/`, import.meta.url).pathname;
const opts = { allowPrivate: true, delayMs: 5 };
let good, minimal, goodReport, minimalReport;
const f = (report, id) => report.findings.find((x) => x.id === id);

before(async () => {
  good = await startFixture(dir('well-prepared'));
  minimal = await startFixture(dir('minimal-blocking'));
  goodReport = await scan(good.url, opts);
  minimalReport = await scan(minimal.url, opts);
});
after(async () => { await good.close(); await minimal.close(); });

test('report shape, disclaimer and the cannot-verify list', () => {
  for (const r of [goodReport, minimalReport]) {
    assert.equal(r.schema_version, '0.1');
    assert.equal(r.user_agent, USER_AGENT);
    assert.equal(r.robots_respected, true);
    assert.match(r.summary, /NOT an Agent Readiness Index \(ARI\) score/);
    assert.match(r.scanned_at, /^\d{4}-\d\d-\d\dT.*Z$/);
    for (const k of ['checkout', 'authentication', 'payment', 'post-purchase']) assert.ok(r.cannot_verify_passively.some((c) => c.startsWith(k)), k);
    assert.deepEqual(Object.keys(r.indicators), Object.keys(CATEGORIES));
    for (const v of Object.values(r.indicators)) assert.ok((v.coverage === 0 ? v.indicator === null : v.indicator >= 0 && v.indicator <= 1) && v.explanation);
    for (const x of r.findings) {
      assert.ok(['observed', 'not-observed', 'unknown', 'blocked'].includes(x.state), x.id);
      assert.ok(['high', 'medium', 'low'].includes(x.confidence), x.id);
      assert.ok(x.evidence.excerpt.length <= 200, x.id);
      assert.ok(Object.keys(CATEGORIES).includes(x.category), x.id);
    }
    assert.ok(r.requests_made <= 20);
  }
});

test('well-prepared site: signals observed across categories', () => {
  const r = goodReport;
  for (const id of ['homepage.access', 'robots.present', 'robots.content_signal', 'sitemap.present', 'llms_txt.present', 'llms_full_txt.present',
    'html.title', 'html.meta_description', 'html.canonical', 'html.lang', 'html.open_graph', 'jsonld.present', 'jsonld.organization',
    'jsonld.website', 'jsonld.address', 'jsonld.same_as', 'jsonld.offer_price', 'jsonld.offer_availability', 'jsonld.opening_hours',
    'jsonld.search_action', 'jsonld.transaction_action', 'jsonld.payment_accepted', 'jsonld.contact_point', 'contact.channels',
    'microdata.present', 'openapi.present', 'wk.ucp', 'ucp.payment', 'wk.agent_card', 'wk.mcp', 'wk.api_catalog', 'wk.openid_configuration',
    'wk.oauth_authorization_server', 'wk.oauth_protected_resource', 'wk.http_message_signatures', 'wk.security_txt']) {
    assert.equal(f(r, id)?.state, 'observed', id);
  }
  assert.equal(f(r, 'wk.agent_json').state, 'not-observed');
  assert.equal(f(r, 'wk.ai_plugin').state, 'not-observed');
  const agents = f(r, 'robots.ai_agents');
  assert.equal(agents.data.GPTBot.root_allowed, false);
  assert.equal(agents.data.CCBot.root_allowed, false);
  assert.equal(agents.data['ChatGPT-User'].root_allowed, true);
  assert.equal(agents.score, 1, 'training opt-outs do not lower the indicator');
  assert.match(f(r, 'llms_txt.present').observation, /H1 "Fictional Crumb Bakery"; 3 Markdown links/);
  assert.match(f(r, 'jsonld.offer_price').observation, /4\.50 GBP/);
  assert.equal(r.requests_made, 17);
  assert.equal(r.indicators.identity_delegation.indicator, 1);
  assert.equal(r.indicators.pricing_availability.indicator, 1);
  assert.ok(r.indicators.authorised_access.indicator > 0.8);
  assert.ok(good.requests.every((q) => q.ua === USER_AGENT && !q.cookie && !q.authorization));
});

test('minimal/blocking site: challenge reported as blocked, robots obeyed, nothing retried', () => {
  const r = minimalReport;
  const home = f(r, 'homepage.access');
  assert.equal(home.state, 'blocked');
  assert.equal(home.evidence.status, 403);
  assert.match(home.evidence.excerpt, /Just a moment/);
  assert.equal(f(r, 'html.title').state, 'unknown');
  for (const id of ['wk.ucp', 'wk.mcp', 'wk.security_txt', 'openapi.present']) {
    assert.equal(f(r, id).state, 'unknown', id);
    assert.match(f(r, id).reason, /disallowed by robots\.txt for ARI-Scanner/, id);
  }
  assert.ok(r.skipped_by_robots.length >= 12);
  const llms = f(r, 'llms_txt.present');
  assert.equal(llms.state, 'unknown', 'a challenged homepage stops the scan');
  assert.match(llms.reason, /homepage access restricted/);
  const agents = f(r, 'robots.ai_agents');
  assert.equal(agents.data['ChatGPT-User'].root_allowed, false);
  assert.equal(agents.data['Claude-User'].root_allowed, true);
  assert.deepEqual(agents.data['Claude-User'].paths_allowed, ['/', '/products/example', '/llms.txt']);
  assert.equal(agents.score, 0.54, '5 of 7 agents allowed /, each blocked from /.well-known/');
  assert.equal(f(r, 'robots.content_signal').state, 'not-observed');
  const paths = minimal.requests.map((q) => q.path);
  assert.equal(paths.filter((p) => p === '/').length, 1, 'homepage fetched once, never retried');
  assert.ok(!paths.some((p) => p.startsWith('/.well-known/') || p === '/openapi.json'), 'disallowed paths never requested');
  assert.ok(minimal.requests.every((q) => q.ua === USER_AGENT && !q.cookie));
  assert.equal(r.indicators.identity_delegation.coverage, 0);
  assert.equal(r.indicators.identity_delegation.indicator, null, 'nothing determinable reads n/a, not 0');
  assert.match(toMarkdown(r), /\| identity_delegation \| 10 \| n\/a \| 0\.00 \|/);
  assert.deepEqual(paths, ['/robots.txt', '/'], 'nothing requested after the challenge');
  assert.ok(r.indicators.machine_readable.indicator < goodReport.indicators.machine_readable.indicator);
});

test('renderers: Markdown and HTML carry the disclaimer and escape untrusted text', () => {
  const md = toMarkdown(goodReport);
  assert.match(md, /NOT an Agent Readiness Index/);
  assert.match(md, /\| discoverability \| 15 \|/);
  const evil = structuredClone(minimalReport);
  evil.findings[0].observation = '<script>alert(1)</script>';
  evil.findings[0].evidence.excerpt = '"><img src=x onerror=alert(1)>';
  const html = toHtml(evil);
  assert.ok(!html.includes('<script>alert(1)'));
  assert.ok(!html.includes('<img src=x'));
  assert.match(html, /<html lang="en-GB">/);
  assert.match(html, /Cannot be verified passively/);
  assert.ok(!toMarkdown(evil).includes('<script>'));
});

test('batch: per-site JSON plus CSV and JSONL summaries; failures recorded, not fatal', async () => {
  const out = await mkdtemp(join(tmpdir(), 'ari-batch-'));
  try {
    const rows = await batch([good.url, minimal.url, 'ftp://bad.example/'], { ...opts, out, concurrency: 4 });
    assert.equal(rows.length, 3);
    assert.equal(rows.filter((r) => r.ok).length, 2);
    const csv = (await readFile(join(out, 'summary.csv'), 'utf8')).trim().split('\n');
    assert.equal(csv.length, 4);
    assert.match(csv[0], /^target,ok,file,site_origin,requests_made,discoverability,/);
    const jsonl = (await readFile(join(out, 'summary.jsonl'), 'utf8')).trim().split('\n').map((l) => JSON.parse(l));
    assert.match(jsonl.find((r) => !r.ok).error, /only http and https/);
    const report = JSON.parse(await readFile(join(out, rows.find((r) => r.ok).file), 'utf8'));
    assert.equal(report.schema_version, '0.1');
  } finally { await rm(out, { recursive: true, force: true }); }
});

test('local UI: binds where told, checks Host/Origin, and applies the SSRF guard', async () => {
  const server = createServer({ delayMs: 5 });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const home = await fetch(`${base}/`);
    assert.equal(home.status, 200);
    assert.match(await home.text(), /<label for="url">/);
    const post = (headers = {}) => fetch(`${base}/scan`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', ...headers }, body: `url=${encodeURIComponent(good.url)}` });
    const refused = await post();
    assert.equal(refused.status, 400);
    assert.match(await refused.text(), /refused: 127\.0\.0\.1 is a non-public address/);
    assert.equal((await post({ origin: 'https://evil.example' })).status, 403);
    const rebound = await new Promise((resolve, reject) => http.get(`${base}/`, { headers: { host: 'evil.example' } }, (res) => { res.resume(); resolve(res.statusCode); }).on('error', reject));
    assert.equal(rebound, 403, 'DNS-rebinding Host header refused');
  } finally { server.closeAllConnections(); await new Promise((r) => server.close(r)); }
});

test('every homepage-derived signal has a finding in both scans', () => {
  const ids = (r) => r.findings.map((x) => x.id).sort();
  assert.deepEqual(ids(minimalReport), ids(goodReport));
  assert.equal(new Set(ids(goodReport)).size, goodReport.findings.length, 'finding ids are unique');
});

// A throwaway site: route(path) returns [status, headers, body] or undefined for 404.
async function site(route) {
  const requests = [];
  const s = http.createServer((req, res) => {
    requests.push(req.url);
    const [status, headers, body] = route(req.url) ?? [404, {}, 'Not found'];
    res.writeHead(status, headers); res.end(body);
  });
  await new Promise((r) => s.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${s.address().port}/`, requests, close: () => new Promise((r) => { s.closeAllConnections(); s.close(r); }) };
}
const html = (body) => [200, { 'content-type': 'text/html' }, `<!doctype html><html><head>${body}</head></html>`];

test('HTTP 429 on the homepage: no further requests, everything else unknown', async () => {
  const s = await site((p) => (p === '/' ? [429, { 'retry-after': '3600' }, 'slow down'] : undefined));
  try {
    const r = await scan(s.url, opts);
    assert.deepEqual(s.requests, ['/robots.txt', '/']);
    assert.equal(f(r, 'homepage.access').state, 'blocked');
    assert.equal(f(r, 'wk.ucp').state, 'unknown');
    assert.match(f(r, 'wk.ucp').reason, /no further requests.*HTTP 429 \(Retry-After: 3600\)/);
  } finally { await s.close(); }
});

test('soft-404 JSON is not a capability: error bodies, missing required keys, one body for every path', async () => {
  const err = await site((p) => (p === '/' ? html('') : [200, { 'content-type': 'application/json' }, '{"error":"not found","status":404}']));
  const same = await site((p) => (p === '/' ? html('') : [200, { 'content-type': 'application/json' }, '{"ucp":{},"servers":[],"name":"x","issuer":"x"}']));
  try {
    const r = await scan(err.url, opts);
    for (const id of ['wk.ucp', 'wk.mcp', 'wk.agent_json', 'wk.ai_plugin', 'llms_txt.present', 'openapi.present']) assert.equal(f(r, id).state, 'not-observed', id);
    assert.equal(r.indicators.transactions.indicator, 0);
    const q = await scan(same.url, opts);
    for (const id of ['wk.ucp', 'wk.mcp', 'wk.agent_card', 'wk.openid_configuration']) {
      assert.equal(f(q, id).state, 'not-observed', id);
      assert.match(f(q, id).observation, /same body/, id);
    }
  } finally { await err.close(); await same.close(); }
});

test('robots.txt allowing only "/" does not earn full credit; HTML served as robots.txt is not "present"', async () => {
  const only = await site((p) => (p === '/robots.txt' ? [200, {}, 'User-agent: *\nAllow: /$\nDisallow: /\n'] : p === '/' ? html('') : undefined));
  const spa = await site((p) => (p === '/robots.txt' || p === '/' ? html('<title>App</title>') : undefined));
  try {
    const a = f(await scan(only.url, opts), 'robots.ai_agents');
    assert.equal(a.score, 0.25);
    assert.match(a.observation, /'\/' allowed for 7\/7.*blocked for/);
    const p = f(await scan(spa.url, opts), 'robots.present');
    assert.equal(p.state, 'not-observed');
    assert.equal(p.confidence, 'medium');
    assert.match(p.observation, /HTML/);
  } finally { await only.close(); await spa.close(); }
});

test('hostile homepage and UCP: deep nesting, Markdown injection and huge values stay contained', async () => {
  const deep = `{"ucp":${'['.repeat(20_000)}${']'.repeat(20_000)}}`;
  const s = await site((p) => {
    if (p === '/') return html(`<title>[Click](https://phish.test) ![](https://tracker.test/px)</title><link rel=canonical href="https://x.test/${'a'.repeat(10_000)}">
      <script type="application/ld+json">{"@type":"Florist","name":"F"}</script><script type="application/ld+json">${'['.repeat(20_000)}${']'.repeat(20_000)}</script>`);
    if (p === '/.well-known/ucp') return [200, { 'content-type': 'application/json' }, deep];
  });
  try {
    const r = await scan(s.url, opts);
    assert.equal(f(r, 'jsonld.organization').state, 'observed', 'Florist matched');
    assert.equal(f(r, 'wk.ucp').state, 'observed');
    assert.equal(f(r, 'ucp.payment').state, 'not-observed');
    assert.ok(f(r, 'html.canonical').observation.length < 150);
    const md = toMarkdown(r);
    const prose = md.replace(/`[^`]*`/g, ''); // code spans are literal in Markdown
    assert.ok(!prose.includes('[Click](') && !prose.includes('![]('), 'site text cannot become a link or image');
    assert.match(md, /\\\[Click\\\]\\\(https:\/\/phish\.test\\\)/);
  } finally { await s.close(); }
});

test('an unlisted type with a name and telephone is reported as uncertain, not as absent', async () => {
  const s = await site((p) => (p === '/' ? html('<script type="application/ld+json">{"@type":"Thing","name":"A","telephone":"+44 1"}</script>') : undefined));
  try {
    const o = f(await scan(s.url, opts), 'jsonld.organization');
    assert.equal(o.state, 'not-observed');
    assert.equal(o.confidence, 'medium');
    assert.match(o.observation, /possibly an organisation/);
  } finally { await s.close(); }
});

test('batch skips duplicate targets', async () => {
  const out = await mkdtemp(join(tmpdir(), 'ari-batch-'));
  try {
    const rows = await batch([good.url, good.url], { ...opts, out });
    assert.deepEqual(rows.map((r) => r.ok), [true, false]);
    assert.equal(rows[1].error, 'duplicate target, skipped');
  } finally { await rm(out, { recursive: true, force: true }); }
});
