// The OATP verifier: steps V0-V11 of verification-procedure.md, run per request.
import { inflateSync } from 'node:zlib';
import { fromB64u, fmtMoney, jwsVerify, minor, sha256b64u, thumbprint } from './crypto.js';
import { digestMatches, parseSignatures, verifySignature } from './httpsig.js';
import { classify, effectiveRequirements, IAL, loadSchema, registrableDomain, validatePolicy } from './policy.js';
import { parseSdJwt, processDisclosures, SD_TYP } from './sdjwt.js';
import { parseItem, parseList } from './sf.js';
import { validate } from './schema.js';
import { TrustState } from './trust.js';
import { DIR_PATH } from './parties.js';

const DAY = 86400;
const SKEW = 30; // credential-profiles.md 1.3
const SCHEMAS = {
  'oatp:operator:0.1': loadSchema('operator-credential'),
  'oatp:delegation:0.1': loadSchema('delegation-credential'),
  'oatp:assessment:0.1': loadSchema('assessment-attestation'),
  'oatp:instance:0.1': loadSchema('instance-credential'),
};
const ALG_KEY = { ed25519: (j) => j.kty === 'OKP' && j.crv === 'Ed25519', 'ecdsa-p256-sha256': (j) => j.kty === 'EC' && j.crv === 'P-256' };
const safeThumb = (jwk) => { try { return thumbprint(jwk); } catch { return null; } };
const cnfJkt = (cnf) => cnf?.jkt ?? (cnf?.jwk ? safeThumb(cnf.jwk) : null);
const hostOf = (u) => { try { return new URL(u).hostname; } catch { return null; } };
const MAX_ENTRIES = 10000;           // per cache or counter map; oldest entry evicted first
const DIR_FETCHES_PER_MINUTE = 120;  // across all operators, so random Signature-Agent values cannot amplify
const cappedSet = (map, k, v) => { map.delete(k); map.set(k, v); if (map.size > MAX_ENTRIES) map.delete(map.keys().next().value); return v; };
// Claims a holder must not be able to withhold: they decide trust, lifetime, binding, status and the ledger key.
const PROTECTED = ['iss', 'sub', 'iat', 'nbf', 'exp', 'cnf', 'vct', 'status', 'jti'];
const hasSd = (o) => o !== null && typeof o === 'object' && (Array.isArray(o)
  ? o.some((x) => (x && typeof x === 'object' && !Array.isArray(x) && '...' in x) || hasSd(x))
  : ('_sd' in o || Object.values(o).some(hasSd)));
/** credential-profiles.md 1.4: selective disclosure only where the profile allows it. */
function disclosureAllowed(signed, processed) {
  if (PROTECTED.some((k) => k in processed && !(k in signed))) return false;
  if (!String(signed.vct ?? '').startsWith('oatp:')) return true; // identity credentials: own profile, protected claims only
  const { principal, operator, _sd_alg, ...rest } = signed; // only principal and operator members may be disclosable
  return !hasSd(rest);
}
/** Deny rules match on the host, so a path-scoped or differently spelled Signature-Agent cannot escape them. */
const denyHost = (d) => hostOf(String(d).startsWith('did:web:') ? `https://${String(d).slice(8)}` : d)?.replace(/\.$/, '');

/** credential-profiles.md 2.3 */
export function deriveOperator(value) {
  if (typeof value !== 'string') return null;
  if (value.startsWith('did:web:')) {
    const rest = value.slice(8);
    if (rest.includes(':') || !/^[a-z0-9.-]+$/i.test(rest) || rest.endsWith('.')) return null; // shortcut: did:web paths and DID-document directories unsupported
    const origin = `https://${rest.toLowerCase()}`;
    return { operator_id: origin, dirUrl: origin + DIR_PATH, isOrigin: true };
  }
  let u; try { u = new URL(value); } catch { return null; }
  if (u.protocol !== 'https:' || u.username || u.password || u.search || u.hash || u.hostname.endsWith('.')) return null; // trailing dot: one host, two ids
  if (u.pathname === '/' || u.pathname === DIR_PATH) return { operator_id: u.origin, dirUrl: u.origin + DIR_PATH, isOrigin: true };
  return { operator_id: value, dirUrl: value, isOrigin: false }; // path-scoped: verified key, no operator (OI-2)
}

/** Caret range on one major version, e.g. '^2.4.0' accepts 2.4.1 and 2.9.0 but not 3.0.0. */
export function caretMatches(range, version) {
  const parse = (v) => String(v ?? '').replace(/^\^/, '').split(/[-+]/)[0].split('.').map(Number);
  const [a, b] = [parse(range), parse(version)];
  if (b.length !== 3 || b.some(Number.isNaN) || a[0] !== b[0] || (a[0] === 0 && a[1] !== b[1])) return false;
  for (let i = 0; i < 3; i++) if (b[i] !== a[i]) return b[i] > a[i];
  return true;
}

export class Verifier {
  constructor({ origin, policy, routes, env, trust }) {
    Object.assign(this, { env, origin, routes });
    this.clock = env.clock; this.net = env.net;
    this.authority = new URL(origin).host;
    this.setPolicy(policy);
    this.trust = trust ?? new TrustState({ trust: policy.trust, net: env.net, clock: env.clock });
    this.trust.refresh();
    this.dirCache = new Map(); this.lastDirFetch = new Map(); this.dirFetchTimes = [];
    this.statusCache = new Map(); this.jwksCache = new Map();
    this.replay = new Map(); this.ledger = new Map(); this.volume = new Map(); // ledger: `${iss}|${jti}` -> { total, txids }
    this.counters = new Map();
    this.startedAt = this.clock.now();
    this.stats = { directoryFetches: 0, statusFetches: 0, jwksFetches: 0 };
  }

  setPolicy(policy) {
    const errs = validatePolicy(policy);
    if (errs.length) throw new Error(`invalid policy: ${errs.join('; ')}`);
    this.policy = policy;
    this.sig = { tags: ['web-bot-auth'], algorithms: ['ed25519'], required_components: ['@method', '@authority', '@path', 'signature-agent'], max_age_seconds: 300, max_skew_seconds: 30, ...policy.signature };
    this.maxCache = policy.status?.max_cache_seconds ?? 900;
  }

  classify(req) { return classify(this.routes, req); }

  /** Volume is counted per registrable domain: path-scoped ids and subdomains on one domain share one count. */
  volumeKey(op) { return registrableDomain(hostOf(op.operator_id) ?? ''); }

  dailyCount(op, now) {
    const a = this.volume.get(this.volumeKey(op)) ?? [];
    while (a.length && a[0] <= now - DAY) a.shift(); // timestamps are appended in order
    return a.length;
  }

  /**
   * Key directory with a cache bounded by max_cache_seconds, at most one fetch per registrable domain per
   * minute (so path, subdomain and spelling variants share one budget) and a global per-minute cap.
   */
  directory(op, force = false) {
    const now = this.clock.now();
    const c = this.dirCache.get(op.dirUrl);
    const fresh = c && now < c.expires;
    if (fresh && !force) return c;
    const dk = registrableDomain(hostOf(op.dirUrl) ?? '');
    while (this.dirFetchTimes.length && this.dirFetchTimes[0] <= now - 60) this.dirFetchTimes.shift();
    if (now - (this.lastDirFetch.get(dk) ?? -Infinity) < 60 || this.dirFetchTimes.length >= DIR_FETCHES_PER_MINUTE) return fresh ? c : { error: 'rate-limited' };
    cappedSet(this.lastDirFetch, dk, now);
    this.dirFetchTimes.push(now);
    this.stats.directoryFetches++;
    try {
      const r = this.net.fetch(op.dirUrl, { maxBytes: 256 * 1024 });
      if (r.status !== 200) throw new Error(`status ${r.status}`);
      const keys = JSON.parse(r.body).keys;
      if (!Array.isArray(keys)) throw new Error('no keys');
      return cappedSet(this.dirCache, op.dirUrl, { keys, expires: now + this.maxCache });
    } catch (e) { return fresh ? c : { error: e.message }; }
  }

  issuerKeys(uris) {
    const now = this.clock.now();
    const sets = uris.map((uri) => {
      let c = this.jwksCache.get(uri);
      if (!c || now >= c.expires) {
        try {
          this.stats.jwksFetches++;
          const r = this.net.fetch(uri, { maxBytes: 256 * 1024 });
          if (r.status !== 200) throw new Error();
          c = cappedSet(this.jwksCache, uri, { keys: JSON.parse(r.body).keys, expires: now + this.maxCache });
        } catch { return null; }
      }
      return c.keys;
    });
    if (sets.some((s) => !s)) return null;
    // Two lists giving different jwks_uri values: use only keys present at both (federation 4.5).
    return sets.reduce((acc, s) => acc.filter((k) => s.some((j) => safeThumb(j) === safeThumb(k))));
  }

  /** Token Status List lookup: whole-list fetch, cached for min(ttl, max_cache_seconds). */
  statusOf({ idx, uri }, keys, allowedHosts) {
    const now = this.clock.now();
    if (!allowedHosts.includes(hostOf(uri))) return 'unavailable'; // fetching rule 2
    let c = this.statusCache.get(uri);
    if (!c || now >= c.expires) {
      try {
        this.stats.statusFetches++;
        const r = this.net.fetch(uri, { maxBytes: 2 * 1024 * 1024 });
        if (r.status !== 200) throw new Error();
        const v = jwsVerify(r.body.toString(), keys);
        const t = v?.payload;
        if (!v || v.header.typ !== 'statuslist+jwt' || t.sub !== uri || t.status_list?.bits !== 1) throw new Error();
        // Freshness: an old signed list must not be replayable by whoever serves it.
        if (!Number.isInteger(t.exp) || now > t.exp + SKEW || (t.ttl !== undefined && !(Number.isInteger(t.ttl) && t.ttl > 0))) throw new Error();
        c = cappedSet(this.statusCache, uri, { bytes: inflateSync(fromB64u(t.status_list.lst), { maxOutputLength: 1 << 20 }), expires: Math.min(now + (t.ttl ?? Infinity), now + this.maxCache, t.exp) });
      } catch { return 'unavailable'; }
    }
    if (!Number.isInteger(idx) || idx < 0 || idx >= c.bytes.length * 8) return 'unavailable';
    return (c.bytes[idx >> 3] >> (idx & 7)) & 1 ? 'revoked' : 'valid';
  }

  /** V0-V11 for one request. Any exception becomes a reject (fail closed): no input may crash the verifier. */
  verify(req, ctx = {}) {
    try { return this.verifyRequest(req, ctx); } catch {
      let action; try { action = this.classify(req); } catch { action = 'pay'; }
      const res = {
        action, mode: this.policy.mode, decision: 'reject', errors: ['OATP-INTERNAL-ERROR'], blocking: ['OATP-INTERNAL-ERROR'], required: effectiveRequirements(this.policy, action), oal: 0, asl: 0, ial: 'none',
        answers: { q1_agent: null, q2_operator: null, q3_owner: null, q4_authority: null, q5_assessment: null, q6_genuine: null, q7_valid: null, q8_accountable: null }, proceed: false,
      };
      this.record(res);
      return res;
    }
  }

  /**
   * Run V0-V11 for one request. ctx: { amount: {currency, value} computed by the merchant, txid }.
   * Returns the result object of verification-procedure.md section 2 (plus `blocking`, `proceed`).
   */
  verifyRequest(req, ctx = {}) {
    const now = this.clock.now();
    const P = this.policy;
    const S = this.sig;
    // V0: classify from the merchant's own routes; never from anything the agent sends.
    const action = this.classify(req);
    let saValue;
    try { saValue = req.headers['signature-agent'] !== undefined ? parseItem(req.headers['signature-agent']).value : undefined; } catch { saValue = undefined; }
    const op = deriveOperator(saValue);
    const R = effectiveRequirements(P, action, op ? this.dailyCount(op, now) : 0);
    const needs = { aoc: R.operator_assurance >= 2 || R.accountability, adc: R.delegation === 'required', saa: R.assessment_level >= 1 };
    const res = {
      action, mode: P.mode, decision: null, errors: [], blocking: [], required: R, oal: 0, asl: 0, ial: 'none',
      answers: { q1_agent: null, q2_operator: null, q3_owner: null, q4_authority: null, q5_assessment: null, q6_genuine: null, q7_valid: null, q8_accountable: null },
    };
    const blocking = new Set();
    const rec = (code, isBlocking = true) => { if (!res.errors.includes(code)) res.errors.push(code); if (isBlocking) blocking.add(code); };
    const st = { op, key: null, aic: null, aicSignerJkt: null, creds: [], denied: false, checked: [], statusUnavailable: [], saaValid: false };

    sig: {
      if (R.signature === 'none') break sig;
      // V1
      const all = parseSignatures(req);
      if (!all) { if (R.signature === 'required') rec('OATP-SIG-MISSING'); break sig; }
      if (all.error) { rec('OATP-SIG-MALFORMED'); break sig; }
      const parsed = all.find((s) => typeof s.params.tag === 'string' && S.tags.includes(s.params.tag));
      if (!parsed) { if (R.signature === 'required') rec('OATP-SIG-MISSING'); break sig; }
      // V2
      const { components: comps, params } = parsed;
      const before = res.errors.length;
      if (params.alg !== undefined && !S.algorithms.includes(params.alg)) rec('OATP-SIG-ALG');
      const hasQuery = req.url.includes('?');
      const hasBody = req.body !== undefined && Buffer.byteLength(req.body) > 0;
      const required = [...S.required_components, ...(hasQuery ? ['@query'] : []), ...(hasBody ? ['content-digest'] : []), ...(req.headers['agent-credential'] !== undefined ? ['agent-credential'] : [])];
      if (required.some((c) => !comps.includes(c))) rec('OATP-SIG-COMPONENTS');
      const { created, expires, nonce, keyid } = params;
      // Replay-protected: every unsafe method and every action other than read and quote, whatever the method.
      const strict = !['GET', 'HEAD'].includes(req.method) || !['read', 'quote'].includes(action);
      if (!Number.isInteger(created) || !Number.isInteger(expires) || created > now + S.max_skew_seconds || expires < now
        || expires - created > S.max_age_seconds || now - created > S.max_age_seconds
        || (strict && created < this.startedAt)) rec('OATP-SIG-WINDOW'); // replay cache is in memory: refuse pre-start signatures
      if (strict && typeof nonce !== 'string') rec('OATP-SIG-NONCE-MISSING');
      if (hasBody && !digestMatches(req.headers['content-digest'] ?? '', req.body)) rec('OATP-SIG-DIGEST');
      if (res.errors.length > before) break sig;
      // V3
      if (!op || typeof keyid !== 'string') { rec('OATP-SIG-MALFORMED'); break sig; }
      if ((P.trust?.deny_operators ?? []).some((d) => denyHost(d) === hostOf(op.operator_id))) { rec('OATP-OP-DENIED'); st.denied = true; break sig; }
      // V4
      st.creds = this.parseCredentials(req, rec);
      const dir = this.directory(op);
      if (!dir.keys) { rec('OATP-KEY-DIRECTORY-UNAVAILABLE'); break sig; }
      let candidate;
      const aicItem = st.creds.find((c) => c.payload?.vct === 'oatp:instance:0.1');
      if (aicItem) {
        let v = jwsVerify(aicItem.jwt, dir.keys);
        if (!v) { const d2 = this.directory(op, true); v = d2.keys && jwsVerify(aicItem.jwt, d2.keys); }
        if (!v || v.payload.iss !== op.operator_id || v.header.typ !== SD_TYP || validate(SCHEMAS['oatp:instance:0.1'], v.payload).length) { rec('OATP-INST-ISSUER'); break sig; }
        const p = v.payload;
        if (p.exp - p.iat > DAY) { rec('OATP-CRED-LIFETIME'); break sig; }
        if (now > p.exp + SKEW || now < (p.nbf ?? p.iat) - SKEW) { rec('OATP-CRED-EXPIRED'); break sig; }
        if (safeThumb(p.cnf.jwk) !== keyid) { rec('OATP-KEY-UNKNOWN'); break sig; }
        candidate = p.cnf.jwk; st.aic = p; st.aicSignerJkt = safeThumb(v.jwk);
      } else {
        candidate = dir.keys.find((j) => safeThumb(j) === keyid) ?? this.directory(op, true).keys?.find((j) => safeThumb(j) === keyid);
        if (!candidate) { rec('OATP-KEY-UNKNOWN'); break sig; }
      }
      // The key must suit an allowed algorithm, and a declared alg must name the key's own algorithm.
      if (!S.algorithms.some((a) => ALG_KEY[a]?.(candidate)) || (params.alg !== undefined && !ALG_KEY[params.alg]?.(candidate))) { rec('OATP-SIG-ALG'); break sig; }
      // V5
      let ok = false;
      try { ok = verifySignature(req, parsed, candidate, { authority: this.authority }); } catch { ok = false; }
      if (!ok) { rec('OATP-SIG-INVALID'); break sig; }
      // V6: insert only after V5 so unauthenticated requests cannot fill the cache
      if (typeof nonce === 'string') {
        const k = `${op.operator_id}|${keyid}|${nonce}`;
        if ((this.replay.get(k) ?? 0) > now) { rec('OATP-SIG-REPLAY'); break sig; }
        this.replay.set(k, created + S.max_age_seconds + S.max_skew_seconds);
        if (this.replay.size > 200000) for (const [rk, exp] of this.replay) if (exp <= now) this.replay.delete(rk);
      }
      st.key = candidate;
      res.oal = op.isOrigin ? 1 : 0;
      const vk = this.volumeKey(op);
      (this.volume.get(vk) ?? cappedSet(this.volume, vk, [])).push(now);
      res.answers.q6_genuine = { signature: 'valid', keyid, tag: params.tag };
      res.answers.q1_agent = st.aic ? { agent_id: st.aic.sub, software: `${st.aic.software.name} ${st.aic.software.version}` } : { agent_id: `${op.operator_id}#${keyid}`, software: null };
      res.answers.q2_operator = op.isOrigin ? { operator_id: op.operator_id, assurance: res.oal, jurisdiction: null } : null;
      // V7
      this.verifyCredentials({ st, R, needs, rec, res, action, ctx, now });
      res.answers.q7_valid = { checked: st.checked, status_unavailable: st.statusUnavailable };
    }

    // V9
    if (res.oal < R.operator_assurance) rec('OATP-OP-ASSURANCE');
    if (R.delegation === 'required' && !st.adc && !res.errors.some((e) => e.startsWith('OATP-DEL-'))) rec('OATP-DEL-MISSING');
    if (IAL.indexOf(res.ial) < IAL.indexOf(R.owner_assurance)) rec('OATP-OWNER-ASSURANCE');
    if (R.max_amount && ctx.amount && (ctx.amount.currency !== R.max_amount.currency || minor(ctx.amount) > minor(R.max_amount))) rec('OATP-POLICY-AMOUNT');
    if (res.asl < R.assessment_level) rec(st.saaValid ? 'OATP-ASSESS-LEVEL' : 'OATP-ASSESS-MISSING');
    if (R.accountability && !st.aoc?.accountable_party) rec('OATP-ACCT-MISSING');

    // V10
    res.blocking = res.errors.filter((e) => blocking.has(e));
    if (!res.blocking.length) res.decision = 'accept';
    else if (P.mode === 'report') res.decision = 'would-reject';
    else if (st.denied) res.decision = 'reject';
    else res.decision = { 'allow-and-report': 'would-reject', challenge: 'challenge', reject: 'reject' }[R.on_fail];
    res.proceed = res.decision === 'accept' || res.decision === 'would-reject';
    if (st.adc && ctx.amount && res.proceed) Object.defineProperty(res, 'ledgerEntry', { value: this.reserve(st.adc.claims, ctx.txid, ctx.amount), enumerable: false });
    // V11
    this.record(res);
    return res;
  }

  parseCredentials(req, rec) {
    const h = req.headers['agent-credential'];
    if (h === undefined) return [];
    if (Buffer.byteLength(String(h)) > 16384) { rec('OATP-CRED-TOO-LARGE'); return []; }
    let items;
    try { items = parseList(h); } catch { rec('OATP-CRED-MALFORMED', false); return []; }
    return items.flatMap((it) => {
      try { if (typeof it.value !== 'string') throw new Error(); return [parseSdJwt(it.value)]; } catch { rec('OATP-CRED-MALFORMED', false); return []; }
    });
  }

  /** Steps V7.1-V7.5 for one credential. o: { kind, role | keys+maxLevel+statusHosts, needed, holderBinding, statusRequired, maxLifetime } */
  checkCred(c, o, { st, R, rec, now }) {
    const p = c.payload ?? {};
    let { keys, maxLevel, statusHosts } = o;
    if (!keys) {
      const t = this.trust.resolve(p.iss, o.role, p.iat, p.vct);
      if (t.code) { rec(t.code, o.needed); return null; }
      keys = this.issuerKeys(t.jwksUris);
      if (!keys) { rec('OATP-CRED-SIGNATURE', o.needed); return null; } // issuer keys unavailable: cannot verify
      maxLevel = t.maxLevel;
      statusHosts = [hostOf(p.iss), ...t.jwksUris.map(hostOf)];
      o = { ...o, logCheck: t.logCheck };
    }
    const v = jwsVerify(c.jwt, keys);
    if (!v || v.header.typ !== SD_TYP) { rec('OATP-CRED-SIGNATURE', o.needed); return null; }
    if (o.logCheck && !this.inIssuanceLog(c.jwt, o.logCheck)) { rec('OATP-CRED-DISTRUSTED', o.needed); return null; }
    let cl;
    try { cl = processDisclosures(v.payload, c.disclosures); } catch { rec('OATP-CRED-SIGNATURE', o.needed); return null; }
    if (!disclosureAllowed(v.payload, cl)) { rec('OATP-CRED-MALFORMED', o.needed); return null; }
    if (!Number.isInteger(cl.iat) || !Number.isInteger(cl.exp) || (SCHEMAS[cl.vct] && validate(SCHEMAS[cl.vct], cl).length)) { rec('OATP-CRED-MALFORMED', o.needed); return null; }
    if (now > cl.exp + SKEW || now < (cl.nbf ?? cl.iat) - SKEW) { rec('OATP-CRED-EXPIRED', o.needed); return null; }
    if (cl.exp - cl.iat > o.maxLifetime(cl)) { rec('OATP-CRED-LIFETIME', o.needed); return null; }
    if (o.holderBinding && cnfJkt(cl.cnf) !== safeThumb(st.key)) { rec('OATP-CRED-BINDING', o.needed); return null; }
    if (o.statusRequired(cl) && !cl.status) { rec('OATP-CRED-MALFORMED', o.needed); return null; }
    if (cl.status) {
      const s = this.statusOf(cl.status.status_list ?? {}, keys, statusHosts);
      if (s === 'revoked') { rec('OATP-CRED-REVOKED', o.needed); return null; }
      if (s === 'unavailable') {
        const keep = R.on_status_unavailable === 'accept-and-report';
        rec('OATP-STATUS-UNAVAILABLE', o.needed && !keep);
        st.statusUnavailable.push(o.kind);
        if (!keep) return null;
      }
    }
    st.checked.push(o.kind);
    return { claims: cl, maxLevel, signerJwk: v.jwk };
  }

  verifyCredentials(ctx) {
    const { st, needs, rec, res, action } = ctx;
    const op = st.op;
    const of = (vct) => st.creds.filter((c) => c.payload?.vct === vct);

    // AOC: operator assurance (Q2) and accountability (Q8)
    for (const c of of('oatp:operator:0.1')) {
      const r = this.checkCred(c, { kind: 'aoc', role: 'operator-verifier', needed: needs.aoc, statusRequired: () => true, maxLifetime: () => 365 * DAY }, ctx);
      if (!r) continue;
      const cl = r.claims;
      if (cl.sub !== op.operator_id) { rec('OATP-CRED-SUBJECT', needs.aoc); continue; }
      const pin = cnfJkt(cl.cnf);
      if (cl.cnf && (!pin || (pin !== st.aicSignerJkt && pin !== safeThumb(st.key)))) { rec('OATP-CRED-BINDING', needs.aoc); continue; } // a cnf that names no key pins nothing
      let level = Math.min(cl.operator.assurance, r.maxLevel);
      if (level === 3 && !cl.accountable_party.terms_uri) level = 2;
      if (res.oal === 1) res.oal = Math.max(1, level);
      st.aoc = cl;
      res.answers.q2_operator = { operator_id: op.operator_id, assurance: res.oal, jurisdiction: cl.operator.jurisdiction, entity_type: cl.operator.entity_type, ...(cl.operator.legal_name ? { legal_name: cl.operator.legal_name } : {}) };
      const a = cl.accountable_party;
      res.answers.q8_accountable = { role: a.role, abuse_contact: a.abuse_contact, dispute_uri: a.dispute_uri, verified_by: cl.iss };
      break;
    }

    // ADC: owner (Q3) and authority (Q4)
    for (const c of of('oatp:delegation:0.1')) {
      const iss = String(c.payload.iss ?? '');
      let o; let modeB = null;
      if (iss.startsWith('urn:oatp:principal-key:')) {
        const jkt = iss.slice('urn:oatp:principal-key:'.length);
        const idc = st.creds.find((x) => !String(x.payload?.vct ?? '').startsWith('oatp:') && cnfJkt(x.payload?.cnf) === jkt);
        const id = idc && this.checkCred(idc, { kind: 'identity', role: 'identity-issuer', needed: needs.adc, statusRequired: (cl) => cl.exp - cl.iat > DAY, maxLifetime: () => 365 * DAY }, ctx);
        if (!id || !id.claims.cnf?.jwk || safeThumb(id.claims.cnf.jwk) !== jkt) { rec('OATP-DEL-CHAIN', needs.adc); continue; }
        modeB = id;
        o = { kind: 'adc', keys: [id.claims.cnf.jwk], maxLevel: id.maxLevel, statusHosts: [], needed: needs.adc, holderBinding: true, statusRequired: () => false, maxLifetime: () => DAY };
      } else {
        o = { kind: 'adc', role: 'delegation-issuer', needed: needs.adc, holderBinding: true, statusRequired: (cl) => cl.exp - cl.iat > DAY, maxLifetime: () => 30 * DAY };
      }
      const r = this.checkCred(c, o, ctx);
      if (!r) continue;
      const cl = r.claims;
      const m = this.evaluateMandate(cl, action, ctx.ctx.amount, ctx.ctx.txid);
      if (m.code) { rec(m.code, needs.adc); continue; }
      const level = modeB ? r.maxLevel : Math.min(Math.max(0, IAL.indexOf(cl.principal.assurance)), r.maxLevel);
      res.ial = IAL[level];
      st.adc = { claims: cl, detail: m.detail };
      res.answers.q3_owner = { assurance: res.ial, entity_type: cl.principal.entity_type, mode: modeB ? 'principal-signed' : 'issuer-attested', issuer: modeB ? modeB.claims.iss : cl.iss, ...(cl.principal.pairwise_id ? { pairwise_id: cl.principal.pairwise_id } : {}) };
      res.answers.q4_authority = { jti_hash: sha256b64u(cl.jti).slice(0, 16), actions: m.detail.actions, max_per_transaction: fmtMoney(m.detail.max_per_transaction), max_total: fmtMoney(m.detail.max_total), expires: cl.exp };
      break;
    }

    // SAA: assessment (Q5)
    for (const c of of('oatp:assessment:0.1')) {
      const self = c.payload.iss === op.operator_id;
      const life = (cl) => ((cl.assessment?.level ?? 1) >= 2 ? 180 : 90) * DAY;
      const r = this.checkCred(c, self
        ? { kind: 'saa', keys: this.directory(op).keys ?? [], maxLevel: 1, statusHosts: [hostOf(op.operator_id)], needed: needs.saa, statusRequired: () => false, maxLifetime: life }
        : { kind: 'saa', role: 'assessor', needed: needs.saa, statusRequired: () => true, maxLifetime: life }, ctx);
      if (!r) continue;
      const cl = r.claims; const a = cl.assessment;
      if (cl.sub !== op.operator_id) { rec('OATP-CRED-SUBJECT', needs.saa); continue; }
      if (a.scope.actions && !a.scope.actions.includes(action)) { rec('OATP-ASSESS-SCOPE', needs.saa); continue; }
      let level = Math.min(a.level, r.maxLevel, self ? 1 : 3);
      if (st.aic) {
        if (a.scope.agent_id !== st.aic.sub || a.scope.software.name !== st.aic.software.name || !caretMatches(a.scope.software.versions, st.aic.software.version)) { rec('OATP-ASSESS-SCOPE', needs.saa); continue; }
      } else level = Math.min(level, 1); // version cannot be checked without an AIC
      st.saaValid = true;
      if (level > res.asl) {
        res.asl = level;
        res.answers.q5_assessment = { level, assessor: cl.iss, independence: a.independence, expires: cl.exp };
      }
    }
  }

  /** credential-profiles.md 5.4, with the amount computed by the merchant. */
  evaluateMandate(cl, action, amount, txid) {
    const forAction = cl.authorization_details.filter((d) => d.type === 'oatp_commerce' && d.actions.includes(action));
    if (!forAction.length) return { code: 'OATP-DEL-ACTION' };
    const d = forAction.find((x) => x.locations.includes(this.origin) || (x.locations.includes('*') && (action !== 'pay' || x.max_per_transaction)));
    if (!d) return { code: 'OATP-DEL-AUDIENCE' };
    if (amount) {
      if ([d.max_per_transaction, d.max_total].some((m) => m && m.currency !== amount.currency)) return { code: 'OATP-DEL-CURRENCY' };
      if (d.max_per_transaction && minor(amount) > minor(d.max_per_transaction)) return { code: 'OATP-DEL-AMOUNT' };
      if (d.max_total) {
        const l = this.ledger.get(`${cl.iss}|${cl.jti}`);
        const add = l?.txids.has(txid) ? 0n : minor(amount); // a txid is one merchant transaction (order then pay of one basket)
        if ((l?.total ?? 0n) + add > minor(d.max_total)) return { code: 'OATP-DEL-TOTAL' };
      }
    }
    return { detail: d };
  }

  /**
   * V10: reserve the amount in the spend ledger in the same step as the check, so no concurrent request can
   * pass the check in between. Keyed by (iss, jti): in Mode B the principal chooses the jti.
   */
  reserve(cl, txid, amount) {
    const key = `${cl.iss}|${cl.jti}`;
    const l = this.ledger.get(key) ?? { total: 0n, txids: new Map() };
    const e = { key, txid, amount, reserved: !l.txids.has(txid) };
    if (e.reserved) { l.txids.set(txid, minor(amount)); l.total += minor(amount); }
    this.ledger.set(key, l);
    return e;
  }

  /** The merchant committed the transaction: the reservation stands. */
  commit(res) { if (res.ledgerEntry) res.ledgerEntry.committed = true; }

  /** The transaction failed: give back what this request reserved. */
  release(res) {
    const e = res.ledgerEntry;
    if (!e?.reserved || e.committed) return;
    const l = this.ledger.get(e.key);
    if (l?.txids.has(e.txid)) { l.total -= l.txids.get(e.txid); l.txids.delete(e.txid); }
    e.reserved = false;
  }

  /** Staged distrust: was this exact credential in every named issuance log before T? */
  inIssuanceLog(jwt, { before, uris }) {
    const digest = sha256b64u(jwt);
    return uris.every((uri) => {
      try {
        const r = this.net.fetch(uri, { maxBytes: 2 * 1024 * 1024 });
        return r.status === 200 && JSON.parse(r.body).entries.some((e) => e.sha256 === digest && Number.isInteger(e.logged_at) && e.logged_at <= before);
      } catch { return false; }
    });
  }

  record(res) {
    const a = res.answers;
    const op = a.q6_genuine ? (a.q2_operator?.operator_id ?? 'unattributed') : 'unsigned';
    const agent = a.q1_agent?.software ? a.q1_agent.agent_id : undefined; // never a keyid
    const key = JSON.stringify([op, agent, res.action, res.mode, res.decision]);
    let r = this.counters.get(key);
    if (!r) this.counters.set(key, (r = { operator_id: op, ...(agent ? { agent_id: agent } : {}), action: res.action, mode: res.mode, result: res.decision, count: 0, errors: {}, observed: { operator_assurance: 0, assessment_level: 0, owner_assurance: 'none' } }));
    r.count++;
    for (const e of res.errors) r.errors[e] = (r.errors[e] ?? 0) + 1;
    r.observed.operator_assurance = Math.max(r.observed.operator_assurance, res.oal);
    r.observed.assessment_level = Math.max(r.observed.assessment_level, res.asl);
    if (IAL.indexOf(res.ial) > IAL.indexOf(r.observed.owner_assurance)) r.observed.owner_assurance = res.ial;
  }

  /** Aggregate report (agent-acceptance-policy.md 8): counts only, rows under k folded into 'other'. */
  report({ k = 5, operator, start, end } = {}) {
    const rows = [...this.counters.values()].filter((r) => !operator || r.operator_id === operator).map((r) => structuredClone(r));
    const records = rows.filter((r) => r.count >= k);
    const folded = new Map();
    for (const r of rows.filter((x) => x.count < k)) {
      const fk = JSON.stringify([r.action, r.mode, r.result]);
      const f = folded.get(fk) ?? { operator_id: 'other', action: r.action, mode: r.mode, result: r.result, count: 0, errors: {} };
      f.count += r.count;
      for (const [e, n] of Object.entries(r.errors)) f.errors[e] = (f.errors[e] ?? 0) + n;
      folded.set(fk, f);
    }
    for (const r of [...records, ...folded.values()]) if (!Object.keys(r.errors).length) delete r.errors;
    const iso = (t) => new Date(t * 1000).toISOString().replace('.000Z', 'Z');
    return {
      oatp_report: '0.1', reporter: { domain: this.authority }, policy_id: this.policy.policy_id,
      period: { start: start ?? iso(this.startedAt), end: end ?? iso(this.clock.now()) },
      records: [...records, ...folded.values()],
    };
  }
}
