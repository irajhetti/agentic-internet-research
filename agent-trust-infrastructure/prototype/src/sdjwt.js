// SD-JWT (RFC 9901) issuance, presentation and verification: the subset OATP uses.
// Selective disclosure of object properties only (no array elements); no decoys; no Key Binding JWT
// (OATP binds the holder through the RFC 9421 request signature instead, credential-profiles.md 2.2).
import { b64u, fromB64u, jwsDecode, jwsSign, randomId, sha256b64u } from './crypto.js';

export const SD_TYP = 'dc+sd-jwt';

/**
 * @param key issuer signing key; payload claims; sd: dotted paths made selectively disclosable
 * @returns { sdjwt (all disclosures), jwt, disclosures: { path: disclosure } }
 */
export function issueSdJwt({ key, payload, sd = [], kid }) {
  const p = structuredClone(payload);
  const disclosures = {};
  for (const path of sd) {
    const names = path.split('.');
    const name = names.pop();
    const parent = names.reduce((o, n) => o?.[n], p);
    if (!parent || !(name in parent)) continue;
    const d = b64u(JSON.stringify([randomId(16), name, parent[name]]));
    delete parent[name];
    (parent._sd ??= []).push(sha256b64u(d));
    disclosures[path] = d;
  }
  if (sd.length) p._sd_alg = 'sha-256';
  const jwt = jwsSign({ typ: SD_TYP, ...(kid ? { kid } : {}) }, p, key);
  return { jwt, disclosures, payload, sdjwt: `${[jwt, ...Object.values(disclosures)].join('~')}~` };
}

/** Presentation with only the chosen disclosure paths. */
export function present(cred, paths = []) {
  const ds = paths.filter((p) => cred.disclosures[p]).map((p) => cred.disclosures[p]);
  return `${[cred.jwt, ...ds].join('~')}~`;
}

/** Split without verifying: { jwt, disclosures[], header, payload (raw, with _sd) }. Throws if malformed. */
export function parseSdJwt(s) {
  const parts = String(s).split('~');
  if (parts.length < 2 || parts.at(-1) !== '') throw new Error('Key Binding JWT or malformed SD-JWT'); // shortcut: KB-JWT unsupported
  const jwt = parts[0];
  const { header, payload } = jwsDecode(jwt);
  return { raw: s, jwt, disclosures: parts.slice(1, -1), header, payload };
}

/** Replace _sd digests with disclosed claims. Throws on any digest that is not referenced. */
export function processDisclosures(payload, disclosures) {
  const byDigest = new Map();
  for (const d of disclosures) {
    const dig = sha256b64u(d);
    if (byDigest.has(dig)) throw new Error('duplicate disclosure');
    const arr = JSON.parse(fromB64u(d));
    if (!Array.isArray(arr) || arr.length !== 3 || typeof arr[1] !== 'string' || ['_sd', '_sd_alg', '...'].includes(arr[1])) throw new Error('bad disclosure');
    byDigest.set(dig, arr);
  }
  const used = new Set();
  const walk = (o) => {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return o;
    const out = {};
    for (const [k, v] of Object.entries(o)) if (k !== '_sd' && k !== '_sd_alg') out[k] = walk(v);
    for (const dig of o._sd ?? []) {
      const d = byDigest.get(dig);
      if (!d) continue;
      if (d[1] in out) throw new Error('disclosure overwrites claim');
      used.add(dig);
      out[d[1]] = walk(d[2]);
    }
    return out;
  };
  if (payload._sd_alg && payload._sd_alg !== 'sha-256') throw new Error('unsupported _sd_alg');
  const result = walk(payload);
  if (used.size !== byDigest.size) throw new Error('disclosure not referenced by the issuer-signed JWT');
  return result;
}
