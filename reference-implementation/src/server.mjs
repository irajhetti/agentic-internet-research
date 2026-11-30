// Harbour & Hearth Bakery (FICTIONAL) sandbox server. node:http only, no dependencies.
import { createHmac, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { apiRoutes, discoveryRoutes } from './api.mjs';
import { AuditLog } from './audit.mjs';
import { mcpRoutes } from './mcp.mjs';
import { bearerGrant, oauthRoutes } from './oauth.mjs';
import { pageRoutes, render } from './pages.mjs';
import { publicJwk, verifyRequest } from './signatures.mjs';
import { openStore } from './store.mjs';
import { cookies, esc, HttpError, parseForm, readBody, safeEqual, secret, send, sha256 } from './util.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const COOKIE = 'hh_session';
const SESSION_TTL_MS = 8 * 3600_000;
// Requests per minute. Anonymous unsigned clients get the tightest limit.
const DEFAULT_LIMITS = { ip: 600, anonymous: 60, signed: 300, client: 300, human: 300, bodyBytes: 16 * 1024 };

export function createApp(opts = {}) {
  const dataDir = opts.dataDir ?? join(ROOT, 'data', 'runtime', 'server');
  const now = opts.now ?? Date.now;
  const store = openStore(dataDir, { humanPassword: opts.humanPassword });
  const limits = { ...DEFAULT_LIMITS, ...opts.limits };
  const ctx = { state: store.state, secrets: store.secrets, save: store.save, audit: new AuditLog(join(dataDir, 'audit.jsonl'), now), now, base: opts.baseUrl ?? null, dataDir };
  // Signed-out visitors get a CSRF token derived from their cookie, so the server stores nothing for them.
  const csrfKey = randomBytes(32);
  const visitorSession = (id) => ({ user_id: null, csrf: createHmac('sha256', csrfKey).update(id).digest('base64url') });
  const nonces = new Map();
  const buckets = new Map();
  const routes = [...pageRoutes(), ...oauthRoutes(), ...discoveryRoutes(), ...apiRoutes(), ...mcpRoutes()].map(([method, path, handler, scope]) => ({
    method, handler, scope, re: new RegExp(`^${path.replace(/\./g, '\\.').replace(/:(\w+)/g, '(?<$1>[A-Za-z0-9_-]{1,64})')}$`),
  }));
  const redirectOrigins = [...new Set(Object.values(ctx.state.clients).flatMap((c) => c.redirect_uris.map((u) => new URL(u).origin)))];
  let allowedHosts;

  function limited(key, max) {
    const t = now();
    let b = buckets.get(key);
    if (!b || b.reset <= t) {
      if (buckets.size > 50_000) for (const [k, v] of buckets) if (v.reset <= t) buckets.delete(k);
      b = { count: 0, reset: t + 60_000 };
      buckets.set(key, b);
    }
    return ++b.count > max ? Math.ceil((b.reset - t) / 1000) : 0;
  }

  async function handle(req, res) {
    res.setHeader('Content-Security-Policy', `default-src 'none'; style-src 'self'; img-src 'self'; form-action 'self' ${redirectOrigins.join(' ')}; frame-ancestors 'none'; base-uri 'none'`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    res.setHeader('Cache-Control', 'no-store');
    if (ctx.base?.startsWith('https:')) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
    const ident = { ip: req.socket.remoteAddress, user: null, session: null, grant: null, agent: null };
    const path = (req.url ?? '/').split('?')[0];
    const machine = /^\/(api\/|mcp|oauth\/(token|revoke)|\.well-known\/)|\.(json|txt|xml)$/.test(path);
    try {
      // Host check stops DNS rebinding against this loopback service.
      if (!allowedHosts.has(String(req.headers.host ?? '').toLowerCase())) throw new HttpError(400, 'bad_host', 'Unexpected Host header');
      if ((req.url ?? '').length > 2048) throw new HttpError(414, 'uri_too_long', 'URL too long');
      const url = new URL(req.url, ctx.base);

      const sid = cookies(req)[COOKIE];
      const s = sid && ctx.state.sessions[sha256(sid)];
      if (s && s.expires_at > now()) {
        ident.session = s;
        ident.user = s.user_id ? ctx.state.users[s.user_id] : null;
      } else if (sid) ident.session = visitorSession(sid);
      let authError = null;
      try {
        if (req.headers['signature-input'] || req.headers.signature)
          ident.agent = verifyRequest(req, { trusted: { [ctx.base]: [publicJwk(ctx.secrets.demo_agent_private_jwk)] }, nonces, now: now() });
        if (req.headers.authorization) ident.grant = bearerGrant(ctx, req.headers.authorization);
      } catch (e) {
        // A failed token or signature is charged to the anonymous budget, so guessing is rate limited too.
        authError = e;
        ident.agent = ident.grant = null;
      }

      const [key, max] = authError ? [`anon:${ident.ip}`, limits.anonymous]
        : ident.grant ? [`client:${ident.grant.client_id}:${ident.grant.user_id}`, limits.client]
        : ident.agent ? [`agent:${ident.agent.keyid}`, limits.signed]
        : ident.user ? [`human:${ident.user.id}`, limits.human]
        : [`anon:${ident.ip}`, limits.anonymous];
      const wait = Math.max(limited(`ip:${ident.ip}`, limits.ip), limited(key, max));
      if (wait) throw new HttpError(429, 'rate_limited', 'Too many requests', { 'Retry-After': String(wait) });
      if (authError) throw authError;

      const method = req.method === 'HEAD' ? 'GET' : req.method;
      let route;
      let params;
      let pathMatched = false;
      for (const r of routes) {
        const m = r.re.exec(url.pathname);
        if (!m) continue;
        pathMatched = true;
        if (r.method === method) {
          route = r;
          params = { ...m.groups };
          break;
        }
      }
      if (!route) throw pathMatched ? new HttpError(405, 'method_not_allowed', 'Method not allowed') : new HttpError(404, 'not_found', 'Not found');
      if (route.scope) {
        const meta = `resource_metadata="${ctx.base}/.well-known/oauth-protected-resource"`;
        if (!ident.grant) throw new HttpError(401, 'unauthorized', 'This endpoint needs an OAuth bearer token', { 'WWW-Authenticate': `Bearer ${meta}` });
        if (route.scope !== 'any' && !ident.grant.scopes.includes(route.scope))
          throw new HttpError(403, 'insufficient_scope', `This endpoint needs the ${route.scope} scope`, { 'WWW-Authenticate': `Bearer error="insufficient_scope", scope="${route.scope}", ${meta}` });
      }

      let rawBody;
      const cookie = (value, maxAge) => res.setHeader('Set-Cookie', `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${ctx.base.startsWith('https:') ? '; Secure' : ''}`);
      const newSession = (userId) => {
        const id = secret();
        const sess = { user_id: userId, csrf: secret(), expires_at: now() + SESSION_TTL_MS };
        ctx.state.sessions[sha256(id)] = sess;
        cookie(id, SESSION_TTL_MS / 1000);
        Object.assign(ident, { session: sess, user: userId ? ctx.state.users[userId] : null });
        ctx.save();
        return sess;
      };
      const dropSession = () => sid && delete ctx.state.sessions[sha256(sid)];
      const c = {
        ctx, ident, url, params,
        get session() { return ident.session; },
        raw: async () => (rawBody ??= await readBody(req, limits.bodyBytes)),
        async csrfForm() {
          const form = parseForm(await c.raw(), req);
          if (req.headers.origin && !ctx.origins.has(req.headers.origin)) throw new HttpError(403, 'csrf', 'Cross-site form submission refused');
          if (!ident.session || !safeEqual(form.get('csrf') ?? '', ident.session.csrf)) throw new HttpError(403, 'csrf', 'This form has expired or was not sent by our site. Go back, reload the page and try again.');
          return form;
        },
        ensureSession() {
          if (ident.session) return ident.session;
          const id = secret();
          cookie(id, SESSION_TTL_MS / 1000);
          return (ident.session = visitorSession(id));
        },
        login(_res, userId) {
          dropSession(); // rotate the session id at sign-in (session fixation defence)
          for (const [k, v] of Object.entries(ctx.state.sessions)) if (v.expires_at <= now()) delete ctx.state.sessions[k];
          newSession(userId);
        },
        logout() {
          dropSession();
          ctx.save();
          cookie('', 0);
        },
      };
      await route.handler(req, res, c);
    } catch (e) {
      if (res.headersSent) return res.destroy();
      const err = e instanceof HttpError ? e : new HttpError(500, 'internal_error', 'Something went wrong');
      if (!(e instanceof HttpError)) console.error(e);
      if (machine) return send(res, err.status, { type: 'about:blank', title: err.code, status: err.status, code: err.code, detail: err.detail }, 'application/problem+json', err.headers);
      render(res, { ident: { user: null } }, 'Error', `<h1>Sorry, that did not work</h1><p class="error">${esc(err.detail)}</p><p><a href="/">Back to the shop</a></p>`, { status: err.status, headers: err.headers });
    }
  }

  const server = createServer((req, res) => handle(req, res));
  server.requestTimeout = 15_000;
  server.headersTimeout = 10_000;
  return {
    server, ctx,
    listen(port = 0, host = '127.0.0.1') {
      return new Promise((resolve) => server.listen(port, host, () => {
        const p = server.address().port;
        ctx.base ??= `http://127.0.0.1:${p}`;
        allowedHosts = new Set([new URL(ctx.base).host, `127.0.0.1:${p}`, `localhost:${p}`, ...(opts.allowedHosts ?? [])]);
        ctx.origins = new Set([ctx.base, ...[...allowedHosts].map((h) => `${new URL(ctx.base).protocol}//${h}`)]);
        resolve(ctx.base);
      }));
    },
    close: () => new Promise((resolve) => { server.closeAllConnections?.(); server.close(() => resolve()); }),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const app = createApp({ dataDir: process.env.DATA_DIR, baseUrl: process.env.BASE_URL });
  const url = await app.listen(Number(process.env.PORT ?? 8080), process.env.HOST ?? '127.0.0.1');
  console.log(`Harbour & Hearth Bakery (fictional sandbox) on ${url}`);
  console.log(`Demo customer: user name "demo"; password in ${join(app.ctx.dataDir, 'secrets.json')}`);
}
