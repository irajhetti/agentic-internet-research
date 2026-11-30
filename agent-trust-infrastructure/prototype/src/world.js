// A complete synthetic world: DNS stub, local HTTPS stand-in, two competing operator verifiers, a
// distrusted one, an unlisted one, an assessor, an identity wallet issuer, two signed trust lists,
// a platform operator, a self-hosted operator and merchants. Everything is fake and local.
import { Agent } from './agent.js';
import { DnsStub } from './dns.js';
import { Merchant, SHOP_ROUTES } from './merchant.js';
import { LocalNet } from './net.js';
import {
  IDENTITY_VCT, Issuer, Operator, Principal, TrustListOperator,
  issueAssessment, issueDelegation, issueIdentity, onboardOperator,
} from './parties.js';
import { loadExample } from './policy.js';

export const T0 = Date.parse('2026-11-30T12:00:00Z') / 1000;
export const DAY = 86400;
export const SHOP = 'https://shop.example';
export const OTHER_SHOP = 'https://other-shop.example';
const iso = (t) => new Date(t * 1000).toISOString().replace('.000Z', 'Z');

export function createWorld() {
  const clock = { t: T0, now() { return this.t; }, advance(s) { this.t += s; } };
  const dns = new DnsStub();
  const net = new LocalNet(dns);
  let n = 10;
  const env = { dns, net, clock, ip: () => `203.0.113.${n++ % 250}` }; // TEST-NET-3: documentation range, never routed
  const merchants = new Map();
  env.transport = (req, origin) => {
    const m = merchants.get(origin);
    if (!m) throw new Error(`no merchant at ${origin}`);
    return m.handle(req);
  };

  // Credential issuers (all synthetic)
  const idpOne = new Issuer(env, 'https://verify.idp-one.example');
  const idpTwo = new Issuer(env, 'https://verify.idp-two.example');
  const revokedIdp = new Issuer(env, 'https://verify.revoked-idp.example');
  const unlisted = new Issuer(env, 'https://verify.unlisted.example');
  const labOne = new Issuer(env, 'https://assess.lab-one.example');
  const wallet = new Issuer(env, 'https://wallet-one.example');
  // Operators
  const platform = new Operator(env, 'https://agents.platform.example');
  const platformDI = new Issuer(env, 'https://agents.platform.example'); // the platform as a Mode A delegation issuer
  const home = new Operator(env, 'https://home-agent.example');          // a self-hosted open-source agent
  // Synthetic company register used by onboarding (no real company data)
  const register = new Map([['00000001', { name: 'Example Agent Platform Ltd (synthetic)' }]]);
  // Hostile and private addresses for fetch-rule tests
  dns.set('internal.example', 'A', '10.0.0.5');
  dns.set('metadata.example', 'A', '169.254.169.254');

  // Two competing, test-only trust lists
  const tlA = new TrustListOperator(env, 'https://lists.tl-one.example/oatp/current.jws');
  const tlB = new TrustListOperator(env, 'https://registry.tl-two.example/oatp.jws');
  const listA = () => [
    tlA.entry(idpOne, [{ role: 'operator-verifier', max_level: 2 }]),
    tlA.entry(labOne, [{ role: 'assessor', max_level: 3 }]),
    tlA.entry(platformDI, [{ role: 'delegation-issuer', max_level: 2 }]),
    tlA.entry(revokedIdp, [{ role: 'operator-verifier', max_level: 2 }], { status: 'distrusted', reason_uri: 'https://lists.tl-one.example/decisions/1' }),
  ];
  const listB = () => [
    tlB.entry(idpOne, [{ role: 'operator-verifier', max_level: 2 }]),
    tlB.entry(idpTwo, [{ role: 'operator-verifier', max_level: 3 }]),
    tlB.entry(wallet, [{ role: 'identity-issuer', max_level: 2, vct: [IDENTITY_VCT] }]),
    tlB.entry(revokedIdp, [{ role: 'operator-verifier', max_level: 2 }]),
  ];
  tlA.publish(listA());
  tlB.publish(listB());

  const w = {
    env, clock, dns, net, merchants, register,
    idpOne, idpTwo, revokedIdp, unlisted, labOne, wallet, platform, platformDI, home, tlA, tlB, listA, listB,

    /** The spec's small-shop example with test trust-list pins; overrides replace members, `actions` merge. */
    policy({ actions, replaceActions = false, origin = SHOP, ...rest } = {}) {
      const base = loadExample('acceptance-policy.small-shop');
      base.domain = new URL(origin).hostname;
      base.policy_id = `${base.domain}-test`;
      base.issued_at = iso(clock.now() - DAY);
      base.expires_at = iso(clock.now() + 90 * DAY);
      base.trust.trust_lists = [tlA.ref(), tlB.ref()];
      base.routes = SHOP_ROUTES;
      base.reporting.rua = [`${origin}/oatp/reports`];
      base.contact = `mailto:agents@${base.domain}`;
      return { ...base, ...rest, actions: replaceActions ? actions : { ...base.actions, ...(actions ?? {}) } };
    },

    /** A merchant; `policy` is a policy object or overrides for w.policy(). */
    shop(policy = {}, origin = SHOP) {
      const p = policy.oatp ? policy : w.policy({ origin, ...policy });
      const m = new Merchant(env, origin, p);
      merchants.set(origin, m);
      return m;
    },

    platformAoc() { // onboarding with synthetic evidence; cached per world
      return (w._aoc ??= onboardOperator(idpOne, platform, {
        entityType: 'legal-person', legalName: 'Example Agent Platform Ltd (synthetic)',
        registration: { register: 'synthetic-company-register', number: '00000001' }, abuseContact: 'mailto:abuse@agents.platform.example',
      }, register));
    },

    /** A platform agent with AOC (OAL 2), SAA level 2 and a Mode A mandate (ial2, £120 per tx, £200 total). */
    platformAgent({ origins = [SHOP], actions = ['read', 'quote', 'book', 'order', 'pay'], perTx = '120.00', total = '200.00', assurance = 'ial2', adcLifetime = 7 * DAY, saaLevel = 2, software = { name: 'platform-shopper', version: '2.4.1' }, aoc, principalRef = 'P-0001', transport = env.transport } = {}) {
      const agentId = 'https://agents.platform.example/agents/shopper';
      const inst = platform.instance({ agentId, software });
      const saa = issueAssessment(labOne, { sub: platform.origin, agentId, name: 'platform-shopper', versions: '^2.4.0', level: saaLevel });
      const adcs = origins.map((o) => issueDelegation(platformDI, { agentJkt: inst.key.jkt, principalRef, locations: [o], actions, perTx, total, assurance, lifetime: adcLifetime }));
      const a = new Agent({ env, operator: platform, signer: inst, creds: { aoc: aoc ?? w.platformAoc(), saa, adcs }, transport, name: 'platform-shopper' });
      a.agentId = agentId;
      return a;
    },

    /** A self-hosted agent: domain-only operator, self-assessment, Mode B mandate signed by the principal's wallet key. */
    homeAgent({ origins = [SHOP], actions = ['read', 'quote', 'book', 'order', 'pay'], perTx = '150.00', total = '300.00', withAoc = false, principalRef = 'P-0002', transport = env.transport } = {}) {
      const agentId = 'https://home-agent.example/agents/open-agent';
      const inst = home.instance({ agentId, software: { name: 'open-agent', version: '1.3.0' } });
      const saa = home.selfAssess({ agentId, name: 'open-agent', versions: '^1.3.0' });
      const principal = new Principal(env, principalRef);
      const identity = issueIdentity(wallet, principal);
      const adcs = origins.map((o) => principal.delegate({ agentJkt: inst.key.jkt, locations: [o], actions, perTx, total }));
      const aoc = withAoc ? onboardOperator(idpOne, home, {
        entityType: 'natural-person', legalName: 'Test Person 0002 (synthetic)', syntheticIdentityCheck: 'ial2-pass',
        subjectRef: principalRef, abuseContact: 'https://verify.idp-one.example/escrow/abuse',
      }, register) : undefined;
      const a = new Agent({ env, operator: home, signer: inst, creds: { aoc, saa, adcs, identity }, transport, name: 'open-agent' });
      Object.assign(a, { agentId, principal });
      return a;
    },
  };
  return w;
}

/** Convenience: quote a basket at a merchant and return { basket_id, total }. */
export function quote(agent, origin, items) {
  const r = agent.request({ origin, method: 'POST', path: '/basket/quote', body: { items }, action: 'quote' });
  if (r.status !== 200) throw new Error(`quote failed ${r.status} ${JSON.stringify(r.body)}`);
  return r.body;
}

/** Pay (or order) a quoted basket through the agent, with its C2 guard on. */
export function checkout(agent, origin, basket, action = 'pay', { body, ...extra } = {}) {
  return agent.request({ origin, method: 'POST', path: action === 'pay' ? '/checkout/pay' : '/checkout/order', body: { basket_id: basket.basket_id, ...body }, action, amount: basket.total, txid: basket.basket_id, ...extra });
}
