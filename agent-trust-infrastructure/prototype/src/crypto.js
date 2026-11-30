// Thin helpers over node:crypto. No new cryptography: Ed25519 (and ES256 for verification), SHA-256,
// RFC 7638 thumbprints and RFC 7515 compact JWS.
import { createHash, createHmac, createPublicKey, generateKeyPairSync, randomBytes, randomInt, sign, verify } from 'node:crypto';

export const b64u = (buf) => Buffer.from(buf).toString('base64url');
export const fromB64u = (s) => Buffer.from(s, 'base64url');
export const sha256 = (data) => createHash('sha256').update(data).digest();
export const sha256b64u = (data) => b64u(sha256(data));
export const randomId = (n = 16) => b64u(randomBytes(n));
export const hmacB64u = (secret, data) => b64u(createHmac('sha256', secret).update(data).digest());

/** RFC 7638 JWK SHA-256 thumbprint (required members only, lexicographic order). */
export function thumbprint(jwk) {
  if (jwk?.kty === 'OKP') return sha256b64u(JSON.stringify({ crv: jwk.crv, kty: jwk.kty, x: jwk.x }));
  if (jwk?.kty === 'EC') return sha256b64u(JSON.stringify({ crv: jwk.crv, kty: jwk.kty, x: jwk.x, y: jwk.y }));
  throw new Error('unsupported JWK');
}

/** A test-only Ed25519 key pair: { privateKey, jwk (public), jkt }. */
export function genKey(type = 'ed25519') {
  const { privateKey, publicKey } = type === 'es256'
    ? generateKeyPairSync('ec', { namedCurve: 'P-256' })
    : generateKeyPairSync('ed25519');
  const jwk = publicKey.export({ format: 'jwk' });
  return { privateKey, jwk, jkt: thumbprint(jwk) };
}

const keyObjects = new Map();
export function publicKeyObject(jwk) {
  const jkt = thumbprint(jwk);
  let k = keyObjects.get(jkt);
  if (!k) {
    const { kty, crv, x, y } = jwk;
    k = createPublicKey({ key: y ? { kty, crv, x, y } : { kty, crv, x }, format: 'jwk' });
    keyObjects.set(jkt, k);
  }
  return k;
}

export function rawSign(key, data) {
  return key.jwk.kty === 'EC'
    ? sign('sha256', data, { key: key.privateKey, dsaEncoding: 'ieee-p1363' })
    : sign(null, data, key.privateKey);
}
export function rawVerify(jwk, data, sig) {
  try {
    if (jwk.kty === 'OKP' && jwk.crv === 'Ed25519') return verify(null, data, publicKeyObject(jwk), sig);
    if (jwk.kty === 'EC' && jwk.crv === 'P-256') return verify('sha256', data, { key: publicKeyObject(jwk), dsaEncoding: 'ieee-p1363' }, sig);
  } catch { /* malformed key or signature */ }
  return false;
}

// Only asymmetric algorithms: 'none' and HMAC are refused (credential-profiles.md 1.1).
const JWS_ALGS = { EdDSA: 'OKP', ES256: 'EC' };

export function jwsSign(header, payload, key) {
  const alg = key.jwk.kty === 'EC' ? 'ES256' : 'EdDSA';
  const h = b64u(JSON.stringify({ alg, ...header }));
  const p = b64u(typeof payload === 'string' ? payload : JSON.stringify(payload));
  return `${h}.${p}.${b64u(rawSign(key, Buffer.from(`${h}.${p}`)))}`;
}

export function jwsDecode(jws) {
  const parts = String(jws).split('.');
  if (parts.length !== 3) throw new Error('not a compact JWS');
  const header = JSON.parse(fromB64u(parts[0])); const payload = JSON.parse(fromB64u(parts[1]));
  const isObj = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);
  if (!isObj(header) || !isObj(payload)) throw new Error('JWS header and payload must be JSON objects'); // e.g. b64u("null")
  return { header, payload, parts };
}

/** Returns { header, payload, jwk } for the first key in `jwks` that verifies, else null. */
export function jwsVerify(jws, jwks) {
  let d;
  try { d = jwsDecode(jws); } catch { return null; }
  const kty = JWS_ALGS[d.header.alg];
  if (!kty) return null;
  const data = Buffer.from(`${d.parts[0]}.${d.parts[1]}`);
  const sig = fromB64u(d.parts[2]);
  for (const jwk of jwks) if (jwk?.kty === kty && rawVerify(jwk, data, sig)) return { header: d.header, payload: d.payload, jwk };
  return null;
}

// Money as {currency, value: decimal string}; compared in 1/10000 units with BigInt.
export function minor(m) {
  const [i, f = ''] = String(m.value).split('.');
  return BigInt(i) * 10000n + BigInt(f.padEnd(4, '0').slice(0, 4));
}
export const fmtMoney = (m) => (m ? `${m.currency} ${m.value}` : null);
export const money = (currency, units) => ({ currency, value: (Number(units) / 10000).toFixed(2) }); // units: BigInt 1/10000
export const randomBytesInt = (max) => randomInt(max);
