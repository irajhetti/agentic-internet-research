// The local "internet": an in-process HTTPS stand-in with the verifier fetching rules of
// verification-procedure.md 1.1 (https only, port 443, public unicast addresses, no redirects, size cap).
// Hosts resolve through the DNS stub; handlers are registered per origin. No real network is used.
import net from 'node:net';

export class FetchError extends Error { constructor(reason) { super(reason); this.reason = reason; } }

// Special-purpose ranges a verifier must never fetch from (RFC 6890 registries). TEST-NET ranges stay
// reachable because the synthetic world uses 203.0.113.0/24 as its "public" internet.
const BLOCKED = new net.BlockList();
for (const [base, bits] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 4], ['240.0.0.0', 4],
]) BLOCKED.addSubnet(base, bits, 'ipv4');
for (const [base, bits] of [
  ['::', 128], ['::1', 128], ['64:ff9b::', 96], ['64:ff9b:1::', 48], ['2002::', 16],
  ['fc00::', 7], ['fe80::', 10], ['fec0::', 10], ['ff00::', 8],
]) BLOCKED.addSubnet(base, bits, 'ipv6');
export function isBlockedAddress(ip) {
  if (net.isIPv4(ip)) return BLOCKED.check(ip, 'ipv4');
  if (net.isIPv6(ip)) return BLOCKED.check(ip, 'ipv6') || /^::ffff:/i.test(ip); // IPv4-mapped: refused outright (a ::ffff:0:0/96 rule in BlockList also matches every plain IPv4 address)
  return true;
}

export class LocalNet {
  constructor(dns) { this.dns = dns; this.handlers = new Map(); this.log = []; }
  route(origin, path, handler) { this.handlers.set(`${origin}${path}`, handler); }
  unroute(origin, path) { this.handlers.delete(`${origin}${path}`); }

  /** Synchronous fetch. Returns { status, headers, body: Buffer }. Throws FetchError for refused fetches. */
  fetch(url, { maxBytes = 256 * 1024 } = {}) {
    const entry = { url, outcome: null };
    this.log.push(entry);
    try {
      let u;
      try { u = new URL(url); } catch { throw new FetchError('bad-url'); }
      if (u.protocol !== 'https:') throw new FetchError('not-https');
      if (u.port && u.port !== '443') throw new FetchError('bad-port');
      if (u.username || u.password) throw new FetchError('userinfo');
      const host = u.hostname.replace(/^\[|\]$/g, '');
      const ips = net.isIP(host) ? [host] : [...this.dns.resolve4(host), ...this.dns.resolve6(host)]; // A and AAAA: any blocked answer refuses
      if (!ips.length) throw new FetchError('nxdomain');
      if (ips.some(isBlockedAddress)) throw new FetchError('blocked-address');
      const h = this.handlers.get(`${u.origin}${u.pathname}`);
      if (!h) return (entry.outcome = 404, { status: 404, headers: {}, body: Buffer.alloc(0) });
      const r = h(u);
      if (r.status >= 300 && r.status < 400) throw new FetchError('redirect-refused');
      const body = Buffer.from(r.body ?? '');
      if (body.length > maxBytes) throw new FetchError('too-large');
      entry.outcome = r.status;
      return { status: r.status, headers: r.headers ?? {}, body };
    } catch (e) {
      entry.outcome = e.reason ?? 'error';
      throw e instanceof FetchError ? e : new FetchError('error');
    }
  }
}
