// Minimal RFC 9651 Structured Field Values: the subset OATP needs (items, inner lists,
// parameters, lists, dictionaries; strings, tokens, integers, decimals, booleans, byte sequences).
// shortcut: no Date or Display String types (RFC 9651 sections 3.3.7-3.3.8); add if a header needs them.

class Parser {
  constructor(s) { this.s = s; this.i = 0; }
  fail(m) { throw new Error(`structured field: ${m} at ${this.i}`); }
  peek() { return this.s[this.i]; }
  sp() { while (this.peek() === ' ') this.i++; }
  ows() { while (this.peek() === ' ' || this.peek() === '\t') this.i++; }
  done() { return this.i >= this.s.length; }
  match(re) { const m = re.exec(this.s.slice(this.i)); if (m) this.i += m[0].length; return m && m[0]; }

  bareItem() {
    const c = this.peek();
    if (c === '"') return this.string();
    if (c === ':') return this.bytes();
    if (c === '?') { this.i++; const b = this.s[this.i++]; if (b === '1') return true; if (b === '0') return false; this.fail('boolean'); }
    if (c === '-' || (c >= '0' && c <= '9')) {
      const n = this.match(/^-?[0-9]{1,15}(\.[0-9]{1,3})?/); if (!n) this.fail('number'); return Number(n);
    }
    if (c && /[A-Za-z*]/.test(c)) return { token: this.match(/^[A-Za-z*][A-Za-z0-9!#$%&'*+\-.^_`|~:/]*/) };
    this.fail('bare item');
  }
  string() {
    this.i++;
    let out = '';
    while (!this.done()) {
      const c = this.s[this.i++];
      if (c === '\\') { const n = this.s[this.i++]; if (n !== '"' && n !== '\\') this.fail('escape'); out += n; }
      else if (c === '"') return out;
      else { const code = c.charCodeAt(0); if (code < 0x20 || code > 0x7e) this.fail('string char'); out += c; }
    }
    this.fail('unterminated string');
  }
  bytes() {
    this.i++;
    const b = this.match(/^[A-Za-z0-9+/=]*/);
    if (this.s[this.i++] !== ':') this.fail('byte sequence');
    return { bytes: Buffer.from(b, 'base64') };
  }
  key() { return this.match(/^[a-z*][a-z0-9_\-.*]*/) ?? this.fail('key'); }
  params() {
    const p = {};
    while (this.peek() === ';') {
      this.i++; this.sp();
      const k = this.key();
      p[k] = true;
      if (this.peek() === '=') { this.i++; p[k] = this.bareItem(); }
    }
    return p;
  }
  item() { const value = this.bareItem(); return { value, params: this.params() }; }
  member() {
    if (this.peek() !== '(') return this.item();
    this.i++;
    const items = [];
    for (;;) {
      this.sp();
      if (this.peek() === ')') { this.i++; return { value: items, params: this.params(), inner: true }; }
      if (this.done()) this.fail('unterminated inner list');
      items.push(this.item());
      if (this.peek() !== ' ' && this.peek() !== ')') this.fail('inner list');
    }
  }
  sep() { this.ows(); if (this.done()) return false; if (this.s[this.i++] !== ',') this.fail('expected ,'); this.ows(); if (this.done()) this.fail('trailing comma'); return true; }
}

function run(s, fn) { const p = new Parser(String(s).trim()); const v = fn(p); if (!p.done()) p.fail('trailing characters'); return v; }

export const parseItem = (s) => run(s, (p) => p.item());
export const parseList = (s) => run(s, (p) => { const out = []; if (p.done()) return out; do out.push(p.member()); while (p.sep()); return out; });
export const parseDictionary = (s) => run(s, (p) => {
  const out = new Map();
  if (p.done()) return out;
  do {
    const k = p.key();
    if (p.peek() === '=') { p.i++; out.set(k, p.member()); } else out.set(k, { value: true, params: p.params() });
  } while (p.sep());
  return out;
});

export function serializeBareItem(v) {
  if (typeof v === 'string') { if (!/^[\x20-\x7e]*$/.test(v)) throw new Error('non-ASCII string'); return `"${v.replace(/[\\"]/g, '\\$&')}"`; }
  if (typeof v === 'number') return String(v);
  if (v === true) return '?1';
  if (v === false) return '?0';
  if (v?.bytes) return `:${Buffer.from(v.bytes).toString('base64')}:`;
  if (v?.token) return v.token;
  throw new Error('cannot serialise item');
}
export const serializeParams = (p = {}) => Object.entries(p).map(([k, v]) => (v === true ? `;${k}` : `;${k}=${serializeBareItem(v)}`)).join('');
export const serializeInnerList = (items, params) => `(${items.map((it) => serializeBareItem(it.value) + serializeParams(it.params)).join(' ')})${serializeParams(params)}`;
export const serializeStringList = (strings) => strings.map(serializeBareItem).join(', ');
