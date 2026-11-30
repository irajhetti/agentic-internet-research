// Group E: status lists and maximum lifetimes.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createWorld, quote, checkout, SHOP, issueDelegation } from './helpers.mjs';

test('status_revoked_delegation_rejected', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' });
  const a = w.platformAgent(); // 7-day mandate, so it carries status
  const b = quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]);
  assert.equal(checkout(a, SHOP, b, 'order').status, 200);
  w.platformDI.revoke(a.creds.adcs[0].idx);
  w.clock.advance(301); // the issuer's status list ttl is 300 s, below the policy's 900 s cap
  const b2 = quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]);
  const r = checkout(a, SHOP, b2, 'order');
  assert.equal(r.status, 403);
  assert.deepEqual(r.body.errors, ['OATP-CRED-REVOKED', 'OATP-DEL-MISSING', 'OATP-OWNER-ASSURANCE']);
});

test('status_unavailable_pay_fails_closed', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' });
  const a = w.platformAgent();
  w.platformDI.statusUp = false;
  const b = quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]);
  const r = checkout(a, SHOP, b);
  assert.equal(r.status, 403);
  assert.equal(r.result.decision, 'reject');
  assert.deepEqual(r.body.errors, ['OATP-STATUS-UNAVAILABLE', 'OATP-DEL-MISSING', 'OATP-OWNER-ASSURANCE']);
});

test('status_unavailable_book_accepts_and_reports', () => {
  const w = createWorld(); const shop = w.shop({ mode: 'enforce' });
  const a = w.platformAgent();
  w.platformDI.statusUp = false;
  const r = a.request({ origin: SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book' });
  assert.equal(r.status, 200);
  assert.equal(r.result.decision, 'accept');
  assert.deepEqual(r.result.errors, ['OATP-STATUS-UNAVAILABLE']);
  assert.deepEqual(r.result.answers.q7_valid.status_unavailable, ['adc']);
  assert.equal(shop.verifier.report({ k: 1 }).records[0].errors['OATP-STATUS-UNAVAILABLE'], 1);
});

test('short_lived_credential_needs_no_status', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' });
  const a = w.platformAgent({ adcLifetime: 12 * 3600 });
  assert.equal(a.creds.adcs[0].payload.status, undefined);
  w.platformDI.statusUp = false; // irrelevant to a mandate with no status
  const b = quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]);
  const r = checkout(a, SHOP, b);
  assert.equal(r.status, 200);
  assert.deepEqual(r.result.errors, []);
  // A mandate longer than 24 h without status is malformed.
  const long = w.platformAgent();
  long.creds.adcs = [issueDelegation(w.platformDI, { agentJkt: long.signer.key.jkt, principalRef: 'P-0001', locations: [SHOP], actions: ['quote', 'pay'], perTx: '120.00', lifetime: 2 * 86400, status: false })];
  const r2 = checkout(long, SHOP, quote(long, SHOP, [{ sku: 'mug', qty: 1 }]));
  assert.ok(r2.body.errors.includes('OATP-CRED-MALFORMED'));
});

test('credential_lifetime_over_type_maximum_rejected', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' });
  const a = w.platformAgent({ adcLifetime: 31 * 86400 });
  const b = quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]);
  const r = checkout(a, SHOP, b);
  assert.deepEqual(r.body.errors, ['OATP-CRED-LIFETIME', 'OATP-DEL-MISSING', 'OATP-OWNER-ASSURANCE']);
});
