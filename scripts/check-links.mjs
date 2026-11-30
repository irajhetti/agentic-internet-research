#!/usr/bin/env node
// Check every external URL in the evidence registry and the Markdown. Polite by design: honest User-Agent,
// robots.txt respected, at most one request per second per host. Never runs as part of `npm test`.
// Usage: node scripts/check-links.mjs [report.json]   (default tmp/link-report.json; exit 1 if any are broken)
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const UA_TOKEN = 'agentic-internet-research-linkcheck';
export const USER_AGENT = `${UA_TOKEN}/0.1 (+https://github.com/irajhetti/agentic-internet-research)`;
const SKIP_HOSTS = /^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|(.*\.)?example\.(com|org|net))$/i;

/** Parse robots.txt (RFC 9309) and return the rules of the group for `token`, else the `*` group. */
export function parseRobots(text, token = UA_TOKEN) {
  const groups = [];
  let cur = null;
  let lastWasAgent = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    const m = /^([a-z-]+)\s*:\s*(.*)$/i.exec(line);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const val = m[2].trim();
    if (key === 'user-agent') {
      if (!lastWasAgent) groups.push((cur = { agents: [], rules: [] }));
      cur.agents.push(val.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (cur && (key === 'allow' || key === 'disallow')) cur.rules.push({ allow: key === 'allow', path: val });
    }
  }
  const t = token.toLowerCase();
  const mine = groups.filter((g) => g.agents.some((a) => a !== '*' && t.startsWith(a)));
  const chosen = mine.length ? mine : groups.filter((g) => g.agents.includes('*'));
  return chosen.flatMap((g) => g.rules).filter((r) => r.path !== '');
}

const ruleRegex = (p) => new RegExp(`^${p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$')}`);

/** Longest matching rule wins; on a tie, allow. No matching rule means allowed. */
export function isAllowed(rules, pathAndQuery) {
  let best = null;
  for (const r of rules) {
    if (!ruleRegex(r.path).test(pathAndQuery)) continue;
    if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow)) best = r;
  }
  return !best || best.allow;
}

/** URLs with the files they appear in, from datasets/evidence/*.json and every Markdown file. */
export function extractUrls(root) {
  const found = new Map();
  const add = (url, file) => {
    url = url.replace(/[.,;:!?*_'"]+$/, '');
    let host;
    try { host = new URL(url).hostname; } catch { return; }
    if (SKIP_HOSTS.test(host)) return;
    if (!found.has(url)) found.set(url, new Set());
    found.get(url).add(relative(root, file));
  };
  const evDir = join(root, 'datasets', 'evidence');
  if (existsSync(evDir)) for (const f of readdirSync(evDir).filter((f) => f.endsWith('.json'))) {
    for (const s of JSON.parse(readFileSync(join(evDir, f), 'utf8')).sources ?? []) add(s.url, join(evDir, f));
  }
  const walk = (dir) => {
    for (const n of readdirSync(dir)) {
      if (['node_modules', 'docs', '.git', 'tmp'].includes(n)) continue;
      const p = join(dir, n);
      if (statSync(p).isDirectory()) walk(p);
      else if (n.endsWith('.md')) for (const m of readFileSync(p, 'utf8').matchAll(/https?:\/\/[^\s<>()"'`[\]{}|\\^]+/g)) add(m[0], p);
    }
  };
  walk(root);
  return found;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function request(url, method) {
  const res = await fetch(url, { method, redirect: 'follow', headers: { 'user-agent': USER_AGENT }, signal: AbortSignal.timeout(20_000) });
  await res.body?.cancel();
  return res.status;
}

/** Check URLs host by host. Each host gets one request per `delayMs`, robots.txt included. */
export async function checkUrls(urls, { delayMs = 1000, hostConcurrency = 6 } = {}) {
  const byHost = new Map();
  for (const u of urls) {
    const k = new URL(u).origin;
    if (!byHost.has(k)) byHost.set(k, []);
    byHost.get(k).push(u);
  }
  const results = [];
  const queue = [...byHost.entries()];
  async function host([origin, list]) {
    let rules;
    try {
      const res = await fetch(`${origin}/robots.txt`, { headers: { 'user-agent': USER_AGENT }, signal: AbortSignal.timeout(20_000) });
      const text = await res.text();
      // RFC 9309: 4xx means no restrictions; 5xx means assume everything is disallowed.
      rules = res.status >= 500 ? [{ allow: false, path: '/' }] : res.ok ? parseRobots(text) : [];
    } catch {
      rules = [{ allow: false, path: '/' }];
    }
    for (const url of list.sort()) {
      await sleep(delayMs);
      const u = new URL(url);
      if (!isAllowed(rules, u.pathname + u.search)) { results.push({ url, result: 'skipped-robots' }); continue; }
      let status = null;
      let error = null;
      try {
        status = await request(url, 'HEAD');
        // Many servers mishandle HEAD; confirm with GET before calling a link broken.
        if (status >= 400) { await sleep(delayMs); status = await request(url, 'GET'); }
      } catch (e) {
        error = e.cause?.code ?? e.name ?? String(e);
      }
      results.push({ url, result: status !== null && status < 400 ? 'ok' : 'broken', status, error });
    }
  }
  await Promise.all(Array.from({ length: Math.min(hostConcurrency, queue.length) }, async () => {
    while (queue.length) await host(queue.shift());
  }));
  return results.sort((a, b) => (a.url < b.url ? -1 : 1));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const out = resolve(process.argv[2] ?? join(root, 'tmp', 'link-report.json'));
  const found = extractUrls(root);
  console.log(`links: checking ${found.size} URL(s) as "${USER_AGENT}", one request per second per host...`);
  const results = await checkUrls([...found.keys()]);
  const pick = (r) => results.filter((x) => x.result === r).map((x) => ({ ...x, found_in: [...found.get(x.url)].sort() }));
  const report = { checked_at: new Date().toISOString(), user_agent: USER_AGENT, total: results.length,
    ok: results.filter((x) => x.result === 'ok').length, broken: pick('broken'), skipped_by_robots: pick('skipped-robots') };
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify(report, null, 2)}\n`);
  console.log(`links: ${report.ok} ok, ${report.broken.length} broken, ${report.skipped_by_robots.length} skipped by robots.txt -> ${out}`);
  process.exitCode = report.broken.length ? 1 : 0;
}
