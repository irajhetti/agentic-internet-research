// Synthetic parties: credential issuers (with status lists and issuance logs), agent operators
// (key directory, instance credentials, self-assessment), principals (Mode B wallets), trust-list
// operators and operator onboarding. Every key and identity is generated at run time and test-only.
import { deflateSync } from 'node:zlib';
import { b64u, genKey, hmacB64u, jwsSign, jwsVerify, randomBytesInt, randomId, sha256b64u, thumbprint } from './crypto.js';
import { issueSdJwt } from './sdjwt.js';

export const DIR_PATH = '/.well-known/http-message-signatures-directory';
export const STATUS_SIZE = 131072; // credential-profiles.md 1.2 minimum
const DAY = 86400;

const iso = (t) => new Date(t * 1000).toISOString().replace('.000Z', 'Z');
const host = (origin) => new URL(origin).hostname;

export class Issuer {
  /** env: { dns, net, clock, ip() } */
  constructor(env, origin, { name = host(origin), statusTtl = 300 } = {}) {
    Object.assign(this, { env, origin, name, statusTtl });
    this.key = genKey();
    this.secret = randomId(32);
    this.bits = Buffer.alloc(STATUS_SIZE / 8);
    this.allocated = new Set();
    this.log = [];      // issuance transparency log (operator verifiers and assessors only)
    this.escrow = new Map(); // dispute escrow: synthetic identity references, never sent to merchants
    this.statusUp = true;
    this.statusUri = `${origin}/status/1`;
    env.dns.set(host(origin), 'A', env.ip());
    env.net.route(origin, '/jwks.json', () => ({ status: 200, body: JSON.stringify({ keys: [this.key.jwk] }) }));
    env.net.route(origin, '/status/1', () => (this.statusUp ? { status: 200, body: this.statusToken() } : { status: 503 }));
    // shortcut: the log is served as plain JSON with no signed checkpoints; a real log is a Merkle tree (RFC 9162).
    env.net.route(origin, '/oatp/issuance-log.json', () => ({ status: 200, body: JSON.stringify({ entries: this.log }) }));
  }
  get jwksUri() { return `${this.origin}/jwks.json`; }
  get logUri() { return `${this.origin}/oatp/issuance-log.json`; }

  statusToken() {
    const now = this.env.clock.now();
    return jwsSign({ typ: 'statuslist+jwt' }, { sub: this.statusUri, iat: now, exp: now + DAY, ttl: this.statusTtl, status_list: { bits: 1, lst: b64u(deflateSync(this.bits)) } }, this.key);
  }
  allocate() { // random index, so an index says nothing about issuance order (privacy.md 3)
    let i; do i = randomBytesInt(STATUS_SIZE); while (this.allocated.has(i));
    this.allocated.add(i); return i;
  }
  revoke(idx) { this.bits[idx >> 3] |= 1 << (idx & 7); }
  pairwise(principalRef, origin) { return hmacB64u(this.secret, `${principalRef}|${origin}`); }

  issue(payload, { sd = [], status = false, log = false } = {}) {
    const p = { iss: this.origin, ...payload };
    let idx;
    if (status) { idx = this.allocate(); p.status = { status_list: { idx, uri: this.statusUri } }; }
    const cred = issueSdJwt({ key: this.key, payload: p, sd });
    if (log) this.log.push({ sha256: sha256b64u(cred.jwt), sub: p.sub, vct: p.vct, iat: p.iat, exp: p.exp, level: p.operator?.assurance ?? p.assessment?.level, logged_at: this.env.clock.now() });
    return { ...cred, idx, issuer: this };
  }
}

export class Operator {
  /** A Web Bot Auth operator. `dirPath` other than the well-known path models a shared registry (OAL 0). */
  constructor(env, origin, { dirPath = DIR_PATH } = {}) {
    Object.assign(this, { env, origin });
    this.signatureAgent = dirPath === DIR_PATH ? origin : `${origin}${dirPath}`;
    this.aicKey = genKey();      // directory key dedicated to signing instance credentials
    this.requestKey = genKey();  // directory key that may sign requests directly
    this.dirKeys = [this.aicKey.jwk, this.requestKey.jwk];
    env.dns.set(host(origin), 'A', env.ip());
    env.net.route(origin, dirPath, () => ({ status: 200, headers: { 'content-type': 'application/http-message-signatures-directory+json' }, body: JSON.stringify({ keys: this.dirKeys }) }));
  }
  removeKey(jkt) { this.dirKeys = this.dirKeys.filter((k) => thumbprint(k) !== jkt); }

  /** Agent Instance Credential binding a fresh session key (credential-profiles.md 4). */
  instance({ agentId, software, lifetime = 3600, signer = this.aicKey, key = genKey(), iss = this.origin }) {
    const now = this.env.clock.now();
    const aic = issueSdJwt({ key: signer, payload: { iss, sub: agentId, vct: 'oatp:instance:0.1', iat: now, exp: now + lifetime, cnf: { jwk: key.jwk }, software, instance: randomId(8) } });
    return { key, aic: aic.sdjwt };
  }

  /** Level 1 self-issued Security Assessment Attestation (assessment-levels.md 3). */
  selfAssess({ agentId, name, versions, level = 1, lifetimeDays = 90, actions }) {
    const now = this.env.clock.now();
    const assessment = { level, method: { uri: 'https://methods.example/oatp-assessment', version: '0.1' }, scope: { agent_id: agentId, software: { name, versions }, ...(actions ? { actions } : {}) }, controls: ['C1', 'C2', 'C5', 'C6'], assessed_at: now, independence: 'self', report_uri: `${this.origin}/oatp/self-assessment` };
    return issueSdJwt({ key: this.aicKey, payload: { iss: this.origin, sub: this.origin, vct: 'oatp:assessment:0.1', iat: now, exp: now + lifetimeDays * DAY, assessment } });
  }

  answerChallenge(nonce, aud) { return jwsSign({ typ: 'oatp-challenge+jwt' }, { iss: this.origin, aud, nonce }, this.aicKey); }
}


/** A principal's wallet key (Mode B). */
export class Principal {
  constructor(env, ref) { Object.assign(this, { env, ref }); this.key = genKey(); }
  get iss() { return `urn:oatp:principal-key:${this.key.jkt}`; }
  delegate({ agentJkt, locations, actions, perTx, total, currency = 'GBP', lifetime = 12 * 3600, pairwiseSecret = this.ref }) {
    const now = this.env.clock.now();
    return issueSdJwt({
      key: this.key,
      payload: {
        iss: this.iss, vct: 'oatp:delegation:0.1', iat: now, exp: now + lifetime, jti: randomId(16), cnf: { jkt: agentJkt },
        principal: { entity_type: 'natural-person', pairwise_id: hmacB64u(pairwiseSecret, locations[0]) },
        authorization_details: [mandate({ actions, locations, perTx, total, currency })],
      },
      sd: ['principal.pairwise_id'],
    });
  }
}

export function mandate({ actions, locations, perTx, total, currency = 'GBP' }) {
  return {
    type: 'oatp_commerce', actions, locations,
    ...(perTx !== undefined ? { max_per_transaction: { currency, value: perTx } } : {}),
    ...(total !== undefined ? { max_total: { currency, value: total } } : {}),
  };
}

// ---- Credential builders used by synthetic issuers ----

export function issueOperatorCredential(issuer, { sub, assurance = 2, entityType = 'legal-person', jurisdiction = 'GB', legalName, registration, role = 'operator', cnf, lifetimeDays = 365, iat }) {
  const now = iat ?? issuer.env.clock.now();
  const operator = { assurance, entity_type: entityType, jurisdiction, verified_at: now, ...(legalName ? { legal_name: legalName } : {}), ...(registration ? { registration } : {}) };
  const accountable_party = role === 'issuer-escrow'
    ? { role, abuse_contact: `${issuer.origin}/escrow/abuse`, dispute_uri: `${issuer.origin}/escrow/disputes`, terms_uri: `${issuer.origin}/terms`, report_uri: `${sub}/oatp/reports` }
    : { role, abuse_contact: `mailto:abuse@${host(sub)}`, security_contact: `${sub}/.well-known/security.txt`, terms_uri: `${sub}/agent-terms`, dispute_uri: `${sub}/disputes`, report_uri: `${sub}/oatp/reports` };
  return issuer.issue({ sub, vct: 'oatp:operator:0.1', iat: now, exp: now + lifetimeDays * DAY, operator, accountable_party, ...(cnf ? { cnf } : {}) },
    { sd: ['operator.legal_name', 'operator.registration'], status: true, log: true });
}

export function issueDelegation(issuer, { agentJkt, principalRef, locations, actions, perTx, total, currency = 'GBP', assurance = 'ial2', lifetime = 7 * DAY, status, cnf = true, iat }) {
  const now = iat ?? issuer.env.clock.now();
  return issuer.issue({
    vct: 'oatp:delegation:0.1', iat: now, exp: now + lifetime, jti: randomId(16), ...(cnf ? { cnf: { jkt: agentJkt } } : {}),
    principal: { entity_type: 'natural-person', assurance, pairwise_id: issuer.pairwise(principalRef, locations[0]), dispute_uri: `${issuer.origin}/disputes` },
    authorization_details: [mandate({ actions, locations, perTx, total, currency })],
  }, { sd: ['principal.pairwise_id'], status: status ?? lifetime > DAY });
}

export function issueAssessment(issuer, { sub, agentId, name, versions, level = 2, lifetimeDays = 180, actions, iat }) {
  const now = iat ?? issuer.env.clock.now();
  const assessment = { level, method: { uri: 'https://methods.example/oatp-assessment', version: '0.1' }, scope: { agent_id: agentId, software: { name, versions }, ...(actions ? { actions } : {}) }, controls: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10'], assessed_at: now, independence: 'third-party' };
  return issuer.issue({ sub, vct: 'oatp:assessment:0.1', iat: now, exp: now + lifetimeDays * DAY, assessment }, { status: true, log: true });
}

export const IDENTITY_VCT = 'urn:example:pid:test';
/** An ordinary (synthetic) identity credential with a holder key, as a wallet would hold. */
export function issueIdentity(issuer, principal, { iat } = {}) {
  const now = iat ?? issuer.env.clock.now();
  return issuer.issue({ vct: IDENTITY_VCT, iat: now, exp: now + 365 * DAY, cnf: { jwk: principal.key.jwk }, given_name: 'Test', family_name: `Principal-${principal.ref}`, age_over_18: true },
    { sd: ['given_name', 'family_name', 'age_over_18'], status: true });
}

export class TrustListOperator {
  constructor(env, url, { name = host(url) } = {}) {
    Object.assign(this, { env, url, name });
    this.origin = new URL(url).origin;
    this.path = new URL(url).pathname;
    this.key = genKey();
    this.history = [];
    this.served = null; // override what is served (to simulate rollback or tampering)
    env.dns.set(host(url), 'A', env.ip());
    env.net.route(this.origin, this.path, () => ({ status: 200, body: this.served ?? this.history.at(-1) }));
  }
  ref() { return { url: this.url, key_thumbprints: [this.key.jkt] }; }
  entry(issuer, roles, extra = {}) {
    const logs = roles.some((r) => ['operator-verifier', 'assessor'].includes(r.role)); // federation 6: only these roles log
    return { issuer: issuer.origin, jwks_uri: issuer.jwksUri, ...(logs ? { issuance_log_uri: issuer.logUri } : {}), roles, status: 'active', added_at: iso(this.env.clock.now() - 30 * DAY), ...extra };
  }
  publish(entries, { nextUpdateDays = 7, key = this.key, previous } = {}) {
    const now = this.env.clock.now();
    const sequence = this.history.length + 1;
    const payload = {
      oatp_trust_list: '0.1', list_id: this.url,
      list_operator: { name: this.name, uri: this.origin, contact: `mailto:lists@${host(this.url)}` },
      sequence, issued_at: iso(now), next_update: iso(now + nextUpdateDays * DAY),
      ...(sequence > 1 ? { previous_sha256: previous ?? sha256b64u(this.history.at(-1)) } : {}),
      inclusion_policy_uri: `${this.origin}/inclusion-policy`, entries,
    };
    const jws = jwsSign({ typ: 'oatp-tl+jwt', jwk: key.jwk }, payload, key);
    this.history.push(jws);
    this.env.net.route(this.origin, `${this.path}/history/${sequence}.jws`, () => ({ status: 200, body: jws }));
    this.served = null;
    return jws;
  }
}

/**
 * Operator onboarding at an operator verifier (credential-profiles.md 3.3), with synthetic evidence.
 * 1. domain control: the operator signs a verifier nonce with a key from its own directory;
 * 2. entity check against a synthetic register (legal person) or a synthetic IAL2 result (natural person);
 * 3. abuse contact present; 4. issue the AOC and log its digest. No document reaches any merchant.
 */
export function onboardOperator(verifierIssuer, operator, applicant, register) {
  const nonce = randomId();
  const answer = operator.answerChallenge(nonce, verifierIssuer.origin);
  const dir = JSON.parse(verifierIssuer.env.net.fetch(operator.origin + DIR_PATH).body);
  const v = jwsVerify(answer, dir.keys);
  if (!v || v.payload.nonce !== nonce || v.payload.iss !== operator.origin || v.payload.aud !== verifierIssuer.origin) throw new Error('domain control not proven');
  if (applicant.entityType === 'legal-person') {
    const rec = register.get(applicant.registration?.number);
    if (!rec || rec.name !== applicant.legalName) throw new Error('register check failed');
  } else if (applicant.syntheticIdentityCheck !== 'ial2-pass') throw new Error('identity check failed');
  if (!/^(mailto:|https:\/\/)/.test(applicant.abuseContact ?? '')) throw new Error('no abuse contact');
  if (applicant.entityType === 'natural-person') verifierIssuer.escrow.set(operator.origin, { syntheticSubjectRef: applicant.subjectRef });
  return issueOperatorCredential(verifierIssuer, {
    sub: operator.origin, assurance: applicant.assurance ?? 2, entityType: applicant.entityType,
    legalName: applicant.legalName, registration: applicant.registration,
    role: applicant.entityType === 'natural-person' ? 'issuer-escrow' : 'operator', cnf: applicant.pinKey ? { jkt: operator.aicKey.jkt } : undefined,
  });
}
