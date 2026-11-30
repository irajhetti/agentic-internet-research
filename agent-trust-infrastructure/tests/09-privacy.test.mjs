// Group H: privacy and minimal disclosure.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createWorld, quote, checkout, SHOP, OTHER_SHOP, disclosedClaims } from './helpers.mjs';

test('agent_discloses_no_more_than_policy_ceiling', () => {
  const w = createWorld();
  w.shop({ mode: 'enforce' }); // ceiling: no operator claims, principal pairwise_id
  const a = w.platformAgent();
  const b = quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]);
  const req = a.prepare({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: b.basket_id }, action: 'pay', amount: b.total });
  const d = disclosedClaims(req.headers['agent-credential']);
  assert.deepEqual(d.map((x) => x.vct), ['oatp:instance:0.1', 'oatp:operator:0.1', 'oatp:delegation:0.1', 'oatp:assessment:0.1']);
  assert.deepEqual(d.find((x) => x.vct === 'oatp:operator:0.1').names, []);
  assert.deepEqual(d.find((x) => x.vct === 'oatp:delegation:0.1').names, ['pairwise_id']);
  // A read sends only the instance credential (nothing the requirements do not need).
  const rd = a.prepare({ origin: SHOP, path: '/products' });
  assert.deepEqual(disclosedClaims(rd.headers['agent-credential']).map((x) => x.vct), ['oatp:instance:0.1']);
  // Mode B identity credential: no optional disclosures at all.
  const h = w.homeAgent();
  const hb = h.prepare({ origin: SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book' });
  assert.deepEqual(disclosedClaims(hb.headers['agent-credential']).find((x) => x.vct === 'urn:example:pid:test').names, []);
  // A site that lists legal_name in its published ceiling gets it.
  w.merchants.get(SHOP).setPolicy(w.policy({ mode: 'enforce', disclosure: { operator_claims: ['legal_name'], principal_claims: [] } }));
  const a2 = w.platformAgent();
  const req2 = a2.prepare({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: b.basket_id }, action: 'pay', amount: b.total });
  const d2 = disclosedClaims(req2.headers['agent-credential']);
  assert.deepEqual(d2.find((x) => x.vct === 'oatp:operator:0.1').names, ['legal_name']);
  assert.deepEqual(d2.find((x) => x.vct === 'oatp:delegation:0.1').names, []);
});

test('agent_refuses_disclosure_to_other_origin', () => {
  const w = createWorld();
  w.shop({ mode: 'enforce' }); // shop.example's ceiling includes pairwise_id
  const other = w.shop({ mode: 'enforce', origin: OTHER_SHOP, disclosure: {} }, OTHER_SHOP);
  const a = w.platformAgent({ origins: [SHOP, OTHER_SHOP] });
  a.policyFor(SHOP); // the agent has read shop.example's policy
  const req = a.prepare({ origin: OTHER_SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book' });
  const names = disclosedClaims(req.headers['agent-credential']).flatMap((x) => x.names);
  assert.ok(!names.includes('pairwise_id'), "shop.example's ceiling is not used for other-shop.example");
  // A document served by other-shop.example that claims to be shop.example's policy is not accepted.
  other.policyBytes = Buffer.from(JSON.stringify(w.policy({ origin: SHOP })));
  w.dns.set('_agent-policy.other-shop.example', 'TXT', ['v=OATP1; u=https://other-shop.example/.well-known/agent-acceptance-policy']);
  const b = w.platformAgent({ origins: [OTHER_SHOP] });
  assert.equal(b.policyFor(OTHER_SHOP).policy, null);
  assert.deepEqual(b.ceiling(OTHER_SHOP), {});
});

test('verifier_result_omits_undisclosed_claims', () => {
  const w = createWorld();
  const shop = w.shop({ mode: 'enforce', disclosure: { operator_claims: [], principal_claims: [] } });
  const a = w.platformAgent();
  const r = checkout(a, SHOP, quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]));
  assert.equal(r.status, 200);
  const text = JSON.stringify(r.result);
  assert.ok(!text.includes('Example Agent Platform Ltd') && !text.includes('legal_name'));
  assert.ok(!text.includes('pairwise_id'));
  assert.ok(!text.includes(a.creds.adcs[0].payload.jti), 'jti never appears, only a short hash');
  shop.setPolicy(w.policy({ mode: 'enforce' }));
  const a2 = w.platformAgent();
  const r2 = checkout(a2, SHOP, quote(a2, SHOP, [{ sku: 'kettle', qty: 1 }]));
  assert.equal(r2.result.answers.q3_owner.pairwise_id, a2.creds.adcs[0].payload.principal.pairwise_id);
});

test('pairwise_id_differs_per_origin', () => {
  const w = createWorld();
  w.shop({ mode: 'enforce' });
  w.shop({ mode: 'enforce', origin: OTHER_SHOP }, OTHER_SHOP);
  const a = w.platformAgent({ origins: [SHOP, OTHER_SHOP] });
  const ids = [SHOP, OTHER_SHOP].map((o) => checkout(a, o, quote(a, o, [{ sku: 'mug', qty: 1 }])).result.answers.q3_owner.pairwise_id);
  assert.equal(ids.length, 2);
  assert.ok(ids[0] && ids[1]);
  assert.notEqual(ids[0], ids[1]);
  // Same principal and origin give the same id (stable per site), so a site can recognise a returning principal.
  assert.equal(w.platformDI.pairwise('P-0001', SHOP), ids[0]);
});
