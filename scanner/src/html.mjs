// Static HTML extraction without a DOM and without running scripts.
// shortcut: indexOf tag scanning, not a full HTML5 parser; good enough for head metadata and JSON-LD.
// Every scan moves forward only, so hostile markup (unclosed tags, comments, scripts) costs linear time.

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export const decode = (s) => String(s).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
  if (e[0] === '#') {
    const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    return n <= 0x10ffff ? String.fromCodePoint(n) : m;
  }
  return ENTITIES[e.toLowerCase()] ?? m;
});

export function attrs(tagText) {
  const out = {};
  const re = /([^\s=\/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  for (const m of tagText.replace(/^<\s*[a-z0-9-]+/i, '').matchAll(re)) out[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? '');
  return out;
}

const lowerAscii = (s) => s.replace(/[A-Z]+/g, (c) => c.toLowerCase()); // same length, so indices stay aligned

/** Each `<name ...>` as [start, end, closeStart|-1]; with close, also finds the matching `</name`. Linear, forward-only. */
function spans(src, lc, name, close = false) {
  const out = [];
  for (let i = lc.indexOf(`<${name}`); i !== -1; i = lc.indexOf(`<${name}`, i + 1)) {
    if (/\w/.test(lc[i + name.length + 1] ?? '')) continue; // \b: <metadata> is not <meta>
    const gt = lc.indexOf('>', i);
    if (gt === -1) break; // no '>' left, so no later tag can close either
    if (!close) { out.push([i, gt + 1, -1]); i = gt; continue; }
    const end = lc.indexOf(`</${name}`, gt);
    if (end === -1) break;
    out.push([i, gt + 1, end]); i = end;
  }
  return out;
}
const tags = (src, lc, name) => spans(src, lc, name).map(([a, b]) => attrs(src.slice(a, b)));

/** Raw text of the first <title>, or ''. */
export function titleOf(html) {
  const src = String(html);
  const [t] = spans(src, lowerAscii(src), 'title', true);
  return t ? src.slice(t[1], t[2]) : '';
}

function stripComments(html) {
  let out = ''; let i = 0;
  for (let a; (a = html.indexOf('<!--', i)) !== -1;) {
    out += html.slice(i, a);
    const b = html.indexOf('-->', a + 4);
    if (b === -1) return out; // unclosed comment runs to the end, as in browsers
    i = b + 3;
  }
  return out + html.slice(i);
}

export const normaliseType = (t) => String(t).replace(/^(https?:\/\/schema\.org\/|schema:)/i, '');

/** Every object with an @type anywhere in the JSON-LD (covers @graph, arrays and nesting), up to a depth and visit limit. */
export function jsonLdNodes(values) {
  const nodes = []; let visits = 0;
  const walk = (v, key, depth = 0) => {
    if (depth > 64 || ++visits > 50_000) return;
    if (Array.isArray(v)) return v.forEach((x) => walk(x, key, depth + 1));
    if (!v || typeof v !== 'object') return;
    const types = [].concat(v['@type'] ?? (key === 'offers' ? 'Offer' : [])).map(normaliseType);
    if (types.length) nodes.push({ types, node: v });
    for (const [k, x] of Object.entries(v)) if (k !== '@context') walk(x, k, depth + 1);
  };
  values.forEach((v) => walk(v));
  return nodes;
}

export function extractHtml(html) {
  const src = stripComments(String(html));
  const lc = lowerAscii(src);
  const head = {
    lang: tags(src, lc, 'html')[0]?.lang || null,
    title: decode(titleOf(src)).replace(/\s+/g, ' ').trim() || null,
  };
  const metas = tags(src, lc, 'meta');
  const meta = (k) => metas.find((m) => (m.name || m.property || '').toLowerCase() === k)?.content?.trim() || null;
  head.description = meta('description');
  head.og = Object.fromEntries(metas.filter((m) => /^og:/i.test(m.property || '')).map((m) => [m.property.toLowerCase(), m.content || '']));
  head.canonical = tags(src, lc, 'link').find((l) => (l.rel || '').toLowerCase().split(/\s+/).includes('canonical'))?.href || null;

  const jsonld = { blocks: 0, malformed: 0, errors: [], values: [] };
  for (const [a, b, end] of spans(src, lc, 'script', true)) {
    if ((attrs(src.slice(a, b)).type || '').toLowerCase().trim() !== 'application/ld+json') continue;
    jsonld.blocks++;
    try { jsonld.values.push(JSON.parse(src.slice(b, end).trim())); } catch (e) { jsonld.malformed++; jsonld.errors.push(e.message.slice(0, 120)); }
  }
  jsonld.nodes = jsonLdNodes(jsonld.values);

  const links = tags(src, lc, 'a').map((a) => a.href || '');
  return {
    ...head,
    jsonld,
    microdata: [...new Set([...src.matchAll(/\bitemtype\s*=\s*["']?([^"'\s>]+)/gi)].map((m) => m[1]))],
    tel: [...new Set(links.filter((h) => /^tel:/i.test(h)))],
    mailto: [...new Set(links.filter((h) => /^mailto:/i.test(h)))],
  };
}
