// Markdown and HTML renderers for a scan report. All report text is treated as untrusted.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// Site text in Markdown: escape every character that could start a link, image, emphasis, heading or code span.
const cell = (s) => String(s ?? '').replace(/[\r\n]+/g, ' ').replace(/[\\`*_[\]()!#|~]/g, '\\$&').replace(/[<>]/g, (c) => (c === '<' ? '&lt;' : '&gt;'));
// Code span: Markdown syntax inside is literal; pipes (table syntax), backticks (span end) and <> (lax renderers) are still neutralised.
const code = (s) => (s == null || s === '' ? '' : `\`${String(s).replace(/[\r\n]+/g, ' ').replace(/`/g, "'").replace(/\|/g, '\\|').replace(/[<>]/g, (c) => (c === '<' ? '&lt;' : '&gt;'))}\``);
const num = (n) => (n == null ? 'n/a' : n.toFixed(2));

export function toMarkdown(r) {
  const lines = [
    `# Agent readiness scan: ${cell(r.site_origin)}`, '',
    `> ${r.summary}`, '',
    `- Scanned: ${r.scanned_at} with ${r.scanner.name} ${r.scanner.version}`,
    `- User-Agent: \`${r.user_agent}\` (robots.txt obeyed for \`${r.robots_token}\`)`,
    `- Requests made: ${r.requests_made} of ${r.request_cap}`, '',
    '## Passive indicators by ARI category', '',
    '| Category | ARI weight | Passive indicator (0-1) | Coverage | Explanation |', '|---|---|---|---|---|',
    ...Object.entries(r.indicators).map(([k, v]) => `| ${k} | ${v.ari_weight} | ${num(v.indicator)} | ${num(v.coverage)} | ${cell(v.explanation)} |`), '',
    '## Cannot be verified passively', '', ...r.cannot_verify_passively.map((c) => `- ${cell(c)}`), '',
    '## Findings', '',
    '| ID | Category | State | Confidence | Observation | Evidence |', '|---|---|---|---|---|---|',
    ...r.findings.map((f) => `| ${f.id} | ${f.category} | ${f.state} | ${f.confidence} | ${cell(f.observation)}${f.reason ? ` (${cell(f.reason)})` : ''} | ${code(f.evidence.url)} ${f.evidence.status ?? ''} ${code(f.evidence.excerpt)} |`),
    '',
  ];
  return lines.join('\n');
}

export const STYLE = `:root{color-scheme:light dark;--fg:#1a1a1a;--bg:#fff;--muted:#555;--line:#ccc;--ok:#0a6b2d;--no:#8a2c0d;--unk:#5b4a00}
@media (prefers-color-scheme:dark){:root{--fg:#eee;--bg:#161616;--muted:#aaa;--line:#444;--ok:#6fd58f;--no:#ff9b7a;--unk:#e6cf5c}}
body{font:16px/1.5 system-ui,sans-serif;color:var(--fg);background:var(--bg);max-width:72rem;margin:0 auto;padding:1rem}
table{border-collapse:collapse;width:100%;margin:1rem 0;display:block;overflow-x:auto}th,td{border:1px solid var(--line);padding:.35rem .5rem;text-align:left;vertical-align:top}
.note{border-left:4px solid var(--unk);padding:.5rem 1rem}.muted{color:var(--muted)}code{word-break:break-all}
.observed{color:var(--ok)}.not-observed{color:var(--no)}.unknown,.blocked{color:var(--unk)}
label{display:block;font-weight:600;margin-bottom:.25rem}input[type=url]{width:100%;max-width:40rem;font:inherit;padding:.4rem}button{font:inherit;padding:.4rem 1rem;margin-top:.5rem}`;

export function reportBody(r) {
  return `<h1>Agent readiness scan: ${esc(r.site_origin)}</h1>
<p class="note"><strong>${esc(r.summary)}</strong></p>
<p class="muted">Scanned ${esc(r.scanned_at)} by ${esc(r.scanner.name)} ${esc(r.scanner.version)} as <code>${esc(r.user_agent)}</code>; robots.txt obeyed for <code>${esc(r.robots_token)}</code>; ${esc(r.requests_made)} of ${esc(r.request_cap)} requests used.</p>
<h2>Passive indicators by ARI category</h2>
<table><caption class="muted">Indicator = weighted share of passive signals observed; not an ARI score.</caption>
<thead><tr><th scope="col">Category</th><th scope="col">ARI weight</th><th scope="col">Indicator (0-1)</th><th scope="col">Coverage</th><th scope="col">Explanation</th></tr></thead><tbody>
${Object.entries(r.indicators).map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v.ari_weight)}</td><td>${esc(num(v.indicator))}</td><td>${esc(num(v.coverage))}</td><td>${esc(v.explanation)}</td></tr>`).join('\n')}
</tbody></table>
<h2>Cannot be verified passively</h2><ul>${r.cannot_verify_passively.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
<h2>Findings</h2>
<table><thead><tr><th scope="col">ID</th><th scope="col">Category</th><th scope="col">State</th><th scope="col">Confidence</th><th scope="col">Observation</th><th scope="col">Evidence</th></tr></thead><tbody>
${r.findings.map((f) => `<tr><th scope="row"><code>${esc(f.id)}</code></th><td>${esc(f.category)}</td><td class="${esc(f.state)}">${esc(f.state)}</td><td>${esc(f.confidence)}</td><td>${esc(f.observation)}${f.reason ? ` <span class="muted">(${esc(f.reason)})</span>` : ''}</td><td><code>${esc(f.evidence.url)}</code> ${esc(f.evidence.status ?? '')}${f.evidence.excerpt ? `<br><code class="muted">${esc(f.evidence.excerpt)}</code>` : ''}</td></tr>`).join('\n')}
</tbody></table>`;
}

export const page = (title, body) => `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${STYLE}</style></head><body><main>${body}</main></body></html>\n`;

export const toHtml = (r) => page(`ARI scan: ${r.site_origin}`, reportBody(r));
export { esc };
