// `node --test` from this directory finds this file, which loads every suite in ../tests in order.
import { readdirSync } from 'node:fs';

const dir = new URL('../tests/', import.meta.url);
for (const f of readdirSync(dir).filter((x) => x.endsWith('.test.mjs')).sort()) await import(new URL(f, dir));
