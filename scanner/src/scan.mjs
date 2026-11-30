// Passive Agent Readiness scan of one website. Produces findings and per-category passive indicators.
import { createFetcher, assertPublicUrl, detectBlock, USER_AGENT, VERSION, ROBOTS_TOKEN } from './net.mjs';
import { groupFor, isAllowed } from './robots.mjs';
import { extractHtml } from './html.mjs';

export const SCHEMA_VERSION = '0.1';
export const CATEGORIES = { discoverability: 15, machine_readable: 15, authorised_access: 15, pricing_availability: 10,
  transactions: 15, identity_delegation: 10, payments: 10, post_purchase: 10 };

export const AI_AGENTS = {
  GPTBot: 'training', 'ChatGPT-User': 'user', 'OAI-SearchBot': 'search', ClaudeBot: 'training', 'Claude-User': 'user',
  'Claude-SearchBot': 'search', PerplexityBot: 'search', 'Perplexity-User': 'user', 'Google-Extended': 'training',
  Googlebot: 'search', 'Applebot-Extended': 'training', Amazonbot: 'training', 'Meta-ExternalAgent': 'training',
  CCBot: 'training', Bytespider: 'training',
};

export const CANNOT_VERIFY = [
  'checkout: whether an agent can complete a purchase or booking end to end',
  'authentication: whether delegated sign-in for agents works in practice',
  'payment: whether agent-initiated payment is accepted and settled',
  'post-purchase execution: order tracking, changes, cancellations, returns and refunds',
  'terms of service and enforcement towards AI agents (not read by this scanner)',
  'anything rendered only by JavaScript (the scanner never executes scripts)',
];

// Weight of each finding in its category's passive indicator. Unlisted findings are informational.
const WEIGHTS = {
  'robots.present': 1, 'sitemap.present': 1, 'llms_txt.present': 1, 'html.title': 0.5, 'html.meta_description': 0.5,
  'html.canonical': 0.5, 'html.lang': 0.5, 'html.open_graph': 0.5, 'jsonld.same_as': 0.5,
  'jsonld.present': 1, 'jsonld.organization': 1, 'jsonld.website': 0.5, 'jsonld.address': 0.5, 'microdata.present': 0.5,
  'llms_full_txt.present': 0.5, 'openapi.present': 1,
  'homepage.access': 1, 'robots.ai_agents': 2, 'robots.content_signal': 0.5, 'wk.agent_card': 1, 'wk.agent_json': 0.5,
  'wk.mcp': 1, 'wk.api_catalog': 1, 'wk.ai_plugin': 0.25,
  'jsonld.offer_price': 2, 'jsonld.offer_availability': 1, 'jsonld.opening_hours': 1,
  'jsonld.transaction_action': 2, 'jsonld.search_action': 1, 'wk.ucp': 2,
  'wk.openid_configuration': 1, 'wk.oauth_authorization_server': 1, 'wk.oauth_protected_resource': 1, 'wk.http_message_signatures': 1,
  'ucp.payment': 1, 'jsonld.payment_accepted': 1,
  'contact.channels': 1, 'jsonld.contact_point': 1,
};

const parseJson = (s) => { try { return JSON.parse(s); } catch { return undefined; } };
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const looksHtml = (s) => /^\s*</.test(s || '');
const hasKey = (v, re, depth = 0) => depth <= 64 && (isObj(v) || Array.isArray(v)) && Object.entries(v).some(([k, x]) => re.test(k) || hasKey(x, re, depth + 1));
const anyKey = (j, ...keys) => isObj(j) && keys.some((k) => k in j);
// A JSON error body such as {"error":"not found","status":404} is a soft 404, not a capability.
const errorLike = (j) => isObj(j) && ['status', 'statusCode', 'code', 'error', 'message'].some((k) => /^\s*404\b|not.?found/i.test(String(j[k] ?? '')));

const WELL_KNOWN = [
  ['wk.ucp', 'transactions', '/.well-known/ucp', 'Universal Commerce Protocol profile', (b, j) => anyKey(j, 'ucp', 'capabilities', 'services')],
  ['wk.agent_card', 'authorised_access', '/.well-known/agent-card.json', 'A2A agent card', (b, j) => isObj(j) && ('name' in j || 'skills' in j)],
  ['wk.agent_json', 'authorised_access', '/.well-known/agent.json', 'legacy A2A agent.json', (b, j) => anyKey(j, 'name', 'skills')],
  ['wk.mcp', 'authorised_access', '/.well-known/mcp.json', 'MCP server descriptor', (b, j) => anyKey(j, 'mcpServers', 'servers', 'endpoint', 'endpoints')],
  ['wk.api_catalog', 'authorised_access', '/.well-known/api-catalog', 'RFC 9727 API catalogue (linkset)', (b, j) => isObj(j) && Array.isArray(j.linkset)],
  ['wk.openid_configuration', 'identity_delegation', '/.well-known/openid-configuration', 'OpenID Connect discovery', (b, j) => isObj(j) && 'issuer' in j],
  ['wk.oauth_authorization_server', 'identity_delegation', '/.well-known/oauth-authorization-server', 'RFC 8414 OAuth server metadata', (b, j) => isObj(j) && 'issuer' in j],
  ['wk.oauth_protected_resource', 'identity_delegation', '/.well-known/oauth-protected-resource', 'RFC 9728 protected resource metadata', (b, j) => isObj(j) && 'resource' in j],
  ['wk.http_message_signatures', 'identity_delegation', '/.well-known/http-message-signatures-directory', 'HTTP message signatures key directory (Web Bot Auth)', (b, j) => isObj(j) && Array.isArray(j.keys)],
  // Informational (no weight): a vulnerability-disclosure contact, not an agent or after-sales signal.
  ['wk.security_txt', 'authorised_access', '/.well-known/security.txt', 'RFC 9116 security.txt', (b) => !looksHtml(b) && /^contact:/im.test(b)],
  ['wk.ai_plugin', 'authorised_access', '/.well-known/ai-plugin.json', 'legacy ChatGPT plugin manifest', (b, j) => anyKey(j, 'name_for_model', 'api')],
];

const ORG_TYPES = new Set(['Organization', 'Corporation', 'OnlineStore', 'OnlineBusiness', 'NGO', 'LocalBusiness', 'Store',
  'Restaurant', 'FoodEstablishment', 'CafeOrCoffeeShop', 'Bakery', 'BarOrPub', 'ClothingStore', 'HardwareStore', 'GroceryStore',
  'AutoRepair', 'AutomotiveBusiness', 'HomeAndConstructionBusiness', 'Electrician', 'Plumber', 'Locksmith', 'HVACBusiness',
  'RoofingContractor', 'GeneralContractor', 'HousePainter', 'MovingCompany', 'SelfStorage', 'ProfessionalService', 'LegalService',
  'Attorney', 'AccountingService', 'FinancialService', 'HealthAndBeautyBusiness', 'BeautySalon', 'HairSalon', 'DaySpa',
  'MedicalBusiness', 'Dentist', 'Physician', 'LodgingBusiness', 'Hotel', 'TravelAgency', 'RealEstateAgent', 'ChildCare',
  'DryCleaningOrLaundry', 'EntertainmentBusiness', 'SportsActivityLocation', 'ExerciseGym', 'EmploymentAgency', 'Florist', 'Pharmacy',
  'VeterinaryCare', 'NailSalon', 'AutoDealer', 'EmergencyService', 'Optician', 'Library', 'Winery', 'Brewery', 'Distillery']);
// shortcut: a fixed list plus name suffixes, not the full schema.org hierarchy. 'Service' is not a suffix: schema.org Service is an offering, not an organisation.
const isOrgType = (t) => ORG_TYPES.has(t) || /.(Store|Business|Organization|Restaurant|Clinic|Agency|Salon)$/.test(t);
const cut = (s) => excerpt(s).slice(0, 120);
const cutList = (a) => a.slice(0, 20).map(cut);
const ROBOTS_PROBE_PATHS = ['/', '/products/example', '/llms.txt', '/.well-known/'];

// Findings derived from the homepage HTML (homeFindings); all reported as unknown when the homepage cannot be read.
const HOME_SIGNALS = {
  'html.title': 'discoverability', 'html.meta_description': 'discoverability', 'html.canonical': 'discoverability',
  'html.lang': 'discoverability', 'html.open_graph': 'discoverability', 'jsonld.same_as': 'discoverability',
  'jsonld.present': 'machine_readable', 'jsonld.organization': 'machine_readable', 'jsonld.website': 'machine_readable',
  'jsonld.address': 'machine_readable', 'microdata.present': 'machine_readable', 'jsonld.offer_price': 'pricing_availability',
  'jsonld.offer_availability': 'pricing_availability', 'jsonld.opening_hours': 'pricing_availability',
  'jsonld.search_action': 'transactions', 'jsonld.transaction_action': 'transactions', 'jsonld.payment_accepted': 'payments',
  'jsonld.contact_point': 'post_purchase', 'contact.channels': 'post_purchase',
};

export function excerpt(s) { return String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, 200); }

/** Scan one site. Options: allowPrivate, delayMs, maxRequests, timeoutMs, maxBytes (see net.mjs). */
export const toUrl = (target) => (/^[a-z][a-z0-9+.-]*:\/\//i.test(target) ? target : `https://${target}`);

export async function scan(target, options = {}) {
  const input = toUrl(target);
  const start = await assertPublicUrl(input, options.allowPrivate);
  const fetcher = createFetcher(options);
  const findings = [];
  const add = (f) => { findings.push({ confidence: 'high', ...f, evidence: { url: f.evidence?.url ?? null, status: f.evidence?.status ?? null, excerpt: excerpt(f.evidence?.excerpt) } }); };
  const ev = (res, text) => ({ url: res?.url ?? null, status: res?.status ?? null, excerpt: text ?? res?.body });

  // Common mapping from a fetch result to a finding state.
  function classify(res, what, valid) {
    if (res.skipped) return { state: 'unknown', reason: res.reason, observation: `${what}: not fetched, ${res.reason}` };
    if (res.error) return { state: 'unknown', reason: res.error, observation: `${what}: could not be fetched (${res.error})`, confidence: 'medium' };
    const block = detectBlock(res.status, res.headers, res.body);
    if (block) return { state: 'blocked', reason: block.reason, confidence: block.confidence, observation: `${what}: access restricted (${block.reason})` };
    if (res.status === 404 || res.status === 410) return { state: 'not-observed', observation: `${what}: not found (HTTP ${res.status})` };
    if (res.status >= 200 && res.status < 300) {
      const j = parseJson(res.body);
      return valid(res.body, j) && !errorLike(j)
        ? { state: 'observed', observation: `${what}: present${res.truncated ? ' (body truncated at size limit)' : ''}` }
        : { state: 'not-observed', confidence: 'medium', observation: `${what}: HTTP ${res.status} but content is not a valid ${what} (likely a soft 404)` };
    }
    return { state: 'unknown', confidence: 'low', reason: `HTTP ${res.status}`, observation: `${what}: unexpected HTTP ${res.status}` };
  }

  // 1. robots.txt of the given origin (fetched first; every later fetch is gated by it).
  await fetcher.robotsFor(start.origin);

  // 2. Homepage. Its final origin becomes the site origin for every other check.
  const home = await fetcher.get(start.href);
  const site = new URL(home.url ?? start.href).origin;
  const robots = await fetcher.robotsFor(site);
  const homeC = classify(home, 'homepage', (b) => b.length > 0);
  if (homeC.state === 'blocked') fetcher.stop(new URL(home.url), `homepage access restricted (${homeC.reason})`);
  add({ id: 'homepage.access', category: 'authorised_access', ...homeC,
    observation: homeC.state === 'observed' ? `Homepage returned HTTP ${home.status} to an honestly identified scanner` : homeC.observation,
    evidence: ev(home) });

  // 3. robots.txt findings.
  const rr = robots.res;
  const p = robots.parsed;
  if (p && !p.groups.length && !p.sitemaps.length && (looksHtml(rr.body) || /<html/i.test(rr.body))) add({ id: 'robots.present', category: 'discoverability',
    state: 'not-observed', confidence: 'medium', observation: `robots.txt returned HTML with no robots directives (likely a soft 404); treated as allow-all`, evidence: ev(rr) });
  else if (robots.mode === 'parsed') add({ id: 'robots.present', category: 'discoverability', state: 'observed',
    observation: `robots.txt parsed: ${p.groups.length} groups, ${p.sitemaps.length} sitemap lines`, evidence: ev(rr) });
  else if (robots.mode === 'unavailable') add({ id: 'robots.present', category: 'discoverability', state: 'not-observed',
    observation: `No robots.txt (HTTP ${rr.status}); RFC 9309 treats this as allow-all`, evidence: ev(rr) });
  else add({ id: 'robots.present', category: 'discoverability', state: robots.block ? 'blocked' : 'unknown',
    confidence: robots.block?.confidence ?? 'medium', reason: rr.error || robots.block?.reason || rr.reason || `HTTP ${rr.status}`,
    observation: 'robots.txt could not be read; the scanner assumed complete disallow and fetched nothing else from this origin', evidence: ev(rr) });

  if (robots.mode === 'disallow-all') {
    add({ id: 'robots.ai_agents', category: 'authorised_access', state: 'unknown', reason: 'robots.txt unreadable',
      observation: 'AI user-agent rules unknown because robots.txt could not be read', evidence: ev(rr) });
  } else {
    const agents = {};
    for (const [name, kind] of Object.entries(AI_AGENTS)) {
      const ok = (path) => (robots.parsed ? isAllowed(robots.parsed, name, path).allowed : true);
      const v = robots.parsed ? isAllowed(robots.parsed, name, '/') : { allowed: true, group: 'none', rule: null };
      agents[name] = { kind, group: v.group, root_allowed: v.allowed, paths_allowed: ROBOTS_PROBE_PATHS.filter(ok),
        rules: robots.parsed ? groupFor(robots.parsed, name).rules.length : 0 };
    }
    const counted = Object.values(agents).filter((a) => a.kind !== 'training');
    const allowed = counted.filter((a) => a.root_allowed).length;
    const disallowed = Object.entries(agents).filter(([, a]) => !a.root_allowed).map(([n]) => n);
    // A '/'-only allow (Allow: /$ plus Disallow: /) must not earn full credit, so deeper typical paths count too.
    const deepBlocked = Object.entries(agents).filter(([, a]) => a.kind !== 'training' && a.root_allowed && a.paths_allowed.length < ROBOTS_PROBE_PATHS.length).map(([n]) => n);
    add({ id: 'robots.ai_agents', category: 'authorised_access', state: 'observed', data: agents,
      score: Math.round((counted.reduce((s, a) => s + a.paths_allowed.length / ROBOTS_PROBE_PATHS.length, 0) / counted.length) * 100) / 100,
      observation: `'/' allowed for ${allowed}/${counted.length} user-triggered and search agents` +
        (disallowed.length ? `; disallowed for ${disallowed.join(', ')}` : '; no AI agent is disallowed from /') +
        (deepBlocked.length ? `; some of ${ROBOTS_PROBE_PATHS.slice(1).join(', ')} blocked for ${deepBlocked.join(', ')}` : '') +
        '. Training-crawler choices are reported but do not lower the indicator.',
      evidence: ev(rr, robots.parsed ? rr.body.split(/\r?\n/).filter((l) => /^\s*user-agent/i.test(l)).join(' | ') : rr.body) });
    const signals = robots.parsed?.contentSignals ?? [];
    add({ id: 'robots.content_signal', category: 'authorised_access', state: signals.length ? 'observed' : 'not-observed',
      data: signals.slice(0, 20).map((s) => ({ agents: cutList(s.agents), value: cut(s.value) })),
      observation: signals.length ? excerpt(`Content-Signal: ${signals.map((s) => `[${s.agents.join(',')}] ${s.value}`).join('; ')}`) : 'No Content-Signal lines in robots.txt',
      evidence: ev(rr, signals.map((s) => s.value).join(' | ') || rr.body) });
  }

  // 4. Homepage content.
  let parsedHome = null;
  if (homeC.state === 'observed') try { parsedHome = extractHtml(home.body); } catch (e) { homeC.reason = `could not be parsed: ${cut(e.message)}`; }
  if (parsedHome) homeFindings(add, home, parsedHome);
  else for (const [id, category] of Object.entries(HOME_SIGNALS)) {
    const state = homeC.state === 'observed' ? 'unparsed' : homeC.state;
    add({ id, category, state: 'unknown', confidence: state === 'unparsed' ? 'low' : 'high',
      reason: `homepage ${state}`, observation: `Not assessed: homepage ${state} (${homeC.reason ?? ''})`, evidence: ev(home) });
  }

  // 5. llms.txt, well-known endpoints, sitemap, OpenAPI, llms-full.txt (priority order in case the request cap is hit).
  const get = (path, maxBytes = 256 * 1024) => fetcher.get(new URL(path, site).href, { maxBytes });
  const llms = await get('/llms.txt');
  const llmsC = classify(llms, 'llms.txt', (b) => !looksHtml(b) && b.trim().length > 0);
  if (llmsC.state === 'observed') {
    const h1 = /^#\s+(.+)$/m.exec(llms.body)?.[1];
    const links = (llms.body.match(/\[[^[\]]+\]\([^()\s]+\)/g) || []).length; // brackets excluded inside, so unclosed '[' cannot go quadratic
    llmsC.observation = `llms.txt present; H1 ${h1 ? `"${excerpt(h1).slice(0, 80)}"` : 'missing'}; ${links} Markdown links`;
    llmsC.data = { h1: h1 ?? null, links };
    if (!h1) llmsC.confidence = 'medium';
  }
  add({ id: 'llms_txt.present', category: 'discoverability', ...llmsC, evidence: ev(llms) });

  let ucp;
  const wk = [];
  for (const entry of WELL_KNOWN) wk.push([entry, await get(entry[2], 64 * 1024)]);
  // One body served for several different well-known paths is a catch-all soft 404. Legitimate aliases are exempt.
  const alias = (id) => ({ 'wk.agent_json': 'wk.agent_card', 'wk.oauth_authorization_server': 'wk.openid_configuration' })[id] ?? id;
  const ok2xx = (r) => r.status >= 200 && r.status < 300;
  const sameBody = (id, res) => ok2xx(res) && wk.some(([[other], r]) => alias(other) !== alias(id) && ok2xx(r) && r.body === res.body);
  for (const [[id, category, , what, valid], res] of wk) {
    let c = classify(res, what, valid);
    if (c.state === 'observed' && sameBody(id, res)) c = { state: 'not-observed', confidence: 'medium', observation: `${what}: HTTP ${res.status} but the same body was returned for other well-known paths (likely a soft 404)` };
    if (c.state === 'observed' && res.status !== 200) c.confidence = 'medium';
    add({ id, category, ...c, evidence: ev(res) });
    if (id === 'wk.ucp') ucp = { res, c };
  }
  const ucpJson = ucp.c.state === 'observed' ? parseJson(ucp.res.body) : undefined;
  add({ id: 'ucp.payment', category: 'payments', state: ucpJson ? (hasKey(ucpJson, /payment/i) ? 'observed' : 'not-observed') : ucp.c.state === 'not-observed' ? 'not-observed' : 'unknown',
    confidence: ucpJson ? 'medium' : 'high', reason: ucp.c.reason,
    observation: ucpJson ? (hasKey(ucpJson, /payment/i) ? 'UCP profile declares payment configuration (declared, not tested)' : 'UCP profile has no payment keys')
      : 'No readable UCP profile, so no declared agent payment handlers', evidence: ev(ucp.res) });

  const sitemapUrl = robots.parsed?.sitemaps[0];
  if (sitemapUrl && new URL(sitemapUrl).origin !== site) {
    add({ id: 'sitemap.present', category: 'discoverability', state: 'observed', confidence: 'medium',
      observation: `Sitemap declared in robots.txt on another origin (${cut(sitemapUrl)}); not fetched`, evidence: ev(rr, `Sitemap: ${sitemapUrl}`) });
  } else {
    const sm = await fetcher.get(sitemapUrl ?? new URL('/sitemap.xml', site).href);
    const c = classify(sm, 'XML sitemap', (b) => /<(urlset|sitemapindex)\b/i.test(b));
    if (c.state === 'observed') c.observation = `XML sitemap ${sitemapUrl ? 'declared in robots.txt' : 'found at /sitemap.xml'}; ${(sm.body.match(/<loc>/gi) || []).length} <loc> entries`;
    add({ id: 'sitemap.present', category: 'discoverability', ...c, evidence: ev(sm) });
  }

  const oa = await get('/openapi.json', 512 * 1024);
  add({ id: 'openapi.present', category: 'machine_readable', ...classify(oa, 'OpenAPI description', (b, j) => isObj(j) && ('openapi' in j || 'swagger' in j)), evidence: ev(oa) });
  const full = await get('/llms-full.txt');
  add({ id: 'llms_full_txt.present', category: 'machine_readable', ...classify(full, 'llms-full.txt', (b) => !looksHtml(b) && b.trim().length > 0), evidence: ev(full) });

  return buildReport({ target, start, site, fetcher, findings });
}

function homeFindings(add, home, h) {
  const e = (text) => ({ url: home.url, status: home.status, excerpt: text });
  const yes = (id, category, cond, okText, noText, text) => add({ id, category, state: cond ? 'observed' : 'not-observed', observation: cond ? okText : noText, evidence: e(text) });
  yes('html.title', 'discoverability', h.title, `Title: "${excerpt(h.title).slice(0, 120)}"`, 'No <title>', h.title);
  yes('html.meta_description', 'discoverability', h.description, 'Meta description present', 'No meta description', h.description);
  yes('html.canonical', 'discoverability', h.canonical, `Canonical: ${cut(h.canonical)}`, 'No canonical link', h.canonical);
  yes('html.lang', 'discoverability', h.lang, `<html lang="${cut(h.lang)}">`, 'No lang attribute on <html>', h.lang);
  const og = Object.keys(h.og);
  yes('html.open_graph', 'discoverability', og.length, excerpt(`Open Graph: ${cutList(og).join(', ')}${og.length > 20 ? ', ...' : ''}`), 'No Open Graph tags', JSON.stringify(h.og));

  const { jsonld } = h;
  const nodes = jsonld.nodes;
  const types = cutList([...new Set(nodes.flatMap((n) => n.types))]);
  const parsed = jsonld.blocks - jsonld.malformed;
  add({ id: 'jsonld.present', category: 'machine_readable', state: parsed > 0 ? 'observed' : 'not-observed', data: { blocks: jsonld.blocks, malformed: jsonld.malformed, types },
    observation: jsonld.blocks ? excerpt(`${jsonld.blocks} JSON-LD block(s), ${jsonld.malformed} malformed${types.length ? `; types: ${types.join(', ')}` : ''}`) : 'No JSON-LD',
    confidence: jsonld.malformed ? 'medium' : 'high', evidence: e(jsonld.malformed ? `Parse error: ${jsonld.errors[0]}` : JSON.stringify(jsonld.values[0] ?? '')) });

  const of = (...t) => nodes.filter((n) => n.types.some((x) => t.includes(x)));
  const withProp = (p) => nodes.filter((n) => n.node[p] != null && n.node[p] !== '');
  const show = (list) => JSON.stringify(list[0]?.node ?? '');
  const node = (id, category, list, okText, noText) => add({ id, category, state: list.length ? 'observed' : 'not-observed',
    observation: list.length ? excerpt(okText(list)) : noText, evidence: e(list.length ? show(list) : '') });

  const orgs = nodes.filter((n) => n.types.some(isOrgType));
  // An unlisted type with a name and address or telephone may still be an organisation: say so rather than claim absence.
  const maybeOrg = orgs.length ? [] : nodes.filter((n) => n.node.name && (n.node.address || n.node.telephone));
  if (maybeOrg.length) add({ id: 'jsonld.organization', category: 'machine_readable', state: 'not-observed', confidence: 'medium',
    observation: excerpt(`No recognised Organization or LocalBusiness type, but ${maybeOrg[0].types.join('/')} has a name and address or telephone (possibly an organisation of an unlisted type)`),
    evidence: e(show(maybeOrg)) });
  else node('jsonld.organization', 'machine_readable', orgs, (l) => `Organisation entity: ${l.map((n) => n.types.join('/')).join(', ')}`, 'No Organization or LocalBusiness entity');
  node('jsonld.website', 'machine_readable', of('WebSite'), () => 'WebSite entity present', 'No WebSite entity');
  node('jsonld.address', 'machine_readable', withProp('address'), () => 'Postal address in structured data', 'No address in structured data');
  node('jsonld.same_as', 'discoverability', withProp('sameAs'), (l) => `sameAs: ${[].concat(l[0].node.sameAs).length} profile link(s)`, 'No sameAs links');
  const products = of('Product');
  const offers = of('Offer', 'AggregateOffer');
  const priced = offers.filter((o) => (o.node.price ?? o.node.lowPrice) != null && o.node.priceCurrency);
  node('jsonld.offer_price', 'pricing_availability', priced,
    (l) => `${l.length} offer(s) with price and currency (e.g. ${cut(l[0].node.price ?? l[0].node.lowPrice)} ${cut(l[0].node.priceCurrency)})${products.length ? `; ${products.length} Product entities` : ''}`,
    offers.length ? `${offers.length} offer(s) but none with both price and priceCurrency` : 'No Offer or AggregateOffer with a price');
  node('jsonld.offer_availability', 'pricing_availability', offers.filter((o) => o.node.availability), (l) => `Availability stated: ${cut(l[0].node.availability)}`, 'No offer availability');
  node('jsonld.opening_hours', 'pricing_availability', [...of('OpeningHoursSpecification'), ...withProp('openingHours'), ...withProp('openingHoursSpecification')],
    () => 'Opening hours in structured data', 'No opening hours in structured data');
  node('jsonld.search_action', 'transactions', of('SearchAction'), () => 'SearchAction declared', 'No SearchAction');
  node('jsonld.transaction_action', 'transactions', of('BuyAction', 'OrderAction', 'ReserveAction'),
    (l) => `Transaction action declared: ${l.map((n) => n.types.join('/')).join(', ')} (declared, not tested)`, 'No BuyAction, OrderAction or ReserveAction');
  node('jsonld.payment_accepted', 'payments', [...withProp('paymentAccepted'), ...withProp('currenciesAccepted')],
    (l) => `Payment methods stated: ${cut(l[0].node.paymentAccepted ?? l[0].node.currenciesAccepted)}`, 'No paymentAccepted or currenciesAccepted');
  node('jsonld.contact_point', 'post_purchase', withProp('contactPoint'), () => 'contactPoint in structured data', 'No contactPoint');

  const channels = [...withProp('telephone').map((n) => `telephone ${n.node.telephone}`), ...withProp('email').map((n) => `email ${n.node.email}`), ...h.tel, ...h.mailto];
  add({ id: 'contact.channels', category: 'post_purchase', state: channels.length ? 'observed' : 'not-observed',
    observation: channels.length ? `${channels.length} contact channel(s) in structured data or tel:/mailto: links` : 'No telephone, email, tel: or mailto: found',
    evidence: e(channels.join(' | ')) });
  add({ id: 'microdata.present', category: 'machine_readable', state: h.microdata.length ? 'observed' : 'not-observed', data: cutList(h.microdata),
    observation: h.microdata.length ? excerpt(`Microdata itemtypes: ${cutList(h.microdata).join(', ')}`) : 'No microdata itemtype', evidence: e(h.microdata.join(' ')) });
}

export function indicators(findings) {
  const out = {};
  for (const [category, weight] of Object.entries(CATEGORIES)) {
    const signals = findings.filter((f) => f.category === category && WEIGHTS[f.id]);
    const total = signals.reduce((s, f) => s + WEIGHTS[f.id], 0);
    const got = signals.reduce((s, f) => s + (f.state === 'observed' ? WEIGHTS[f.id] * (f.score ?? 1) : 0), 0);
    const known = signals.reduce((s, f) => s + (['observed', 'not-observed'].includes(f.state) ? WEIGHTS[f.id] : 0), 0);
    const names = (st) => signals.filter((f) => f.state === st).map((f) => f.id);
    const parts = [['observed', 'Observed'], ['not-observed', 'Not observed'], ['unknown', 'Could not determine'], ['blocked', 'Blocked']]
      .map(([st, label]) => names(st).length && `${label}: ${names(st).join(', ')}.`).filter(Boolean);
    out[category] = {
      ari_weight: weight,
      indicator: known ? Math.round((got / total) * 100) / 100 : null, // nothing determinable is "n/a", not 0
      coverage: total ? Math.round((known / total) * 100) / 100 : 0,
      explanation: `${parts.join(' ')}${parts.length ? ' ' : ''}Share of passive signals observed, weighted; coverage is the share that could be determined.`,
    };
  }
  return out;
}

function buildReport({ target, start, site, fetcher, findings }) {
  return {
    schema_version: SCHEMA_VERSION,
    target,
    start_url: start.href,
    site_origin: site,
    scanned_at: new Date().toISOString(),
    scanner: { name: 'ari-scan', version: VERSION },
    user_agent: USER_AGENT,
    robots_token: ROBOTS_TOKEN,
    robots_respected: true,
    requests_made: fetcher.count,
    request_cap: fetcher.options.maxRequests,
    requests: fetcher.log,
    skipped_by_robots: findings.filter((f) => /robots\.txt/.test(f.reason ?? '') && f.state === 'unknown').map((f) => f.evidence.url ?? f.id),
    summary: 'Passive indicators only. This is NOT an Agent Readiness Index (ARI) score: it reports what a polite, '
      + 'unauthenticated scanner could observe on public pages and cannot test whether agents can actually transact.',
    indicators: indicators(findings),
    cannot_verify_passively: CANNOT_VERIFY,
    findings,
  };
}
