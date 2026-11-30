import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { validateRepo, validateSchema, isCalendarDate } from './validate-datasets.mjs';
import { mergeRegistry, toBibtex, bibEscape } from '../scripts/build-refs.mjs';
import { buildSite, normaliseWeights, safeUrl, tocHtml, linkCitations, createSite } from '../scripts/build-site.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const valid = join(here, 'fixtures', 'valid');
const invalid = join(here, 'fixtures', 'invalid');

test('valid fixture passes validation', () => {
  const { errors, stats } = validateRepo(valid);
  assert.deepEqual(errors, []);
  assert.equal(stats.claims, 3);
  assert.equal(stats.companies, 1);
});

test('invalid fixture reports every class of error', () => {
  const { errors } = validateRepo(invalid);
  const expect = [
    /broken\.json: invalid JSON/,
    /other\.json: topic "different" must match the file name/,
    /duplicate id "src-dup"/,
    /accessed "2026-02-30" is not a real calendar date/,
    /accessed "2999-01-01" is in the future/,
    /verified-multiple but cites 1 source/,
    /cites unknown source "src-missing"/,
    /claim id "clm-wrongtopic-003" must start with "clm-protocols-"/,
    /missing required property "order_tracking"/,
    /\$\.profile: "shop" is not one of/,
    /slug "renamed" must match the file name/,
    /capability public_api cites unknown source "src-nowhere"/,
    /results\.jsonl:1: \$\.outcome: "won"/,
    /trials is 3 but results\.jsonl has 1 line/,
    /clm-protocols-001 is verified-multiple but cites 1 verified source/,
    /clm-protocols-002 is verified-single but cites 0 verified source/,
    /clm-protocols-004 is verified-multiple but cites 1 verified source/, // two ids, one URL
    /clm-protocols-005 is verified-single but cites 0 verified source/,
    /example\.json: \$: unexpected property "constructor"/,
    /capability partner_api is "public-production" but cites no source/,
  ];
  for (const re of expect) assert.ok(errors.some((e) => re.test(e)), `expected an error matching ${re}\n${errors.join('\n')}`);
  assert.equal(errors.length, expect.length, errors.join('\n'));
});

test('validator CLI exits non-zero on errors and zero when clean', () => {
  const cli = join(here, 'validate-datasets.mjs');
  assert.equal(spawnSync(process.execPath, [cli, valid]).status, 0);
  const bad = spawnSync(process.execPath, [cli, invalid], { encoding: 'utf8' });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /Dataset validation FAILED with \d+ error/);
});

test('schema subset: types, nullables, nested refs', () => {
  const schema = { type: 'object', required: ['a'], properties: { a: { $ref: '#/$defs/n' } }, additionalProperties: false, $defs: { n: { type: ['integer', 'null'], minimum: 1 } } };
  assert.deepEqual(validateSchema({ a: null }, schema), []);
  assert.deepEqual(validateSchema({ a: 0 }, schema), ['$.a: must be >= 1']);
  assert.deepEqual(validateSchema({ a: 'x', b: 1 }, schema), ['$.a: expected integer or null, got string', '$: unexpected property "b"']);
  assert.throws(() => validateSchema(1, { oneOf: [] }), /not supported/);
  // Inherited Object properties are neither schema properties nor present values.
  assert.deepEqual(validateSchema(JSON.parse('{"toString":1,"__proto__":{}}'), { type: 'object', properties: {}, additionalProperties: false }), ['$: unexpected property "toString"', '$: unexpected property "__proto__"']);
  assert.deepEqual(validateSchema({}, { type: 'object', required: ['toString'] }), ['$: missing required property "toString"']);
  assert.ok(isCalendarDate('2024-02-29'));
  assert.ok(!isCalendarDate('2023-02-29'));
});

test('build-refs merges by URL, rewrites aliases and is deterministic', () => {
  const reg = mergeRegistry(valid);
  assert.deepEqual(reg.sources.map((s) => s.id), ['src-example-dup-url', 'src-example-paper']);
  assert.deepEqual(reg.sources[0].aliases, ['src-example-spec']);
  assert.deepEqual(reg.sources[0].topics, ['payments', 'protocols']);
  assert.deepEqual(reg.claims.find((c) => c.id === 'clm-payments-001').sources, ['src-example-dup-url']);
  const bib = toBibtex(reg);
  assert.equal(bib, toBibtex(mergeRegistry(valid)));
  assert.match(bib, /@online\{src-example-dup-url,/);
  assert.match(bib, /@article\{src-example-paper,[\s\S]*author = \{A\. Researcher \\& B\. Colleague\}/);
  assert.match(bib, /urldate = \{2026-11-30\}/);
  assert.match(bib, /note = \{Registry id: src-example-dup-url, src-example-spec; source type: standard\}/);
  assert.equal(bibEscape('50% of $x_1 {a} #1 & ~^'), '50\\% of \\$x\\_1 \\{a\\} \\#1 \\& \\textasciitilde{}\\textasciicircum{}');
});

test('build-refs keeps a main-topic id canonical over a src-ati-* id for the same URL', () => {
  const root = mkdtempSync(join(tmpdir(), 'refs-ati-'));
  try {
    const dir = join(root, 'datasets', 'evidence');
    cpSync(join(valid, 'datasets', 'evidence'), dir, { recursive: true });
    const src = { id: 'src-ati-x', title: 'ATI copy', url: 'https://example.org/paper', publisher: 'X', author: null,
      published: 'unknown', accessed: '2026-11-30', source_type: 'news', verified: false };
    writeFileSync(join(dir, 'ati-x.json'), JSON.stringify({ topic: 'ati-x', title: 'ATI', as_of: '2026-11-30', sources: [src], claims: [] }));
    const reg = mergeRegistry(root);
    const hit = reg.sources.find((s) => s.aliases?.includes('src-ati-x'));
    assert.ok(hit && !hit.id.startsWith('src-ati-'));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('ARI weights: capability-keyed, category-keyed and unrecognised shapes', () => {
  const a = normaliseWeights({ profiles: { retailer: { public_api: 2, automated_checkout: 1 } } });
  assert.deepEqual(a.profiles, ['retailer']);
  assert.equal(a.categories.length, 13);
  assert.equal(a.categories.find((c) => c.id === 'public_api').weights.retailer, 2);
  const b = normaliseWeights({
    categories: [{ id: 'discovery', name: 'Discovery', capabilities: ['agent_product_discovery', 'public_api'] }, { id: 'pay', capabilities: ['public_api', 'agent_payments'] }],
    profiles: { retailer: { weights: { discovery: 0.6, pay: 0.4 } } },
  });
  assert.deepEqual(b.categories.map((c) => [c.label, c.capabilities, c.weights.retailer]), [['Discovery', ['agent_product_discovery', 'public_api'], 0.6], ['Pay', ['agent_payments'], 0.4]]);
  assert.equal(normaliseWeights({ hello: 'world' }), null);
  assert.equal(normaliseWeights({ profiles: { retailer: { nothing_known: 1 } } }), null);
});

test('site builds from fixtures: placeholders, escaping, citations, agent files', () => {
  const out = mkdtempSync(join(tmpdir(), 'site-test-'));
  try {
    const r = buildSite(valid, out);
    assert.ok(r.pages >= 17);
    const read = (p) => readFileSync(join(out, p), 'utf8');
    for (const p of ['index.html', 'paper/index.html', 'methodology/index.html', 'ari/index.html', 'companies/index.html', 'companies/example/index.html', 'evidence/index.html', 'cite/index.html', '404.html', '.nojekyll', 'robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt', '.well-known/api-catalog', 'data/index.json', 'data/evidence-registry.json', 'data/companies/example.json', 'data/benchmarks/example-run/summary.json', 'assets/site.css']) {
      assert.ok(existsSync(join(out, p)), `missing ${p}`);
    }
    assert.match(read('methodology/index.html'), /In preparation/);
    const paper = read('paper/index.html');
    assert.match(paper, /"@type":"ScholarlyArticle"/);
    assert.match(paper, /"name":"Iraj Hettiarachchige"/);
    assert.doesNotMatch(paper, /<script>alert/);
    assert.match(paper, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    assert.doesNotMatch(paper, /href="javascript:/i);
    assert.doesNotMatch(paper, /<img[^>]+example\.org/);
    assert.match(paper, /<a href="#ref-src-example-dup-url">src-example-spec<\/a>/);
    assert.match(paper, /<li id="ref-src-example-dup-url">/);
    assert.match(paper, /<a href="\.\.\/evidence\/#clm-protocols-001">/);
    assert.match(paper, /href="\.\.\/methodology\/"/);
    assert.match(paper, /href="\.\.\/data\/evidence\/protocols\.json"/);
    assert.match(paper, /<nav class="toc" aria-label="Contents">/);
    assert.match(read('evidence/index.html'), /"@type":"Dataset"[^<]*"license":"https:\/\/creativecommons\.org\/licenses\/by\/4\.0\/"/);
    assert.match(read('companies/example/index.html'), /Example specification src-example-dup-url/);
    const catalog = JSON.parse(read('.well-known/api-catalog'));
    assert.ok(catalog.linkset[0].item.some((i) => i.href.endsWith('/data/evidence-registry.json')));
    assert.match(read('robots.txt'), /User-agent: \*\nAllow: \//);
    assert.match(read('llms-full.txt'), /# Fixture paper/);
    for (const f of ['index.html', 'evidence/index.html', 'ari/index.html']) {
      const html = read(f);
      assert.match(html, /<a class="skip" href="#main">/);
      assert.match(html, /<main id="main"/);
      assert.match(html, /application\/ld\+json/);
      assert.doesNotMatch(html, /(src|href)="https?:\/\/[^"]+\.(js|css)"/, 'no external scripts or styles');
    }
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('agent-trust sub-pages: rendered, escaped, cross-linked, kept out of the nav', () => {
  const out = mkdtempSync(join(tmpdir(), 'site-test-'));
  try {
    buildSite(valid, out);
    const read = (p) => readFileSync(join(out, p), 'utf8');
    const paper = read('agent-trust/paper/index.html');
    assert.match(paper, /Fixture trust paper/);
    assert.doesNotMatch(paper, /<script>alert/);
    assert.match(paper, /href="\.\.\/\.\.\/agent-trust\/specification\/"/);
    assert.match(paper, /<a href="\.\.\/\.\.\/agent-trust\/" aria-current="page">/);
    const spec = read('agent-trust/specification/index.html');
    assert.match(spec, /Fixture policy/);
    assert.match(spec, /href="\.\.\/\.\.\/agent-trust\/paper\/"/);
    assert.doesNotMatch(spec, /href="javascript:/i);
    assert.doesNotMatch(read('index.html'), /Agent trust paper|Agent trust working paper|OATP specification|Open Agent Trust Profiles/, 'sub-pages stay out of the nav and home cards');
    assert.match(read('sitemap.xml'), /agent-trust\/paper\//);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('site build refuses to wipe anything but docs/ or an empty or previous-build folder outside the repository', () => {
  assert.throws(() => buildSite(valid, valid), /refusing to wipe/);
  assert.throws(() => buildSite(valid, dirname(valid)), /refusing to wipe/);
  assert.throws(() => buildSite(valid, join(valid, 'research')), /refusing to wipe/);
  assert.ok(existsSync(join(valid, 'research', 'working-paper.md')));
  const full = mkdtempSync(join(tmpdir(), 'site-full-'));
  try {
    writeFileSync(join(full, 'keep.txt'), 'x');
    assert.throws(() => buildSite(valid, full), /refusing to wipe/);
    assert.ok(existsSync(join(full, 'keep.txt')));
  } finally { rmSync(full, { recursive: true, force: true }); }
});

test('site build stops on invalid data: script URLs and path-traversal slugs never reach the output', () => {
  for (const [file, edit] of [
    ['datasets/evidence/protocols.json', (d) => { d.sources[0].url = 'javascript:alert(document.domain)//'; }],
    ['datasets/companies/example.json', (d) => { d.slug = '../../../escaped'; }],
  ]) {
    const repo = mkdtempSync(join(tmpdir(), 'site-repo-'));
    const out = mkdtempSync(join(tmpdir(), 'site-out-'));
    try {
      cpSync(valid, repo, { recursive: true });
      const d = JSON.parse(readFileSync(join(repo, file), 'utf8'));
      edit(d);
      writeFileSync(join(repo, file), JSON.stringify(d));
      assert.throws(() => buildSite(repo, out), /dataset validation failed/);
      assert.ok(!existsSync(join(out, 'index.html')));
    } finally {
      rmSync(repo, { recursive: true, force: true });
      rmSync(out, { recursive: true, force: true });
    }
  }
  assert.equal(safeUrl('https://example.org/a'), 'https://example.org/a');
  for (const u of ['javascript:alert(1)//', ' JaVaScRiPt:alert(1)', 'data:text/html,x', 'vbscript:x', '/relative', 'not a url']) assert.equal(safeUrl(u), null, u);
});

test('contents list nests valid HTML; added sections keep their ids; ids are not linked inside code', () => {
  const toc = (ds) => tocHtml(ds.map((depth, i) => ({ depth, id: `h${i}`, html: `H${i}` })));
  assert.match(toc([2, 3, 2]), /<ol><li><a href="#h0">H0<\/a><ol><li><a href="#h1">H1<\/a><\/li><\/ol><\/li><li><a href="#h2">H2<\/a><\/li><\/ol><\/nav>$/);
  assert.match(toc([3, 2]), /<ol><li><ol><li><a href="#h0">H0<\/a><\/li><\/ol><\/li><li><a href="#h1">H1<\/a><\/li><\/ol><\/nav>$/);
  const html = createSite(valid).render('## References\n\n## Contents\n\n## How to cite\n', 'x.md', '');
  assert.match(html, /id="references-2"[\s\S]*id="contents-2"[\s\S]*id="how-to-cite-2"/);
  const reg = mergeRegistry(valid);
  const { html: linked, cited } = linkCitations('<p>src-example-paper my-src-example-paper <code>src-example-paper</code></p><pre>clm-protocols-001</pre>', reg, '../evidence/');
  assert.equal(linked, '<p><a href="#ref-src-example-paper">src-example-paper</a> my-src-example-paper <code>src-example-paper</code></p><pre>clm-protocols-001</pre>');
  assert.deepEqual(cited, ['src-example-paper']);
});
