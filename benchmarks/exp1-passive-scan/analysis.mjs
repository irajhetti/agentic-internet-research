#!/usr/bin/env node
// Experiment 1 analysis: aggregates ari-scan batch output into results.jsonl (one trial per site) and summary.json.
// Zero dependencies. Usage: node analysis.mjs [resultsDir]   (run from this directory; default resultsDir = results)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const resultsDir = join(here, process.argv[2] ?? 'results');
const read = (f) => readFileSync(join(here, f), 'utf8');

// targets.csv: domain,company,group,sector,profile,region,reason_chosen (quoted fields allowed)
const parseCsvLine = (line) => {
  const out = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
    else if (ch === '"') q = true; else if (ch === ',') { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur); return out;
};
assert.deepEqual(parseCsvLine('a,"b, c",d'), ['a', 'b, c', 'd']);
const [head, ...rows] = read('targets.csv').trim().split(/\r?\n/);
const cols = head.split(',');
const targets = rows.map((l) => Object.fromEntries(parseCsvLine(l).map((v, i) => [cols[i], v])));

const batchRows = readFileSync(join(resultsDir, 'summary.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const byTarget = new Map(batchRows.map((r) => [r.target, r]));
const run = existsSync(join(here, 'run.json')) ? JSON.parse(read('run.json')) : {};

const HOME = ['html.title', 'html.meta_description', 'html.canonical', 'html.lang', 'html.open_graph'];
const AGENT_ENDPOINTS = ['wk.ucp', 'wk.agent_card', 'wk.agent_json', 'wk.mcp', 'wk.api_catalog', 'wk.ai_plugin'];
const IDENTITY = ['wk.openid_configuration', 'wk.oauth_authorization_server', 'wk.oauth_protected_resource'];
const SIMPLE = ['robots.present', 'sitemap.present', 'llms_txt.present', 'llms_full_txt.present', 'robots.content_signal',
  'jsonld.present', 'jsonld.organization', 'jsonld.website', 'jsonld.offer_price', 'jsonld.offer_availability',
  'jsonld.search_action', 'jsonld.transaction_action', 'jsonld.opening_hours', 'jsonld.payment_accepted', 'jsonld.contact_point',
  'jsonld.same_as', 'microdata.present', 'contact.channels', 'openapi.present', ...AGENT_ENDPOINTS, ...IDENTITY,
  'wk.http_message_signatures', 'wk.security_txt', 'ucp.payment', ...HOME];
const known = (s) => s === 'observed' || s === 'not-observed';
const combine = (states) => (states.includes('observed') ? 'observed' : states.some(known) ? 'not-observed' : states.includes('blocked') ? 'blocked' : 'unknown');
assert.equal(combine(['unknown', 'not-observed']), 'not-observed');
assert.equal(combine(['not-observed', 'observed']), 'observed');

// Access status of a site, from the scanner's own findings (its reasons are recorded verbatim).
function accessStatus(f) {
  const home = f['homepage.access']; const robots = f['robots.present'];
  if (home.state === 'observed') return 'read';
  const blocked = [home, robots].find((x) => x.state === 'blocked');
  if (blocked) return /challenge|denial text/i.test(blocked.reason ?? '') ? 'blocked-challenge' : 'blocked-http';
  if (/disallowed by robots|robots\.txt disallows/i.test(home.reason ?? '')) return 'disallowed-by-robots';
  return 'unreadable';
}

function siteMetrics(report) {
  const f = Object.fromEntries(report.findings.map((x) => [x.id, x]));
  const m = {};
  for (const id of SIMPLE) m[id] = f[id]?.state ?? 'unknown';
  m.access = accessStatus(f);
  const types = f['jsonld.present']?.data?.types ?? [];
  m['jsonld.product'] = known(m['jsonld.present']) ? (types.includes('Product') ? 'observed' : 'not-observed') : m['jsonld.present'];
  m['jsonld.offer'] = known(m['jsonld.present']) ? (types.some((t) => t === 'Offer' || t === 'AggregateOffer') ? 'observed' : 'not-observed') : m['jsonld.present'];
  m.any_agent_endpoint = combine(AGENT_ENDPOINTS.map((id) => m[id]));
  m.any_identity_metadata = combine(IDENTITY.map((id) => m[id]));
  m.any_blocked_response = report.findings.some((x) => x.state === 'blocked') ? 'observed' : 'not-observed';
  const ai = f['robots.ai_agents'];
  m.ai_agents = ai?.state === 'observed' ? {
    disallowed_root: Object.entries(ai.data).filter(([, a]) => !a.root_allowed).map(([n]) => n),
    disallowed_root_user_or_search: Object.entries(ai.data).filter(([, a]) => a.kind !== 'training' && !a.root_allowed).map(([n]) => n),
    deep_path_blocked_user_or_search: Object.entries(ai.data).filter(([, a]) => a.kind !== 'training' && a.root_allowed && a.paths_allowed.length < 4).map(([n]) => n),
    named_in_robots: Object.entries(ai.data).filter(([, a]) => a.group === 'specific').map(([n]) => n),
    score: ai.score,
  } : null;
  m.jsonld_types = types;
  m.llms_txt = f['llms_txt.present']?.data ?? null;
  return m;
}

const isoDuration = (r) => {
  const t0 = r.requests?.[0]?.at; if (!t0) return null;
  return Math.max(0, Math.round((Date.parse(r.scanned_at) - Date.parse(t0)) / 100) / 10);
};

const trials = []; const sites = [];
for (const t of targets) {
  const row = byTarget.get(t.domain);
  const report = row?.ok ? JSON.parse(readFileSync(join(resultsDir, row.file), 'utf8')) : null;
  const m = report ? siteMetrics(report) : null;
  const outcome = !report ? 'failure' : m.access === 'read' ? 'success' : 'partial';
  const failure_reason = !report ? (row ? row.error || 'scan failed' : 'not in batch output')
    : outcome === 'partial' ? `${m.access}: ${report.findings.find((x) => x.id === 'homepage.access').observation}`.slice(0, 300) : null;
  trials.push({
    timestamp: report?.scanned_at ?? run.end_utc ?? new Date().toISOString(),
    agent: `ari-scan ${report?.scanner?.version ?? run.scanner_version ?? ''}`.trim(),
    model: null,
    target: t.domain,
    access_method: 'passive unauthenticated HTTPS GET, robots.txt obeyed, honest User-Agent, max 20 requests per site, >=1 s between requests to a host',
    permissions: ['public-web', 'no-account', 'no-javascript'],
    task_id: 'passive-readiness-scan',
    outcome,
    failure_reason,
    duration_s: report ? isoDuration(report) : null,
    cost_gbp: 0,
    evidence_path: report ? `benchmarks/exp1-passive-scan/results/${row.file}` : null,
    company: t.company, group: t.group, sector: t.sector, profile: t.profile, region: t.region,
    site_origin: report?.site_origin ?? null,
    requests_made: report?.requests_made ?? 0,
    indicators: report ? Object.fromEntries(Object.entries(report.indicators).map(([k, v]) => [k, { indicator: v.indicator, coverage: v.coverage }])) : null,
    signals: m,
  });
  sites.push({ t, m });
}

// Aggregation: for each signal, observed / assessed (state known) / total, per group and overall.
const GROUPS = {
  all_third_party: (s) => s.t.group !== 'self-assessment',
  businesses: (s) => s.t.group === 'company-file' || s.t.group === 'uk-chain',
  uk_chains: (s) => s.t.group === 'uk-chain',
  company_files: (s) => s.t.group === 'company-file',
  enablers: (s) => s.t.group === 'enabler',
  uk_region_businesses: (s) => (s.t.group === 'company-file' || s.t.group === 'uk-chain') && s.t.region === 'UK',
};
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : null);
function tally(list, key) {
  const states = list.map((s) => (s.m ? s.m[key] : 'unknown'));
  const observed = states.filter((x) => x === 'observed').length;
  const assessed = states.filter(known).length;
  return { observed, assessed, total: list.length, pct_of_assessed: pct(observed, assessed), pct_of_total: pct(observed, list.length) };
}
const METRICS = [...SIMPLE, 'jsonld.product', 'jsonld.offer', 'any_agent_endpoint', 'any_identity_metadata', 'any_blocked_response'];
const groupStats = {};
for (const [g, pred] of Object.entries(GROUPS)) {
  const list = sites.filter(pred);
  const access = {}; for (const s of list) { const a = s.m?.access ?? 'scan-error'; access[a] = (access[a] ?? 0) + 1; }
  const withRobots = list.filter((s) => s.m?.ai_agents);
  const perAgent = {};
  for (const s of withRobots) for (const n of s.m.ai_agents.disallowed_root) perAgent[n] = (perAgent[n] ?? 0) + 1;
  groupStats[g] = {
    sites: list.length,
    access,
    signals: Object.fromEntries(METRICS.map((k) => [k, tally(list, k)])),
    robots_ai_agents: {
      robots_rules_readable: withRobots.length,
      any_ai_agent_disallowed_root: withRobots.filter((s) => s.m.ai_agents.disallowed_root.length).length,
      user_or_search_agent_disallowed_root: withRobots.filter((s) => s.m.ai_agents.disallowed_root_user_or_search.length).length,
      user_or_search_agent_deep_paths_blocked: withRobots.filter((s) => s.m.ai_agents.deep_path_blocked_user_or_search.length).length,
      names_any_ai_agent: withRobots.filter((s) => s.m.ai_agents.named_in_robots.length).length,
      no_ai_rules_and_all_allowed: withRobots.filter((s) => !s.m.ai_agents.disallowed_root.length && !s.m.ai_agents.deep_path_blocked_user_or_search.length).length,
      disallowed_root_by_agent: Object.fromEntries(Object.entries(perAgent).sort((a, b) => b[1] - a[1])),
    },
  };
}
const observedSites = (key) => sites.filter((s) => s.m?.[key] === 'observed').map((s) => s.t.domain);

const outcomes = { success: 0, partial: 0, failure: 0, 'not-attempted': 0 };
for (const t of trials) outcomes[t.outcome]++;
const summary = {
  experiment_id: 'exp1-passive-scan',
  title: 'Experiment 1: passive agent-readiness scan of public business websites',
  as_of: (run.end_utc ?? new Date().toISOString()).slice(0, 10),
  trials: trials.length,
  outcomes,
  notes: 'Outcome describes the scan, not the site: success = homepage read; partial = scan ran but robots.txt or the homepage was blocked, challenged or unreadable, so most signals are unknown; failure = scanner error. Percentages are given both of sites where the signal could be determined (assessed) and of all sites in the group (total). Passive, homepage-only, one point in time. Not an ARI score.',
  run,
  groups: groupStats,
  observed_sites: Object.fromEntries(['llms_txt.present', 'llms_full_txt.present', 'jsonld.product', 'jsonld.offer_price', 'jsonld.transaction_action',
    ...AGENT_ENDPOINTS, ...IDENTITY, 'wk.http_message_signatures', 'robots.content_signal', 'openapi.present'].map((k) => [k, observedSites(k)])),
  self_assessment: Object.fromEntries(sites.filter((s) => s.t.group === 'self-assessment').map((s) => [s.t.domain, s.m && {
    access: s.m.access, ...Object.fromEntries(METRICS.map((k) => [k, s.m[k]])), ai_agents_disallowed_root: s.m.ai_agents?.disallowed_root ?? null }])),
};

// Sensitivity pass (README, "www sensitivity"): partial apex scans re-run on the www host. Reported apart; not trials.
const wwwDir = join(here, 'results-www');
if (existsSync(join(wwwDir, 'summary.jsonl'))) {
  const per = {};
  for (const r of readFileSync(join(wwwDir, 'summary.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))) {
    const rep = r.ok ? JSON.parse(readFileSync(join(wwwDir, r.file), 'utf8')) : null;
    const m = rep && siteMetrics(rep);
    per[r.target] = m ? { access: m.access, site_origin: rep.site_origin, ...Object.fromEntries(['llms_txt.present', 'jsonld.organization', 'jsonld.product',
      'jsonld.offer_price', 'any_agent_endpoint', 'wk.http_message_signatures', 'robots.content_signal'].map((k) => [k, m[k]])),
      ai_agents_disallowed_root: m.ai_agents?.disallowed_root ?? null } : { access: 'scan-error', error: r.error };
  }
  const access = {}; for (const v of Object.values(per)) access[v.access] = (access[v.access] ?? 0) + 1;
  summary.www_sensitivity = { scanned: Object.keys(per).length, access, sites: per,
    note: 'Sites whose primary (apex) scan was partial and whose final origin was not already www, re-scanned at www.<domain> with the same scanner and settings. Not counted as trials.' };
}

writeFileSync(join(here, 'results.jsonl'), trials.map((t) => JSON.stringify(t)).join('\n') + '\n');
writeFileSync(join(here, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
const b = groupStats.businesses; const s = b.signals;
console.log(`${trials.length} trials: ${JSON.stringify(outcomes)}`);
console.log(`businesses (${b.sites}): access ${JSON.stringify(b.access)}`);
for (const k of ['jsonld.organization', 'jsonld.product', 'jsonld.offer_price', 'llms_txt.present', 'any_agent_endpoint', 'wk.http_message_signatures', 'any_identity_metadata', 'robots.content_signal'])
  console.log(`  ${k}: ${s[k].observed}/${s[k].assessed} assessed (${s[k].pct_of_assessed}%), ${s[k].pct_of_total}% of all`);
console.log(`  robots AI: ${JSON.stringify(b.robots_ai_agents)}`);
