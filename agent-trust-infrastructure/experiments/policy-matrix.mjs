// Experiment 2: policy-decision matrix. Named agent profiles x policies x actions, plus a seeded random
// population of synthetic agents. Records what each policy accepts and which error codes block.
import { ACTIONS, buildAgent, runAction } from './agents.mjs';
import { meta, rng, write } from './lib.mjs';
import { createWorld } from '../prototype/src/world.js';

const POPULATION = Number(process.env.POP ?? 300);
const SEED = Number(process.env.SEED ?? 20261130);

const strict = {
  order: { requirements: { operator_assurance: 2, assessment_level: 2 }, on_fail: 'reject' },
  pay: { requirements: { operator_assurance: 2, owner_assurance: 'ial2', assessment_level: 2, max_amount: { currency: 'GBP', value: '250' } }, on_fail: 'reject' },
};
const POLICIES = {
  'baseline only (enforce)': (w) => w.policy({ actions: { read: { requirements: {} } }, replaceActions: true, mode: 'enforce' }),
  'spec small-shop example (enforce)': (w) => w.policy({ mode: 'enforce' }),
  'strict merchant: OAL 2 + ASL 2 for order/pay (enforce)': (w) => w.policy({ mode: 'enforce', actions: strict }),
  'strict merchant + min_lists 2 (enforce)': (w) => { const p = w.policy({ mode: 'enforce', actions: strict }); p.trust.min_lists = 2; return p; },
  'spec small-shop example (report)': (w) => w.policy({ mode: 'report' }),
};
const PROFILES = {
  'unsigned client': { op: 'platform', signed: false, aoc: 'trusted', saa: 2, mandate: 'A-ial2' },
  'tampered signature': { op: 'platform', tamper: true, aoc: 'trusted', saa: 2, mandate: 'A-ial2' },
  'shared-registry key (OAL 0) + Mode A ial2': { op: 'registry', mandate: 'A-ial2' },
  'self-hosted, domain only, no mandate': { op: 'home', saa: 'self' },
  'self-hosted free path: self-assessed + Mode B wallet': { op: 'home', saa: 'self', mandate: 'B' },
  'self-hosted + issuer-escrow AOC': { op: 'home', saa: 'self', mandate: 'B', aoc: 'escrow' },
  'platform full: AOC + SAA L2 + Mode A ial2': { op: 'platform', aoc: 'trusted', saa: 2, mandate: 'A-ial2' },
  'platform, Mode A ial1 only': { op: 'platform', aoc: 'trusted', saa: 2, mandate: 'A-ial1' },
  'platform, AOC from unlisted issuer': { op: 'platform', aoc: 'unlisted', saa: 2, mandate: 'A-ial2' },
  'platform, AOC from distrusted issuer': { op: 'platform', aoc: 'distrusted', saa: 2, mandate: 'A-ial2' },
  'platform, revoked mandate': { op: 'platform', aoc: 'trusted', saa: 2, mandate: 'A-ial2', revoked: true },
  'platform, mandate cap GBP 50 (basket GBP 80)': { op: 'platform', aoc: 'trusted', saa: 2, mandate: 'A-ial2', perTx: '50.00' },
  'platform, expired assessment': { op: 'platform', aoc: 'trusted', saa: 2, saaExpired: true, mandate: 'A-ial2' },
  'platform, self-assessment only': { op: 'platform', aoc: 'trusted', saa: 'self', mandate: 'A-ial2' },
};

const matrix = {};
const summary = {};
for (const [pn, pf] of Object.entries(POLICIES)) {
  matrix[pn] = {};
  summary[pn] = Object.fromEntries(ACTIONS.map((a) => [a, { accept: 0, proceed: 0, of: 0 }]));
  for (const [an, spec] of Object.entries(PROFILES)) {
    const w = createWorld();
    const shop = w.shop(pf(w));
    const agent = buildAgent(w, spec, an);
    matrix[pn][an] = {};
    for (const action of ACTIONS) {
      const r = runAction(w, shop, agent, spec, action);
      matrix[pn][an][action] = r.decision === 'accept' ? 'accept' : `${r.decision}: ${r.blocking.join(' ')}`;
      summary[pn][action].of++;
      if (r.decision === 'accept') summary[pn][action].accept++;
      if (r.decision === 'accept' || r.decision === 'would-reject') summary[pn][action].proceed++;
    }
  }
}

// Seeded random population.
const pick = (r, opts) => { let x = r(); for (const [v, p] of opts) { if ((x -= p) < 0) return v; } return opts.at(-1)[0]; };
function randomSpec(r) {
  const op = pick(r, [['home', 0.55], ['platform', 0.35], ['registry', 0.10]]);
  return {
    op,
    signed: r() < 0.9,
    aoc: op === 'platform' ? pick(r, [['trusted', 0.8], ['unlisted', 0.1], ['distrusted', 0.1]]) : op === 'home' && r() < 0.25 ? 'escrow' : null,
    saa: pick(r, [[0, 0.3], ['self', 0.4], [2, 0.25], [3, 0.05]]),
    mandate: pick(r, [[null, 0.15], ['A-ial1', 0.2], ['A-ial2', 0.3], ['B', 0.35]]),
    perTx: pick(r, [['50.00', 0.25], ['100.00', 0.25], ['200.00', 0.25], ['500.00', 0.25]]),
    revoked: r() < 0.05,
  };
}
const population = {};
const r = rng(SEED);
const specs = Array.from({ length: POPULATION }, () => randomSpec(r));
for (const [pn, pf] of Object.entries(POLICIES)) {
  const w = createWorld();
  const shop = w.shop(pf(w));
  const acc = Object.fromEntries(ACTIONS.map((a) => [a, { accept: 0, codes: {} }]));
  specs.forEach((spec, i) => {
    const agent = buildAgent(w, spec, `R-${i}`);
    for (const action of ACTIONS) {
      const res = runAction(w, shop, agent, spec, action);
      if (res.decision === 'accept') acc[action].accept++;
      for (const c of res.blocking) acc[action].codes[c] = (acc[action].codes[c] ?? 0) + 1;
    }
  });
  population[pn] = Object.fromEntries(ACTIONS.map((a) => [a, {
    accept_rate: Math.round((acc[a].accept / POPULATION) * 1000) / 1000,
    top_blocking_codes: Object.entries(acc[a].codes).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([c, n]) => ({ code: c, agents: n })),
  }]));
}

const out = {
  experiment: 'policy-decision-matrix',
  ...meta(`POP=${POPULATION} SEED=${SEED} node experiments/policy-matrix.mjs`),
  parameters: { population: POPULATION, seed: SEED, basket_for_order_and_pay: 'GBP 80 (toaster)', guard: 'agent C2 guard bypassed (force) so that the merchant decision is what is measured' },
  policies: Object.keys(POLICIES),
  profiles: PROFILES,
  matrix,
  profile_accept_counts: summary,
  random_population: { attribute_distribution: 'see randomSpec() in policy-matrix.mjs', results: population },
};
for (const [pn, s] of Object.entries(summary)) console.log(pn.padEnd(58), ACTIONS.map((a) => `${a} ${s[a].accept}/${s[a].of}${s[a].proceed !== s[a].accept ? ` (proceeds ${s[a].proceed})` : ''}`).join('  '));
for (const [pn, s] of Object.entries(population)) console.log('pop', pn.padEnd(54), ACTIONS.map((a) => `${a} ${(s[a].accept_rate * 100).toFixed(1)}%`).join('  '));
console.log('wrote', write('policy-matrix', out));
