// Safe HTTP fetching: SSRF guard, robots.txt gate, per-host rate limit, request cap,
// timeouts, body size cap, manual redirects. No cookies, no credentials, no JavaScript.
import http from 'node:http';
import https from 'node:https';
import dns from 'node:dns';
import net from 'node:net';
import zlib from 'node:zlib';
import { readFileSync } from 'node:fs';
import { parseRobots, isAllowed } from './robots.mjs';
import { titleOf } from './html.mjs';

export const VERSION = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
export const USER_AGENT = 'ARI-Scanner/0.1 (+https://github.com/irajhetti/agentic-internet-research)';
export const ROBOTS_TOKEN = 'ARI-Scanner';
export const DEFAULTS = Object.freeze({
  delayMs: 1000, maxRequests: 20, timeoutMs: 10_000, maxBytes: 2 * 1024 * 1024, maxRedirects: 5,
});

// Private, loopback, link-local, CGNAT, multicast, reserved, documentation and ULA ranges.
const blocked = new net.BlockList();
for (const [a, p] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15],
  ['192.88.99.0', 24], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4]]) blocked.addSubnet(a, p, 'ipv4');
// shortcut: NAT64/6to4/Teredo are refused outright (they can embed private IPv4), upgrade if scans on NAT64-only networks matter.
// ::/96 covers ::, ::1 and IPv4-compatible addresses; ::ffff:0:0:0/96 is IPv4-translated (RFC 2765).
for (const [a, p] of [['::', 96], ['::ffff:0:0:0', 96], ['fe80::', 10], ['fec0::', 10], ['fc00::', 7], ['ff00::', 8], ['2001:db8::', 32],
  ['64:ff9b::', 96], ['64:ff9b:1::', 48], ['2002::', 16], ['2001::', 32], ['100::', 64]]) blocked.addSubnet(a, p, 'ipv6');

export function isPrivateAddress(ip) {
  const family = net.isIP(ip);
  if (!family) return true; // not an address: refuse
  return blocked.check(ip, family === 6 ? 'ipv6' : 'ipv4'); // BlockList also checks IPv4-mapped IPv6
}

const privateOk = (allowPrivate, host) => allowPrivate === true || (Array.isArray(allowPrivate) && allowPrivate.includes(host));
const ssrfError = (msg) => Object.assign(new Error(msg), { code: 'ERR_SSRF' });

function guardedLookup(allowPrivate) {
  return (hostname, options, cb) => {
    dns.lookup(hostname, { all: true, family: options.family || 0 }, (err, addrs) => {
      if (err) return cb(err);
      const bad = !privateOk(allowPrivate, hostname) && addrs.find((a) => isPrivateAddress(a.address));
      if (bad) return cb(ssrfError(`refused: ${hostname} resolves to non-public address ${bad.address}`));
      if (options.all) cb(null, addrs); else cb(null, addrs[0].address, addrs[0].family);
    });
  };
}

/** Throws unless the URL is http(s), has no credentials and every resolved address is public. */
export async function assertPublicUrl(input, allowPrivate = false) {
  const url = new URL(input);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error(`refused: only http and https are allowed (${url.protocol})`);
  if (url.username || url.password) throw new Error('refused: URLs with credentials are not allowed');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (privateOk(allowPrivate, url.hostname)) return url;
  if (net.isIP(host)) { if (isPrivateAddress(host)) throw ssrfError(`refused: ${host} is a non-public address`); return url; }
  const addrs = await dns.promises.lookup(host, { all: true });
  const bad = addrs.find((a) => isPrivateAddress(a.address));
  if (bad) throw ssrfError(`refused: ${host} resolves to non-public address ${bad.address}`);
  return url;
}

/** Access-restriction / bot-challenge detection. Returns null or { reason, confidence }. */
export function detectBlock(status, headers = {}, body = '') {
  if (String(headers['cf-mitigated'] || '').toLowerCase() === 'challenge') return { reason: 'cf-mitigated: challenge header', confidence: 'high' };
  if ([401, 403, 429].includes(status)) return { reason: `HTTP ${status}`, confidence: 'high' };
  if (status === 503) return { reason: 'HTTP 503 (may also be maintenance)', confidence: 'medium' };
  const strong = /_cf_chl_opt|_Incapsula_Resource|captcha-delivery\.com|px-captcha/i.exec(body);
  if (strong) return { reason: `challenge marker "${strong[0]}"`, confidence: 'high' };
  const titleMarkers = /just a moment|attention required|access denied|captcha|are you a robot|verify you are human|pardon our interruption|request unsuccessful|bot protection/i;
  // Body phrases only on small pages, and never a bare "captcha": normal pages embed reCAPTCHA on contact forms.
  const bodyMarkers = /just a moment\.\.\.|verify you are human|are you a robot|access denied|enable javascript and cookies to continue|pardon our interruption/i;
  const title = titleOf(body);
  if (!/<html|<!doctype html|<body/i.test(body)) return null; // challenge pages are HTML; plain text robots.txt may say "captcha"
  const m = titleMarkers.exec(title) || (body.length < 8192 && bodyMarkers.exec(body.replace(/<script[\s\S]*?<\/script>/gi, '')));
  if (m) return { reason: `challenge/denial text "${m[0]}"`, confidence: 'medium' };
  return null;
}

// Host key for politeness: example.com. and example.com are one server.
export const hostKey = (url) => url.host.replace(/\.(:\d+)?$/, '$1');

// Per-host politeness shared by every scan in this process (batch and serve included).
const nextSlot = new Map();
async function waitTurn(host, delayMs) {
  const now = Date.now();
  const at = Math.max(now, nextSlot.get(host) ?? 0);
  nextSlot.set(host, at + delayMs);
  if (at > now) await new Promise((r) => setTimeout(r, at - now));
}

function request(url, { maxBytes, timeoutMs, allowPrivate }) {
  return new Promise((resolve, reject) => {
    let done = false;
    const finish = (fn, v) => { if (!done) { done = true; clearTimeout(timer); fn(v); } };
    const mod = url.protocol === 'https:' ? https : http;
    const req = mod.request(url, {
      method: 'GET', agent: false, lookup: guardedLookup(allowPrivate),
      headers: { 'user-agent': USER_AGENT, accept: '*/*', 'accept-encoding': 'gzip, deflate, br' },
    });
    const timer = setTimeout(() => { req.destroy(); finish(reject, new Error(`timeout after ${timeoutMs} ms`)); }, timeoutMs);
    req.on('error', (e) => finish(reject, e));
    req.on('response', (res) => {
      const enc = String(res.headers['content-encoding'] || '').trim().toLowerCase();
      const decoder = { gzip: zlib.createGunzip, 'x-gzip': zlib.createGunzip, deflate: zlib.createInflate, br: zlib.createBrotliDecompress }[enc];
      const stream = decoder ? res.pipe(decoder()) : res;
      const chunks = []; let size = 0;
      const out = (truncated) => ({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString('utf8'), truncated, bytes: size });
      stream.on('data', (c) => {
        if (done) return;
        if (size + c.length > maxBytes) { // size cap applies to decoded bytes, so compression bombs stop too
          chunks.push(c.subarray(0, maxBytes - size)); size = maxBytes;
          finish(resolve, out(true)); req.destroy(); return;
        }
        size += c.length; chunks.push(c);
      });
      stream.on('end', () => finish(resolve, out(false)));
      stream.on('error', (e) => finish(reject, e));
      res.on('error', (e) => finish(reject, e));
    });
    req.end();
  });
}

/**
 * One fetcher per scanned site. get() obeys robots.txt (ARI-Scanner, else *) before every
 * non-robots request, counts every request (redirect hops included) against maxRequests.
 */
export function createFetcher(opts = {}) {
  const o = { ...DEFAULTS, allowPrivate: false, ...opts };
  const log = [];
  const robotsCache = new Map(); // origin -> Promise<robots entry>
  const stopped = new Map(); // hostKey -> reason; a rate limit or challenge ends all further requests to that host
  let count = 0;
  const stop = (url, reason) => { const k = hostKey(url); if (!stopped.has(k)) stopped.set(k, `no further requests to ${k}: ${reason}`); };

  async function hop(url, maxBytes) {
    if (stopped.has(hostKey(url))) return { skipped: 'stopped', reason: stopped.get(hostKey(url)) };
    if (count >= o.maxRequests) return { skipped: 'cap', reason: `request cap of ${o.maxRequests} per site reached` };
    const host = url.hostname.replace(/^\[|\]$/g, '');
    if (net.isIP(host) && !privateOk(o.allowPrivate, url.hostname) && isPrivateAddress(host)) {
      return { error: `refused: ${host} is a non-public address`, code: 'ERR_SSRF' };
    }
    await waitTurn(hostKey(url), o.delayMs);
    count++;
    const entry = { url: url.href, at: new Date().toISOString() };
    log.push(entry);
    try {
      const res = await request(url, { maxBytes, timeoutMs: o.timeoutMs, allowPrivate: o.allowPrivate });
      entry.status = res.status;
      const challenge = String(res.headers['cf-mitigated'] || '').toLowerCase() === 'challenge';
      if (res.status === 429 || res.status === 503 || challenge) {
        const ra = res.headers['retry-after'];
        stop(url, `${url.pathname} returned ${challenge ? 'a challenge' : `HTTP ${res.status}`}${ra ? ` (Retry-After: ${String(ra).slice(0, 40)})` : ''}`);
      }
      return res;
    } catch (e) {
      entry.error = e.message;
      return { error: e.message, code: e.code };
    }
  }

  async function follow(start, { maxBytes = o.maxBytes, checkRobots = true } = {}) {
    let url = new URL(start);
    for (let redirects = 0; ; redirects++) {
      if (url.protocol !== 'http:' && url.protocol !== 'https:') return { url: url.href, error: `refused: scheme ${url.protocol}` };
      if (url.username || url.password) return { url: url.href, error: 'refused: credentials in URL' };
      if (checkRobots) {
        const verdict = await allowedByRobots(url);
        if (!verdict.allowed) return { url: url.href, skipped: 'robots', reason: verdict.reason };
      }
      const res = await hop(url, maxBytes);
      res.url = url.href;
      const loc = res.status >= 300 && res.status < 400 && res.headers?.location;
      if (!loc) return res;
      if (redirects >= o.maxRedirects) return { ...res, error: `more than ${o.maxRedirects} redirects` };
      try { url = new URL(loc, url); } catch { return { ...res, error: 'invalid redirect Location' }; }
      if (url.href.length > 4096) return { ...res, error: 'redirect Location longer than 4096 characters' };
    }
  }

  function robotsFor(origin) {
    if (!robotsCache.has(origin)) robotsCache.set(origin, (async () => {
      const res = await follow(new URL('/robots.txt', origin), { maxBytes: 512 * 1024, checkRobots: false });
      const block = res.status && detectBlock(res.status, res.headers, res.body);
      if (block) stop(new URL(origin), `robots.txt access restricted (${block.reason})`);
      let mode; // RFC 9309 §2.3.1: 2xx parse, 4xx "unavailable" = allow all, otherwise assume complete disallow
      if (res.status >= 200 && res.status < 300 && !block) mode = 'parsed';
      else if (res.status >= 400 && res.status < 500 && !block) mode = 'unavailable';
      else mode = 'disallow-all'; // 5xx, network error, cap, and (stricter than RFC) 401/403/429/challenge
      return { res, mode, block, parsed: mode === 'parsed' ? parseRobots(res.body, res.url) : null };
    })());
    return robotsCache.get(origin);
  }

  async function allowedByRobots(url) {
    const r = await robotsFor(url.origin);
    if (r.mode === 'unavailable') return { allowed: true };
    if (r.mode === 'disallow-all') return { allowed: false, reason: `robots.txt at ${url.origin} could not be read (${r.res.error || r.block?.reason || r.res.reason || 'HTTP ' + r.res.status}); assuming complete disallow (RFC 9309 §2.3.1.4)` };
    const v = isAllowed(r.parsed, ROBOTS_TOKEN, url.pathname + url.search);
    return v.allowed ? v : { allowed: false, reason: `disallowed by robots.txt for ${ROBOTS_TOKEN} (rule "${v.rule.allow ? 'Allow' : 'Disallow'}: ${v.rule.pattern.slice(0, 100)}", group ${v.group})` };
  }

  return { get: (url, opts) => follow(url, opts), robotsFor, stop, log, get count() { return count; }, options: o };
}
