import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import * as shop from '../src/commerce.mjs';
import { authorise, checkout, client, confirm, start } from './helpers.mjs';

let s;
afterEach(() => s?.close());
const DAY = 86400000;

// A fresh shop and an agent whose first order has already been approved.
async function setup(consent = { perOrder: '20.00', period: '60.00' }) {
  s = await start();
  const tok = await authorise(s, { consent });
  const api = client(s.base, tok.access_token);
  const first = await checkout(api, [{ product_id: 'harbour-sourdough', quantity: 1 }]);
  const r = await confirm(api, first.id);
  assert.equal(r.body.status, 'pending_approval');
  assert.deepEqual(r.body.approval.reasons, ['first_order_from_agent']);
  await tok.human.decidePending(true);
  return { api, tok, grant: s.ctx.state.grants[Object.keys(s.ctx.state.grants)[0]] };
}

test('first order from an agent waits for approval; approve completes it, later small orders do not wait', async () => {
  const { api, tok } = await setup();
  const orders = (await api('GET', '/api/orders')).body.orders;
  assert.equal(orders.length, 1);
  assert.equal(orders[0].status, 'confirmed');
  assert.equal(orders[0].tracking[0].status, 'confirmed');
  const next = await checkout(api, [{ product_id: 'seeded-rye', quantity: 1 }]);
  const r = await confirm(api, next.id);
  assert.equal(r.status, 200);
  assert.equal(r.body.status, 'completed');
  assert.match(r.body.order_id, /^ord_/);
  assert.match((await tok.human.browser.get('/account/approvals')).text, /Nothing is waiting/);
});

test('denied approval cancels the checkout and releases stock and spend', async () => {
  s = await start();
  const tok = await authorise(s);
  const api = client(s.base, tok.access_token);
  const before = s.ctx.state.products['cinnamon-buns-4'].stock;
  const c = await checkout(api, [{ product_id: 'cinnamon-buns-4', quantity: 2 }]);
  await confirm(api, c.id);
  assert.equal(s.ctx.state.products['cinnamon-buns-4'].stock, before - 2, 'stock is held while waiting');
  await tok.human.decidePending(false);
  const after = await api('GET', `/api/checkout-sessions/${c.id}`);
  assert.equal(after.body.status, 'cancelled');
  assert.equal(after.body.approval.status, 'denied');
  assert.equal(s.ctx.state.products['cinnamon-buns-4'].stock, before);
  assert.equal((await api('GET', '/api/grant')).body.period_spent_pence, 0);
});

test('over the per-order limit needs approval; a new delivery address needs approval', async () => {
  const { api } = await setup({ perOrder: '10.00', period: '100.00' });
  const big = await checkout(api, [{ product_id: 'cinnamon-buns-4', quantity: 2 }]); // £18 + £2.50
  assert.deepEqual((await confirm(api, big.id)).body.approval.reasons, ['over_per_order_limit']);
  const moved = await checkout(api, [{ product_id: 'harbour-sourdough', quantity: 1 }], { delivery_address: { line1: '9 Other Street', town: 'Kelmouth', postcode: 'ZZ9 9ZZ' } });
  assert.deepEqual((await confirm(api, moved.id)).body.approval.reasons, ['new_delivery_address']);
});

test('per-30-day limit refuses the order outright', async () => {
  const { api } = await setup({ perOrder: '20.00', period: '25.00' }); // £7.00 already spent
  const c = await checkout(api, [{ product_id: 'cinnamon-buns-4', quantity: 2 }]); // £20.50
  const r = await confirm(api, c.id);
  assert.equal(r.status, 403);
  assert.equal(r.body.code, 'spending_limit_exceeded');
});

test('concurrent confirmations cannot exceed the 30-day limit', async () => {
  const { api, grant } = await setup({ perOrder: '30.00', period: '30.00' }); // £7.00 spent
  const sessions = await Promise.all(Array.from({ length: 8 }, () => checkout(api, [{ product_id: 'seeded-rye', quantity: 1 }]))); // £7.70 each
  const results = await Promise.all(sessions.map((c) => confirm(api, c.id)));
  const accepted = results.filter((r) => r.status === 200);
  const refused = results.filter((r) => r.status === 403);
  assert.equal(accepted.length, 2, '£7.00 + 2 x £7.70 = £22.40; a third would make £30.10');
  assert.equal(refused.length, 6);
  assert.ok(shop.periodSpend(s.ctx, grant) <= grant.period_limit_pence);
});

test('Idempotency-Key: replays the same response, refuses reuse for another request, is required', async () => {
  const { api } = await setup();
  const c = await checkout(api, [{ product_id: 'seeded-rye', quantity: 1 }]);
  const a = await confirm(api, c.id, 'key-aaaa-1111');
  const b = await confirm(api, c.id, 'key-aaaa-1111');
  assert.equal(a.status, 200);
  assert.deepEqual(b.body, a.body);
  assert.equal(b.headers.get('idempotent-replayed'), 'true');
  assert.equal((await api('GET', '/api/orders')).body.orders.length, 2, 'exactly one new order');
  const other = await checkout(api, [{ product_id: 'seeded-rye', quantity: 1 }]);
  assert.equal((await confirm(api, other.id, 'key-aaaa-1111')).status, 422);
  const none = await api('POST', `/api/checkout-sessions/${other.id}/confirm`);
  assert.equal(none.status, 400);
  assert.equal(none.body.code, 'idempotency_key_required');
  // a confirmed session cannot be confirmed again under a new key
  assert.equal((await confirm(api, c.id, 'key-bbbb-2222')).status, 409);
});

test('cancellation before baking restores stock; not after', async () => {
  const { api } = await setup();
  const id = (await api('GET', '/api/orders')).body.orders[0].id;
  const stock = s.ctx.state.products['harbour-sourdough'].stock;
  const r = await api('POST', `/api/orders/${id}/cancel`);
  assert.equal(r.body.status, 'cancelled');
  assert.equal(s.ctx.state.products['harbour-sourdough'].stock, stock + 1);
  const c = await checkout(api, [{ product_id: 'seeded-rye', quantity: 1 }]);
  const order = (await confirm(api, c.id)).body.order_id;
  shop.advanceOrder(s.ctx, s.ctx.state.orders[order]);
  assert.equal((await api('POST', `/api/orders/${order}/cancel`)).status, 409);
});

test('returns and sandbox refunds follow the policy window', async () => {
  const { api } = await setup({ perOrder: '50.00', period: '100.00' });
  const c = await checkout(api, [{ product_id: 'harbour-sourdough', quantity: 2 }, { product_id: 'linen-bread-bag', quantity: 1 }]);
  const id = (await confirm(api, c.id)).body.order_id;
  const ret = (body) => api('POST', `/api/orders/${id}/returns`, body);
  assert.equal((await ret({ items: [{ product_id: 'linen-bread-bag', quantity: 1 }], reason: 'changed_mind' })).body.code, 'not_returnable', 'not delivered yet');
  const order = s.ctx.state.orders[id];
  for (let i = 0; i < 3; i++) shop.advanceOrder(s.ctx, order);
  assert.equal(order.status, 'delivered');
  assert.equal((await ret({ items: [{ product_id: 'harbour-sourdough', quantity: 1 }], reason: 'changed_mind' })).status, 409, 'baked goods: no change-of-mind returns');
  const ok = await ret({ items: [{ product_id: 'harbour-sourdough', quantity: 1 }], reason: 'damaged' });
  assert.equal(ok.status, 201);
  assert.equal(ok.body.refund_pence, 450);
  assert.equal(ok.body.status, 'refunded');
  assert.equal((await ret({ items: [{ product_id: 'harbour-sourdough', quantity: 2 }], reason: 'damaged' })).body.code, 'over_return');
  order.delivered_at -= 3 * DAY; // past the 2-day window for bread, inside 14 days for the bag
  assert.equal((await ret({ items: [{ product_id: 'harbour-sourdough', quantity: 1 }], reason: 'damaged' })).body.code, 'return_window_closed');
  assert.equal((await ret({ items: [{ product_id: 'linen-bread-bag', quantity: 1 }], reason: 'changed_mind' })).status, 201);
  assert.equal((await ret({ items: [{ product_id: 'linen-bread-bag', quantity: 1 }], reason: 'bogus' })).status, 400);
});

test('input validation on carts and checkout', async () => {
  const { api } = await setup();
  for (const items of [[], [{ product_id: 'harbour-sourdough', quantity: 0 }], [{ product_id: 'harbour-sourdough', quantity: 1.5 }], [{ product_id: '../etc', quantity: 1 }], 'x'])
    assert.equal((await api('POST', '/api/carts', { items })).status, 400, JSON.stringify(items));
  assert.equal((await api('POST', '/api/carts', { items: [{ product_id: 'nope', quantity: 1 }] })).status, 404);
  const cart = (await api('POST', '/api/carts', { items: [{ product_id: 'harbour-sourdough', quantity: 1 }] })).body;
  assert.equal((await api('POST', '/api/checkout-sessions', { cart_id: cart.id, delivery_slot_id: '1999-01-01-am' })).status, 409);
  assert.equal((await api('POST', '/api/checkout-sessions', { cart_id: cart.id, delivery_slot_id: 'x' })).status, 400);
  const slot = (await api('GET', '/api/delivery/slots')).body.slots[0].id;
  assert.equal((await api('POST', '/api/checkout-sessions', { cart_id: cart.id, delivery_slot_id: slot, delivery_address: { line1: '<script>', town: 'K', postcode: 'nope' } })).status, 400);
  const oos = (await api('POST', '/api/carts', { items: [{ product_id: 'saffron-loaf', quantity: 1 }] })).body;
  const sess = (await api('POST', '/api/checkout-sessions', { cart_id: oos.id, delivery_slot_id: slot })).body;
  assert.equal((await confirm(api, sess.id)).body.code, 'out_of_stock');
});

test('checkout sessions expire after 30 minutes and cannot then be confirmed', async () => {
  const { api } = await setup();
  const c = await checkout(api, [{ product_id: 'seeded-rye', quantity: 1 }]);
  s.clock.offset = 31 * 60000;
  const r = await confirm(api, c.id);
  assert.equal(r.status, 409);
  assert.equal((await api('GET', `/api/checkout-sessions/${c.id}`)).body.status, 'expired');
});

// A pending order for the linen bag (first order from the agent), with the state it holds.
async function pendingBag() {
  s = await start();
  const tok = await authorise(s);
  const api = client(s.base, tok.access_token);
  const stock = s.ctx.state.products['linen-bread-bag'].stock;
  const c = await checkout(api, [{ product_id: 'linen-bread-bag', quantity: 1 }]);
  assert.equal((await confirm(api, c.id)).body.status, 'pending_approval');
  assert.equal(s.ctx.state.slot_bookings[c.delivery_slot_id], 1);
  assert.equal((await api('GET', '/api/grant')).body.period_spent_pence, 1750);
  const released = async () => {
    assert.equal(s.ctx.state.products['linen-bread-bag'].stock, stock, 'stock released');
    assert.equal(s.ctx.state.slot_bookings[c.delivery_slot_id], 0, 'slot released');
    assert.equal(Object.keys(s.ctx.state.orders).length, 0, 'no order placed');
  };
  return { tok, api, c, released };
}

test('agent cancelling a checkout that waits for approval releases its holds; the person can no longer approve it', async () => {
  const { tok, api, c, released } = await pendingBag();
  assert.equal((await api('POST', `/api/checkout-sessions/${c.id}/cancel`)).body.status, 'cancelled');
  await released();
  assert.equal((await api('GET', '/api/grant')).body.period_spent_pence, 0);
  const a = s.ctx.state.approvals[s.ctx.state.checkouts[c.id].approval_id];
  assert.equal(a.status, 'cancelled');
  assert.equal(await tok.human.decidePending(true), 0, 'no approve button is shown');
  const r = await tok.human.browser.request(`/account/approvals/${a.id}`, { method: 'POST', pairs: [['csrf', s.ctx.state.sessions[Object.keys(s.ctx.state.sessions)[0]].csrf], ['decision', 'approve']] });
  assert.equal(r.status, 409);
  assert.equal(a.status, 'cancelled', 'a refused decision changes nothing');
  await released();
});

test('disconnecting an agent cancels its waiting orders and releases their holds', async () => {
  const { tok, c, released } = await pendingBag();
  assert.equal(await tok.human.revokeAgents(), 1);
  await released();
  assert.equal(s.ctx.state.approvals[s.ctx.state.checkouts[c.id].approval_id].status, 'cancelled');
  assert.equal(await tok.human.decidePending(true), 0);
});

test('approving after the grant has expired places no order', async () => {
  const { tok, c, released } = await pendingBag();
  Object.values(s.ctx.state.grants)[0].expires_at = s.ctx.now() - 1; // access ran out while the order waited
  assert.equal(await tok.human.decidePending(true), 1);
  await released();
  assert.equal(s.ctx.state.checkouts[c.id].status, 'cancelled');
});

test('an unanswered approval expires after a day and gives its stock, slot and spend back', async () => {
  const { tok, c, released } = await pendingBag();
  s.clock.offset = DAY + 1000;
  await tok.human.signIn();
  assert.match((await tok.human.browser.get('/account/approvals')).text, /Nothing is waiting[\s\S]*Status: expired/);
  assert.equal(s.ctx.state.checkouts[c.id].status, 'expired');
  await released();
});

test('the 30-day limit is shared by every grant a person gives the same agent', async () => {
  const { api } = await setup({ perOrder: '20.00', period: '25.00' }); // £7.00 spent under grant 1
  const second = client(s.base, (await authorise(s, { consent: { perOrder: '20.00', period: '25.00' } })).access_token);
  assert.equal((await second('GET', '/api/grant')).body.period_spent_pence, 700);
  const c = await checkout(second, [{ product_id: 'cinnamon-buns-4', quantity: 2 }]); // £20.50
  assert.equal((await confirm(second, c.id)).body.code, 'spending_limit_exceeded');
  assert.equal((await api('GET', '/api/grant')).body.period_spent_pence, 700);
});

test('same street and postcode in another town counts as a new delivery address', async () => {
  const { api } = await setup();
  const c = await checkout(api, [{ product_id: 'harbour-sourdough', quantity: 1 }], { delivery_address: { line1: '2 Example Row', town: 'Elsewhere', postcode: 'ZZ1 1ZZ' } });
  assert.deepEqual((await confirm(api, c.id)).body.approval.reasons, ['new_delivery_address']);
});
