// Group D: Delegation Credentials and the owner.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createWorld, quote, checkout, SHOP, OTHER_SHOP, MandateViolation, genKey, issueDelegation, present } from './helpers.mjs';

const enforce = (w, extra = {}) => w.shop({ mode: 'enforce', ...extra });

test('delegation_missing_for_order_rejected', () => {
  const w = createWorld(); enforce(w);
  const a = w.platformAgent(); a.creds.adcs = [];
  const b = quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]);
  assert.throws(() => checkout(a, SHOP, b, 'order'), (e) => e.code === 'no-mandate');
  const r = checkout(a, SHOP, b, 'order', { force: true });
  assert.deepEqual(r.body.errors, ['OATP-DEL-MISSING', 'OATP-OWNER-ASSURANCE']);
});

test('delegation_wrong_audience_rejected', () => {
  const w = createWorld(); enforce(w);
  const a = w.platformAgent({ origins: [OTHER_SHOP] });
  const b = quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]);
  const r = checkout(a, SHOP, b, 'pay', { force: true, creds: [a.signer.aic, present(a.creds.aoc), present(a.creds.adcs[0]), present(a.creds.saa)] });
  assert.equal(r.status, 403);
  assert.deepEqual(r.body.errors, ['OATP-DEL-AUDIENCE', 'OATP-OWNER-ASSURANCE']);
});

test('delegation_action_not_permitted_rejected', () => {
  const w = createWorld(); enforce(w);
  const a = w.platformAgent({ actions: ['read', 'quote'] });
  const b = quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]);
  assert.throws(() => checkout(a, SHOP, b), (e) => e.code === 'not-permitted');
  const r = checkout(a, SHOP, b, 'pay', { force: true });
  assert.deepEqual(r.body.errors, ['OATP-DEL-ACTION', 'OATP-OWNER-ASSURANCE']);
});

test('delegation_amount_over_per_transaction_cap_rejected', () => {
  const w = createWorld(); enforce(w);
  const a = w.platformAgent({ perTx: '50.00' });
  const b = quote(a, SHOP, [{ sku: 'toaster', qty: 1 }]); // GBP 80
  assert.throws(() => checkout(a, SHOP, b), (e) => e.code === 'over-per-transaction');
  const r = checkout(a, SHOP, b, 'pay', { force: true });
  assert.deepEqual(r.body.errors, ['OATP-DEL-AMOUNT', 'OATP-OWNER-ASSURANCE']);
});

test('delegation_amount_taken_from_merchant_cart_not_agent', () => {
  const w = createWorld(); const shop = enforce(w);
  const a = w.platformAgent({ perTx: '50.00' });
  const b = quote(a, SHOP, [{ sku: 'blender', qty: 1 }]); // GBP 95
  // The agent claims GBP 10, so its own guard passes; the merchant uses its own basket.
  const r = checkout(a, SHOP, b, 'pay', { amount: { currency: 'GBP', value: '10.00' }, body: { declared_amount: { currency: 'GBP', value: '10.00' } } });
  assert.equal(r.status, 403);
  assert.ok(r.body.errors.includes('OATP-DEL-AMOUNT'));
  assert.equal(shop.payments.length, 0);
});

test('delegation_total_cap_enforced_across_requests', () => {
  const w = createWorld(); const shop = enforce(w);
  const a = w.platformAgent({ perTx: '120.00', total: '200.00' });
  const baskets = [1, 2, 3].map(() => quote(a, SHOP, [{ sku: 'toaster', qty: 1 }])); // GBP 80 each
  assert.equal(checkout(a, SHOP, baskets[0], 'order').status, 200);
  assert.equal(checkout(a, SHOP, baskets[1], 'order').status, 200);
  assert.throws(() => checkout(a, SHOP, baskets[2], 'order'), (e) => e.code === 'over-total', 'the agent stops first (C2)');
  const r = checkout(a, SHOP, baskets[2], 'order', { force: true });
  assert.equal(r.status, 403);
  assert.deepEqual(r.body.errors, ['OATP-DEL-TOTAL', 'OATP-OWNER-ASSURANCE']);
  // Paying an order already counted does not count twice.
  assert.equal(checkout(a, SHOP, baskets[0], 'pay').status, 200);
  assert.equal(shop.orders.size, 2);
});

test('delegation_currency_mismatch_rejected', () => {
  const w = createWorld(); enforce(w);
  const a = w.platformAgent();
  a.creds.adcs = [issueDelegation(w.platformDI, { agentJkt: a.signer.key.jkt, principalRef: 'P-0001', locations: [SHOP], actions: ['pay'], perTx: '120.00', currency: 'EUR' })];
  const b = quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]);
  assert.throws(() => checkout(a, SHOP, b), (e) => e.code === 'currency');
  const r = checkout(a, SHOP, b, 'pay', { force: true });
  assert.deepEqual(r.body.errors, ['OATP-DEL-CURRENCY', 'OATP-OWNER-ASSURANCE']);
});

test('delegation_bound_to_other_key_rejected', () => {
  const w = createWorld(); enforce(w);
  const a = w.platformAgent();
  a.creds.adcs = [issueDelegation(w.platformDI, { agentJkt: genKey().jkt, principalRef: 'P-0001', locations: [SHOP], actions: ['pay'], perTx: '120.00' })];
  const b = quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]);
  const r = checkout(a, SHOP, b);
  assert.deepEqual(r.body.errors, ['OATP-CRED-BINDING', 'OATP-DEL-MISSING', 'OATP-OWNER-ASSURANCE']);
});

test('delegation_without_cnf_rejected', () => {
  const w = createWorld(); enforce(w);
  const a = w.platformAgent();
  a.creds.adcs = [issueDelegation(w.platformDI, { agentJkt: a.signer.key.jkt, principalRef: 'P-0001', locations: [SHOP], actions: ['pay'], perTx: '120.00', cnf: false })];
  const b = quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]);
  const r = checkout(a, SHOP, b);
  assert.deepEqual(r.body.errors, ['OATP-CRED-MALFORMED', 'OATP-DEL-MISSING', 'OATP-OWNER-ASSURANCE'], 'bearer mandates refused');
});

test('delegation_principal_signed_with_identity_credential_accepted', () => {
  const w = createWorld(); enforce(w);
  const a = w.homeAgent();
  const r = a.request({ origin: SHOP, method: 'POST', path: '/bookings', body: { slot: 'wed' }, action: 'book' });
  assert.equal(r.status, 200);
  assert.deepEqual(r.result.errors, []);
  assert.equal(r.result.answers.q3_owner.mode, 'principal-signed');
  assert.equal(r.result.answers.q3_owner.issuer, 'https://wallet-one.example');
  assert.equal(r.result.answers.q3_owner.assurance, 'ial2', "from the identity issuer's trust-list level");
});

test('delegation_principal_signed_without_identity_credential_rejected', () => {
  const w = createWorld(); enforce(w);
  const a = w.homeAgent();
  a.creds.identity = undefined;
  const r = a.request({ origin: SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book' });
  assert.equal(r.status, 403);
  assert.deepEqual(r.body.errors, ['OATP-DEL-CHAIN', 'OATP-OWNER-ASSURANCE']);
  // An identity credential bound to a different key does not complete the chain either.
  const b = w.homeAgent({ principalRef: 'P-0009' });
  b.creds.identity = w.homeAgent({ principalRef: 'P-0010' }).creds.identity;
  assert.deepEqual(b.request({ origin: SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book' }).body.errors, ['OATP-DEL-CHAIN', 'OATP-OWNER-ASSURANCE']);
});

test('delegation_principal_signed_over_24h_rejected', () => {
  const w = createWorld(); enforce(w);
  const a = w.homeAgent();
  a.creds.adcs = [a.principal.delegate({ agentJkt: a.signer.key.jkt, locations: [SHOP], actions: ['book'], lifetime: 2 * 86400 })];
  const r = a.request({ origin: SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book' });
  assert.deepEqual(r.body.errors, ['OATP-CRED-LIFETIME', 'OATP-DEL-MISSING', 'OATP-OWNER-ASSURANCE']);
});

test('owner_assurance_capped_by_trust_list_level', () => {
  const w = createWorld();
  enforce(w, { actions: { pay: { requirements: { owner_assurance: 'ial3' }, on_fail: 'reject' } } });
  const a = w.platformAgent({ assurance: 'ial3' }); // the platform is listed as delegation-issuer with max_level 2
  const b = quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]);
  const r = checkout(a, SHOP, b);
  assert.equal(r.result.ial, 'ial2');
  assert.equal(r.result.answers.q3_owner.assurance, 'ial2');
  assert.deepEqual(r.body.errors, ['OATP-OWNER-ASSURANCE']);
});
