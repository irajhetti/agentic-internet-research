// Agent Acceptance Policy: baseline profile, effective requirements, route classification,
// validation and agent-side discovery (agent-acceptance-policy.md).
import { readFileSync } from 'node:fs';
import { minor, sha256b64u } from './crypto.js';
import { parsePolicyRecord } from './dns.js';
import { validate } from './schema.js';

const SPEC = new URL('../../specification/', import.meta.url);
export const loadSchema = (name) => JSON.parse(readFileSync(new URL(`schemas/${name}.schema.json`, SPEC)));
export const loadExample = (name) => JSON.parse(readFileSync(new URL(`examples/${name}.json`, SPEC)));
const POLICY_SCHEMA = loadSchema('acceptance-policy');

export const ACTIONS = ['read', 'quote', 'book', 'order', 'pay'];
export const IAL = ['none', 'ial1', 'ial2', 'ial3'];

// Section 6.3. A verifier fills every field a policy leaves out with these values.
const open = { signature: 'optional', operator_assurance: 0, owner_assurance: 'none', delegation: 'none', assessment_level: 0, accountability: false, on_status_unavailable: 'accept-and-report' };
export const BASELINE = {
  read: open,
  quote: open,
  book: { signature: 'required', operator_assurance: 1, owner_assurance: 'ial1', delegation: 'required', assessment_level: 0, accountability: false, on_status_unavailable: 'accept-and-report' },
  order: { signature: 'required', operator_assurance: 1, owner_assurance: 'ial1', delegation: 'required', assessment_level: 1, accountability: true, on_status_unavailable: 'reject' },
  pay: { signature: 'required', operator_assurance: 1, owner_assurance: 'ial2', delegation: 'required', assessment_level: 1, accountability: true, on_status_unavailable: 'reject' },
};
export const DEFAULT_ON_FAIL = { read: 'allow-and-report', quote: 'allow-and-report', book: 'challenge', order: 'reject', pay: 'reject' };

const ORDERS = {
  signature: ['none', 'optional', 'required'],
  owner_assurance: IAL,
  delegation: ['none', 'required'],
  accountability: [false, true],
  on_status_unavailable: ['accept-and-report', 'reject'],
  on_fail: ['allow-and-report', 'challenge', 'reject'],
};
function stricter(field, a, b) {
  if (a === undefined) return b;
  if (b === undefined) return a;
  if (field === 'max_amount') return a.currency !== b.currency ? b : (minor(a) <= minor(b) ? a : b);
  if (ORDERS[field]) return ORDERS[field].indexOf(a) >= ORDERS[field].indexOf(b) ? a : b;
  return Math.max(a, b);
}

/** Effective requirements R for an action: policy rule, baseline gaps, then tiers (which only raise). */
export function effectiveRequirements(policy, action, operatorDailyCount = 0) {
  const base = BASELINE[action] ?? BASELINE.order; // shortcut: x- extension actions take the order baseline
  const rule = policy?.actions?.[action] ?? {};
  const R = { ...base, ...(rule.requirements ?? {}), on_fail: rule.on_fail ?? DEFAULT_ON_FAIL[action] ?? 'reject' };
  for (const tier of policy?.tiers ?? []) {
    if (operatorDailyCount < tier.min_requests_per_day) continue;
    const t = tier.actions?.[action];
    if (!t) continue;
    for (const [k, v] of Object.entries({ ...t.requirements, on_fail: t.on_fail })) R[k] = stricter(k, R[k], v);
  }
  if (R.owner_assurance !== 'none') R.delegation = 'required'; // section 6.1
  return R;
}

/**
 * Path as the router sees it: no query or fragment, no ';' parameters, percent-decoded, duplicate slashes
 * and dot segments removed, lower case. null if it cannot be decoded (the caller then treats it as unmatched).
 */
export function normalisePath(url) {
  try {
    const raw = String(url).split(/[?#]/)[0].replace(/;[^/]*/g, '');
    return new URL(decodeURIComponent(raw).replace(/\/{2,}/g, '/'), 'https://x.invalid').pathname.toLowerCase();
  } catch { return null; }
}

/** Section 6.5: from the merchant's own routes only. Unclassified: GET/HEAD -> read, anything else -> pay (strictest). */
export function classify(routes, req) {
  const path = normalisePath(req.url);
  const r = path !== null && routes.find((x) => (!x.method || x.method === req.method) && path.startsWith(x.path_prefix.toLowerCase()));
  return r ? r.action : (['GET', 'HEAD'].includes(req.method) ? 'read' : 'pay');
}

export const MANDATORY_COMPONENTS = ['@method', '@authority', '@path', 'signature-agent'];

export function validatePolicy(doc) {
  const errors = validate(POLICY_SCHEMA, doc);
  if (doc?.oatp !== '0.1') errors.push('unsupported oatp version');
  const comps = doc?.signature?.required_components;
  if (Array.isArray(comps) && MANDATORY_COMPONENTS.some((c) => !comps.includes(c))) errors.push(`signature.required_components must include ${MANDATORY_COMPONENTS.join(', ')}`);
  return errors;
}

// shortcut: last two labels instead of the Public Suffix List; wrong for e.g. *.co.uk, upgrade before any real use.
export const registrableDomain = (host) => host.split('.').slice(-2).join('.');

function acceptable(doc, host, now) {
  return validatePolicy(doc).length === 0
    && (doc.domain === host || doc.domain === registrableDomain(host))
    && Date.parse(doc.expires_at) / 1000 > now;
}

/**
 * Agent-side discovery (section 3.2, rule 4): DNS at the exact host, DNS at the registrable domain,
 * then the well-known URI on the exact host. A DNS record whose `h` does not match makes the policy
 * absent; we deliberately do NOT fall through to the bare well-known URI in that case, or a web-only
 * attacker would win anyway (finding F-2 in the prototype README).
 */
export function discoverPolicy({ dns, net, host, now }) {
  const fetchDoc = (url) => {
    try { const r = net.fetch(url, { maxBytes: 256 * 1024 }); return r.status === 200 ? r.body : null; } catch { return null; }
  };
  for (const name of [...new Set([host, registrableDomain(host)])]) {
    const recs = dns.resolveTxt(`_agent-policy.${name}`).filter((t) => /^v=OATP1\s*(;|$)/.test(t));
    if (recs.length !== 1) continue; // none, or more than one: the DNS record is absent
    const rec = parsePolicyRecord(recs[0]);
    if (!rec) continue;
    const bytes = fetchDoc(rec.u ?? `https://${name}/.well-known/agent-acceptance-policy`);
    if (!bytes) continue;
    if (rec.h && sha256b64u(bytes) !== rec.h) return { policy: null, reason: 'digest-mismatch' };
    let doc; try { doc = JSON.parse(bytes); } catch { continue; }
    if (acceptable(doc, host, now)) return { policy: doc, source: 'dns', pinned: Boolean(rec.h) };
  }
  const bytes = fetchDoc(`https://${host}/.well-known/agent-acceptance-policy`);
  if (bytes) {
    try { const doc = JSON.parse(bytes); if (acceptable(doc, host, now)) return { policy: doc, source: 'well-known', pinned: false }; } catch { /* absent */ }
  }
  return { policy: null, reason: 'absent' };
}
