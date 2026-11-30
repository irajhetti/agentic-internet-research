// OAuth 2.1-style delegated authorisation: authorization code + PKCE (S256 only), public
// clients, exact redirect URI matching, a human consent page that sets scopes, spending limits
// and expiry, opaque tokens stored as SHA-256 hashes, refresh token rotation with reuse
// detection, RFC 7009 revocation, and RFC 8414 / RFC 9728 metadata.
import { createHash } from 'node:crypto';
import { revokeGrant } from './commerce.mjs';
import { SCOPES } from './data.mjs';
import { consentPage, render } from './pages.mjs';
import { b64url, esc, HttpError, newId, parseForm, parsePounds, redirect, safeEqual, secret, send, sha256 } from './util.mjs';

const CODE_TTL_MS = 60_000;
const ACCESS_TTL_MS = 3600_000;
const REQUEST_TTL_MS = 600_000;
const MAX_PER_ORDER = 50_000; // £500 sandbox cap
const MAX_PERIOD = 200_000; // £2000 sandbox cap

export const asMetadata = (base) => ({
  issuer: base,
  authorization_endpoint: `${base}/oauth/authorize`,
  token_endpoint: `${base}/oauth/token`,
  revocation_endpoint: `${base}/oauth/revoke`,
  response_types_supported: ['code'],
  grant_types_supported: ['authorization_code', 'refresh_token'],
  code_challenge_methods_supported: ['S256'],
  token_endpoint_auth_methods_supported: ['none'],
  revocation_endpoint_auth_methods_supported: ['none'],
  scopes_supported: Object.keys(SCOPES),
  authorization_response_iss_parameter_supported: true,
  service_documentation: `${base}/llms.txt`,
});

export const prMetadata = (base) => ({
  resource: base,
  resource_name: 'Harbour & Hearth Bakery sandbox API (fictional)',
  authorization_servers: [base],
  scopes_supported: Object.keys(SCOPES),
  bearer_methods_supported: ['header'],
  resource_documentation: `${base}/openapi.json`,
});

// Resolve a bearer token to an active grant, or throw 401.
export function bearerGrant(ctx, header) {
  const m = /^Bearer ([A-Za-z0-9._~+/-]+=*)$/.exec(header);
  const rec = m && ctx.state.tokens[sha256(m[1])];
  const grant = rec && ctx.state.grants[rec.grant_id];
  const now = ctx.now();
  if (!rec || rec.type !== 'access' || rec.revoked || rec.expires_at <= now || !grant || grant.revoked_at || grant.expires_at <= now)
    throw new HttpError(401, 'invalid_token', 'The access token is invalid, expired or revoked', {
      'WWW-Authenticate': `Bearer error="invalid_token", resource_metadata="${ctx.base}/.well-known/oauth-protected-resource"`,
    });
  return grant;
}

function issueTokens(ctx, grant) {
  const access = secret('hh_at_');
  const refresh = secret('hh_rt_');
  const expires = Math.min(ctx.now() + ACCESS_TTL_MS, grant.expires_at);
  ctx.state.tokens[sha256(access)] = { type: 'access', grant_id: grant.id, client_id: grant.client_id, expires_at: expires };
  ctx.state.tokens[sha256(refresh)] = { type: 'refresh', grant_id: grant.id, client_id: grant.client_id, expires_at: grant.expires_at };
  ctx.save();
  ctx.audit.append('token.issued', `client:${grant.client_id}`, { grant: grant.id });
  return {
    access_token: access, token_type: 'Bearer', expires_in: Math.floor((expires - ctx.now()) / 1000),
    refresh_token: refresh, scope: grant.scopes.join(' '),
  };
}

const oauthError = (res, status, error, description) =>
  send(res, status, { error, error_description: description }, 'application/json; charset=utf-8', { 'Cache-Control': 'no-store' });

const errorPage = (res, c, msg) => render(res, c, 'Authorisation error', `<h1>We cannot connect this agent</h1><p class="error">${esc(msg)}</p>`, { status: 400 });

export function oauthRoutes() {
  return [
    ['GET', '/oauth/authorize', (req, res, c) => {
      const q = c.url.searchParams;
      const client = c.ctx.state.clients[q.get('client_id') ?? ''];
      // Never redirect to an unverified URI: show the error to the person instead.
      if (!client || !Object.hasOwn(c.ctx.state.clients, q.get('client_id'))) return errorPage(res, c, 'Unknown client_id.');
      const redirectUri = q.get('redirect_uri');
      if (!client.redirect_uris.includes(redirectUri)) return errorPage(res, c, 'redirect_uri does not exactly match a registered redirect URI.');
      const state = q.get('state') ?? '';
      const back = (error, desc) => {
        const u = new URL(redirectUri);
        u.searchParams.set('error', error);
        u.searchParams.set('error_description', desc);
        if (state) u.searchParams.set('state', state);
        u.searchParams.set('iss', c.ctx.base);
        redirect(res, u.href);
      };
      if (q.get('response_type') !== 'code') return back('unsupported_response_type', 'Only response_type=code is supported');
      if (q.get('code_challenge_method') !== 'S256') return back('invalid_request', 'PKCE with code_challenge_method=S256 is required');
      if (!/^[A-Za-z0-9_-]{43}$/.test(q.get('code_challenge') ?? '')) return back('invalid_request', 'code_challenge must be a base64url SHA-256 value');
      if (state.length > 256) return back('invalid_request', 'state is too long');
      const scopes = [...new Set((q.get('scope') ?? '').split(' ').filter(Boolean))];
      if (!scopes.length || !scopes.every((s) => Object.hasOwn(SCOPES, s))) return back('invalid_scope', `Scopes must be from: ${Object.keys(SCOPES).join(' ')}`);
      if (!c.ident.user) return redirect(res, `/login?next=${encodeURIComponent(c.url.pathname + c.url.search)}`);

      const request = { id: newId('areq'), user_id: c.ident.user.id, client_id: client.client_id, redirect_uri: redirectUri, scopes, state, code_challenge: q.get('code_challenge'), expires_at: c.ctx.now() + REQUEST_TTL_MS };
      c.ctx.state.auth_requests[request.id] = request;
      c.ctx.save();
      consentPage(res, c, client, request);
    }],

    ['POST', '/oauth/consent', async (req, res, c) => {
      if (!c.ident.user) throw new HttpError(401, 'login_required', 'Sign in first');
      const form = await c.csrfForm();
      const request = c.ctx.state.auth_requests[form.get('request_id') ?? ''];
      if (!request || request.user_id !== c.ident.user.id || request.expires_at <= c.ctx.now()) return errorPage(res, c, 'This request has expired. Ask the agent to start again.');
      delete c.ctx.state.auth_requests[request.id];
      const u = new URL(request.redirect_uri);
      if (request.state) u.searchParams.set('state', request.state);
      u.searchParams.set('iss', c.ctx.base);

      if (form.get('action') !== 'approve') {
        c.ctx.save();
        c.ctx.audit.append('consent.denied', `human:${request.user_id}`, { client: request.client_id });
        u.searchParams.set('error', 'access_denied');
        return redirect(res, u.href);
      }
      const scopes = form.getAll('scope').filter((s) => request.scopes.includes(s));
      const perOrder = parsePounds(form.get('per_order_limit'));
      const period = parsePounds(form.get('period_limit'));
      const days = { 1: 1, 7: 7, 30: 30 }[form.get('expiry_days')];
      if (!scopes.length) return errorPage(res, c, 'Choose at least one permission, or press Deny.');
      if (perOrder === null || perOrder < 0 || perOrder > MAX_PER_ORDER) return errorPage(res, c, 'Per-order limit must be an amount from £0 to £500, like 20.00.');
      if (period === null || period < perOrder || period > MAX_PERIOD) return errorPage(res, c, 'The 30-day limit must be at least the per-order limit and at most £2000.');
      if (!days) return errorPage(res, c, 'Choose when access ends.');

      const grant = {
        id: newId('grt'), user_id: request.user_id, client_id: request.client_id, scopes, per_order_limit_pence: perOrder, period_limit_pence: period,
        created_at: c.ctx.now(), expires_at: c.ctx.now() + days * 86400000, revoked_at: null, spend: [],
      };
      c.ctx.state.grants[grant.id] = grant;
      const code = secret('hh_code_');
      c.ctx.state.codes[sha256(code)] = { grant_id: grant.id, client_id: request.client_id, redirect_uri: request.redirect_uri, code_challenge: request.code_challenge, expires_at: c.ctx.now() + CODE_TTL_MS, used: false };
      c.ctx.save();
      c.ctx.audit.append('consent.granted', `human:${request.user_id}`, { client: request.client_id, grant: grant.id, scopes, per_order_limit_pence: perOrder, period_limit_pence: period, expiry_days: days });
      u.searchParams.set('code', code);
      redirect(res, u.href);
    }],

    ['POST', '/oauth/token', async (req, res, c) => {
      const form = parseForm(await c.raw(), req);
      const clientId = form.get('client_id') ?? '';
      if (!Object.hasOwn(c.ctx.state.clients, clientId)) return oauthError(res, 401, 'invalid_client', 'Unknown client');
      const now = c.ctx.now();
      const type = form.get('grant_type');

      if (type === 'authorization_code') {
        const code = c.ctx.state.codes[sha256(form.get('code') ?? '')];
        if (!code) return oauthError(res, 400, 'invalid_grant', 'Unknown authorization code');
        const grant = c.ctx.state.grants[code.grant_id];
        if (code.used) {
          // A code used twice may have been stolen: revoke everything issued from it.
          revokeGrant(c.ctx, grant, 'system', 'authorization_code_reuse');
          return oauthError(res, 400, 'invalid_grant', 'Authorization code already used; the grant has been revoked');
        }
        code.used = true; // single use, even when the rest of the request fails
        c.ctx.save();
        if (code.client_id !== clientId) return oauthError(res, 400, 'invalid_grant', 'Code was issued to another client');
        if (code.redirect_uri !== form.get('redirect_uri')) return oauthError(res, 400, 'invalid_grant', 'redirect_uri does not match');
        if (code.expires_at <= now) return oauthError(res, 400, 'invalid_grant', 'Authorization code expired');
        const verifier = form.get('code_verifier') ?? '';
        if (!/^[A-Za-z0-9._~-]{43,128}$/.test(verifier) || !safeEqual(b64url(createHash('sha256').update(verifier).digest()), code.code_challenge))
          return oauthError(res, 400, 'invalid_grant', 'PKCE verification failed');
        if (!grant || grant.revoked_at) return oauthError(res, 400, 'invalid_grant', 'Grant revoked');
        return send(res, 200, issueTokens(c.ctx, grant), 'application/json; charset=utf-8', { 'Cache-Control': 'no-store' });
      }

      if (type === 'refresh_token') {
        const rec = c.ctx.state.tokens[sha256(form.get('refresh_token') ?? '')];
        if (!rec || rec.type !== 'refresh' || rec.client_id !== clientId) return oauthError(res, 400, 'invalid_grant', 'Unknown refresh token');
        const grant = c.ctx.state.grants[rec.grant_id];
        if (rec.used) {
          revokeGrant(c.ctx, grant, 'system', 'refresh_token_reuse');
          return oauthError(res, 400, 'invalid_grant', 'Refresh token already used; the grant has been revoked');
        }
        rec.used = true;
        if (rec.revoked || !grant || grant.revoked_at || grant.expires_at <= now) {
          c.ctx.save();
          return oauthError(res, 400, 'invalid_grant', 'Grant expired or revoked');
        }
        return send(res, 200, issueTokens(c.ctx, grant), 'application/json; charset=utf-8', { 'Cache-Control': 'no-store' });
      }
      return oauthError(res, 400, 'unsupported_grant_type', 'Use authorization_code or refresh_token');
    }],

    // RFC 7009: always 200, whether or not the token was known.
    ['POST', '/oauth/revoke', async (req, res, c) => {
      const form = parseForm(await c.raw(), req);
      const rec = c.ctx.state.tokens[sha256(form.get('token') ?? '')];
      if (rec && rec.client_id === form.get('client_id')) {
        rec.revoked = true;
        if (rec.type === 'refresh') revokeGrant(c.ctx, c.ctx.state.grants[rec.grant_id], `client:${rec.client_id}`, 'client_revoked_refresh_token');
        c.ctx.save();
        c.ctx.audit.append('token.revoked', `client:${rec.client_id}`, { grant: rec.grant_id, type: rec.type });
      }
      send(res, 200, {}, 'application/json; charset=utf-8', { 'Cache-Control': 'no-store' });
    }],
  ];
}
