import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { run as runApi } from '../agents/api-agent.mjs';
import { run as runHtml } from '../agents/html-agent.mjs';
import { start } from './helpers.mjs';

let s;
afterEach(() => s?.close());
const shape = (r) => ['outcome', 'steps', 'requests', 'duration_ms', 'failure_reason'].forEach((k) => assert.ok(k in r, k));

test('html-agent orders through the pages after the person signs in', async () => {
  s = await start();
  const r = await runHtml({ baseUrl: s.base, product: 'sourdough', quantity: 2, human: s.human() });
  shape(r);
  assert.equal(r.outcome, 'success', r.failure_reason);
  assert.equal(s.ctx.state.orders[r.order_id].client_id, null, 'placed in the person’s own session');
  assert.ok(r.log.some((x) => x.startsWith('hand off')));
});

test('html-agent without a person stops at sign-in', async () => {
  s = await start();
  const r = await runHtml({ baseUrl: s.base, product: 'rye' });
  assert.equal(r.outcome, 'partial');
  assert.match(r.failure_reason, /human_handoff_required/);
  assert.equal((await runHtml({ baseUrl: s.base, product: 'saffron' , human: s.human() })).failure_reason, 'out_of_stock');
});

test('api-agent: signed, OAuth + PKCE, approval, order', async () => {
  s = await start();
  const r = await runApi({ baseUrl: s.base, product: 'cinnamon', human: s.human(), privateJwk: s.ctx.secrets.demo_agent_private_jwk });
  shape(r);
  assert.equal(r.outcome, 'success', r.failure_reason);
  assert.equal(r.order_status, 'confirmed');
  assert.equal(s.ctx.state.orders[r.order_id].client_id, 'harbour-demo-agent');
});

test('api-agent: person denies the order, or refuses consent', async () => {
  s = await start();
  const denied = await runApi({ baseUrl: s.base, product: 'cinnamon', human: s.human({ approveOrders: false }) });
  assert.equal(denied.outcome, 'failure');
  assert.equal(denied.failure_reason, 'checkout cancelled');
  const refused = await runApi({ baseUrl: s.base, product: 'cinnamon', human: s.human(), consent: { approve: false } });
  assert.equal(refused.outcome, 'not-attempted');
  assert.equal(refused.failure_reason, 'consent_access_denied');
});
