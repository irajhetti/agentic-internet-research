# Experiment 1: passive readiness scan of 65 public websites

**Status:** run once, 30 November 2026 (11:08:41 to 11:12:24 UTC). **Author:** Iraj Hettiarachchige
(Codemind Ltd, UK), with AI assistance (Claude) for target selection, running the scanner and the
analysis script.

**Question.** The working title, "Open Your Business to AI Agents or Risk Becoming Invisible", is a
hypothesis. This experiment asks a narrower, measurable question: what does a polite, honestly
identified automated client see when it visits the public websites of well-known businesses today?
It measures declared signals (structured data, llms.txt, well-known agent endpoints, robots.txt rules)
and access (whether the site answered at all). It does **not** measure whether any business is
visible in AI answers, nor whether an agent can buy anything.

**Conflict of interest.** Codemind Ltd sells websites to UK small businesses (InstaWebsite). Its two
sites are included as a clearly separated self-assessment group and are excluded from every
headline figure. No Codemind or InstaWebsite customer is in the sample.

## Files

| File | Contents |
|---|---|
| `targets.csv` | 65 targets: domain, company, group, sector, profile, region, reason chosen |
| `targets.txt` | The same domains, one per line, as given to the scanner |
| `run.json` | Start/end time (UTC), exact command, Node.js and scanner version, User-Agent, machine, request totals |
| `results/` | Raw scanner output: one JSON report per site, plus the scanner's own `summary.csv` / `summary.jsonl` |
| `targets-www.txt`, `results-www/` | Sensitivity re-run on `www.` hosts (see below); not counted as trials |
| `analysis.mjs` | Zero-dependency aggregation script (has inline self-checks) |
| `results.jsonl` | One trial per site, AGENTS.md section 3.3 fields plus per-site signals |
| `summary.json` | Counts per group and signal, observed-site lists, self-assessment, www sensitivity |
| `run.log`, `run-www.log` | Scanner console output |

## Sample

65 sites in four groups (`group` column of `targets.csv`):

| Group | n | What |
|---|---|---|
| `company-file` | 22 | Every retailer and marketplace with a capability file in `datasets/companies/` (UK grocers, Argos, US, EU and Asian retailers and marketplaces) |
| `uk-chain` | 28 | Large, well-known UK brands chosen across sectors: grocery (Waitrose, Co-op, Iceland, M&S), DIY (B&Q, Screwfix, Wickes), pharmacy (Boots, Superdrug), fashion (Next, Primark, ASOS), department store (John Lewis), electronics (Currys, AO), food and restaurant chains (Greggs, Nando's, PizzaExpress, Domino's), travel (Trainline, easyJet, Premier Inn), home services (British Gas, Checkatrade) and high-street services (Specsavers, Timpson, Kwik Fit, Halfords) |
| `enabler` | 13 | AI platforms and payment or commerce enablers with company files (Shopify, WooCommerce, Anthropic, Apple, Google, Meta, Microsoft, OpenAI, Perplexity, Mastercard, PayPal, Stripe, Visa) |
| `self-assessment` | 2 | codemind.uk and instawebsite.co.uk (affiliated, see conflict of interest) |

"Businesses" below means `company-file` plus `uk-chain` (50 sites). The sample is purposive, not
random: it is large public brands, so it says nothing directly about small businesses.

## Protocol

1. Targets were fixed in `targets.csv` before the run. The bare registrable domain was used as the
   target (for example `tesco.com`), as listed in the company files.
2. One run of the unmodified scanner, from this directory:
   `node ../../scanner/bin/ari-scan.mjs batch targets.txt --out results --concurrency 4`. Scanner `ari-scan` 0.1.0,
   Node.js v26.12.1, Linux (WSL2) on an Intel Xeon E5-2630 v3, from a home network connection in
   the UK. 837 HTTP requests in total.
3. `node analysis.mjs` converts the reports into `results.jsonl` and `summary.json`.
4. **www sensitivity re-run** (added after seeing the results, so it is exploratory, not
   pre-registered): 16 sites whose scan was partial and whose final origin was the bare domain were
   scanned once more at `www.<domain>` with the same scanner and settings (11:12:46 to 11:13:49 UTC,
   35 requests). This checks whether the blocks were an artefact of using the bare domain.

### Ethics and safety

- Passive and read-only: HTTP GET of public URLs, no forms, no accounts, no JavaScript, no purchases.
- The scanner identifies itself honestly as
  `ARI-Scanner/0.1 (+https://github.com/irajhetti/agentic-internet-research)`; the User-Agent was not
  changed and no block, challenge or rate limit was retried or worked around.
- robots.txt is fetched first and obeyed before every other request. If robots.txt cannot be read
  (error, timeout, 401/403/429 or a challenge) the scanner assumes complete disallow and fetches
  nothing more from that origin; this is stricter than RFC 9309, which treats most 4xx responses as
  allow-all.
- At most 20 requests per site, at least 1 second apart per host, and the scanner stops contacting a
  host after any 429, 503 or challenge. Different hosts ran four at a time.

## Task definitions

Each trial is one site with `task_id` `passive-readiness-scan`. The trial `outcome` describes the
**scan**, not the business:

| Outcome | Meaning |
|---|---|
| `success` | The homepage was read, so homepage signals could be assessed |
| `partial` | The scan ran but robots.txt or the homepage was blocked, challenged or timed out, so most signals are `unknown` |
| `failure` | Scanner error (none occurred) |

Signals (scanner finding ids; full definitions in `scanner/README.md`). Each is `observed`,
`not-observed`, `unknown` (not checked) or `blocked`.

| Signal | What it measures |
|---|---|
| Access (`homepage.access`, `robots.present`) | `read`; `blocked-http` (HTTP 401/403/429/503 on robots.txt or homepage); `blocked-challenge` (Cloudflare `cf-mitigated: challenge` header or an Imperva/Incapsula challenge marker); `unreadable` (timeout) |
| JSON-LD (`jsonld.present`, `.organization`, `.website`, `.search_action`, `.contact_point`, `.opening_hours`) | schema.org JSON-LD on the **homepage only** |
| Product / Offer (`jsonld.product`, `jsonld.offer`, `jsonld.offer_price`) | A Product entity, an Offer or AggregateOffer, and an offer with price and currency, on the homepage |
| llms.txt (`llms_txt.present`, `llms_full_txt.present`) | A non-HTML text file at `/llms.txt` (and `/llms-full.txt`) on the final origin |
| Agent endpoints (`any_agent_endpoint`) | Any of `/.well-known/ucp`, `agent-card.json`, `agent.json`, `mcp.json`, `api-catalog`, `ai-plugin.json` with valid content |
| Identity metadata (`any_identity_metadata`) | OpenID configuration, RFC 8414 OAuth server metadata or RFC 9728 protected-resource metadata |
| Web Bot Auth directory (`wk.http_message_signatures`) | `/.well-known/http-message-signatures-directory` with a `keys` array |
| Content-Signal (`robots.content_signal`) | `Content-Signal:` lines in robots.txt |
| AI agents in robots.txt (`robots.ai_agents`) | For 15 AI user agents, whether `/` (and three deeper paths) are allowed; separates training crawlers from user-triggered and search agents |

Percentages are given two ways: of sites where the signal could be determined (**assessed**) and of
all sites in the group. Where they differ a lot, the gap is the blocked or unreadable sites.

## Findings (businesses, n = 50, unless stated)

### 1. Access: about half the sites could not be read by an honest scanner

| Access | Businesses (50) | UK chains (28) | Company-file sites (22) | Enablers (13) |
|---|---|---|---|---|
| Homepage read | 26 (52%) | 11 (39%) | 15 (68%) | 10 |
| Blocked, HTTP status | 11 | 6 | 5 | 2 |
| Blocked, bot challenge | 9 | 7 | 2 | 1 |
| Unreadable (timeout) | 4 | 4 | 0 | 0 |

- The HTTP blocks were mostly HTTP 403 on robots.txt at the bare domain (Argos, Sainsbury's, Tesco,
  Superdrug, Next, Primark, Domino's, easyJet), plus HTTP 503 on B&Q's robots.txt and HTTP 403 on the
  eBay and Etsy homepages after their robots.txt had been read.
- Challenges: six Cloudflare (`cf-mitigated: challenge`: Asda, Carrefour, Currys, AO, Specsavers,
  Timpson) and three Imperva/Incapsula (Co-op, Boots, Nando's). Perplexity (enabler) was also
  challenged.
- Timeouts (no response within 10 s to robots.txt or the homepage): Waitrose, ASOS, John Lewis,
  Premier Inn.
- 23 of 50 business sites (46%) returned at least one blocked response during the scan.
- **www sensitivity:** none of the 16 re-scanned `www.` hosts became readable (10 HTTP blocks,
  2 challenges, 4 timeouts), so the access result is not an artefact of using bare domains.

### 2. Structured data on homepages: organisation yes, products and offers no

Of the 26 business homepages that were read:

| Signal | Observed | Of assessed | Of all 50 |
|---|---|---|---|
| Any JSON-LD | 16 | 62% | 32% |
| Organization (or subtype) | 12 | 46% | 24% |
| WebSite | 11 | 42% | 22% |
| SearchAction | 8 | 31% | 16% |
| contactPoint | 6 | 23% | 12% |
| Opening hours | 2 | 8% | 4% |
| Product | 0 | 0% | 0% |
| Offer / AggregateOffer (any, or with price) | 0 | 0% | 0% |
| Buy/Order/Reserve action | 0 | 0% | 0% |

Zero Product or Offer on homepages is expected and is not evidence of absence site-wide: product
markup lives on product pages, which this scan does not visit. Earlier manual checks found
Product and Offer JSON-LD on Aldi and Lidl product pages [clm-uk-retail-015] [clm-uk-retail-016];
markup on Morrisons and Ocado pages was seen only through a generic browser user agent, so it is
quarantined and not used [clm-uk-retail-017].

### 3. llms.txt and agent endpoints: rare

- **llms.txt**: 5 of 24 assessed business sites (21%; 10% of all 50): Target, PizzaExpress,
  Trainline, Checkatrade, Halfords. No business had `llms-full.txt` (0 of 18 assessed). Among
  enablers, 3 of 10 assessed (Shopify, WooCommerce, Stripe; Shopify also `llms-full.txt`).
  Context: llms.txt is an informal proposal, not a standard [clm-protocols-064]; one large
  measurement found most published files received no requests [clm-protocols-065], and Google said
  in 2025 that no AI system used it [clm-protocols-066].
- **Agent endpoints** (UCP, A2A agent card, MCP descriptor, API catalogue, legacy plugin manifest):
  1 of 25 assessed business sites: Checkatrade's RFC 9727 `/.well-known/api-catalog`. No site in the
  whole third-party sample (63) served a UCP profile, an A2A agent card or an MCP descriptor at the
  well-known paths checked, and none served `/openapi.json`.
- **OAuth / OpenID metadata**: 1 of 23 assessed (Checkatrade, RFC 8414 server metadata). No
  third-party site served RFC 9728 protected-resource metadata.
- **Web Bot Auth key directory**: 0 of 22 assessed businesses. One enabler served one: meta.com
  (Ed25519 keys). A key directory is published by the **agent operator**, not by the shop, so its
  absence on a retailer's site is expected (see [clm-bot-access-025]).
- **Content-Signal lines in robots.txt**: 0 of 36 business sites with a readable robots.txt (0 of 48
  third-party). Content signals do exist on some subdomains not scanned here, for example
  groceries.asda.com [clm-uk-retail-007].

### 4. robots.txt rules for AI agents: mostly permissive

Of the 36 business sites whose robots.txt could be read:

- 29 (81%) disallow none of the 15 AI user agents at `/` and block none of the deeper probe paths
  for user-triggered or search agents.
- 7 disallow at least one AI agent at `/`, almost all of them training crawlers. Most often
  disallowed: Bytespider (5), GPTBot (4), ClaudeBot, Google-Extended, CCBot and Amazonbot (3 each).
- Only 2 disallow a **user-triggered or search** agent at `/`: amazon.com (12 of the 15 agents,
  including ChatGPT-User, Claude-User and Perplexity-User; only Googlebot among user/search agents
  allowed) and ebay.com (PerplexityBot among others). Alibaba.com allows `/` but blocks the deeper
  probe paths for user and search agents.
- Among the 18 UK chains with a readable robots.txt, only Checkatrade names an AI agent, and only to
  disallow Bytespider. No enabler disallows any of the 15 agents.

This is consistent with Cloudflare's finding that about 14% of top domains had AI-specific robots
directives [clm-bot-access-030]. The practical gatekeeper in this sample is not robots.txt but bot
management at the network edge (finding 1), which is also the mechanism Cloudflare uses for its
default AI-crawler blocking [clm-bot-access-022].

### 5. Self-assessment (affiliated; excluded from all figures above)

Both codemind.uk and instawebsite.co.uk were read. Both publish llms.txt and Organization JSON-LD;
codemind.uk also `llms-full.txt`. instawebsite.co.uk has a priced Offer on its homepage, RFC 8414
and RFC 9728 OAuth metadata and a legacy `ai-plugin.json`. Neither serves UCP, an A2A agent card, an
MCP descriptor at `/.well-known/mcp.json` or a Content-Signal line in robots.txt (Codemind sends a
content-signal HTTP header instead, which this scanner does not read [clm-uk-smb-047]). These results
match earlier registry observations [clm-uk-smb-047] [clm-uk-smb-051]. They are reported for
transparency, not as a benchmark: the affiliated sites were built with these signals in mind.

## What this means for the hypothesis

**Against, or at least not supporting, "open or become invisible":**

- The largest UK and global retailers, which are not plausibly "invisible", publish almost none of
  the agent-specific signals: 0 of 63 third-party sites had UCP, A2A or MCP well-known files, 0
  homepages had product offers, and llms.txt appeared on 10% of business sites. Market position
  today clearly does not depend on these signals.
- Many of the biggest brands actively refuse unknown automated clients (20 of 50 blocked, plus 4
  timeouts). That is a deliberate choice by commercially sophisticated firms, not an oversight, and
  user-directed agents increasingly use signed requests or real browsers that this test does not
  represent [clm-bot-access-025] [clm-gap-blocking-census-039].

**Consistent with the hypothesis:**

- An agent that fetches pages as an ordinary, honestly identified HTTP client was turned away at
  robots.txt by 14 of these 50 sites (after which this scanner, by its own rule, stricter than RFC
  9309, did not request the homepage) and was refused, challenged or timed out at 10 of the 36
  homepages it did request (28%, 95% Wilson interval 16-44%). The 48% total (24 of 50) mixes the two
  and should not be quoted alone. No machine-readable product or price could be discovered from any
  homepage. To that kind of agent, the refusing sites are effectively invisible.

**Neither:** this scan does not measure visibility in AI answers, traffic, or sales, so it cannot
test the causal part of the hypothesis ("risk becoming invisible").

## Limitations

- **Passive only.** No sign-in, search, basket, checkout or payment was attempted; declared signals
  are not working capabilities.
- **One point in time**, one network location (UK, home connection), one User-Agent. Bot management
  decisions can depend on IP reputation, region, time and request pattern; a different IP or a
  browser could get through where this scanner did not, and vice versa.
- **Homepage-only structured data.** Product, Offer and price markup normally sits on product pages.
- **Bare domain targets.** The pre-registered targets were bare domains; the www sensitivity
  re-run (exploratory) did not change any access result.
- **Stricter-than-RFC robots handling.** A 401/403 on robots.txt is treated as complete disallow, so
  sites that only block robots.txt for unknown clients show as blocked for everything.
- **Fixed paths.** Agent endpoints are checked at well-known paths on the final origin only; an MCP
  server or llms.txt on another host (for example a groceries or developer subdomain
  [clm-uk-retail-020] [clm-payments-039]) is not found. Blocked or unknown is not "absent".
- **No JavaScript.** Anything injected client-side is invisible to the scanner.
- **Purposive sample of large brands**, not small businesses, and not random.
- `duration_s` is from the first logged request to report time and includes politeness waits.

## Reproduction

```bash
cd benchmarks/exp1-passive-scan
node ../../scanner/bin/ari-scan.mjs --help
node ../../scanner/bin/ari-scan.mjs batch targets.txt --out results --concurrency 4
node ../../scanner/bin/ari-scan.mjs batch targets-www.txt --out results-www --concurrency 4   # optional sensitivity pass
node analysis.mjs            # writes results.jsonl and summary.json
cd ../.. && node tests/validate-datasets.mjs
```

Update `run.json` (times, Node.js version, machine) by hand for a new run. Results will differ over
time as sites change their bot management, so compare runs by date.
