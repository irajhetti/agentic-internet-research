// Verifier-side trust state: pinned, hash-chained trust lists and the combination rules of
// federation-and-trust-lists.md sections 4 and 5 of verification-procedure.md.
import { jwsDecode, jwsVerify, sha256b64u, thumbprint } from './crypto.js';
import { loadSchema } from './policy.js';
import { validate } from './schema.js';

const TL_SCHEMA = loadSchema('trust-list');
const GRACE = 7 * 86400;
const MAX_HISTORY_WALK = 1000;
const safeThumb = (jwk) => { try { return thumbprint(jwk); } catch { return null; } };

export class TrustState {
  /** store: where the last accepted sequence and digest per list live. A deployment passes durable storage;
   *  the in-memory default forgets them on restart, which re-opens rollback to any older signed version. */
  constructor({ trust = {}, net, clock, store = new Map() }) {
    Object.assign(this, { net, clock, store });
    this.refs = trust.trust_lists ?? [];
    this.pins = trust.issuers ?? [];
    this.deny = trust.deny_issuers ?? [];
    this.minLists = trust.min_lists ?? 1;
    this.veto = trust.distrust_veto ?? true;
    this.lists = new Map(); // url -> { jws, payload }
    this.alerts = [];
  }

  alert(code, url) { this.alerts.push({ code, url, at: this.clock.now() }); return code; }

  /** Out-of-band refresh of every configured list. Returns the alert codes raised. One bad list never stops the others. */
  refresh() { return this.refs.map((ref) => this.refreshOne(ref)).filter(Boolean); }

  /** Fetch one list version and check its pinned signature and schema. Throws an alert code. */
  fetchList(ref, url) {
    let jws;
    try {
      const r = this.net.fetch(url, { maxBytes: 2 * 1024 * 1024 });
      if (r.status !== 200) throw new Error(String(r.status));
      jws = r.body.toString();
    } catch { throw 'OATP-TL-UNAVAILABLE'; }
    let header;
    try { ({ header } = jwsDecode(jws)); } catch { throw 'OATP-TL-SIGNATURE'; }
    const tp = header.jwk ? safeThumb(header.jwk) : null;
    const v = header.typ === 'oatp-tl+jwt' && tp && ref.key_thumbprints.includes(tp) && jwsVerify(jws, [header.jwk]);
    if (!v || validate(TL_SCHEMA, v.payload).length) throw 'OATP-TL-SIGNATURE';
    return { jws, payload: v.payload };
  }

  refreshOne(ref) {
    try {
      const cur = this.fetchList(ref, ref.url);
      const last = this.store.get(ref.url); // { sequence, sha256 } of the last accepted version, kept across restarts
      const n = cur.payload.sequence;
      if (last) {
        if (n < last.sequence || (n === last.sequence && sha256b64u(cur.jws) !== last.sha256)) return this.alert('OATP-TL-ROLLBACK', ref.url);
        if (n - last.sequence > MAX_HISTORY_WALK) return this.alert('OATP-TL-ROLLBACK', ref.url);
        // Walk the hash chain through every published version in between (federation 3, rule 1), so a gap cannot skip it.
        let prev = last.sha256;
        for (let k = last.sequence + 1; k <= n; k++) {
          const step = k === n ? cur : this.fetchList(ref, `${ref.url}/history/${k}.jws`);
          if (step.payload.sequence !== k || step.payload.previous_sha256 !== prev) return this.alert('OATP-TL-ROLLBACK', ref.url);
          prev = sha256b64u(step.jws);
        }
      }
      this.lists.set(ref.url, cur);
      this.store.set(ref.url, { sequence: n, sha256: sha256b64u(cur.jws) });
      return null;
    } catch (e) { return this.alert(typeof e === 'string' ? e : 'OATP-TL-SIGNATURE', ref.url); } // previous copy kept
  }

  /** Lists split into usable and stale (past next_update + 7 days). Raises OATP-TL-STALE. */
  partition() {
    const now = this.clock.now(); const fresh = []; const stale = [];
    for (const [url, l] of this.lists) {
      if (now <= Date.parse(l.payload.next_update) / 1000 + GRACE) fresh.push(l);
      else { stale.push(l); if (!this.alerts.some((a) => a.code === 'OATP-TL-STALE' && a.url === url && a.seq === l.payload.sequence)) this.alerts.push({ code: 'OATP-TL-STALE', url, seq: l.payload.sequence, at: now }); }
    }
    return { fresh, stale };
  }

  /** Is `iss` trusted for `role` for a credential issued at `iat`? -> { maxLevel, jwksUris } | { code } */
  resolve(iss, role, iat, vct) {
    if (this.deny.includes(iss)) return { code: 'OATP-CRED-ISSUER-UNTRUSTED' };
    const pin = this.pins.find((p) => p.issuer === iss);
    const pr = pin?.roles.find((r) => r.role === role);
    if (pr) return { maxLevel: pr.max_level, jwksUris: [pin.jwks_uri], via: 'pin' };
    const { fresh, stale } = this.partition();
    const entries = fresh.flatMap((l) => l.payload.entries.filter((e) => e.issuer === iss));
    // Entries distrusted in the last valid copy of a stale list stay distrusted.
    const staleDistrust = stale.some((l) => l.payload.entries.some((e) => e.issuer === iss && e.status === 'distrusted'));
    if (staleDistrust || (this.veto && entries.some((e) => e.status !== 'active'))) return { code: 'OATP-CRED-DISTRUSTED' };
    const active = entries
      .filter((e) => e.status === 'active')
      .map((e) => ({ e, r: e.roles.find((r) => r.role === role && (role !== 'identity-issuer' || (r.vct ?? []).includes(vct))) }))
      .filter((x) => x.r);
    if (active.length < this.minLists) return { code: 'OATP-CRED-ISSUER-UNTRUSTED' };
    const levels = active.map((x) => x.r.max_level).sort((a, b) => b - a);
    const out = { maxLevel: levels[this.minLists - 1], jwksUris: [...new Set(active.map((x) => x.e.jwks_uri))] };
    // Staged distrust (federation 4.4). The issuer writes iat itself, so iat alone cannot stop backdating:
    // an earlier credential must also appear in the issuer's issuance log before T. Delegation and identity
    // issuers do not log (privacy), so staged distrust is full distrust for them.
    const staged = active.filter(({ e }) => e.distrust_issued_after).map(({ e }) => e);
    if (staged.length) {
      const T = Math.min(...staged.map((e) => Date.parse(e.distrust_issued_after) / 1000));
      if (!(iat <= T) || ['delegation-issuer', 'identity-issuer'].includes(role) || staged.some((e) => !e.issuance_log_uri)) return { code: 'OATP-CRED-DISTRUSTED' };
      out.logCheck = { before: T, uris: [...new Set(staged.map((e) => e.issuance_log_uri))] };
    }
    return out;
  }
}
