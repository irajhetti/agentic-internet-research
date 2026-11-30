import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { generateKeyPairSync } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, test } from 'node:test';
import { Browser, parseForms } from '../agents/lib.mjs';
import { verifyAuditFile } from '../src/audit.mjs';
import { signRequest } from '../src/signatures.mjs';
import { authorise, start } from './helpers.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let s;
afterEach(() => s?.close());

const signedFetch = (path, opts = {}) => {
  const url = `${s.base}${opts.signPath ?? path}`;
  const headers = signRequest({ method: 'GET', url, privateJwk: opts.key ?? s.ctx.secrets.demo_agent_private_jwk, signatureAgent: opts.agent ?? s.base, now: opts.now ?? Date.now(), ttl: opts.ttl ?? 60 });
  if (opts.mutate) opts.mutate(headers);
  return fetch(`${s.base}${path}`, { headers }).then(async (r) => ({ status: r.status, body: await r.json(), headers }));
};

test('HTTP message signatures: valid, tampered, expired, replayed, wrong path, unknown agent or key', async () => {
  s = await start();
  assert.equal((await signedFetch('/api/products')).status, 200);
  const tampered = await signedFetch('/api/products', { mutate: (h) => (h.Signature = h.Signature.replace(/:(.)/, (m, c) => `:${c === 'A' ? 'B' : 'A'}`)) });
  assert.equal(tampered.status, 401);
  assert.equal(tampered.body.code, 'invalid_signature');
  const expired = await signedFetch('/api/products', { now: Date.now() - 120_000, ttl: 60 });
  assert.equal(expired.status, 401);
  assert.match(expired.body.detail, /expired/);
  const tooLong = await signedFetch('/api/products', { ttl: 86_400 });
  assert.match(tooLong.body.detail, /validity exceeds/);
  const first = await signedFetch('/api/policies');
  assert.equal(first.status, 200);
  const replay = await fetch(`${s.base}/api/policies`, { headers: first.headers });
  assert.equal(replay.status, 401);
  assert.match((await replay.json()).detail, /nonce replayed/);
  assert.equal((await signedFetch('/api/policies', { signPath: '/api/products' })).status, 401, 'signature covers @path');
  assert.match((await signedFetch('/api/products', { agent: 'https://evil.example' })).body.detail, /unknown Signature-Agent/);
  const other = generateKeyPairSync('ed25519').privateKey.export({ format: 'jwk' });
  assert.match((await signedFetch('/api/products', { key: other })).body.detail, /unknown keyid/);
  const noTag = await signedFetch('/api/products', { mutate: (h) => (h['Signature-Input'] = h['Signature-Input'].replace('web-bot-auth', 'other')) });
  assert.match(noTag.body.detail, /tag must be/);
  const input = (f) => ({ mutate: (h) => (h['Signature-Input'] = f(h['Signature-Input'])) });
  assert.match((await signedFetch('/api/products', input((v) => v.replace('"@method" ', '')))).body.detail, /"@method" must be covered/);
  assert.match((await signedFetch('/api/products', input((v) => v.replace('"@path"', '"@path" "@path"')))).body.detail, /more than once/);
  for (const member of ['constructor', '__proto__', 'toString']) {
    const r = await signedFetch('/api/products', { mutate: (h) => (h['Signature-Agent'] = `${member}="${s.base}"`, h['Signature-Input'] = h['Signature-Input'].replace('key="sig1"', `key="${member}"`)) });
    assert.equal(r.status, 401, member);
  }
});

test('rate limits: anonymous clients get the tightest budget; signed agents a larger one', async () => {
  s = await start({ limits: { anonymous: 5, signed: 50 } });
  for (let i = 0; i < 5; i++) assert.equal((await fetch(`${s.base}/api/products`)).status, 200);
  const limited = await fetch(`${s.base}/api/products`);
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers.get('retry-after')) > 0);
  for (let i = 0; i < 6; i++) assert.equal((await signedFetch('/api/products')).status, 200);
});

test('failed bearer tokens and signatures are charged to the anonymous budget', async () => {
  s = await start({ limits: { anonymous: 2 } });
  const statuses = [];
  for (let i = 0; i < 3; i++) statuses.push((await fetch(`${s.base}/api/products`, { headers: { authorization: 'Bearer nope' } })).status);
  statuses.push((await signedFetch('/api/products', { mutate: (h) => (h.Signature = 'sig1=:AAAA:') })).status);
  assert.deepEqual(statuses, [401, 401, 429, 429]);
});

test('per-IP rate limit applies across identities', async () => {
  s = await start({ limits: { ip: 3 } });
  for (let i = 0; i < 3; i++) assert.equal((await signedFetch('/api/products')).status, 200);
  assert.equal((await fetch(`${s.base}/api/products`)).status, 429);
});

test('audit log: hash chain verifies, and editing or deleting a line is detected', async () => {
  s = await start();
  await authorise(s);
  const path = join(s.dataDir, 'audit.jsonl');
  const ok = verifyAuditFile(path);
  assert.ok(ok.ok && ok.entries >= 3, JSON.stringify(ok));
  const lines = readFileSync(path, 'utf8').trim().split('\n');

  const edited = lines.map((l, i) => (i === 1 ? l.replace(/"actor":"[^"]+"/, '"actor":"human:someone_else"') : l));
  writeFileSync(path, edited.join('\n') + '\n');
  const bad = verifyAuditFile(path);
  assert.equal(bad.ok, false);
  assert.equal(bad.line, 2);
  assert.throws(() => execFileSync(process.execPath, ['src/audit.mjs', 'verify', path], { cwd: ROOT, stdio: 'pipe' }), (e) => e.status === 1 && /^FAIL: line 2/.test(e.stdout));

  writeFileSync(path, [lines[0], ...lines.slice(2)].join('\n') + '\n');
  assert.equal(verifyAuditFile(path).ok, false);
  const injected = lines.map((l, i) => (i === 1 ? l.replace(/^\{/, '{"injected":"approved by owner",') : l));
  writeFileSync(path, injected.join('\n') + '\n');
  assert.match(verifyAuditFile(path).error, /line 2 has unexpected fields/, 'fields outside the hash are refused');
  writeFileSync(path, lines.join('\n') + '\n');
  assert.match(execFileSync(process.execPath, ['src/audit.mjs', 'verify', path], { cwd: ROOT }).toString(), /^OK: \d+ entries/);
});

test('request body size limit, content type and JSON checks', async () => {
  s = await start();
  const big = await fetch(`${s.base}/oauth/token`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'x='.padEnd(20_000, 'a') });
  assert.equal(big.status, 413);
  const tok = await authorise(s);
  const post = (body, type) => fetch(`${s.base}/api/carts`, { method: 'POST', headers: { authorization: `Bearer ${tok.access_token}`, 'content-type': type }, body });
  assert.equal((await post('{"items":', 'application/json')).status, 400);
  assert.equal((await post('items=1', 'text/plain')).status, 415);
});

test('CSRF: human forms need the session token and a same-origin Origin', async () => {
  s = await start();
  const b = new Browser(s.base, 'test');
  const page = await b.get('/login');
  const form = parseForms(page.text).find((f) => f.action === '/login');
  const noToken = await b.request('/login', { method: 'POST', pairs: [['username', 'demo'], ['password', 'test-password-123']] });
  assert.equal(noToken.status, 403);
  const crossSite = await b.request('/login', { method: 'POST', pairs: [['csrf', form.inputs[0].value], ['username', 'demo'], ['password', 'test-password-123']], headers: { origin: 'https://evil.example' } });
  assert.equal(crossSite.status, 403);
  const human = s.human();
  await human.signIn();
  const approvals = await human.browser.request('/account/approvals/apr_x', { method: 'POST', pairs: [['csrf', 'x'], ['decision', 'approve']] });
  assert.equal(approvals.status, 403);
  // the localhost name for the same server is the same site
  const { port } = new URL(s.base);
  const local = await b.request('/login', { method: 'POST', pairs: [['csrf', form.inputs[0].value], ['username', 'demo'], ['password', 'test-password-123']], headers: { origin: `http://localhost:${port}` } });
  assert.equal(local.status, 302);
});

test('signed-out visitors do not add sessions to the stored state', async () => {
  s = await start();
  for (let i = 0; i < 20; i++) assert.equal((await fetch(`${s.base}/login`)).status, 200);
  assert.equal(Object.keys(s.ctx.state.sessions).length, 0);
  await s.human().signIn();
  assert.equal(Object.keys(s.ctx.state.sessions).length, 1);
});

test('sign-in: wrong password fails, session id rotates, next= cannot redirect off-site', async () => {
  s = await start();
  const b = new Browser(s.base, 'test');
  const form = parseForms((await b.get('/login?next=//evil.example/x')).text).find((f) => f.action === '/login');
  const before = b.cookies.get('hh_session');
  const wrong = await b.submit(form, { username: 'demo', password: 'nope' });
  assert.match(wrong.location, /failed=1/);
  const right = await b.submit(form, { username: 'demo', password: 'test-password-123' });
  assert.equal(right.location, '/');
  assert.notEqual(b.cookies.get('hh_session'), before);
  assert.match(right.headers.get('set-cookie'), /HttpOnly; SameSite=Lax/);
});

test('unexpected Host header is refused (DNS rebinding)', async () => {
  s = await start();
  const { port } = new URL(s.base);
  const status = await new Promise((resolve, reject) =>
    request({ host: '127.0.0.1', port, path: '/', headers: { host: 'evil.example' } }, (r) => resolve(r.statusCode)).on('error', reject).end());
  assert.equal(status, 400);
});
