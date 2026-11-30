import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractHtml, jsonLdNodes } from '../src/html.mjs';

const ld = (json) => `<script type="application/ld+json">${json}</script>`;

test('JSON-LD @graph, top-level arrays and nested potentialAction are all found', () => {
  const h = extractHtml(`<html>${ld('{"@context":"https://schema.org","@graph":[{"@type":"Plumber","name":"P"},{"@type":"WebSite","potentialAction":{"@type":"SearchAction"}}]}')}
  ${ld('[{"@type":"Product","offers":[{"price":"10","priceCurrency":"GBP"}]},{"@type":["Offer","schema:Demand"]}]')}</html>`);
  const types = h.jsonld.nodes.flatMap((n) => n.types);
  for (const t of ['Plumber', 'WebSite', 'SearchAction', 'Product', 'Offer', 'Demand']) assert.ok(types.includes(t), t);
  assert.equal(h.jsonld.blocks, 2);
  assert.equal(h.jsonld.malformed, 0);
  assert.equal(h.jsonld.nodes.filter((n) => n.types.includes('Offer')).length, 2, 'untyped offers are treated as Offer');
});

test('malformed JSON-LD is counted, does not throw, and valid blocks still parse', () => {
  const h = extractHtml(`${ld('{"@type":"Organization",}')}${ld('{"@type":"Organization","name":"Ok"}')}<SCRIPT TYPE='application/ld+json'>not json</SCRIPT>`);
  assert.equal(h.jsonld.blocks, 3);
  assert.equal(h.jsonld.malformed, 2);
  assert.equal(h.jsonld.nodes.length, 1);
  assert.ok(h.jsonld.errors[0].length > 0);
});

test('schema.org URL prefixes are stripped; JSON-LD inside HTML comments is ignored', () => {
  assert.deepEqual(jsonLdNodes([{ '@type': 'http://schema.org/LocalBusiness' }])[0].types, ['LocalBusiness']);
  const h = extractHtml(`<!-- ${ld('{"@type":"Product"}')} -->`);
  assert.equal(h.jsonld.blocks, 0);
});

test('head metadata, microdata, tel and mailto links', () => {
  const h = extractHtml(`<html lang=en-GB><head><title> A &amp; B </title><meta name="Description" content="Desc">
  <link rel="alternate canonical" href="https://x.test/"><meta property="og:title" content="T"><meta property='og:image' content='i.png'></head>
  <body><div itemscope itemtype="https://schema.org/Product"></div><a href="tel:+44123">c</a><a href='mailto:a@x.test'>m</a></body></html>`);
  assert.equal(h.lang, 'en-GB');
  assert.equal(h.title, 'A & B');
  assert.equal(h.description, 'Desc');
  assert.equal(h.canonical, 'https://x.test/');
  assert.deepEqual(h.og, { 'og:title': 'T', 'og:image': 'i.png' });
  assert.deepEqual(h.microdata, ['https://schema.org/Product']);
  assert.deepEqual(h.tel, ['tel:+44123']);
  assert.deepEqual(h.mailto, ['mailto:a@x.test']);
});

test('hostile markup parses in linear time: 100k unclosed <title>, <!--, <meta and <script>', () => {
  for (const open of ['<title>', '<!--', '<meta ', '<script>', '<link ']) {
    const t0 = Date.now();
    extractHtml(`<html>${open.repeat(100_000)}`);
    assert.ok(Date.now() - t0 < 1000, `${open} took ${Date.now() - t0} ms`);
  }
});

test('deeply nested JSON-LD and out-of-range entities do not throw', () => {
  const h = extractHtml(`<title>&#99999999; &#x110000; ok</title>${ld('['.repeat(20_000) + ']'.repeat(20_000))}${ld('{"@type":"Organization"}')}`);
  assert.equal(h.title, '&#99999999; &#x110000; ok');
  assert.equal(h.jsonld.nodes.length, 1);
});

test('<metadata> and <scripts> are not mistaken for <meta> and <script>', () => {
  const h = extractHtml('<metadata name="description" content="no"><scripts type="application/ld+json">{"@type":"X"}</scripts>');
  assert.equal(h.description, null);
  assert.equal(h.jsonld.blocks, 0);
});
