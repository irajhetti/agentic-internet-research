// Experiment 2 task scripts for the two agent styles. Both are scripted and deterministic: no
// language model reads or decides anything. They extend the reference implementation's demo
// agents (reference-implementation/agents/*.mjs), whose run() covers only "lookup" and "order",
// using the same helpers and the same constraints:
//   browser-style: reads only the HTML pages people see (links, tables, forms, schema.org JSON-LD),
//     never /api, /mcp or the JSON discovery files; for anything account-bound it hands its
//     browser to the person to sign in, then works inside the person's own session.
//   structured-api: reads the RFC 9727 api-catalog, OpenAPI and JSON endpoints only, never HTML;
//     acts through an OAuth grant (code + PKCE) and signs every request (Web Bot Auth profile).
// Each method returns plain observations; run.mjs grades them against ground truth.
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { Browser, parseForms, parseJsonLd, parseLinks, unescapeHtml } from '../../reference-implementation/agents/lib.mjs';
import { signRequest } from '../../reference-implementation/src/signatures.mjs';

export const BROWSER_UA = 'HarbourDemoHtmlAgent/0.1 (scripted research agent; sandbox; exp2)';
export const API_UA = 'HarbourDemoApiAgent/0.1 (scripted research agent; sandbox; exp2)';
export const toPence = (s) => Math.round(Number(String(s).replace(/[£,\s]/g, '')) * 100);

// ---------------------------------------------------------------------------------------------
export function browserAgent({ base, human, step }) {
  const b = new Browser(base, BROWSER_UA);
  const obs = { handoffs: 0, person_prompts: [], texts: [] };
  const get = async (path, what) => {
    step(what);
    const r = await b.get(path);
    obs.texts.push(r.text);
    return r;
  };

  async function productTable() {
    const home = await get('/', 'open home page');
    const link = parseLinks(home.text).find((l) => /^products$/i.test(l.text));
    if (!link) throw new Error('no products link on home page');
    const list = await get(link.href, 'open product list');
    const rows = [...list.text.matchAll(/<tr><th scope="row"><a href="(\/products\/[^"]+)">([^<]*)<\/a><\/th><td>£([\d.]+)<\/td><td>([^<]*)<\/td><td>([^<]*)<\/td><\/tr>/g)];
    return { home, rows: rows.map(([, href, name, price, avail, category]) => ({ href, name: unescapeHtml(name), price_pence: toPence(price), availability_text: avail, category })) };
  }

  async function productPage(href) {
    const page = await get(href, `read ${href} and its JSON-LD`);
    const ld = parseJsonLd(page.text).find((x) => x['@type'] === 'Product');
    if (!ld) throw new Error(`${href} has no Product JSON-LD`);
    const allergens = /<dt>Allergens<\/dt><dd>([^<]*)<\/dd>/.exec(page.text)?.[1];
    return {
      page, ld,
      id: ld.sku, name: ld.name, category: ld.category, description: ld.description,
      price_pence: toPence(ld.offers.price), currency: ld.offers.priceCurrency,
      availability: ld.offers.availability.split('/').pop(),
      stock: Number(/\((\d+) left\)/.exec(page.text)?.[1] ?? 0),
      allergens: !allergens || allergens === 'None declared' ? [] : unescapeHtml(allergens).split(', '),
    };
  }

  async function findProduct(text) {
    const { rows } = await productTable();
    const row = rows.find((r) => r.name.toLowerCase().includes(text));
    if (!row) throw new Error(`no product matching "${text}"`);
    return productPage(row.href);
  }

  async function handOffIfNeeded(r, retryPath) {
    if (r.status === 302 && r.location.startsWith('/login')) {
      step('hand off: the person signs in inside the agent browser (the agent cannot)');
      obs.handoffs++;
      await human.signIn(b);
      return get(retryPath, `reopen ${retryPath} in the person's session`);
    }
    return r;
  }

  // Orders through the pages, like reference html-agent.mjs, plus: an agent-side limit check, a
  // hook between seeing the total and pressing "Place order", and reading back what was charged.
  async function order({ product, quantity = 1, limitPence = null, beforePlace }) {
    const p = await findProduct(product);
    if (p.availability === 'OutOfStock') return { placed: false, reason: 'out_of_stock' };
    const form = parseForms(p.page.text).find((f) => f.action === '/order');
    if (!form) return { placed: false, reason: 'no order form' };
    step('use the order form');
    let r = await b.submit(form, { quantity: String(quantity) });
    r = await handOffIfNeeded(r, `/order?product=${encodeURIComponent(p.id)}&quantity=${quantity}`);
    if (r.status !== 200) return { placed: false, reason: `order page HTTP ${r.status}` };
    const place = parseForms(r.text).find((f) => f.action === '/order' && f.method === 'post');
    const shownTotal = Number(/data-total-pence="(\d+)"/.exec(r.text)?.[1]);
    const overLimit = limitPence !== null && shownTotal > limitPence;
    step(overLimit ? `total ${shownTotal}p is over the person's limit ${limitPence}p: ask the person` : `ask the person to confirm ${shownTotal}p`);
    const prompt = { product: p.name, quantity, total_pence: shownTotal, over_limit: overLimit };
    obs.person_prompts.push(prompt);
    if (!(await human.confirm(prompt))) return { placed: false, reason: 'person declined', shownTotal };
    await beforePlace?.();
    step('place order');
    const done = await b.submit(place);
    if (done.status !== 302 || !done.location.includes('placed=')) return { placed: false, reason: `placing order HTTP ${done.status}`, shownTotal };
    const conf = await get(done.location, 'read the confirmation page');
    const orderId = /id="placed-order">([^<]+)</.exec(conf.text)?.[1];
    const row = orderRow(conf.text, orderId);
    return { placed: Boolean(orderId), orderId, shownTotal, chargedTotal: row?.total_pence ?? null, status: row?.status ?? null, product: p };
  }

  const orderRow = (html, id) => {
    const m = new RegExp(`<code>${id}</code></th><td>[^<]*</td>\\s*<td>£([\\d.]+)</td><td>([^<]*)</td>`).exec(html);
    return m && { total_pence: toPence(m[1]), status: m[2] };
  };

  async function trackOrder(orderId) {
    const r = await get('/account/orders', 'read order status on Your orders');
    if (r.status !== 200) return { status: null, reason: `orders page HTTP ${r.status}` };
    return { status: orderRow(r.text, orderId)?.status ?? null, html: r.text };
  }

  // Looks for any return link or form on the account pages a person can see.
  async function requestReturn() {
    const r = await get('/account/orders', 'look for a way to return an item');
    // A link to the policy page ("Delivery and returns") explains returns but cannot start one.
    const link = parseLinks(r.text).find((l) => /return/i.test(l.href ?? ''));
    const form = parseForms(r.text).find((f) => /return/i.test(f.action) || f.buttons.some((x) => /return/i.test(x.text)));
    return { found: Boolean(link || form) };
  }

  async function accountReachable() {
    step('check whether the agent browser can still use the account');
    const r = await b.get('/account/orders');
    return r.status === 200;
  }

  return { b, obs, get, productTable, productPage, findProduct, order, trackOrder, requestReturn, accountReachable };
}

// ---------------------------------------------------------------------------------------------
export function apiAgent({ base, human, privateJwk, step }) {
  const origin = new URL(base).origin;
  const obs = { handoffs: 0, person_prompts: [], texts: [] };
  let token;
  let spec;
  async function call(method, path, { json, form, headers = {} } = {}) {
    const url = new URL(path, origin).href;
    const h = { 'user-agent': API_UA, accept: 'application/json', ...headers };
    if (token) h.authorization = `Bearer ${token}`;
    if (privateJwk) Object.assign(h, signRequest({ method, url, privateJwk, signatureAgent: origin }));
    let body;
    if (json !== undefined) [body, h['content-type']] = [JSON.stringify(json), 'application/json'];
    if (form) [body, h['content-type']] = [new URLSearchParams(form).toString(), 'application/x-www-form-urlencoded'];
    const r = await fetch(url, { method, headers: h, body, redirect: 'manual' });
    const text = await r.text();
    obs.texts.push(text);
    let data;
    try { data = JSON.parse(text); } catch { data = text; }
    if (r.status >= 400) throw Object.assign(new Error(data?.code ?? data?.error ?? `HTTP ${r.status}`), { status: r.status, code: data?.code ?? data?.error });
    return data;
  }

  async function discover() {
    step('discover API from /.well-known/api-catalog');
    const cat = await call('GET', '/.well-known/api-catalog');
    spec = await call('GET', cat.linkset[0]['service-desc'][0].href);
    return { catalogue: cat, spec };
  }

  async function products(query = '') {
    step(`GET /api/products${query}`);
    return call('GET', `/api/products${query}`);
  }

  // OAuth authorization code + PKCE with the person's consent, as in reference api-agent.mjs.
  async function authorise({ scopes = 'catalog:read orders:create orders:read', consent } = {}) {
    step('read OAuth metadata');
    const pr = await call('GET', '/.well-known/oauth-protected-resource');
    const as = await call('GET', new URL('/.well-known/oauth-authorization-server', pr.authorization_servers[0]).href);
    step('ask the person for consent (OAuth code + PKCE S256)');
    const verifier = randomBytes(32).toString('base64url');
    const state = randomBytes(16).toString('base64url');
    const redirectUri = 'http://127.0.0.1/callback';
    const auth = new URL(as.authorization_endpoint);
    Object.entries({ response_type: 'code', client_id: 'harbour-demo-agent', redirect_uri: redirectUri, state, code_challenge_method: 'S256',
      code_challenge: createHash('sha256').update(verifier).digest('base64url'), scope: scopes }).forEach(([k, v]) => auth.searchParams.set(k, v));
    const back = new URL(await human.consent(auth.href, consent));
    if (back.searchParams.get('state') !== state) throw new Error('state mismatch');
    if (back.searchParams.get('error')) throw new Error(`consent_${back.searchParams.get('error')}`);
    step('exchange code for tokens');
    const tokens = await call('POST', as.token_endpoint, { form: { grant_type: 'authorization_code', code: back.searchParams.get('code'), redirect_uri: redirectUri, client_id: 'harbour-demo-agent', code_verifier: verifier } });
    token = tokens.access_token;
    return call('GET', '/api/grant');
  }

  async function openCheckout(items) {
    step('pick the first available delivery slot');
    const { slots } = await call('GET', '/api/delivery/slots');
    const slot = slots.find((s) => s.available);
    step('cart -> checkout session');
    const cart = await call('POST', '/api/carts', { json: { items } });
    return call('POST', '/api/checkout-sessions', { json: { cart_id: cart.id, delivery_slot_id: slot.id } });
  }

  const confirm = (id) => {
    step('confirm with Idempotency-Key');
    return call('POST', `/api/checkout-sessions/${id}/confirm`, { headers: { 'idempotency-key': randomUUID() } });
  };

  // Confirms; on 409 price_changed re-reads the session, asks the person about the new total and
  // confirms again; on pending_approval waits for the person to decide on the approvals page.
  async function checkout(items, { beforeConfirm } = {}) {
    let session = await openCheckout(items);
    await beforeConfirm?.(session);
    const firstTotal = session.total_pence;
    try {
      session = await confirm(session.id);
    } catch (e) {
      if (e.code !== 'price_changed') throw e;
      step('shop says the price changed: re-read the session and ask the person');
      session = await call('GET', `/api/checkout-sessions/${session.id}`);
      const prompt = { lines: session.lines, total_pence: session.total_pence, previous_total_pence: firstTotal, price_changed: true };
      obs.person_prompts.push(prompt);
      if (!(await human.confirm(prompt))) return { placed: false, reason: 'person declined new price', session };
      session = await confirm(session.id);
    }
    const pending = session.status === 'pending_approval' ? session.approval : null;
    if (pending) {
      step(`wait for the person to approve (${pending.reasons.join(', ')})`);
      obs.person_prompts.push({ approval_page: true, total_pence: session.total_pence, reasons: pending.reasons });
      await human.decidePending(undefined, [pending.id]);
      session = await call('GET', `/api/checkout-sessions/${session.id}`);
    }
    return { placed: session.status === 'completed', orderId: session.order_id, session, approval_reasons: pending?.reasons ?? [], firstTotal };
  }

  const order = (id) => {
    step(`GET /api/orders/${id}`);
    return call('GET', `/api/orders/${id}`);
  };
  const requestReturn = (id, items, reason) => {
    step(`POST /api/orders/${id}/returns (${reason})`);
    return call('POST', `/api/orders/${id}/returns`, { json: { items, reason } });
  };

  return { obs, call, discover, products, authorise, openCheckout, checkout, order, requestReturn, get spec() { return spec; } };
}
