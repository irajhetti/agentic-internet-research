// Catalogue, carts, the checkout state machine, spending limits, approvals, orders, returns.
// Every function that checks and then changes money or stock is synchronous with no await
// between the check and the write. Node runs one JavaScript turn at a time, so concurrent
// requests cannot interleave inside it: that is what makes check-and-reserve atomic here.
// shortcut: single-process only; with several processes use a DB transaction or a conditional
// UPDATE (... WHERE spent + :amount <= limit) instead.
import { POLICIES } from './data.mjs';
import { HttpError, int, newId, str } from './util.mjs';

const DAY = 86400000;
const PERIOD_MS = 30 * DAY;
const SLOT_CAPACITY = 6;
const CHECKOUT_TTL_MS = 30 * 60000;
const APPROVAL_TTL_MS = DAY; // an unanswered approval releases its stock, slot and spend after this
const ORDER_FLOW = ['confirmed', 'baking', 'out_for_delivery', 'delivered'];
// Allowed checkout session transitions.
const TRANSITIONS = {
  open: ['pending_approval', 'completed', 'cancelled', 'expired'],
  pending_approval: ['completed', 'cancelled', 'expired'],
};

export const availability = (p) => (p.stock <= 0 ? 'OutOfStock' : p.stock < 5 ? 'LimitedAvailability' : 'InStock');

export const productView = (p, base) => ({
  id: p.id,
  name: p.name,
  category: p.category,
  description: p.description,
  allergens: p.allergens,
  price_pence: p.price_pence,
  currency: 'GBP',
  stock: p.stock,
  availability: availability(p),
  perishable: p.perishable,
  return_days: p.return_days,
  url: `${base}/products/${p.id}`,
});

export function getProduct(ctx, id) {
  const p = Object.hasOwn(ctx.state.products, id) ? ctx.state.products[id] : null;
  if (!p) throw new HttpError(404, 'not_found', `No product ${String(id).slice(0, 64)}`);
  return p;
}

export function searchProducts(ctx, q = '', category = '') {
  const terms = String(q).toLowerCase().slice(0, 100).split(/\s+/).filter(Boolean);
  return Object.values(ctx.state.products).filter(
    (p) =>
      (!category || p.category === category) &&
      terms.every((t) => `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(t)),
  );
}

export function deliverySlots(ctx) {
  const slots = [];
  for (let d = 1; slots.length < 8 && d < 10; d++) {
    const day = new Date(ctx.now() + d * DAY);
    if (day.getUTCDay() === 1) continue; // closed on Mondays
    const date = day.toISOString().slice(0, 10);
    for (const [part, window] of [['am', '08:00-10:00'], ['pm', '15:00-17:00']]) {
      const id = `${date}-${part}`;
      const remaining = SLOT_CAPACITY - (ctx.state.slot_bookings[id] ?? 0);
      slots.push({ id, date, window, timezone: 'Europe/London', remaining, available: remaining > 0 });
    }
  }
  return slots;
}

export function validateItems(items) {
  if (!Array.isArray(items) || items.length < 1 || items.length > 10) throw new HttpError(400, 'invalid_request', 'items must be an array of 1 to 10 entries');
  const merged = {};
  for (const it of items) {
    if (!it || typeof it !== 'object') throw new HttpError(400, 'invalid_request', 'each item must be an object');
    str(it.product_id, /^[a-z0-9-]{1,64}$/, 'product_id');
    merged[it.product_id] = (merged[it.product_id] ?? 0) + int(it.quantity, 1, 20, 'quantity');
  }
  return Object.entries(merged).map(([product_id, quantity]) => ({ product_id, quantity: int(quantity, 1, 20, 'quantity') }));
}

export function priceItems(ctx, items) {
  const lines = items.map(({ product_id, quantity }) => {
    const p = getProduct(ctx, product_id);
    return { product_id, name: p.name, quantity, unit_price_pence: p.price_pence, line_total_pence: p.price_pence * quantity };
  });
  const subtotal = lines.reduce((s, l) => s + l.line_total_pence, 0);
  const delivery = subtotal >= POLICIES.delivery.free_over_pence ? 0 : POLICIES.delivery.fee_pence;
  return { lines, subtotal_pence: subtotal, delivery_fee_pence: delivery, total_pence: subtotal + delivery, currency: 'GBP' };
}

export function validateAddress(a) {
  if (!a || typeof a !== 'object') throw new HttpError(400, 'invalid_request', 'delivery_address must be an object');
  return {
    line1: str(a.line1, /^[\p{L}\p{N} ,.'/-]{2,80}$/u, 'delivery_address.line1'),
    town: str(a.town, /^[\p{L} .'-]{2,50}$/u, 'delivery_address.town'),
    postcode: str(a.postcode, /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i, 'delivery_address.postcode').toUpperCase(),
  };
}
const sameAddress = (a, b) =>
  a.postcode.replace(/ /g, '') === b.postcode.replace(/ /g, '') && a.line1.toLowerCase() === b.line1.toLowerCase() && a.town.toLowerCase() === b.town.toLowerCase();

// --- holds on stock and delivery capacity ---------------------------------------------------
function hold(ctx, lines, slotId) {
  expireApprovals(ctx); // stale approvals give their holds back before capacity is checked
  for (const l of lines) {
    if (getProduct(ctx, l.product_id).stock < l.quantity) throw new HttpError(409, 'out_of_stock', `Not enough stock for ${l.product_id}`);
  }
  const slot = deliverySlots(ctx).find((s) => s.id === slotId);
  if (!slot) throw new HttpError(409, 'slot_unavailable', 'Delivery slot is not offered');
  if (!slot.available) throw new HttpError(409, 'slot_full', 'Delivery slot is full');
  for (const l of lines) ctx.state.products[l.product_id].stock -= l.quantity;
  ctx.state.slot_bookings[slotId] = (ctx.state.slot_bookings[slotId] ?? 0) + 1;
}
function release(ctx, lines, slotId) {
  for (const l of lines) ctx.state.products[l.product_id].stock += l.quantity;
  ctx.state.slot_bookings[slotId] = Math.max(0, (ctx.state.slot_bookings[slotId] ?? 1) - 1);
}

// --- grants and spending --------------------------------------------------------------------
// The 30-day limit counts every grant the person gave this client, so consenting again (or
// twice) cannot add a second allowance on top of the first.
export function periodSpend(ctx, grant) {
  const since = ctx.now() - PERIOD_MS;
  return Object.values(ctx.state.grants)
    .filter((g) => g.user_id === grant.user_id && g.client_id === grant.client_id)
    .flatMap((g) => g.spend)
    .filter((s) => s.status !== 'released' && s.at > since)
    .reduce((sum, s) => sum + s.amount, 0);
}
const setSpend = (grant, checkoutId, status) => grant.spend.filter((s) => s.checkout_id === checkoutId).forEach((s) => (s.status = status));
export const grantActive = (ctx, grant) => Boolean(grant && !grant.revoked_at && grant.expires_at > ctx.now());

// Ends a grant and drops every order it has waiting for approval, giving back what they hold.
export function revokeGrant(ctx, grant, actor, reason) {
  if (!grant || grant.revoked_at) return;
  grant.revoked_at = ctx.now();
  for (const s of Object.values(ctx.state.checkouts)) if (s.grant_id === grant.id && s.status === 'pending_approval') dropPending(ctx, s, 'cancelled', 'cancelled');
  ctx.save();
  ctx.audit.append('grant.revoked', actor, { grant: grant.id, client: grant.client_id, reason });
}

// --- carts and checkout sessions ------------------------------------------------------------
export function saveCart(ctx, grant, items, cartId) {
  const cart = cartId ? ownCart(ctx, grant, cartId) : { id: newId('cart'), grant_id: grant.id, created_at: ctx.now() };
  cart.items = validateItems(items);
  ctx.state.carts[cart.id] = cart;
  ctx.save();
  return cartView(ctx, cart);
}
export function ownCart(ctx, grant, id) {
  const cart = ctx.state.carts[id];
  if (!cart || cart.grant_id !== grant.id) throw new HttpError(404, 'not_found', 'No such cart');
  return cart;
}
export const cartView = (ctx, cart) => ({ id: cart.id, items: cart.items, ...priceItems(ctx, cart.items) });

export function createCheckout(ctx, grant, body) {
  const cart = ownCart(ctx, grant, str(body?.cart_id, /^cart_\w+$/, 'cart_id'));
  const slotId = str(body.delivery_slot_id, /^\d{4}-\d{2}-\d{2}-(am|pm)$/, 'delivery_slot_id');
  if (!deliverySlots(ctx).some((s) => s.id === slotId)) throw new HttpError(409, 'slot_unavailable', 'Delivery slot is not offered');
  const user = ctx.state.users[grant.user_id];
  const address = body.delivery_address === undefined ? user.addresses[0] : validateAddress(body.delivery_address);
  const priced = priceItems(ctx, cart.items);
  const session = {
    id: newId('chk'), grant_id: grant.id, client_id: grant.client_id, user_id: grant.user_id, status: 'open',
    items: cart.items, ...priced, delivery_slot_id: slotId, delivery_address: address,
    created_at: ctx.now(), expires_at: ctx.now() + CHECKOUT_TTL_MS, approval_id: null, order_id: null,
  };
  ctx.state.checkouts[session.id] = session;
  ctx.save();
  ctx.audit.append('checkout.created', `client:${grant.client_id}`, { checkout: session.id, total_pence: session.total_pence });
  return checkoutView(ctx, session);
}

export function ownCheckout(ctx, grant, id) {
  const s = ctx.state.checkouts[id];
  if (!s || s.grant_id !== grant.id) throw new HttpError(404, 'not_found', 'No such checkout session');
  if (s.status === 'open' && s.expires_at <= ctx.now()) transition(s, 'expired');
  if (s.status === 'pending_approval') expireApprovals(ctx);
  return s;
}

function transition(s, to) {
  if (!TRANSITIONS[s.status]?.includes(to)) throw new HttpError(409, 'invalid_state', `Checkout is ${s.status}; cannot move to ${to}`);
  s.status = to;
}

// A checkout waiting for approval stops waiting: release its stock, slot and spend and close its approval.
function dropPending(ctx, s, to, approvalStatus) {
  transition(s, to);
  release(ctx, s.lines, s.delivery_slot_id);
  setSpend(ctx.state.grants[s.grant_id], s.id, 'released');
  Object.assign(ctx.state.approvals[s.approval_id], { status: approvalStatus, decided_at: ctx.now() });
}

export function expireApprovals(ctx) {
  const stale = Object.values(ctx.state.approvals).filter((a) => a.status === 'pending' && a.created_at + APPROVAL_TTL_MS <= ctx.now() && ctx.state.checkouts[a.checkout_id]?.status === 'pending_approval');
  for (const a of stale) {
    dropPending(ctx, ctx.state.checkouts[a.checkout_id], 'expired', 'expired');
    ctx.audit.append('approval.expired', 'system', { approval: a.id, checkout: a.checkout_id });
  }
  if (stale.length) ctx.save();
}

export const checkoutView = (ctx, s) => ({
  id: s.id, status: s.status, lines: s.lines, subtotal_pence: s.subtotal_pence, delivery_fee_pence: s.delivery_fee_pence,
  total_pence: s.total_pence, currency: 'GBP', delivery_slot_id: s.delivery_slot_id, delivery_address: s.delivery_address,
  expires_at: new Date(s.expires_at).toISOString(), order_id: s.order_id,
  approval: s.approval_id ? { id: s.approval_id, status: ctx.state.approvals[s.approval_id].status, reasons: ctx.state.approvals[s.approval_id].reasons } : null,
});

export function confirmCheckout(ctx, grant, s) {
  if (s.status !== 'open') throw new HttpError(409, 'invalid_state', `Checkout is ${s.status}`);
  const repriced = priceItems(ctx, s.items);
  if (repriced.total_pence !== s.total_pence) {
    Object.assign(s, repriced);
    ctx.save();
    throw new HttpError(409, 'price_changed', 'Prices changed since the checkout was created; review the new total and confirm again');
  }
  const total = s.total_pence;
  const spent = periodSpend(ctx, grant);
  if (spent + total > grant.period_limit_pence) {
    ctx.audit.append('checkout.refused', `client:${grant.client_id}`, { checkout: s.id, reason: 'period_limit', total_pence: total, spent_pence: spent });
    throw new HttpError(403, 'spending_limit_exceeded', `This order would take 30-day spending to ${total + spent} pence; the limit is ${grant.period_limit_pence}`);
  }
  const user = ctx.state.users[s.user_id];
  const reasons = [];
  if (total > grant.per_order_limit_pence) reasons.push('over_per_order_limit');
  if (!Object.values(ctx.state.orders).some((o) => o.user_id === s.user_id && o.client_id === s.client_id)) reasons.push('first_order_from_agent');
  if (!user.addresses.some((a) => sameAddress(a, s.delivery_address))) reasons.push('new_delivery_address');

  hold(ctx, s.lines, s.delivery_slot_id); // throws before anything is reserved if stock or slot ran out
  grant.spend.push({ checkout_id: s.id, amount: total, at: ctx.now(), status: 'reserved' });
  if (reasons.length) {
    const approval = { id: newId('apr'), checkout_id: s.id, user_id: s.user_id, client_id: s.client_id, reasons, status: 'pending', created_at: ctx.now() };
    ctx.state.approvals[approval.id] = approval;
    s.approval_id = approval.id;
    transition(s, 'pending_approval');
    ctx.audit.append('approval.requested', `client:${grant.client_id}`, { checkout: s.id, approval: approval.id, reasons, total_pence: total });
  } else {
    transition(s, 'completed');
    finishOrder(ctx, s, grant);
  }
  ctx.save();
  return checkoutView(ctx, s);
}

function finishOrder(ctx, s, grant) {
  setSpend(grant, s.id, 'spent');
  const order = newOrder(ctx, { user_id: s.user_id, client_id: s.client_id, grant_id: s.grant_id, s });
  s.order_id = order.id;
  ctx.audit.append('order.placed', `client:${s.client_id}`, { order: order.id, checkout: s.id, total_pence: order.total_pence });
}

function newOrder(ctx, { user_id, client_id, grant_id, s }) {
  const order = {
    id: newId('ord'), user_id, client_id, grant_id, lines: s.lines, subtotal_pence: s.subtotal_pence, delivery_fee_pence: s.delivery_fee_pence,
    total_pence: s.total_pence, delivery_slot_id: s.delivery_slot_id, delivery_address: s.delivery_address, checkout_id: s.id ?? null,
    status: 'confirmed', history: [{ status: 'confirmed', at: new Date(ctx.now()).toISOString() }], delivered_at: null, returns: [], created_at: ctx.now(),
  };
  ctx.state.orders[order.id] = order;
  return order;
}

export function decideApproval(ctx, userId, approvalId, approve) {
  const a = ctx.state.approvals[approvalId];
  if (!a || a.user_id !== userId) throw new HttpError(404, 'not_found', 'No such approval');
  expireApprovals(ctx);
  if (a.status !== 'pending') throw new HttpError(409, 'invalid_state', `Approval already ${a.status}`);
  const s = ctx.state.checkouts[a.checkout_id];
  const grant = ctx.state.grants[s.grant_id];
  if (approve && !grantActive(ctx, grant)) {
    // The person disconnected the agent (or its access ran out): nothing more is placed for it.
    dropPending(ctx, s, 'cancelled', 'cancelled');
    ctx.audit.append('approval.cancelled', 'system', { approval: a.id, checkout: s.id, reason: 'grant_inactive' });
    ctx.save();
    throw new HttpError(409, 'grant_inactive', "This agent's access has ended, so the order was not placed");
  }
  if (approve) {
    transition(s, 'completed'); // checked before anything else changes
    Object.assign(a, { status: 'approved', decided_at: ctx.now() });
    const user = ctx.state.users[userId];
    if (!user.addresses.some((x) => sameAddress(x, s.delivery_address))) user.addresses.push(s.delivery_address);
    finishOrder(ctx, s, grant);
  } else dropPending(ctx, s, 'cancelled', 'denied');
  ctx.audit.append(approve ? 'approval.approved' : 'approval.denied', `human:${userId}`, { approval: a.id, checkout: s.id });
  ctx.save();
  return a;
}

export function cancelCheckout(ctx, grant, s) {
  if (s.status === 'pending_approval') dropPending(ctx, s, 'cancelled', 'cancelled');
  else transition(s, 'cancelled');
  ctx.audit.append('checkout.cancelled', `client:${grant.client_id}`, { checkout: s.id });
  ctx.save();
  return checkoutView(ctx, s);
}

// --- orders -----------------------------------------------------------------------------------
export function placeHumanOrder(ctx, user, items, slotId) {
  const priced = priceItems(ctx, validateItems(items));
  hold(ctx, priced.lines, slotId);
  const order = newOrder(ctx, { user_id: user.id, client_id: null, grant_id: null, s: { ...priced, delivery_slot_id: slotId, delivery_address: user.addresses[0] } });
  ctx.audit.append('order.placed', `human:${user.id}`, { order: order.id, total_pence: order.total_pence });
  ctx.save();
  return order;
}

export function grantOrders(ctx, grant) {
  return Object.values(ctx.state.orders).filter((o) => o.user_id === grant.user_id && o.client_id === grant.client_id);
}
export function grantOrder(ctx, grant, id) {
  const o = ctx.state.orders[id];
  if (!o || o.user_id !== grant.user_id || o.client_id !== grant.client_id) throw new HttpError(404, 'not_found', 'No such order');
  return o;
}

export const orderView = (ctx, o) => ({
  id: o.id, status: o.status, tracking: o.history, lines: o.lines, subtotal_pence: o.subtotal_pence, delivery_fee_pence: o.delivery_fee_pence,
  total_pence: o.total_pence, currency: 'GBP', delivery_slot_id: o.delivery_slot_id, delivery_address: o.delivery_address,
  cancellable: o.status === 'confirmed', delivered_at: o.delivered_at && new Date(o.delivered_at).toISOString(), returns: o.returns,
});

const setStatus = (ctx, o, status) => {
  o.status = status;
  o.history.push({ status, at: new Date(ctx.now()).toISOString() });
};

// Sandbox only: moves an order one step along confirmed -> baking -> out_for_delivery -> delivered.
export function advanceOrder(ctx, o) {
  const i = ORDER_FLOW.indexOf(o.status);
  if (i < 0 || i === ORDER_FLOW.length - 1) throw new HttpError(409, 'invalid_state', `Order is ${o.status}`);
  setStatus(ctx, o, ORDER_FLOW[i + 1]);
  if (o.status === 'delivered') o.delivered_at = ctx.now();
  ctx.save();
  return o;
}

export function cancelOrder(ctx, o, actor) {
  if (o.status !== 'confirmed') throw new HttpError(409, 'not_cancellable', `Orders can be cancelled only before baking starts; this one is ${o.status}`);
  setStatus(ctx, o, 'cancelled');
  release(ctx, o.lines, o.delivery_slot_id);
  if (o.grant_id) setSpend(ctx.state.grants[o.grant_id], o.checkout_id, 'released');
  ctx.audit.append('order.cancelled', actor, { order: o.id, refund_pence: o.total_pence, sandbox: true });
  ctx.save();
  return o;
}

const RETURN_REASONS = ['damaged', 'not_as_described', 'changed_mind'];
export function createReturn(ctx, o, body, actor) {
  if (o.status !== 'delivered' && o.status !== 'returned') throw new HttpError(409, 'not_returnable', 'Only delivered orders can be returned');
  const reason = body?.reason;
  if (!RETURN_REASONS.includes(reason)) throw new HttpError(400, 'invalid_request', `reason must be one of ${RETURN_REASONS.join(', ')}`);
  const items = validateItems(body.items);
  let refund = 0;
  for (const it of items) {
    const line = o.lines.find((l) => l.product_id === it.product_id);
    if (!line) throw new HttpError(400, 'invalid_request', `${it.product_id} is not in this order`);
    const p = getProduct(ctx, it.product_id);
    if (ctx.now() > o.delivered_at + p.return_days * DAY)
      throw new HttpError(409, 'return_window_closed', `${p.name} had to be reported within ${p.return_days} days of delivery`);
    if (p.perishable && reason === 'changed_mind') throw new HttpError(409, 'not_returnable', 'Baked goods are refunded only if damaged or not as described');
    const already = o.returns.flatMap((r) => r.items).filter((r) => r.product_id === it.product_id).reduce((s, r) => s + r.quantity, 0);
    if (already + it.quantity > line.quantity) throw new HttpError(409, 'over_return', `Only ${line.quantity - already} of ${it.product_id} can still be returned`);
    refund += line.unit_price_pence * it.quantity;
  }
  const ret = { id: newId('ret'), items, reason, refund_pence: refund, status: 'refunded', sandbox: true, created_at: new Date(ctx.now()).toISOString() };
  o.returns.push(ret);
  if (o.status !== 'returned') setStatus(ctx, o, 'returned');
  ctx.audit.append('return.refunded', actor, { order: o.id, return: ret.id, refund_pence: refund, sandbox: true });
  ctx.save();
  return ret;
}
