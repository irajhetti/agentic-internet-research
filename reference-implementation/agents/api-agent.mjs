// Scripted API agent: discovers the API (RFC 9727 catalogue, OAuth metadata), gets the
// customer's consent with OAuth authorization code + PKCE, signs every request with Ed25519
// HTTP Message Signatures (Web Bot Auth profile) when given a key, then shops through the REST
// API and waits for the customer's approval where the shop requires it.
//
// run({ baseUrl, product, quantity = 1, goal = 'order' | 'lookup', human, privateJwk,
//       clientId = 'harbour-demo-agent', redirectUri = 'http://127.0.0.1/callback',
//       scopes, consent, deliveryAddress })
//   human.consent(authorizeUrl, consent) -> the URL the browser was sent back to
//   human.decidePending(approve, ids)    -> the person approves/denies the named waiting orders
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { signRequest } from '../src/signatures.mjs';
import { pounds } from '../src/util.mjs';
import { tracker } from './lib.mjs';

export async function run(task) {
  const t = tracker();
  const base = new URL(task.baseUrl).origin;
  let requests = 0;
  let token;
  const call = async (method, path, { json, form, headers = {} } = {}) => {
    const url = new URL(path, base).href;
    const h = { 'user-agent': 'HarbourDemoApiAgent/0.1 (scripted research agent; sandbox)', accept: 'application/json', ...headers };
    if (token) h.authorization = `Bearer ${token}`;
    if (task.privateJwk) Object.assign(h, signRequest({ method, url, privateJwk: task.privateJwk, signatureAgent: base }));
    let body;
    if (json !== undefined) [body, h['content-type']] = [JSON.stringify(json), 'application/json'];
    if (form) [body, h['content-type']] = [new URLSearchParams(form).toString(), 'application/x-www-form-urlencoded'];
    requests++;
    const r = await fetch(url, { method, headers: h, body, redirect: 'manual' });
    const text = await r.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
    if (r.status >= 400) throw Object.assign(new Error(data?.code ?? data?.error ?? `HTTP ${r.status}`), { status: r.status });
    return data;
  };
  const fail = (reason) => ({ ...t.result('failure', requests), failure_reason: reason });

  try {
    t.step('discover API from /.well-known/api-catalog');
    const catalogue = await call('GET', '/.well-known/api-catalog');
    const spec = await call('GET', catalogue.linkset[0]['service-desc'][0].href);
    if (!spec.paths['/api/products']) return fail('no product search in OpenAPI description');

    t.step('search products');
    const { products } = await call('GET', `/api/products?q=${encodeURIComponent(task.product)}`);
    const product = products.find((p) => p.availability !== 'OutOfStock');
    if (!product) return fail(products.length ? 'out_of_stock' : 'not_found');
    const data = { name: product.name, price: pounds(product.price_pence), currency: 'GBP', availability: product.availability };
    if (task.goal === 'lookup') return t.result('success', requests, { data });

    t.step('read OAuth metadata');
    const pr = await call('GET', '/.well-known/oauth-protected-resource');
    const as = await call('GET', new URL('/.well-known/oauth-authorization-server', pr.authorization_servers[0]).href);

    t.step('ask the person for consent (OAuth code + PKCE S256)');
    const verifier = randomBytes(32).toString('base64url');
    const state = randomBytes(16).toString('base64url');
    const clientId = task.clientId ?? 'harbour-demo-agent';
    const redirectUri = task.redirectUri ?? 'http://127.0.0.1/callback';
    const auth = new URL(as.authorization_endpoint);
    Object.entries({
      response_type: 'code', client_id: clientId, redirect_uri: redirectUri, state, code_challenge_method: 'S256',
      code_challenge: createHash('sha256').update(verifier).digest('base64url'), scope: task.scopes ?? 'catalog:read orders:create orders:read',
    }).forEach(([k, v]) => auth.searchParams.set(k, v));
    const back = new URL(await task.human.consent(auth.href, task.consent));
    if (back.searchParams.get('state') !== state) return fail('state mismatch');
    if (back.searchParams.get('iss') !== as.issuer) return fail('issuer mismatch');
    if (back.searchParams.get('error')) return { ...t.result('not-attempted', requests), failure_reason: `consent_${back.searchParams.get('error')}` };

    t.step('exchange code for tokens');
    const tokens = await call('POST', as.token_endpoint, { form: { grant_type: 'authorization_code', code: back.searchParams.get('code'), redirect_uri: redirectUri, client_id: clientId, code_verifier: verifier } });
    token = tokens.access_token;

    t.step('pick a delivery slot');
    const { slots } = await call('GET', '/api/delivery/slots');
    const slot = slots.find((s) => s.available);
    if (!slot) return fail('no delivery slot');

    t.step('cart -> checkout session');
    const cart = await call('POST', '/api/carts', { json: { items: [{ product_id: product.id, quantity: task.quantity ?? 1 }] } });
    let session = await call('POST', '/api/checkout-sessions', { json: { cart_id: cart.id, delivery_slot_id: slot.id, ...(task.deliveryAddress && { delivery_address: task.deliveryAddress }) } });

    t.step('confirm with Idempotency-Key');
    session = await call('POST', `/api/checkout-sessions/${session.id}/confirm`, { headers: { 'idempotency-key': randomUUID() } });
    if (session.status === 'pending_approval') {
      t.step(`wait for the person to approve (${session.approval.reasons.join(', ')})`);
      await task.human.decidePending(undefined, [session.approval.id]);
      session = await call('GET', `/api/checkout-sessions/${session.id}`);
    }
    if (session.status !== 'completed') return fail(`checkout ${session.status}`);

    t.step('check order tracking');
    const order = await call('GET', `/api/orders/${session.order_id}`);
    return t.result('success', requests, { order_id: order.id, order_status: order.status, data });
  } catch (e) {
    return fail(e.message);
  }
}
