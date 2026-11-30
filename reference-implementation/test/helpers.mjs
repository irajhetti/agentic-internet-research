// Test harness: an in-process server on an ephemeral 127.0.0.1 port with its own temp data dir.
import { createHash, randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { demoHuman } from '../agents/demo-human.mjs';
import { createApp } from '../src/server.mjs';

export const PASSWORD = 'test-password-123';
const HIGH = { ip: 1e6, anonymous: 1e6, signed: 1e6, client: 1e6, human: 1e6 };

export async function start({ limits, ...opts } = {}) {
  const dataDir = mkdtempSync(join(tmpdir(), 'hh-test-'));
  const clock = { offset: 0 };
  const app = createApp({ dataDir, humanPassword: PASSWORD, now: () => Date.now() + clock.offset, limits: { ...HIGH, ...limits }, ...opts });
  const base = await app.listen(0);
  return {
    app, base, clock, ctx: app.ctx, dataDir,
    human: (o = {}) => demoHuman({ baseUrl: base, password: PASSWORD, ...o }),
    close: async () => {
      await app.close();
      rmSync(dataDir, { recursive: true, force: true });
    },
  };
}

export const pkce = () => {
  const verifier = randomBytes(32).toString('base64url');
  return { verifier, challenge: createHash('sha256').update(verifier).digest('base64url') };
};

export function authorizeUrl(base, { clientId = 'harbour-demo-agent', redirectUri = 'http://127.0.0.1/callback', scope, challenge, method = 'S256', state = 'st-123' }) {
  const u = new URL('/oauth/authorize', base);
  Object.entries({ response_type: 'code', client_id: clientId, redirect_uri: redirectUri, scope, state, code_challenge: challenge, code_challenge_method: method })
    .forEach(([k, v]) => u.searchParams.set(k, v));
  return u.href;
}

export const tokenRequest = (base, form) =>
  fetch(`${base}/oauth/token`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(form) });

// Full consent + token exchange. Returns tokens plus the human who granted them.
export async function authorise(s, { scope = 'catalog:read orders:create orders:read returns:create', consent = {}, human = s.human(), clientId = 'harbour-demo-agent', redirectUri = 'http://127.0.0.1/callback' } = {}) {
  const { verifier, challenge } = pkce();
  const back = new URL(await human.consent(authorizeUrl(s.base, { clientId, redirectUri, scope, challenge }), consent));
  const r = await tokenRequest(s.base, { grant_type: 'authorization_code', code: back.searchParams.get('code'), redirect_uri: redirectUri, client_id: clientId, code_verifier: verifier });
  return { ...(await r.json()), human };
}

// JSON API client bound to a token.
export const client = (base, token) => async (method, path, body, headers = {}) => {
  const r = await fetch(base + path, {
    method,
    headers: { ...(token && { authorization: `Bearer ${token}` }), ...(body !== undefined && { 'content-type': 'application/json' }), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {}
  return { status: r.status, body: json ?? text, headers: r.headers };
};

// Cart + checkout session in one go.
export async function checkout(api, items, extra = {}) {
  const slots = (await api('GET', '/api/delivery/slots')).body.slots;
  const cart = await api('POST', '/api/carts', { items });
  const session = await api('POST', '/api/checkout-sessions', { cart_id: cart.body.id, delivery_slot_id: slots.find((x) => x.available).id, ...extra });
  return session.body;
}
export const confirm = (api, id, key = randomBytes(12).toString('hex')) => api('POST', `/api/checkout-sessions/${id}/confirm`, undefined, { 'idempotency-key': key });
