import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRobots, isAllowed, groupFor } from '../src/robots.mjs';

const r = (text) => parseRobots(text, 'https://example.test/robots.txt');

test('specific group beats *, matched case-insensitively and ignoring version suffix', () => {
  const robots = r('User-agent: *\nDisallow: /\n\nUser-agent: gptbot/1.2\nAllow: /\n');
  assert.equal(isAllowed(robots, 'GPTBot', '/').allowed, true);
  assert.equal(isAllowed(robots, 'GPTBot', '/').group, 'specific');
  assert.equal(isAllowed(robots, 'ClaudeBot', '/').allowed, false);
  assert.equal(isAllowed(robots, 'ClaudeBot', '/').group, '*');
});

test('consecutive user-agent lines share a group; repeated groups for one agent are merged', () => {
  const robots = r('User-agent: A\nUser-agent: B\nDisallow: /x\n\nUser-agent: a\nDisallow: /y\n');
  assert.equal(robots.groups.length, 2);
  assert.deepEqual(groupFor(robots, 'A').rules.map((x) => x.pattern), ['/x', '/y']);
  assert.equal(isAllowed(robots, 'B', '/y').allowed, true);
  assert.equal(isAllowed(robots, 'B', '/x/1').allowed, false);
});

test('no matching group and no * group means everything is allowed', () => {
  const robots = r('User-agent: Other\nDisallow: /\n');
  assert.deepEqual(isAllowed(robots, 'ARI-Scanner', '/page'), { allowed: true, group: 'none', rule: null });
});

test('longest match wins; Allow wins a tie', () => {
  const robots = r('User-agent: *\nDisallow: /shop\nAllow: /shop/public\nAllow: /tie\nDisallow: /tie\n');
  assert.equal(isAllowed(robots, 'x', '/shop/basket').allowed, false);
  assert.equal(isAllowed(robots, 'x', '/shop/public/a').allowed, true);
  assert.equal(isAllowed(robots, 'x', '/tie').allowed, true);
});

test('wildcards * and end anchor $', () => {
  const robots = r('User-agent: *\nDisallow: /*.pdf$\nDisallow: /*?session=\nAllow: /a*b\n');
  assert.equal(isAllowed(robots, 'x', '/files/a.pdf').allowed, false);
  assert.equal(isAllowed(robots, 'x', '/files/a.pdf?x=1').allowed, true);
  assert.equal(isAllowed(robots, 'x', '/p?session=1').allowed, false);
  assert.equal(isAllowed(robots, 'x', '/a-anything-b').allowed, true);
  assert.equal(isAllowed(robots, 'x', '/files/a.Pdf').allowed, true, 'paths are case-sensitive');
});

test('empty Disallow allows all; /robots.txt is always allowed; comments, BOM and CRLF are handled', () => {
  const robots = r('﻿User-agent: * # everyone\r\nDisallow:\r\n');
  assert.equal(isAllowed(robots, 'x', '/anything').allowed, true);
  const strict = r('User-agent: *\nDisallow: /\n');
  assert.equal(isAllowed(strict, 'x', '/robots.txt').allowed, true);
  assert.equal(isAllowed(strict, 'x', '/').allowed, false);
});

test('rules before any user-agent line are ignored; percent-encoding is normalised', () => {
  const robots = r('Disallow: /\nUser-agent: *\nDisallow: /café\nDisallow: /a%2fb\n');
  assert.equal(isAllowed(robots, 'x', '/other').allowed, true);
  assert.equal(isAllowed(robots, 'x', '/caf%C3%A9/menu').allowed, false);
  assert.equal(isAllowed(robots, 'x', '/a%2Fb').allowed, false);
});

test('sitemaps are resolved and Content-Signal lines kept with their group', () => {
  const robots = r('User-agent: *\nContent-Signal: search=yes, ai-train=no\nAllow: /\nSitemap: /sitemap.xml\nSitemap: https://cdn.example.test/s.xml\n');
  assert.deepEqual(robots.sitemaps, ['https://example.test/sitemap.xml', 'https://cdn.example.test/s.xml']);
  assert.deepEqual(robots.contentSignals, [{ agents: ['*'], value: 'search=yes, ai-train=no' }]);
  assert.equal(isAllowed(robots, 'x', '/').allowed, true);
});

test('a Crawl-delay line ends the user-agent run', () => {
  const robots = r('User-agent: A\nCrawl-delay: 5\nUser-agent: B\nDisallow: /\n');
  assert.equal(robots.groups.length, 2);
  assert.equal(isAllowed(robots, 'A', '/').allowed, true);
  assert.equal(isAllowed(robots, 'B', '/').allowed, false);
});

test('hostile wildcard patterns match in bounded time (no regex backtracking)', () => {
  const t0 = Date.now();
  const robots = r(`User-agent: *\nDisallow: /${'*'.repeat(20)}X\nDisallow: ${'*a'.repeat(30)}b\n`);
  assert.equal(isAllowed(robots, 'x', '/.well-known/oauth-authorization-server').allowed, true);
  assert.equal(isAllowed(robots, 'x', `/${'a'.repeat(4000)}`).allowed, true);
  assert.equal(isAllowed(robots, 'x', '/abcX').allowed, false);
  assert.ok(Date.now() - t0 < 1000, `took ${Date.now() - t0} ms`);
});

test('over-long patterns: Disallow is cut (stricter), Allow is dropped (stricter)', () => {
  const long = `/p${'x'.repeat(5000)}`;
  const robots = r(`User-agent: *\nDisallow: ${long}\nAllow: /q${'y'.repeat(5000)}\n`);
  assert.deepEqual(groupFor(robots, 'x').rules.map((x) => [x.allow, x.pattern.length]), [[false, 2048]]);
  assert.equal(isAllowed(robots, 'x', long.slice(0, 2048) + 'zzz').allowed, false);
});
