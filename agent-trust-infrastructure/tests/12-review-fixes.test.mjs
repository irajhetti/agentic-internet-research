// Group K: regressions for the security review of 30 November 2026 (findings S-1 to S-17 in the prototype README).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createWorld, quote, checkout, SHOP, OTHER_SHOP, DAY, Agent, Operator, genKey, validatePolicy, issueOperatorCredential } from './helpers.mjs';
import { b64u } from '../prototype/src/crypto.js';
import { serializeBareItem, serializeStringList } from '../prototype/src/sf.js';
import { deriveOperator } from '../prototype/src/verifier.js';
import { isBlockedAddress } from '../prototype/src/net.js';
import { TrustState } from '../prototype/src/trust.js';

const strictPay = { pay: { requirements: { operator_assurance: 2 }, on_fail: 'reject' } };
const junkSig = (now, extra = '') => `sig1=("@method" "@authority" "@path" "signature-agent"${extra});created=${now};expires=${now + 60};nonce="n1";keyid="k";tag="web-bot-auth"`;

test('s1_null_jws_header_rejects_instead_of_crashing', () => {
  const w = createWorld(); const shop = w.shop({ mode: 'enforce' }); const now = w.clock.now();
  const jwt = `${b64u('null')}.${b64u(JSON.stringify({ vct: 'oatp:instance:0.1' }))}.AAAA`;
  const r = shop.handle({ method: 'POST', url: '/basket/quote', body: undefined, headers: {
    'signature-agent': serializeBareItem(w.platform.origin), 'agent-credential': serializeStringList([`${jwt}~`]),
    'signature-input': junkSig(now, ' "agent-credential"'), signature: 'sig1=:AAAA:' } });
  assert.notEqual(r.result.decision, 'accept');
  // Any exception inside verification becomes a reject (fail closed).
  shop.verifier.verifyRequest = () => { throw new TypeError('boom'); };
  const r2 = shop.handle({ method: 'GET', url: '/products', headers: {} });
  assert.equal(r2.status, 403);
  assert.deepEqual(r2.body.errors, ['OATP-INTERNAL-ERROR']);
});

test('s2_paid_basket_cannot_be_paid_again', () => {
  const w = createWorld(); const shop = w.shop(); const a = w.platformAgent();
  const b = quote(a, SHOP, [{ sku: 'toaster', qty: 1 }, { sku: 'kettle', qty: 1 }]); // £120 against a £200 total
  assert.deepEqual([0, 1, 2, 3].map(() => checkout(a, SHOP, b, 'pay', { force: true }).status), [200, 409, 409, 409]);
  assert.equal(shop.payments.length, 1);
  assert.deepEqual([...shop.verifier.ledger.values()].map((l) => l.total), [1200000n]);
});

test('s10_ledger_reserves_by_issuer_and_jti_and_releases_on_failure', () => {
  const w = createWorld(); const shop = w.shop(); const a = w.platformAgent();
  const exec = shop.execute.bind(shop);
  const b = quote(a, SHOP, [{ sku: 'toaster', qty: 1 }]);
  shop.execute = (...x) => (x[0] === 'pay' ? { status: 500, headers: {}, body: {} } : exec(...x)); // payment fails after verification
  assert.equal(checkout(a, SHOP, b, 'pay', { force: true }).status, 500);
  const key = `${w.platformDI.origin}|${a.creds.adcs[0].payload.jti}`;
  assert.equal(shop.verifier.ledger.get(key).total, 0n, 'reservation released');
  shop.execute = exec;
  assert.equal(checkout(a, SHOP, b, 'pay', { force: true }).status, 200);
  assert.equal(shop.verifier.ledger.get(key).total, 800000n);
});

test('s3_deny_operators_matches_host_not_spelling', () => {
  const w = createWorld();
  const shop = w.shop({ mode: 'enforce', trust: { ...w.policy().trust, deny_operators: ['https://evil.example'] } });
  const evil = new Operator(w.env, 'https://evil.example', { dirPath: '/keys' });
  const a = new Agent({ env: w.env, operator: evil, signer: { key: evil.requestKey }, transport: w.env.transport });
  const r = a.request({ origin: SHOP, method: 'POST', path: '/basket/quote', body: { items: [{ sku: 'mug', qty: 1 }] }, action: 'quote' });
  assert.equal(r.result.decision, 'reject');
  assert.ok(r.result.errors.includes('OATP-OP-DENIED'));
  assert.equal(shop.verifier.verify({ method: 'GET', url: '/products', headers: {} }).decision, 'accept');
  for (const v of ['did:web:evil.example.', 'https://evil.example./', 'https://evil.example./keys']) assert.equal(deriveOperator(v), null, v);
});

test('s4_policy_cannot_drop_mandatory_components', () => {
  const w = createWorld();
  const p = w.policy({ origin: OTHER_SHOP });
  p.signature = { ...p.signature, required_components: ['@method', '@path', 'signature-agent'] };
  assert.ok(validatePolicy(p).some((e) => e.includes('@authority')));
  assert.throws(() => w.shop(p, OTHER_SHOP), /invalid policy/);
});

test('s5_random_signature_agents_cannot_amplify_fetches', () => {
  const w = createWorld(); const shop = w.shop(); w.dns.set('victim.example', 'A', '203.0.113.200');
  for (const sub of ['', 'a.', 'b.']) w.dns.set(`${sub}victim.example`, 'A', '203.0.113.200');
  const now = w.clock.now();
  for (let i = 0; i < 50; i++) {
    const host = ['victim.example', 'a.victim.example', 'b.victim.example'][i % 3];
    shop.handle({ method: 'GET', url: '/products', headers: { 'signature-agent': serializeBareItem(`https://${host}/x${i}`), 'signature-input': junkSig(now), signature: 'sig1=:AAAA:' } });
  }
  assert.equal(w.net.log.filter((e) => /victim\.example/.test(e.url)).length, 1, 'one fetch per registrable domain per minute');
  // Global cap: 300 distinct domains in one minute make at most 120 fetches.
  for (let i = 0; i < 300; i++) {
    w.dns.set(`d${i}.example`, 'A', '203.0.113.201');
    shop.handle({ method: 'GET', url: '/products', headers: { 'signature-agent': serializeBareItem(`https://d${i}.example`), 'signature-input': junkSig(now), signature: 'sig1=:AAAA:' } });
  }
  assert.ok(shop.verifier.stats.directoryFetches <= 120, String(shop.verifier.stats.directoryFetches));
});

test('s6_bad_trust_list_raises_an_alert_and_others_still_refresh', () => {
  const w = createWorld(); const shop = w.shop();
  w.tlB.publish(w.listB().map((e) => (e.issuer === w.idpOne.origin ? { ...e, status: 'distrusted', reason_uri: 'https://registry.tl-two.example/d/1' } : e)));
  for (const bad of [`${b64u('null')}.e30.AA`, `${b64u(JSON.stringify({ typ: 'oatp-tl+jwt', alg: 'EdDSA', jwk: { kty: 'RSA', n: 'x', e: 'AQAB' } }))}.e30.AA`]) {
    w.tlA.served = bad;
    assert.deepEqual(shop.verifier.trust.refresh(), ['OATP-TL-SIGNATURE']);
  }
  assert.equal(shop.verifier.trust.lists.get(w.tlB.url).payload.sequence, 2, 'the distrust on list B still arrived');
});

test('s7_holder_cannot_withhold_limits_or_protected_claims', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' }); const a = w.platformAgent();
  const p = structuredClone(a.creds.adcs[0].payload); p.jti = 'jti-review-s7-aaaaaaaaaa';
  a.creds.adcs = [w.platformDI.issue(p, { sd: ['authorization_details.0.max_total'], status: true })];
  const r = checkout(a, SHOP, quote(a, SHOP, [{ sku: 'toaster', qty: 1 }]), 'pay', { force: true });
  assert.equal(r.status, 403);
  assert.ok(r.body.errors.includes('OATP-CRED-MALFORMED'));
  const p2 = structuredClone(a.creds.adcs[0].payload); delete p2._sd; delete p2._sd_alg; p2.jti = 'jti-review-s7-bbbbbbbbbb';
  a.creds.adcs = [w.platformDI.issue(p2, { sd: ['iat'], status: true })];
  assert.ok(checkout(a, SHOP, quote(a, SHOP, [{ sku: 'mug', qty: 1 }]), 'pay', { force: true }).body.errors.includes('OATP-CRED-MALFORMED'));
});

test('s8_staged_distrust_is_full_distrust_for_unlogged_roles', () => {
  const w = createWorld();
  const T = new Date((w.clock.now() + 3600) * 1000).toISOString().replace('.000Z', 'Z'); // T in the future: iat is before T
  w.tlA.publish(w.listA().map((e) => (e.issuer === w.platformDI.origin ? { ...e, distrust_issued_after: T } : e)));
  w.shop({ mode: 'enforce' });
  const a = w.platformAgent();
  const r = checkout(a, SHOP, quote(a, SHOP, [{ sku: 'mug', qty: 1 }]), 'pay', { force: true });
  assert.ok(r.body.errors.includes('OATP-CRED-DISTRUSTED'), JSON.stringify(r.body.errors));
});

test('s11_trust_list_rollback_survives_restart_and_gaps_walk_history', () => {
  const w = createWorld(); const store = new Map();
  const ts = () => new TrustState({ trust: w.policy().trust, net: w.net, clock: w.clock, store });
  ts().refresh();
  w.tlA.publish(w.listA()); w.tlA.publish(w.listA()); // sequence 3: a gap of two from the stored 1
  assert.deepEqual(ts().refresh(), [], 'history versions 2 and 3 chain correctly');
  w.tlA.served = w.tlA.history[0];
  assert.deepEqual(ts().refresh(), ['OATP-TL-ROLLBACK'], 'a restarted verifier still refuses the older list');
  w.tlA.served = null;
  w.tlA.publish(w.listA()); w.tlA.publish(w.listA(), { previous: 'A'.repeat(43) });
  w.net.route(w.tlA.origin, `${w.tlA.path}/history/4.jws`, () => ({ status: 200, body: w.tlA.history[0] })); // history tampered
  assert.deepEqual(ts().refresh(), ['OATP-TL-ROLLBACK']);
});

test('s12_expired_status_token_is_unavailable', () => {
  const w = createWorld();
  const old = w.platformDI.statusToken();
  w.clock.advance(2 * DAY);
  w.shop({ mode: 'enforce' });
  w.net.route(w.platformDI.origin, '/status/1', () => ({ status: 200, body: old }));
  const a = w.platformAgent();
  const r = checkout(a, SHOP, quote(a, SHOP, [{ sku: 'mug', qty: 1 }]), 'pay', { force: true });
  assert.ok(r.body.errors.includes('OATP-STATUS-UNAVAILABLE'), JSON.stringify(r.body.errors));
});

test('s13_alg_must_match_key', () => {
  const w = createWorld();
  w.shop({ signature: { ...w.policy().signature, algorithms: ['ed25519', 'ecdsa-p256-sha256'] } });
  const op = new Operator(w.env, 'https://ec-agent.example'); const k = genKey('es256'); op.dirKeys.push(k.jwk);
  const a = new Agent({ env: w.env, operator: op, signer: { key: k }, transport: w.env.transport });
  assert.ok(a.request({ origin: SHOP, path: '/products', sign: { alg: 'ed25519' } }).result.errors.includes('OATP-SIG-ALG'));
  assert.equal(a.request({ origin: SHOP, path: '/products', sign: { alg: 'ecdsa-p256-sha256' } }).result.decision, 'accept');
});

test('s14_operator_credential_with_empty_cnf_pins_nothing', () => {
  const w = createWorld(); w.shop({ mode: 'enforce', actions: strictPay });
  const a = w.platformAgent({ aoc: issueOperatorCredential(w.idpOne, { sub: w.platform.origin, cnf: {} }) });
  a.signer = { key: w.platform.requestKey }; a.signer.aic = undefined;
  const r = a.request({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: quote(a, SHOP, [{ sku: 'mug', qty: 1 }]).basket_id }, action: 'pay', force: true });
  assert.ok(r.body.errors.includes('OATP-CRED-BINDING'), JSON.stringify(r.body.errors));
});

test('s16_get_routes_for_strict_actions_need_a_nonce', () => {
  const w = createWorld(); const shop = w.shop({ mode: 'enforce' });
  shop.verifier.routes = [{ method: 'GET', path_prefix: '/bookings/confirm', action: 'book' }, ...shop.verifier.routes];
  const a = w.platformAgent();
  const r = shop.verifier.verify(a.prepare({ origin: SHOP, path: '/bookings/confirm', action: 'book', sign: { noNonce: true }, force: true }));
  assert.ok(r.errors.includes('OATP-SIG-NONCE-MISSING'));
});

test('s17_special_purpose_addresses_and_aaaa_are_blocked', () => {
  for (const ip of ['198.18.0.1', '192.0.0.8', '64:ff9b::a00:1', '2002:a00:1::', 'ff02::1', '::ffff:10.0.0.1', 'fd00::1']) assert.ok(isBlockedAddress(ip), ip);
  for (const ip of ['203.0.113.5', '2001:db8::1']) assert.ok(!isBlockedAddress(ip), ip);
  const w = createWorld(); w.dns.set('dual.example', 'A', '203.0.113.9'); w.dns.set('dual.example', 'AAAA', 'fd00::5');
  assert.throws(() => w.net.fetch('https://dual.example/x'), /blocked-address/);
});
