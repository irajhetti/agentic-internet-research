// Scripted "browser-style" agent: it reads only the HTML pages people see (links, forms and
// the JSON-LD embedded in them). It has no API access and no OAuth grant, so to order it must
// hand the browser to the person to sign in, and ask the person before pressing "Place order".
//
// run({ baseUrl, product, quantity = 1, goal = 'order' | 'lookup', human })
//   human.signIn(browser)  the person signs in inside the agent's browser (hand-off)
//   human.confirm(summary) the person says yes or no to the final order
import { Browser, parseForms, parseJsonLd, parseLinks, tracker } from './lib.mjs';

export async function run(task) {
  const t = tracker();
  const browser = new Browser(task.baseUrl, 'HarbourDemoHtmlAgent/0.1 (scripted research agent; sandbox)');
  const fail = (reason) => ({ ...t.result('failure', browser.requests), failure_reason: reason });
  try {
    t.step('open home page');
    const home = await browser.get('/');
    const productsLink = parseLinks(home.text).find((l) => /^products$/i.test(l.text));
    if (!productsLink) return fail('no products link on home page');

    t.step('open product list');
    const list = await browser.get(productsLink.href);
    const want = task.product.toLowerCase();
    const link = parseLinks(list.text).find((l) => l.href?.startsWith('/products/') && l.text.toLowerCase().includes(want));
    if (!link) return fail(`no product matching "${task.product}"`);

    t.step('read product page and its JSON-LD');
    const page = await browser.get(link.href);
    const product = parseJsonLd(page.text).find((x) => x['@type'] === 'Product');
    if (!product) return fail('product page has no Product JSON-LD');
    const data = { name: product.name, price: product.offers.price, currency: product.offers.priceCurrency, availability: product.offers.availability.split('/').pop() };
    if (task.goal === 'lookup') return t.result('success', browser.requests, { data });
    if (data.availability === 'OutOfStock') return fail('out_of_stock');

    t.step('use the order form');
    const orderForm = parseForms(page.text).find((f) => f.action === '/order');
    if (!orderForm) return fail('no order form');
    let r = await browser.submit(orderForm, { quantity: String(task.quantity ?? 1) });
    const orderUrl = `${orderForm.action}?product=${encodeURIComponent(product.sku)}&quantity=${task.quantity ?? 1}`;
    if (r.status === 302 && r.location.startsWith('/login')) {
      t.step('hand off: the person signs in (the agent cannot)');
      if (!task.human?.signIn) return { ...t.result('partial', browser.requests), failure_reason: 'human_handoff_required: sign-in' };
      await task.human.signIn(browser);
      r = await browser.get(orderUrl);
    }
    if (r.status !== 200) return fail(`order page returned HTTP ${r.status}`);

    t.step('choose the first delivery slot and ask the person to confirm');
    const place = parseForms(r.text).find((f) => f.action === '/order' && f.method === 'post');
    const total = /data-total-pence="(\d+)"/.exec(r.text)?.[1];
    const ok = await task.human?.confirm?.({ product: data.name, quantity: task.quantity ?? 1, total_pence: Number(total) });
    if (!ok) return { ...t.result('not-attempted', browser.requests), failure_reason: 'person declined or was not asked' };

    t.step('place order');
    const done = await browser.submit(place);
    if (done.status !== 302 || !done.location.includes('placed=')) return fail(`placing order returned HTTP ${done.status}`);
    const confirmation = await browser.get(done.location);
    const orderId = /id="placed-order">([^<]+)</.exec(confirmation.text)?.[1];
    if (!orderId) return fail('no order id on confirmation page');
    return t.result('success', browser.requests, { order_id: orderId, data });
  } catch (e) {
    return fail(e.message);
  }
}
