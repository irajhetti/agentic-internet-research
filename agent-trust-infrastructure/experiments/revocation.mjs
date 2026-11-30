// Experiment 3: revocation propagation versus credential lifetime.
// Part A (prototype, measured): status-list revocation with different verifier cache bounds.
// Part B (prototype, measured): short-lived mandates without status, "revoked" by the principal mid-life.
// Part C (model, Monte Carlo): exposure window and load across lifetimes and cache bounds.
// Part D (prototype, measured): status-list token size versus revocation density.
import { deflateSync } from 'node:zlib';
import { meta, pct, rng, write } from './lib.mjs';
import { createWorld, quote, SHOP } from '../prototype/src/world.js';
import { issueDelegation } from '../prototype/src/parties.js';

const TRIALS = Number(process.env.TRIALS ?? 20);
const SEED = Number(process.env.SEED ?? 7);
const r = rng(SEED);
const DAY = 86400;
const stats = (xs) => { const s = [...xs].sort((a, b) => a - b); return { n: s.length, min: s[0], p50: pct(s, 50), p95: pct(s, 95), max: s.at(-1), mean: Math.round(s.reduce((a, b) => a + b, 0) / s.length) }; };

// A paid basket cannot be paid again (security review S-2), so every repeat pay gets its own copy of the
// quoted basket, made directly in the merchant so that no extra agent request changes the fetch counts.
function fresh(w, b) {
  const shop = w.merchants.get(SHOP); const id = `${b.basket_id}-${shop.baskets.size}`;
  shop.baskets.set(id, { ...shop.baskets.get(b.basket_id), id, paid: false });
  return { basket_id: id, total: b.total };
}

function payLoop(w, a, b0, step, limit) {
  // Pays every `step` seconds; returns seconds until the first rejection and the number accepted meanwhile.
  let accepted = 0;
  for (let t = 0; t <= limit; t += step) {
    const b = fresh(w, b0);
    const res = a.request({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: b.basket_id }, action: 'pay', amount: b.total, txid: b.basket_id, force: true });
    if (res.status !== 200) return { exposure_s: t, accepted_after_revocation: accepted, rejected_with: res.body.errors };
    accepted++;
    w.clock.advance(step);
  }
  return { exposure_s: null, accepted_after_revocation: accepted };
}

// Part A
const partA = [];
for (const cache of [0, 60, 300, 900]) {
  const trials = [];
  let fetchesPerHour; let steadyAccepted = 0;
  for (let i = 0; i < TRIALS; i++) {
    const w = createWorld();
    for (const iss of [w.idpOne, w.labOne, w.platformDI]) iss.statusTtl = DAY; // so the policy's cache bound is what binds
    const shop = w.shop({ mode: 'enforce', status: { max_cache_seconds: cache } });
    const a = w.platformAgent({ perTx: '100000.00', total: '100000000.00', adcLifetime: 7 * DAY });
    const b = quote(a, SHOP, [{ sku: 'mug', qty: 1 }]);
    a.request({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: b.basket_id }, action: 'pay', amount: b.total, txid: b.basket_id }); // status cached now
    w.clock.advance(Math.floor(r() * Math.max(cache, 1))); // revocation lands at a random point in the cache period
    w.platformDI.revoke(a.creds.adcs[0].idx);
    trials.push(payLoop(w, a, b, 5, cache + 120));
    if (i === 0) { // steady load: one pay every 10 s for an hour
      const w2 = createWorld(); const s2 = w2.shop({ mode: 'enforce', status: { max_cache_seconds: cache } });
      for (const iss of [w2.idpOne, w2.labOne, w2.platformDI]) iss.statusTtl = DAY;
      const a2 = w2.platformAgent({ perTx: '100000.00', total: '100000000.00' });
      const b2 = quote(a2, SHOP, [{ sku: 'mug', qty: 1 }]);
      for (let t = 0; t < 3600; t += 10) { const nb = fresh(w2, b2); if (a2.request({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: nb.basket_id }, action: 'pay', amount: nb.total, txid: nb.basket_id, force: true }).status === 200) steadyAccepted++; w2.clock.advance(10); }
      fetchesPerHour = s2.verifier.stats.statusFetches;
    }
  }
  partA.push({
    max_cache_seconds: cache, trials: TRIALS, request_interval_s: 5,
    exposure_s: stats(trials.map((t) => t.exposure_s)),
    accepted_after_revocation: stats(trials.map((t) => t.accepted_after_revocation)),
    first_rejection_codes: trials.reduce((acc, t) => { const k = (t.rejected_with ?? ['none']).join(' '); acc[k] = (acc[k] ?? 0) + 1; return acc; }, {}),
    status_list_fetches_per_hour_at_one_pay_per_10s: fetchesPerHour, status_lists_in_use: 3,
    steady_load_accepted: `${steadyAccepted}/360`,
  });
}

// Part B
const partB = [];
for (const L of [3600, 6 * 3600, DAY]) {
  const trials = [];
  for (let i = 0; i < TRIALS; i++) {
    const w = createWorld();
    w.shop({ mode: 'enforce' });
    const a = w.platformAgent({ perTx: '100000.00', total: '100000000.00' });
    a.creds.adcs = [issueDelegation(w.platformDI, { agentJkt: a.signer.key.jkt, principalRef: 'P-1', locations: [SHOP], actions: ['quote', 'pay'], perTx: '100000.00', lifetime: L })];
    const b = quote(a, SHOP, [{ sku: 'mug', qty: 1 }]);
    w.clock.advance(Math.floor(r() * L)); // the principal wants to stop the mandate now; there is no status to flip
    // The AIC lives 1 h; renew it like an operator would, bound to the same instance key, so only the mandate's life matters.
    const step = Math.max(5, Math.floor(L / 200));
    let accepted = 0; let exposure = null;
    for (let t = 0; t <= L + 600; t += step) {
      if (t % 1800 < step) a.signer = w.platform.instance({ agentId: a.agentId, software: { name: 'platform-shopper', version: '2.4.1' }, key: a.signer.key });
      const nb = fresh(w, b);
      const res = a.request({ origin: SHOP, method: 'POST', path: '/checkout/pay', body: { basket_id: nb.basket_id }, action: 'pay', amount: nb.total, txid: nb.basket_id, force: true });
      if (res.status !== 200) { exposure = t; break; }
      accepted++; w.clock.advance(step);
    }
    trials.push({ exposure_s: exposure, accepted, step });
  }
  partB.push({ lifetime_s: L, has_status: false, trials: TRIALS, exposure_s: stats(trials.map((t) => t.exposure_s)), step_s: trials[0].step });
}

// Part C: model. Revocation time uniform in the credential's life; cache phase uniform in [0, c).
const N = 100000;
const partC = [];
for (const L of [3600, 6 * 3600, DAY, 7 * DAY, 30 * DAY]) {
  const noStatus = Array.from({ length: N }, () => L * r());
  partC.push({ lifetime_s: L, mechanism: 'expiry only (no status)', permitted_by_spec: L <= DAY, exposure_s: stats(noStatus.map(Math.round)), reissuance_signatures_per_mandate_per_day: Math.round((DAY / L) * 100) / 100, status_fetches_per_verifier_per_issuer_per_day: 0 });
  for (const c of [60, 300, 900, 3600]) for (const d of [0, 300]) {
    const xs = Array.from({ length: N }, () => Math.min(L * r(), d + c * r()));
    partC.push({ lifetime_s: L, mechanism: `status list, cache ${c}s, publication delay ${d}s`, permitted_by_spec: L <= 30 * DAY && c <= 900 ? true : 'cache above 900 s needs a policy max_cache_seconds change', exposure_s: stats(xs.map(Math.round)), reissuance_signatures_per_mandate_per_day: Math.round((DAY / L) * 100) / 100, status_fetches_per_verifier_per_issuer_per_day: Math.ceil(DAY / c) });
  }
}

// Part D: real status-list token sizes from the prototype issuer (131,072 entries, 1 bit each).
const partD = [];
for (const density of [0, 0.001, 0.01, 0.1]) {
  const w = createWorld();
  const n = Math.round(131072 * density);
  for (let i = 0; i < n; i++) w.platformDI.revoke(Math.floor(r() * 131072));
  partD.push({ revoked_fraction: density, entries: 131072, deflated_list_bytes: deflateSync(w.platformDI.bits).length, status_token_bytes: Buffer.byteLength(w.platformDI.statusToken()) });
}

const out = {
  experiment: 'revocation-propagation-vs-lifetime',
  ...meta(`TRIALS=${TRIALS} SEED=${SEED} node experiments/revocation.mjs`),
  parameters: { trials: TRIALS, seed: SEED, monte_carlo_samples: N, clock: 'simulated (prototype clock), so hours of protocol time run in seconds' },
  part_a_status_list_measured: partA,
  part_b_short_lived_no_status_measured: partB,
  part_c_model: partC,
  part_d_status_list_size_measured: partD,
  reading: [
    'Exposure is the time between revocation and the first rejected request at one verifier.',
    'Part A/B are runs of the prototype with a simulated clock; Part C is a model with the assumptions stated in revocation.mjs.',
    'Publication delay (issuer updating its list) is 0 in the prototype; Part C adds 300 s as a sensitivity case.',
  ],
};
console.log('A (status):', partA.map((x) => `cache ${x.max_cache_seconds}s -> exposure p50 ${x.exposure_s.p50}s max ${x.exposure_s.max}s, ${x.status_list_fetches_per_hour_at_one_pay_per_10s} list fetches/h`).join(' | '));
console.log('B (no status):', partB.map((x) => `L ${x.lifetime_s}s -> exposure p50 ${x.exposure_s.p50}s max ${x.exposure_s.max}s`).join(' | '));
console.log('D (sizes):', partD.map((x) => `${x.revoked_fraction * 100}% -> ${x.status_token_bytes} B`).join(' | '));
console.log('wrote', write('revocation', out));
