// In-memory DNS zone. Nothing here ever queries real DNS.
export class DnsStub {
  constructor() { this.zone = new Map(); }
  set(name, type, values) { this.zone.set(`${name.toLowerCase()}|${type}`, [].concat(values)); }
  add(name, type, value) { const k = `${name.toLowerCase()}|${type}`; this.zone.set(k, [...(this.zone.get(k) ?? []), value]); }
  remove(name, type) { this.zone.delete(`${name.toLowerCase()}|${type}`); }
  resolveTxt(name) { return this.zone.get(`${name.toLowerCase()}|TXT`) ?? []; }
  resolve4(name) { return this.zone.get(`${name.toLowerCase()}|A`) ?? []; }
  resolve6(name) { return this.zone.get(`${name.toLowerCase()}|AAAA`) ?? []; }
}

/** Parse `v=OATP1; u=...; h=...` (agent-acceptance-policy.md 3.2). Returns null if not an OATP1 record. */
export function parsePolicyRecord(txt) {
  const tags = txt.split(';').map((t) => t.trim()).filter(Boolean);
  if (tags[0] !== 'v=OATP1') return null;
  const out = {};
  for (const t of tags.slice(1)) {
    const i = t.indexOf('=');
    if (i < 1) return null;
    const k = t.slice(0, i); const v = t.slice(i + 1);
    if (k === 'u') { if (!/^https:\/\/\S+$/.test(v)) return null; out.u = v; }
    else if (k === 'h') { if (!/^[A-Za-z0-9_-]{43}$/.test(v)) return null; out.h = v; }
    // unknown tags are ignored
  }
  return out;
}
