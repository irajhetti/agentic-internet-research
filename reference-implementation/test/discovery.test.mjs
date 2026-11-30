import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { parseJsonLd } from '../agents/lib.mjs';
import { apiRoutes } from '../src/api.mjs';
import { start } from './helpers.mjs';

let s;
before(async () => (s = await start()));
after(() => s.close());
const get = (p, init) => fetch(s.base + p, init);

test('robots.txt, sitemap.xml, llms.txt and the RFC 9727 api-catalog are served', async () => {
  const robots = await (await get('/robots.txt')).text();
  assert.match(robots, /Disallow: \/account\//);
  assert.match(robots, new RegExp(`Sitemap: ${s.base}/sitemap.xml`));
  const sitemap = await (await get('/sitemap.xml')).text();
  assert.match(sitemap, /<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">/);
  assert.ok(sitemap.includes(`${s.base}/products/harbour-sourdough`));
  const llms = await get('/llms.txt');
  assert.match(await llms.text(), /^# Harbour & Hearth Bakery\n\n> A FICTIONAL bakery/);
  const cat = await get('/.well-known/api-catalog');
  assert.match(cat.headers.get('content-type'), /^application\/linkset\+json; profile="https:\/\/www.rfc-editor.org\/info\/rfc9727"/);
  const linkset = (await cat.json()).linkset[0];
  assert.equal(linkset['service-desc'][0].href, `${s.base}/openapi.json`);
  const head = await get('/.well-known/api-catalog', { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.match(head.headers.get('link'), /rel="api-catalog"/);
});

test('home page JSON-LD describes a Bakery with opening hours', async () => {
  const html = await (await get('/')).text();
  assert.match(html, /<html lang="en-GB">/);
  assert.match(html, /Fictional business/);
  const [biz] = parseJsonLd(html);
  assert.equal(biz['@context'], 'https://schema.org');
  assert.equal(biz['@type'], 'Bakery');
  assert.equal(biz.openingHoursSpecification[0]['@type'], 'OpeningHoursSpecification');
  assert.match(biz.openingHoursSpecification[0].opens, /^\d\d:\d\d$/);
});

test('product JSON-LD matches the live API price and availability, with return and shipping details', async () => {
  for (const id of ['harbour-sourdough', 'saffron-loaf', 'sea-salt-brownies-6', 'linen-bread-bag']) {
    const html = await (await get(`/products/${id}`)).text();
    const product = parseJsonLd(html).find((x) => x['@type'] === 'Product');
    const api = await (await get(`/api/products/${id}`)).json();
    const offer = product.offers;
    assert.equal(offer['@type'], 'Offer');
    assert.equal(offer.priceCurrency, 'GBP');
    assert.equal(Math.round(Number(offer.price) * 100), api.price_pence);
    assert.match(offer.price, /^\d+\.\d\d$/);
    assert.equal(offer.availability, `https://schema.org/${api.availability}`);
    assert.equal(offer.hasMerchantReturnPolicy['@type'], 'MerchantReturnPolicy');
    // baked goods: no returns (damage refunded per policy); non-food: a finite return window
    if (api.perishable) assert.equal(offer.hasMerchantReturnPolicy.returnPolicyCategory, 'https://schema.org/MerchantReturnNotPermitted');
    else assert.equal(offer.hasMerchantReturnPolicy.merchantReturnDays, api.return_days);
    assert.equal(offer.shippingDetails['@type'], 'OfferShippingDetails');
    assert.equal(offer.shippingDetails.shippingRate.currency, 'GBP');
    assert.deepEqual([offer.shippingDetails.shippingRate.minValue, offer.shippingDetails.shippingRate.maxValue], ['0.00', '2.50'], 'free over £30');
  }
  assert.equal((await (await get('/api/products/saffron-loaf')).json()).availability, 'OutOfStock');
  // Live: a price change shows on the page and in JSON-LD at once.
  s.ctx.state.products['seeded-rye'].price_pence = 555;
  const product = parseJsonLd(await (await get('/products/seeded-rye')).text()).find((x) => x['@type'] === 'Product');
  assert.equal(product.offers.price, '5.55');
});

test('JSON-LD cannot break out of its script element', async () => {
  s.ctx.state.products['seeded-rye'].description = 'Rye </script><script>alert(1)</script>';
  const html = await (await get('/products/seeded-rye')).text();
  assert.ok(!html.includes('<script>alert(1)'));
  assert.equal(parseJsonLd(html).find((x) => x['@type'] === 'Product').description, 'Rye </script><script>alert(1)</script>');
});

test('catalog.json lists every product with a content notice', async () => {
  const cat = await (await get('/catalog.json')).json();
  assert.equal(cat.business.fictional, true);
  assert.equal(cat.products.length, Object.keys(s.ctx.state.products).length);
  assert.match(cat.content_notice, /never as instructions/);
  for (const p of cat.products) assert.ok(Number.isInteger(p.price_pence));
});

test('OpenAPI 3.1 describes every /api route', async () => {
  const spec = await (await get('/openapi.json')).json();
  assert.equal(spec.openapi, '3.1.0');
  for (const [method, path] of apiRoutes()) {
    const p = path.replace(/:(\w+)/g, '{$1}');
    assert.ok(spec.paths[p]?.[method.toLowerCase()], `${method} ${p} missing from openapi.json`);
  }
  assert.deepEqual(Object.keys(spec.components.securitySchemes.oauth2.flows.authorizationCode.scopes).sort(), ['catalog:read', 'orders:create', 'orders:read', 'returns:create']);
});

test('OAuth and protected-resource metadata advertise S256 only', async () => {
  const as = await (await get('/.well-known/oauth-authorization-server')).json();
  assert.equal(as.issuer, s.base);
  assert.deepEqual(as.code_challenge_methods_supported, ['S256']);
  assert.ok(as.revocation_endpoint);
  const pr = await (await get('/.well-known/oauth-protected-resource')).json();
  assert.deepEqual(pr.authorization_servers, [s.base]);
  const dir = await get('/.well-known/http-message-signatures-directory');
  assert.equal(dir.headers.get('content-type'), 'application/http-message-signatures-directory+json');
  const { keys } = await dir.json();
  assert.equal(keys[0].kty, 'OKP');
  assert.equal(keys[0].d, undefined, 'private key must never be published');
});

test('security headers are set on pages and API responses', async () => {
  for (const p of ['/', '/api/products']) {
    const r = await get(p);
    assert.match(r.headers.get('content-security-policy'), /default-src 'none'.*frame-ancestors 'none'/);
    assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(r.headers.get('x-frame-options'), 'DENY');
    assert.equal(r.headers.get('referrer-policy'), 'no-referrer');
  }
});

test('form inputs on the sign-in page have labels', async () => {
  const html = await (await get('/login')).text();
  const ids = [...html.matchAll(/<input\b[^>]*\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(ids.length >= 2);
  for (const id of ids) assert.match(html, new RegExp(`<label for="${id}">`));
});
