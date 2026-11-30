// Extra checks beyond the 75 named behaviours: standard test vectors, schemas, and negative cases
// requested for the build (revoked operator, expired mandate, policy downgrade, onboarding).
import assert from 'node:assert/strict';
import { createPrivateKey } from 'node:crypto';
import { test } from 'node:test';
import {
  createWorld, quote, checkout, SHOP, genKey, jwsSign, jwsVerify, issueSdJwt, parseSdJwt, processDisclosures, present,
  discoverPolicy, validatePolicy, validate, loadSchema, loadExample, issueDelegation, onboardOperator,
} from './helpers.mjs';
import { signatureBase, parseSignatures, verifySignature } from '../prototype/src/httpsig.js';
import { rawSign } from '../prototype/src/crypto.js';

const pay = (a) => checkout(a, SHOP, quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]));

test('rfc9421_appendix_b26_ed25519_test_vector', () => {
  // RFC 9421 Appendix B.1.4 key and B.2.6 request, signature base and signature (fetched from rfc-editor.org, 30 Nov 2026).
  const jwk = { kty: 'OKP', crv: 'Ed25519', x: 'JrQLj5P_89iXES9-vFgrIy29clF9CC_oPPsw3c5D0bs' };
  const privateKey = createPrivateKey({ key: { ...jwk, d: 'n4Ni-HpISpVObnQMW0wOhCKROaIKqKtW_2ZYb2p9KcU' }, format: 'jwk' });
  const req = {
    method: 'POST', url: '/foo?param=Value&Pet=dog',
    headers: {
      date: 'Tue, 20 Apr 2021 02:07:55 GMT', 'content-type': 'application/json', 'content-length': '18',
      'content-digest': 'sha-512=:WZDPaVn/7XgHaAy8pmojAkGWoRx2UFChF41A2svX+TaPm+AbwAgBWnrIiYllu7BNNyealdVLvRwEmTHWXvJwew==:',
      'signature-input': 'sig-b26=("date" "@method" "@path" "@authority" "content-type" "content-length");created=1618884473;keyid="test-key-ed25519"',
      signature: 'sig-b26=:wqcAqbmYJ2ji2glfAMaRy4gruYYnx2nEFN2HN6jrnDnQCK1u02Gb04v9EDgwUPiu4A0w6vuQv5lIp5WPpBKRCw==:',
    },
    body: '{"hello": "world"}',
  };
  const ctx = { authority: 'example.com' };
  const [parsed] = parseSignatures(req);
  const { base } = signatureBase(req, parsed.components, parsed.params, ctx);
  assert.equal(base, [
    '"date": Tue, 20 Apr 2021 02:07:55 GMT', '"@method": POST', '"@path": /foo', '"@authority": example.com',
    '"content-type": application/json', '"content-length": 18',
    '"@signature-params": ("date" "@method" "@path" "@authority" "content-type" "content-length");created=1618884473;keyid="test-key-ed25519"',
  ].join('\n'));
  assert.equal(rawSign({ privateKey, jwk }, Buffer.from(base)).toString('base64'), parsed.signature.toString('base64'), 'Ed25519 is deterministic: byte-identical signature');
  assert.equal(verifySignature(req, parsed, jwk, ctx), true);
  assert.equal(verifySignature({ ...req, method: 'PUT' }, parsed, jwk, ctx), false);
});

test('sdjwt_disclosures_cannot_be_forged_or_swapped', () => {
  const k = genKey();
  const c = issueSdJwt({ key: k, payload: { iss: 'https://i.example', a: { secret: 's', open: 1 } }, sd: ['a.secret'] });
  const ok = parseSdJwt(present(c, ['a.secret']));
  assert.deepEqual(processDisclosures(jwsVerify(ok.jwt, [k.jwk]).payload, ok.disclosures).a, { open: 1, secret: 's' });
  const other = issueSdJwt({ key: k, payload: { iss: 'x', a: { secret: 'other' } }, sd: ['a.secret'] });
  assert.throws(() => processDisclosures(jwsVerify(ok.jwt, [k.jwk]).payload, [other.disclosures['a.secret']]));
  assert.throws(() => parseSdJwt(`${c.jwt}~${c.disclosures['a.secret']}~kbjwt`), 'KB-JWT form is refused in 0.1 prototype');
});

test('jws_refuses_none_and_hmac_and_accepts_es256', () => {
  const k = genKey();
  const good = jwsSign({}, { a: 1 }, k);
  const [, p] = good.split('.');
  const none = `${Buffer.from('{"alg":"none"}').toString('base64url')}.${p}.`;
  const hs = `${Buffer.from('{"alg":"HS256"}').toString('base64url')}.${p}.AAAA`;
  assert.equal(jwsVerify(none, [k.jwk]), null);
  assert.equal(jwsVerify(hs, [k.jwk, { kty: 'oct', k: 'AAAA' }]), null);
  const ec = genKey('es256');
  assert.ok(jwsVerify(jwsSign({}, { a: 1 }, ec), [k.jwk, ec.jwk]));
});

test('spec_examples_validate_against_schemas', () => {
  const pairs = [
    ['acceptance-policy', 'acceptance-policy.small-shop'], ['aggregate-report', 'aggregate-report'], ['assessment-attestation', 'assessment-attestation'],
    ['delegation-credential', 'delegation-credential.platform-issued'], ['instance-credential', 'instance-credential'],
    ['operator-credential', 'operator-credential'], ['trust-list', 'trust-list'],
  ];
  for (const [s, e] of pairs) assert.deepEqual(validate(loadSchema(s), loadExample(e)), [], e);
  const tl = loadExample('trust-list');
  assert.ok(validate(loadSchema('trust-list'), { ...tl, entries: [{ ...tl.entries[0], status: 'distrusted', reason_uri: undefined }].map(({ reason_uri, ...x }) => x) }).length, 'distrust without reason');
  const { previous_sha256, ...noPrev } = { ...tl, sequence: 2 };
  assert.ok(validate(loadSchema('trust-list'), noPrev).length, 'sequence > 1 needs previous_sha256');
  assert.ok(validatePolicy({ ...loadExample('acceptance-policy.small-shop'), mode: 'block' }).length, 'invalid mode');
});

test('revoked_operator_credential_drops_to_level_1', () => {
  const w = createWorld(); w.shop({ mode: 'enforce', actions: { pay: { requirements: { operator_assurance: 2 }, on_fail: 'reject' } } });
  const a = w.platformAgent();
  w.idpOne.revoke(a.creds.aoc.idx);
  const r = pay(a);
  assert.equal(r.result.oal, 1);
  assert.deepEqual(r.body.errors, ['OATP-CRED-REVOKED', 'OATP-OP-ASSURANCE', 'OATP-ACCT-MISSING']);
});

test('delegation_expired_rejected', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' });
  const a = w.platformAgent();
  a.creds.adcs = [issueDelegation(w.platformDI, { agentJkt: a.signer.key.jkt, principalRef: 'P-0001', locations: [SHOP], actions: ['quote', 'pay'], perTx: '120.00', lifetime: 3600, iat: w.clock.now() - 7200 })];
  const b = quote(a, SHOP, [{ sku: 'kettle', qty: 1 }]);
  assert.throws(() => checkout(a, SHOP, b), (e) => e.code === 'expired');
  assert.deepEqual(checkout(a, SHOP, b, 'pay', { force: true }).body.errors, ['OATP-CRED-EXPIRED', 'OATP-DEL-MISSING', 'OATP-OWNER-ASSURANCE']);
});

test('wildcard_audience_cannot_permit_pay_without_cap', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' });
  const a = w.platformAgent();
  a.creds.adcs = [issueDelegation(w.platformDI, { agentJkt: a.signer.key.jkt, principalRef: 'P-0001', locations: ['*'], actions: ['quote', 'pay'] })];
  assert.deepEqual(checkout(a, SHOP, quote(a, SHOP, [{ sku: 'mug', qty: 1 }]), 'pay', { force: true }).body.errors, ['OATP-DEL-AUDIENCE', 'OATP-OWNER-ASSURANCE']);
});

test('status_list_on_foreign_host_is_not_fetched', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' });
  const a = w.platformAgent();
  let fetched = 0;
  w.dns.set('elsewhere.example', 'A', '198.51.100.7');
  w.net.route('https://elsewhere.example', '/status/1', () => { fetched++; return { status: 200, body: '' }; });
  const base = a.creds.adcs[0].payload;
  a.creds.adcs = [w.platformDI.issue({ ...base, iss: w.platformDI.origin, status: { status_list: { idx: 1, uri: 'https://elsewhere.example/status/1' } } }, { sd: ['principal.pairwise_id'] })];
  const r = pay(a);
  assert.equal(fetched, 0);
  assert.ok(r.body.errors.includes('OATP-STATUS-UNAVAILABLE'));
});

test('policy_downgrades_are_refused', () => {
  const w = createWorld();
  const shop = w.shop({ mode: 'enforce' });
  assert.ok(validatePolicy({ ...w.policy(), oatp: '0.2' }).length, 'unknown version');
  assert.equal(shop.setPolicy({ ...w.policy(), oatp: '0.2', mode: 'report' }), false);
  assert.equal(shop.verifier.policy.mode, 'enforce');
  // Two OATP1 records: the DNS record is absent, so the agent falls back to the well-known URI, unpinned.
  w.dns.add('_agent-policy.shop.example', 'TXT', 'v=OATP1; u=https://evil.example/p');
  const d = discoverPolicy({ dns: w.dns, net: w.net, host: 'shop.example', now: w.clock.now() });
  assert.equal(d.source, 'well-known');
  assert.equal(d.pinned, false);
  // An expired policy is treated as absent.
  const late = discoverPolicy({ dns: w.dns, net: w.net, host: 'shop.example', now: w.clock.now() + 365 * 86400 });
  assert.equal(late.policy, null);
});

test('operator_onboarding_requires_directory_key_and_register_match', () => {
  const w = createWorld();
  const applicant = { entityType: 'legal-person', legalName: 'Example Agent Platform Ltd (synthetic)', registration: { register: 'synthetic-company-register', number: '00000001' }, abuseContact: 'mailto:abuse@agents.platform.example' };
  assert.ok(onboardOperator(w.idpOne, w.platform, applicant, w.register).jwt);
  const impostor = Object.create(w.platform, { aicKey: { value: genKey() } }); // controls no directory key
  assert.throws(() => onboardOperator(w.idpOne, impostor, applicant, w.register), /domain control/);
  assert.throws(() => onboardOperator(w.idpOne, w.platform, { ...applicant, legalName: 'Someone Else Ltd' }, w.register), /register/);
  assert.throws(() => onboardOperator(w.idpOne, w.home, { entityType: 'natural-person', abuseContact: 'mailto:x@home-agent.example' }, w.register), /identity check/);
});

test('issuance_log_covers_operators_and_assessors_not_delegations', () => {
  const w = createWorld();
  const a = w.platformAgent();
  assert.ok(w.idpOne.log.some((e) => e.vct === 'oatp:operator:0.1' && e.sub === w.platform.origin && e.level === 2));
  assert.ok(w.labOne.log.some((e) => e.vct === 'oatp:assessment:0.1'));
  assert.equal(w.platformDI.log.length, 0);
  assert.ok(!JSON.stringify(w.idpOne.log).includes('Example Agent Platform'), 'log holds digests and levels, not names');
  assert.ok(a);
});

test('did_web_signature_agent_maps_to_same_operator', () => {
  const w = createWorld(); w.shop({ mode: 'enforce' });
  const a = w.platformAgent();
  const r = a.request({ origin: SHOP, path: '/products', sign: { signatureAgent: 'did:web:agents.platform.example' } });
  assert.equal(r.result.decision, 'accept');
  assert.equal(r.result.answers.q2_operator.operator_id, 'https://agents.platform.example');
  assert.equal(r.result.oal, 1);
});
