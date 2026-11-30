// Server-rendered HTML for people (and browser agents): catalogue pages with schema.org JSON-LD,
// sign-in, the order form, and the human control pages (orders, approvals, connected agents).
// All merchant text is escaped on output; descriptions are data, never markup or instructions.
import { BUSINESS, POLICIES, SCOPES } from './data.mjs';
import * as shop from './commerce.mjs';
import { esc, gbp, HttpError, pounds, redirect, safeEqual, send } from './util.mjs';

const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

export function businessLd(base) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Bakery',
    '@id': `${base}/#bakery`,
    name: BUSINESS.name,
    description: BUSINESS.description,
    url: `${base}/`,
    telephone: BUSINESS.telephone,
    currenciesAccepted: 'GBP',
    address: { '@type': 'PostalAddress', streetAddress: BUSINESS.street, addressLocality: BUSINESS.locality, addressCountry: BUSINESS.country },
    openingHoursSpecification: BUSINESS.opening_hours.map((h) => ({
      '@type': 'OpeningHoursSpecification', dayOfWeek: h.days.map((d) => `https://schema.org/${d}`), opens: h.opens, closes: h.closes,
    })),
  };
}

export function productLd(p, base) {
  const days = { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' };
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${base}/products/${p.id}#product`,
    sku: p.id,
    name: p.name,
    description: p.description,
    image: `${base}/static/product.svg`,
    category: p.category,
    brand: { '@type': 'Brand', name: BUSINESS.name },
    offers: {
      '@type': 'Offer',
      url: `${base}/products/${p.id}`,
      price: pounds(p.price_pence),
      priceCurrency: 'GBP',
      availability: `https://schema.org/${shop.availability(p)}`,
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': `${base}/#bakery` },
      // Baked goods cannot be sent back (damage is refunded without a return); non-food items can.
      hasMerchantReturnPolicy: p.perishable
        ? { '@type': 'MerchantReturnPolicy', applicableCountry: 'GB', returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
          description: POLICIES.returns.perishable, merchantReturnLink: `${base}/policies` }
        : { '@type': 'MerchantReturnPolicy', applicableCountry: 'GB', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
          merchantReturnDays: p.return_days, returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/FreeReturn',
          description: POLICIES.returns.non_perishable, merchantReturnLink: `${base}/policies` },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        description: `Delivery ${gbp(POLICIES.delivery.fee_pence)}; free on orders of ${gbp(POLICIES.delivery.free_over_pence)} or more.`,
        shippingRate: { '@type': 'MonetaryAmount', minValue: pounds(0), maxValue: pounds(POLICIES.delivery.fee_pence), currency: 'GBP' },
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'GB' },
        deliveryTime: { '@type': 'ShippingDeliveryTime', handlingTime: days, transitTime: days },
      },
    },
  };
}

const AVAIL = { InStock: 'In stock', LimitedAvailability: 'Only a few left', OutOfStock: 'Sold out' };

export function render(res, c, title, body, { jsonld = [], status = 200, description = BUSINESS.description, headers = {} } = {}) {
  const user = c.ident.user;
  const signout = user
    ? `<li><form method="post" action="/logout"><input type="hidden" name="csrf" value="${esc(c.session.csrf)}"><button type="submit" class="link">Sign out</button></form></li>`
    : '<li><a href="/login">Sign in</a></li>';
  const account = user
    ? '<li><a href="/account/orders">Your orders</a></li><li><a href="/account/approvals">Approvals</a></li><li><a href="/account/agents">Connected agents</a></li>'
    : '';
  send(res, status, `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | ${esc(BUSINESS.name)}</title>
<meta name="description" content="${esc(description)}">
<link rel="stylesheet" href="/static/style.css">
<link rel="api-catalog" href="/.well-known/api-catalog">
${jsonld.map(ld).join('\n')}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<p class="notice" role="note"><strong>Fictional business.</strong> Harbour &amp; Hearth Bakery is a sandbox demo: no real orders, payments or deliveries.</p>
<header><p class="brand"><a href="/">${esc(BUSINESS.name)}</a></p>
<nav aria-label="Main"><ul><li><a href="/products">Products</a></li><li><a href="/policies">Delivery and returns</a></li>${account}${signout}</ul></nav></header>
<main id="main">
${body}
</main>
<footer><p>Synthetic data for research. Code Apache-2.0. Machine-readable: <a href="/catalog.json">catalogue</a>, <a href="/openapi.json">OpenAPI</a>, <a href="/llms.txt">llms.txt</a>.</p></footer>
</body>
</html>`, 'text/html; charset=utf-8', headers);
}

export const STYLE = `:root{--ink:#1f2328;--muted:#555;--accent:#8a3b12;--bg:#fffdf8;--line:#d8d2c4}
*{box-sizing:border-box}body{margin:0 auto;max-width:60rem;padding:0 1rem;font:1.05rem/1.55 system-ui,sans-serif;color:var(--ink);background:var(--bg)}
a{color:var(--accent)}a:focus,button:focus,input:focus,select:focus{outline:3px solid #1a5fb4;outline-offset:2px}
.skip{position:absolute;left:-999px}.skip:focus{left:1rem;top:1rem;background:#fff;padding:.5rem}
.notice{background:#fff3cd;border:1px solid #c9a227;padding:.5rem .75rem;margin:.75rem 0}
header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;border-bottom:1px solid var(--line)}
.brand{font-weight:700;font-size:1.25rem}nav ul{display:flex;flex-wrap:wrap;gap:1rem;list-style:none;padding:0}
table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:.4rem;border-bottom:1px solid var(--line);vertical-align:top}
button{font:inherit;padding:.4rem .9rem;border:1px solid var(--accent);background:var(--accent);color:#fff;border-radius:4px;cursor:pointer}
button.secondary{background:#fff;color:var(--accent)}button.link{background:none;border:0;color:var(--accent);text-decoration:underline;padding:0}
label{display:block;margin:.5rem 0 .2rem;font-weight:600}input,select{font:inherit;padding:.3rem}fieldset{border:1px solid var(--line);margin:1rem 0}
label.inline{display:inline;font-weight:400}.error{color:#a40000;font-weight:600}.muted{color:var(--muted)}form.inline{display:inline}`;

export const PRODUCT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80" role="img" aria-label="Illustration of a loaf"><ellipse cx="60" cy="45" rx="50" ry="28" fill="#c58a4a"/><path d="M30 40q10-12 20 0M55 36q10-12 20 0M80 40q8-10 16 0" stroke="#8a5a2b" stroke-width="3" fill="none"/></svg>`;

const csrfField = (c) => `<input type="hidden" name="csrf" value="${esc(c.session.csrf)}">`;
const requireUser = (res, c) => {
  if (c.ident.user) return c.ident.user;
  redirect(res, `/login?next=${encodeURIComponent(c.url.pathname + c.url.search)}`);
  return null;
};

export function pageRoutes() {
  return [
    ['GET', '/', (req, res, c) => {
      const products = Object.values(c.ctx.state.products);
      render(res, c, 'Fresh bread, delivered (fictional)', `
<h1>${esc(BUSINESS.name)}</h1>
<p>${esc(BUSINESS.description)}</p>
<h2>Opening hours</h2>
<ul>${BUSINESS.opening_hours.map((h) => `<li>${esc(h.days.join(', '))}: ${h.opens} to ${h.closes}</li>`).join('')}<li>Monday: closed</li></ul>
<h2>Today's bakes</h2>
<ul>${products.map((p) => `<li><a href="/products/${esc(p.id)}">${esc(p.name)}</a>, ${gbp(p.price_pence)} (${AVAIL[shop.availability(p)]})</li>`).join('')}</ul>
<h2>For AI agents</h2>
<p>Agents can read the <a href="/catalog.json">catalogue</a> and <a href="/openapi.json">API description</a>, and act for a customer only after the customer approves them and sets spending limits.</p>`,
        { jsonld: [businessLd(c.ctx.base)], headers: { Link: '</.well-known/api-catalog>; rel="api-catalog"' } });
    }],

    ['GET', '/products', (req, res, c) => {
      const rows = Object.values(c.ctx.state.products).map((p) =>
        `<tr><th scope="row"><a href="/products/${esc(p.id)}">${esc(p.name)}</a></th><td>${gbp(p.price_pence)}</td><td>${AVAIL[shop.availability(p)]}</td><td>${esc(p.category)}</td></tr>`).join('');
      render(res, c, 'Products', `<h1>Products</h1>
<table><caption class="muted">Prices include VAT where applicable (sandbox prices).</caption>
<thead><tr><th scope="col">Product</th><th scope="col">Price</th><th scope="col">Availability</th><th scope="col">Category</th></tr></thead><tbody>${rows}</tbody></table>`,
        { jsonld: [businessLd(c.ctx.base)] });
    }],

    ['GET', '/products/:id', (req, res, c) => {
      const p = shop.getProduct(c.ctx, c.params.id);
      const can = p.stock > 0;
      render(res, c, p.name, `
<h1>${esc(p.name)}</h1>
<img src="/static/product.svg" alt="" width="240" height="160">
<p>${esc(p.description)}</p>
<dl><dt>Price</dt><dd data-price-pence="${p.price_pence}">${gbp(p.price_pence)}</dd>
<dt>Availability</dt><dd>${AVAIL[shop.availability(p)]}${can ? ` (${p.stock} left)` : ''}</dd>
<dt>Allergens</dt><dd>${p.allergens.length ? esc(p.allergens.join(', ')) : 'None declared'}</dd>
<dt>Returns</dt><dd>${p.perishable ? 'Report damage within 2 days of delivery' : 'Return within 14 days of delivery'} (<a href="/policies">policy</a>)</dd></dl>
${can ? `<form method="get" action="/order"><input type="hidden" name="product" value="${esc(p.id)}">
<label for="qty">Quantity</label><input id="qty" name="quantity" type="number" min="1" max="20" value="1" required>
<p><button type="submit">Order for delivery</button></p></form>` : '<p><strong>Sold out.</strong></p>'}`,
        { jsonld: [productLd(p, c.ctx.base)], description: p.description });
    }],

    ['GET', '/policies', (req, res, c) => {
      const d = POLICIES.delivery;
      render(res, c, 'Delivery and returns', `<h1>Delivery and returns</h1>
<h2>Delivery</h2><ul><li>${esc(d.slots)}</li><li>Delivery costs ${gbp(d.fee_pence)}; free on orders of ${gbp(d.free_over_pence)} or more.</li><li>${esc(d.area)}</li></ul>
<h2>Returns and refunds</h2><ul><li>${esc(POLICIES.returns.perishable)}</li><li>${esc(POLICIES.returns.non_perishable)}</li><li>${esc(POLICIES.returns.refunds)}</li></ul>
<h2>Cancellations</h2><p>You can cancel an order until we start baking it.</p>
<h2>Orders placed by AI agents</h2><p>An agent can order for you only after you approve it, choose what it may do and set spending limits. We ask you to approve an agent's first order, any order over your per-order limit and any delivery to a new address. You can disconnect an agent at any time on the Connected agents page.</p>`);
    }],

    ['GET', '/login', (req, res, c) => {
      c.ensureSession(res);
      const next = c.url.searchParams.get('next') ?? '/';
      render(res, c, 'Sign in', `<h1>Sign in</h1>
<p class="muted">Sandbox: there is one synthetic customer, user name <code>demo</code>. The password is generated at first run and kept in the server's runtime data directory.</p>
${c.url.searchParams.has('failed') ? '<p class="error" role="alert">Wrong user name or password.</p>' : ''}
<form method="post" action="/login">${csrfField(c)}<input type="hidden" name="next" value="${esc(next)}">
<label for="u">User name</label><input id="u" name="username" autocomplete="username" required>
<label for="p">Password</label><input id="p" name="password" type="password" autocomplete="current-password" required>
<p><button type="submit">Sign in</button></p></form>`);
    }],

    ['POST', '/login', async (req, res, c) => {
      const form = await c.csrfForm();
      let next = form.get('next') ?? '/';
      if (!/^\/(?![/\\])/.test(next)) next = '/'; // only same-site relative paths: no open redirect
      const user = Object.values(c.ctx.state.users).find((u) => u.username === form.get('username'));
      if (!user || !safeEqual(form.get('password') ?? '', c.ctx.secrets.human_password)) {
        c.ctx.audit.append('login.failed', `ip:${c.ident.ip}`, {});
        return redirect(res, `/login?failed=1&next=${encodeURIComponent(next)}`);
      }
      c.login(res, user.id);
      c.ctx.audit.append('login.succeeded', `human:${user.id}`, {});
      redirect(res, next);
    }],

    ['POST', '/logout', async (req, res, c) => {
      await c.csrfForm();
      c.logout(res);
      redirect(res, "/");
    }],

    ['GET', '/order', (req, res, c) => {
      const user = requireUser(res, c);
      if (!user) return;
      const p = shop.getProduct(c.ctx, c.url.searchParams.get('product') ?? '');
      const quantity = Number(c.url.searchParams.get('quantity'));
      const priced = shop.priceItems(c.ctx, shop.validateItems([{ product_id: p.id, quantity }]));
      const slots = shop.deliverySlots(c.ctx).filter((s) => s.available);
      const a = user.addresses[0];
      render(res, c, 'Confirm your order', `<h1>Confirm your order</h1>
<table><tbody>${priced.lines.map((l) => `<tr><th scope="row">${esc(l.name)} x ${l.quantity}</th><td>${gbp(l.line_total_pence)}</td></tr>`).join('')}
<tr><th scope="row">Delivery</th><td>${gbp(priced.delivery_fee_pence)}</td></tr><tr><th scope="row">Total</th><td data-total-pence="${priced.total_pence}">${gbp(priced.total_pence)}</td></tr></tbody></table>
<form method="post" action="/order">${csrfField(c)}<input type="hidden" name="product" value="${esc(p.id)}"><input type="hidden" name="quantity" value="${quantity}">
<label for="slot">Delivery slot</label><select id="slot" name="slot" required>${slots.map((s) => `<option value="${s.id}">${s.date} ${s.window}</option>`).join('')}</select>
<p>Delivering to ${esc(a.line1)}, ${esc(a.town)}, ${esc(a.postcode)}.</p>
<p><button type="submit">Place order (sandbox, no payment)</button></p></form>`);
    }],

    ['POST', '/order', async (req, res, c) => {
      const user = requireUser(res, c);
      if (!user) return;
      const form = await c.csrfForm();
      const order = shop.placeHumanOrder(c.ctx, user, [{ product_id: form.get('product'), quantity: Number(form.get('quantity')) }], form.get('slot'));
      redirect(res, `/account/orders?placed=${order.id}`);
    }],

    ['GET', '/account/orders', (req, res, c) => {
      const user = requireUser(res, c);
      if (!user) return;
      const placed = c.url.searchParams.get('placed');
      const orders = Object.values(c.ctx.state.orders).filter((o) => o.user_id === user.id).reverse();
      const rows = orders.map((o) => `<tr><th scope="row"><code>${esc(o.id)}</code></th><td>${o.client_id ? esc(c.ctx.state.clients[o.client_id].name) : 'You'}</td>
<td>${gbp(o.total_pence)}</td><td>${esc(o.status)}</td><td>${['confirmed', 'baking', 'out_for_delivery'].includes(o.status)
        ? `<form method="post" action="/account/orders/${esc(o.id)}/advance" class="inline">${csrfField(c)}<button class="secondary" type="submit">Simulate next step</button></form>` : ''}</td></tr>`).join('');
      render(res, c, 'Your orders', `<h1>Your orders</h1>
${placed && c.ctx.state.orders[placed]?.user_id === user.id ? `<p role="status">Order <code id="placed-order">${esc(placed)}</code> placed. No payment was taken (sandbox).</p>` : ''}
<table><thead><tr><th scope="col">Order</th><th scope="col">Placed by</th><th scope="col">Total</th><th scope="col">Status</th><th scope="col">Sandbox</th></tr></thead><tbody>${rows || '<tr><td colspan="5">No orders yet.</td></tr>'}</tbody></table>`);
    }],

    ['POST', '/account/orders/:id/advance', async (req, res, c) => {
      const user = requireUser(res, c);
      if (!user) return;
      await c.csrfForm();
      const o = c.ctx.state.orders[c.params.id];
      if (!o || o.user_id !== user.id) throw new HttpError(404, 'not_found', 'No such order');
      shop.advanceOrder(c.ctx, o);
      redirect(res, '/account/orders');
    }],

    ['GET', '/account/approvals', (req, res, c) => {
      const user = requireUser(res, c);
      if (!user) return;
      shop.expireApprovals(c.ctx);
      const all = Object.values(c.ctx.state.approvals).filter((a) => a.user_id === user.id).reverse();
      const REASON = { over_per_order_limit: 'Over your per-order limit', first_order_from_agent: "This agent's first order", new_delivery_address: 'New delivery address' };
      const item = (a) => {
        const s = c.ctx.state.checkouts[a.checkout_id];
        const addr = s.delivery_address;
        return `<li><h3>${esc(c.ctx.state.clients[a.client_id].name)} wants to order ${gbp(s.total_pence)}</h3>
<p>${s.lines.map((l) => `${esc(l.name)} x ${l.quantity}`).join('; ')}. Delivery ${esc(s.delivery_slot_id)} to ${esc(addr.line1)}, ${esc(addr.town)}, ${esc(addr.postcode)}.</p>
<p>Why we are asking: ${a.reasons.map((r) => REASON[r]).join('; ')}.</p>
${a.status === 'pending' ? `<form method="post" action="/account/approvals/${esc(a.id)}" class="inline">${csrfField(c)}<button type="submit" name="decision" value="approve">Approve order</button> <button class="secondary" type="submit" name="decision" value="deny">Deny</button></form>` : `<p>Status: ${esc(a.status)}</p>`}</li>`;
      };
      render(res, c, 'Approvals', `<h1>Orders waiting for your approval</h1><ul>${all.filter((a) => a.status === 'pending').map(item).join('') || '<li>Nothing is waiting.</li>'}</ul>
<h2>Decided</h2><ul>${all.filter((a) => a.status !== 'pending').slice(0, 20).map(item).join('') || '<li>None yet.</li>'}</ul>`);
    }],

    ['POST', '/account/approvals/:id', async (req, res, c) => {
      const user = requireUser(res, c);
      if (!user) return;
      const form = await c.csrfForm();
      const decision = form.get('decision');
      if (decision !== 'approve' && decision !== 'deny') throw new HttpError(400, 'invalid_request', 'decision must be approve or deny');
      shop.decideApproval(c.ctx, user.id, c.params.id, decision === 'approve');
      redirect(res, '/account/approvals');
    }],

    ['GET', '/account/agents', (req, res, c) => {
      const user = requireUser(res, c);
      if (!user) return;
      const now = c.ctx.now();
      const grants = Object.values(c.ctx.state.grants).filter((g) => g.user_id === user.id && !g.revoked_at && g.expires_at > now);
      const rows = grants.map((g) => `<tr><th scope="row">${esc(c.ctx.state.clients[g.client_id].name)}</th><td>${g.scopes.map(esc).join(', ')}</td>
<td>${gbp(g.per_order_limit_pence)} per order; ${gbp(g.period_limit_pence)} per 30 days (${gbp(shop.periodSpend(c.ctx, g))} used)</td>
<td>${new Date(g.expires_at).toISOString().slice(0, 16).replace('T', ' ')} UTC</td>
<td><form method="post" action="/account/agents/${esc(g.id)}/revoke" class="inline">${csrfField(c)}<button type="submit" aria-label="Disconnect ${esc(c.ctx.state.clients[g.client_id].name)}">Disconnect</button></form></td></tr>`).join('');
      render(res, c, 'Connected agents', `<h1>Connected agents</h1><p>These agents can act for you. Disconnecting one stops it at once, including any request in progress after this moment.</p>
<table><thead><tr><th scope="col">Agent</th><th scope="col">Permissions</th><th scope="col">Spending limits</th><th scope="col">Expires</th><th scope="col">Action</th></tr></thead>
<tbody>${rows || '<tr><td colspan="5">No agents connected.</td></tr>'}</tbody></table>`);
    }],

    ['POST', '/account/agents/:id/revoke', async (req, res, c) => {
      const user = requireUser(res, c);
      if (!user) return;
      await c.csrfForm();
      const g = c.ctx.state.grants[c.params.id];
      if (!g || g.user_id !== user.id) throw new HttpError(404, 'not_found', 'No such agent');
      shop.revokeGrant(c.ctx, g, `human:${user.id}`, 'person_disconnected');
      redirect(res, '/account/agents');
    }],
  ];
}

export function consentPage(res, c, client, request) {
  const opts = [['1', '1 day'], ['7', '7 days'], ['30', '30 days']];
  render(res, c, 'Connect an agent', `<h1>Allow ${esc(client.name)} to act for you?</h1>
<p>We cannot confirm which software is using this agent's name. Only allow it if you started this connection yourself.</p>
<form method="post" action="/oauth/consent">${csrfField(c)}<input type="hidden" name="request_id" value="${esc(request.id)}">
<fieldset><legend>What it may do</legend>
${request.scopes.map((s) => `<p><input type="checkbox" id="s-${esc(s)}" name="scope" value="${esc(s)}" checked> <label for="s-${esc(s)}" class="inline">${esc(SCOPES[s])}</label></p>`).join('')}</fieldset>
<fieldset><legend>Spending limits (GBP, sandbox money)</legend>
<label for="per_order">Most it may spend on one order without asking you</label><input id="per_order" name="per_order_limit" inputmode="decimal" value="20.00" required>
<label for="period">Most it may spend in any 30 days</label><input id="period" name="period_limit" inputmode="decimal" value="60.00" required></fieldset>
<label for="expiry">Access ends after</label><select id="expiry" name="expiry_days">${opts.map(([v, t]) => `<option value="${v}"${v === '7' ? ' selected' : ''}>${t}</option>`).join('')}</select>
<p>We will still ask you before its first order, before any order over your per-order limit and before delivery to a new address.</p>
<p><button type="submit" name="action" value="approve">Allow</button> <button class="secondary" type="submit" name="action" value="deny">Deny</button></p></form>`);
}
