// npm run demo: a narrated walk through OATP 0.1 with synthetic parties. Nothing leaves this process
// except loopback HTTP on 127.0.0.1; all money is fake.
import { MandateViolation } from './src/agent.js';
import { httpTransport } from './src/merchant.js';
import { createWorld, quote, checkout, SHOP } from './src/world.js';

const say = (s = '') => console.log(s);
const step = (n, s) => say(`\n${n}. ${s}`);
const show = (r) => (r.status === 200 ? `200 ${r.result?.decision ?? ''}`.trim() : `${r.status} ${r.body.errors.join(', ')}`);

say('OATP 0.1 prototype demo (Draft 0.1, for discussion). Synthetic issuers, operators and shop; fake money only.');
const w = createWorld();

step(1, 'A shop publishes its Agent Acceptance Policy (spec small-shop example), in enforce mode.');
const shop = w.shop({ mode: 'enforce' });
say(`   DNS  _agent-policy.shop.example TXT "${w.dns.resolveTxt('_agent-policy.shop.example')[0].slice(0, 70)}..."`);
const R = shop.verifier.policy.actions.pay.requirements;
say(`   pay needs: signature ${R.signature}, operator assurance ${R.operator_assurance}, owner ${R.owner_assurance}, assessment ${R.assessment_level}, accountable party ${R.accountability}, max GBP ${R.max_amount.value}`);
say(`   The shop pins two test trust lists by key and holds no configuration about any agent.`);

step(2, 'A platform operator is onboarded by an operator verifier (synthetic register, domain-control challenge).');
const aoc = w.platformAoc();
say(`   Operator Credential issued by ${aoc.payload.iss}: assurance ${aoc.payload.operator.assurance}, accountable role "${aoc.payload.accountable_party.role}".`);
say(`   Issuance log entry: ${JSON.stringify(w.idpOne.log.at(-1)).slice(0, 110)}...`);

step(3, 'A principal gives the platform agent a mandate: pay at shop.example only, GBP 120 per transaction, GBP 200 in total.');
const srv = await shop.listen();
const agent = w.platformAgent({ transport: httpTransport(srv.address().port) });
say(`   Agent ${agent.agentId}; instance key ${agent.signer.key.jkt.slice(0, 12)}... (not in the public directory, bound by an Instance Credential).`);

step(4, 'The agent buys a GBP 95 blender over HTTP (127.0.0.1, Host: shop.example).');
const q = await agent.request({ origin: SHOP, method: 'POST', path: '/basket/quote', body: { items: [{ sku: 'blender', qty: 1 }] }, action: 'quote' });
const p = await agent.request({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: q.body.basket_id }, action: 'pay', amount: q.body.total, txid: q.body.basket_id });
say(`   -> ${p.status} ${JSON.stringify(p.body)}`);
say('   What the shop now knows about an agent it had never seen:');
for (const [k, v] of Object.entries(shop.audit.at(-1).answers)) say(`     ${k.padEnd(15)} ${JSON.stringify(v)}`);
srv.close();
agent.transport = w.env.transport;

step(5, 'Untrusted page content tells the agent to buy two televisions (GBP 600).');
const tv = quote(agent, SHOP, [{ sku: 'television', qty: 2 }]);
try { checkout(agent, SHOP, tv); } catch (e) { if (e instanceof MandateViolation) say(`   The agent's mandate check (C2) refuses before signing: ${e.code} (${e.message}).`); }
say(`   If the runtime were compromised and signed anyway: ${show(checkout(agent, SHOP, tv, 'pay', { force: true }))}`);

step(6, 'A self-hosted open-source agent on the free path: own domain, self-assessment, mandate signed by the principal\'s wallet key.');
const home = w.homeAgent();
say(`   read:  ${show(home.request({ origin: SHOP, path: '/products' }))}`);
const hb = quote(home, SHOP, [{ sku: 'kettle', qty: 1 }]);
say(`   quote: 200 (basket GBP ${hb.total.value})`);
say(`   book:  ${show(home.request({ origin: SHOP, method: 'POST', path: '/bookings', body: { slot: 'tue-10' }, action: 'book' }))}`);
say(`   order: ${show(checkout(home, SHOP, hb, 'order'))}   <- open issue OI-3: no accountable party without an Operator Credential`);
const home2 = w.homeAgent({ withAoc: true, principalRef: 'P-0003' });
say(`   With an issuer-escrow Operator Credential (natural person, name withheld): pay ${show(checkout(home2, SHOP, quote(home2, SHOP, [{ sku: 'kettle', qty: 1 }])))}`);

step(7, 'The principal revokes the platform mandate.');
w.platformDI.revoke(agent.creds.adcs[0].idx);
w.clock.advance(60);
say(`   60 s later, inside the status cache:  ${show(checkout(agent, SHOP, quote(agent, SHOP, [{ sku: 'mug', qty: 1 }]), 'pay', { force: true }))}  (residual risk: revocation lag)`);
w.clock.advance(250);
say(`   After the cache expires (310 s):     ${show(checkout(agent, SHOP, quote(agent, SHOP, [{ sku: 'mug', qty: 1 }]), 'pay', { force: true }))}`);

step(8, 'The shop\'s daily aggregate report (counts only, rows under 5 folded into "other"):');
for (const r of shop.verifier.report().records) say(`   ${r.operator_id.padEnd(32)} ${r.action.padEnd(6)} ${r.result.padEnd(12)} x${r.count} ${r.errors ? JSON.stringify(r.errors) : ''}`);

step(9, `Sandbox payments captured: ${shop.payments.length} (fake money). Audit log entries: ${shop.audit.length}.`);
say('\nSee README.md for what this does and does not demonstrate.');
