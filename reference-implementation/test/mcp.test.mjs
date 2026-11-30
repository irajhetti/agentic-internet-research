import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { authorise, start } from './helpers.mjs';

let s;
before(async () => (s = await start()));
after(() => s.close());

let n = 0;
async function rpc(method, params, { token, headers = {}, raw } = {}) {
  const r = await fetch(`${s.base}/mcp`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...(token && { authorization: `Bearer ${token}` }), ...headers },
    body: raw ?? JSON.stringify({ jsonrpc: '2.0', id: ++n, method, params }),
  });
  const text = await r.text();
  return { status: r.status, body: text ? JSON.parse(text) : null, headers: r.headers };
}

test('initialize and tools/list', async () => {
  const init = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } });
  assert.equal(init.body.result.protocolVersion, '2025-06-18');
  assert.ok(init.body.result.capabilities.tools);
  assert.match(init.body.result.instructions, /not a full MCP implementation/);
  assert.equal((await rpc(undefined, undefined, { raw: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) })).status, 202);
  const list = await rpc('tools/list', {});
  assert.deepEqual(list.body.result.tools.map((t) => t.name), ['search_products', 'get_product', 'check_delivery_slots', 'create_checkout']);
  for (const t of list.body.result.tools) assert.equal(t.inputSchema.type, 'object');
});

test('public tools work without a token', async () => {
  const r = await rpc('tools/call', { name: 'search_products', arguments: { query: 'sourdough' } });
  assert.equal(r.body.result.isError, false);
  assert.equal(r.body.result.structuredContent.products[0].id, 'harbour-sourdough');
  assert.match(r.body.result.structuredContent.content_notice, /untrusted/);
  const slots = await rpc('tools/call', { name: 'check_delivery_slots', arguments: {} });
  assert.ok(slots.body.result.structuredContent.slots.length > 0);
  const missing = await rpc('tools/call', { name: 'get_product', arguments: { product_id: 'nope' } });
  assert.equal(missing.body.result.isError, true);
  assert.equal((await rpc('tools/call', { name: 'delete_everything', arguments: {} })).body.error.code, -32602);
  assert.equal((await rpc('nope/method', {})).body.error.code, -32601);
});

test('create_checkout needs a bearer token with orders:create', async () => {
  const args = { items: [{ product_id: 'harbour-sourdough', quantity: 1 }], delivery_slot_id: null };
  const slots = (await rpc('tools/call', { name: 'check_delivery_slots', arguments: {} })).body.result.structuredContent.slots;
  args.delivery_slot_id = slots[0].id;
  const anon = await rpc('tools/call', { name: 'create_checkout', arguments: args });
  assert.equal(anon.status, 401);
  assert.match(anon.headers.get('www-authenticate'), /resource_metadata=/);
  const readOnly = await authorise(s, { scope: 'catalog:read' });
  assert.equal((await rpc('tools/call', { name: 'create_checkout', arguments: args }, { token: readOnly.access_token })).status, 403);
  const tok = await authorise(s, { scope: 'catalog:read orders:create' });
  const ok = await rpc('tools/call', { name: 'create_checkout', arguments: args }, { token: tok.access_token });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.result.structuredContent.checkout.status, 'open');
  assert.equal(ok.body.result.structuredContent.checkout.total_pence, 700);
});

test('foreign Origin, batches and bad JSON are refused', async () => {
  assert.equal((await rpc('tools/list', {}, { headers: { origin: 'https://evil.example' } })).status, 403);
  assert.equal((await rpc(null, null, { raw: '[{"jsonrpc":"2.0","id":1,"method":"ping"}]' })).body.error.code, -32600);
  assert.equal((await rpc(null, null, { raw: '{' })).body.error.code, -32700);
  for (const [method, params] of [['initialize', null], ['tools/call', null], ['tools/call', { name: 'get_product', arguments: null }], ['tools/list', []]]) {
    const r = await rpc(method, params);
    assert.equal(r.status, 200, `${method} ${JSON.stringify(params)}`);
    assert.equal(r.body.error.code, -32602);
  }
});
