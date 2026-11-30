// Tiny helpers shared by the demo agents and tests: a cookie-keeping HTTP client that counts
// requests, and regex HTML extraction.
// shortcut: regex parsing only works on this server's own simple, well-formed markup; a real
// browser agent would use a DOM parser or the accessibility tree.

export class Browser {
  constructor(base, userAgent) {
    this.base = base;
    this.userAgent = userAgent;
    this.cookies = new Map();
    this.requests = 0;
  }

  async request(path, { method = 'GET', pairs, headers = {} } = {}) {
    const url = new URL(path, this.base);
    const h = { 'user-agent': this.userAgent, accept: 'text/html', ...headers };
    if (this.cookies.size) h.cookie = [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; ');
    let body;
    if (pairs) {
      body = new URLSearchParams(pairs).toString();
      h['content-type'] = 'application/x-www-form-urlencoded';
    }
    this.requests++;
    const r = await fetch(url, { method, headers: h, body, redirect: 'manual' });
    for (const c of r.headers.getSetCookie()) {
      const [kv, ...attrs] = c.split(';');
      const i = kv.indexOf('=');
      const name = kv.slice(0, i).trim();
      if (attrs.some((a) => /^\s*max-age=0\s*$/i.test(a))) this.cookies.delete(name);
      else this.cookies.set(name, kv.slice(i + 1).trim());
    }
    return { status: r.status, headers: r.headers, location: r.headers.get('location'), text: await r.text() };
  }

  get(path) {
    return this.request(path);
  }

  // Submit a parsed form. pairs replaces the default field values of the same name.
  submit(form, overrides = {}, button) {
    const pairs = formPairs(form).filter(([k]) => !(k in overrides));
    for (const [k, v] of Object.entries(overrides)) for (const x of [v].flat()) pairs.push([k, x]);
    if (button) pairs.push(button);
    if (form.method === 'get') return this.get(`${form.action}?${new URLSearchParams(pairs)}`);
    return this.request(form.action, { method: 'POST', pairs });
  }
}

export const unescapeHtml = (s) =>
  s.replace(/&(amp|lt|gt|quot|#39);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[e]);
const attr = (s, name) => {
  const m = new RegExp(`\\b${name}="([^"]*)"`, 'i').exec(s);
  return m ? unescapeHtml(m[1]) : undefined;
};
const text = (s) => unescapeHtml(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

export function parseForms(html) {
  return [...html.matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form>/gi)].map(([, a, inner]) => ({
    action: attr(a, 'action') ?? '',
    method: (attr(a, 'method') ?? 'get').toLowerCase(),
    inputs: [...inner.matchAll(/<input\b([^>]*)>/gi)].map(([, x]) => ({
      name: attr(x, 'name'), value: attr(x, 'value') ?? '', type: (attr(x, 'type') ?? 'text').toLowerCase(), checked: /\bchecked\b/i.test(x),
    })),
    selects: [...inner.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/gi)].map(([, x, opts]) => ({
      name: attr(x, 'name'), options: [...opts.matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/gi)].map(([, o, t]) => ({ value: attr(o, 'value'), text: text(t), selected: /\bselected\b/i.test(o) })),
    })),
    buttons: [...inner.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)].map(([, x, t]) => ({ name: attr(x, 'name'), value: attr(x, 'value'), text: text(t) })),
  }));
}

export function formPairs(form) {
  const pairs = [];
  for (const i of form.inputs) if (i.name && (i.type !== 'checkbox' || i.checked)) pairs.push([i.name, i.value]);
  for (const s of form.selects) if (s.name && s.options.length) pairs.push([s.name, (s.options.find((o) => o.selected) ?? s.options[0]).value]);
  return pairs;
}

export const parseLinks = (html) => [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map(([, a, t]) => ({ href: attr(a, 'href'), text: text(t) }));

export const parseJsonLd = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map(([, j]) => JSON.parse(j));

// Shared result shape so experiments can compare agents.
export function tracker() {
  const started = Date.now();
  const log = [];
  return {
    log,
    step: (what) => log.push(what),
    result: (outcome, requests, extra = {}) => ({ outcome, steps: log.length, requests, duration_ms: Date.now() - started, failure_reason: null, log, ...extra }),
  };
}
