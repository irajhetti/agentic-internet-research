#!/usr/bin/env node
// `npm test`: run node:test over every component that exists yet, then validate the real datasets.
// Components may not exist (or have no tests) yet, so missing directories are skipped, not errors.
import { readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['scanner/test', 'reference-implementation/test', 'agent-readiness-index', 'agent-trust-infrastructure/tests', 'tests'];
const TEST_FILE = /(\.test|[-_]test)\.[cm]?js$|^test-.+\.[cm]?js$/;

function find(dir) {
  return readdirSync(dir).sort().flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return n === 'fixtures' || n === 'node_modules' ? [] : find(p);
    return TEST_FILE.test(n) ? [p] : [];
  });
}

const files = DIRS.map((d) => join(root, d)).filter(existsSync).flatMap(find);
let failed = false;
if (files.length) {
  const r = spawnSync(process.execPath, ['--test', ...files], { stdio: 'inherit', cwd: root });
  failed = r.status !== 0;
} else {
  console.log('No test files found yet.');
}
const v = spawnSync(process.execPath, [join(root, 'tests', 'validate-datasets.mjs')], { stdio: 'inherit', cwd: root });
process.exit(failed || v.status !== 0 ? 1 : 0);
