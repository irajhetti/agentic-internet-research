// Batch scanning: sites on the same host run one after another; different hosts run concurrently.
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { scan, toUrl, CATEGORIES } from './scan.mjs';

export const readList = async (file) => (await readFile(file, 'utf8')).split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));

const csv = (v) => {
  const s = String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&"); // stop spreadsheet formula injection (OWASP list)
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function batch(targets, { out, concurrency = 4, onResult = () => {}, ...scanOptions }) {
  await mkdir(out, { recursive: true });
  // Group by server, not spelling: example.com., www.example.com and example.com run one after another, never at once.
  const byHost = new Map(); const seen = new Set(); const dupes = [];
  for (const t of targets) {
    let host = t; let key = t;
    try { const u = new URL(toUrl(t)); u.hostname = u.hostname.replace(/\.$/, ''); host = u.host; key = u.href; } catch { /* scan() reports it */ }
    if (seen.has(key)) { dupes.push(t); continue; }
    seen.add(key);
    const group = host.replace(/^www\./, '');
    if (!byHost.has(group)) byHost.set(group, []);
    byHost.get(group).push([t, host]);
  }
  const failed = (target, error) => ({ target, ok: false, file: '', site_origin: '', requests_made: 0, ...Object.fromEntries(Object.keys(CATEGORIES).map((k) => [k, ''])), error });
  const queue = [...byHost.entries()];
  const rows = []; const used = new Set();
  async function worker() {
    for (let item; (item = queue.shift());) {
      for (const [target, host] of item[1]) {
        let row;
        try {
          const report = await scan(target, scanOptions);
          let name = host.replace(/[^a-z0-9.-]/gi, '_');
          for (let i = 2; used.has(name); i++) name = `${host.replace(/[^a-z0-9.-]/gi, '_')}-${i}`;
          used.add(name);
          await writeFile(join(out, `${name}.json`), JSON.stringify(report, null, 2));
          row = { target, ok: true, file: `${name}.json`, site_origin: report.site_origin, requests_made: report.requests_made,
            ...Object.fromEntries(Object.entries(report.indicators).map(([k, v]) => [k, v.indicator])), error: '' };
        } catch (e) {
          row = failed(target, e.message);
        }
        rows.push(row); onResult(row);
      }
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, Math.min(concurrency, 16)) }, worker));
  for (const target of dupes) {
    const row = failed(target, 'duplicate target, skipped'); rows.push(row); onResult(row);
  }
  const cols = ['target', 'ok', 'file', 'site_origin', 'requests_made', ...Object.keys(CATEGORIES), 'error'];
  await writeFile(join(out, 'summary.csv'), [cols.join(','), ...rows.map((r) => cols.map((c) => csv(r[c])).join(','))].join('\n') + '\n');
  await writeFile(join(out, 'summary.jsonl'), rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
  return rows;
}
