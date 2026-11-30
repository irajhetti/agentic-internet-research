// Group F: Security Assessment Attestations and accountability.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createWorld, quote, checkout, SHOP, Agent, issueAssessment, issueDelegation } from './helpers.mjs';

const payNeeds = (level) => ({ pay: { requirements: { assessment_level: level }, on_fail: 'reject' }, book: { requirements: { assessment_level: level }, on_fail: 'reject' } });
const pay = (a) => checkout(a, SHOP, quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]));

test('assessment_level_below_required_rejected', () => {
  const w = createWorld(); w.shop({ mode: 'enforce', actions: payNeeds(3) });
  const r = pay(w.platformAgent({ saaLevel: 2 }));
  assert.equal(r.result.asl, 2);
  assert.deepEqual(r.body.errors, ['OATP-ASSESS-LEVEL']);
});

test('assessment_expired_rejected', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' });
  const a = w.platformAgent();
  a.creds.saa = issueAssessment(w.labOne, { sub: w.platform.origin, agentId: a.agentId, name: 'platform-shopper', versions: '^2.4.0', level: 2, iat: w.clock.now() - 181 * 86400 });
  const r = pay(a);
  assert.deepEqual(r.body.errors, ['OATP-CRED-EXPIRED', 'OATP-ASSESS-MISSING']);
  // An expired assessment on a read is recorded but not blocking.
  const rd = a.request({ origin: SHOP, path: '/products', creds: [a.signer.aic, a.creds.saa.sdjwt] });
  assert.equal(rd.result.decision, 'accept');
  assert.deepEqual(rd.result.errors, ['OATP-CRED-EXPIRED']);
});

test('assessment_out_of_version_scope_rejected', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' });
  const a = w.platformAgent({ software: { name: 'platform-shopper', version: '3.0.0' } }); // assessed ^2.4.0
  const r = pay(a);
  assert.deepEqual(r.body.errors, ['OATP-ASSESS-SCOPE', 'OATP-ASSESS-MISSING']);
});

test('assessment_self_issued_capped_at_level_1', () => {
  const w = createWorld(); w.shop({ mode: 'enforce', actions: payNeeds(2) });
  const a = w.homeAgent();
  a.creds.saa = w.home.selfAssess({ agentId: a.agentId, name: 'open-agent', versions: '^1.3.0', level: 2 });
  const r = a.request({ origin: SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book' });
  assert.equal(r.result.asl, 1);
  assert.equal(r.result.answers.q5_assessment.independence, 'self');
  assert.deepEqual(r.body.errors, ['OATP-ASSESS-LEVEL']);
});

test('assessment_without_instance_credential_capped_at_level_1', () => {
  const w = createWorld(); w.shop({ mode: 'enforce', actions: payNeeds(2) });
  const p = w.platformAgent();
  const key = w.platform.requestKey; // a directory key, no AIC
  const a = new Agent({ env: w.env, operator: w.platform, signer: { key }, transport: w.env.transport, creds: {
    aoc: p.creds.aoc, saa: p.creds.saa,
    adcs: [issueDelegation(w.platformDI, { agentJkt: key.jkt, principalRef: 'P-0001', locations: [SHOP], actions: ['quote', 'pay'], perTx: '120.00' })],
  } });
  const r = pay(a);
  assert.equal(r.result.asl, 1, 'version cannot be checked without an AIC');
  assert.equal(r.result.answers.q1_agent.software, null);
  assert.deepEqual(r.body.errors, ['OATP-ASSESS-LEVEL']);
});

test('assessment_by_issuer_above_its_max_level_capped', () => {
  const w = createWorld();
  w.tlA.publish(w.listA().map((e) => (e.issuer === w.labOne.origin ? { ...e, roles: [{ role: 'assessor', max_level: 1 }] } : e)));
  w.shop({ mode: 'enforce', actions: payNeeds(2) });
  const r = pay(w.platformAgent({ saaLevel: 3 }));
  assert.equal(r.result.asl, 1);
  assert.deepEqual(r.body.errors, ['OATP-ASSESS-LEVEL']);
});

test('accountability_missing_rejected_for_order', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' });
  const a = w.platformAgent(); a.creds.aoc = undefined;
  const r = checkout(a, SHOP, quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]), 'order');
  assert.equal(r.status, 403);
  assert.deepEqual(r.body.errors, ['OATP-ACCT-MISSING']);
});
