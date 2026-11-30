#!/usr/bin/env node
import { writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { scan } from '../src/scan.mjs';
import { toMarkdown, toHtml } from '../src/render.mjs';
import { batch, readList } from '../src/batch.mjs';
import { createServer } from '../src/serve.mjs';
import { DEFAULTS } from '../src/net.mjs';

const USAGE = `Usage:
  ari-scan <url> [--format json|md|html] [--out FILE] [--delay MS]
  ari-scan batch <list.txt> --out DIR [--concurrency 4] [--delay MS]
  ari-scan serve [--port 8787]
Options:
  --delay MS        Pause between requests to one host (minimum and default 1000)
  --allow-private   Permit private/loopback targets (testing against local fixtures only)`;

let args;
try {
  args = parseArgs({ allowPositionals: true, options: {
    format: { type: 'string', default: 'json' }, out: { type: 'string' }, delay: { type: 'string' },
    concurrency: { type: 'string', default: '4' }, port: { type: 'string', default: '8787' },
    'allow-private': { type: 'boolean', default: false }, help: { type: 'boolean', short: 'h' },
  } });
} catch (e) { console.error(`${e.message}\n\n${USAGE}`); process.exit(2); }
const { values: v, positionals: [cmd, arg] } = args;
if (v.help || !cmd) { console.log(USAGE); process.exit(cmd || v.help ? 0 : 2); }

const scanOptions = { allowPrivate: v['allow-private'], delayMs: Math.max(DEFAULTS.delayMs, Number(v.delay) || 0) };

try {
  if (cmd === 'serve') {
    const server = createServer({ delayMs: scanOptions.delayMs });
    server.listen(Number(v.port), '127.0.0.1', () => console.log(`ARI scanner UI on http://127.0.0.1:${server.address().port}/`));
  } else if (cmd === 'batch') {
    if (!arg || !v.out) { console.error(USAGE); process.exit(2); }
    const rows = await batch(await readList(arg), { ...scanOptions, out: v.out, concurrency: Number(v.concurrency) || 4,
      onResult: (r) => console.error(`${r.ok ? 'ok   ' : 'FAIL '} ${r.target}${r.error ? `: ${r.error}` : ''}`) });
    console.error(`${rows.filter((r) => r.ok).length}/${rows.length} scanned; results in ${v.out}`);
  } else {
    const target = cmd === 'scan' ? arg : cmd;
    const render = { json: (r) => JSON.stringify(r, null, 2) + '\n', md: toMarkdown, html: toHtml }[v.format];
    if (!render || !target) { console.error(USAGE); process.exit(2); }
    const text = render(await scan(target, scanOptions));
    if (v.out) await writeFile(v.out, text); else process.stdout.write(text);
  }
} catch (e) {
  console.error(`ari-scan: ${e.message}`);
  process.exit(1);
}
