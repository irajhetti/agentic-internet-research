// RFC 9421 HTTP Message Signatures: signature base, signing, parsing, plus RFC 9530 Content-Digest.
// Requests are plain objects: { method, url: '/path?query', headers: { lower-case: value }, body }.
import { createHash } from 'node:crypto';
import { rawSign, rawVerify } from './crypto.js';
import { parseDictionary, serializeInnerList } from './sf.js';

const DERIVED = new Set(['@method', '@authority', '@scheme', '@target-uri', '@request-target', '@path', '@query']);

/** Value of one covered component (RFC 9421 section 2). `ctx` gives the authority and scheme the verifier serves. */
export function componentValue(name, req, ctx) {
  const [path, query] = splitUrl(req.url);
  switch (name) {
    case '@method': return req.method.toUpperCase();
    case '@authority': return ctx.authority.toLowerCase();
    case '@scheme': return (ctx.scheme ?? 'https').toLowerCase();
    case '@target-uri': return `${ctx.scheme ?? 'https'}://${ctx.authority.toLowerCase()}${req.url}`;
    case '@request-target': return req.url;
    case '@path': return path || '/';
    case '@query': return `?${query ?? ''}`;
    default: {
      if (name.startsWith('@')) throw new Error(`unsupported derived component ${name}`);
      const v = req.headers[name];
      if (v === undefined) throw new Error(`covered header ${name} absent`);
      const s = (Array.isArray(v) ? v.map((x) => String(x).trim()).join(', ') : String(v).trim());
      if (/[\r\n]/.test(s)) throw new Error('obs-fold or newline in header');
      return s;
    }
  }
}

export function splitUrl(url) {
  const i = url.indexOf('?');
  return i < 0 ? [url, undefined] : [url.slice(0, i), url.slice(i + 1)];
}

/** components: array of names; params: ordered object (created, expires, nonce, keyid, alg, tag). */
export function signatureBase(req, components, params, ctx) {
  if (new Set(components).size !== components.length) throw new Error('duplicate component');
  const sigParams = serializeInnerList(components.map((c) => ({ value: c, params: {} })), params);
  const lines = components.map((c) => `"${c}": ${componentValue(c, req, ctx)}`);
  lines.push(`"@signature-params": ${sigParams}`);
  return { base: lines.join('\n'), sigParams };
}

export function signRequest(req, { key, components, params, label = 'sig1', ctx }) {
  const { base, sigParams } = signatureBase(req, components, params, ctx);
  const sig = rawSign(key, Buffer.from(base));
  req.headers['signature-input'] = `${label}=${sigParams}`;
  req.headers.signature = `${label}=:${sig.toString('base64')}:`;
  return req;
}

/**
 * Parse Signature-Input and Signature. Returns null when absent, { error } when malformed,
 * else the list of { label, components, params, signature }.
 */
export function parseSignatures(req) {
  const si = req.headers['signature-input'];
  const sg = req.headers.signature;
  if (si === undefined && sg === undefined) return null;
  try {
    const inputs = parseDictionary(si);
    const sigs = parseDictionary(sg);
    const out = [];
    for (const [label, m] of inputs) {
      if (!m.inner) throw new Error('Signature-Input member not an inner list');
      const comps = m.value.map((it) => {
        if (typeof it.value !== 'string' || Object.keys(it.params).length) throw new Error('component parameters unsupported');
        return it.value;
      });
      const s = sigs.get(label);
      if (!s?.value?.bytes) throw new Error('no Signature for label');
      out.push({ label, components: comps, params: m.params, signature: s.value.bytes });
    }
    return out;
  } catch (e) { return { error: e.message }; }
}

export function verifySignature(req, parsed, jwk, ctx) {
  const { base } = signatureBase(req, parsed.components, parsed.params, ctx);
  return rawVerify(jwk, Buffer.from(base), parsed.signature);
}

export const contentDigest = (body) => `sha-256=:${createHash('sha256').update(body).digest('base64')}:`;

/** RFC 9530: true if every sha-256 / sha-512 member matches and at least one is present. */
export function digestMatches(header, body) {
  try {
    const d = parseDictionary(header);
    let seen = 0;
    for (const alg of ['sha-256', 'sha-512']) {
      const m = d.get(alg);
      if (!m) continue;
      seen++;
      const want = createHash(alg.replace('-', '')).update(body).digest();
      if (!m.value?.bytes || !want.equals(m.value.bytes)) return false;
    }
    return seen > 0;
  } catch { return false; }
}
