// The agent-trust stream registries are canonical in agent-trust-infrastructure/sources/;
// datasets/evidence/ati-*.json are copies so the main registry, refs and site include them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const STREAMS = ['discover', 'history', 'payments', 'projA', 'projB', 'standards'];
test('datasets/evidence/ati-*.json match agent-trust-infrastructure/sources', () => {
  for (const s of STREAMS) {
    const a = readFileSync(new URL(`../agent-trust-infrastructure/sources/${s}.json`, import.meta.url), 'utf8');
    const b = readFileSync(new URL(`../datasets/evidence/ati-${s.toLowerCase()}.json`, import.meta.url), 'utf8');
    assert.equal(b, a, `copy ati-${s.toLowerCase()}.json is stale: cp agent-trust-infrastructure/sources/${s}.json datasets/evidence/ati-${s.toLowerCase()}.json`);
  }
});
