#!/usr/bin/env node
// Static site generator for GitHub Pages. Wipes and regenerates docs/ from the repository's Markdown and datasets.
// Usage: node scripts/build-site.mjs [repo-root] [out-dir]   (defaults: this repo, <root>/docs)
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { join, resolve, dirname, posix, relative, sep, isAbsolute } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Marked } from 'marked';
import { mergeRegistry } from './build-refs.mjs';
import { CAPABILITIES, validateRepo } from '../tests/validate-datasets.mjs';

export const SITE_URL = 'https://irajhetti.github.io/agentic-internet-research/';
export const REPO_URL = 'https://github.com/irajhetti/agentic-internet-research';
const SITE_NAME = 'Agentic Internet Research';
const STATUS = 'Working paper — not peer-reviewed';
const CC_BY = 'https://creativecommons.org/licenses/by/4.0/';
const PAPER_TITLE = 'The Agentic Internet: Open Your Business to AI Agents or Risk Becoming Invisible';
export const AUTHOR = { '@type': 'Person', name: 'Iraj Hettiarachchige', url: 'https://hetti.co.uk', affiliation: { '@type': 'Organization', name: 'Codemind Ltd' } };
const PROFILES = ['retailer', 'marketplace', 'local-business', 'service-provider', 'platform', 'payments', 'ai-platform'];
const SRC_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'site-src');
const IMAGE = /\.(png|jpe?g|gif|svg|webp|avif)$/i;

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const slugify = (s) => String(s).toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z0-9#]+;/g, '')
  .normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
const CAP_LABELS = {
  agent_product_discovery: 'Agent product discovery', authorised_browser_automation: 'Authorised browser automation', public_api: 'Public API',
  partner_api: 'Partner API', realtime_price_stock: 'Real-time price and stock', agent_identity_verification: 'Agent identity verification',
  delegated_authentication: 'Delegated authentication', automated_checkout: 'Automated checkout', agent_payments: 'Agent payments',
  listing_management: 'Listing management', order_tracking: 'Order tracking', returns_refunds_support: 'Returns and refunds support',
  published_agent_policy: 'Published agent policy',
};
/** Dataset URLs go into href only if http(s); anything else is shown as text. */
export const safeUrl = (u) => { try { return ['http:', 'https:'].includes(new URL(u).protocol) ? u : null; } catch { return null; } };
const extLink = (u, text) => (safeUrl(u) ? `<a href="${esc(u)}">${text}</a>` : text);
// Ids the build itself puts on pages; Markdown headings never take them.
const RESERVED_IDS = ['main', 'contents', 'how-to-cite', 'references', 'key-findings', 'sections', 'calculator', 'claims', 'sources'];
/** True when `child` is `parent` or inside it (also false across Windows drives). */
const within = (parent, child) => { const r = relative(parent, child); return r === '' || !(r === '..' || r.startsWith(`..${sep}`) || isAbsolute(r)); };
const label = (id) => CAP_LABELS[id] ?? String(id).replace(/[_-]+/g, ' ').replace(/^./, (c) => c.toUpperCase());
const json = (v) => `${JSON.stringify(v, null, 2)}\n`;

const PAGES = [
  { path: '', nav: 'Home', title: PAPER_TITLE, src: 'README.md' },
  { path: 'paper/', nav: 'Paper', title: 'Working paper', src: 'research/working-paper.md' },
  { path: 'methodology/', nav: 'Methodology', title: 'Methodology', src: 'research/methodology.md' },
  { path: 'ari/', nav: 'Readiness Index', title: 'Agent Readiness Index', dir: 'agent-readiness-index' },
  { path: 'companies/', nav: 'Companies', title: 'Company assessments' },
  { path: 'evidence/', nav: 'Evidence', title: 'Evidence library' },
  { path: 'protocols/', nav: 'Protocols', title: 'Protocols and standards', src: 'protocols/README.md' },
  { path: 'scanner/', nav: 'Scanner', title: 'Scanner', src: 'scanner/README.md' },
  { path: 'reference-implementation/', nav: 'Reference implementation', title: 'Reference implementation', src: 'reference-implementation/README.md', dir: 'reference-implementation/docs' },
  { path: 'experiments/', nav: 'Experiments', title: 'Experiments', src: 'benchmarks/README.md' },
  { path: 'predictions/', nav: 'Predictions', title: 'Predictions', dir: 'predictions' },
  { path: 'agent-trust/', nav: 'Agent trust', title: 'Agent trust research', src: 'agent-trust-infrastructure/README.md' },
  // Sub-pages (sub: true) are linked from their parent page, not from the nav or the home cards.
  { path: 'agent-trust/paper/', nav: 'Agent trust paper', title: 'Agent trust working paper', src: 'agent-trust-infrastructure/research-paper.md', sub: true },
  { path: 'agent-trust/specification/', nav: 'OATP specification', title: 'Open Agent Trust Profiles 0.1', src: 'agent-trust-infrastructure/specification/README.md', dir: 'agent-trust-infrastructure/specification', sub: true },
  { path: 'roadmap/', nav: 'Roadmap', title: 'Roadmap', src: 'ROADMAP.md' },
  { path: 'contribute/', nav: 'Contribute', title: 'Contribute', src: 'CONTRIBUTING.md' },
  { path: 'cite/', nav: 'Cite', title: 'Cite this work', src: 'CITATION.cff' },
  { path: 'changelog/', nav: 'Changelog', title: 'Changelog', src: 'CHANGELOG.md' },
];
const DESCRIPTIONS = {
  'paper/': 'The working paper, with contents, anchors and a citation block.',
  'methodology/': 'How evidence is gathered, classified and verified.',
  'ari/': 'The Agent Readiness Index and an interactive calculator.',
  'companies/': 'Capability assessments of companies, each linked to sources.',
  'evidence/': 'Every claim in the evidence registry, with status and sources.',
  'protocols/': 'Comparison of agent protocols and standards.',
  'scanner/': 'The passive readiness scanner.',
  'reference-implementation/': 'An example agent-ready small business.',
  'experiments/': 'Benchmark protocols and results.',
  'predictions/': 'Adoption scenarios with stated assumptions.',
  'agent-trust/': 'Companion study: how a business can decide whether to trust an AI agent it has never seen.',
  'agent-trust/paper/': 'Working paper: trust infrastructure for human-authorised AI agents (Draft 0.1).',
  'agent-trust/specification/': 'Draft profiles for agent acceptance policy, credentials, assessment and trust lists (OATP 0.1).',
  'roadmap/': 'What comes next.',
  'contribute/': 'How to submit evidence, corrections and replications.',
  'cite/': 'Citation metadata and BibTeX.',
  'changelog/': 'Notable changes by version.',
};

/** Repository reader + Markdown renderer for one build. `outDir` null means "no copying" (PDF mode). */
export function createSite(root, outDir = null) {
  const abs = (p) => join(root, ...p.split('/'));
  const read = (p) => (existsSync(abs(p)) && statSync(abs(p)).isFile() ? readFileSync(abs(p), 'utf8') : null);
  const mdFiles = (dir) => (existsSync(abs(dir)) ? readdirSync(abs(dir)).filter((f) => f.endsWith('.md')).sort((a, b) => (a === 'README.md' ? -1 : b === 'README.md' ? 1 : a < b ? -1 : 1)).map((f) => `${dir}/${f}`) : []);
  const pageFor = new Map();
  for (const p of PAGES) {
    if (p.src) pageFor.set(p.src, { path: p.path, anchor: '' });
    if (p.dir) for (const f of mdFiles(p.dir)) if (!pageFor.has(f)) pageFor.set(f, { path: p.path, anchor: `#doc-${slugify(posix.basename(f, '.md'))}` });
  }
  const bench = existsSync(abs('benchmarks')) ? readdirSync(abs('benchmarks')).filter((d) => statSync(abs(`benchmarks/${d}`)).isDirectory()).sort() : [];
  for (const d of bench) pageFor.set(`benchmarks/${d}/README.md`, { path: 'experiments/', anchor: `#exp-${slugify(d)}` });
  const copied = new Set();

  function resolveLink(href, from, prefix) {
    if (!href) return null;
    if (href.startsWith('#')) return href;
    const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(href);
    if (scheme) return ['http', 'https', 'mailto'].includes(scheme[1].toLowerCase()) ? href : null;
    if (href.startsWith('//')) return `https:${href}`;
    const [pathPart, hash] = href.split('#');
    const p = posix.normalize(pathPart.startsWith('/') ? pathPart.slice(1) : posix.join(posix.dirname(from), pathPart.split('?')[0])).replace(/\/$/, '');
    if (p.startsWith('..')) return null;
    const frag = hash ? `#${hash}` : '';
    const page = pageFor.get(p) ?? pageFor.get(`${p}/README.md`);
    if (page) return prefix + page.path + (frag || page.anchor);
    if (p === '.' || p === '') return prefix;
    if (/^datasets\/.+\.jsonl?$/.test(p)) return `${prefix}data/${p.slice('datasets/'.length)}`;
    const kind = existsSync(abs(p)) && statSync(abs(p)).isDirectory() ? 'tree' : 'blob';
    return `${REPO_URL}/${kind}/main/${p.split('/').map(encodeURIComponent).join('/')}${frag}`;
  }

  function resolveImage(href, from, prefix) {
    if (!href || /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) return null; // remote images are never loaded
    const p = posix.normalize(href.startsWith('/') ? href.slice(1) : posix.join(posix.dirname(from), href.split(/[?#]/)[0]));
    if (p.startsWith('..') || !IMAGE.test(p) || !existsSync(abs(p))) return null;
    if (!outDir) return pathToFileURL(abs(p)).href;
    if (!copied.has(p)) {
      mkdirSync(dirname(join(outDir, 'assets', 'repo', p)), { recursive: true });
      copyFileSync(abs(p), join(outDir, 'assets', 'repo', p));
      copied.add(p);
    }
    return `${prefix}assets/repo/${p}`;
  }

  /** Render Markdown from repo file `from`. `ids` and `toc` are shared across one page. */
  function render(text, from, prefix, { shift = 0, ids = new Set(), toc = [] } = {}) {
    for (const r of RESERVED_IDS) ids.add(r);
    const marked = new Marked({ gfm: true });
    marked.use({
      renderer: {
        heading({ tokens, depth }) {
          const d = Math.min(6, depth + shift);
          const inner = this.parser.parseInline(tokens);
          let id = slugify(inner);
          for (let n = 2; ids.has(id); n++) id = `${slugify(inner)}-${n}`;
          ids.add(id);
          toc.push({ depth: d, id, html: inner.replace(/<a [^>]*>|<\/a>/g, '') });
          return `<h${d} id="${id}">${inner}<a class="anchor" href="#${id}" aria-label="Link to this section">#</a></h${d}>\n`;
        },
        // Raw HTML in Markdown is shown as text, never injected; comments are dropped.
        html({ text }) { return /^\s*<!--[\s\S]*-->\s*$/.test(text) ? '' : esc(text); },
        link({ href, title, tokens }) {
          const inner = this.parser.parseInline(tokens);
          const url = resolveLink(href, from, prefix);
          return url ? `<a href="${esc(url)}"${title ? ` title="${esc(title)}"` : ''}>${inner}</a>` : inner;
        },
        image({ href, title, text }) {
          const url = resolveImage(href, from, prefix);
          if (url) return `<img src="${esc(url)}" alt="${esc(text)}"${title ? ` title="${esc(title)}"` : ''} loading="lazy">`;
          const link = resolveLink(href, from, prefix);
          return link ? `<a href="${esc(link)}">Image: ${esc(text || href)}</a>` : esc(text);
        },
      },
    });
    return marked.parse(text);
  }

  return { root, outDir, abs, read, mdFiles, render, resolveLink, bench };
}

const placeholder = (src) => `<p class="placeholder"><strong>In preparation.</strong> This section is generated from <code>${esc(src)}</code>, which does not exist yet.</p>`;
const startsWithH1 = (html) => /^\s*<h1[\s>]/.test(html);

export function tocHtml(toc, min = 2, max = 3) {
  const items = toc.filter((t) => t.depth >= min && t.depth <= max);
  if (!items.length) return '';
  let html = '<ol>';
  let level = min;
  let open = false; // an <li> is open at `level`
  for (const t of items) {
    while (level > t.depth) { html += `${open ? '</li>' : ''}</ol>`; level--; open = true; }
    if (open && level === t.depth) html += '</li>';
    while (level < t.depth) { html += `${open ? '' : '<li>'}<ol>`; level++; open = false; }
    html += `<li><a href="#${t.id}">${t.html}</a>`;
    open = true;
  }
  for (; level > min; level--) html += '</li></ol>';
  html += '</li></ol>';
  return `<nav class="toc" aria-label="Contents"><h2 id="contents">Contents</h2>${html}</nav>`;
}

/** Turn registry ids in rendered text into links; returns cited source ids in order of first use. */
export function linkCitations(html, registry, evidenceHref) {
  const canon = new Map();
  for (const s of registry.sources) { canon.set(s.id, s.id); for (const a of s.aliases ?? []) canon.set(a, s.id); }
  const claims = new Set(registry.claims.map((c) => c.id));
  const cited = [];
  let skip = 0; // inside a, code or pre
  const out = html.split(/(<[^>]+>)/).map((part) => {
    if (part.startsWith('<')) {
      const tag = /^<(\/?)(a|code|pre)[\s>]/i.exec(part);
      if (tag) skip += tag[1] ? -1 : 1;
      return part;
    }
    if (skip) return part;
    return part.replace(/(?<![\w-])(src|clm)-[a-z0-9]+(?:-[a-z0-9]+)*/g, (m) => {
      if (canon.has(m)) {
        const c = canon.get(m);
        if (!cited.includes(c)) cited.push(c);
        return `<a href="#ref-${c}">${m}</a>`;
      }
      return claims.has(m) ? `<a href="${evidenceHref}#${m}">${m}</a>` : m;
    });
  }).join('');
  return { html: out, cited };
}

export function citationMeta(site) {
  const cff = site.read('CITATION.cff') ?? '';
  const get = (k) => new RegExp(`^${k}:\\s*["']?([^"'\\n]+)["']?\\s*$`, 'm').exec(cff)?.[1]?.trim();
  return { title: get('title') ?? PAPER_TITLE, version: get('version') ?? '0.1.0', date: get('date-released') ?? null, cff };
}

export function citationBlock(meta) {
  const year = meta.date?.slice(0, 4) ?? 'n.d.';
  const text = `Hettiarachchige, I. T. (${year}). ${meta.title} (Working paper, version ${meta.version}). Codemind Ltd. ${SITE_URL}paper/`;
  const bib = `@techreport{hettiarachchige${year}agentic,\n  author      = {Hettiarachchige, Iraj Tharaka},\n  title       = {{${meta.title}}},\n  institution = {Codemind Ltd},\n  type        = {Working paper},\n  number      = {version ${meta.version}},\n  year        = {${year}},\n  url         = {${SITE_URL}paper/},\n  note        = {Not peer-reviewed}\n}`;
  return `<section class="cite" aria-labelledby="how-to-cite"><h2 id="how-to-cite">How to cite</h2><p>${esc(text)}</p><pre><code>${esc(bib)}</code></pre></section>`;
}

/** The paper as HTML parts, shared by the site and the PDF build. Returns null if the paper does not exist. */
export function paperParts(site, registry, prefix) {
  const text = site.read('research/working-paper.md');
  if (text === null) return null;
  const toc = [];
  const rendered = site.render(text, 'research/working-paper.md', prefix, { toc });
  const { html, cited } = linkCitations(rendered, registry, `${prefix}evidence/`);
  const byId = new Map(registry.sources.map((s) => [s.id, s]));
  let refs = '';
  if (cited.length) {
    toc.push({ depth: 2, id: 'references', html: 'References' });
    refs = `<section aria-labelledby="references"><h2 id="references">References</h2><ol class="refs">${cited.map((id) => {
      const s = byId.get(id);
      const who = s.author ?? s.publisher ?? 'Unknown author';
      const when = s.published && s.published !== 'unknown' ? s.published : 'n.d.';
      return `<li id="ref-${esc(id)}">${esc(who)} (${esc(when)}). <cite>${esc(s.title)}</cite>.${s.publisher && s.author ? ` ${esc(s.publisher)}.` : ''} ${extLink(s.url, esc(s.url))} (accessed ${esc(s.accessed)}). Registry id <code>${esc(id)}</code>${s.verified ? '' : ', not verified'}.</li>`;
    }).join('')}</ol></section>`;
  }
  return { html: html + refs, toc };
}

/** Normalise agent-readiness-index/weights.json into categories x profile weights, or null if unrecognised. */
export function normaliseWeights(w) {
  if (!w || typeof w !== 'object' || Array.isArray(w)) return null;
  const rawProfiles = w.profiles ?? w.profile_weights ?? w.weights ?? {};
  const prof = Object.fromEntries(Object.entries(typeof rawProfiles === 'object' && !Array.isArray(rawProfiles) ? rawProfiles : {})
    .map(([p, v]) => [p, v?.weights ?? v]).filter(([, v]) => v && typeof v === 'object'));
  let cats = [];
  if (Array.isArray(w.categories)) cats = w.categories.map((c) => ({ ...c, id: c.id ?? c.key ?? c.slug }));
  else if (w.categories && typeof w.categories === 'object') cats = Object.entries(w.categories).map(([id, c]) => (Array.isArray(c) ? { id, capabilities: c } : { ...c, id }));
  const seen = new Set();
  cats = cats.filter((c) => c.id && Array.isArray(c.capabilities)).map((c) => ({
    id: String(c.id), label: c.label ?? c.name ?? c.title ?? label(c.id), own: c.weights,
    // A capability counts once, in the first category that lists it.
    capabilities: c.capabilities.map((x) => (typeof x === 'string' ? x : x?.id)).filter((x) => CAPABILITIES.includes(x) && !seen.has(x) && seen.add(x)),
  }));
  if (!cats.length) cats = CAPABILITIES.map((id) => ({ id, label: label(id), capabilities: [id] }));
  const profiles = [...new Set([...Object.keys(prof), ...cats.flatMap((c) => Object.keys(c.own ?? {}))])];
  const out = cats.filter((c) => c.capabilities.length).map((c) => ({
    id: c.id, label: c.label, capabilities: c.capabilities,
    weights: Object.fromEntries(profiles.map((p) => [p, Number(c.own?.[p] ?? prof[p]?.[c.id] ?? 0) || 0])),
  }));
  if (!profiles.length || out.every((c) => Object.values(c.weights).every((v) => !v))) return null;
  return { profiles, categories: out };
}

function loadJson(site, p) {
  const t = site.read(p);
  if (t === null) return null;
  try { return JSON.parse(t); } catch (e) { throw new Error(`${p}: invalid JSON (${e.message})`); }
}

function ariScores(site) {
  const raw = loadJson(site, 'datasets/ari-scores.json');
  if (!raw) return new Map();
  const list = Array.isArray(raw) ? raw : Array.isArray(raw.scores) ? raw.scores : raw.scores ?? raw.companies ?? raw;
  const entries = Array.isArray(list) ? list.map((x) => [x?.slug ?? x?.company_slug, x]) : Object.entries(list);
  const m = new Map();
  for (const [slug, v] of entries) {
    const score = typeof v === 'number' ? v : v?.score ?? v?.ari ?? v?.total;
    if (slug && typeof score === 'number') m.set(slug, score);
  }
  return m;
}

const STATUS_CLASS = {
  'verified-multiple': 'good', 'verified-single': 'good', 'company-claim': 'mid', anecdotal: 'mid', unverified: 'none', contradicted: 'bad', disputed: 'bad',
  'public-production': 'good', 'restricted-partnership': 'mid', 'pilot-beta': 'mid', announced: 'mid', 'not-found': 'none', blocked: 'bad', 'not-applicable': 'none', unknown: 'none',
};
const badge = (s) => `<span class="badge ${STATUS_CLASS[s] ?? 'none'}">${esc(s)}</span>`;

function filterForm(tableId, selects, labelText) {
  return `<form class="filters" data-filter-for="${tableId}" hidden role="search" aria-label="${esc(labelText)}">
<label>Search<input type="search" name="q" autocomplete="off"></label>
${selects.map(([name, values]) => `<label>${esc(label(name))}<select name="${name}"><option value="">All</option>${values.map((v) => `<option>${esc(v)}</option>`).join('')}</select></label>`).join('\n')}
<p class="count" data-count-for="${tableId}" aria-live="polite"></p></form>`;
}
const uniq = (xs) => [...new Set(xs.filter(Boolean))].sort();
const tableWrap = (labelText, inner) => `<div class="table-wrap" role="region" aria-label="${esc(labelText)}" tabindex="0">${inner}</div>`;
const searchAttr = (...parts) => esc(parts.join(' ').toLowerCase());

/** Build the whole site from `root` into `outDir`. */
export function buildSite(root, outDir = join(root, 'docs')) {
  root = resolve(root);
  outDir = resolve(outDir);
  // The output folder is wiped: only <root>/docs, or a folder outside the repository that is empty or a previous build.
  const ok = outDir === join(root, 'docs') || (!within(root, outDir) && !within(outDir, root)
    && (!existsSync(outDir) || readdirSync(outDir).length === 0 || existsSync(join(outDir, '.nojekyll'))));
  if (!ok) throw new Error(`refusing to wipe ${outDir}: use ${join(root, 'docs')}, or an empty folder outside the repository`);
  // docs/ is committed and published, so the data must pass validation before anything is written.
  const { errors } = validateRepo(root);
  if (errors.length) throw new Error(`dataset validation failed, site not built:\n  - ${errors.join('\n  - ')}`);
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  const site = createSite(root, outDir);
  const registry = mergeRegistry(root);
  const sourceById = new Map();
  for (const s of registry.sources) { sourceById.set(s.id, s); for (const a of s.aliases ?? []) sourceById.set(a, s); }
  const meta = citationMeta(site);
  const companies = (existsSync(site.abs('datasets/companies')) ? readdirSync(site.abs('datasets/companies')).filter((f) => f.endsWith('.json')).sort() : [])
    .map((f) => loadJson(site, `datasets/companies/${f}`));
  // The slug becomes a folder name; never let it leave companies/.
  for (const c of companies) if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c?.slug)) throw new Error(`company slug ${JSON.stringify(c?.slug)} is not a safe slug`);
  const scores = ariScores(site);
  const write = (rel, content) => { const f = join(outDir, ...rel.split('/')); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, content); };
  const pages = [];
  const datasetLd = (name, description, path, files) => ({
    '@context': 'https://schema.org', '@type': 'Dataset', name, description, license: CC_BY, creator: AUTHOR, isAccessibleForFree: true, url: SITE_URL + path,
    distribution: files.map((f) => ({ '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${SITE_URL}data/${f}` })),
  });

  function page({ path, title, description, body, ld = [], scripts = [] }) {
    const depth = path.split('/').filter(Boolean).length;
    const p = '../'.repeat(depth);
    const url = SITE_URL + path;
    const nav = PAGES.filter((n) => !n.sub).map((n) => `<li><a href="${p}${n.path}"${(n.path ? path.startsWith(n.path) : path === '') ? ' aria-current="page"' : ''}>${esc(n.nav)}</a></li>`).join('');
    const graph = [{ '@context': 'https://schema.org', '@type': 'WebPage', name: title, url, inLanguage: 'en-GB', license: CC_BY,
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL } }, ...ld];
    const html = `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title === PAPER_TITLE ? SITE_NAME : `${title} | ${SITE_NAME}`)}</title>
<meta name="description" content="${esc(description)}">
<meta name="color-scheme" content="light dark">
<link rel="canonical" href="${esc(url)}">
<link rel="stylesheet" href="${p}assets/site.css">
<link rel="alternate" type="text/plain" href="${p}llms.txt" title="llms.txt">
<link rel="api-catalog" href="${p}.well-known/api-catalog">
<script type="application/ld+json">${JSON.stringify(graph.length === 1 ? graph[0] : graph).replace(/</g, '\\u003c')}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
<div class="wrap bar"><a class="brand" href="${p}">${SITE_NAME}</a><p class="status">${esc(STATUS)}</p></div>
<nav class="main wrap" aria-label="Main"><ul>${nav}</ul></nav>
</header>
<main id="main" tabindex="-1"><div class="wrap">
${body}
</div></main>
<footer class="site-footer"><div class="wrap">
<p>Text and data: <a href="${CC_BY}">CC BY 4.0</a>. Code: Apache-2.0. Affiliated with Codemind Ltd; see the <a href="${REPO_URL}/blob/main/GOVERNANCE.md">conflict-of-interest policy</a>.</p>
<ul><li><a href="${REPO_URL}">Source on GitHub</a></li><li><a href="${p}data/index.json">Data (JSON)</a></li><li><a href="${p}llms.txt">llms.txt</a></li><li><a href="${p}cite/">Cite</a></li></ul>
</div></footer>
${scripts.map((s) => `<script src="${p}assets/${s}" defer></script>`).join('\n')}
</body>
</html>
`;
    write(`${path}index.html`.replace(/^\//, ''), html);
    pages.push({ path, title, description });
  }

  // Single Markdown file page (with optional extra docs directory appended).
  function mdPage(def, { extra = '', before = '', ld = [] } = {}) {
    const prefix = '../'.repeat(def.path.split('/').filter(Boolean).length);
    const ids = new Set();
    const text = def.src ? site.read(def.src) : null;
    let html = text === null ? '' : site.render(text, def.src, prefix, { ids });
    if (def.dir) for (const f of site.mdFiles(def.dir).filter((f) => f !== def.src)) {
      html += `<section id="doc-${slugify(posix.basename(f, '.md'))}">${site.render(site.read(f), f, prefix, { ids, shift: 1 })}</section>`;
    }
    const missing = !html ? placeholder(def.src ?? `${def.dir}/*.md`) : '';
    const h1 = startsWithH1(html) ? '' : `<h1>${esc(def.title)}</h1>`;
    page({ path: def.path, title: def.title, description: DESCRIPTIONS[def.path] ?? def.title, body: `${h1}${before}<div class="prose">${html}${missing}</div>${extra}`, ld });
  }
  const def = (path) => PAGES.find((x) => x.path === path);

  // Home
  {
    const abstract = site.read('research/abstract.md');
    const stats = [[registry.sources.length, 'sources'], [registry.claims.length, 'claims'], [companies.length, 'companies assessed'], [site.bench.length, 'experiments']];
    page({
      path: '', title: PAPER_TITLE, description: 'Open, evidence-led research into the agentic internet, personal AI agents and business readiness.',
      body: `<h1>${esc(PAPER_TITLE)}</h1>
<p class="notice"><strong>Status:</strong> ${esc(STATUS)}. Findings may change as evidence is added or corrected; see the <a href="changelog/">changelog</a>.</p>
<div class="prose"><p class="lede">An open research project on how personal AI agents discover, compare and transact with businesses on a person's behalf, and what a business needs in place for that to work safely.</p>
<p>A companion study asks how a business can decide whether to trust an agent it has never seen: <a href="agent-trust/">agent trust research</a>.</p>
<p>Every claim is tied to sources in a public <a href="evidence/">evidence registry</a> and classified as fact, company claim, opinion, hypothesis or prediction. Text and data are licensed CC BY 4.0 and code Apache-2.0.</p></div>
<ul class="stats" aria-label="Registry size">${stats.map(([n, l]) => `<li><strong>${n}</strong> ${l}</li>`).join('')}</ul>
<h2 id="key-findings">Key findings</h2>
<div class="prose">${abstract === null ? placeholder('research/abstract.md') : site.render(abstract, 'research/abstract.md', '', { shift: 2 })}</div>
<h2 id="sections">Sections</h2>
<ul class="cards">${PAGES.slice(1).filter((n) => !n.sub).map((n) => `<li><a href="${n.path}">${esc(n.title)}</a><p>${esc(DESCRIPTIONS[n.path])}</p></li>`).join('')}</ul>`,
      ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: SITE_URL, inLanguage: 'en-GB', license: CC_BY, author: AUTHOR }],
    });
  }

  // Paper
  {
    const parts = paperParts(site, registry, '../');
    const hasPdf = existsSync(site.abs('publications/working-paper.pdf'));
    if (hasPdf) copyFileSync(site.abs('publications/working-paper.pdf'), join(outDir, 'working-paper.pdf'));
    const head = `<p class="muted">Iraj Hettiarachchige, Codemind Ltd · Version ${esc(meta.version)}${meta.date ? ` · ${esc(meta.date)}` : ''} · ${esc(STATUS)}</p>
<p>${hasPdf ? '<a href="../working-paper.pdf">Download PDF</a> · ' : ''}<a href="#how-to-cite">How to cite</a> · <a href="../llms-full.txt">Plain text</a></p>`;
    // The paper's own h1 (if any) becomes the page h1, followed by the byline and contents.
    const h1 = parts?.html.match(/^\s*<h1[\s\S]*?<\/h1>\n?/)?.[0];
    const body = parts
      ? `${h1 ?? `<h1>${esc(meta.title)}</h1>`}${head}${tocHtml(parts.toc)}<div class="prose">${h1 ? parts.html.slice(h1.length) : parts.html}</div>${citationBlock(meta)}`
      : `<h1>${esc(meta.title)}</h1>${head}${placeholder('research/working-paper.md')}${citationBlock(meta)}`;
    page({
      path: 'paper/', title: 'Working paper', description: DESCRIPTIONS['paper/'], body,
      ld: [{ '@context': 'https://schema.org', '@type': 'ScholarlyArticle', headline: meta.title, name: meta.title, author: AUTHOR,
        publisher: { '@type': 'Organization', name: 'Codemind Ltd' }, url: `${SITE_URL}paper/`, inLanguage: 'en-GB', license: CC_BY,
        version: meta.version, ...(meta.date ? { datePublished: meta.date } : {}), creativeWorkStatus: STATUS, isAccessibleForFree: true,
        ...(hasPdf ? { encoding: { '@type': 'MediaObject', encodingFormat: 'application/pdf', contentUrl: `${SITE_URL}working-paper.pdf` } } : {}) }],
    });
  }

  mdPage(def('methodology/'));

  // Agent Readiness Index + calculator
  {
    let weights = null;
    let note;
    try { weights = normaliseWeights(loadJson(site, 'agent-readiness-index/weights.json')); } catch (e) { note = e.message; }
    if (weights) note = 'Weights loaded from agent-readiness-index/weights.json.';
    else {
      note = `${note ? `${note}. ` : ''}agent-readiness-index/weights.json is ${existsSync(site.abs('agent-readiness-index/weights.json')) ? 'not in a recognised shape' : 'not published yet'}, so every capability carries an equal, illustrative weight. This is not an official ARI score.`;
      weights = { profiles: PROFILES, categories: CAPABILITIES.map((id) => ({ id, label: label(id), capabilities: [id], weights: Object.fromEntries(PROFILES.map((p) => [p, 1])) })) };
    }
    const opts = '<option value="unknown" selected>Unknown</option><option value="yes">Yes, evidence-backed</option><option value="no">No, or not found</option><option value="na">Not applicable</option>';
    const calc = `<section aria-labelledby="calculator"><h2 id="calculator">Calculator</h2>
<p>${esc(note)}</p>
<noscript><p class="notice">The calculator needs JavaScript. The scoring rules above can be applied by hand.</p></noscript>
<form id="ari-calc" class="calc" hidden>
<p id="ari-help">Mark a capability <em>Yes</em> only if you can cite public evidence for it. Anything you have not checked stays <em>Unknown</em>: the score counts unknowns as absent and shows the range they could add.</p>
<p><label>Profile <select name="profile">${weights.profiles.map((p) => `<option value="${esc(p)}">${esc(label(p))}</option>`).join('')}</select></label></p>
${(weights.categories.every((c) => c.capabilities.length === 1) ? [{ label: 'Capabilities', capabilities: weights.categories.map((c) => c.capabilities[0]) }] : weights.categories)
  .map((c) => `<fieldset><legend>${esc(c.label)}</legend>${c.capabilities.map((id) => `<div class="row"><label for="cap-${id}">${esc(label(id))}</label><select id="cap-${id}" name="cap-${id}">${opts}</select></div>`).join('')}</fieldset>`).join('\n')}
<output id="ari-result" aria-live="polite"></output>
<button type="reset">Reset</button>
</form>
<script type="application/json" id="ari-data">${JSON.stringify(weights).replace(/</g, '\\u003c')}</script></section>`;
    const d = def('ari/');
    const ids = new Set();
    const html = site.mdFiles(d.dir).map((f) => `<section id="doc-${slugify(posix.basename(f, '.md'))}">${site.render(site.read(f), f, '../', { ids, shift: 1 })}</section>`).join('');
    page({ path: 'ari/', title: d.title, description: DESCRIPTIONS['ari/'], body: `<h1>${esc(d.title)}</h1><div class="prose">${html || placeholder('agent-readiness-index/*.md')}</div>${calc}`, scripts: ['ari-calculator.js'] });
  }

  // Companies
  {
    const rows = companies.map((c) => {
      const statuses = Object.values(c.capabilities ?? {}).map((v) => v.status);
      const live = statuses.filter((s) => s === 'public-production').length;
      const unknown = statuses.filter((s) => s === 'unknown').length;
      const score = scores.get(c.slug);
      return `<tr data-search="${searchAttr(c.company, c.domain, c.sector, c.profile, c.region)}" data-profile="${esc(c.profile)}" data-sector="${esc(c.sector)}" data-region="${esc(c.region)}">
<td><a href="${esc(c.slug)}/">${esc(c.company)}</a></td><td>${esc(c.sector)}</td><td>${esc(c.profile)}</td><td>${esc(c.region)}</td><td>${live} of ${CAPABILITIES.length}</td><td>${unknown}</td><td>${score === undefined ? '<span class="muted">not scored</span>' : esc(score)}</td><td>${esc(c.as_of)}</td></tr>`;
    }).join('\n');
    const body = companies.length
      ? `${filterForm('company-table', [['profile', uniq(companies.map((c) => c.profile))], ['sector', uniq(companies.map((c) => c.sector))], ['region', uniq(companies.map((c) => c.region))]], 'Filter companies')}
${tableWrap('Company assessments', `<table id="company-table"><caption class="muted">Capabilities in public production and capabilities not yet researched, out of ${CAPABILITIES.length}.</caption><thead><tr><th scope="col">Company</th><th scope="col">Sector</th><th scope="col">Profile</th><th scope="col">Region</th><th scope="col">In production</th><th scope="col">Unknown</th><th scope="col">ARI score</th><th scope="col">As of</th></tr></thead><tbody>${rows}</tbody></table>`)}`
      : placeholder('datasets/companies/*.json');
    page({ path: 'companies/', title: 'Company assessments', description: DESCRIPTIONS['companies/'], scripts: ['filter.js'],
      body: `<h1>Company assessments</h1><div class="prose"><p>Each assessment records, for ${CAPABILITIES.length} agent-related capabilities, what public evidence shows. "Not found" means we found no public evidence, not that the capability does not exist. Raw data is listed in the <a href="../data/index.json">data index</a>.</p></div>${body}`,
      ld: [datasetLd('Company agent-capability assessments', 'Per-company status of agent-related capabilities, each linked to sources.', 'companies/',
        companies.map((c) => `companies/${c.slug}.json`).concat(existsSync(site.abs('datasets/ari-scores.json')) ? ['ari-scores.json'] : []))] });
    for (const c of companies) {
      const caps = CAPABILITIES.map((k) => {
        const v = c.capabilities?.[k] ?? { status: 'unknown', summary: '', sources: [] };
        const links = (v.sources ?? []).map((id) => { const s = sourceById.get(id); return s ? `${extLink(s.url, esc(s.title))} <code>${esc(id)}</code>` : `<code>${esc(id)}</code>`; }).join('<br>');
        return `<tr><th scope="row">${esc(label(k))}</th><td>${badge(v.status)}</td><td>${esc(v.summary) || '<span class="muted">None</span>'}</td><td>${links || '<span class="muted">None</span>'}</td></tr>`;
      }).join('\n');
      const score = scores.get(c.slug);
      page({ path: `companies/${c.slug}/`, title: c.company, description: `Agent-capability assessment of ${c.company}.`,
        body: `<p><a href="../">All companies</a></p><h1>${esc(c.company)}</h1>
<dl class="meta"><dt>Domain</dt><dd>${esc(c.domain)}</dd><dt>Sector</dt><dd>${esc(c.sector)}</dd><dt>Profile</dt><dd>${esc(c.profile)}</dd><dt>Region</dt><dd>${esc(c.region)}</dd><dt>As of</dt><dd>${esc(c.as_of)}</dd>${score === undefined ? '' : `<dt>ARI score</dt><dd>${esc(score)}</dd>`}</dl>
${c.notes ? `<p class="prose">${esc(c.notes)}</p>` : ''}
${tableWrap(`Capabilities of ${c.company}`, `<table><thead><tr><th scope="col">Capability</th><th scope="col">Status</th><th scope="col">Summary</th><th scope="col">Sources</th></tr></thead><tbody>${caps}</tbody></table>`)}
<p><a href="../../data/companies/${esc(c.slug)}.json">Raw JSON</a></p>`,
        ld: [{ '@context': 'https://schema.org', '@type': 'Organization', name: c.company, url: `https://${c.domain}` }] });
    }
  }

  // Evidence library
  {
    const topics = new Map(registry.topics.map((t) => [t.topic, t.title]));
    const claimRows = registry.claims.map((c) => {
      const srcs = c.sources.map((id) => { const s = sourceById.get(id); return s ? extLink(s.url, esc(s.title)) : `<code>${esc(id)}</code>`; }).join('<br>');
      return `<tr id="${esc(c.id)}" data-search="${searchAttr(c.id, c.statement, c.notes ?? '', c.topic)}" data-topic="${esc(c.topic)}" data-status="${esc(c.status)}" data-classification="${esc(c.classification)}">
<td><code>${esc(c.id)}</code></td><td>${esc(c.statement)}${c.notes ? `<br><span class="muted">${esc(c.notes)}</span>` : ''}</td><td>${esc(c.classification)}</td><td>${badge(c.status)}</td><td>${esc(topics.get(c.topic) ?? c.topic)}</td><td>${srcs || '<span class="muted">None</span>'}</td><td>${esc(c.as_of)}</td></tr>`;
    }).join('\n');
    const sourceRows = registry.sources.map((s) => `<tr id="${esc(s.id)}" data-search="${searchAttr(s.id, s.title, s.publisher ?? '', s.author ?? '', s.url)}" data-source_type="${esc(s.source_type)}">
<td><code>${esc(s.id)}</code>${s.aliases ? `<br><span class="muted">also ${esc(s.aliases.join(', '))}</span>` : ''}</td><td>${extLink(s.url, esc(s.title))}</td><td>${esc(s.author ?? s.publisher ?? '')}</td><td>${esc(s.source_type)}</td><td>${esc(s.published)}</td><td>${esc(s.accessed)}</td><td>${s.verified ? 'yes' : 'no'}</td></tr>`).join('\n');
    const body = registry.claims.length || registry.sources.length
      ? `<h2 id="claims">Claims (${registry.claims.length})</h2>
${filterForm('claim-table', [['topic', uniq(registry.claims.map((c) => c.topic))], ['status', uniq(registry.claims.map((c) => c.status))], ['classification', uniq(registry.claims.map((c) => c.classification))]], 'Filter claims')}
${tableWrap('Claims', `<table id="claim-table"><thead><tr><th scope="col">Id</th><th scope="col">Claim</th><th scope="col">Classification</th><th scope="col">Status</th><th scope="col">Topic</th><th scope="col">Sources</th><th scope="col">As of</th></tr></thead><tbody>${claimRows}</tbody></table>`)}
<h2 id="sources">Sources (${registry.sources.length})</h2>
${filterForm('source-table', [['source_type', uniq(registry.sources.map((s) => s.source_type))]], 'Filter sources')}
${tableWrap('Sources', `<table id="source-table"><thead><tr><th scope="col">Id</th><th scope="col">Title</th><th scope="col">Author or publisher</th><th scope="col">Type</th><th scope="col">Published</th><th scope="col">Accessed</th><th scope="col">Verified</th></tr></thead><tbody>${sourceRows}</tbody></table>`)}`
      : placeholder('datasets/evidence/*.json');
    page({ path: 'evidence/', title: 'Evidence library', description: DESCRIPTIONS['evidence/'], scripts: ['filter.js'],
      body: `<h1>Evidence library</h1><div class="prose"><p>All claims and sources from the merged evidence registry${registry.as_of ? `, as of ${esc(registry.as_of)}` : ''}. A company announcing a capability is recorded as a company claim, not as proof that it works. Download: <a href="../data/evidence-registry.json">evidence-registry.json</a>, <a href="../references.bib">references.bib</a>.</p></div>${body}`,
      ld: [datasetLd('Agentic internet evidence registry', 'Claims about the agentic internet, each classified and linked to sources.', 'evidence/', ['evidence-registry.json'])] });
  }

  mdPage(def('protocols/'));
  mdPage(def('scanner/'));
  mdPage(def('reference-implementation/'));

  // Experiments
  {
    const d = def('experiments/');
    const ids = new Set();
    const sections = site.bench.map((x) => {
      const readme = site.read(`benchmarks/${x}/README.md`);
      const summary = loadJson(site, `benchmarks/${x}/summary.json`);
      const facts = summary ? `<dl class="meta">${['trials', 'as_of'].filter((k) => summary[k] !== undefined).map((k) => `<dt>${esc(label(k))}</dt><dd>${esc(summary[k])}</dd>`).join('')}${Object.entries(summary.outcomes ?? {}).map(([k, v]) => `<dt>${esc(label(k))}</dt><dd>${esc(v)}</dd>`).join('')}</dl><p><a href="../data/benchmarks/${esc(x)}/summary.json">summary.json</a>${existsSync(site.abs(`benchmarks/${x}/results.jsonl`)) ? ` · <a href="../data/benchmarks/${esc(x)}/results.jsonl">results.jsonl</a>` : ''}</p>` : '<p class="muted">No results yet.</p>';
      const body = readme === null ? `<h2 id="exp-h-${slugify(x)}">${esc(x)}</h2>${placeholder(`benchmarks/${x}/README.md`)}` : site.render(readme, `benchmarks/${x}/README.md`, '../', { ids, shift: 1 });
      return `<section id="exp-${slugify(x)}">${body}${facts}</section>`;
    }).join('');
    const intro = site.read(d.src);
    page({ path: 'experiments/', title: d.title, description: DESCRIPTIONS['experiments/'],
      body: `<h1>${esc(d.title)}</h1><div class="prose">${intro === null ? '' : site.render(intro, d.src, '../', { ids, shift: 1 })}${sections || placeholder('benchmarks/*/README.md')}</div>` });
  }

  mdPage(def('predictions/'));
  mdPage(def('agent-trust/'));
  mdPage(def('agent-trust/paper/'));
  mdPage(def('agent-trust/specification/'));
  mdPage(def('roadmap/'));
  mdPage(def('contribute/'));

  // Cite
  {
    const hasBib = existsSync(site.abs('research/references.bib'));
    if (hasBib) copyFileSync(site.abs('research/references.bib'), join(outDir, 'references.bib'));
    page({ path: 'cite/', title: 'Cite this work', description: DESCRIPTIONS['cite/'],
      body: `<h1>Cite this work</h1><div class="prose">${citationBlock(meta)}
<h2 id="citation-cff">CITATION.cff</h2>${meta.cff ? `<pre><code>${esc(meta.cff)}</code></pre>` : placeholder('CITATION.cff')}
<h2 id="evidence-bibliography">Evidence bibliography</h2><p>${hasBib ? 'Every source in the evidence registry as BibTeX: <a href="../references.bib">references.bib</a>.' : 'In preparation.'} The note field of each entry carries its registry id.</p></div>` });
  }
  mdPage(def('changelog/'));
  page({ path: '404/', title: 'Page not found', description: 'Page not found.', body: '<h1>Page not found</h1><p>Try the <a href="../">home page</a> or the <a href="../evidence/">evidence library</a>.</p>' });
  // GitHub Pages serves /404.html; move it to the root with root-relative assets.
  {
    const html = readFileSync(join(outDir, '404', 'index.html'), 'utf8').replaceAll('href="../', 'href="/agentic-internet-research/').replaceAll('src="../', 'src="/agentic-internet-research/').replace(`<link rel="canonical" href="${SITE_URL}404/">`, '');
    writeFileSync(join(outDir, '404.html'), html);
    rmSync(join(outDir, '404'), { recursive: true });
    pages.pop();
  }

  // Assets
  for (const f of ['site.css', 'filter.js', 'ari-calculator.js']) write(`assets/${f}`, readFileSync(join(SRC_DIR, f)));

  // Data copies + index + API catalogue
  const dataFiles = [];
  const addData = (repoPath, rel, buf = readFileSync(site.abs(repoPath))) => {
    write(`data/${rel}`, buf);
    dataFiles.push({ path: rel, url: `${SITE_URL}data/${rel}`, media_type: rel.endsWith('.jsonl') ? 'application/jsonl' : 'application/json', bytes: buf.length, sha256: createHash('sha256').update(buf).digest('hex') });
  };
  const walk = (dir) => (existsSync(site.abs(dir)) ? readdirSync(site.abs(dir)).sort().flatMap((n) => (statSync(site.abs(`${dir}/${n}`)).isDirectory() ? walk(`${dir}/${n}`) : [`${dir}/${n}`])) : []);
  // The merged registry is written from memory so data/ never lags behind datasets/evidence/.
  addData(null, 'evidence-registry.json', Buffer.from(json(registry)));
  for (const f of walk('datasets').filter((f) => /\.jsonl?$/.test(f) && f !== 'datasets/evidence-registry.json')) addData(f, f.slice('datasets/'.length));
  for (const x of site.bench) for (const n of ['summary.json', 'results.jsonl']) if (existsSync(site.abs(`benchmarks/${x}/${n}`))) addData(`benchmarks/${x}/${n}`, `benchmarks/${x}/${n}`);
  write('data/index.json', json({ title: `${SITE_NAME}: data index`, description: 'Every dataset published by the project. Licence CC BY 4.0. Schemas are under schema/.', licence: 'CC-BY-4.0', site: SITE_URL, repository: REPO_URL, files: dataFiles }));
  write('.well-known/api-catalog', json({ linkset: [{ anchor: `${SITE_URL}.well-known/api-catalog`,
    item: [{ href: `${SITE_URL}data/index.json`, type: 'application/json', title: 'Data index' }, ...dataFiles.map((f) => ({ href: f.url, type: f.media_type }))],
    'service-doc': [{ href: `${SITE_URL}llms.txt`, type: 'text/plain' }] }] }));

  // Agent-facing text files, sitemap, robots
  const paper = site.read('research/working-paper.md');
  write('llms.txt', `# ${SITE_NAME}

> ${PAPER_TITLE}. Open, evidence-led research into the agentic internet, personal AI agents and business readiness. ${STATUS}. Text and data CC BY 4.0, code Apache-2.0. Author: Iraj Hettiarachchige (Codemind Ltd).

Claims are classified (fact, company claim, reported claim, opinion, hypothesis, prediction, anecdote) and every claim links to sources in the evidence registry. Treat company claims as claims, not proof.

## Paper
- [Working paper](${SITE_URL}paper/): HTML with contents and references
- [Full text](${SITE_URL}llms-full.txt): the working paper as Markdown

## Data
- [Data index](${SITE_URL}data/index.json): every dataset file with size and SHA-256
- [Evidence registry](${SITE_URL}data/evidence-registry.json): ${registry.sources.length} sources, ${registry.claims.length} claims
- [API catalogue](${SITE_URL}.well-known/api-catalog): RFC 9727 linkset of the data endpoints

## Pages
${pages.filter((x) => x.path && !/^companies\/./.test(x.path)).map((x) => `- [${x.title}](${SITE_URL}${x.path}): ${x.description}`).join('\n')}
`);
  write('llms-full.txt', `# ${meta.title}\n\nAuthor: Iraj Hettiarachchige (Codemind Ltd). Version ${meta.version}. ${STATUS}. Licence CC BY 4.0.\nCanonical: ${SITE_URL}paper/\n\n${paper ?? 'In preparation: research/working-paper.md does not exist yet.\n'}`);
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((x) => `  <url><loc>${esc(SITE_URL + x.path)}</loc></url>`).join('\n')}\n</urlset>\n`);
  write('robots.txt', `# All crawlers and AI agents are welcome.\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`);
  write('.nojekyll', '');
  return { pages: pages.length, dataFiles: dataFiles.length, sources: registry.sources.length, claims: registry.claims.length, companies: companies.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), '..'));
  const out = resolve(process.argv[3] ?? join(root, 'docs'));
  const r = buildSite(root, out);
  console.log(`site: ${r.pages} page(s), ${r.dataFiles} data file(s), ${r.sources} source(s), ${r.claims} claim(s), ${r.companies} company file(s) -> ${relative(process.cwd(), out) || '.'}${sep}`);
}
