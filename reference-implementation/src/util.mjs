import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

export const sha256 = (s) => createHash('sha256').update(s).digest('hex');
export const b64url = (buf) => Buffer.from(buf).toString('base64url');
export const secret = (prefix = '') => prefix + randomBytes(32).toString('base64url');
export const newId = (prefix) => `${prefix}_${randomBytes(9).toString('base64url').replace(/[-_]/g, 'x')}`;

// Constant-time comparison of two strings of any length.
export const safeEqual = (a, b) =>
  timingSafeEqual(createHash('sha256').update(String(a)).digest(), createHash('sha256').update(String(b)).digest());

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Money is integer pence everywhere; these are the only conversions, and they never use floats.
export const pounds = (p) => `${Math.floor(p / 100)}.${String(p % 100).padStart(2, '0')}`;
export const gbp = (p) => `£${pounds(p)}`;
export function parsePounds(s) {
  const m = /^\s*£?(\d{1,5})(?:\.(\d{2}))?\s*$/.exec(String(s ?? ''));
  return m ? Number(m[1]) * 100 + Number(m[2] ?? 0) : null;
}

export class HttpError extends Error {
  constructor(status, code, detail, headers = {}) {
    super(detail || code);
    Object.assign(this, { status, code, detail: detail || code, headers });
  }
}

export async function readBody(req, limit) {
  const declared = Number(req.headers['content-length'] || 0);
  if (declared > limit) throw new HttpError(413, 'payload_too_large', `Request bodies are limited to ${limit} bytes`);
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new HttpError(413, 'payload_too_large', `Request bodies are limited to ${limit} bytes`);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export function parseJson(raw, req) {
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) throw new HttpError(415, 'unsupported_media_type', 'Send application/json');
  try {
    return JSON.parse(raw);
  } catch {
    throw new HttpError(400, 'invalid_json', 'Body is not valid JSON');
  }
}

export function parseForm(raw, req) {
  if (!/^application\/x-www-form-urlencoded\b/i.test(req.headers['content-type'] || ''))
    throw new HttpError(415, 'unsupported_media_type', 'Send application/x-www-form-urlencoded');
  return new URLSearchParams(raw);
}

export function send(res, status, body, type = 'application/json; charset=utf-8', headers = {}) {
  const payload = typeof body === 'string' ? body : JSON.stringify(body, null, 2);
  res.writeHead(status, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(payload), ...headers });
  res.end(payload);
}

export const redirect = (res, location, headers = {}) => {
  res.writeHead(302, { Location: location, 'Content-Length': 0, ...headers });
  res.end();
};

export function cookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}

// Validation helpers for untrusted input.
export function int(v, min, max, name) {
  if (!Number.isInteger(v) || v < min || v > max) throw new HttpError(400, 'invalid_request', `${name} must be an integer from ${min} to ${max}`);
  return v;
}
export function str(v, re, name) {
  if (typeof v !== 'string' || !re.test(v)) throw new HttpError(400, 'invalid_request', `${name} is missing or invalid`);
  return v;
}
