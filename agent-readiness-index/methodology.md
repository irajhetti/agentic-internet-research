# ARI methodology (v0.1)

*Status: draft, 30 November 2026. Author: Iraj Hettiarachchige (Codemind Ltd, UK). Machine-readable
weights: [`weights.json`](weights.json). Point rules: [`scoring-rules.md`](scoring-rules.md).*

## Purpose

The Agent Readiness Index (ARI) records, for one business at one date, how much **public evidence**
there is that AI agents acting for a customer can find it, read accurate information about it, reach it
with permission, transact with it, and get help after a purchase. It exists to test the project's
hypothesis, "Open Your Business to AI Agents or Risk Becoming Invisible", not to promote it.

The ARI measures **readiness**, not **visibility** and not **commercial outcome**. Whether a ready
business is actually chosen by agents, or an unready one actually loses demand, is a separate empirical
question. The evidence so far suggests that much of what decides agent visibility is outside the
business's control: which pages an AI engine's own search retrieves and which brands the model already
knows explain far more than page properties [clm-academic-040] [clm-academic-041]. A high ARI score is
therefore not a prediction of more sales, and a low one is not proof of invisibility.

The ARI is separate from the passive scanner (see [decision 0004](../decisions/0004-passive-scanner-not-a-score.md)).
The scanner reports observations; ARI scores are produced from human-reviewed capability files in
`datasets/companies/`, every point traceable to a source in the evidence registry.

## What is scored

Each company file records 13 capabilities (see `AGENTS.md` section 3.2), each with one of eight
statuses. The ARI groups the 13 capabilities into eight categories. Each capability is counted in
exactly one category, so nothing is double counted.

| Category | Capabilities (criterion id) | What it asks |
|---|---|---|
| Discoverability | `agent_product_discovery` (d1) | Can an agent or AI assistant find the products or services? |
| Machine-readable information | `public_api` (m1), `listing_management` (m2, not for retailers) | Is there a documented interface, feed or managed listing data an agent can read? |
| Authorised agent access | `authorised_browser_automation` (a1, 2 points), `partner_api` (a2), `published_agent_policy` (a3) | Are agents permitted, by programme, integration or published policy? |
| Accurate pricing and availability | `realtime_price_stock` (p1) | Can an agent read current price and stock or slots? |
| Transaction capabilities | `automated_checkout` (t1) | Can an agent complete a purchase or booking through a supported channel? |
| Identity and delegated permissions | `agent_identity_verification` (i1), `delegated_authentication` (i2) | Can an agent prove what it is and act with scoped, revocable permission? |
| Secure payment capabilities | `agent_payments` (y1) | Can an agent pay with the customer's authorisation? |
| Post-purchase support | `order_tracking` (s1), `returns_refunds_support` (s2) | Can an agent track an order and start a return, refund or cancellation? |

## Weights

### Provisional set (v0.0, kept for comparison)

Set before the evidence review, the same for every profile: Discoverability 15, Machine-readable
information 15, Authorised agent access 15, Accurate pricing and availability 10, Transaction
capabilities 15, Identity and delegated permissions 10, Secure payment capabilities 10, Post-purchase
support 10. It is kept in `weights.json` (`provisional_v0_0`) and in [`version-history.md`](version-history.md).

### v0.1 default (retailer and marketplace)

| Category | v0.0 | v0.1 | Change |
|---|---:|---:|---|
| Discoverability | 15 | **20** | +5 |
| Machine-readable information | 15 | 15 | 0 |
| Authorised agent access | 15 | 15 | 0 |
| Accurate pricing and availability | 10 | **15** | +5 |
| Transaction capabilities | 15 | **10** | −5 |
| Identity and delegated permissions | 10 | 10 | 0 |
| Secure payment capabilities | 10 | **5** | −5 |
| Post-purchase support | 10 | 10 | 0 |

The overall direction is to move ten points from *executing* a purchase to *being found and described
accurately*. The registry consistently finds that discovery is moving to AI now while buying through
agents is not (see `evidence/industry/economics.md`). Other profiles are in [`profiles.md`](profiles.md).

### Justification by category, with evidence for and against

**Discoverability, 15 → 20.** *For:* AI summaries already cut click-through to websites in measured
panel data [clm-economics-034]; OpenAI moved ChatGPT shopping towards product discovery, with purchases
completed on merchants' own sites [clm-ai-platforms-005]; most measured agent activity is on product and
search pages, not checkout (77% against 2.3%, a vendor figure) [clm-bot-access-007]; seller-side
presentation changes measurably shift agents' choices [clm-academic-027] [clm-academic-030]. *Against:*
retrieval and brand familiarity explain far more of AI citation than page properties
[clm-academic-040] [clm-academic-041], so a business's own discovery work may count for less than the
weight implies. That is why the weight was raised by five and not more.

**Machine-readable information, 15 (unchanged).** *For:* Google recommends keeping Merchant Center and
Business Profile data current for its AI features [clm-uk-smb-018]; the EU Digital Fairness Act proposal
would allow machine-readable pre-contract information for agent-to-agent contracts, a proposal only
[clm-regulation-050]. *Against:* Google says no special schema or AI text files are needed to appear in
its AI features [clm-uk-smb-017]; 97% of published llms.txt files received no requests in Ahrefs' May
2026 data [clm-protocols-065]. The evidence cuts both ways, so the weight stays. The criteria reward a
documented interface and maintained listing data, not any particular file format.

**Authorised agent access, 15 (unchanged).** *For:* in 54 coded hands-on tests (anecdotal), 14
involved a bot block or CAPTCHA [clm-gap-shopping-experiences-077]; bot management, not robots.txt, was
the operative restriction on large UK sites [clm-gap-blocking-census-011] [clm-gap-blocking-census-012].
*Against:* 38 of 45 large UK sites name no AI agent in robots.txt [clm-gap-blocking-census-002];
Cloudflare's default for new domains is to allow agents [clm-gap-blocking-census-037]; robots.txt is not
access control [clm-bot-access-046], and user-initiated fetchers may ignore it [clm-bot-access-040].
Restriction also has documented, legitimate reasons, such as AI bot traffic to login pages
[clm-bot-access-015]. Raising this weight was considered and rejected: the evidence that blocking costs
a business demand is anecdotal. Inside the category, an authorised browser-agent programme counts
double, because a published policy alone is a weak signal.

**Accurate pricing and availability, 10 → 15.** *For:* in one BCC/VistaPrint survey, 47% of the 35%
of UK firms that had checked (about 16% of all firms) reported problems in AI search, a category that
mixes wrong or missing information with competitors being recommended; VistaPrint sells small-business
marketing [clm-gap-uk-demand-economics-038]; Google recommends
current feed data [clm-uk-smb-018]; agents spend most of their activity on product pages
[clm-bot-access-007]. *Against:* real-time price and stock feeds are rarely public (most assessed
retailers are `not-found`), so the raised weight mainly lowers scores. This is a judgement that
accuracy matters more than transaction plumbing, not a measured effect.

**Transaction capabilities, 15 → 10.** *Against a higher weight:* OpenAI ended its first Instant
Checkout and moved purchases to retailers' own sites [clm-protocols-021], after Walmart reportedly saw
conversion three times lower inside ChatGPT [clm-protocols-022]; no native in-assistant checkout was
available to UK consumers on 30 November 2026 [clm-ai-platforms-065]; ChatGPT agentic checkout through
Shopify needs a store that sells to US customers [clm-gap-uk-smb-channels-001]; few consumers let agents
complete purchases [clm-economics-020] [clm-economics-025]. *For keeping it at 10:* checkout inside
ChatGPT returned on 23 November 2026 through Shopify defaults (company claim) [clm-protocols-026], and
UK bookings through platforms are live [clm-uk-smb-030].

**Identity and delegated permissions, 10 (unchanged).** *For:* the FCA tells regulated firms to plan
how they will establish they are dealing with an agent and what it may do [clm-regulation-024]; signed
agent requests are converging on Web Bot Auth [clm-protocols-049] [clm-protocols-040]. *Against:* the
standards are unfinished, and MCP authorisation still rests on Internet-Drafts [clm-protocols-006]; most
of this is run by networks, CDNs and platforms rather than by the business.

**Secure payment capabilities, 10 → 5.** *Against a higher weight:* merchants can accept agent card
payments through existing acceptance once an agent is onboarded to the network [clm-payments-051]
[clm-payments-023], so payment readiness sits mostly with processors; no European agent-payment volumes
were disclosed [clm-payments-011]; 73% of surveyed shoppers would not give an agent payment details
(company survey) [clm-economics-023]. *For keeping some weight:* the FCA asks firms to decide whether to
accept agent-instructed payments [clm-regulation-025], and liability is unresolved [clm-payments-049].

**Post-purchase support, 10 (unchanged).** *For:* testers recorded agent errors that needed
correcting, such as a booking on the wrong day and an order cancelled against instructions
[clm-gap-shopping-experiences-027] [clm-gap-shopping-experiences-053]; agent-error purchase protection
is US-only [clm-gap-uk-agent-payments-law-034]. *Against:* there is little evidence that agents
currently carry out post-purchase tasks at all, so the weight was not raised.

### Sensitivity

Scores under alternative coding rules and weight sets (same evidence; coverage threshold 50%). Columns:
**first published** is the draft of 30 November 2026 before internal review; **revised** is the current
v0.1 (refused fetches coded `unknown`, first-party assistants uncredited, two browser user-agent reads
quarantined, one self-assessment corrected); the other columns change one thing at a time from the
revised data.

| Company | First published | Revised v0.1 | Refused fetches as not found | First-party assistants credited | No file-presence credit | v0.0 weights | Equal weights (12.5) |
|---|---:|---:|---:|---:|---:|---:|---:|
| aldi-uk | 23.8 | 23.8 | 23.8 | 23.8 | 0 | 18.8 | 15.6 |
| alibaba | 60.6 | 23.1 | 23.1 | 60.6 | 23.1 | 23.1 | 23.4 |
| aliexpress | 31.6 | 31.6 | 31.6 | 31.6 | 31.6 | 33.6 | 35.4 |
| amazon | 36.3 | 36.3 | 36.3 | 66.3 | 36.3 | 33.8 | 34.4 |
| argos | 1.9 | insufficient (38%) | 1.9 | insufficient (38%) | insufficient (38%) | insufficient (38%) | insufficient (31%) |
| asda | 0 | insufficient (8%) | 0 | insufficient (8%) | insufficient (8%) | insufficient (8%) | insufficient (6%) |
| carrefour | 0 | 0 | 0 | 22.2 | 0 | 0 | 0 |
| codemind (self-assessed) | 45.2 | 45.2 | 45.2 | 45.2 | 0 | 39.5 | 35.7 |
| costco | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ebay | 66.9 | 66.9 | 66.9 | 66.9 | 66.9 | 56.9 | 57.8 |
| etsy | 51.9 | 51.9 | 51.9 | 51.9 | 51.9 | 44.4 | 45.3 |
| flipkart | 62.5 | 62.5 | 62.5 | 62.5 | 62.5 | 60.4 | 61.1 |
| instawebsite (self-assessed) | 43.1 | 32.8 | 32.8 | 32.8 | 0 | 25.9 | 22.7 |
| jd-com | 58.5 | 0 | 0 | 58.5 | 0 | 0 | insufficient (47%) |
| lidl-gb | 20 | 20 | 20 | 20 | 0 | 15 | 12.5 |
| morrisons | 21.9 | 21.9 | 21.9 | 21.9 | 1.9 | 16.9 | 14.1 |
| ocado | 36.8 | 36.8 | 36.8 | 36.8 | 36.8 | 33.1 | 26.8 |
| rakuten | 77.3 | 42.5 | 39.8 | 82.5 | 42.5 | 38.4 | 42.5 |
| sainsburys | 28.8 | 33.8 | 28.8 | 45.6 | 33.8 | 30.9 | 28.6 |
| taobao | 60.3 | 9.5 | 9.5 | 60.3 | 9.5 | 9.5 | 8 |
| target | 37.5 | 37.5 | 37.5 | 47.5 | 37.5 | 37.5 | 37.5 |
| temu | insufficient (45%) | insufficient (45%) | insufficient (45%) | insufficient (45%) | insufficient (45%) | 10.2 | 9.4 |
| tesco | 11.9 | 3.3 | 1.9 | 20.7 | 3.3 | 3 | 2.8 |
| walmart | 42.5 | 42.5 | 42.5 | 60 | 42.5 | 42.5 | 43.8 |

How each variant is built:

- **Refused fetches as not found** puts back `not-found` for the 26 statuses recoded `unknown` because
  the site refused our requests ([`scoring-rules.md`](scoring-rules.md), section 1a).
- **First-party assistants credited** gives each company's own assistant the status it would earn if
  outside agents could use it: Tesco discovery pilot-beta; Rakuten discovery and checkout, Taobao and
  Alibaba discovery, checkout, payments and order tracking, Amazon discovery and checkout (Alexa for
  Shopping, Buy for Me), Carrefour discovery (Hopla), Walmart discovery and price and stock (Sparky),
  Sainsbury's discovery (SmartLists) and Target discovery (its AI Shopping Assistant, named in its terms)
  public production; JD.com discovery and returns public production and checkout pilot-beta.
- **No file-presence credit** sets to `not-found` every discovery or published-policy status that rests
  only on llms.txt, a sitemap, JSON-LD on the business's own pages, robots.txt or a content signal: Aldi
  UK and Codemind (discovery and policy), InstaWebsite (discovery and policy), Lidl GB and Morrisons
  (discovery).

What the table shows:

- **The first-party rule matters more than any weight choice.** It moves Rakuten by 35 to 40 points,
  Alibaba, Taobao and JD.com by about 38 to 59, and Amazon by 30; no weight set moves any scored
  company by more than about 10. The revised v0.1 follows the ARI's purpose (readiness for agents acting for a customer,
  not a business's own assistant); readers who prefer the other reading should use the
  "first-party assistants credited" column, which is applied to every company.
- **Coding refused fetches as unknown** removes the false certainty of 100% coverage at Argos, Asda and
  Tesco; the scores barely move, but two of the three no longer get a score.
- **File-presence signals carry the affiliated companies.** Without credit for llms.txt, sitemaps,
  JSON-LD, robots.txt or content signals, both self-assessed companies fall to 0, as do Aldi UK and Lidl
  GB, and Morrisons falls to 1.9. This sits uneasily with the registry's evidence that page properties
  explain 2.8% of AI citation against 32% for retrieval [clm-academic-040], that 97% of llms.txt files
  received no requests [clm-protocols-065] and that Google needs no special files or markup
  [clm-uk-smb-017], and with the working paper's advice not to pay for llms.txt. The index rewards these
  signals because they are what a business can publish itself; it does not show that they bring agents.
- **Conflict of interest:** the v0.1 weights raise both self-assessed, affiliated companies over the
  provisional weights (InstaWebsite 25.9 → 32.8, Codemind 39.5 → 45.2). The weights were **not** fixed
  before the affiliated scores were seen: scores under candidate weight sets, including the withdrawn
  service-provider set, were computed and compared during drafting ([`version-history.md`](version-history.md)).
  The change applies to every profile in the same direction, but it favours the author's employer, and
  independent review of the weights is an open task.
- Coverage near 50% makes a score unstable: Flipkart sits at 50%, JD.com at 51% and Tesco at 57%, and
  Temu and JD.com cross the threshold depending only on the weights.
- Differences of a few points between companies are within the effect of reasonable weight choices and
  should not be read as meaningful.

## Procedure

1. A researcher fills or updates a company file from fetched sources (see
   [`evidence-requirements.md`](evidence-requirements.md)); every source goes into the registry first.
2. `node tests/validate-datasets.mjs` checks the file against the schema and the registry.
3. `node agent-readiness-index/score.mjs` applies [`scoring-rules.md`](scoring-rules.md) and writes
   `datasets/ari-scores.json`.
4. [`assessments.md`](assessments.md) is updated by hand from that output, with a one-line
   justification per company.

The website calculator uses the same category weights but treats unknowns differently (it shows the
"unknown counts as absent" figure first, with a range); see [`limitations.md`](limitations.md).
