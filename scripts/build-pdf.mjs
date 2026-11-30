#!/usr/bin/env node
// Render research/working-paper.md to publications/working-paper.pdf (A4) with a local headless Chromium.
// Chromium is found via CHROME_PATH or ~/.cache/ms-playwright (chromium_headless_shell-*, then chromium-*/chrome-linux*/chrome);
// without one this skips.
// Usage: node scripts/build-pdf.mjs [repo-root] [out.pdf]
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createSite, paperParts, citationMeta, citationBlock, esc, SITE_URL } from './build-site.mjs';
import { mergeRegistry } from './build-refs.mjs';

export function findChrome(env = process.env) {
  if (env.CHROME_PATH) return existsSync(env.CHROME_PATH) ? env.CHROME_PATH : null;
  const base = join(homedir(), '.cache', 'ms-playwright');
  if (!existsSync(base)) return null;
  // Prefer the headless shell (full Chrome's --headless can hang under WSL), newest Playwright build first.
  const builds = (re) => readdirSync(base).filter((d) => re.test(d)).sort((a, b) => b.split('-').pop() - a.split('-').pop());
  const candidates = [
    ...builds(/^chromium_headless_shell-\d+$/).flatMap((d) => ['chrome-headless-shell-linux64', 'chrome-linux'].map((s) => join(base, d, s, s === 'chrome-linux' ? 'headless_shell' : 'chrome-headless-shell'))),
    ...builds(/^chromium-\d+$/).flatMap((d) => ['chrome-linux64', 'chrome-linux'].map((s) => join(base, d, s, 'chrome'))),
  ];
  return candidates.find((p) => existsSync(p)) ?? null;
}

const root = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), '..'));
const out = resolve(process.argv[3] ?? join(root, 'publications', 'working-paper.pdf'));
const site = createSite(root, null);
const meta = citationMeta(site);
// Links in the PDF point at the public site.
const parts = paperParts(site, mergeRegistry(root), SITE_URL);
const chrome = findChrome();
if (!parts) {
  console.log('pdf: skipped, research/working-paper.md does not exist yet.');
} else if (!chrome) {
  console.log('pdf: skipped, no Chromium found. Set CHROME_PATH or install one with `npx playwright install chromium`.');
} else {
  const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'site-src', 'site.css'), 'utf8');
  const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>${esc(meta.title)}</title><style>${css}</style></head>
<body><main class="prose" style="max-width:none">
<p class="status">Working paper — not peer-reviewed</p>
${parts.html.trimStart().startsWith('<h1') ? '' : `<h1>${esc(meta.title)}</h1>`}
<p>Iraj Hettiarachchige, Codemind Ltd · Version ${esc(meta.version)}${meta.date ? ` · ${esc(meta.date)}` : ''} · ${esc(SITE_URL)}paper/</p>
${parts.html}
${citationBlock(meta)}
<p>Licence: CC BY 4.0. Source and data: ${esc(SITE_URL)}</p>
</main></body></html>`;
  const tmp = mkdtempSync(join(tmpdir(), 'paper-pdf-'));
  try {
    const page = join(tmp, 'paper.html');
    writeFileSync(page, html);
    mkdirSync(dirname(out), { recursive: true });
    rmSync(out, { force: true });
    const args = ['--headless', '--disable-gpu', '--no-pdf-header-footer', `--user-data-dir=${join(tmp, 'profile')}`, `--print-to-pdf=${out}`, pathToFileURL(page).href];
    if (process.getuid?.() === 0) args.unshift('--no-sandbox'); // Chromium refuses to sandbox as root (CI containers).
    const r = spawnSync(chrome, args, { encoding: 'utf8', timeout: 90_000 });
    if (r.status !== 0 || !existsSync(out)) {
      console.error(`pdf: Chromium failed (exit ${r.status}).\n${r.stderr}`);
      process.exitCode = 1;
    } else {
      console.log(`pdf: wrote ${out}`);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
