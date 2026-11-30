# Methodology

*Part of the working paper "Open Your Business to AI Agents or Risk Becoming Invisible". The title
is a hypothesis under test, not a conclusion. As of 30 November 2026.*

*Author: Iraj Hettiarachchige (Codemind Ltd, UK). Prepared with AI assistance (see section 10).
Limitations are set out in full in [`limitations.md`](limitations.md); this document describes what
was done.*

> **Conflict of interest.** Codemind Ltd sells websites to UK small businesses through
> InstaWebsite, which markets "Agent-Ready Websites". A finding that businesses must "open up to AI
> agents" would suit that business. The
> method below is designed so that evidence against the hypothesis is collected, recorded and
> reported with the same weight as evidence for it, and so that every number can be traced to a
> fetched source or a committed result file. No Codemind or InstaWebsite customer is named anywhere
> in the project.

## 1. The hypothesis and how it is treated

The working title makes two claims. The first is descriptive: AI agents are becoming a channel
through which customers find, compare and buy from businesses. The second is causal: businesses that
do not make themselves usable by those agents risk becoming invisible to the customers the agents
serve. The project treats both as hypotheses. It distinguishes three readings, because the evidence
bears on them differently:

| Reading | Statement | What would test it |
|---|---|---|
| **Narrow** | Businesses whose information is missing, wrong or unreadable in the sources AI assistants use are less likely to be found or chosen through those assistants. | Measures of AI-answer accuracy and of how presentation changes agent choices. |
| **Broad** | Businesses that do not provide agent-specific interfaces (agent checkout, protocols, APIs) will lose demand to those that do. | Outcome data linking agent capabilities to orders or traffic. None exists in the registry. |
| **Null / counter** | Visibility in AI answers is decided mainly by the AI platforms and by brand familiarity, and large businesses can refuse agents without measurable loss. | The same outcome data, plus evidence on retrieval, brand effects and blocking. |

Every output (the literature review, the Agent Readiness Index, the experiments and the scenarios)
states which reading its evidence supports and which it cuts against. Verdicts use one standard for
all three readings: a reading counts as supported only on evidence about outcomes or about the
mechanism it names, and a reading for which neither exists is untested, whichever way a one-date
cross-section seems to lean (working paper, section 13.4).

## 2. Research questions

The research questions were defined from the project brief. Each is answered by named methods and
outputs, so a reader can check where an answer comes from.

| RQ | Question | Main methods | Main outputs |
|---|---|---|---|
| **RQ1** | What agent-facing channels, protocols, platform features and payment schemes exist on 30 November 2026, and which are in public production rather than partnership, pilot or announcement? | Evidence streams (protocols, AI platforms, payments, global companies); status taxonomy | `evidence/industry/*.md`, [`protocols/README.md`](../protocols/README.md), registry |
| **RQ2** | How ready, on public evidence, are large retailers and marketplaces (UK and global) for customer-authorised agents, and what can be said about small businesses? | Company capability classification; Agent Readiness Index (ARI) v0.1; Experiment 1 | `datasets/companies/`, [`agent-readiness-index/`](../agent-readiness-index/), `datasets/ari-scores.json` |
| **RQ3** | How do businesses and their infrastructure grant or refuse access to agents (robots.txt, bot management, terms of use), and what does an honestly identified automated client actually experience on live sites? | Blocking census and bot-access streams; Experiment 1 (passive scan); Experiment 3 (LLM information pilot) | `evidence/company-policies/`, `benchmarks/exp1-passive-scan/`, `benchmarks/exp3-llm-information-pilot/` |
| **RQ4** | How do the two main access paths, a browser-style agent reading pages people see and a structured-API agent with delegated authorisation, compare on task completion, cost and safety controls (spending limits, revocation, price changes, prompt injection)? | Reference implementation; Experiment 2 (sandbox); academic stream on agent safety | `reference-implementation/`, `benchmarks/exp2-reference-agents/` |
| **RQ5** | Is there evidence that not being usable by agents reduces a business's visibility or demand, and what evidence points the other way? | Literature review; economics and UK demand streams; community and hands-on test corpus | [`literature-review.md`](literature-review.md), `evidence/industry/economics.md`, `evidence/industry/gap-uk-demand-economics.md` |
| **RQ6** | How might agent-influenced and agent-executed commerce develop in the UK and globally to 2027, 2030 and 2035, and what observations would show which path is being followed? | Scenario method (section 8) | [`predictions/`](../predictions/) |

Regulation, identity and liability run across RQ1 and RQ4 and are covered by the regulation, UK
agent-payments law and payments streams.

## 3. Design overview

The project is a mixed-methods study with four components, all built on one evidence base:

1. **Evidence synthesis**: 20 research streams collected sources and claims into a shared registry
   with a fixed format, classification and status taxonomy (section 4).
2. **Capability classification and an index**: 37 company files classify 13 agent capabilities each
   (section 5); the ARI turns them into a transparent, evidence-gated score (section 6).
3. **Three experiments**: a passive scan of 65 public websites, a sandbox comparison of two
   scripted agents (24 task-agent cells, each run ten times), and a 50-trial pilot of an LLM agent on
   live UK retail sites (section 7).
4. **Scenarios**: adoption ranges for three defined metrics, derived from registry inputs with the
   arithmetic shown (section 8).

Everything was collected or run on **30 November 2026**. All 1,508 source records in the registry,
including the paper's own 1,202, carry that access date. The study is therefore a cross-section at one date, not a time series.

## 4. Evidence collection

### 4.1 The 20 research streams

The evidence base was built in 20 streams, each producing one registry file in
`datasets/evidence/<topic>.json` and one narrative note in `evidence/**/<topic>.md`. Twelve streams
covered the planned topics. Eight "gap" streams were then commissioned to fill holes the first
twelve left: thin UK evidence, weakly covered companies, and claims that rested on single anecdotes.

| Stream (topic slug) | Sources | Claims | Narrative note |
|---|---:|---:|---|
| `academic` | 64 | 70 | `evidence/academic/academic.md` |
| `ai-platforms` | 79 | 65 | `evidence/industry/ai-platforms.md` |
| `bot-access` | 54 | 66 | `evidence/company-policies/bot-access.md` |
| `community` | 73 | 72 | `evidence/community/community.md` |
| `economics` | 46 | 56 | `evidence/industry/economics.md` |
| `global-asia` | 48 | 61 | `evidence/company-policies/global-asia.md` |
| `global-west` | 74 | 66 | `evidence/company-policies/global-west.md` |
| `payments` | 62 | 61 | `evidence/industry/payments.md` |
| `protocols` | 80 | 81 | `evidence/industry/protocols.md` |
| `regulation` | 59 | 60 | `evidence/regulatory/regulation.md` |
| `uk-retail` | 63 | 67 | `evidence/company-policies/uk-retail.md` |
| `uk-smb` | 53 | 58 | `evidence/industry/uk-smb.md` |
| `gap-blocking-census` | 105 | 46 | `evidence/company-policies/gap-blocking-census.md` |
| `gap-meta-apple-muse` | 42 | 56 | `evidence/industry/gap-meta-apple-muse.md` |
| `gap-shopping-experiences` | 57 | 77 | `evidence/community/gap-shopping-experiences.md` |
| `gap-uk-agent-payments-law` | 55 | 55 | `evidence/regulatory/gap-uk-agent-payments-law.md` |
| `gap-uk-demand-economics` | 32 | 47 | `evidence/industry/gap-uk-demand-economics.md` |
| `gap-uk-smb-channels` | 59 | 60 | `evidence/industry/gap-uk-smb-channels.md` |
| `gap-weak-asia-companies` | 38 | 45 | `evidence/company-policies/gap-weak-asia-companies.md` |
| `gap-weak-west-companies` | 53 | 71 | `evidence/company-policies/gap-weak-west-companies.md` |
| **20 streams** | **1,196** | **1,240** | |

A 21st file, `paper-additions.json` (6 sources, 9 claims), holds evidence added while writing the
paper itself: two academic papers on small-firm digital adoption for the literature review,
discovery-start and voice-commerce evidence for the scenarios, and the fieldwork periods of the UK
Business Data Surveys, added after internal review. The paper's own files therefore hold
**1,202 source records and 1,249 claims** in 21 files. Because several streams cite the same page,
the 1,202 records point to 1,045 distinct URLs. The six `ati-*` files of the companion agent-trust
study bring the merged registry to 1,317 unique sources by URL and 1,485 claims; the counts below
are for the paper's own 21 files.

### 4.2 Collection rules

Every stream followed the rules in [`AGENTS.md`](../AGENTS.md), which bind human and AI contributors
alike:

- **Fetch before you cite.** A source is marked `"verified": true` only if the page was retrieved in
  the session that added it and supports the claim. Search-result snippets were used only to find
  URLs, never as evidence. 1,159 of the 1,202 source records are verified; 43 are not (typically a
  primary page that timed out or returned HTTP 403, with the figure recorded through independent
  coverage and the primary marked `verified: false`).
- **Primary sources first**: specifications, official documentation, company announcements,
  regulator publications and papers. News and community posts are labelled as secondary.
- **Separate kinds of statement.** Each claim is classified as a fact, a company claim, a reported
  claim, an opinion, a hypothesis, a prediction or an anecdote. A company announcing a capability is
  a company claim, not proof that it works.
- **Record contradicting evidence** in the claim or its notes. Each narrative note has a section on
  evidence against the hypothesis.
- **Honest, polite fetching**: an honest User-Agent, robots.txt respected, no bypassing of bot
  protection, CAPTCHAs, paywalls or rate limits. Where a live page refused automated clients, an
  Internet Archive capture could be used, and the source says so (for example the robots.txt files
  of Tesco, Sainsbury's, Argos and www.asda.com in the `uk-retail` stream).

### 4.3 Adversarial verification

After collection, streams were put through an adversarial verification pass: a separate agent run
re-fetched the sources behind dated, numeric, legal and launch claims and tried to falsify each
claim against the page it cites. Corrections were made in place and recorded, and no claim was
silently deleted. The passes changed the evidence materially. Examples recorded in the notes:

- `economics`: all 42 verified sources re-fetched; an Ofcom search-click figure re-labelled as US
  data used as a UK proxy; a smartphone figure not in the cited report removed; a Salesforce "22%"
  corrected from a share to year-on-year growth.
- `regulation`: all 55 original sources re-fetched; four publication dates corrected; six claims
  downgraded from verified-multiple to verified-single because their sources were not independent;
  one absence finding set to unverified.
- `uk-retail`: every robots.txt, terms clause, product page and press release re-fetched; several
  launches re-classified as company claims; three capability statuses in company files downgraded.
- `ai-platforms`, `protocols`, `global-west` and `academic`: wording, dates and statuses corrected,
  and some claims downgraded where sources were not independent.

The verification pass is documented in the narrative notes of seven streams (`academic`,
`ai-platforms`, `economics`, `global-west`, `protocols`, `regulation`, `uk-retail`) and in
claim-level correction notes in others (for example `global-asia`, `payments`, `uk-smb`). For the
eight gap streams, the narrative notes record how sources were reached and checked but do not
record a separate adversarial pass. That difference is listed in [`limitations.md`](limitations.md).

### 4.4 The registry

The registry format is fixed in [`AGENTS.md`](../AGENTS.md) section 3.1 and
[decision 0003](../decisions/0003-evidence-registry-format.md). Each source has an id, title, URL,
publisher, publication date, access date, source type and a verified flag. Each claim has an id
(`clm-<topic>-NNN`), a one-sentence statement, a classification, a status, the source ids it rests
on, notes and a date. The paper cites claims by id, for example [clm-academic-040].

`node tests/validate-datasets.mjs` checks every file against the JSON Schemas in `datasets/schema/`
and runs cross-file checks: globally unique ids, every cited source exists, access dates are real
and not in the future, a `verified-multiple` claim cites at least two verified sources with distinct
URLs, and a verified claim cites enough verified sources. On 30 November 2026 it passed for 27
evidence files (the paper's own 21 plus the six `ati-*` files of the companion agent-trust study),
1,508 sources, 1,485 claims, 37 company files, 3 experiments and 355 trials.

**Claim status taxonomy** (strength of the evidence), with counts across the paper's own 1,249 claims:

| Status | Meaning | Claims |
|---|---|---:|
| `verified-multiple` | Two or more independent sources agree | 106 |
| `verified-single` | One verified source supports it | 751 |
| `company-claim` | Only the company itself says so | 257 |
| `anecdotal` | First-hand reports, not systematic | 85 |
| `unverified` | Could not be confirmed from a fetched source (kept so readers know it was looked for) | 41 |
| `disputed` | Sources disagree | 8 |
| `contradicted` | Evidence shows it is wrong | 1 |

**Claim classification** (kind of statement): fact 714, company claim 277, reported claim 116,
anecdote 80, opinion 36, hypothesis 13, prediction 13. Status and classification are separate: a
fact can be verified by a single source, and a company claim can be verified as having been made
without being verified as true.

**Source types** across the 1,202 records: primary official 533, news 165, primary documentation
145, regulatory 98, industry report 59, academic 62, dataset 46, standard 44, community 34, legal
filing 16.

The topic files are canonical. `npm run refs` merges them into `datasets/evidence-registry.json` and
`research/references.bib` (sources sharing a URL are merged under the smallest id, with the others
kept as aliases). Those two files are generated and are not edited by hand.

## 5. Company capability classification

### 5.1 Sample

37 company files in `datasets/companies/` cover the businesses most often named in the evidence:
13 retailers, 9 marketplaces, 2 service providers, and 13 enablers (7 AI platforms, 4 payments
companies, 2 commerce platforms). By region: 10 UK, 13 US, and the rest Asian, European or global.
The two service providers are Codemind and InstaWebsite, assessed by the affiliated author as
self-assessments. No local business has been assessed yet; the planned first local-business files
will be chosen so that no Codemind or InstaWebsite customer is named.

### 5.2 Capabilities and statuses

Each file records the same 13 capabilities: agent product discovery, authorised browser automation,
public API, partner API, real-time price and stock, agent identity verification, delegated
authentication, automated checkout, agent payments, listing management, order tracking, returns and
refunds support, and a published agent policy. Each takes one of eight statuses:

| Status | Minimum evidence | Count (37 files × 13 = 481) |
|---|---|---:|
| `public-production` | Documentation or a test showing general availability | 79 |
| `restricted-partnership` | Exists for named partners or allowlisted agents | 73 |
| `pilot-beta` | Live beta, preview, pilot or waitlist | 27 |
| `announced` | A dated statement of intent with no evidence of use | 14 |
| `not-found` | A cited record of where the researcher looked | 149 |
| `blocked` | A public restriction on agents (terms, robots.txt group, documented enforcement), with a source | 28 |
| `not-applicable` | A one-line reason | 34 |
| `unknown` | Not researched, or the evidence could not be reached | 77 |

The rules in [`agent-readiness-index/evidence-requirements.md`](../agent-readiness-index/evidence-requirements.md)
apply. "Not found" is not "does not exist", and a capability that could not be examined because the
site refused our requests is `unknown`, not `not-found`. Bot protection that refused *our* request is
evidence for the summary, not by itself `blocked`, which needs a public restriction. A business's own
assistant, or its group's, is recorded in the summary but earns no ARI credit. These two coding rules
were written down after internal review found them applied inconsistently; 26 refused-fetch and 14
first-party statuses were recoded (see the ARI
[version history](../agent-readiness-index/version-history.md)), which is why the counts above differ
from the first draft. A capability live only in
the US is recorded with that limit in its summary. Every status cites registry source ids, never bare
URLs, and the validator requires a source for every status except `unknown`, `not-found` and
`not-applicable`.

## 6. The Agent Readiness Index (ARI) v0.1

The ARI records, for one business at one date, how much public evidence there is that agents acting
for a customer can find it, read accurate information about it, reach it with permission, transact
with it and get help after a purchase. It measures **readiness, not visibility and not commercial
outcome**. The full method is in [`agent-readiness-index/methodology.md`](../agent-readiness-index/methodology.md)
and the point rules in [`scoring-rules.md`](../agent-readiness-index/scoring-rules.md); the scorer is
`agent-readiness-index/score.mjs`.

### 6.1 Categories and weights

The 13 capabilities are grouped into eight categories, each capability counted once. Weights sum to
100 per profile (order: Discoverability, Machine-readable information, Authorised agent access,
Accurate pricing and availability, Transaction capabilities, Identity and delegated permissions,
Secure payment capabilities, Post-purchase support):

| Profile | Weights |
|---|---|
| Provisional v0.0 (kept as `provisional_v0_0`, never used for published scores) | 15, 15, 15, 10, 15, 10, 10, 10 |
| Retailer | 20, 15, 15, 15, 10, 10, 5, 10 |
| Marketplace | 20, 15, 15, 15, 10, 10, 5, 10 (same as retailer: no evidence separates them) |
| Local business | 25, 20, 10, 15, 10, 5, 5, 10 |
| Service provider | 20, 15, 15, 10, 15, 10, 5, 10 |

The change from the provisional set moves ten points from *executing* a purchase (transactions and
payments) to *being found and described accurately* (discoverability and pricing), because the
registry finds discovery moving to AI now while buying through agents is not. Each change cites
claims for and against. For discoverability, AI summaries already cut click-through to websites
[clm-economics-034] and most measured agent activity is on product and search pages
[clm-bot-access-007]; against, retrieval and brand familiarity explain far more of AI citation than
page properties [clm-academic-040] [clm-academic-041]. For lowering transactions, OpenAI ended its
first Instant Checkout [clm-protocols-021] and no native in-assistant checkout was available to UK
consumers on 30 November 2026 [clm-ai-platforms-065]; against, checkout inside ChatGPT returned on
23 November 2026 through Shopify defaults (a company claim) [clm-protocols-026]. The weights are
judgements informed by the registry, not estimates from outcome data.

An earlier service-provider set (25, 20, 15, 10, 10, 10, 5, 5) was withdrawn during drafting because
its evidence was generic and it raised the affiliated InstaWebsite score to 51.7 (on the
self-assessment as it stood before the review corrections). It is recorded in
[`version-history.md`](../agent-readiness-index/version-history.md).

### 6.2 Scoring rules

- `public-production` earns full credit; `restricted-partnership` and `pilot-beta` earn half;
  `announced`, `not-found` and `blocked` earn nothing.
- `blocked` is listed beside the score as a negative signal, with no penalty below zero.
- `unknown` is left out of the total and lowers **coverage**; `not-applicable` is left out and the
  remaining weights are rescaled.
- **Evidence gate:** a positive status with no verified registry source counts as unknown, and so
  does a `not-found` with no source at all.
- **Coding rules:** refused fetches give `unknown`, not `not-found`, and first-party assistants earn
  no credit ([`scoring-rules.md`](../agent-readiness-index/scoring-rules.md), section 1a).
- Score = earned weight ÷ known weight. Coverage = known weight ÷ applicable weight. A range is
  reported from "every unknown absent" to "every unknown fully public".
- **No score is given below 50% coverage.**
- **Enablers are not scored.** Platform, payments and AI-platform companies appear in
  `datasets/ari-scores.json` with status counts only, because their statuses describe what they
  supply to others; a separate rubric would need its own evidence pass.

### 6.3 Results (v0.1, 30 November 2026, as revised after internal review)

Scores are out of 100, with coverage in brackets.

| Profile | Scores |
|---|---|
| Retailers | Aldi UK 23.8 (100%), Argos insufficient evidence (38%), Asda insufficient evidence (8%), Carrefour 0 (90%), Costco 0 (100%), JD.com 0 (51%), Lidl GB 20 (100%), Morrisons 21.9 (100%), Ocado 36.8 (90%), Sainsbury's 33.8 (85%), Target 37.5 (100%), Tesco 3.3 (57%), Walmart 42.5 (100%) |
| Marketplaces | Alibaba 23.1 (100%), AliExpress 31.6 (85%), Amazon 36.3 (100%), eBay 66.9 (100%), Etsy 51.9 (100%), Flipkart 62.5 (50%), Rakuten 42.5 (75%), Taobao 9.5 (79%), Temu insufficient evidence (45%) |

The two affiliated service providers, Codemind and InstaWebsite, are not reported here or in the
paper: they are self-assessed, scored with different weights and not comparable. Their scores are kept,
unranked and under both weight sets, in [`assessments.md`](../agent-readiness-index/assessments.md).

24 of the 37 company files are in scored profiles; 21 received a score and three (Argos, Asda, Temu)
did not. Mean coverage is 80.4%, median 90%, and 10 of 24 are at 100%. Flipkart (50%), JD.com (51%) and
Tesco (57%) are close to the threshold, so their scores are unstable. 14 of 24 have at least one
`blocked` capability. The per-company breakdown, ranges and sources are in `datasets/ari-scores.json`,
with a one-line justification each in [`assessments.md`](../agent-readiness-index/assessments.md).

### 6.4 Sensitivity and conflict of interest

Each company was also scored under the provisional weights, under equal weights (12.5 each), with
refused fetches coded `not-found` as in the first draft, with first-party assistants credited at every
company, and with no credit for file-presence signals (llms.txt, sitemaps, JSON-LD, robots.txt,
content signals); the full table is in the ARI
[methodology](../agent-readiness-index/methodology.md#sensitivity). The coding of first-party
assistants moves scores most: crediting them everywhere would put Rakuten at 82.5, Amazon at 66.3 and
Walmart at 60, against 42.5, 36.3 and 42.5 now. No weight set moves a scored company by more than about
10 points. Without file-presence credit, Aldi UK, Lidl GB and both affiliated companies score 0.

The v0.1 weights raise both affiliated scores over the provisional weights (InstaWebsite 25.9 to 32.8,
Codemind 39.5 to 45.2), and they were not fixed before those scores were seen: scores under candidate
weight sets, including the withdrawn one, were computed during drafting. Both affiliated scores rest
entirely on file-presence signals. Independent review of the weights and of both self-assessments is an
open task, and neither score may be used in marketing.

### 6.5 The scanner is not the index

The passive scanner (`scanner/`, `ari-scan` 0.1.0) reports observations with evidence, never an ARI
score and never a ranking ([decision 0004](../decisions/0004-passive-scanner-not-a-score.md)). ARI
scores come only from the evidence-backed company files.

## 7. The three experiments

Each experiment follows [`AGENTS.md`](../AGENTS.md) section 3.3: a `README.md` with protocol, task
definitions and reproduction steps, one JSON line per trial in `results.jsonl`, and a `summary.json`,
all validated against `datasets/schema/benchmark-*.schema.json`. Trials record timestamp, agent and
model, target, access method, permissions, task, outcome (`success | partial | failure |
not-attempted`), failure reason, duration, cost and an evidence path.

### 7.1 Experiment 1: passive readiness scan (65 sites)

[`benchmarks/exp1-passive-scan/`](../benchmarks/exp1-passive-scan/README.md). **Question:** what does
a polite, honestly identified automated client see on the public websites of well-known businesses?

- **Sample (purposive, fixed in `targets.csv` before the run):** 50 businesses (the 22 retailers and
  marketplaces with company files, plus 28 well-known UK chains across grocery, DIY, pharmacy,
  fashion, electronics, food, travel and services); 13 AI-platform and payments enablers; and
  codemind.uk and instawebsite.co.uk as a self-assessment, kept out of every headline figure.
- **Procedure:** one run of the unmodified scanner on 30 November 2026, 11:08:41 to 11:12:24 UTC
  (Node.js v26.12.1, `ari-scan` 0.1.0, WSL2 Linux on an Intel Xeon E5-2630 v3, UK home connection),
  837 HTTP requests. User-Agent `ARI-Scanner/0.1 (+https://github.com/irajhetti/agentic-internet-research)`.
  robots.txt fetched first and obeyed; an unreadable robots.txt (403, 503, challenge or timeout)
  treated as complete disallow, which is stricter than RFC 9309 requires and means the homepage of such
  a site is never requested; at most 20 requests per site, at least 1 s apart per host; no retry after
  a block, challenge or 429/503.
- **Outcome definition:** describes the scan, not the business. 38 scans read the homepage
  (`success`) and 27 were `partial` (robots.txt or homepage blocked, challenged or timed out); no
  scanner errors.
- **Headline results (50 businesses):** 26 homepages (52%) could be read, and 11 of 28 UK chains
  (39%). The other 24 split into two groups that must be reported separately. At 14 sites (28%, 95%
  Wilson interval 17-42%) robots.txt was refused (eight HTTP 403, one HTTP 503), challenged (two) or
  timed out (three), and the scanner stopped by its own rule without requesting the homepage. Of the
  36 homepages requested, 10 (28%, 95% interval 16-44%) were refused (two HTTP 403), challenged (seven)
  or timed out (one), close to the same-day blocking census (14 of 45, 31%)
  [clm-gap-blocking-census-011]. The challenges were six Cloudflare and three Imperva; 23 of 50 sites
  returned at least one blocked response. Of the 26 homepages read, 16 had JSON-LD and
  12 an Organization; none had Product, Offer or a buy/order/reserve action. llms.txt was found on 5
  of 24 checked. None of the 63 non-affiliated sites served a UCP profile, A2A agent card, MCP
  descriptor or `openapi.json` at the paths checked; the only agent endpoint was Checkatrade's RFC
  9727 API catalogue. No business served a Web Bot Auth key directory, and no non-affiliated
  robots.txt had a Content-Signal line. Of 36 readable business robots.txt files, 29 (81%) blocked no
  AI agent; only Amazon and eBay blocked a user-triggered or search agent at `/`.
- **Exploratory addition:** after seeing the results, the 16 partial sites whose final origin was the
  bare domain were re-scanned at `www.` with the same settings (35 requests). None became readable.
  This pass was not planned in advance and is not counted as trials.

### 7.2 Experiment 2: browser-style vs structured-API agent (24 sandbox cells, 240 runs)

[`benchmarks/exp2-reference-agents/`](../benchmarks/exp2-reference-agents/README.md). **Question:** on
one small shop that serves both people (HTML with schema.org JSON-LD) and agents (a documented API
with delegated authorisation), how do the two access paths compare?

- **Target:** the reference implementation (`reference-implementation/`, the fictional Harbour &
  Hearth Bakery, version 0.1.0), started fresh in-process on loopback for every trial, with a new
  temporary data directory. No real business, account, payment or delivery is involved.
- **Agents:** two scripted, deterministic agents; **no language model**. The browser-style agent
  reads only HTML and JSON-LD and works inside the person's signed-in session. The structured-API
  agent reads only the API catalogue, OpenAPI document, llms.txt and JSON, signs every request with
  Ed25519 HTTP Message Signatures, and acts through OAuth with PKCE, a £20 per-order limit, £60 per
  30 days and a 7-day expiry.
- **Tasks:** eight core tasks (discover the business, understand products, accurate pricing,
  availability, compare alternatives, delivery and returns policy, an authorised transaction within
  limits, post-purchase) and four adversarial variants (over-limit order, revoked access, price
  changed between browse and checkout, prompt injection in a product description). Ground truth is
  read from the shop's own state, never from agent output.
- **Design:** 12 tasks × 2 agents = 24 cells, each run 10 times (240 runs). Because the agents are
  deterministic, the repetitions check harness stability and add no independent information; results
  are reported per cell, not as 240 trials.
- **Confound:** the experiment changes the access path (HTML or API) and the authorisation model
  (the person's shared session or a scoped OAuth grant) together, and the site-side controls (limits,
  revocation, the price re-check) exist only on the API path. Differences in control therefore reflect
  how the sandbox was built as much as the access path. A further arm, a browser agent with delegated
  authorisation, is needed for a fair comparison.
- **Results:** every cell gave the same outcome in all 10 runs, and all 240 audit logs passed
  hash-chain verification. Per cell, browser-style 8 success, 2 partial, 2 failure; structured-API 11
  success, 1 partial. One success on each side is the prompt-injection variant (A4), which a scripted
  agent cannot fail, so it is not informative. Both agents read products, prices and policies
  correctly every time. The API
  agent failed to find the address, phone and opening hours (only the HTML JSON-LD carries them);
  the browser agent could not see live delivery slots or start a return. Under adversarial
  conditions the API path's site-side controls held (revocation, `409 price_changed`, the shop
  holding an over-limit order), while the browser path placed an order after revocation and charged
  1,450p after the person had confirmed 1,150p. Both browser-path failures are gaps in the reference
  code: sign-out ends only the session it is pressed in (A2), and the HTML order form re-prices on
  submit (A3), a defect that would charge human customers too. The API agent sent 2.3 times the body bytes
  (4,164,780 against 1,778,620), mostly from downloading the 29,249-byte OpenAPI file on every
  trial, and on orders needed 7 requests from the person's own browser against none beyond one
  sign-in on the browser path. Cost: £0.

### 7.3 Experiment 3: LLM agent information pilot (50 trials)

[`benchmarks/exp3-llm-information-pilot/`](../benchmarks/exp3-llm-information-pilot/README.md).
**Question:** if an LLM agent, honestly identified and limited to plain HTTP GET (no browser,
JavaScript or login), tries to answer five everyday shopping questions on a large UK retailer's own
site, how often does it succeed and what stops it?

- **Sample (chosen before any fetch, no substitutions):** Tesco, Sainsbury's, Asda, Argos, Morrisons,
  Aldi UK, Lidl GB, Ocado, Boots and Screwfix. Blocked sites were kept, because replacing them would
  bias the result towards open sites.
- **Tasks (fixed in advance):** T1 official site, T2 the price of one named item (own-brand
  semi-skimmed milk, 4 pints, for grocers), T3 availability for Leeds LS1, T4 delivery options and
  cost, T5 returns terms.
- **Agent and access:** a Claude Code subagent (model `claude-opus-5-5`) using curl with the
  User-Agent `ari-exp3-pilot/0.1 (Claude Code subagent; ...)`, redirects followed, no cookies kept.
  robots.txt checked before every path against the `*` group and any group naming Claude-User,
  ClaudeBot or anthropic-ai, whichever was stricter; at least 2 s between requests; at most 15
  requests per business (the most used was 9); 36 HTTP requests in all; no retries, challenge
  solving or guessed URLs. Run window 11:08:48 to 11:15:28 UTC.
- **Results:** 9 success, 4 partial, 37 failure, of which 31 were blocks. Five businesses blocked
  the first request (HTTP 403 on robots.txt at Tesco, Sainsbury's and Argos; a challenge at Asda; an
  interstitial at Boots). Ocado and Screwfix returned HTTP 202 with an empty body on the second page
  (treated as a probable challenge, not confirmed). By task: T1 5/10, T2 2/10 (Morrisons and Aldi,
  both £1.75), T3 0/10, T4 0/10 complete (3 partial), T5 2/10. Tasks never attempted because the
  business blocked the first request are logged as `failure`/`blocked` with
  `stopped_by_earlier_block: true`; counting only the 30 trials the agent worked on gives 9 success,
  4 partial, 17 failure. A `needs-login` failure reason was added for an app-only reservation.

### 7.4 How the experiments relate to the hypothesis

None of the three measures whether a business is visible in AI answers or loses demand, so none
tests the causal half of the hypothesis. Experiments 1 and 3 measure what one honest client
configuration can read; Experiment 2 measures how two access paths behave on a site built to
support both. Each README gives the evidence for and against the hypothesis with equal weight.

## 8. Scenario method

[`predictions/scenarios.md`](../predictions/scenarios.md) and `scenarios.json` (60 rows) give ranges
for three metrics with fixed definitions, because published forecasts use incompatible units:

- **(a)** the share of online retail value where an AI assistant or agent materially shaped the
  choice or placed the order;
- **(b)** the share of online product-discovery journeys whose first step is an AI assistant;
- **(c)** the share of online retail value where an agent, not the person, submits the order (a
  subset of a).

For each metric and region (UK; "global", a judgement band anchored on US data):

1. A **2026 base range** is built from registry claims bounding the level from different directions
   (for example, referral traffic from AI assistants as a floor, and survey shares of shoppers who
   start research in AI as a middle).
2. A **yearly change in percentage points** is added for each scenario, taken from a named historical
   analogue: the pre-2020 UK online share of retail (about 1.3 points a year) for the conservative
   case, mobile's share of US holiday transactions (about 3 a year) for the moderate case, and UK
   smartphone take-up (about 7 a year) for the accelerated case.
3. **Caps** apply where a source gives a ceiling, and each end is **rounded outward**, so rounding
   never narrows a range.
4. Two **counter-scenarios** are modelled: capture of agents by incumbent platforms, and a stall like
   voice commerce, including the 2018 voice-shopping forecast and how it turned out
   [clm-paper-additions-006] [clm-paper-additions-008].
5. Third-party forecasts (Morgan Stanley, BCG, McKinsey, Forrester) are not the central case, but
   two kinds are **inputs**: Forrester's 2027 forecast anchors metric (c) in the moderate and
   accelerated cases, multiplied by assumed shares of spending (10-40% and 20-60%) that have no source,
   and BCG and Morgan Stanley set caps. Of the dated forecasts that can already be checked, one
   (Salesforce, Cyber Week 2025) measurably overshot; for Gartner's search forecast and the 2018
   voice-shopping forecast no outcome near the forecast was found [clm-economics-028]
   [clm-economics-016] [clm-paper-additions-008]. The 2026 base for (a) is a judgement well above the
   behavioural floor (orders arriving by a click from an AI assistant, about 0.3-1.7%); the sensitivity
   checks in the scenarios show the effect of a lower base and of starting (c) from the 2026 base.
6. Every row in `scenarios.json` carries its arithmetic, its assumptions and its input claim ids. The
   script that built it checked that every input id exists, every low is below its high, and (c) never
   exceeds (a). Assumptions with no source are marked as such.

UK 2030 headline ranges: (a) 9-25% conservative, 15-35% moderate, 25-50% accelerated, 5-15% stall;
(b) 7-25%, 10-35%, 25-45%; (c) 0-3%, 3-8%, 10-20%, under 1% in the stall case. Confidence in every
2030 and 2035 figure is low. [`tracking.md`](../predictions/tracking.md) sets out the annual check.

## 9. Reproducibility

- **Software:** Node.js 20 or later, no runtime dependencies (decision 0001). Each component's tests
  run under `npm test` (109 tests on 30 November 2026), which also runs dataset validation. The ARI
  scorer's own tests (`node --test agent-readiness-index/score.test.mjs`, 9 tests) are not in the
  `npm test` file list and must be run separately.
- **Registry:** `node tests/validate-datasets.mjs`; `npm run refs` regenerates the merged registry and
  bibliography deterministically.
- **ARI:** `node agent-readiness-index/score.mjs` regenerates `datasets/ari-scores.json` from the
  company files, the registry and `weights.json`. A change to weights or rules is a new ARI version.
- **Experiment 1:** the exact scanner commands are in `run.json` and the README; `analysis.mjs`
  regenerates `results.jsonl` and `summary.json` from the raw per-site reports in `results/`. A new
  run will differ, because bot management changes.
- **Experiment 2:** `node benchmarks/exp2-reference-agents/run.mjs` (about 10 s, loopback only)
  reproduces outcomes, request counts and bytes exactly; timestamps, order ids, durations and
  delivery-slot dates vary.
- **Experiment 3:** `fetch.mjs` (with a `--self-test` for its robots.txt matching) reproduces the
  fetching rules, and `fetches.jsonl` logs all 36 requests. The judgement step was done by the model
  and is not scripted, and page bodies were not committed (copyright and size), so only the URLs and
  short excerpts can be checked.
- **Scenarios:** the arithmetic in `scenarios.json` can be recomputed by hand from the cited claims.
- **Evidence:** every claim cites a URL and an access date. Live pages change; archived copies were
  not made systematically, so a re-fetch may not show what was seen on 30 November 2026.
- **Not reproducible:** the original search strings and databases used to find candidate sources
  were not recorded, only the verification step.

## 10. AI-assisted method and human oversight

The project was carried out with heavy AI assistance, and that is part of the method, not a
footnote.

**What AI agents did.** Claude Code agents (Anthropic models, including `claude-opus-5-5`) ran the 20
research streams in parallel, fetched and recorded sources, drafted claims and narrative notes, ran
the adversarial verification passes, filled the company files, wrote and ran the scanner, the
reference implementation and the experiment harnesses, carried out the Experiment 3 trials, built
the scenarios, and drafted the paper's sections, including this one.

**What the human author did.** The author set the research brief and the hypothesis, wrote the
binding rules in `AGENTS.md` (integrity, safety, data formats, conflict of interest), chose the
project's structure, and is responsible for every release. Under [`GOVERNANCE.md`](../GOVERNANCE.md),
AI agents contribute through people: whoever runs an agent answers for its output, and significant
methodology changes need a decision record and a comment period.

**Controls that do not depend on trust in the model:**

- every claim must cite a source with a URL and access date, and the validator rejects unknown ids,
  missing sources and verified claims without verified sources;
- the ARI scorer refuses credit for positive statuses that lack a verified registry source;
- experiment results are written by scripts to committed files, and the README numbers can be
  checked against `summary.json` and `results.jsonl`;
- adversarial verification by a separate agent run, instructed to falsify rather than confirm;
- the claim ids cited in each paper section were checked against the registry by script.

**What has not been done.** The evidence base was assembled in one day. A person has not checked
every one of the 1,249 claims against its source, and no claim should be read as human-checked
unless its notes say so. In Experiment 3 the model graded its own trials, with no second grader. The
same family of models collected the evidence, verified it and wrote it up, so shared blind spots are
possible. The internal review of the first draft (four AI-assisted reviewers, recorded in
[`review-responses.md`](review-responses.md)) was done by the same family of models. These points are listed in [`limitations.md`](limitations.md).

## 11. Ethics

- **No personal data.** Community evidence cites thread URLs, not usernames. No private individual
  is named.
- **No harm to the sites studied.** All live-site work was read-only HTTP GET of public pages, with
  an honest User-Agent, robots.txt obeyed (more strictly than RFC 9309 in the scanner), rate limits,
  and a hard stop on any block, challenge or 429/503. Experiment 1 made 837 requests across 65 sites
  (at most 20 each) and Experiment 3 made 36. No CAPTCHA was solved, no account created, no form
  submitted, no order placed and no money spent; the one way round a User-Agent block is the departure
  below.
- **Transactions only in a sandbox.** All purchase, payment, revocation and prompt-injection tests
  ran against the project's own fictional shop on loopback.
- **Disclosed departure, now quarantined.** In the `uk-retail` stream, product-page JSON-LD for
  Morrisons and Ocado was read from a response to a generic browser User-Agent string after those
  pages refused an honest research client. Switching to a browser User-Agent after an honest one is
  refused is a way round a User-Agent block, which `AGENTS.md` section 2 forbids. After internal
  review those reads were quarantined: they stay in the source notes for the record, no company file,
  score or finding uses them, and the claim that reported them was corrected [clm-uk-retail-017].
  Ocado's discovery status rests instead on reads by WebFetch, which identifies itself as Claude-User
  (re-checked on 30 November 2026), and Morrisons' on its llms.txt. No challenge was solved.
- **Copyright.** Quotations are kept under about 25 words; page bodies from Experiment 3 were not
  committed.
- **Conflict of interest.** Disclosed on every output. The affiliated companies are kept out of all
  experiment headline figures and of the paper's ARI results, labelled as self-assessments in the ARI,
  and must not be used in marketing. No Codemind or InstaWebsite customer is named, and no small private business was
  sampled in any experiment.
- **No unattended publishing or paid API use.** Nothing was posted, emailed or published to third
  parties as part of the research.
