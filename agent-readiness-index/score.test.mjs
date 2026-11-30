// Tests for the ARI scorer on synthetic companies. Run: node --test agent-readiness-index/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { scoreCompany, checkWeights } from './score.mjs';

const CAPS = ['agent_product_discovery', 'authorised_browser_automation', 'public_api', 'partner_api',
  'realtime_price_stock', 'agent_identity_verification', 'delegated_authentication', 'automated_checkout',
  'agent_payments', 'listing_management', 'order_tracking', 'returns_refunds_support', 'published_agent_policy'];

// Two categories: discovery (weight 60, one criterion) and access (weight 40, criteria worth 1 and 3 points).
const W = {
  status_credit: { 'public-production': 1, 'restricted-partnership': 0.5, 'pilot-beta': 0.5, announced: 0, 'not-found': 0, blocked: 0 },
  min_coverage: 0.5,
  profiles: {
    retailer: {
      discovery: { weight: 60, criteria: [{ id: 'd1', points: 1, capabilities: ['agent_product_discovery'] }] },
      access: { weight: 40, criteria: [
        { id: 'a1', points: 1, capabilities: ['partner_api'] },
        { id: 'a2', points: 3, capabilities: ['authorised_browser_automation'] },
      ] },
    },
  },
};

const company = (statuses, profile = 'retailer') => ({
  company: 'Synthetic', slug: 'synthetic', profile, as_of: '2026-11-30',
  capabilities: Object.fromEntries(CAPS.map((k) => [k, { status: statuses[k] ?? 'unknown', summary: '', sources: statuses[k] && statuses[k] !== 'unknown' ? ['src-ok'] : [] }])),
});

test('all known and public-production scores 100 with full coverage', () => {
  const r = scoreCompany(company({ agent_product_discovery: 'public-production', partner_api: 'public-production', authorised_browser_automation: 'public-production' }), W);
  assert.equal(r.result, 'scored');
  assert.equal(r.score, 100);
  assert.equal(r.coverage, 1);
});

test('partial statuses earn half; announced and not-found earn nothing', () => {
  const r = scoreCompany(company({ agent_product_discovery: 'pilot-beta', partner_api: 'announced', authorised_browser_automation: 'restricted-partnership' }), W);
  // 60*0.5 + 10*0 + 30*0.5 = 45
  assert.equal(r.score, 45);
  assert.equal(scoreCompany(company({ agent_product_discovery: 'not-found', partner_api: 'not-found', authorised_browser_automation: 'not-found' }), W).score, 0);
});

test('unknown is excluded from the denominator and lowers coverage', () => {
  const r = scoreCompany(company({ agent_product_discovery: 'public-production', partner_api: 'not-found' }), W);
  // known weight 60 + 10 = 70 of 100; earned 60
  assert.equal(r.coverage, 0.7);
  assert.equal(r.score, round(6000 / 70));
  assert.deepEqual(r.unknowns, ['authorised_browser_automation']);
  assert.deepEqual(r.range, { low: 60, high: 90 });
});

test('coverage below 50% gives insufficient evidence and no score', () => {
  const r = scoreCompany(company({ partner_api: 'public-production', authorised_browser_automation: 'public-production' }), W);
  assert.equal(r.coverage, 0.4);
  assert.equal(r.result, 'insufficient evidence');
  assert.equal(r.score, null);
  const none = scoreCompany(company({}), W);
  assert.equal(none.coverage, 0);
  assert.equal(none.score, null);
});

test('not-applicable is excluded and the remaining weight renormalised', () => {
  // Whole access category not applicable: discovery alone decides, coverage stays 100%.
  const r = scoreCompany(company({ agent_product_discovery: 'restricted-partnership', partner_api: 'not-applicable', authorised_browser_automation: 'not-applicable' }), W);
  assert.equal(r.score, 50);
  assert.equal(r.coverage, 1);
  assert.equal(r.categories.find((c) => c.id === 'access').result, 'not applicable');
  // One criterion not applicable: the category's 40 moves to the other criterion.
  const s = scoreCompany(company({ agent_product_discovery: 'not-found', partner_api: 'not-applicable', authorised_browser_automation: 'public-production' }), W);
  assert.equal(s.score, 40);
});

test('blocked earns nothing and is reported as a negative signal', () => {
  const r = scoreCompany(company({ agent_product_discovery: 'public-production', partner_api: 'not-found', authorised_browser_automation: 'blocked' }), W);
  assert.equal(r.score, 60);
  assert.deepEqual(r.negative_signals, ['authorised_browser_automation']);
});

test('a positive status without a verified registry source is treated as unknown', () => {
  const registry = new Map([['src-ok', { verified: false }]]);
  const r = scoreCompany(company({ agent_product_discovery: 'public-production', partner_api: 'not-found', authorised_browser_automation: 'not-found' }), W, registry);
  assert.deepEqual(r.unknowns, ['agent_product_discovery']);
  assert.equal(r.coverage, 0.4);
  assert.equal(r.score, null);
  // A negative finding still counts as known evidence, and its source is listed.
  assert.ok(r.sources.includes('src-ok'));
});

test('enabler profiles are not scored', () => {
  const r = scoreCompany(company({ agent_payments: 'pilot-beta' }, 'payments'), W);
  assert.equal(r.result, 'not scored (enabler)');
  assert.equal(r.score, null);
  assert.equal(r.status_counts['pilot-beta'], 1);
});

test('published weights.json is well formed: four profiles, eight categories, each summing to 100', () => {
  const w = JSON.parse(readFileSync(new URL('./weights.json', import.meta.url), 'utf8'));
  checkWeights(w);
  assert.deepEqual(Object.keys(w.profiles).sort(), ['local-business', 'marketplace', 'retailer', 'service-provider']);
  for (const p of Object.values(w.profiles)) assert.equal(Object.keys(p).length, 8);
  for (const p of Object.values(w.profiles)) for (const c of Object.values(p)) for (const cr of c.criteria) for (const k of cr.capabilities) assert.ok(CAPS.includes(k), k);
  assert.throws(() => checkWeights({ profiles: { x: { a: { weight: 99, criteria: [{ id: 'c', points: 1, capabilities: ['public_api'] }] } } } }), /sums to 99/);
});

function round(n) { return Math.round(n * 10) / 10; }
