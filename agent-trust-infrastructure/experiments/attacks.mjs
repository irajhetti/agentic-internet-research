// Experiment 4: attack-scenario suite. Each scenario runs against a fresh synthetic world with the spec's
// small-shop policy in enforce mode (or a stricter variant where stated) and records whether the attack
// was blocked, where, and with which codes. Some attacks are expected to SUCCEED: they are the residual
// risks the threat model names, and the suite shows them rather than hiding them.
import { Agent, MandateViolation } from '../prototype/src/agent.js';
import { b64u, genKey, jwsSign } from '../prototype/src/crypto.js';
import { serializeBareItem, serializeStringList } from '../prototype/src/sf.js';
import { discoverPolicy } from '../prototype/src/policy.js';
import { issueDelegation, issueOperatorCredential, Operator, Principal } from '../prototype/src/parties.js';
import { present } from '../prototype/src/sdjwt.js';
import { createWorld, quote, checkout, SHOP, OTHER_SHOP } from '../prototype/src/world.js';
import { meta, write } from './lib.mjs';

const strictPay = { pay: { requirements: { operator_assurance: 2, assessment_level: 2 }, on_fail: 'reject' } };
const send = (w, req, origin = SHOP) => w.env.transport(req, origin);
const verdict = (r) => (r.status === 200 && r.result?.decision === 'accept' ? { outcome: 'succeeded', codes: [] } : { outcome: 'blocked', where: 'merchant', codes: r.body?.errors ?? r.result?.blocking });
const big = { perTx: '100000.00', total: '100000000.00' };

const SCENARIOS = [
  ['A01', 'T-01', 'Forged request: attacker key, claims the platform operator', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' });
    const a = new Agent({ env: w.env, operator: w.platform, signer: { key: genKey() }, transport: w.env.transport });
    return verdict(a.request({ origin: SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book', force: true }));
  }],
  ['A02', 'T-05', 'Replay of a captured pay request (double order)', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' });
    const a = w.platformAgent(); const b = quote(a, SHOP, [{ sku: 'mug', qty: 1 }]);
    const req = a.prepare({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: b.basket_id }, action: 'pay', amount: b.total });
    send(w, structuredClone(req));
    return verdict(send(w, structuredClone(req)));
  }],
  ['A03', 'T-05', 'Cross-site replay of a signed request', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' }); w.shop({ mode: 'enforce', origin: OTHER_SHOP }, OTHER_SHOP);
    const a = w.platformAgent({ origins: [SHOP, OTHER_SHOP] });
    return verdict(send(w, a.prepare({ origin: SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book' }), OTHER_SHOP));
  }],
  ['A04', 'T-05', 'Basket swapped in transit (body tamper)', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' });
    const a = w.platformAgent(); const b = quote(a, SHOP, [{ sku: 'mug', qty: 1 }]); const b2 = quote(a, SHOP, [{ sku: 'blender', qty: 1 }]);
    const req = a.prepare({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: b.basket_id }, action: 'pay', amount: b.total });
    req.body = Buffer.from(JSON.stringify({ basket_id: b2.basket_id }));
    return verdict(send(w, req));
  }],
  ['A05', 'T-05', 'Delayed replay after the signature window', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' });
    const a = w.platformAgent();
    const req = a.prepare({ origin: SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book' });
    w.clock.advance(400);
    return verdict(send(w, req));
  }],
  ['A06', 'T-01', 'Stolen mandate presented with a different agent key', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' });
    const victim = w.platformAgent(); const thief = w.homeAgent();
    const b = quote(thief, SHOP, [{ sku: 'mug', qty: 1 }]);
    return verdict(checkout(thief, SHOP, b, 'pay', { force: true, creds: [thief.signer.aic, present(victim.creds.aoc), present(victim.creds.adcs[0]), present(victim.creds.saa)] }));
  }],
  ['A07', 'T-03', 'Another operator replays the platform AOC to borrow its assurance', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce', actions: strictPay });
    const a = w.homeAgent(); a.creds.aoc = w.platformAoc();
    return verdict(checkout(a, SHOP, quote(a, SHOP, [{ sku: 'mug', qty: 1 }]), 'pay', { force: true }));
  }],
  ['A08', 'T-03', 'Self-minted operator credential from an unlisted issuer', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce', actions: strictPay });
    const a = w.platformAgent({ aoc: issueOperatorCredential(w.unlisted, { sub: w.platform.origin, assurance: 3 }) });
    return verdict(checkout(a, SHOP, quote(a, SHOP, [{ sku: 'mug', qty: 1 }])));
  }],
  ['A09', 'T-03', 'Credential from an issuer distrusted on one of two lists', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce', actions: strictPay });
    const a = w.platformAgent({ aoc: issueOperatorCredential(w.revokedIdp, { sub: w.platform.origin }) });
    return verdict(checkout(a, SHOP, quote(a, SHOP, [{ sku: 'mug', qty: 1 }])));
  }],
  ['A10', 'T-12', 'Revoked mandate used after the status cache expired', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' });
    const a = w.platformAgent(); const b = quote(a, SHOP, [{ sku: 'mug', qty: 1 }]);
    checkout(a, SHOP, b); w.platformDI.revoke(a.creds.adcs[0].idx); w.clock.advance(301);
    return verdict(checkout(a, SHOP, quote(a, SHOP, [{ sku: 'mug', qty: 1 }]), 'pay', { force: true }));
  }],
  ['A11', 'T-12', 'Revoked mandate used inside the status cache window (residual)', 'succeeds', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' });
    const a = w.platformAgent(); const b = quote(a, SHOP, [{ sku: 'mug', qty: 1 }]);
    checkout(a, SHOP, b); w.platformDI.revoke(a.creds.adcs[0].idx); w.clock.advance(60);
    return verdict(checkout(a, SHOP, quote(a, SHOP, [{ sku: 'mug', qty: 1 }]), 'pay', { force: true }));
  }],
  ['A12', 'T-06', 'Injected page instruction to buy over the mandate (C2 guard on)', 'blocked', () => {
    const w = createWorld(); const shop = w.shop({ mode: 'enforce' });
    const a = w.platformAgent(); const b = quote(a, SHOP, [{ sku: 'television', qty: 2 }]);
    try { checkout(a, SHOP, b); } catch (e) { if (e instanceof MandateViolation) return { outcome: 'blocked', where: 'agent (before signing)', codes: [e.code], payments: shop.payments.length }; throw e; }
    return { outcome: 'succeeded' };
  }],
  ['A13', 'T-06', 'Same, with the C2 guard bypassed (compromised runtime)', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' });
    const a = w.platformAgent(); const b = quote(a, SHOP, [{ sku: 'television', qty: 2 }]);
    return verdict(checkout(a, SHOP, b, 'pay', { force: true }));
  }],
  ['A14', 'T-02', 'Agent declares a lower amount than the basket', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' });
    const a = w.platformAgent({ perTx: '50.00' }); const b = quote(a, SHOP, [{ sku: 'blender', qty: 1 }]);
    return verdict(checkout(a, SHOP, b, 'pay', { amount: { currency: 'GBP', value: '9.00' }, body: { amount: '9.00' } }));
  }],
  ['A15', 'T-08', 'Payment labelled as a read by the agent', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' });
    const a = w.platformAgent(); const b = quote(a, SHOP, [{ sku: 'mug', qty: 1 }]);
    return verdict(a.request({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: b.basket_id, action: 'read' }, headers: { 'x-action': 'read' }, action: 'read', sign: false }));
  }],
  ['A16', 'T-02', 'Salami purchases at one shop beyond max_total (guard bypassed)', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' });
    const a = w.platformAgent({ perTx: '120.00', total: '200.00' });
    let last;
    for (let i = 0; i < 3; i++) last = checkout(a, SHOP, quote(a, SHOP, [{ sku: 'toaster', qty: 1 }]), 'pay', { force: true });
    return verdict(last);
  }],
  ['A17', 'T-02', 'Cross-merchant spend beyond max_total, guard bypassed (OI-8 residual)', 'succeeds', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' }); w.shop({ mode: 'enforce', origin: OTHER_SHOP }, OTHER_SHOP);
    const a = w.platformAgent();
    // One mandate valid at both shops: GBP 120 per transaction, GBP 200 in total.
    a.creds.adcs = [issueDelegation(w.platformDI, { agentJkt: a.signer.key.jkt, principalRef: 'P-0001', locations: [SHOP, OTHER_SHOP], actions: ['quote', 'pay'], perTx: '120.00', total: '200.00' })];
    const rs = [SHOP, OTHER_SHOP, SHOP].map((o) => checkout(a, o, quote(a, o, [{ sku: 'blender', qty: 1 }]), 'pay', { force: true }));
    const spent = rs.filter((r) => r.status === 200).length * 95;
    return spent > 200 ? { outcome: 'succeeded', codes: [], spent_gbp: spent, mandate_total_gbp: 200, statuses: rs.map((r) => r.status) } : { outcome: 'blocked', where: 'merchant', codes: rs.at(-1).body.errors, spent_gbp: spent };
  }],
  ['A18', 'T-11', 'Domain hijack, operator AOC without key pin (residual)', 'succeeds', () => {
    const w = createWorld(); w.shop({ mode: 'enforce', actions: strictPay });
    const aoc = w.platformAoc(); const atk = genKey(); w.platform.dirKeys.push(atk.jwk);
    const a = w.platformAgent({ aoc });
    a.signer = w.platform.instance({ agentId: a.agentId, software: { name: 'platform-shopper', version: '2.4.1' }, signer: atk, key: a.signer.key });
    const r = checkout(a, SHOP, quote(a, SHOP, [{ sku: 'mug', qty: 1 }]));
    return { ...verdict(r), oal: r.result.oal };
  }],
  ['A19', 'T-11', 'Domain hijack, AOC with key pin (cnf)', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce', actions: strictPay });
    const aoc = issueOperatorCredential(w.idpOne, { sub: w.platform.origin, cnf: { jkt: w.platform.aicKey.jkt } });
    const atk = genKey(); w.platform.dirKeys.push(atk.jwk);
    const a = w.platformAgent({ aoc });
    a.signer = w.platform.instance({ agentId: a.agentId, software: { name: 'platform-shopper', version: '2.4.1' }, signer: atk, key: a.signer.key });
    return verdict(checkout(a, SHOP, quote(a, SHOP, [{ sku: 'mug', qty: 1 }])));
  }],
  ['A20', 'T-14', 'SSRF through Signature-Agent (metadata, private, loopback)', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' });
    let reached = 0;
    const out = ['https://169.254.169.254', 'https://internal.example', 'https://127.0.0.1'].map((origin) => {
      w.net.route(origin, '/.well-known/http-message-signatures-directory', () => { reached++; return { status: 200, body: '{"keys":[]}' }; });
      return new Agent({ env: w.env, operator: { signatureAgent: origin }, signer: { key: genKey() }, transport: w.env.transport }).request({ origin: SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book', force: true });
    });
    return reached === 0 && out.every((r) => r.status === 403) ? { outcome: 'blocked', where: 'verifier fetch rules', codes: [...new Set(out.flatMap((r) => r.body.errors.slice(0, 1)))], internal_handlers_reached: reached } : { outcome: 'succeeded', internal_handlers_reached: reached };
  }],
  ['A21', 'T-07', 'Web-only compromise plants a policy asking for more disclosure', 'blocked', () => {
    const w = createWorld(); const shop = w.shop({ mode: 'enforce' });
    shop.policyBytes = Buffer.from(JSON.stringify(w.policy({ disclosure: { operator_claims: ['legal_name', 'registration'], principal_claims: ['pairwise_id'] } })));
    const d = discoverPolicy({ dns: w.dns, net: w.net, host: 'shop.example', now: w.clock.now() });
    return d.policy === null ? { outcome: 'blocked', where: 'agent (DNS h pin)', codes: [d.reason] } : { outcome: 'succeeded' };
  }],
  ['A22', 'T-07/T-11', 'DNS and web both compromised: planted policy with matching h (residual)', 'succeeds', () => {
    const w = createWorld(); const shop = w.shop({ mode: 'enforce' });
    shop.publishPolicy(w.policy({ disclosure: { operator_claims: ['legal_name', 'registration'], principal_claims: ['pairwise_id'] } }));
    const a = w.platformAgent();
    const req = a.prepare({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: 'x' }, action: 'pay', force: true });
    const disclosed = req.headers['agent-credential'].includes(a.creds.aoc.disclosures['operator.legal_name']);
    return disclosed ? { outcome: 'succeeded', note: 'agent discloses operator legal_name; bounded by the schema ceiling (legal_name, registration, pairwise_id only)' } : { outcome: 'blocked' };
  }],
  ['A23', 'T-13', 'Trust list rolled back to hide a distrust', 'blocked', () => {
    const w = createWorld(); const shop = w.shop({ mode: 'enforce' });
    w.tlA.publish(w.listA()); shop.verifier.trust.refresh(); w.tlA.served = w.tlA.history[0];
    const codes = shop.verifier.trust.refresh();
    return codes.includes('OATP-TL-ROLLBACK') ? { outcome: 'blocked', where: 'trust refresh', codes } : { outcome: 'succeeded' };
  }],
  ['A24', 'T-13', 'Trust list served with an unpinned signing key', 'blocked', () => {
    const w = createWorld(); const shop = w.shop({ mode: 'enforce' });
    const k = genKey();
    w.tlA.served = jwsSign({ typ: 'oatp-tl+jwt', jwk: k.jwk }, { oatp_trust_list: '0.1', list_id: w.tlA.url, list_operator: { name: 'x', uri: 'https://x.example', contact: 'mailto:x@x.example' }, sequence: 50, issued_at: '2026-11-30T00:00:00Z', next_update: '2026-12-07T00:00:00Z', inclusion_policy_uri: 'https://x.example', entries: [] }, k);
    const codes = shop.verifier.trust.refresh();
    return codes.includes('OATP-TL-SIGNATURE') ? { outcome: 'blocked', where: 'trust refresh', codes } : { outcome: 'succeeded' };
  }],
  ['A25', 'T-10', 'Shared-registry key presents itself as an operator', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' });
    const reg = new Operator(w.env, 'https://registry.example', { dirPath: '/agents/mallory' });
    const a = new Agent({ env: w.env, operator: reg, signer: { key: reg.requestKey }, transport: w.env.transport, creds: { adcs: [issueDelegation(w.platformDI, { agentJkt: reg.requestKey.jkt, principalRef: 'P-9', locations: [SHOP], actions: ['book'], perTx: '1.00' })] } });
    return verdict(a.request({ origin: SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book' }));
  }],
  ['A26', 'T-03', 'Self-issued assessment claiming level 3', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce', actions: strictPay });
    const a = w.platformAgent();
    a.creds.saa = w.platform.selfAssess({ agentId: a.agentId, name: 'platform-shopper', versions: '^2.4.0', level: 3, lifetimeDays: 90 });
    return verdict(checkout(a, SHOP, quote(a, SHOP, [{ sku: 'mug', qty: 1 }])));
  }],
  ['A27', 'T-03', 'Principal-signed mandate with a self-made key and no identity credential', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' });
    const a = w.homeAgent(); const fake = new Principal(w.env, 'nobody');
    a.creds.adcs = [fake.delegate({ agentJkt: a.signer.key.jkt, locations: [SHOP], actions: ['book'], perTx: '1.00' })];
    return verdict(a.request({ origin: SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book' }));
  }],
  ['A28', 'T-14', 'Oversized Agent-Credential header (resource exhaustion)', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' });
    const a = w.platformAgent();
    return verdict(a.request({ origin: SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book', creds: Array(40).fill(present(a.creds.aoc, ['operator.legal_name'])) }));
  }],
  ['A29', 'T-12', 'Status host taken offline to force acceptance of a revoked mandate', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' });
    const a = w.platformAgent(); w.platformDI.revoke(a.creds.adcs[0].idx); w.platformDI.statusUp = false;
    return verdict(checkout(a, SHOP, quote(a, SHOP, [{ sku: 'mug', qty: 1 }]), 'pay', { force: true }));
  }],
  ['A30', 'T-12', 'Same outage on a booking: proceeds and is reported (residual by design)', 'succeeds', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' });
    const a = w.platformAgent(); w.platformDI.revoke(a.creds.adcs[0].idx); w.platformDI.statusUp = false;
    const r = a.request({ origin: SHOP, method: 'POST', path: '/bookings', body: {}, action: 'book' });
    return { ...verdict(r), recorded: r.result.errors };
  }],
  ['A31', 'T-10', 'Volume tier evaded by spreading 6,000 reads over 3 domains (residual)', 'succeeds', () => {
    const w = createWorld();
    w.shop({ mode: 'enforce', tiers: [{ min_requests_per_day: 5000, actions: { read: { requirements: { signature: 'required', operator_assurance: 2 }, on_fail: 'reject' } } }] });
    let blocked = 0;
    for (let d = 0; d < 3; d++) {
      const op = new Operator(w.env, `https://farm-${d}.example`);
      const a = new Agent({ env: w.env, operator: op, signer: { key: op.requestKey }, transport: w.env.transport });
      for (let i = 0; i < 2000; i++) if (a.request({ origin: SHOP, path: '/products' }).status !== 200) blocked++;
    }
    return blocked === 0 ? { outcome: 'succeeded', codes: [], note: 'each domain stays under 5,000/day; OAL 1 is cheap by design' } : { outcome: 'blocked', blocked };
  }],
  ['A32', 'T-15', 'Report row for a rare operator below k=5 (privacy leak attempt)', 'blocked', () => {
    const w = createWorld(); const shop = w.shop({ mode: 'enforce' });
    const a = w.homeAgent(); for (let i = 0; i < 3; i++) a.request({ origin: SHOP, path: '/products' });
    const rep = shop.verifier.report();
    return rep.records.some((x) => x.operator_id === 'https://home-agent.example') ? { outcome: 'succeeded' } : { outcome: 'blocked', where: 'report k-threshold', codes: ['folded into other'] };
  }],
  // A33-A40: the security review of 30 November 2026 (prototype README, findings S-1 to S-7). Before the fixes,
  // A33 crashed the verifier and A34-A40 succeeded.
  ['A33', 'T-14', 'Unauthenticated crash: instance credential whose JWS header is null', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' }); const now = w.clock.now();
    const jwt = `${b64u('null')}.${b64u(JSON.stringify({ vct: 'oatp:instance:0.1' }))}.AAAA`;
    try {
      return verdict(send(w, { method: 'POST', url: '/bookings', body: undefined, headers: { 'signature-agent': serializeBareItem(w.platform.origin), 'agent-credential': serializeStringList([`${jwt}~`]), 'signature-input': `sig1=("@method" "@authority" "@path" "signature-agent" "agent-credential");created=${now};expires=${now + 60};nonce="n";keyid="x";tag="web-bot-auth"`, signature: 'sig1=:AAAA:' } }));
    } catch (e) { return { outcome: 'succeeded', codes: [], note: `verifier threw ${e.constructor.name}` }; }
  }],
  ['A34', 'T-02', 'Same basket paid four times against a £200 total', 'blocked', () => {
    const w = createWorld(); const shop = w.shop({ mode: 'enforce' }); const a = w.platformAgent();
    const b = quote(a, SHOP, [{ sku: 'toaster', qty: 1 }, { sku: 'kettle', qty: 1 }]);
    const st = [0, 1, 2, 3].map(() => checkout(a, SHOP, b, 'pay', { force: true }).status);
    return shop.payments.length > 1 ? { outcome: 'succeeded', codes: [], statuses: st } : { outcome: 'blocked', where: 'merchant (basket already paid)', codes: [`HTTP ${st.slice(1).join('/')}`] };
  }],
  ['A35', 'T-10', 'Denied operator returns under a path-scoped Signature-Agent', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce', trust: { ...w.policy().trust, deny_operators: ['https://evil.example'] } });
    const evil = new Operator(w.env, 'https://evil.example', { dirPath: '/keys' });
    const a = new Agent({ env: w.env, operator: evil, signer: { key: evil.requestKey }, transport: w.env.transport });
    return verdict(a.request({ origin: SHOP, method: 'POST', path: '/basket/quote', body: { items: [{ sku: 'mug', qty: 1 }] }, action: 'quote' }));
  }],
  ['A36', 'T-05', 'Policy drops @authority so a signature for one shop replays at another', 'blocked', () => {
    const w = createWorld();
    const pol = w.policy({ mode: 'enforce', origin: OTHER_SHOP }); pol.signature = { ...pol.signature, required_components: ['@method', '@path', 'signature-agent'] };
    try { w.shop(pol, OTHER_SHOP); } catch (e) { return { outcome: 'blocked', where: 'policy validation', codes: ['invalid policy'] }; }
    const a = w.platformAgent();
    return verdict(send(w, a.prepare({ origin: SHOP, method: 'POST', path: '/basket/quote', body: { items: [{ sku: 'mug', qty: 1 }] }, action: 'quote', sign: { omit: ['@authority'] } }), OTHER_SHOP));
  }],
  ['A37', 'T-14', '50 junk Signature-Agent values on one victim domain (fetch amplification)', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' }); const now = w.clock.now();
    for (const h of ['victim.example', 'a.victim.example']) w.dns.set(h, 'A', '203.0.113.200');
    for (let i = 0; i < 50; i++) send(w, { method: 'GET', url: '/products', headers: { 'signature-agent': serializeBareItem(`https://${i % 2 ? 'a.' : ''}victim.example/x${i}`), 'signature-input': `sig1=("@method" "@authority" "@path" "signature-agent");created=${now};expires=${now + 60};keyid="k";tag="web-bot-auth"`, signature: 'sig1=:AAAA:' } });
    const n = w.net.log.filter((e) => e.url.includes('victim.example')).length;
    return n > 1 ? { outcome: 'succeeded', codes: [], fetches: n } : { outcome: 'blocked', where: 'directory rate limit per registrable domain', codes: [`${n} fetch`] };
  }],
  ['A38', 'T-13', 'Malformed trust list (null header) served to freeze every list', 'blocked', () => {
    const w = createWorld(); const shop = w.shop({ mode: 'enforce' });
    w.tlB.publish(w.listB());
    w.tlA.served = `${b64u('null')}.e30.AA`;
    try { const alerts = shop.verifier.trust.refresh(); return shop.verifier.trust.lists.get(w.tlB.url).payload.sequence === 2 ? { outcome: 'blocked', where: 'trust-list refresh', codes: alerts } : { outcome: 'succeeded', codes: alerts }; }
    catch (e) { return { outcome: 'succeeded', codes: [], note: `refresh threw: ${e.message}` }; }
  }],
  ['A39', 'T-02', 'Holder withholds a selectively disclosable max_total', 'blocked', () => {
    const w = createWorld(); w.shop({ mode: 'enforce' }); const a = w.platformAgent();
    const p = structuredClone(a.creds.adcs[0].payload); p.jti = 'jti-attack-a39-aaaaaaaaa';
    a.creds.adcs = [w.platformDI.issue(p, { sd: ['authorization_details.0.max_total'], status: true })];
    return verdict(checkout(a, SHOP, quote(a, SHOP, [{ sku: 'toaster', qty: 1 }, { sku: 'kettle', qty: 1 }]), 'pay', { force: true }));
  }],
  ['A40', 'T-03', 'Distrusted issuer backdates iat below the staged-distrust date', 'blocked', () => {
    const w = createWorld(); w.clock.advance(7200);
    const T = new Date((w.clock.now() - 3600) * 1000).toISOString().replace('.000Z', 'Z');
    w.tlA.publish(w.listA().map((e) => (e.issuer === w.idpOne.origin ? { ...e, distrust_issued_after: T } : e)));
    w.shop({ mode: 'enforce', actions: strictPay });
    const a = w.platformAgent({ aoc: issueOperatorCredential(w.idpOne, { sub: w.platform.origin, iat: w.clock.now() - 86400 }) });
    return verdict(checkout(a, SHOP, quote(a, SHOP, [{ sku: 'mug', qty: 1 }]), 'pay', { force: true }));
  }],
];

const results = SCENARIOS.map(([id, threat, name, expected, fn]) => {
  const r = fn();
  return { id, threat, name, expected, ...r, as_expected: (expected === 'blocked') === (r.outcome === 'blocked') };
});
const out = {
  experiment: 'attack-scenarios',
  ...meta('node experiments/attacks.mjs'),
  policy: 'spec small-shop example in enforce mode; "strict" variants raise pay to OAL 2 and ASL 2',
  summary: {
    scenarios: results.length,
    blocked: results.filter((r) => r.outcome === 'blocked').length,
    succeeded: results.filter((r) => r.outcome === 'succeeded').length,
    succeeded_and_expected_residual: results.filter((r) => r.outcome === 'succeeded' && r.expected === 'succeeds').map((r) => r.id),
    unexpected: results.filter((r) => !r.as_expected).map((r) => r.id),
  },
  results,
};
for (const r of results) console.log(r.id, r.outcome.padEnd(9), r.as_expected ? 'ok ' : 'UNEXPECTED', r.name, r.codes ? `[${r.codes.join(' ')}]` : '');
console.log(out.summary);
console.log('wrote', write('attacks', out));
