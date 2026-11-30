import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { authorise, authorizeUrl, client, pkce, start, tokenRequest } from './helpers.mjs';

let s;
before(async () => (s = await start()));
after(() => s.close());

async function getCode(human, opts = {}) {
  const { verifier, challenge } = pkce();
  const back = new URL(await human.consent(authorizeUrl(s.base, { scope: 'catalog:read orders:create', challenge, ...opts }), opts.consent));
  return { code: back.searchParams.get('code'), verifier, back };
}
const exchange = (code, verifier, extra = {}) =>
  tokenRequest(s.base, { grant_type: 'authorization_code', code, redirect_uri: 'http://127.0.0.1/callback', client_id: 'harbour-demo-agent', code_verifier: verifier, ...extra });

test('happy path: consent, code + PKCE, opaque token stored only as a hash, refresh rotation', async () => {
  const human = s.human();
  const { code, verifier, back } = await getCode(human, { consent: { perOrder: '15.00', period: '40.00', expiryDays: '1' } });
  assert.equal(back.searchParams.get('state'), 'st-123');
  assert.equal(back.searchParams.get('iss'), s.base);
  const r = await exchange(code, verifier);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('cache-control'), 'no-store');
  const tok = await r.json();
  assert.equal(tok.token_type, 'Bearer');
  assert.equal(tok.scope, 'catalog:read orders:create');
  const g = await client(s.base, tok.access_token)('GET', '/api/grant');
  assert.equal(g.status, 200);
  assert.equal(g.body.per_order_limit_pence, 1500);
  assert.equal(g.body.period_limit_pence, 4000);
  const stateText = JSON.stringify(s.ctx.state);
  assert.ok(!stateText.includes(tok.access_token) && !stateText.includes(tok.refresh_token), 'raw tokens must not be stored');

  const refresh = (rt) => tokenRequest(s.base, { grant_type: 'refresh_token', refresh_token: rt, client_id: 'harbour-demo-agent' });
  const r2 = await refresh(tok.refresh_token);
  assert.equal(r2.status, 200);
  const tok2 = await r2.json();
  assert.equal((await client(s.base, tok2.access_token)('GET', '/api/grant')).status, 200);
  // Reusing the old refresh token is treated as theft: the whole grant is revoked.
  assert.equal((await refresh(tok.refresh_token)).status, 400);
  assert.equal((await client(s.base, tok2.access_token)('GET', '/api/grant')).status, 401);
});

test('the person can untick scopes; the token gets only what was approved', async () => {
  const tok = await authorise(s, { scope: 'catalog:read orders:create orders:read', consent: { scopes: ['catalog:read'] } });
  assert.equal(tok.scope, 'catalog:read');
  const r = await client(s.base, tok.access_token)('POST', '/api/carts', { items: [{ product_id: 'harbour-sourdough', quantity: 1 }] });
  assert.equal(r.status, 403);
  assert.equal(r.body.code, 'insufficient_scope');
  assert.match(r.headers.get('www-authenticate'), /error="insufficient_scope", scope="orders:create"/);
});

test('scope denial: orders:create token cannot read orders or start returns', async () => {
  const tok = await authorise(s, { scope: 'catalog:read orders:create' });
  const api = client(s.base, tok.access_token);
  assert.equal((await api('GET', '/api/orders')).status, 403);
  assert.equal((await api('POST', '/api/orders/ord_x/returns', { items: [], reason: 'damaged' })).status, 403);
});

test('no token: 401 with resource metadata pointer', async () => {
  const r = await client(s.base)('GET', '/api/orders');
  assert.equal(r.status, 401);
  assert.match(r.headers.get('www-authenticate'), /resource_metadata=".*oauth-protected-resource"/);
  assert.equal((await client(s.base, 'hh_at_forged')('GET', '/api/products')).status, 401);
});

test('wrong PKCE verifier is refused and burns the code', async () => {
  const { code, verifier } = await getCode(s.human());
  const bad = await exchange(code, pkce().verifier);
  assert.equal(bad.status, 400);
  assert.equal((await bad.json()).error, 'invalid_grant');
  assert.equal((await exchange(code, verifier)).status, 400);
});

test('reused authorization code is refused and revokes tokens already issued', async () => {
  const { code, verifier } = await getCode(s.human());
  const first = await (await exchange(code, verifier)).json();
  assert.equal((await client(s.base, first.access_token)('GET', '/api/grant')).status, 200);
  const second = await exchange(code, verifier);
  assert.equal(second.status, 400);
  assert.equal((await client(s.base, first.access_token)('GET', '/api/grant')).status, 401);
});

test('redirect_uri mismatch: error page, never a redirect', async () => {
  const human = s.human();
  await human.signIn();
  const { challenge } = pkce();
  for (const redirectUri of ['http://127.0.0.1/callback/../evil', 'http://evil.example/callback', 'http://127.0.0.1/callback?x=1']) {
    const r = await human.browser.get(authorizeUrl(s.base, { scope: 'catalog:read', challenge, redirectUri }));
    assert.equal(r.status, 400);
    assert.equal(r.location, null);
    assert.match(r.text, /redirect_uri does not exactly match/);
  }
  // redirect_uri at the token endpoint must match the one the code was issued for
  const { code, verifier } = await getCode(human);
  assert.equal((await exchange(code, verifier, { redirect_uri: 'http://127.0.0.1/third-party/callback' })).status, 400);
});

test('PKCE plain, missing challenge and unknown scopes are refused', async () => {
  const human = s.human();
  const { challenge } = pkce();
  const plain = new URL(await human.consent(authorizeUrl(s.base, { scope: 'catalog:read', challenge, method: 'plain' })));
  assert.equal(plain.searchParams.get('error'), 'invalid_request');
  const scope = new URL(await human.consent(authorizeUrl(s.base, { scope: 'catalog:read admin', challenge })));
  assert.equal(scope.searchParams.get('error'), 'invalid_scope');
});

test('denying consent returns access_denied', async () => {
  const { back } = await getCode(s.human(), { consent: { approve: false } });
  assert.equal(back.searchParams.get('error'), 'access_denied');
  assert.equal(back.searchParams.get('code'), null);
});

test('disconnecting on the Connected agents page stops access immediately', async () => {
  const tok = await authorise(s);
  const api = client(s.base, tok.access_token);
  assert.equal((await api('GET', '/api/orders')).status, 200);
  const page = await tok.human.browser.get('/account/agents');
  assert.match(page.text, /Harbour &amp; Hearth&#39;s own demo agent/);
  assert.ok((await tok.human.revokeAgents()) >= 1);
  assert.equal((await api('GET', '/api/orders')).status, 401);
  const refresh = await tokenRequest(s.base, { grant_type: 'refresh_token', refresh_token: tok.refresh_token, client_id: 'harbour-demo-agent' });
  assert.equal(refresh.status, 400);
});

test('RFC 7009 revocation endpoint', async () => {
  const tok = await authorise(s);
  const revoke = (form) => fetch(`${s.base}/oauth/revoke`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(form) });
  assert.equal((await revoke({ token: 'unknown', client_id: 'harbour-demo-agent' })).status, 200);
  // another client cannot revoke this client's token
  await revoke({ token: tok.access_token, client_id: 'third-party-test-agent' });
  assert.equal((await client(s.base, tok.access_token)('GET', '/api/grant')).status, 200);
  assert.equal((await revoke({ token: tok.access_token, client_id: 'harbour-demo-agent' })).status, 200);
  assert.equal((await client(s.base, tok.access_token)('GET', '/api/grant')).status, 401);
});
