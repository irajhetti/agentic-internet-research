// Group A: Agent Acceptance Policy.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createWorld, quote, checkout, SHOP, discoverPolicy, effectiveRequirements, validatePolicy, BASELINE, disclosedClaims } from './helpers.mjs';

test('policy_txt_record_points_to_well_known', () => {
  const w = createWorld();
  w.shop();
  const [txt] = w.dns.resolveTxt('_agent-policy.shop.example');
  assert.match(txt, /^v=OATP1; u=https:\/\/shop\.example\/\.well-known\/agent-acceptance-policy; h=[A-Za-z0-9_-]{43}$/);
  const d = discoverPolicy({ dns: w.dns, net: w.net, host: 'shop.example', now: w.clock.now() });
  assert.equal(d.source, 'dns');
  assert.equal(d.pinned, true);
  assert.equal(d.policy.domain, 'shop.example');
  assert.ok(w.net.log.some((l) => l.url === 'https://shop.example/.well-known/agent-acceptance-policy' && l.outcome === 200));
});

test('policy_digest_pin_mismatch_is_ignored_by_agent', () => {
  const w = createWorld();
  const shop = w.shop();
  // Web-only compromise: the served document now asks for more disclosure, DNS is unchanged.
  const planted = w.policy({ disclosure: { operator_claims: ['legal_name', 'registration'], principal_claims: ['pairwise_id'] } });
  shop.policyBytes = Buffer.from(JSON.stringify(planted));
  const d = discoverPolicy({ dns: w.dns, net: w.net, host: 'shop.example', now: w.clock.now() });
  assert.equal(d.policy, null);
  assert.equal(d.reason, 'digest-mismatch');
  const agent = w.platformAgent();
  const req = agent.prepare({ origin: SHOP, method: 'POST', path: '/checkout/order', body: { basket_id: 'x' }, action: 'order', force: true });
  const names = disclosedClaims(req.headers['agent-credential']).flatMap((c) => c.names);
  assert.ok(!names.includes('legal_name') && !names.includes('registration') && !names.includes('pairwise_id'), 'absent policy: nothing optional disclosed');
});

test('policy_schema_rejects_unknown_action', () => {
  const w = createWorld();
  const good = w.policy();
  assert.deepEqual(validatePolicy(good), []);
  const badAction = w.policy({ actions: { refund: { requirements: {} } } });
  assert.ok(validatePolicy(badAction).length > 0);
  const badMember = { ...good, allow_everything: true };
  assert.ok(validatePolicy(badMember).length > 0);
  const badField = w.policy({ actions: { pay: { requirements: { trust_me: true } } } });
  assert.ok(validatePolicy(badField).length > 0);
  const shop = w.shop({ mode: 'enforce' });
  assert.equal(shop.setPolicy(badAction), false);
  assert.equal(shop.verifier.policy.mode, 'enforce', 'last valid policy kept');
});

test('policy_report_mode_never_blocks', () => {
  const w = createWorld();
  const shop = w.shop({ mode: 'report' });
  const agent = w.platformAgent({ perTx: '10.00' });
  const b = quote(agent, SHOP, [{ sku: 'blender', qty: 1 }]);
  const b2 = quote(agent, SHOP, [{ sku: 'blender', qty: 1 }]); // b is paid by the first request
  const responses = [
    agent.request({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: b.basket_id }, sign: false }),
    checkout(agent, SHOP, b2, 'pay', { force: true }),
    agent.request({ origin: SHOP, path: '/products', sign: { tag: 'web-bot-auth', authority: 'evil.example' } }),
  ];
  for (const r of responses) {
    assert.equal(r.status, 200);
    assert.equal(r.result.decision, 'would-reject');
    assert.ok(r.result.blocking.length > 0);
  }
  assert.equal(shop.audit.filter((a) => a.decision === 'would-reject').length, 3);
});

test('policy_tier_raises_requirements_above_volume', () => {
  const w = createWorld();
  // The spec example tier: 5,000 requests a day from one operator makes reads need a signature.
  // Here the tier also asks for operator assurance 2, so the effect is visible on a signed request too.
  const tiers = [{ min_requests_per_day: 5000, actions: { read: { requirements: { signature: 'required', operator_assurance: 2 }, on_fail: 'challenge' } } }];
  const shop = w.shop({ mode: 'enforce', tiers });
  const agent = w.homeAgent();
  let r;
  for (let i = 1; i <= 5000; i++) {
    r = agent.request({ origin: SHOP, path: '/products' });
    if (i === 1) assert.equal(r.result.required.signature, 'optional');
  }
  assert.equal(r.result.decision, 'accept', 'request 5,000 still under the tier');
  r = agent.request({ origin: SHOP, path: '/products' });
  assert.equal(r.result.required.signature, 'required');
  assert.equal(r.result.decision, 'challenge');
  assert.deepEqual(r.body.errors, ['OATP-OP-ASSURANCE']);
  // Tiers only ever raise: a tier asking for less than the base rule changes nothing.
  const R = effectiveRequirements({ actions: { pay: { requirements: {} } }, tiers: [{ min_requests_per_day: 1, actions: { pay: { requirements: { signature: 'none', operator_assurance: 0, owner_assurance: 'none' }, on_fail: 'allow-and-report' } } }] }, 'pay', 10);
  assert.equal(R.signature, 'required');
  assert.equal(R.owner_assurance, 'ial2');
  assert.equal(R.on_fail, 'reject');
  assert.equal(shop.verifier.volume.get('home-agent.example').length, 5001, 'volume is counted per registrable domain');
});

test('policy_action_from_route_not_agent', () => {
  const w = createWorld();
  w.shop({ mode: 'enforce' });
  const agent = w.platformAgent();
  const b = quote(agent, SHOP, [{ sku: 'mug', qty: 1 }]);
  const r = agent.request({ origin: SHOP, method: 'POST', path: '/checkout/pay?action=read', body: { basket_id: b.basket_id, action: 'read' }, headers: { 'x-oatp-action': 'read' }, sign: false });
  assert.equal(r.result.action, 'pay');
  assert.ok(r.body.errors.includes('OATP-SIG-MISSING'));
  // Unclassified routes: GET -> read, anything else -> pay (the strictest action).
  const v = w.merchants.get(SHOP).verifier;
  assert.equal(v.classify({ method: 'GET', url: '/unknown' }), 'read');
  assert.equal(v.classify({ method: 'DELETE', url: '/unknown' }), 'pay');
  // Path tricks a framework router would normalise still classify as pay.
  for (const url of ['/checkout//pay', '/checkout/%70ay', '/Checkout/PAY', '/checkout/pay;x=1', '/basket/../checkout/pay', '/checkout/%zz']) assert.equal(v.classify({ method: 'POST', url }), 'pay', url);
});

test('policy_baseline_fills_missing_fields', () => {
  const policy = { actions: { pay: { requirements: { max_amount: { currency: 'GBP', value: '50' } } } } };
  const R = effectiveRequirements(policy, 'pay');
  const { max_amount, on_fail, ...rest } = R;
  assert.deepEqual(rest, BASELINE.pay);
  assert.equal(on_fail, 'reject');
  assert.deepEqual(max_amount, { currency: 'GBP', value: '50' });
  const book = effectiveRequirements(policy, 'book');
  assert.equal(book.on_fail, 'challenge');
  assert.equal(book.owner_assurance, 'ial1');
  // owner_assurance above none implies delegation required
  assert.equal(effectiveRequirements({ actions: { read: { requirements: { owner_assurance: 'ial1' } } } }, 'read').delegation, 'required');
  const w = createWorld();
  const shop = w.shop({ mode: 'enforce', actions: { read: { requirements: {} } }, replaceActions: true });
  const r = w.homeAgent().request({ origin: SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book', sign: false });
  assert.equal(r.result.required.signature, 'required');
  assert.equal(r.result.decision, 'challenge');
  assert.equal(shop.verifier.policy.actions.book, undefined);
});

test('policy_max_amount_applies_even_if_delegation_allows_more', () => {
  const w = createWorld();
  w.shop({ mode: 'enforce' }); // small-shop: pay capped at GBP 250
  const agent = w.platformAgent({ perTx: '1000.00', total: '2000.00' });
  const b = quote(agent, SHOP, [{ sku: 'television', qty: 1 }]); // GBP 300
  assert.throws(() => checkout(agent, SHOP, b, 'pay'), /site caps pay/);
  const r = checkout(agent, SHOP, b, 'pay', { force: true });
  assert.equal(r.status, 403);
  assert.deepEqual(r.body.errors, ['OATP-POLICY-AMOUNT']);
});

test('problem_details_on_reject_and_challenge', () => {
  const w = createWorld();
  w.shop({ mode: 'enforce' });
  const agent = w.homeAgent();
  const b = quote(agent, SHOP, [{ sku: 'mug', qty: 1 }]);
  const reject = agent.request({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: b.basket_id }, sign: false });
  assert.equal(reject.status, 403);
  assert.equal(reject.result.decision, 'reject');
  assert.equal(reject.headers['content-type'], 'application/problem+json');
  assert.equal(reject.body.type, 'urn:oatp:error:requirements-unmet');
  assert.equal(reject.body.status, 403);
  assert.ok(reject.body.errors.includes('OATP-SIG-MISSING'));
  assert.equal(reject.body.policy, 'https://shop.example/.well-known/agent-acceptance-policy');
  assert.match(reject.headers['accept-signature'], /^sig1=\("@method" "@authority" "@path" "signature-agent" "content-digest"\);tag="web-bot-auth";alg="ed25519"$/);
  const challenge = agent.request({ origin: SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book', sign: false });
  assert.equal(challenge.status, 403);
  assert.equal(challenge.result.decision, 'challenge');
  assert.ok(challenge.headers['accept-signature']);
  // The body names codes and requirements only; it never echoes credentials.
  const signed = checkout(agent, SHOP, b, 'pay');
  assert.equal(signed.status, 403);
  assert.ok(!JSON.stringify(signed.body).includes('eyJ'));
  assert.equal(signed.headers['accept-signature'], undefined);
});
