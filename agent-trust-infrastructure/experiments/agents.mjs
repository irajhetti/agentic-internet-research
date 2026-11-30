// Builds synthetic agents from a small attribute spec, for the experiments.
import { Agent } from '../prototype/src/agent.js';
import { Operator, Principal, issueAssessment, issueDelegation, issueIdentity, issueOperatorCredential } from '../prototype/src/parties.js';
import { SHOP } from '../prototype/src/world.js';

export const ACTIONS = ['read', 'quote', 'book', 'order', 'pay'];

/**
 * spec: { op: 'platform'|'home'|'registry', signed, aoc: null|'trusted'|'unlisted'|'distrusted'|'escrow',
 *         saa: 0|'self'|2|3, saaExpired, mandate: null|'A-ial1'|'A-ial2'|'A-ial3'|'B', perTx, revoked, tamper }
 */
export function buildAgent(w, s, ref = 'P-x') {
  const now = w.clock.now();
  const op = s.op === 'platform' ? w.platform : s.op === 'home' ? w.home : (w._reg ??= new Operator(w.env, 'https://registry.example', { dirPath: '/agents/bob' }));
  const sw = s.op === 'platform' ? { name: 'platform-shopper', version: '2.4.1' } : { name: 'open-agent', version: '1.3.0' };
  const versions = s.op === 'platform' ? '^2.4.0' : '^1.3.0';
  const agentId = `${op.origin}/agents/${sw.name}`;
  const signer = s.op === 'registry' ? { key: op.requestKey } : op.instance({ agentId, software: sw });
  const creds = { adcs: [] };
  const aocIssuer = { trusted: w.idpOne, escrow: w.idpOne, unlisted: w.unlisted, distrusted: w.revokedIdp }[s.aoc];
  if (aocIssuer) creds.aoc = issueOperatorCredential(aocIssuer, { sub: op.origin, ...(s.aoc === 'escrow' ? { entityType: 'natural-person', role: 'issuer-escrow', legalName: 'Synthetic Person' } : {}) });
  if (s.saa === 'self' && op.selfAssess) creds.saa = op.selfAssess({ agentId, name: sw.name, versions });
  if (s.saa === 2 || s.saa === 3) creds.saa = issueAssessment(w.labOne, { sub: op.origin, agentId, name: sw.name, versions, level: s.saa, iat: s.saaExpired ? now - 181 * 86400 : undefined });
  const caps = { locations: [SHOP], actions: ACTIONS, perTx: s.perTx ?? '120.00', total: '100000.00' };
  if (s.mandate?.startsWith('A-')) {
    const adc = issueDelegation(w.platformDI, { agentJkt: signer.key.jkt, principalRef: ref, assurance: s.mandate.slice(2), ...caps });
    if (s.revoked) w.platformDI.revoke(adc.idx);
    creds.adcs.push(adc);
  }
  if (s.mandate === 'B') {
    const principal = new Principal(w.env, ref);
    creds.identity = issueIdentity(w.wallet, principal);
    creds.adcs.push(principal.delegate({ agentJkt: signer.key.jkt, ...caps }));
  }
  return new Agent({ env: w.env, operator: op, signer, creds, transport: w.env.transport });
}

/** Send one request for `action` (C2 guard bypassed, so the merchant's decision is what is measured). */
export function runAction(w, shop, agent, s, action) {
  const basket = ['order', 'pay'].includes(action) ? shop.execute('quote', null, { items: [{ sku: 'toaster', qty: 1 }] }).body : null; // GBP 80
  const opts = {
    read: { method: 'GET', path: '/products' },
    quote: { method: 'POST', path: '/basket/quote', body: { items: [{ sku: 'mug', qty: 1 }] } },
    book: { method: 'POST', path: '/bookings', body: { slot: 'x' } },
    order: { method: 'POST', path: '/checkout/order', body: { basket_id: basket?.basket_id } },
    pay: { method: 'POST', path: '/checkout/pay', body: { basket_id: basket?.basket_id } },
  }[action];
  const req = agent.prepare({ origin: SHOP, action, force: true, sign: s.signed === false ? false : {}, ...opts });
  if (s.tamper) req.headers.signature = req.headers.signature.replace(/:(.)/, (m, c) => `:${c === 'A' ? 'B' : 'A'}`);
  const r = w.env.transport(req, SHOP);
  return { decision: r.result.decision, blocking: r.result.blocking, oal: r.result.oal, asl: r.result.asl, ial: r.result.ial };
}
