// Group C: operator assurance and instance credentials.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createWorld, quote, checkout, SHOP, Agent, genKey, Operator, issueOperatorCredential, onboardOperator, present } from './helpers.mjs';

const strictPay = { requirements: { signature: 'required', operator_assurance: 2, owner_assurance: 'ial2', delegation: 'required', assessment_level: 1, accountability: true }, on_fail: 'reject' };
const read = (a) => a.request({ origin: SHOP, path: '/products' });

test('oal_domain_control_only_yields_level_1', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' });
  const r = read(w.homeAgent());
  assert.equal(r.result.oal, 1);
  assert.deepEqual(r.result.answers.q2_operator, { operator_id: 'https://home-agent.example', assurance: 1, jurisdiction: null });
});

test('oal_path_scoped_signature_agent_yields_level_0', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' });
  const reg = new Operator(w.env, 'https://registry.example', { dirPath: '/agents/bob' });
  const a = new Agent({ env: w.env, operator: reg, signer: { key: reg.requestKey }, transport: w.env.transport });
  const r = read(a);
  assert.equal(r.result.answers.q6_genuine.signature, 'valid', 'the key is verified');
  assert.equal(r.result.oal, 0, 'but there is no operator');
  assert.equal(r.result.answers.q2_operator, null);
  const bk = a.request({ origin: SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book', force: true });
  assert.ok(bk.body.errors.includes('OATP-OP-ASSURANCE'));
});

test('operator_credential_raises_to_level_2', () => {
  const w = createWorld(); w.shop({ mode: 'enforce', actions: { pay: strictPay } });
  const a = w.platformAgent();
  const b = quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]);
  const r = checkout(a, SHOP, b);
  assert.equal(r.status, 200);
  assert.equal(r.result.oal, 2);
  assert.equal(r.result.answers.q2_operator.jurisdiction, 'GB');
});

test('operator_credential_subject_mismatch_rejected', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' });
  const a = w.homeAgent();
  a.creds.aoc = w.platformAoc(); // someone else's credential
  const b = quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]);
  const r = checkout(a, SHOP, b, 'order');
  assert.deepEqual(r.body.errors, ['OATP-CRED-SUBJECT', 'OATP-ACCT-MISSING']);
  assert.equal(r.result.oal, 1);
});

test('operator_credential_untrusted_issuer_ignored', () => {
  const w = createWorld(); w.shop({ mode: 'enforce', actions: { pay: strictPay } });
  const a = w.platformAgent({ aoc: issueOperatorCredential(w.unlisted, { sub: w.platform.origin, assurance: 3 }) });
  const rd = a.request({ origin: SHOP, path: '/products', creds: [a.signer.aic, present(a.creds.aoc)] });
  assert.equal(rd.result.oal, 1, 'falls back to OAL 1');
  assert.equal(rd.result.decision, 'accept', 'a read did not need the AOC');
  assert.deepEqual(rd.result.errors, ['OATP-CRED-ISSUER-UNTRUSTED']);
  const b = quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]);
  const r = checkout(a, SHOP, b);
  assert.deepEqual(r.body.errors, ['OATP-CRED-ISSUER-UNTRUSTED', 'OATP-OP-ASSURANCE', 'OATP-ACCT-MISSING']);
});

test('operator_credential_key_pin_blocks_new_directory_key', () => {
  const w = createWorld(); w.shop({ mode: 'enforce', actions: { pay: strictPay } });
  const pinned = onboardOperator(w.idpOne, w.platform, { entityType: 'legal-person', legalName: 'Example Agent Platform Ltd (synthetic)', registration: { register: 'synthetic-company-register', number: '00000001' }, abuseContact: 'mailto:abuse@agents.platform.example', pinKey: true }, w.register);
  const legit = w.platformAgent({ aoc: pinned });
  const b = quote(legit, SHOP, [{ sku: 'kettle', qty: 1 }]);
  assert.equal(checkout(legit, SHOP, b).result.oal, 2, 'legitimate AIC signer matches the pin');
  // Domain takeover: the attacker publishes its own directory key and mints instance credentials with it,
  // replaying the operator's (non-secret) AOC presentation.
  const attackerKey = genKey();
  w.platform.dirKeys.push(attackerKey.jwk);
  w.clock.advance(901);
  const hijacked = w.platformAgent({ aoc: pinned });
  hijacked.signer = w.platform.instance({ agentId: hijacked.agentId, software: { name: 'platform-shopper', version: '2.4.1' }, signer: attackerKey, key: hijacked.signer.key });
  const b2 = quote(hijacked, SHOP, [{ sku: 'kettle', qty: 1 }]);
  const r = checkout(hijacked, SHOP, b2);
  assert.equal(r.status, 403);
  assert.deepEqual(r.body.errors, ['OATP-CRED-BINDING', 'OATP-OP-ASSURANCE', 'OATP-ACCT-MISSING']);
});

test('operator_denylist_rejected', () => {
  const w = createWorld();
  const base = w.policy({ mode: 'enforce' });
  w.shop({ ...base, trust: { ...base.trust, deny_operators: ['https://agents.platform.example'] } });
  const r = read(w.platformAgent());
  assert.equal(r.status, 403);
  assert.equal(r.result.decision, 'reject');
  assert.deepEqual(r.body.errors, ['OATP-OP-DENIED']);
});

test('instance_credential_binds_ephemeral_key', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' });
  const a = w.platformAgent();
  assert.ok(!w.platform.dirKeys.some((k) => k.x === a.signer.key.jwk.x), 'instance key is not in the directory');
  const r = read(a);
  assert.equal(r.result.decision, 'accept');
  assert.equal(r.result.answers.q1_agent.agent_id, 'https://agents.platform.example/agents/shopper');
  assert.equal(r.result.answers.q6_genuine.keyid, a.signer.key.jkt);
});

test('instance_credential_not_signed_by_directory_key_rejected', () => {
  const w = createWorld(); w.shop({ mode: 'enforce', actions: { read: { requirements: { signature: 'required' }, on_fail: 'reject' } } });
  const a = w.platformAgent();
  a.signer = w.platform.instance({ agentId: a.agentId, software: { name: 'platform-shopper', version: '2.4.1' }, signer: genKey() });
  const r = read(a);
  assert.deepEqual(r.body.errors, ['OATP-INST-ISSUER']);
});

test('instance_credential_over_24h_rejected', () => {
  const w = createWorld(); w.shop({ mode: 'enforce', actions: { read: { requirements: { signature: 'required' }, on_fail: 'reject' } } });
  const a = w.platformAgent();
  a.signer = w.platform.instance({ agentId: a.agentId, software: { name: 'platform-shopper', version: '2.4.1' }, lifetime: 25 * 3600 });
  const r = read(a);
  assert.deepEqual(r.body.errors, ['OATP-CRED-LIFETIME']);
});
