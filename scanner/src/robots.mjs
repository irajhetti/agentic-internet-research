// RFC 9309 robots.txt parser and matcher, plus Cloudflare Content-Signal lines.

const agentToken = (v) => v.trim().split(/[\/\s]/)[0].toLowerCase();
// Percent-encode non-ASCII and upper-case %xx so a raw UTF-8 pattern matches an encoded path (RFC 9309 §2.2.2).
const normalise = (s) => Array.from(s, (c) => (c.charCodeAt(0) > 0x7f ? encodeURIComponent(c) : c)).join('')
  .replace(/%[0-9a-f]{2}/gi, (m) => m.toUpperCase());

const MAX_PATTERN = 2048;

export function parseRobots(text, baseUrl) {
  const groups = []; const sitemaps = []; const contentSignals = [];
  let cur = null; let inAgents = false;
  for (const raw of String(text).replace(/^﻿/, '').split(/\r\n|\r|\n/)) {
    const m = /^\s*([A-Za-z-]+)\s*:\s*(.*)$/.exec(raw.replace(/#.*/, ''));
    if (!m) continue;
    const key = m[1].toLowerCase(); const value = m[2].trim();
    if (key === 'user-agent') {
      if (!inAgents) groups.push(cur = { agents: [], rules: [] });
      cur.agents.push(agentToken(value) || '*'); inAgents = true;
    } else if (key === 'sitemap') {
      try { sitemaps.push(new URL(value, baseUrl).href); } catch { /* ignore malformed */ }
    } else if (key === 'allow' || key === 'disallow') {
      inAgents = false;
      // Over-long patterns: a cut Disallow still matches a superset (stricter); an over-long Allow is dropped (stricter).
      if (cur && value && (key === 'disallow' || value.length <= MAX_PATTERN)) cur.rules.push({ allow: key === 'allow', pattern: normalise(value.slice(0, MAX_PATTERN)) });
    } else if (key === 'content-signal') {
      inAgents = false;
      contentSignals.push({ agents: cur ? cur.agents : ['*'], value });
    } else if (cur) inAgents = false; // other group members (e.g. crawl-delay) end the user-agent run
  }
  return { groups, sitemaps, contentSignals };
}

/** Rules for a product token: every group naming it, else every '*' group, else none (RFC 9309 §2.2.1). */
export function groupFor(robots, token) {
  const t = token.toLowerCase();
  const specific = robots.groups.filter((g) => g.agents.includes(t));
  if (specific.length) return { group: 'specific', rules: specific.flatMap((g) => g.rules) };
  const star = robots.groups.filter((g) => g.agents.includes('*'));
  if (star.length) return { group: '*', rules: star.flatMap((g) => g.rules) };
  return { group: 'none', rules: [] };
}

/**
 * Wildcard match without backtracking: split on '*' and place each literal segment at its leftmost
 * position (correct for '*'-only globs). Each segment is one indexOf, so hostile patterns stay fast.
 */
export function matches(pattern, path) {
  const anchored = pattern.endsWith('$');
  const parts = (anchored ? pattern.slice(0, -1) : pattern).split('*');
  if (!path.startsWith(parts[0])) return false;
  let pos = parts[0].length;
  if (parts.length === 1) return !anchored || pos === path.length;
  for (let i = 1; i < parts.length - 1; i++) {
    const at = path.indexOf(parts[i], pos);
    if (at === -1) return false;
    pos = at + parts[i].length;
  }
  const last = parts[parts.length - 1];
  return anchored ? path.length - last.length >= pos && path.endsWith(last) : path.indexOf(last, pos) !== -1;
}

/** Longest matching pattern wins; Allow wins a tie; no match means allowed. /robots.txt is always allowed. */
export function isAllowed(robots, token, path) {
  const { group, rules } = groupFor(robots, token);
  if (path === '/robots.txt') return { allowed: true, group, rule: null };
  const p = normalise(path || '/');
  let best = null;
  for (const r of rules) {
    if (!matches(r.pattern, p)) continue;
    if (!best || r.pattern.length > best.pattern.length || (r.pattern.length === best.pattern.length && r.allow)) best = r;
  }
  return { allowed: best ? best.allow : true, group, rule: best };
}
