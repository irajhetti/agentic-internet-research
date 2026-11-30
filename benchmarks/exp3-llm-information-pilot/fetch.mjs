// Fetch helper used for Experiment 3. Usage: node fetch.mjs <business> <url> | node fetch.mjs --self-test
// robots.txt-checked (most restrictive of '*' and any group naming the tokens below), capped at 15 requests per
// business, >= 2 s between requests. Writes state.json, fetchlog.jsonl and pages/ next to this file, so copy it to a
// scratch directory before running. Fetch /robots.txt for a host before any other path on that host.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, appendFileSync, mkdirSync } from 'node:fs';
const DIR = new URL('.', import.meta.url).pathname;
const UA = 'ari-exp3-pilot/0.1 (Claude Code subagent; research pilot; +https://github.com/irajhetti/agentic-internet-research)';
const TOKENS = ['ari-exp3-pilot', 'claude-user', 'claudebot', 'anthropic-ai']; // most restrictive of these + '*'
const [biz, url] = process.argv.slice(2);
const SELF_TEST = biz === '--self-test';
const st = existsSync(DIR + 'state.json') ? JSON.parse(readFileSync(DIR + 'state.json', 'utf8')) : { counts: {}, last: 0 };
const save = () => writeFileSync(DIR + 'state.json', JSON.stringify(st));
const n = (st.counts[biz] ?? 0);
if (!SELF_TEST && n >= 15) { console.log('CAP: 15 fetches used for', biz); process.exit(2); }
function selfTest() {
  const g = parseRobots('User-agent: *\nDisallow: /*?*search=\nDisallow: /results$\nAllow: /a/b\nDisallow: /a\n\nUser-agent: ClaudeBot\nDisallow: /\n');
  const t = (tok, p, want) => { if (allowed(g, tok, p).ok !== want) throw new Error(`self-test failed: ${tok} ${p}`); };
  t('ari-exp3-pilot', '/c/x?search=milk', false); t('ari-exp3-pilot', '/results', false); t('ari-exp3-pilot', '/results/1', true);
  t('ari-exp3-pilot', '/a/b/c', true); t('ari-exp3-pilot', '/a/c', false); t('claudebot', '/anything', false);
  console.log('self-test passed');
}


function parseRobots(txt) {
  const groups = []; let cur = null, lastUA = false;
  for (let line of txt.split(/\r?\n/)) {
    line = line.replace(/#.*/, '').trim(); if (!line) continue;
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/); if (!m) continue;
    const k = m[1].toLowerCase(), v = m[2].trim();
    if (k === 'user-agent') { if (!lastUA) { cur = { agents: [], rules: [] }; groups.push(cur); } cur.agents.push(v.toLowerCase()); lastUA = true; }
    else { lastUA = false; if (cur && (k === 'allow' || k === 'disallow')) cur.rules.push([k, v]); }
  }
  return groups;
}
const rx = (p) => new RegExp('^' + p.replace(/[.+?^${}()|[\]\\]/g, (c) => (c === '$' ? '$' : '\\' + c)).replace(/\\\$$/, '$').replace(/\*/g, '.*'));
function allowed(groups, token, path) {
  let g = groups.filter((x) => x.agents.some((a) => a !== '*' && token.includes(a)));
  if (!g.length) g = groups.filter((x) => x.agents.includes('*'));
  let best = null;
  for (const grp of g) for (const [k, v] of grp.rules) {
    if (k === 'disallow' && v === '') continue;
    let re; try { re = rx(v); } catch { continue; }
    if (re.test(path) && (!best || v.length > best[1].length || (v.length === best[1].length && k === 'allow'))) best = [k, v];
  }
  return { ok: !best || best[0] === 'allow', rule: best, group: g.flatMap((x) => x.agents).join(',') || '(none)' };
}

if (SELF_TEST) { selfTest(); process.exit(0); }
const u = new URL(url);
mkdirSync(DIR + 'pages', { recursive: true });

const wait = () => { const d = st.last + 2000 - Date.now(); if (d > 0) execFileSync('sleep', [String(d / 1000)]); };
function get(target, out) {
  wait();
  const t0 = Date.now();
  let meta;
  try {
    meta = execFileSync('curl', ['-sS', '-L', '--max-redirs', '5', '--compressed', '-m', '25', '-A', UA, '-H', 'Accept-Language: en-GB,en;q=0.9',
      '-o', out, '-w', '%{http_code} %{url_effective} %{size_download} %{content_type}', target], { encoding: 'utf8' });
  } catch (e) { meta = `000 ${target} 0 error:${(e.stderr || e.message).toString().trim().slice(0, 120)}`; }
  st.last = Date.now(); st.counts[biz] = (st.counts[biz] ?? 0) + 1; save();
  const [code, eff, size, ctype] = meta.split(' ');
  const rec = { ts: new Date(t0).toISOString(), biz, url: target, code: +code, final: eff, size: +size, ctype, ms: Date.now() - t0, n: st.counts[biz], file: out };
  appendFileSync(DIR + 'fetchlog.jsonl', JSON.stringify(rec) + '\n');
  return rec;
}

const robotsFile = DIR + 'pages/' + u.host + '.robots.txt';
if (u.pathname !== '/robots.txt') {
  if (!existsSync(robotsFile)) { console.log('NO ROBOTS CACHED for', u.host, '- fetch', u.origin + '/robots.txt first'); process.exit(3); }
  const groups = parseRobots(readFileSync(robotsFile, 'utf8'));
  const path = u.pathname + u.search;
  for (const t of TOKENS) {
    const r = allowed(groups, t, path);
    if (!r.ok) { console.log(`ROBOTS-DISALLOWED for token ${t} (group ${r.group}) rule ${r.rule.join(': ')} path ${path}`); process.exit(4); }
  }
}
const out = u.pathname === '/robots.txt' ? robotsFile : DIR + 'pages/' + biz + '-' + (st.counts[biz] ?? 0) + '.html';
const rec = get(url, out);
let body = ''; try { body = readFileSync(out, 'utf8'); } catch {}
const challenge = /captcha|challenge-platform|cf-chl|_Incapsula_|px-captcha|perimeterx|Access Denied|Pardon Our Interruption|bot detection|are you a robot|akamai.*reference/i.test(body.slice(0, 20000));
console.log(JSON.stringify(rec), challenge ? 'POSSIBLE-CHALLENGE' : '');
const title = body.match(/<title[^>]*>([^<]*)/i); if (title) console.log('TITLE:', title[1].trim().slice(0, 150));
