// HTTP Message Signatures (RFC 9421) with Ed25519, profiled as in Web Bot Auth
// (draft-meunier-web-bot-auth-architecture-05): tag="web-bot-auth", keyid = JWK SHA-256
// thumbprint, Signature-Agent as a structured-field dictionary whose member is signed.
// Subset only: one signature per request that must cover @method, @authority and @path (each
// once), plus optional lowercase header fields (including "signature-agent";key="<label>").
import { createHash, createPrivateKey, createPublicKey, randomBytes, sign, verify } from 'node:crypto';
import { b64url, HttpError } from './util.mjs';

const MAX_VALIDITY_S = 3600; // the draft recommends at most 24 h; we are stricter
const CLOCK_SKEW_S = 5;

export const thumbprint = (jwk) =>
  b64url(createHash('sha256').update(`{"crv":"Ed25519","kty":"OKP","x":"${jwk.x}"}`).digest());

export const publicJwk = ({ kty, crv, x }) => ({ kty, crv, x, kid: thumbprint({ x }), alg: 'Ed25519', use: 'sig' });

// Parse a Signature-Agent field: dictionary form (sig1="https://...") or legacy sf-string ("https://...").
function parseSignatureAgent(value) {
  // Null-prototype objects: member names come from the client ("constructor", "__proto__").
  const out = Object.create(null);
  if (!value) return out;
  if (value.trim().startsWith('"')) return Object.assign(out, { '': value.trim() });
  for (const m of value.matchAll(/([a-z*][a-z0-9_.*-]*)=("[^"\\]*")/g)) out[m[1]] = m[2];
  return out;
}

function componentValue(comp, req, agents) {
  const [, name, key] = /^"([^"]+)"(?:;key="([^"]+)")?$/.exec(comp) ?? [];
  if (!name) throw new HttpError(401, 'invalid_signature', `unsupported component ${comp}`);
  const url = new URL(req.url, 'http://placeholder');
  if (name === '@method') return req.method.toUpperCase();
  if (name === '@authority') return String(req.headers.host ?? '').toLowerCase();
  if (name === '@path') return url.pathname;
  if (name.startsWith('@') || name !== name.toLowerCase()) throw new HttpError(401, 'invalid_signature', `unsupported component ${name}`);
  if (name === 'signature-agent' && key !== undefined) {
    if (!agents[key]) throw new HttpError(401, 'invalid_signature', `Signature-Agent has no member ${key}`);
    return agents[key];
  }
  const v = req.headers[name];
  if (v === undefined) throw new HttpError(401, 'invalid_signature', `covered header ${name} is missing`);
  return (Array.isArray(v) ? v.join(', ') : String(v)).trim();
}

const buildBase = (components, paramsStr, req, agents) =>
  [...components.map((c) => `${c}: ${componentValue(c, req, agents)}`), `"@signature-params": ${paramsStr}`].join('\n');

// Verify the request's signature. Returns {keyid, agent} or throws 401.
// trusted: { [signatureAgentUrl]: [publicJwk, ...] }  nonces: Map of seen nonces (replay cache)
export function verifyRequest(req, { trusted, nonces, now = Date.now() }) {
  const input = req.headers['signature-input'];
  const sigHeader = req.headers['signature'];
  const fail = (why) => {
    throw new HttpError(401, 'invalid_signature', why);
  };
  if (!sigHeader) fail('Signature-Input without Signature');
  const m = /^\s*([a-z][a-z0-9_-]*)=(\(([^()]*)\)((?:;[a-z]+=(?:"[^"\\]*"|\d+))*))\s*$/i.exec(input);
  if (!m) fail('Signature-Input must hold exactly one well-formed signature');
  const [, label, paramsStr, inner, paramPart] = m;
  const components = inner.match(/"[^"]+"(?:;key="[^"]+")?/g) ?? [];
  const params = Object.fromEntries([...paramPart.matchAll(/;([a-z]+)=("([^"]*)"|(\d+))/g)].map((p) => [p[1], p[3] ?? Number(p[4])]));
  const sm = new RegExp(`(?:^|,)\\s*${label}=:([A-Za-z0-9+/=]+):`).exec(sigHeader);
  if (!sm) fail(`Signature has no member ${label}`);

  if (params.tag !== 'web-bot-auth') fail('tag must be "web-bot-auth"');
  if (params.alg !== undefined && params.alg !== 'ed25519') fail('only alg="ed25519" is supported');
  if (!Number.isInteger(params.created) || !Number.isInteger(params.expires)) fail('created and expires are required');
  if (typeof params.keyid !== 'string' || typeof params.nonce !== 'string' || params.nonce.length < 16) fail('keyid and nonce are required');
  const t = Math.floor(now / 1000);
  if (params.created > t + CLOCK_SKEW_S) fail('signature created in the future');
  if (params.expires <= t) fail('signature expired');
  if (params.expires - params.created > MAX_VALIDITY_S) fail(`signature validity exceeds ${MAX_VALIDITY_S}s`);
  for (const c of ['"@method"', '"@authority"', '"@path"']) if (!components.includes(c)) fail(`${c} must be covered`);
  if (new Set(components).size !== components.length) fail('a component is covered more than once'); // RFC 9421 section 2

  const agents = parseSignatureAgent(req.headers['signature-agent']);
  let keys;
  if (req.headers['signature-agent']) {
    const signed = components.find((c) => c.startsWith('"signature-agent"'));
    if (!signed) fail('Signature-Agent must be covered by the signature');
    const member = /;key="([^"]+)"/.exec(signed)?.[1] ?? '';
    const url = agents[member]?.slice(1, -1);
    keys = Object.hasOwn(trusted, url ?? '') ? trusted[url] : null;
    if (!keys) fail('unknown Signature-Agent: this sandbox only trusts its own demo agent directory');
  } else keys = Object.values(trusted).flat();
  const jwk = keys.find((k) => thumbprint(k) === params.keyid);
  if (!jwk) fail('unknown keyid');

  const base = buildBase(components, paramsStr, req, agents);
  const key = createPublicKey({ key: { kty: 'OKP', crv: 'Ed25519', x: jwk.x }, format: 'jwk' });
  if (!verify(null, Buffer.from(base), key, Buffer.from(sm[1], 'base64'))) fail('signature does not verify');

  // Replay protection: a nonce is accepted once until the signature expires.
  const nonceKey = `${params.keyid}:${params.nonce}`;
  if (nonces.size > 20000) for (const [k, exp] of nonces) if (exp <= t) nonces.delete(k);
  if ((nonces.get(nonceKey) ?? 0) > t) fail('nonce replayed');
  nonces.set(nonceKey, params.expires);
  return { keyid: params.keyid, agent: agents[Object.keys(agents)[0]]?.slice(1, -1) ?? null };
}

// Client side: headers to add to a request. privateJwk is an Ed25519 private JWK.
export function signRequest({ method, url, privateJwk, signatureAgent, now = Date.now(), ttl = 60, label = 'sig1' }) {
  const u = new URL(url);
  const headers = { host: u.host };
  const components = ['"@method"', '"@authority"', '"@path"'];
  if (signatureAgent) {
    headers['signature-agent'] = `${label}="${signatureAgent}"`;
    components.push(`"signature-agent";key="${label}"`);
  }
  const created = Math.floor(now / 1000);
  const paramsStr =
    `(${components.join(' ')});created=${created};expires=${created + ttl};keyid="${thumbprint(privateJwk)}"` +
    `;alg="ed25519";nonce="${randomBytes(64).toString('base64url')}";tag="web-bot-auth"`;
  const base = buildBase(components, paramsStr, { method, url: u.pathname + u.search, headers }, parseSignatureAgent(headers['signature-agent']));
  const signature = sign(null, Buffer.from(base), createPrivateKey({ key: privateJwk, format: 'jwk' })).toString('base64');
  const out = { 'Signature-Input': `${label}=${paramsStr}`, Signature: `${label}=:${signature}:` };
  if (signatureAgent) out['Signature-Agent'] = headers['signature-agent'];
  return out;
}
