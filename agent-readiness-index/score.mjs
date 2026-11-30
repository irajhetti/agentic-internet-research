#!/usr/bin/env node
// Agent Readiness Index scorer (method in scoring-rules.md). Zero dependencies.
// Reads agent-readiness-index/weights.json, datasets/companies/*.json and the evidence registry;
// writes datasets/ari-scores.json. Unknowns are never guessed: they leave the denominator and lower coverage.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const POSITIVE = new Set(['public-production', 'restricted-partnership', 'pilot-beta']);
const round = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

/** Throws if a profile's category weights do not sum to 100 or a criterion names no capability. */
export function checkWeights(weights) {
  for (const [p, cats] of Object.entries(weights.profiles)) {
    const sum = Object.values(cats).reduce((a, c) => a + c.weight, 0);
    if (sum !== 100) throw new Error(`weights.json: profile ${p} sums to ${sum}, not 100`);
    for (const c of Object.values(cats)) for (const cr of c.criteria) if (!cr.capabilities?.length || !(cr.points > 0)) throw new Error(`weights.json: criterion ${cr.id} needs capabilities and points > 0`);
  }
}

/**
 * Effective status of one capability. A positive status earns credit only if at least one cited source is
 * in the registry and verified; otherwise it is treated as unknown. `registry` null skips that check.
 */
function effectiveStatus(cap, registry) {
  if (!cap) return 'unknown';
  if (!registry || cap.status === 'unknown' || cap.status === 'not-applicable') return cap.status;
  const cited = cap.sources.filter((id) => registry.has(id));
  if (!cited.length) return 'unknown';
  if (POSITIVE.has(cap.status) && !cited.some((id) => registry.get(id).verified)) return 'unknown';
  return cap.status;
}

/** Score one company file against weights.json. `registry`: Map of source id -> {verified}, or null. */
export function scoreCompany(company, weights, registry = null) {
  const base = { slug: company.slug, company: company.company, profile: company.profile, as_of: company.as_of };
  const cats = weights.profiles[company.profile];
  if (!cats) {
    const counts = {};
    for (const c of Object.values(company.capabilities)) counts[c.status] = (counts[c.status] ?? 0) + 1;
    return { ...base, result: 'not scored (enabler)', score: null, max: null, coverage: null, status_counts: counts };
  }
  const credit = weights.status_credit;
  const unknowns = [], notApplicable = [], negative = [], sources = new Set();
  let applicable = 0, known = 0, earned = 0;
  const categories = [];
  for (const [id, cat] of Object.entries(cats)) {
    const crit = cat.criteria.map((cr) => {
      const caps = cr.capabilities.map((k) => ({ k, raw: company.capabilities[k], status: effectiveStatus(company.capabilities[k], registry) }));
      const live = caps.filter((c) => c.status !== 'not-applicable');
      const kn = live.filter((c) => c.status !== 'unknown');
      for (const c of caps) {
        if (c.status === 'blocked') negative.push(c.k);
        if (c.status !== 'unknown') for (const s of c.raw?.sources ?? []) if (!registry || registry.has(s)) sources.add(s);
      }
      const state = !live.length ? 'not-applicable' : !kn.length ? 'unknown' : 'known';
      if (state === 'not-applicable') notApplicable.push(...cr.capabilities);
      if (state === 'unknown') unknowns.push(...live.map((c) => c.k));
      return { id: cr.id, points: cr.points, capabilities: cr.capabilities, statuses: caps.map((c) => c.status), state,
        credit: state === 'known' ? Math.max(...kn.map((c) => credit[c.status] ?? 0)) : null };
    });
    const live = crit.filter((c) => c.state !== 'not-applicable');
    const pts = live.reduce((a, c) => a + c.points, 0);
    if (!pts) { categories.push({ id, weight: cat.weight, result: 'not applicable', criteria: crit }); continue; }
    let cKnown = 0, cEarned = 0;
    for (const c of live) {
      const w = (cat.weight * c.points) / pts; // category weight spread over its applicable criteria by points
      c.weight = round(w, 2);
      if (c.state === 'known') { cKnown += w; cEarned += w * c.credit; }
    }
    applicable += cat.weight; known += cKnown; earned += cEarned;
    categories.push({ id, weight: cat.weight, score: cKnown ? round((100 * cEarned) / cKnown) : null,
      coverage: round(cKnown / cat.weight, 3), criteria: crit });
  }
  const coverage = applicable ? known / applicable : 0;
  const enough = coverage >= weights.min_coverage;
  return {
    ...base,
    result: enough ? 'scored' : 'insufficient evidence',
    score: enough ? round((100 * earned) / known) : null,
    max: 100,
    coverage: round(coverage, 3),
    // Bounds if every unknown later turned out absent (low) or fully public (high).
    range: applicable ? { low: round((100 * earned) / applicable), high: round((100 * (earned + applicable - known)) / applicable) } : null,
    categories,
    unknowns: [...new Set(unknowns)],
    not_applicable: [...new Set(notApplicable)],
    negative_signals: [...new Set(negative)],
    sources: [...sources].sort(),
  };
}

function loadRegistry() {
  const m = new Map();
  const dir = join(ROOT, 'datasets/evidence');
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    for (const s of JSON.parse(readFileSync(join(dir, f), 'utf8')).sources) m.set(s.id, { verified: s.verified === true, url: s.url });
  }
  return m;
}

export function run() {
  const weights = JSON.parse(readFileSync(join(ROOT, 'agent-readiness-index/weights.json'), 'utf8'));
  checkWeights(weights);
  const registry = loadRegistry();
  const dir = join(ROOT, 'datasets/companies');
  const companies = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
  const scores = companies.map((c) => scoreCompany(c, weights, registry));
  const out = {
    index: 'Agent Readiness Index', version: weights.version,
    as_of: companies.map((c) => c.as_of).sort().at(-1),
    method: weights.method, min_coverage: weights.min_coverage,
    caution: 'Scores depend on how much public evidence was found and are not rankings of quality. Unknown capabilities are excluded and reported as coverage. Codemind and InstaWebsite are self-assessed (conflict of interest).',
    scores,
  };
  writeFileSync(join(ROOT, 'datasets/ari-scores.json'), JSON.stringify(out, null, 2) + '\n');
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { scores } = run();
  for (const s of scores) console.log(`${s.slug.padEnd(14)} ${s.profile.padEnd(17)} ${s.score === null ? s.result : `${s.score}/100`}${s.coverage === null ? '' : `  coverage ${Math.round(s.coverage * 100)}%`}`);
}
