#!/usr/bin/env node
// Zero-dependency dataset validator: a small JSON Schema subset plus cross-file checks.
// Usage: node tests/validate-datasets.mjs [repo-root]   (exit 1 on any error)
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, basename, relative, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { urlKey } from '../scripts/build-refs.mjs';

export const CAPABILITIES = [
  'agent_product_discovery', 'authorised_browser_automation', 'public_api', 'partner_api',
  'realtime_price_stock', 'agent_identity_verification', 'delegated_authentication', 'automated_checkout',
  'agent_payments', 'listing_management', 'order_tracking', 'returns_refunds_support', 'published_agent_policy',
];

const ANNOTATIONS = new Set(['$schema', '$id', 'title', 'description', '$defs', 'examples', '$comment']);
const SUPPORTED = new Set(['type', 'enum', 'const', 'pattern', 'minLength', 'minimum', 'minItems', 'uniqueItems',
  'items', 'properties', 'required', 'additionalProperties', '$ref']);

function typeOf(v) {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  if (typeof v === 'number') return Number.isInteger(v) ? 'integer' : 'number';
  return typeof v;
}

/** Validate `value` against the supported JSON Schema subset. Returns an array of error strings. */
export function validateSchema(value, schema, root = schema, path = '$') {
  for (const k of Object.keys(schema)) {
    if (!SUPPORTED.has(k) && !ANNOTATIONS.has(k)) throw new Error(`schema keyword "${k}" is not supported by validate-datasets.mjs`);
  }
  if (schema.$ref) {
    if (!schema.$ref.startsWith('#/')) throw new Error(`only local $ref is supported: ${schema.$ref}`);
    const target = schema.$ref.slice(2).split('/').reduce((o, p) => o?.[p], root);
    if (!target) throw new Error(`unresolved $ref ${schema.$ref}`);
    return validateSchema(value, target, root, path);
  }
  const errs = [];
  const t = typeOf(value);
  if (schema.type) {
    const types = [].concat(schema.type);
    if (!types.includes(t) && !(t === 'integer' && types.includes('number'))) {
      return [`${path}: expected ${types.join(' or ')}, got ${t}`];
    }
  }
  if (schema.enum && !schema.enum.some((e) => e === value)) errs.push(`${path}: ${JSON.stringify(value)} is not one of ${schema.enum.join(', ')}`);
  if ('const' in schema && schema.const !== value) errs.push(`${path}: must equal ${JSON.stringify(schema.const)}`);
  if (t === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) errs.push(`${path}: must not be empty`);
    if (schema.pattern && !new RegExp(schema.pattern, 'u').test(value)) errs.push(`${path}: ${JSON.stringify(value)} does not match ${schema.pattern}`);
  }
  if ((t === 'number' || t === 'integer') && schema.minimum !== undefined && value < schema.minimum) errs.push(`${path}: must be >= ${schema.minimum}`);
  if (t === 'array') {
    if (schema.minItems !== undefined && value.length < schema.minItems) errs.push(`${path}: needs at least ${schema.minItems} item(s)`);
    if (schema.uniqueItems && new Set(value.map((v) => JSON.stringify(v))).size !== value.length) errs.push(`${path}: items must be unique`);
    if (schema.items) value.forEach((v, i) => errs.push(...validateSchema(v, schema.items, root, `${path}[${i}]`)));
  }
  if (t === 'object') {
    for (const r of schema.required ?? []) if (!Object.hasOwn(value, r)) errs.push(`${path}: missing required property "${r}"`);
    for (const [k, v] of Object.entries(value)) {
      if (Object.hasOwn(schema.properties ?? {}, k)) errs.push(...validateSchema(v, schema.properties[k], root, `${path}.${k}`));
      else if (schema.additionalProperties === false) errs.push(`${path}: unexpected property "${k}"`);
      else if (typeof schema.additionalProperties === 'object') errs.push(...validateSchema(v, schema.additionalProperties, root, `${path}.${k}`));
    }
  }
  return errs;
}

/** True when s is a real calendar date YYYY-MM-DD. */
export function isCalendarDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

const NO_SOURCE_NEEDED = new Set(['unknown', 'not-found', 'not-applicable']);
const listJson = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => join(dir, f)) : []);

/** Validate every dataset under `root`. Returns { errors: string[], stats }. */
export function validateRepo(root) {
  const schemaDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'datasets', 'schema');
  const schema = (n) => JSON.parse(readFileSync(join(schemaDir, n), 'utf8'));
  const S = { evidence: schema('evidence-registry.schema.json'), company: schema('company.schema.json'),
    trial: schema('benchmark-trial.schema.json'), summary: schema('benchmark-summary.schema.json') };
  const errors = [];
  const rel = (f) => relative(root, f);
  // Allow one day of clock/time-zone slack for "accessed today".
  const latest = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  const load = (f) => {
    try { return JSON.parse(readFileSync(f, 'utf8')); } catch (e) { errors.push(`${rel(f)}: invalid JSON (${e.message})`); return undefined; }
  };
  const checkDate = (f, where, s, { notFuture = false } = {}) => {
    if (!isCalendarDate(s)) return errors.push(`${rel(f)}: ${where} "${s}" is not a real calendar date`);
    if (notFuture && s > latest) errors.push(`${rel(f)}: ${where} "${s}" is in the future`);
  };

  const seen = new Map(); // id -> file
  const claimId = (f, id) => {
    if (seen.has(id)) errors.push(`${rel(f)}: duplicate id "${id}" (also in ${rel(seen.get(id))})`);
    else seen.set(id, f);
  };
  const sourceIds = new Set();
  const urlOf = new Map(); // source id -> URL key, so aliases of one URL count once
  const verifiedUrls = new Set();
  const evidence = [];
  for (const f of listJson(join(root, 'datasets', 'evidence'))) {
    const doc = load(f);
    if (doc === undefined) continue;
    const errs = validateSchema(doc, S.evidence);
    errors.push(...errs.map((e) => `${rel(f)}: ${e}`));
    if (errs.length) continue;
    evidence.push([f, doc]);
    if (doc.topic !== basename(f, '.json')) errors.push(`${rel(f)}: topic "${doc.topic}" must match the file name`);
    checkDate(f, 'as_of', doc.as_of);
    for (const s of doc.sources) {
      claimId(f, s.id);
      sourceIds.add(s.id);
      urlOf.set(s.id, urlKey(s.url));
      if (s.verified) verifiedUrls.add(urlKey(s.url));
      checkDate(f, `source ${s.id} accessed`, s.accessed, { notFuture: true });
      if (/^\d{4}-\d{2}-\d{2}$/.test(s.published)) checkDate(f, `source ${s.id} published`, s.published);
    }
    for (const c of doc.claims) {
      claimId(f, c.id);
      checkDate(f, `claim ${c.id} as_of`, c.as_of);
      if (!c.id.startsWith(`clm-${doc.topic}-`)) errors.push(`${rel(f)}: claim id "${c.id}" must start with "clm-${doc.topic}-"`);
      if (c.status === 'verified-multiple' && c.sources.length < 2) errors.push(`${rel(f)}: claim ${c.id} is verified-multiple but cites ${c.sources.length} source(s)`);
      if (c.status !== 'unverified' && c.sources.length === 0) errors.push(`${rel(f)}: claim ${c.id} has status "${c.status}" but cites no sources`);
    }
  }
  for (const [f, doc] of evidence) {
    for (const c of doc.claims) for (const id of c.sources) {
      if (!sourceIds.has(id)) errors.push(`${rel(f)}: claim ${c.id} cites unknown source "${id}"`);
    }
    for (const c of doc.claims) {
      const need = { 'verified-single': 1, 'verified-multiple': 2 }[c.status];
      const got = new Set(c.sources.map((id) => urlOf.get(id)).filter((k) => verifiedUrls.has(k))).size;
      if (need && got < need) errors.push(`${rel(f)}: claim ${c.id} is ${c.status} but cites ${got} verified source(s)`);
    }
  }

  const companies = listJson(join(root, 'datasets', 'companies'));
  for (const f of companies) {
    const doc = load(f);
    if (doc === undefined) continue;
    const errs = validateSchema(doc, S.company);
    errors.push(...errs.map((e) => `${rel(f)}: ${e}`));
    if (errs.length) continue;
    if (doc.slug !== basename(f, '.json')) errors.push(`${rel(f)}: slug "${doc.slug}" must match the file name`);
    checkDate(f, 'as_of', doc.as_of);
    for (const [cap, v] of Object.entries(doc.capabilities)) {
      for (const id of v.sources) if (!sourceIds.has(id)) errors.push(`${rel(f)}: capability ${cap} cites unknown source "${id}"`);
      if (!NO_SOURCE_NEEDED.has(v.status) && v.sources.length === 0) errors.push(`${rel(f)}: capability ${cap} is "${v.status}" but cites no source`);
    }
  }

  let trials = 0;
  const benchDir = join(root, 'benchmarks');
  const experiments = existsSync(benchDir) ? readdirSync(benchDir).filter((d) => statSync(join(benchDir, d)).isDirectory()).sort() : [];
  for (const d of experiments) {
    const resultsFile = join(benchDir, d, 'results.jsonl');
    let lines = null;
    if (existsSync(resultsFile)) {
      lines = readFileSync(resultsFile, 'utf8').split('\n').filter((l) => l.trim());
      lines.forEach((l, i) => {
        let t;
        try { t = JSON.parse(l); } catch (e) { return errors.push(`${rel(resultsFile)}:${i + 1}: invalid JSON (${e.message})`); }
        errors.push(...validateSchema(t, S.trial).map((e) => `${rel(resultsFile)}:${i + 1}: ${e}`));
      });
      trials += lines.length;
    }
    const sf = join(benchDir, d, 'summary.json');
    if (!existsSync(sf)) continue;
    const sum = load(sf);
    if (sum === undefined) continue;
    const errs = validateSchema(sum, S.summary);
    errors.push(...errs.map((e) => `${rel(sf)}: ${e}`));
    if (errs.length) continue;
    if (sum.experiment_id !== d) errors.push(`${rel(sf)}: experiment_id "${sum.experiment_id}" must match the directory name`);
    if (lines && sum.trials !== lines.length) errors.push(`${rel(sf)}: trials is ${sum.trials} but results.jsonl has ${lines.length} line(s)`);
  }

  const claims = evidence.reduce((n, [, d]) => n + d.claims.length, 0);
  return { errors, stats: { evidenceFiles: evidence.length, sources: sourceIds.size, claims, companies: companies.length, experiments: experiments.length, trials } };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), '..'));
  const { errors, stats } = validateRepo(root);
  const summary = `${stats.evidenceFiles} evidence file(s), ${stats.sources} source(s), ${stats.claims} claim(s), ${stats.companies} company file(s), ${stats.experiments} experiment(s), ${stats.trials} trial(s)`;
  if (errors.length) {
    console.error(`Dataset validation FAILED with ${errors.length} error(s):`);
    for (const e of errors) console.error(`  - ${e}`);
    console.error(`Checked ${summary}.`);
    process.exit(1);
  }
  console.log(`Dataset validation passed: ${summary}.`);
}
