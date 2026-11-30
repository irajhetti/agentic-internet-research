// Experiment 1: verification latency and CPU cost per request, measured on this machine.
// Times verifier.verify() only (the merchant-side cost), plus agent-side signing, plus one
// loopback-HTTP end-to-end measurement. Caches: "warm" = key directory, issuer keys and status lists
// cached (the normal case under max_cache_seconds 900); "cold" = all three cleared before each request.
import { meta, summarise, write } from './lib.mjs';
import { createWorld, quote, SHOP } from '../prototype/src/world.js';
import { httpTransport } from '../prototype/src/merchant.js';

const N = Number(process.env.N ?? 2000);
const WARMUP = 200;

function measure(verifier, reqs, ctxFor, { cold = false } = {}) {
  const times = [];
  const cpu0 = process.cpuUsage();
  const t0 = process.hrtime.bigint();
  let decisions = {};
  for (let i = 0; i < reqs.length; i++) {
    if (cold) { verifier.dirCache.clear(); verifier.lastDirFetch.clear(); verifier.dirFetchTimes.length = 0; verifier.statusCache.clear(); verifier.jwksCache.clear(); }
    const s = process.hrtime.bigint();
    const r = verifier.verify(reqs[i], ctxFor(i));
    times.push(Number(process.hrtime.bigint() - s));
    decisions[r.decision] = (decisions[r.decision] ?? 0) + 1;
  }
  const wall = Number(process.hrtime.bigint() - t0) / 1e9;
  const cpu = process.cpuUsage(cpu0);
  return { ...summarise(times.slice(WARMUP)), cpu_us_per_request: Math.round(((cpu.user + cpu.system) / reqs.length) * 100) / 100, requests_per_second_single_thread: Math.round(reqs.length / wall), decisions };
}

function scenario(name, build) {
  const w = createWorld();
  const shop = w.shop({ mode: 'enforce' });
  const { reqs, ctx, describe } = build(w, shop);
  const headerBytes = ['signature', 'signature-input', 'signature-agent', 'agent-credential', 'content-digest'].reduce((a, h) => a + Buffer.byteLength(reqs[0].headers[h] ?? ''), 0);
  const warm = measure(shop.verifier, reqs.slice(0, N + WARMUP), ctx);
  const w2 = createWorld(); const shop2 = w2.shop({ mode: 'enforce' });
  const b2 = build(w2, shop2);
  const before = w2.net.log.length;
  const cold = measure(shop2.verifier, b2.reqs.slice(0, Math.min(500, N) + WARMUP), b2.ctx, { cold: true });
  return { name, describe, oatp_header_bytes: headerBytes, warm, cold: { ...cold, local_fetches_per_request: Math.round(((w2.net.log.length - before) / (Math.min(500, N) + WARMUP)) * 100) / 100 } };
}

function signTimes(agent, opts, n) {
  const t = [];
  for (let i = 0; i < n; i++) { const s = process.hrtime.bigint(); agent.prepare({ ...opts(i), force: true }); t.push(Number(process.hrtime.bigint() - s)); }
  return summarise(t.slice(WARMUP));
}

const total = N + WARMUP;
const results = [];

results.push(scenario('unsigned read', (w) => {
  const a = w.platformAgent();
  return { describe: 'GET /products, no signature (baseline allows)', reqs: Array.from({ length: total }, () => a.prepare({ origin: SHOP, path: '/products', sign: false })), ctx: () => ({}) };
}));
results.push(scenario('signed read (AIC only)', (w) => {
  const a = w.platformAgent();
  return { describe: 'GET /products, RFC 9421 signature with an instance key, AIC in Agent-Credential: 2 Ed25519 verifications', reqs: Array.from({ length: total }, () => a.prepare({ origin: SHOP, path: '/products' })), ctx: () => ({}) };
}));
results.push(scenario('platform pay (AIC+AOC+ADC+SAA)', (w) => {
  const a = w.platformAgent({ perTx: '100000.00', total: '100000000.00' });
  const b = quote(a, SHOP, [{ sku: 'mug', qty: 1 }]);
  return {
    describe: 'POST /checkout/pay, Mode A mandate, OAL 2, ASL 2: 5 Ed25519 verifications + 3 status-bit lookups (+3 status-list JWS when cold), 4 SD-JWT parses',
    reqs: Array.from({ length: total }, () => a.prepare({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: b.basket_id }, action: 'pay', force: true })),
    ctx: () => ({ amount: b.total, txid: b.basket_id }),
  };
}));
results.push(scenario('self-hosted book (Mode B chain)', (w) => {
  const a = w.homeAgent();
  return {
    describe: 'POST /bookings, principal-signed mandate + wallet identity credential, self-assessment not needed: 4 Ed25519 verifications',
    reqs: Array.from({ length: total }, () => a.prepare({ origin: SHOP, method: 'POST', path: '/bookings', body: { slot: 'x' }, action: 'book', force: true })),
    ctx: () => ({}),
  };
}));

// Agent-side signing cost (building presentations, digest, RFC 9421 signature).
const ws = createWorld(); ws.shop({ mode: 'enforce' });
const sa = ws.platformAgent({ perTx: '100000.00', total: '100000000.00' });
const sb = quote(sa, SHOP, [{ sku: 'mug', qty: 1 }]);
const signing = {
  signed_read: signTimes(sa, () => ({ origin: SHOP, path: '/products' }), total),
  platform_pay: signTimes(sa, () => ({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: sb.basket_id }, action: 'pay' }), total),
};

// End to end over loopback HTTP (node:http on 127.0.0.1), platform pay, sequential.
const wh = createWorld();
const shopH = wh.shop({ mode: 'enforce' });
const srv = await shopH.listen();
const ah = wh.platformAgent({ perTx: '100000.00', total: '100000000.00', transport: httpTransport(srv.address().port) });
const HN = Math.min(1000, N);
const ht = [];
let ok = 0;
for (let i = 0; i < HN + WARMUP; i++) {
  // A paid basket cannot be paid again, so each pay gets its own basket, quoted outside the timed region.
  const bh = await ah.request({ origin: SHOP, method: 'POST', path: '/basket/quote', body: { items: [{ sku: 'mug', qty: 1 }] }, action: 'quote' });
  const s = process.hrtime.bigint();
  const r = await ah.request({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: bh.body.basket_id }, action: 'pay', force: true });
  ht.push(Number(process.hrtime.bigint() - s));
  if (r.status === 200) ok++;
}
srv.close();

// Raw primitive baseline on this machine, to separate hardware cost from prototype overhead.
import { generateKeyPairSync, sign as csign, verify as cverify } from 'node:crypto';
const kp = generateKeyPairSync('ed25519');
const msg = Buffer.alloc(400, 7);
const sig = csign(null, msg, kp.privateKey);
const rv = []; const rs = [];
for (let i = 0; i < total; i++) { let s = process.hrtime.bigint(); cverify(null, msg, kp.publicKey, sig); rv.push(Number(process.hrtime.bigint() - s)); s = process.hrtime.bigint(); csign(null, msg, kp.privateKey); rs.push(Number(process.hrtime.bigint() - s)); }

const out = {
  experiment: 'verification-latency',
  ...meta(`N=${N} node experiments/latency.mjs`),
  parameters: { N, warmup_discarded: WARMUP, cold_N: Math.min(500, N), policy: 'spec small-shop example, enforce', max_cache_seconds: 900 },
  raw_ed25519: { verify: summarise(rv.slice(WARMUP)), sign: summarise(rs.slice(WARMUP)), openssl: process.versions.openssl },
  verifier: results,
  agent_signing: signing,
  http_loopback_platform_pay: { ...summarise(ht.slice(WARMUP)), status_200: ok, total: HN + WARMUP, note: 'agent signing + node:http over 127.0.0.1 + verification + sandbox payment; sequential, single process' },
  caveats: [
    'Single run on one machine; numbers vary with CPU frequency scaling and load.',
    'Cold-cache numbers use the in-process HTTPS stand-in, so they count local fetch handling but no real network round trips; real cold fetches add one RTT per directory, JWKS and status list (cached for up to 900 s).',
    'CPU cost is process CPU time divided by requests; it includes test harness overhead.',
  ],
};
console.log(JSON.stringify({ verifier: results.map((r) => ({ name: r.name, warm_p50_us: r.warm.p50_us, warm_p95_us: r.warm.p95_us, cold_p50_us: r.cold.p50_us, cpu_us: r.warm.cpu_us_per_request, header_bytes: r.oatp_header_bytes })), signing_p50_us: { read: signing.signed_read.p50_us, pay: signing.platform_pay.p50_us }, http_pay_p50_us: out.http_loopback_platform_pay.p50_us, raw_ed25519_verify_p50_us: out.raw_ed25519.verify.p50_us }, null, 2));
console.log('wrote', write('latency', out));
