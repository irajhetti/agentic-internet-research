// Append-only JSONL audit log with a SHA-256 hash chain.
// Each entry's hash covers the previous entry's hash, so editing, inserting, deleting or
// reordering any earlier line breaks verification. Truncating the tail is NOT detectable from
// the file alone: publish or store the head hash elsewhere to detect that.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { sha256 } from './util.mjs';

const GENESIS = '0'.repeat(64);
const FIELDS = 'actor,data,hash,prev,seq,ts,type'; // a line with any other field fails verification
const entryHash = (e) => sha256(JSON.stringify([e.seq, e.ts, e.type, e.actor, e.data, e.prev]));

export class AuditLog {
  constructor(path, now = Date.now) {
    this.path = path;
    this.now = now;
    const result = existsSync(path) ? verifyAuditFile(path) : { ok: true, entries: 0, head: GENESIS };
    if (!result.ok) throw new Error(`Audit log ${path} failed verification: ${result.error}`);
    this.seq = result.entries;
    this.head = result.head;
  }

  append(type, actor, data = {}) {
    const entry = { seq: this.seq + 1, ts: new Date(this.now()).toISOString(), type, actor, data, prev: this.head };
    entry.hash = entryHash(entry);
    appendFileSync(this.path, JSON.stringify(entry) + '\n', { mode: 0o600 });
    this.seq = entry.seq;
    this.head = entry.hash;
    return entry;
  }
}

export function verifyAuditFile(path) {
  const lines = readFileSync(path, 'utf8').split('\n').filter(Boolean);
  let prev = GENESIS;
  for (let i = 0; i < lines.length; i++) {
    let e;
    try {
      e = JSON.parse(lines[i]);
    } catch {
      return { ok: false, entries: i, line: i + 1, error: `line ${i + 1} is not valid JSON` };
    }
    if (!e || typeof e !== 'object' || Object.keys(e).sort().join() !== FIELDS)
      return { ok: false, entries: i, line: i + 1, error: `line ${i + 1} has unexpected fields` };
    if (e.seq !== i + 1) return { ok: false, entries: i, line: i + 1, error: `line ${i + 1} has seq ${e.seq}, expected ${i + 1}` };
    if (e.prev !== prev) return { ok: false, entries: i, line: i + 1, error: `line ${i + 1} does not link to the previous entry` };
    if (e.hash !== entryHash(e)) return { ok: false, entries: i, line: i + 1, error: `line ${i + 1} hash mismatch (content changed)` };
    prev = e.hash;
  }
  return { ok: true, entries: lines.length, head: prev };
}

// CLI: node src/audit.mjs verify <path-to-audit.jsonl>
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [cmd, file] = process.argv.slice(2);
  if (cmd !== 'verify' || !file) {
    console.error('Usage: node src/audit.mjs verify <audit.jsonl>');
    process.exit(2);
  }
  const r = verifyAuditFile(file);
  console.log(r.ok ? `OK: ${r.entries} entries, head ${r.head}` : `FAIL: ${r.error}`);
  process.exit(r.ok ? 0 : 1);
}
