// Shared helpers for the experiment scripts: run metadata and result writing.
import { writeFileSync } from 'node:fs';
import os from 'node:os';

export function meta(command) {
  return {
    run_at_utc: new Date().toISOString(),
    command,
    node: process.version,
    platform: `${os.platform()} ${os.release()} ${os.arch()}`,
    cpu: os.cpus()[0]?.model ?? 'unknown',
    cpu_count: os.cpus().length,
    prototype: 'oatp-prototype 0.1.0 (no runtime dependencies)',
    note: 'Synthetic, local only. In-process HTTPS stand-in and DNS stub; no network latency is included unless stated.',
  };
}

export function write(name, data) {
  const path = new URL(`results/${name}.json`, import.meta.url);
  writeFileSync(path, `${JSON.stringify(data, (k, v) => (typeof v === 'bigint' ? v.toString() : v), 2)}\n`);
  return path.pathname;
}

export const pct = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
export function summarise(samplesNs) {
  const s = [...samplesNs].sort((a, b) => a - b);
  const us = (x) => Math.round(x / 10) / 100; // ns -> µs, 2 dp
  const mean = s.reduce((a, b) => a + b, 0) / s.length;
  return { n: s.length, mean_us: us(mean), p50_us: us(pct(s, 50)), p95_us: us(pct(s, 95)), p99_us: us(pct(s, 99)), max_us: us(s.at(-1)) };
}

/** Small seeded PRNG (mulberry32) so populations are reproducible. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
