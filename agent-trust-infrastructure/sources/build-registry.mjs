// Merges the six stream registries into registry.json and prints the counts used in README.md.
// Usage: node agent-trust-infrastructure/sources/build-registry.mjs   (Node 20+, no dependencies)
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const dir = dirname(fileURLToPath(import.meta.url));
const streams = ['discover', 'history', 'payments', 'projA', 'projB', 'standards'];
const sources = [], claims = [], byUrl = new Map(), idAliases = {}, perStream = {};

for (const s of streams) {
  const d = JSON.parse(readFileSync(join(dir, `${s}.json`), 'utf8'));
  perStream[s] = { sources: d.sources.length, claims: d.claims.length };
  for (const src of d.sources) {
    const kept = byUrl.get(src.url);
    if (kept) {
      idAliases[src.id] = kept.id;
      kept.verified ||= src.verified; // verified if any stream fetched and checked it
      continue;
    }
    const copy = { ...src };
    byUrl.set(src.url, copy);
    sources.push(copy);
  }
  claims.push(...d.claims);
}

// Self-checks: ids unique and prefixed, every claim reference resolves.
const known = new Set([...sources.map((s) => s.id), ...Object.keys(idAliases)]);
assert.equal(new Set(claims.map((c) => c.id)).size, claims.length, 'duplicate claim id');
assert.equal(known.size, sources.length + Object.keys(idAliases).length, 'duplicate source id');
assert.ok(sources.every((s) => s.id.startsWith('src-ati-')), 'source id prefix');
assert.ok(claims.every((c) => c.id.startsWith('clm-ati-')), 'claim id prefix');
const dangling = claims.flatMap((c) => c.sources.filter((r) => !known.has(r)));
assert.deepEqual(dangling, [], 'claim cites unknown source');

const registry = {
  topic: 'agent-trust-infrastructure',
  title: 'Agent trust infrastructure: merged evidence registry (independent of the main project registry)',
  as_of: '2026-11-30',
  merged_from: streams.map((s) => `sources/${s}.json`),
  dedupe_note:
    'Sources are deduplicated by exact URL. The first id seen (in merged_from order) is kept; later ids for the same URL are mapped in id_aliases so every claim reference still resolves. A merged source is verified if any stream verified it.',
  id_aliases: idAliases,
  sources,
  claims,
};
writeFileSync(join(dir, 'registry.json'), JSON.stringify(registry, null, 2) + '\n');

const count = (xs, k) => Object.entries(xs.reduce((m, x) => ((m[x[k]] = (m[x[k]] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);
const raw = Object.values(perStream).reduce((n, v) => n + v.sources, 0);
console.log(JSON.stringify({
  per_stream: perStream,
  source_records: raw,
  unique_sources: sources.length,
  id_aliases: Object.keys(idAliases).length,
  verified_unique: sources.filter((s) => s.verified).length,
  unverified_unique: sources.filter((s) => !s.verified).map((s) => s.id),
  claims: claims.length,
  claims_by_status: count(claims, 'status'),
  claims_by_classification: count(claims, 'classification'),
  sources_by_type: count(sources, 'source_type'),
}, null, 2));
