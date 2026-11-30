// Agent client: discovers the site's policy, enforces its own mandate before signing (control C2),
// discloses no more than the site's ceiling (C9), signs with RFC 9421 / Web Bot Auth and sends.
import { minor, randomId } from './crypto.js';
import { contentDigest, signRequest } from './httpsig.js';
import { discoverPolicy, effectiveRequirements, classify } from './policy.js';
import { present } from './sdjwt.js';
import { serializeBareItem, serializeStringList } from './sf.js';

export class MandateViolation extends Error {
  constructor(code, message) { super(message ?? code); this.code = code; }
}

export class Agent {
  /**
   * signer: { key, aic? } (instance key + AIC, or a directory key without AIC)
   * creds: { aoc?, saa?, adcs?: [], identity? } issued credentials (full, with all disclosures)
   */
  constructor({ env, operator, signer, creds = {}, transport, name = 'agent' }) {
    Object.assign(this, { env, operator, signer, creds, transport, name });
    this.policies = new Map();
    this.spent = new Map(); // jti -> Map(txid -> minor units): the agent's own cross-merchant ledger
    this.log = [];          // C4-style audit trail of signed requests (kept by the operator, never sent)
  }

  policyFor(origin) {
    if (!this.policies.has(origin)) this.policies.set(origin, discoverPolicy({ dns: this.env.dns, net: this.env.net, host: new URL(origin).hostname, now: this.env.clock.now() }));
    return this.policies.get(origin);
  }
  requirements(origin, action) { return effectiveRequirements(this.policyFor(origin).policy, action); }
  /** Disclosure ceiling for this origin only; an absent policy means nothing optional (section 7). */
  ceiling(origin) { return this.policyFor(origin).policy?.disclosure ?? {}; }

  delegationFor(origin, action) {
    const ok = (a, needAction) => a.payload.authorization_details.some((d) => (d.locations.includes(origin) || d.locations.includes('*')) && (!needAction || d.actions.includes(action)));
    const all = this.creds.adcs ?? [];
    return all.find((a) => ok(a, true)) ?? all.find((a) => ok(a, false));
  }

  /** What to put in Agent-Credential for this action: only what R needs (privacy.md 4.3). */
  presentations(origin, action) {
    const R = this.requirements(origin, action);
    const ceil = this.ceiling(origin);
    const out = [];
    if (this.signer.aic) out.push(this.signer.aic);
    if ((R.operator_assurance >= 2 || R.accountability) && this.creds.aoc) out.push(present(this.creds.aoc, (ceil.operator_claims ?? []).map((c) => `operator.${c}`)));
    if (R.delegation === 'required') {
      const adc = this.delegationFor(origin, action);
      if (adc) {
        out.push(present(adc, (ceil.principal_claims ?? []).includes('pairwise_id') ? ['principal.pairwise_id'] : []));
        if (adc.payload.iss.startsWith('urn:oatp:principal-key:') && this.creds.identity) out.push(present(this.creds.identity, [])); // no optional disclosures
      }
    }
    if (R.assessment_level >= 1 && this.creds.saa) out.push(present(this.creds.saa, []));
    return out;
  }

  /** Control C2: a deterministic check outside the model, before anything is signed. */
  guard(origin, action, amount, txid) {
    const R = this.requirements(origin, action);
    if (R.max_amount && amount && (amount.currency !== R.max_amount.currency || minor(amount) > minor(R.max_amount))) throw new MandateViolation('policy-amount', `site caps ${action} at ${R.max_amount.value}`);
    if (!['book', 'order', 'pay'].includes(action) && R.delegation !== 'required') return;
    const adc = this.delegationFor(origin, action);
    if (!adc) throw new MandateViolation('no-mandate', `no mandate for ${origin}`);
    const p = adc.payload;
    if (this.env.clock.now() >= p.exp) throw new MandateViolation('expired', 'mandate expired');
    const d = p.authorization_details.find((x) => x.actions.includes(action) && (x.locations.includes(origin) || x.locations.includes('*')));
    if (!d) throw new MandateViolation('not-permitted', `${action} at ${origin} not in mandate`);
    if (!amount) return;
    if ([d.max_per_transaction, d.max_total].some((m) => m && m.currency !== amount.currency)) throw new MandateViolation('currency');
    if (d.max_per_transaction && minor(amount) > minor(d.max_per_transaction)) throw new MandateViolation('over-per-transaction', `${amount.value} > ${d.max_per_transaction.value}`);
    if (d.max_total) {
      const tx = this.spent.get(p.jti) ?? new Map();
      const spent = [...tx.entries()].filter(([k]) => k !== txid).reduce((a, [, v]) => a + v, 0n);
      if (spent + minor(amount) > minor(d.max_total)) throw new MandateViolation('over-total', 'mandate total would be exceeded');
    }
  }

  actionFor(origin, method, path) { return classify(this.policyFor(origin).policy?.routes ?? [], { method, url: path }); }

  /** Build, check (unless forced) and sign, without sending. `force` models a runtime whose C2 check was bypassed. */
  prepare({ origin, method = 'GET', path, body, action, amount, txid, force = false, sign = {}, creds, headers = {} }) {
    const a = action ?? this.actionFor(origin, method, path);
    if (!force) this.guard(origin, a, amount, txid);
    const req = { method, url: path, headers: { ...headers }, body: body === undefined ? undefined : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body)) };
    if (req.body !== undefined) { req.headers['content-type'] = 'application/json'; req.headers['content-digest'] = contentDigest(req.body); }
    if (sign !== false) this.sign(req, origin, a, sign, creds);
    this.log.push({ at: this.env.clock.now(), origin, method, path, action: a, signed: sign !== false });
    return req;
  }

  /** prepare() then send through the transport. Returns whatever the transport returns. */
  request(opts) {
    const { origin, method = 'GET', path, action, amount, txid } = opts;
    const a = action ?? this.actionFor(origin, method, path);
    const req = this.prepare(opts);
    const out = this.transport(req, origin);
    const settle = (r) => {
      if (r?.status === 200 && amount && txid && ['order', 'pay'].includes(a)) {
        const adc = this.delegationFor(origin, a);
        if (adc) { const m = this.spent.get(adc.payload.jti) ?? new Map(); m.set(txid, minor(amount)); this.spent.set(adc.payload.jti, m); }
      }
      return r;
    };
    return out?.then ? out.then(settle) : settle(out);
  }

  sign(req, origin, action, opts = {}, credsOverride) {
    const creds = credsOverride ?? this.presentations(origin, action);
    if (creds.length) req.headers['agent-credential'] = serializeStringList(creds);
    req.headers['signature-agent'] = serializeBareItem(opts.signatureAgent ?? this.operator.signatureAgent);
    const key = opts.key ?? this.signer.key;
    const created = opts.created ?? this.env.clock.now();
    const comps = ['@method', '@authority', '@path', 'signature-agent',
      ...(req.url.includes('?') ? ['@query'] : []), ...(req.body !== undefined ? ['content-digest'] : []), ...(req.headers['agent-credential'] ? ['agent-credential'] : [])]
      .filter((c) => !(opts.omit ?? []).includes(c));
    const params = { created, expires: opts.expires ?? created + 60, ...(opts.noNonce ? {} : { nonce: opts.nonce ?? randomId() }), keyid: opts.keyid ?? key.jkt, ...(opts.alg ? { alg: opts.alg } : {}), tag: opts.tag ?? 'web-bot-auth' };
    return signRequest(req, { key, components: comps, params, ctx: { authority: opts.authority ?? new URL(origin).host } });
  }
}
