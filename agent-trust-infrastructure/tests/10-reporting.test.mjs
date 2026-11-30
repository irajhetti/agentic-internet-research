// Group I: DMARC-style aggregate reports.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createWorld, quote, checkout, SHOP, validate, loadSchema } from './helpers.mjs';

function traffic() {
  const w = createWorld();
  const shop = w.shop({ mode: 'report' });
  const p = w.platformAgent();
  const h = w.homeAgent();
  for (let i = 0; i < 6; i++) p.request({ origin: SHOP, path: '/products' });
  const b = quote(p, SHOP, [{ sku: 'kettle', qty: 1 }]);
  checkout(p, SHOP, b);
  for (let i = 0; i < 3; i++) h.request({ origin: SHOP, path: '/products' });
  checkout(h, SHOP, quote(h, SHOP, [{ sku: 'mug', qty: 1 }]), 'order');
  // Report mode lets each unsigned pay through, so each needs its own basket (a paid basket is refused with 409).
  for (let i = 0; i < 5; i++) p.request({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: quote(p, SHOP, [{ sku: 'mug', qty: 1 }]).basket_id }, sign: false });
  return { w, shop, p, h };
}

test('report_contains_counts_only', () => {
  const { shop, p } = traffic();
  const rep = shop.verifier.report({ k: 1 });
  const text = JSON.stringify(rep);
  for (const bad of ['/products', '/checkout', 'shop.example/', '203.0.113', p.signer.key.jkt, p.creds.adcs[0].payload.jti, p.creds.adcs[0].payload.principal.pairwise_id, 'nonce', 'idx', 'eyJ']) assert.ok(!text.includes(bad), bad);
  const allowed = new Set(['operator_id', 'agent_id', 'action', 'mode', 'result', 'count', 'errors', 'observed']);
  for (const r of rep.records) for (const k of Object.keys(r)) assert.ok(allowed.has(k), k);
  assert.ok(rep.records.every((r) => Number.isInteger(r.count)));
});

test('report_folds_rows_below_k_threshold', () => {
  const { shop } = traffic();
  const rep = shop.verifier.report(); // k = 5
  const ops = rep.records.map((r) => r.operator_id);
  assert.ok(ops.includes('https://agents.platform.example'), 'six platform reads stay a row');
  assert.ok(ops.includes('unsigned'), 'five unsigned pays stay a row');
  assert.ok(!ops.includes('https://home-agent.example'), 'three home-agent reads are folded');
  assert.ok(ops.includes('other'));
  assert.ok(rep.records.every((r) => r.count >= 5 || r.operator_id === 'other'));
  const total = rep.records.reduce((a, r) => a + r.count, 0);
  assert.equal(total, shop.audit.length, 'no request lost by folding');
  // The per-operator copy (send_to_operators) folds the same way.
  const mine = shop.verifier.report({ operator: 'https://home-agent.example' });
  assert.ok(mine.records.every((r) => r.operator_id === 'other'));
});

test('report_validates_against_schema', () => {
  const { shop } = traffic();
  const schema = loadSchema('aggregate-report');
  for (const rep of [shop.verifier.report(), shop.verifier.report({ k: 1 }), shop.verifier.report({ operator: 'https://agents.platform.example' })]) {
    assert.deepEqual(validate(schema, rep), []);
  }
  assert.ok(validate(schema, { ...shop.verifier.report(), extra: 1 }).length > 0, 'schema is closed');
});
