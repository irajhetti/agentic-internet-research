// Group B: RFC 9421 signatures, key directories and fetching rules.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createWorld, quote, SHOP, OTHER_SHOP, Agent, genKey, Operator } from './helpers.mjs';

const send = (w, req, origin = SHOP) => w.env.transport(req, origin);
const readReq = (agent, extra = {}) => agent.prepare({ origin: SHOP, path: '/products', ...extra });
const postQuote = (agent, extra = {}) => agent.prepare({ origin: SHOP, method: 'POST', path: '/basket/quote', body: { items: [{ sku: 'mug', qty: 1 }] }, action: 'quote', ...extra });

test('sig_valid_signed_get_accepted', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' });
  const r = send(w, readReq(w.platformAgent()));
  assert.equal(r.status, 200);
  assert.equal(r.result.decision, 'accept');
  assert.deepEqual(r.result.errors, []);
  assert.equal(r.result.answers.q6_genuine.signature, 'valid');
});

test('sig_unsigned_read_allowed_by_baseline', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' });
  const r = send(w, readReq(w.platformAgent(), { sign: false }));
  assert.equal(r.status, 200);
  assert.equal(r.result.decision, 'accept');
  assert.equal(r.result.oal, 0);
});

test('sig_unsigned_pay_rejected_with_problem_details', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' });
  const a = w.platformAgent();
  const b = quote(a, SHOP, [{ sku: 'mug', qty: 1 }]);
  const r = send(w, a.prepare({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: b.basket_id }, sign: false }));
  assert.equal(r.status, 403);
  assert.equal(r.headers['content-type'], 'application/problem+json');
  assert.equal(r.body.errors[0], 'OATP-SIG-MISSING');
});

test('sig_invalid_signature_fails_even_when_optional', () => {
  const w = createWorld(); const shop = w.shop({ mode: 'enforce' });
  const req = readReq(w.platformAgent());
  req.headers.signature = req.headers.signature.replace(/:(.)/, (m, c) => `:${c === 'A' ? 'B' : 'A'}`);
  const r = send(w, req);
  assert.deepEqual(r.result.blocking, ['OATP-SIG-INVALID']);
  assert.equal(r.result.decision, 'would-reject', 'baseline read on_fail is allow-and-report, but it is recorded');
  shop.setPolicy(w.policy({ mode: 'enforce', actions: { read: { requirements: { signature: 'optional' }, on_fail: 'reject' } } }));
  const req2 = readReq(w.platformAgent());
  req2.url = '/products/other'; // covered @path changed after signing
  const r2 = send(w, req2);
  assert.equal(r2.status, 403);
  assert.deepEqual(r2.body.errors, ['OATP-SIG-INVALID']);
});

test('sig_body_tamper_rejected', () => {
  const w = createWorld(); w.shop({ mode: 'enforce', actions: { quote: { requirements: { signature: 'required' }, on_fail: 'reject' } } });
  const req = postQuote(w.platformAgent());
  req.body = Buffer.from(JSON.stringify({ items: [{ sku: 'television', qty: 9 }] }));
  const r = send(w, req);
  assert.equal(r.status, 403);
  assert.deepEqual(r.body.errors, ['OATP-SIG-DIGEST']);
});

test('sig_required_component_missing_rejected', () => {
  const w = createWorld(); w.shop({ mode: 'enforce', actions: { quote: { requirements: { signature: 'required' }, on_fail: 'reject' } } });
  const a = w.platformAgent();
  for (const omit of ['signature-agent', '@authority', 'content-digest', 'agent-credential']) {
    const r = send(w, postQuote(a, { sign: { omit: [omit] } }));
    assert.equal(r.status, 403, omit);
    assert.ok(r.body.errors.includes('OATP-SIG-COMPONENTS'), omit);
    assert.ok(r.headers['accept-signature']);
  }
});

test('sig_window_expired_rejected', () => {
  const w = createWorld(); w.shop({ mode: 'enforce', actions: { read: { requirements: { signature: 'required' }, on_fail: 'reject' } } });
  const a = w.platformAgent();
  const now = w.clock.now();
  for (const sign of [{ created: now - 400, expires: now - 340 }, { created: now, expires: now + 3600 }, { created: now + 120 }]) {
    const r = send(w, readReq(a, { sign }));
    assert.deepEqual(r.body.errors, ['OATP-SIG-WINDOW'], JSON.stringify(sign));
  }
  const old = readReq(a);
  w.clock.advance(301);
  assert.deepEqual(send(w, old).body.errors, ['OATP-SIG-WINDOW']);
});

test('sig_replayed_nonce_rejected', () => {
  const w = createWorld(); const shop = w.shop({ mode: 'enforce', actions: { quote: { requirements: { signature: 'required' }, on_fail: 'reject' } } });
  const req = postQuote(w.platformAgent());
  assert.equal(send(w, structuredClone(req)).status, 200);
  const r = send(w, structuredClone(req));
  assert.equal(r.status, 403);
  assert.deepEqual(r.body.errors, ['OATP-SIG-REPLAY']);
  assert.equal(shop.baskets.size, 1);
});

test('sig_cross_site_replay_rejected', () => {
  const w = createWorld();
  w.shop({ mode: 'enforce', actions: { quote: { requirements: { signature: 'required' }, on_fail: 'reject' } } });
  w.shop({ mode: 'enforce', actions: { quote: { requirements: { signature: 'required' }, on_fail: 'reject' } } }, OTHER_SHOP);
  const req = postQuote(w.platformAgent({ origins: [SHOP, OTHER_SHOP] }));
  assert.equal(send(w, structuredClone(req), SHOP).status, 200);
  const r = send(w, structuredClone(req), OTHER_SHOP); // @authority is the verifier's own host
  assert.equal(r.status, 403);
  assert.deepEqual(r.body.errors, ['OATP-SIG-INVALID']);
});

test('sig_post_without_nonce_rejected', () => {
  const w = createWorld(); w.shop({ mode: 'enforce', actions: { quote: { requirements: { signature: 'required' }, on_fail: 'reject' } } });
  const r = send(w, postQuote(w.platformAgent(), { sign: { noNonce: true } }));
  assert.equal(r.status, 403);
  assert.deepEqual(r.body.errors, ['OATP-SIG-NONCE-MISSING']);
});

test('key_unknown_keyid_rejected', () => {
  const w = createWorld(); w.shop({ mode: 'enforce', actions: { read: { requirements: { signature: 'required' }, on_fail: 'reject' } } });
  const a = new Agent({ env: w.env, operator: w.platform, signer: { key: genKey() }, transport: w.env.transport });
  const r = a.request({ origin: SHOP, path: '/products' });
  assert.equal(r.status, 403);
  assert.deepEqual(r.body.errors, ['OATP-KEY-UNKNOWN']);
});

test('key_removed_from_directory_rejected_after_cache_ttl', () => {
  const w = createWorld(); w.shop({ mode: 'enforce', actions: { read: { requirements: { signature: 'required' }, on_fail: 'reject' } } });
  const a = new Agent({ env: w.env, operator: w.platform, signer: { key: w.platform.requestKey }, transport: w.env.transport });
  assert.equal(a.request({ origin: SHOP, path: '/products' }).status, 200);
  w.platform.removeKey(w.platform.requestKey.jkt);
  w.clock.advance(600);
  assert.equal(a.request({ origin: SHOP, path: '/products' }).status, 200, 'still cached (max_cache_seconds 900)');
  w.clock.advance(301);
  const r = a.request({ origin: SHOP, path: '/products' });
  assert.equal(r.status, 403);
  assert.deepEqual(r.body.errors, ['OATP-KEY-UNKNOWN']);
});

test('fetch_refuses_private_address_signature_agent', () => {
  const w = createWorld(); w.shop({ mode: 'enforce', actions: { read: { requirements: { signature: 'required' }, on_fail: 'reject' } } });
  let reached = 0;
  for (const origin of ['https://internal.example', 'https://metadata.example', 'https://127.0.0.1', 'https://169.254.169.254', 'http://agents.platform.example', 'https://agents.platform.example:8443']) {
    w.net.route(origin, '/.well-known/http-message-signatures-directory', () => { reached++; return { status: 200, body: '{"keys":[]}' }; });
    const a = new Agent({ env: w.env, operator: { signatureAgent: origin }, signer: { key: genKey() }, transport: w.env.transport });
    const r = a.request({ origin: SHOP, path: '/products' });
    assert.equal(r.status, 403, origin);
    assert.ok(['OATP-KEY-DIRECTORY-UNAVAILABLE', 'OATP-SIG-MALFORMED'].includes(r.body.errors[0]), `${origin}: ${r.body.errors}`);
  }
  assert.equal(reached, 0, 'no handler on a private, link-local, non-https or non-443 origin was ever called');
  assert.ok(w.net.log.some((l) => l.outcome === 'blocked-address'));
  // At most one directory fetch per operator per minute, so random Signature-Agent values cannot amplify.
  const dirFetches = () => w.net.log.filter((l) => l.url.startsWith('https://internal.example')).length;
  const before = dirFetches();
  const a = new Agent({ env: w.env, operator: { signatureAgent: 'https://internal.example' }, signer: { key: genKey() }, transport: w.env.transport });
  for (let i = 0; i < 5; i++) a.request({ origin: SHOP, path: '/products' });
  assert.equal(dirFetches(), before);
});
