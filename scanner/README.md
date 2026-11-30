# ari-scan: passive Agent Readiness scanner

`ari-scan` looks at a public website the way a polite, honestly identified robot would, and records
what it can and cannot observe about the site's readiness for authorised AI agents. Each finding
carries its evidence (URL, HTTP status, a short excerpt) and a confidence level. Findings are
grouped under the eight categories of the Agent Readiness Index (ARI v0.1).

**The output is a passive indicator, not an ARI score.** A full ARI assessment needs tests the
scanner deliberately does not do: signing in, checking out, paying and handling an order
afterwards. Every report says so and lists those gaps.

Node.js 20 or later. No runtime dependencies.

## Usage

```bash
cd scanner
node bin/ari-scan.mjs https://www.example.co.uk                  # JSON report on stdout
node bin/ari-scan.mjs example.co.uk --format md --out report.md  # Markdown (https:// assumed)
node bin/ari-scan.mjs example.co.uk --format html --out report.html
node bin/ari-scan.mjs batch sites.txt --out results/ --concurrency 4
node bin/ari-scan.mjs serve --port 8787                          # local web UI on 127.0.0.1
npm test
```

Installed as a package, the command is `ari-scan`.

- `--delay MS`: pause between requests to the same host. The default and minimum is 1000.
- `--allow-private`: allows private and loopback targets. It exists only for scanning local test
  fixtures; do not use it on a network you do not control.
- **Batch mode** reads one URL or domain per line (blank lines and `#` comments are ignored).
  Duplicate targets are skipped. Sites on the same host (ignoring a trailing dot and a leading
  `www.`) are scanned one after another; different hosts run in parallel, up to
  `--concurrency` (maximum 16). It writes one JSON report per site plus `summary.csv` and
  `summary.jsonl` with each category's indicator. A site that fails is recorded with its error and
  the batch carries on.
- **Web UI** (`serve`) listens on 127.0.0.1 only, runs one scan at a time, always applies the
  private-address guard, refuses requests whose `Host` or `Origin` is not the local address (this
  stops DNS-rebinding and cross-site form posts), and sends a strict Content Security Policy.

## What a scan does

At most 20 requests per site, at least one second apart, in this order:

1. `robots.txt`, then the homepage. The homepage's final origin after redirects is used for every
   later check.
2. `/llms.txt`, the `.well-known` endpoints listed below, the sitemap, `/openapi.json` and
   `/llms-full.txt`.

Before every request other than `robots.txt` itself, the scanner checks robots.txt for the product
token `ARI-Scanner` (falling back to the `*` group, as RFC 9309 says). A disallowed path is not
fetched; its finding has state `unknown` and gives the rule as the reason. If robots.txt cannot be
read (server error, timeout, or HTTP 401/403/429 or a challenge page) the scanner assumes complete
disallow and fetches nothing else from that origin. A missing robots.txt (404 and other 4xx) means
everything is allowed.

The scanner stops contacting a host for the rest of the scan once any response is HTTP 429 or 503
or carries a `cf-mitigated: challenge` header, and once the homepage or robots.txt is blocked or
challenged. Later checks are reported as `unknown` with the reason.

## Findings

Every finding has `id`, `category`, `observation`, `evidence` (`url`, `status`, `excerpt` of at
most 200 characters), `confidence` (`high`, `medium`, `low`) and `state`:

| State | Meaning |
|---|---|
| `observed` | The signal was retrieved and is valid |
| `not-observed` | Not found (404/410), or a 200 response that is not the expected format (a "soft 404": wrong format, missing required keys, a JSON error body such as `{"status":404}`, or the same body served for several well-known paths) |
| `unknown` | Not checked: disallowed by robots.txt, request cap reached, the host stopped after a rate limit or challenge, network error, refused or malformed redirect, or the homepage could not be read or parsed |
| `blocked` | The site restricted access: HTTP 401, 403, 429 or 503, or a bot-challenge page |

Some findings add `reason`, `data` (for example the per-agent robots table) or `score`.

| Check | Finding ids | Category | What it means |
|---|---|---|---|
| robots.txt | `robots.present` | discoverability | A parseable robots.txt exists. An HTML page served at `/robots.txt` with no directives is reported as not observed (medium confidence) and treated as allow-all |
| AI user agents in robots.txt | `robots.ai_agents` | authorised_access | Whether `/` and three typical deeper paths (`/products/example`, `/llms.txt`, `/.well-known/`) are allowed for GPTBot, ChatGPT-User, OAI-SearchBot, ClaudeBot, Claude-User, Claude-SearchBot, PerplexityBot, Perplexity-User, Google-Extended, Googlebot, Applebot-Extended, Amazonbot, Meta-ExternalAgent, CCBot and Bytespider, and which group applied. The score is the share of those paths allowed, averaged over user-triggered and search agents, so a robots.txt that allows only `/` does not earn full credit. Only those agents count towards the indicator; blocking training crawlers is a legitimate choice and is reported without penalty |
| Content-Signal | `robots.content_signal` | authorised_access | Cloudflare-style `Content-Signal:` lines (for example `search=yes, ai-train=no`) |
| Sitemap | `sitemap.present` | discoverability | The first `Sitemap:` in robots.txt, else `/sitemap.xml`, is a `urlset` or `sitemapindex`. A sitemap on another origin is noted but not fetched |
| llms.txt | `llms_txt.present`, `llms_full_txt.present` | discoverability, machine_readable | A non-HTML text file; for llms.txt the H1 title and number of Markdown links are reported |
| Homepage access | `homepage.access` | authorised_access | The homepage answered the scanner without a block or challenge |
| Head metadata | `html.title`, `html.meta_description`, `html.canonical`, `html.lang`, `html.open_graph` | discoverability | Standard metadata that agents and search systems read |
| JSON-LD | `jsonld.present`, `jsonld.organization`, `jsonld.website`, `jsonld.address`, `jsonld.same_as` | machine_readable, discoverability | Blocks are parsed (malformed ones counted), `@graph`, arrays and nesting are walked. Organisation covers Organization, LocalBusiness, common subtypes and types ending in Store, Business, Organization, Restaurant, Clinic, Agency or Salon. An unlisted type with a name and an address or telephone is reported as not observed with medium confidence |
| Prices and hours | `jsonld.offer_price`, `jsonld.offer_availability`, `jsonld.opening_hours` | pricing_availability | Offer or AggregateOffer with price (or lowPrice) and priceCurrency; availability; OpeningHoursSpecification or openingHours |
| Actions | `jsonld.search_action`, `jsonld.transaction_action` | transactions | `potentialAction` of type SearchAction, or BuyAction, OrderAction or ReserveAction. Declared, not tested |
| Payment info | `jsonld.payment_accepted`, `ucp.payment` | payments | paymentAccepted or currenciesAccepted; payment keys in the UCP profile. Declared, not tested |
| Contact | `contact.channels`, `jsonld.contact_point` | post_purchase | telephone or email in structured data, `tel:` or `mailto:` links, contactPoint |
| Microdata | `microdata.present` | machine_readable | `itemtype` attributes |
| OpenAPI | `openapi.present` | machine_readable | `/openapi.json` with an `openapi` or `swagger` key |
| `/.well-known/ucp` | `wk.ucp` | transactions | Universal Commerce Protocol profile (JSON object with a `ucp`, `capabilities` or `services` key) |
| `/.well-known/agent-card.json`, `agent.json` | `wk.agent_card`, `wk.agent_json` | authorised_access | A2A agent card (current and legacy path) with a `name` or `skills` key |
| `/.well-known/mcp.json` | `wk.mcp` | authorised_access | MCP server descriptor (proposed convention) with an `mcpServers`, `servers`, `endpoint` or `endpoints` key |
| `/.well-known/api-catalog` | `wk.api_catalog` | authorised_access | RFC 9727 API catalogue with a `linkset` array |
| `/.well-known/ai-plugin.json` | `wk.ai_plugin` | authorised_access | Legacy ChatGPT plugin manifest with `name_for_model` or `api` (low weight) |
| `/.well-known/openid-configuration`, `oauth-authorization-server` | `wk.openid_configuration`, `wk.oauth_authorization_server` | identity_delegation | OpenID Connect discovery and RFC 8414 metadata with an `issuer` |
| `/.well-known/oauth-protected-resource` | `wk.oauth_protected_resource` | identity_delegation | RFC 9728 metadata with a `resource` |
| `/.well-known/http-message-signatures-directory` | `wk.http_message_signatures` | identity_delegation | Key directory (`keys` array) used by Web Bot Auth style signed agent requests |
| `/.well-known/security.txt` | `wk.security_txt` | authorised_access | RFC 9116 file with a `Contact:` line. Informational only (no weight): it is a vulnerability-disclosure contact, not an agent or after-sales signal |

## How findings map to ARI

Each category gets an `indicator` from 0 to 1: the weighted share of that category's signals that
were observed (weights are in `WEIGHTS` in `src/scan.mjs`). `coverage` is the weighted share whose
state could be determined at all, so a blocked site shows low coverage rather than a misleading
zero. When nothing in a category could be determined (coverage 0) the indicator is `null`, shown
as "n/a". The `explanation` names the signals in each state. `ari_weight` is the category's weight in
ARI v0.1 (discoverability 15, machine_readable 15, authorised_access 15, pricing_availability 10,
transactions 15, identity_delegation 10, payments 10, post_purchase 10).

The indicators are deliberately not combined into one number. Transactions, identity, payments and
post-purchase are mostly about behaviour a passive scan cannot see, so a high indicator there means
"declares the right things", not "works". Every report lists what cannot be verified passively:
checkout, authentication, payment, post-purchase execution, terms of service, and anything rendered
only by JavaScript.

## Safety and ethics

- Identifies itself honestly as `ARI-Scanner/0.1 (+https://github.com/irajhetti/agentic-internet-research)`.
- Obeys robots.txt for `ARI-Scanner` before every fetch, and treats an unreadable robots.txt as a
  complete disallow (stricter than RFC 9309 for 401/403/429).
- Never retries with another user agent, never solves or works around a challenge, never runs
  JavaScript, never sends cookies or credentials, and refuses URLs that contain credentials.
- Per host: at least one second between requests (shared across every scan in the process),
  20 requests per site including redirects, 10 second timeout, 2 MB body cap (64 to 512 KB for
  robots.txt, well-known and text files; the download is aborted, and the cap applies after
  decompression), at most 5
  redirects, `http` and `https` only.
- Private-address guard: before the scan and again at connection time for every request and
  redirect, DNS results are checked and private, loopback, link-local, CGNAT, multicast, reserved,
  documentation, 6to4 relay anycast and IPv6 unique-local and site-local addresses are refused.
  IPv4-mapped IPv6 is checked as IPv4; IPv4-compatible and IPv4-translated IPv6, NAT64 (including
  the RFC 8215 local-use prefix), 6to4 and Teredo prefixes are refused outright.
- Hostile content is bounded: robots.txt wildcards are matched without backtracking (over-long
  patterns are cut or dropped, always in the stricter direction), HTML is scanned forward-only, JSON
  walks stop at depth 64, a malformed redirect `Location` is an error rather than a crash, site
  values in observations are cut to 120 characters, and Markdown reports escape site text or put
  it in code spans.
- Access restrictions are reported as `blocked` with evidence. They are a finding, not an obstacle
  to work around.

Use the scanner on sites you are entitled to assess, at modest volume. A batch of thousands of sites
is still a crawl; publish results in aggregate and do not use them to shame individual small
businesses.

## Limitations

- HTML is read with a simple forward tag scanner, not a full parser. Unusual markup can hide metadata.
- Only the homepage is examined for metadata and structured data; product pages are not visited.
- Content added by JavaScript (common for JSON-LD on some platforms) is not seen.
- The list of LocalBusiness subtypes is a fixed common subset of schema.org plus name suffixes.
  `Service` is deliberately not a suffix: schema.org `Service` describes an offering, not an organisation.
- Challenge detection uses status codes, the `cf-mitigated` header and known page markers. A new
  vendor's challenge page served with HTTP 200 may be missed; a genuine page titled "Access denied"
  would be reported as blocked (medium confidence).
- HTTP 503 is treated as `blocked` (medium confidence) though it may be maintenance.
- Bodies are decoded as UTF-8 regardless of the declared charset.
- UCP, `mcp.json` and agent card checks only confirm well-formed JSON with basic keys, not
  conformance to a specification version.
- The stop after HTTP 429 or 503 lasts for one scan; a later scan of the same host does not
  remember an earlier `Retry-After`.
- A site can serve different content to other user agents; the scanner reports only what it was
  given.
- `npm test` runs `node --test test/`. That form works on Node.js 20 and 26; Node.js 22 and 24 treat
  the argument as a file path, so run `node --test test/*.test.mjs` there.

## Files

| Path | Contents |
|---|---|
| `bin/ari-scan.mjs` | Command-line interface |
| `src/net.mjs` | Fetching with every safety control, private-address guard, challenge detection |
| `src/robots.mjs` | RFC 9309 parser and matcher |
| `src/html.mjs` | Head metadata, JSON-LD, microdata and link extraction |
| `src/scan.mjs` | Checks, findings, indicators and report |
| `src/render.mjs` | Markdown and HTML renderers |
| `src/batch.mjs`, `src/serve.mjs` | Batch mode and local web UI |
| `fixtures/` | Two fictional test sites (`well-prepared`, `minimal-blocking`) and a static server |
| `test/` | `node:test` suites; no network access, fixtures run on 127.0.0.1 |

Code is licensed under Apache-2.0 (see the root `LICENSE`); this documentation under CC BY 4.0
(see `LICENSE-CONTENT`).
