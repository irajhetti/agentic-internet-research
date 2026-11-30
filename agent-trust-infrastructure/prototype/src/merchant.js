// A merchant server: publishes its Agent Acceptance Policy (well-known + DNS TXT with digest pin),
// verifies every request, enforces the policy, runs a sandbox checkout with fake money and keeps an
// audit log. In-process via handle(); over real HTTP on 127.0.0.1 via listen().
import http from 'node:http';
import { minor, money, randomId, sha256b64u } from './crypto.js';
import { serializeInnerList } from './sf.js';
import { Verifier } from './verifier.js';

export const SHOP_ROUTES = [
  { method: 'GET', path_prefix: '/products', action: 'read' },
  { method: 'POST', path_prefix: '/basket/quote', action: 'quote' },
  { method: 'POST', path_prefix: '/bookings', action: 'book' },
  { method: 'POST', path_prefix: '/checkout/order', action: 'order' },
  { method: 'POST', path_prefix: '/checkout/pay', action: 'pay' },
];
export const CATALOGUE = {
  mug: { name: 'Mug', price: { currency: 'GBP', value: '8.00' } },
  kettle: { name: 'Kettle', price: { currency: 'GBP', value: '40.00' } },
  toaster: { name: 'Toaster', price: { currency: 'GBP', value: '80.00' } },
  blender: { name: 'Blender', price: { currency: 'GBP', value: '95.00' } },
  television: { name: 'Television', price: { currency: 'GBP', value: '300.00' } },
};
const WELL_KNOWN = '/.well-known/agent-acceptance-policy';
const MAX_BODY = 64 * 1024;
const json = (status, body, headers = {}) => ({ status, headers: { 'content-type': 'application/json', ...headers }, body });

export class Merchant {
  constructor(env, origin, policy, { routes = SHOP_ROUTES, catalogue = CATALOGUE, currency = 'GBP', trust } = {}) {
    Object.assign(this, { env, origin, routes, catalogue, currency });
    this.host = new URL(origin).hostname;
    this.verifier = new Verifier({ origin, policy, routes, env, trust });
    this.baskets = new Map(); this.orders = new Map(); this.payments = []; this.bookings = [];
    this.audit = []; this.alerts = [];
    env.dns.set(this.host, 'A', env.ip());
    env.net.route(origin, WELL_KNOWN, () => ({ status: 200, headers: { 'content-type': 'application/json' }, body: this.policyBytes }));
    this.publishPolicy(policy);
  }

  publishPolicy(policy, { pin = true } = {}) {
    this.policyBytes = Buffer.from(JSON.stringify(policy, null, 2));
    this.env.dns.set(`_agent-policy.${this.host}`, 'TXT', [`v=OATP1; u=${this.origin}${WELL_KNOWN}${pin ? `; h=${sha256b64u(this.policyBytes)}` : ''}`]);
  }

  /** Swap policy; an invalid one is refused and the last valid copy stays in force (section 5). */
  setPolicy(policy) {
    try { this.verifier.setPolicy(policy); this.publishPolicy(policy); return true; } catch (e) { this.alerts.push(e.message); return false; }
  }

  handle(req) {
    const action = this.verifier.classify(req);
    let body = {};
    if (req.body !== undefined && Buffer.byteLength(req.body)) {
      try { body = JSON.parse(Buffer.from(req.body).toString()); } catch { return json(400, { error: 'invalid JSON' }); }
    }
    // The amount always comes from the merchant's own basket; anything the agent declares is ignored.
    let amount = null; let basket;
    if (action === 'order' || action === 'pay') {
      basket = this.baskets.get(body.basket_id);
      if (!basket) return json(404, { error: 'unknown basket' });
      if (basket.paid) return json(409, { error: 'basket already paid' }); // one basket, one payment: the ledger counts it once
      amount = basket.total;
    }
    const result = this.verifier.verify(req, { amount, txid: basket?.id });
    this.audit.push({ at: this.env.clock.now(), method: req.method, path: req.url.split('?')[0], action, decision: result.decision, errors: result.errors, answers: result.answers });
    let out;
    if (!result.proceed) out = this.problem(result, req);
    else {
      out = this.execute(action, req, body, basket);
      if (out.status < 300) this.verifier.commit(result); else this.verifier.release(result);
    }
    Object.defineProperty(out, 'result', { value: result, enumerable: false });
    return out;
  }

  problem(res, req) {
    const headers = { 'content-type': 'application/problem+json' };
    if (res.blocking.some((e) => e === 'OATP-SIG-MISSING' || e === 'OATP-SIG-COMPONENTS')) {
      const comps = [...this.verifier.sig.required_components, ...(req.body !== undefined ? ['content-digest'] : [])];
      headers['accept-signature'] = `sig1=${serializeInnerList(comps.map((c) => ({ value: c, params: {} })), { tag: this.verifier.sig.tags[0], alg: this.verifier.sig.algorithms[0] })}`;
    }
    const { on_fail, ...required } = res.required;
    return {
      status: 403, headers,
      body: { type: 'urn:oatp:error:requirements-unmet', title: 'Agent requirements not met for this action', status: 403, action: res.action, errors: res.blocking, required, policy: `${this.origin}${WELL_KNOWN}` },
    };
  }

  execute(action, req, body, basket) {
    switch (action) {
      case 'read': return json(200, { products: Object.entries(this.catalogue).map(([sku, p]) => ({ sku, ...p })) });
      case 'quote': {
        let total = 0n;
        for (const it of body.items ?? []) {
          const p = this.catalogue[it.sku];
          if (!p || !Number.isInteger(it.qty) || it.qty < 1 || it.qty > 100) return json(400, { error: 'bad item' });
          total += minor(p.price) * BigInt(it.qty);
        }
        const b = { id: randomId(8), items: body.items ?? [], total: money(this.currency, total) };
        this.baskets.set(b.id, b);
        return json(200, { basket_id: b.id, total: b.total });
      }
      case 'book': { const bk = { booking_id: randomId(8), slot: String(body.slot ?? 'any') }; this.bookings.push(bk); return json(200, bk); }
      case 'order': {
        const o = { order_id: randomId(8), basket_id: basket.id, amount: basket.total, status: 'created' };
        this.orders.set(basket.id, o);
        return json(200, o);
      }
      case 'pay': {
        // Sandbox only: no payment service is called and no real money exists.
        const pmt = { payment_id: `sandbox_${randomId(8)}`, basket_id: basket.id, amount: basket.total, status: 'captured', sandbox: true };
        this.payments.push(pmt); basket.paid = true;
        const o = this.orders.get(basket.id); if (o) o.status = 'paid';
        return json(200, pmt);
      }
      default: return json(404, { error: 'not found' });
    }
  }

  /** Serve over real HTTP on 127.0.0.1. @authority is always this merchant's own host, not the Host header. */
  listen() {
    const srv = http.createServer((q, s) => {
      const chunks = []; let size = 0;
      const reply = (r) => { if (!s.headersSent) { s.writeHead(r.status, r.headers); s.end(JSON.stringify(r.body)); } };
      q.on('data', (c) => {
        size += c.length;
        if (size > MAX_BODY) { reply(json(413, { error: 'body too large' })); q.destroy(); } else chunks.push(c);
      });
      q.on('end', () => {
        if (size > MAX_BODY) return;
        const buf = Buffer.concat(chunks);
        try { reply(this.handle({ method: q.method, url: q.url, headers: q.headers, body: buf.length ? buf : undefined })); } catch { reply(json(500, { error: 'internal error' })); }
      });
    });
    return new Promise((resolve) => srv.listen(0, '127.0.0.1', () => resolve(srv)));
  }
}

export function httpTransport(port) {
  return (req, origin) => new Promise((resolve, reject) => {
    const r = http.request({ host: '127.0.0.1', port, method: req.method, path: req.url, headers: { ...req.headers, host: new URL(origin).host } }, (s) => {
      const chunks = [];
      s.on('data', (c) => chunks.push(c));
      s.on('end', () => resolve({ status: s.statusCode, headers: s.headers, body: JSON.parse(Buffer.concat(chunks).toString() || 'null') }));
    });
    r.on('error', reject);
    if (req.body !== undefined) r.write(req.body);
    r.end();
  });
}
