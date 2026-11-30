// Group G: trust lists, federation rules and staged distrust.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createWorld, quote, checkout, SHOP, genKey, jwsSign, issueOperatorCredential } from './helpers.mjs';

const strictPay = { pay: { requirements: { operator_assurance: 2 }, on_fail: 'reject' } };
const pay = (a) => checkout(a, SHOP, quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]));
const aocFrom = (w, issuer, extra = {}) => issueOperatorCredential(issuer, { sub: w.platform.origin, ...extra });

test('trust_list_bad_signature_ignored', () => {
  const w = createWorld();
  const shop = w.shop({ mode: 'enforce', actions: strictPay });
  const evil = genKey();
  // An attacker serves a list (removing idpOne) signed by a key that is not pinned.
  w.tlA.served = jwsSign({ typ: 'oatp-tl+jwt', jwk: evil.jwk }, { oatp_trust_list: '0.1', list_id: w.tlA.url, list_operator: { name: 'x', uri: 'https://x.example', contact: 'mailto:x@x.example' }, sequence: 9, issued_at: '2026-11-30T12:00:00Z', next_update: '2026-12-07T12:00:00Z', inclusion_policy_uri: 'https://x.example', entries: [] }, evil);
  assert.deepEqual(shop.verifier.trust.refresh(), ['OATP-TL-SIGNATURE']);
  assert.equal(shop.verifier.trust.lists.get(w.tlA.url).payload.sequence, 1, 'previous copy kept');
  assert.equal(pay(w.platformAgent()).status, 200);
});

test('trust_list_rollback_rejected', () => {
  const w = createWorld();
  const shop = w.shop({ mode: 'enforce' });
  w.tlA.publish(w.listA());
  assert.deepEqual(shop.verifier.trust.refresh(), []);
  w.tlA.served = w.tlA.history[0]; // an old, validly signed copy
  assert.deepEqual(shop.verifier.trust.refresh(), ['OATP-TL-ROLLBACK']);
  w.tlA.publish(w.listA(), { previous: 'A'.repeat(43) }); // sequence 3 with a broken hash chain
  assert.deepEqual(shop.verifier.trust.refresh(), ['OATP-TL-ROLLBACK']);
  assert.equal(shop.verifier.trust.lists.get(w.tlA.url).payload.sequence, 2);
});

test('trust_list_staged_distrust_by_issue_date', () => {
  const w = createWorld();
  const early = aocFrom(w, w.idpOne); // issued and logged now
  w.clock.advance(7200);
  const T = new Date((w.clock.now() - 3600) * 1000).toISOString().replace('.000Z', 'Z');
  w.tlA.publish(w.listA().map((e) => (e.issuer === w.idpOne.origin ? { ...e, distrust_issued_after: T } : e)));
  w.shop({ mode: 'enforce', actions: strictPay });
  const before = w.platformAgent({ aoc: early });
  const after = w.platformAgent({ aoc: aocFrom(w, w.idpOne) });
  assert.equal(pay(before).status, 200, 'credentials issued and logged before T stay valid');
  const r = pay(after);
  assert.deepEqual(r.body.errors, ['OATP-CRED-DISTRUSTED', 'OATP-OP-ASSURANCE', 'OATP-ACCT-MISSING']);
  // A rogue issuer key backdates iat below T: the credential is not in the log before T, so it is refused.
  const backdated = w.platformAgent({ aoc: aocFrom(w, w.idpOne, { iat: w.clock.now() - 86400 }) });
  assert.deepEqual(pay(backdated).body.errors, ['OATP-CRED-DISTRUSTED', 'OATP-OP-ASSURANCE', 'OATP-ACCT-MISSING']);
});

test('trust_list_distrust_veto_across_lists', () => {
  const w = createWorld();
  const shop = w.shop({ mode: 'enforce', actions: strictPay });
  // revoked-idp is distrusted on list A and still active on list B.
  const a = w.platformAgent({ aoc: aocFrom(w, w.revokedIdp) });
  assert.deepEqual(pay(a).body.errors, ['OATP-CRED-DISTRUSTED', 'OATP-OP-ASSURANCE', 'OATP-ACCT-MISSING']);
  const p = w.policy({ mode: 'enforce', actions: strictPay });
  p.trust.distrust_veto = false;
  shop.setPolicy(p);
  shop.verifier.trust = new (shop.verifier.trust.constructor)({ trust: p.trust, net: w.net, clock: w.clock });
  shop.verifier.trust.refresh();
  assert.equal(pay(a).status, 200, 'without the veto, list B alone is enough');
});

test('trust_list_stale_beyond_grace_dropped', () => {
  const w = createWorld();
  const shop = w.shop({ mode: 'enforce' });
  w.clock.advance(15 * 86400); // next_update (7 d) + grace (7 d) passed for list B, which is not republished
  w.tlA.publish(w.listA());
  shop.verifier.trust.refresh();
  const a = w.homeAgent(); // its identity issuer is listed only on B
  const r = a.request({ origin: SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book' });
  assert.ok(shop.verifier.trust.alerts.some((x) => x.code === 'OATP-TL-STALE' && x.url === w.tlB.url));
  assert.deepEqual(r.body.errors, ['OATP-CRED-ISSUER-UNTRUSTED', 'OATP-DEL-CHAIN', 'OATP-OWNER-ASSURANCE']);
});

test('trust_list_min_lists_two_requires_both', () => {
  const w = createWorld();
  const p = w.policy({ mode: 'enforce', actions: strictPay });
  p.trust.min_lists = 2;
  w.shop(p);
  // idp-one is on both lists; idp-two (max_level 3) only on B; the platform's delegation issuer only on A.
  const both = w.platformAgent({ aoc: aocFrom(w, w.idpOne) });
  const r1 = pay(both);
  assert.equal(r1.result.oal, 2);
  assert.ok(r1.result.errors.includes('OATP-CRED-ISSUER-UNTRUSTED'), 'mandate issuer on one list only');
  const one = w.platformAgent({ aoc: aocFrom(w, w.idpTwo, { assurance: 3 }) });
  const r2 = pay(one);
  assert.equal(r2.result.oal, 1);
  assert.ok(r2.body.errors.includes('OATP-OP-ASSURANCE'));
});
