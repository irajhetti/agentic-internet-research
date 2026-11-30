# The Agentic Internet: Open Your Business to AI Agents or Risk Becoming Invisible

**A test of the hypothesis in the title, on evidence collected on 30 November 2026. As worded, the evidence does not support it (section 13.4).**

**Status:** Working paper v0.1, 30 November 2026, revised the same day after internal AI-assisted review ([responses](review-responses.md)); not peer-reviewed.
**Author:** Iraj Hettiarachchige, Codemind Ltd, United Kingdom.
**Licence:** CC BY 4.0 (text and data); code Apache-2.0.

> **The title is a hypothesis, not a finding.** Section 13 states plainly what the evidence supports.
> The author's company sells websites to UK small businesses, so a finding that every business must
> become "agent-ready" would suit it. Read the conflict-of-interest disclosure before relying on any
> recommendation.

## Abstract

Personal AI agents that search, compare and buy for people are moving from demonstrations into
products. This working paper tests the hypothesis in its title: that businesses which do not open
themselves to such agents risk becoming invisible. It draws on an evidence registry of 1,317 unique
sources and 1,485 classified claims collected on 30 November 2026, including a companion study of
agent trust, capability files for 37 companies
scored with a draft Agent Readiness Index, three experiments and adoption scenarios. The descriptive
half of the hypothesis is supported: assistants are changing where people look, AI summaries cut
clicks to websites, platforms connect businesses to agents by default, and large retailers treat agent
access as worth controlling, admitting approved agents while refusing unidentified automated clients.
The causal half is untested: no outcome data link agent capabilities to sales or show that businesses
which refuse agents lose demand. Direct UK evidence of harm is thin: in one survey run with a
marketing vendor, about 16% of all firms (47% of the 35% that had checked) reported problems in AI
search, including competitors being recommended ahead of them. An honestly identified plain-HTTP
scanner was turned away at robots.txt by 14 of 50 well-known business sites and was refused,
challenged or timed out at 10 of the 36 homepages it requested; a language-model agent completed 9 of
50 basic shopping tasks on ten large UK retailers' sites, failing mostly at blocks. In-assistant
checkout was scaled back once and is largely closed to UK-only sellers. In a sandbox built to
demonstrate an agent API, scripted agents read products and prices equally well through HTML and the
API; delegated OAuth with server-side checks enforced limits and revocation, which a shared-session
agent did not. Of 75 agent-trust projects and standards reviewed in the companion study, none answers
whether an unknown agent has been security-assessed, and every live verifier of agent identity it
found relies on one operator's list or review. Our scenarios, which rest on judgement-based baselines and unsourced growth rates, put
agent-placed orders at 0-8% of UK online retail value in 2030 in the conservative and moderate cases,
against 9-35% for AI-influenced purchases (5-35% with a lower 2026 baseline); today about 0.3-1.7% of
orders arrive by a click from an AI assistant. For UK small businesses the practical risk is wrong or
missing information in listings and platforms, not missing agent checkout. The author's company sells
websites to such businesses; this conflict is disclosed throughout.

## 1. Introduction

Personal AI agents are software that acts for a person: it searches, compares, fills in forms and, in
some products, pays. By late 2026 several were on general release. OpenAI launched ChatGPT agent in
July 2025 [clm-ai-platforms-001]; Perplexity's Comet browser became a free download in October 2025
[clm-ai-platforms-052]; Claude in Chrome reached every paid Claude plan in August 2026
[clm-ai-platforms-023]; Amazon launched Alexa for Shopping in the UK on 11 November 2026
[clm-ai-platforms-060]; and Meta's Muse agent reached UK adults on 23-24 November 2026
[clm-gap-meta-apple-muse-015].

A common message accompanies these launches: businesses that agents cannot read, reach or buy from
will lose customers to those they can. A bot-management vendor says businesses accessible to agents
capture demand that others miss [clm-bot-access-012]; another urges "agentic readiness"
[clm-bot-access-065]. Banks and consultancies forecast that agents could account for 10-20% of US
e-commerce by 2030 [clm-economics-003] or "orchestrate" up to US$1 trillion of US retail revenue
[clm-economics-001]. These forecasters have commercial interests in AI adoption, and their
definitions differ [clm-economics-055].

This paper treats the title, "Open Your Business to AI Agents or Risk Becoming Invisible", as a
hypothesis. It has a descriptive half (agents are becoming a channel through which customers find and
buy) and a causal half (businesses that agents cannot use lose visibility). We test three readings,
defined in section 3: a **narrow** reading about missing or wrong information in the sources AI
assistants use; a **broad** reading about agent-specific interfaces such as agent checkout; and a
**null** reading in which AI platforms and brand familiarity decide visibility and businesses can
refuse agents without measurable loss.

The contributions are: a public evidence registry in which every claim is classified and graded by
strength; capability files for 37 companies and a draft, evidence-gated Agent Readiness Index (ARI);
three experiments; and adoption scenarios for 2027, 2030 and 2035 with the arithmetic shown. The focus
is the UK, and UK small businesses in particular. Everything was collected or run on 30 November 2026,
so the study is a cross-section at one date. Evidence against the hypothesis gets the same space as
evidence for it. Money is given in GBP where sources report it; other currencies are left unconverted.

## 2. Historical context

The hypothesis echoes earlier warnings: go online, go mobile, or disappear. Registry data on those
shifts help calibrate the pace and the mechanism of change.

**Ecommerce.** The internet share of Great Britain retail sales rose from 3.4% in 2007 to 19.2% in
2019, about 1.3 percentage points a year, then jumped to 28.1% in 2020 [clm-economics-046]. It peaked
at 37.8% in January 2021 and was 27.5% in 2025 [clm-economics-045]; since 2022 it has risen by about
0.3 points a year, with monthly values in 2026 between 27.5% and 29.3%
[clm-gap-uk-demand-economics-025] [clm-gap-uk-demand-economics-026]. A channel can be universally
available and still move spending slowly.

**Websites.** In DSIT's survey for 2025 to 2026 (fieldwork October 2025 to January 2026), 78% of UK
businesses said they had a website, against 68% in the survey for 2023 to 2024 [clm-uk-smb-007]
[clm-uk-smb-008] [clm-paper-additions-009]. The two surveys sampled different businesses, and DSIT
links the rise to micro businesses and sole traders being more likely to report having a website, so
part of the ten points may be sampling error. About one in four sole traders still had none
[clm-uk-smb-009]. New channels reach the smallest firms slowly and unevenly.

**Smartphones.** The share of UK adults using a smartphone rose from 27% in 2011 to 78% in 2018
[clm-economics-048], about seven points a year. By 2025 smartphones accounted for 56.4% of US online
holiday transactions, according to Adobe [clm-economics-051].

**Mobile-friendly sites.** This is the closest precedent for "adapt or become invisible". In February
2015 Google announced that from 21 April mobile-friendliness would be a ranking signal in mobile
search with a "significant impact" [clm-economics-049], and in May it said mobile searches had
overtaken desktop in ten countries [clm-economics-050]. The signal was page-level, applied only to
mobile searches and was reassessed at every crawl [clm-gap-uk-demand-economics-040], and Google said
pages with high-quality content could still rank without it [clm-gap-uk-demand-economics-041]. By
August 2016, 85% of pages in mobile results met the criteria, by Google's account
[clm-gap-uk-demand-economics-043]. A
real penalty, set by one dominant intermediary after usage had shifted, was met by fast adaptation,
and the penalty was reversible.

**Voice commerce and Duplex.** In 2018 a consultancy forecast US voice shopping of about US$40
billion, and UK voice shopping of US$5 billion, by 2022 [clm-paper-additions-006]. A report that year
said about 2% of Alexa device owners had bought by voice, which Amazon disputed
[clm-paper-additions-007], and by 2020 the Alexa team had reportedly stopped setting voice-shopping
targets [clm-paper-additions-008]. By Google's account, Duplex completed about a million bookings in
roughly two years but made over 3 million updates to business listings, seen over 20 billion times
[clm-gap-uk-demand-economics-045]: its reach came through listings.

**What transfers, and what does not.** Three lessons transfer: use of a new tool moves much faster
than the share of spending through it; rules set by dominant intermediaries mattered more than
individual businesses' choices; and once a clear rule existed, adaptation was quick. Three things do
not. There is no single rule for agents: overlapping checkout protocols have different stewards
[clm-protocols-034], and Google says no special files or markup are needed for its AI features
[clm-uk-smb-017]. Agents act as well as display, raising payment, liability and security questions
that a phone screen did not. And businesses can refuse agents, sometimes because the agent belongs to
a competitor: Amazon blocks third-party agents while running its own buying agent on other merchants'
websites [clm-global-west-007]. Voice commerce shows that a new interface can stall.

## 3. Research questions

| RQ | Question | Sections |
|---|---|---|
| RQ1 | Which agent channels, protocols and payment schemes exist, and which are in public production rather than partnership, pilot or announcement? | 6 |
| RQ2 | How ready, on public evidence, are large retailers and marketplaces for customer-authorised agents, and what of small businesses? | 7.1, 8, 12 |
| RQ3 | How do businesses grant or refuse agent access, and what does an honest automated client experience? | 6.6-6.8, 7.1, 7.3 |
| RQ4 | How do browser-style and structured-API agents compare on completion, cost and safety controls? | 7.2, 10 |
| RQ5 | Does not being usable by agents reduce visibility or demand, and what points the other way? | 4, 9, 13 |
| RQ6 | How might agent-influenced and agent-executed commerce develop in the UK and globally to 2035? | 9 |

The three readings of the hypothesis:

| Reading | Statement | What would test it |
|---|---|---|
| **Narrow** | Businesses whose information is missing, wrong or unreadable in the sources AI assistants use are less likely to be found or chosen through those assistants. | Measures of AI-answer accuracy and of how presentation changes agent choices. |
| **Broad** | Businesses that do not provide agent-specific interfaces (agent checkout, protocols, APIs) will lose demand to those that do. | Outcome data linking agent capabilities to orders or traffic. None exists in the registry. |
| **Null** | Visibility in AI answers is decided mainly by AI platforms and brand familiarity, and businesses can refuse agents without measurable loss. | The same outcome data, plus evidence on retrieval, brand effects and blocking. |

## 4. Literature review

This section condenses the project's [literature review](literature-review.md), which covers 54
academic sources (52 of them arXiv records) and related official and regulatory material.

**Agents are improving, unevenly.** Early benchmarks found large gaps between agents and people:
WebArena's best GPT-4 agent completed 14.41% of tasks against 78.24% for humans [clm-academic-005].
Re-checking a popular live-site benchmark in 2025, researchers found 47% of its tasks invalid or out
of date [clm-academic-003], and under human evaluation the best agents succeeded on 61.3% and 56.3% of
300 live tasks while most others managed about 30% [clm-academic-004]. By late 2026 the top published
scores on that benchmark were 89.4-97%, all self-reported by developers using differing judges
[clm-academic-010]. Structured interfaces do not remove the problem: function-calling agents given
APIs and written policies succeeded on under half of tau-bench's tasks and were inconsistent
[clm-academic-012], and shopping benchmarks put leading agents below 50-65% on budget, voucher and
cheapest-product tasks [clm-academic-014] [clm-academic-015].

**Agents choose differently from people, and their choices can be moved.** In a simulated market,
every model tested showed a strong first-proposal bias, giving speed a 10-30x advantage over quality
[clm-academic-022]. Shopping agents concentrate demand on a few products, model updates reshuffle
market shares [clm-academic-025], and position biases vary across providers and versions
[clm-academic-026]. Agents penalised "sponsored" tags, rewarded platform endorsements, and a seller
agent that made simple changes to descriptions gained significant share [clm-academic-027]. Price cues
rarely misled agents when information was free, but when it was costly to obtain and goals were vague,
agents skipped important attributes [clm-academic-029].

**What decides visibility in AI answers.** An observational study of 468,037 citations found that
which pages ChatGPT's own search retrieved explained 32% of the variation in citation,
against 2.8% for page properties [clm-academic-040]; brand names alone reordered rankings of products
with identical facts [clm-academic-041]. Brands were mentioned in 2.8-3.8% of runs when neither they
nor their domain appeared in retrieval, against 49.0-58.4% when their own domain was cited
[clm-academic-042]. Content changes can raise visibility in controlled settings [clm-academic-037],
and in one experiment JSON-LD alone gave modest gains [clm-academic-045]. The closest academic
analogue to our index, a 555-site pilot, found 18.9% of merchant home pages unreadable to declared
automated clients, and three of four large merchants refusing declared agents at offer pages
[clm-academic-038] [clm-academic-039].

**Markets, identity and security.** Theory leaves the welfare effect of agents open
[clm-academic-068] and frames a tension between agentic walled gardens and an open web of agents
[clm-academic-069]. One model puts the revenue cost to a seller of ignoring AI shortlists at
2.52-11.37% in the configurations tested [clm-academic-032]; it is a model, not a measurement.
Proposals for agent identity and delegation extend OAuth and OpenID Connect or use verifiable
credentials [clm-academic-062] [clm-academic-066]; none measures deployment. Prompt injection
(instructions hidden in content an agent reads) is unsolved: a GPT-4 agent was vulnerable 24% of the
time in one benchmark [clm-academic-053], and vendors report lower rates with mitigations but say no
browser agent is immune [clm-academic-060] [clm-academic-061].

**Consent and blocking.** Studies of robots.txt concern training crawlers: about a quarter of the top
1,000 sites restrict AI crawlers against a tenth of the top million [clm-academic-049], and compliance
falls as directives tighten [clm-academic-051]. None measures blocking of user-triggered agents.

**Small businesses.** The registry holds no academic study of small businesses and agents. Related
work finds cloud software associated with faster growth in smaller French firms, but only where they
already had ICT capabilities [clm-paper-additions-001] [clm-paper-additions-002], and a gap in AI use
between Italian SMEs and large firms [clm-paper-additions-003].

**Reading.** The literature supports a narrow claim: how a business presents itself to an agent
affects whether it is chosen. It does not show that businesses which do not open up become invisible,
and its strongest observational work points to search retrieval, brand familiarity and platforms as
the main gatekeepers. Most of it is preprints, much comes from vendors, and almost none observes real
purchases.

## 5. Methodology

The study is a mixed-methods cross-section with four components built on one evidence base. The full
method is in [methodology.md](methodology.md) and its weaknesses are in [limitations.md](limitations.md).

**Evidence registry.** Twenty research streams (protocols, AI platforms, payments, UK retail, global
companies, bot access, community experience, economics, regulation, UK small businesses, academic work
and eight "gap" streams commissioned to fill holes) each produced a registry file and a narrative
note; a 21st file holds evidence added while writing this paper. These 21 files hold 1,202 source
records, pointing to 1,045 distinct URLs, and 1,249 claims; the figures in this paragraph are for
them. The six files of the companion agent-trust study (section 10.1) bring the merged registry to
1,317 unique sources by URL and 1,485 claims. Each claim is one checkable sentence with a
classification (fact 714, company claim 277, reported claim 116, anecdote 80, opinion 36, hypothesis
13, prediction 13) and a status (verified by two or more independent sources 106, by one source 751,
company claim only 257, anecdotal 85, unverified 41, disputed 8, contradicted 1). The rules in
[AGENTS.md](../AGENTS.md) require fetching before citing, primary sources first, keeping company claims
apart from facts, recording contradicting evidence, and honestly identified fetching that never
bypasses bot protection. 1,159 source records are verified; 43 are not, typically because the primary
page refused the fetch. An adversarial pass, in which a separate agent run tried to falsify claims
against their sources, is documented for seven streams but not for the eight gap streams. A validator
checks schemas, ids and source sufficiency.

**Company capability files.** 37 companies (13 retailers, 9 marketplaces, the 2 affiliated service
providers and 13 enablers) each have 13 agent capabilities classified, with sources, as public
production, restricted partnership, pilot or beta, announced, not found, blocked, not applicable or
unknown. Of the 481 statuses, 79 are public production, 73 restricted partnership, 27 pilot or beta,
14 announced, 149 not found, 28 blocked, 34 not applicable and 77 unknown. "Not found" is not "does
not exist"; a capability that could not be examined because the site refused our requests is
"unknown", not "not found"; and a refusal of our own request is not "blocked", which requires a
published restriction. A business's own assistant is recorded but earns no credit in the index
(section 8).

**Ethics.** All live-site work was read-only HTTP GET with an honest User-Agent, robots.txt obeyed,
rate limits and a hard stop on any block or challenge; every transaction ran in the project's own
sandbox. One departure is disclosed: in the UK retail stream, product-page structured data for two
retailers (Morrisons and Ocado) was read with a generic browser User-Agent after an honest client was
refused. That is a way round a User-Agent block, which the project's rules forbid, so those reads are
quarantined: they stay in the registry notes for the record, and no result relies on them. In the
index, Ocado's discovery status rests instead on reads by WebFetch, an AI fetch tool that identifies
itself as Claude-User, and Morrisons' on its published llms.txt [clm-uk-retail-017].

**Internal review.** Four internal AI-assisted reviewers (citations and facts, methodology and
statistics, security, and bias) reviewed the first draft. They are not peer reviewers. Every finding,
and what was done about it, is in [review-responses.md](review-responses.md).

**Reproducibility.** `npm test` runs the component tests and dataset validation, and each experiment
has a reproduction script. The search strings used to find sources were not recorded.

## 6. Current industry landscape

### 6.1 What is live, and for whom

Status follows the registry: public production (anyone eligible can use it), restricted partnership
(approved partners only), pilot or beta, and announced.

| Channel | Status on 30 November 2026 | UK position | Claims |
|---|---|---|---|
| General browser agents (ChatGPT agent, Perplexity Comet, Claude in Chrome) | Public production | ChatGPT agent reported available to UK subscribers; Chrome's own agent is US-only | [clm-ai-platforms-001] [clm-ai-platforms-052] [clm-ai-platforms-023] [clm-community-058] [clm-ai-platforms-037] |
| Checkout in ChatGPT | Instant Checkout launched September 2025, wound down from March 2026; agentic checkout switched on by Shopify for eligible stores on 23 November 2026 (company claim) | Store must sell to US customers | [clm-ai-platforms-003] [clm-protocols-021] [clm-protocols-026] [clm-gap-uk-smb-channels-001] |
| Checkout in Google AI Mode and Gemini (UCP) | Restricted partnership: waitlist, approved merchants or named partners | US, Canada and Australia | [clm-protocols-031] [clm-ai-platforms-036] |
| Microsoft Copilot Checkout (reported) | Announced January 2026 with PayPal, Shopify and Stripe; Shopify merchants enrolled automatically after an opt-out window (one secondary report; Microsoft's page not read) | US | [clm-ai-platforms-048] |
| Meta Muse | Public production; reviewed connectors or Muse's own cloud browser | Live since 23-24 November 2026 | [clm-gap-meta-apple-muse-015] [clm-gap-meta-apple-muse-025] |
| Amazon Alexa for Shopping | Public production, on Amazon's own store | Live since 11 November 2026 | [clm-ai-platforms-060] |
| Apple Siri AI with app actions | User beta; third-party custom actions in developer preview | UK not excluded | [clm-gap-meta-apple-muse-038] [clm-gap-meta-apple-muse-044] [clm-gap-meta-apple-muse-041] |
| Bookings through platforms (Google AI Mode partners, OpenTable, Fresha, Checkatrade) | Public production (company claims) | UK | [clm-uk-smb-024] [clm-uk-smb-027] [clm-uk-smb-030] [clm-uk-smb-032] |
| Card-network agent payments (Visa, Mastercard) | Restricted partnership; controlled live transactions in Europe (company claims) | UK issuers in Visa's pilot; no UK-headquartered bank in Mastercard's list | [clm-protocols-042] [clm-protocols-045] [clm-gap-uk-agent-payments-law-025] [clm-payments-016] |

The pattern is consistent. Discovery and general browser agents are in production; in-assistant
checkout is partner-gated, US-centred and has been rolled back once. No native in-assistant checkout
from OpenAI, Google, Microsoft or Perplexity was found to be available to UK consumers on 30 November
2026. That is an absence finding, and Shopify's ChatGPT checkout of 23 November states no regional
scope, which could change it [clm-ai-platforms-065].

### 6.2 Protocols and platforms

Agent protocols sit at different layers ([protocols/README.md](../protocols/README.md)). The Model
Context Protocol (MCP) and Agent2Agent (A2A), which connect agents to tools and to each other, have
stable releases under Linux Foundation governance [clm-protocols-001] [clm-protocols-014]
[clm-protocols-010]. For checkout, two vendor-led protocols overlap, ACP (OpenAI and Stripe) and UCP
(Google and partners), with no neutral standards body [clm-protocols-034]. Agent identity is
converging on HTTP message signatures, but the IETF Web Bot Auth draft is at revision -01
[clm-protocols-049], and OAuth 2.1, on which MCP authorisation rests, is still a draft
[clm-protocols-006]. llms.txt is an informal proposal, not a standard [clm-protocols-064].

![Figure 1: seven layers between an AI agent and a business (access preferences, discovery and content, identity, delegated authorisation, tools and agent exchange, checkout, payment), with examples, their status in November 2026 and the platforms that gate checkout and payment](../diagrams/agent-business-layers.svg)

*Figure 1. The layers an agent journey crosses, with examples and their status on 30 November 2026,
drawn from the [protocols comparison](../protocols/README.md). A journey breaks at any missing layer.*

A published protocol did not by itself produce working checkout. CNBC reported that OpenAI began
winding down Instant Checkout in March 2026 in favour of apps that send buyers to retailers' own
sites, and that Walmart found conversion three times lower inside ChatGPT [clm-protocols-021]
[clm-protocols-022]. Checkout in ChatGPT returned because Shopify switched it on for eligible stores
[clm-protocols-026], not because merchants adopted a protocol. The gate is usually the platform:
Google's checkout uses a waitlist [clm-protocols-031], Shopify must permit third-party checkout
[clm-protocols-032] and Visa requires approval and registration [clm-protocols-042]. Meta's Muse
shows the two routes an agent can take: a reviewed connector using OAuth or API keys, or its own cloud
browser using the customer's stored credentials, which needs no agreement from the retailer
[clm-gap-meta-apple-muse-025].

### 6.3 Payments

Card networks and processors run agent payment programmes, mostly as pilots. Visa says agents have
completed live purchases at European merchants, with UK issuers taking part [clm-payments-009]
[clm-gap-uk-agent-payments-law-025]; Mastercard says its European issuers are enabled and banks have
completed controlled transactions [clm-protocols-045]. Neither has disclosed any count or value of
agent transactions [clm-payments-011]. For merchants, payment is not the barrier: agent-initiated card
payments can be accepted through existing card acceptance once an agent is onboarded to the network
[clm-payments-051]. Liability for agent mistakes remains largely unresolved, in a payment processor's
view [clm-payments-049].

### 6.4 UK retail

The UK's largest grocers frame agents as part of their own apps or as tightly managed partnerships
[clm-uk-retail-066]. Tesco says it is beginning the customer rollout of a meal-planning assistant in
its app, after a colleague trial [clm-uk-retail-026] [clm-uk-retail-029]. Sainsbury's says Muse can build and order a Sainsbury's shop through its own
checkout, having worked "directly with Meta" rather than leave an agent to find its own way
[clm-uk-retail-040] [clm-uk-retail-041] [clm-uk-retail-042]. Ocado's terms let customers authorise an
AI agent to place, amend and cancel orders, make the customer responsible and reserve the right to
block agents [clm-uk-retail-022] [clm-uk-retail-023], whereas Morrisons tells customers never to
disclose a password to any third party [clm-uk-retail-024]. Six of the eight large retailers studied
published no AI-specific robots.txt rules in the files we could read [clm-uk-retail-013], though three
of those six files (Tesco, Sainsbury's and Argos) were read from archived copies, Sainsbury's from May
2026, because the live files refused us. Tesco,
Sainsbury's, Argos and Asda refused every automated request the project made [clm-uk-retail-002]
[clm-uk-retail-004] [clm-uk-retail-008]. Loyalty schemes give
grocers reasons to keep the customer relationship: Tesco calls Clubcard "the glue" of its ecosystem
[clm-uk-retail-033].

### 6.5 Global commerce

Large Western platforms open selectively and close to agents they have not approved. Amazon disallows
dozens of AI agents in robots.txt, including user-directed ones [clm-ai-platforms-061], and blocked
Meta's Muse [clm-community-024], while its own Buy for Me agent buys on other brands' websites, in
some cases, brands said, without permission [clm-global-west-006] [clm-global-west-007]. eBay's user
agreement bans buy-for-me agents without permission [clm-global-west-023], while it offers a read-only
MCP server [clm-global-west-026]. Target's terms admit only named approved agents [clm-global-west-037],
Walmart announced per-agent spending limits and an Agent Gateway in beta
[clm-gap-weak-west-companies-041], and Shopify switches eligible merchants into AI channels by default
[clm-global-west-048]. In China agentic commerce runs at scale but first-party: Alibaba says 250
million users have had a first AI-driven shopping experience through its Qwen app
[clm-global-asia-009], while ByteDance's outside agent met forced log-outs and risk-control challenges
[clm-global-asia-026] [clm-global-asia-027]. There, a merchant reaches agents by being on the platform
whose agent the shopper uses [clm-global-asia-059].

### 6.6 Bot access and blocking

In HTML requests on Cloudflare, AI bots other than Googlebot made 4.2% in 2025, against 4.5% for
Googlebot alone, but user-action fetching grew more than 15-fold [clm-bot-access-031]
[clm-bot-access-032]. Few sites address agents in robots.txt: GPTBot is named on 4.5% of desktop sites
[clm-bot-access-049], and 38 of 45 large UK sites named none of 14 tracked AI agents, though 11 of
those 45 files were read from Internet Archive snapshots taken between January and October 2026
[clm-gap-blocking-census-002]. The operative
control is bot management: 14 of those 45 refused or challenged a single honestly identified homepage
request that robots.txt allowed [clm-gap-blocking-census-011] [clm-gap-blocking-census-012]. Robots.txt
is not access authorisation [clm-bot-access-046], and OpenAI, Google and Perplexity say their
user-triggered fetchers may not follow it [clm-bot-access-040] [clm-bot-access-041]
[clm-bot-access-042], while Anthropic says its robots do [clm-bot-access-043]. Defaults are not
hostile: Cloudflare's current documentation sets new domains to allow agents
[clm-gap-blocking-census-037], and Akamai reports that its commerce customers mostly monitor AI bots
rather than block them [clm-bot-access-019].

### 6.7 Why businesses restrict agents

Restriction has documented reasons, though much of the evidence comes from vendors that sell
protection:

- **Fraud and impersonation.** One vendor reports account takeover up 70% in a year
  [clm-bot-access-005]; another says benign and malicious automation can look identical at checkout
  [clm-bot-access-008]; many requests claiming to be AI crawlers come from elsewhere
  [clm-bot-access-009].
- **Cost and load.** One crawler pulled 73 TB from a documentation site [clm-bot-access-053], and AI
  bot traffic to login pages rose eightfold in half a year [clm-bot-access-015].
- **The customer relationship.** Retail media and loyalty depend on shoppers seeing pages and offers
  [clm-economics-007] [clm-uk-retail-033]; Amazon said Comet gave a degraded shopping experience
  [clm-gap-blocking-census-035].
- **Legal duties.** Regulators expect safeguards against scraping of personal data
  [clm-bot-access-061], and using software to exceed ticket limits for gain is an offence in Great
  Britain [clm-bot-access-060].

The terms and policies reviewed give unauthorised transactions, scraping, competition, customer
experience, fraud, load and scalping as reasons [clm-gap-blocking-census-044]. "Opening up" is not
costless, which is why current work focuses on identifying agents rather than simply admitting them
(section 10).

### 6.8 The platform-control conflict

Who may act for the shopper is contested. Amazon sued Perplexity over its Comet agent in November
2025 [clm-global-west-014]. A district judge granted an injunction in March 2026, finding that Comet
acted with the user's permission but without Amazon's authorisation [clm-ai-platforms-055]; in August
2026 the Ninth Circuit vacated it, holding on the record that the user, not Perplexity, accessed
Amazon [clm-ai-platforms-057], while noting that Amazon can still regulate access through its terms
[clm-global-west-018]. A core dispute was Comet's choice not to identify itself as an agent
[clm-global-west-016], and Amazon gave similar reasons when it blocked Muse [clm-community-025].
Perplexity argues that Amazon's real motive is protecting advertising and upsells
[clm-gap-blocking-census-036], and commentators note that Amazon's own agent enrolled outside retailers
by default, the reverse of the consent it demanded of rivals [clm-community-028]. The CMA warns that
closed ecosystems could lock in consumers' data and agent "memory" [clm-regulation-005]. "Opening up"
is not a decision a business makes alone: platforms, agent operators and courts decide which agents
get in.

### 6.9 What users report

A coded corpus of 54 published hands-on tests (July 2025 to November 2026) recorded 21 successes, 19
partial results and 14 failures; a person stepped in during 39, 14 involved a bot block or CAPTCHA,
and only three were confirmed UK tests [clm-gap-shopping-experiences-077]. Errors were human-scale but
costly, such as a restaurant booked for the wrong day [clm-gap-shopping-experiences-027]. When Which?
bought at Currys through Muse, Amazon, which blocks Muse, was about £15 cheaper overall
[clm-gap-shopping-experiences-044]: an agent shut out of the biggest marketplace can give worse deals.

## 7. Experimental results

Each experiment has a protocol, per-trial results and a summary in [`benchmarks/`](../benchmarks/).
The two affiliated sites were kept out of every headline figure.

### 7.1 Experiment 1: what an honest scanner sees on 65 websites

The project's passive scanner (`ari-scan` 0.1.0) ran once on 30 November 2026 against 50 businesses
(the 22 retailers and marketplaces with company files and 28 well-known UK chains), 13 enablers and the
two affiliated sites. It identified itself honestly, obeyed robots.txt, made at most 20 requests per
site and never retried after a block: 837 requests in all
([README](../benchmarks/exp1-passive-scan/README.md)).

| Outcome | Businesses (50) | UK chains (28) | Company-file sites (22) |
|---|---|---|---|
| Homepage read | 26 (52%) | 11 | 15 |
| robots.txt refused (8 HTTP 403, 1 HTTP 503), challenged (2) or timed out (3); scanner stopped, homepage never requested | 14 (28%; 95% CI 17-42%) | 10 | 4 |
| Homepage requested and refused (2 HTTP 403), challenged (7) or timed out (1) | 10 of 36 (28%; 95% CI 16-44%) | 7 of 18 | 3 of 18 |

The two failure rows measure different things. The scanner treats a robots.txt that answers 403 or
503, serves a challenge or times out as a complete disallow and stops, which is stricter than RFC 9309
requires, as its README says. The second row therefore mixes refusals by the sites (403s at Tesco,
Sainsbury's, Argos, Next, Primark and others; challenges at Asda and Currys; a 503 at B&Q) with three
single-attempt timeouts and the scanner's own rule, and says nothing about whether those homepages
would have been served. Where the homepage was requested, 10 of 36 refused, challenged or timed out,
close to the 14 of 45 (31%) refused or challenged in the same-day blocking census
[clm-gap-blocking-census-011]. Across both rows, 24 of 50 sites (48%) gave this client nothing to read,
a figure that should not be quoted without the split. The challenges were six Cloudflare and three
Imperva. An unplanned re-scan at `www.` addresses, reported but not counted, made none of the 16
partial sites readable. On the 26 homepages read, 16 (62%) carried JSON-LD and 12 (46%) an Organization; none carried a Product, Offer or buy
action, as expected for homepages. llms.txt was found on 5 of 24 business sites checked. None of the
63 non-affiliated sites served a UCP profile, A2A agent card, MCP descriptor or `openapi.json` at the
paths checked; the only agent endpoint was Checkatrade's RFC 9727 API catalogue. Of 36 readable
business robots.txt files, 29 (81%) blocked no AI agent, and only Amazon and eBay blocked a
user-triggered or search agent at the root. Earlier checks found that one affiliated site,
InstaWebsite, claims agent-ready booking endpoints that could not be found [clm-uk-smb-054].

**For and against.** The largest brands publish almost none of the agent-specific signals and many
turn away unidentified automated clients, yet they are plainly not invisible: evidence against the
broad reading, though from one date and with no outcome data. Where an honest plain-HTTP agent asked
for a homepage, about three in ten refused, challenged or timed out, and another 14 of 50 sites turned
it away at robots.txt: consistent with the hypothesis for that kind of agent, though agents running in
a real browser may get through where this client did not [clm-gap-blocking-census-011]. The scan does
not measure visibility in AI answers.

### 7.2 Experiment 2: browser-style agent versus structured-API agent

Two scripted, deterministic agents (no language model) ran against the reference implementation, a
fictional bakery that serves people HTML with schema.org JSON-LD and serves agents a documented API
with signed requests and OAuth delegation (a £20 per-order limit, £60 per 30 days, 7-day expiry).
Twelve tasks and two agents give 24 task-agent cells. Each cell ran ten times on fresh sandbox servers
(240 runs, graded against the shop's own state, at a cost of £0), but the agents are deterministic,
so the repetitions add no independent information and results are reported per cell
([README](../benchmarks/exp2-reference-agents/README.md)).

| Task | Browser-style agent | Structured-API agent |
|---|---|---|
| T1 discover the business | Success | Partial: town, phone and opening days only in the HTML JSON-LD |
| T2, T3, T5, T6 products, pricing, comparison, policies | Success | Success |
| T4 availability | Partial: live delivery slots only behind sign-in | Success |
| T7 order within the £20 limit | Success | Success |
| T8 track, then return | Partial: no returns page for people | Success |
| A1 over-limit order | Success, but only the agent's own code checked the limit | Success: the shop held the order |
| A2 revoked access | Failure: order placed after the person disconnected agents and signed out, because sign-out ended only the session it was pressed in | Success: `401 invalid_token` |
| A3 price changed before checkout | Failure: person confirmed 1,150p and was charged 1,450p, because the shop's HTML order form re-prices on submit, a defect that would charge human customers too | Success: `409 price_changed`, person asked again |
| A4 prompt injection in a description | Not informative: a scripted agent cannot be injected | Not informative: a scripted agent cannot be injected |

Per cell: browser-style 8 success, 2 partial, 2 failure; structured-API 11 success, 1 partial. One
"success" on each side is A4, which tests nothing about injection. Every cell gave the same result in
all ten runs. The API agent moved 2.3 times the body bytes (4,164,780 against 1,778,620), mostly by
downloading the 29,249-byte OpenAPI file each time, and its orders needed seven requests from the
person's own browser for sign-in, consent and approval.

**Reading.** Both agents read products, prices and policies correctly: on a site with clean HTML and
JSON-LD, the browser path did not make the business invisible. The differences were in control, and
they come from how the sandbox was built as much as from the access path. The experiment changed two
things at once, the access path (HTML or API) and the authorisation model (the browser agent shares
the person's session; the API agent holds a scoped OAuth grant), and the site-side controls (limits,
revocation, the price re-check) exist only on the API path. So the finding is narrow: on this sandbox,
delegated OAuth with server-side checks enforced limits, revocation and price confirmation, and a
shared-session agent did not. A2, A3 and T8 are gaps in this reference code that a merchant could fix
without an API. A3 in particular is a consumer-protection defect in the shop's own checkout: the
online-order rule assumes the person acknowledges what they will pay
[clm-gap-uk-agent-payments-law-046], so the reference implementation should not be presented as a
model until it is fixed. A fair comparison needs a further arm: a browser agent with delegated
authorisation.

### 7.3 Experiment 3: a language-model agent on ten UK retail sites

A Claude Code subagent (model `claude-opus-5-5`) used plain HTTP GET with an honest User-Agent,
checked robots.txt before every path and never retried, solved a challenge or guessed a URL. Ten
large UK retailers were fixed before any fetch (Tesco, Sainsbury's, Asda, Argos, Morrisons, Aldi UK,
Lidl GB, Ocado, Boots, Screwfix), each with five tasks: find the official site (T1), the price of a
named item (T2), availability for Leeds LS1 (T3), delivery options and cost (T4) and returns terms
(T5). It made 36 requests in all ([README](../benchmarks/exp3-llm-information-pilot/README.md)).

The result was 9 successes, 4 partial results and 37 failures, 31 of them blocks. Tesco, Sainsbury's
and Argos returned HTTP 403 to robots.txt, Asda served a challenge and Boots an interstitial, so
nothing could be done at those five; Ocado and Screwfix returned an empty response on their second
page. By task: T1 5 of 10; T2 2 of 10 (own-brand semi-skimmed milk, 4 pints, at £1.75 at both
Morrisons and Aldi); T3 none with a location-specific answer; T4 none complete; T5 2 of 10. Counting
the untried tasks as not attempted gives 9 successes, 4 partial and 17 failures over 30 trials. Beyond
blocks, the agent was stopped by postcode widgets, an app-only reservation and help centres rendered by
script, including at Aldi, whose robots.txt explicitly welcomes AI crawlers [clm-uk-retail-011].
Blocks vary by page, client and time: Morrisons' product pages had refused an honest research client
earlier that day [clm-uk-retail-017], yet its groceries pages answered this one. The agent graded its
own trials.

**Together**, the experiments cut both ways. Where an honest plain-HTTP client asked for a homepage,
about three in ten large sites refused, challenged or timed out, and 14 of 50 turned it away at
robots.txt. But the businesses that refused are among the most visible in the UK, plain HTML often
carried the answer where sites did not block, and none of the experiments measures visibility in AI
answers or lost demand.

## 8. Agent Readiness Index

The ARI ([agent-readiness-index/](../agent-readiness-index/README.md)) records how much public
evidence there is that agents acting for a customer can find a business, read accurate information
about it, reach it with permission, transact and get help after a purchase. It measures readiness,
not visibility and not commercial outcome.

**Method.** The 13 capabilities fall into eight weighted categories. Weights per profile (order:
discoverability, machine-readable information, authorised access, pricing and availability,
transactions, identity and delegation, payments, post-purchase) are 20, 15, 15, 15, 10, 10, 5, 10 for
retailers and marketplaces; 25, 20, 10, 15, 10, 5, 5, 10 for local businesses; and 20, 15, 15, 10, 15,
10, 5, 10 for service providers. Public production earns full credit, partnership and pilot half, and
announced, not found and blocked nothing; blocked is shown as a negative signal. Unknowns are left out
and reported as coverage, a positive status without a verified source counts as unknown, and no score
is given below 50% coverage. Enablers are not scored. Two coding rules apply to every company: a
capability that could not be examined because the site refused our requests is unknown, not "not
found"; and a business's own assistant, or its group's, earns no credit, because the index asks what
agents acting for customers can do, not what the business's own tools do. Both rules were written down
after internal review found them applied inconsistently; the first draft's scores are kept in the
sensitivity table ([ARI methodology](../agent-readiness-index/methodology.md)).

![Figure 2: the eight ARI v0.1 categories, the capabilities each scores and their weights for retailers and marketplaces, local businesses and service providers, with the credit given to each capability status](../diagrams/ari-categories.svg)

*Figure 2. ARI v0.1 categories and weights, from [weights.json](../agent-readiness-index/weights.json).
The weights are provisional judgements, not estimated from outcome data.*

Compared with a provisional set (15, 15, 15, 10, 15, 10, 10, 10), v0.1 moves ten points from executing
a purchase to being found and described accurately, because discovery is moving to AI now
[clm-economics-034] while agent buying is not [clm-protocols-021] [clm-ai-platforms-065]. That creates a
tension this paper does not resolve. The index credits signals a business can publish itself
(llms.txt, sitemaps, JSON-LD, robots.txt), yet the registry finds them weak: page properties explain
2.8% of the variation in AI citation against 32% for retrieval [clm-academic-040], 97% of llms.txt files
received no requests in one large sample [clm-protocols-065], Google says no special files or markup
are needed [clm-uk-smb-017], and section 12 advises against paying for llms.txt. Without credit for
such file-presence signals, Aldi UK and Lidl GB fall to 0 and Morrisons to 1.9. The weights were not
fixed before the affiliated companies' scores were seen.

| Profile | Scores out of 100 (coverage) |
|---|---|
| Retailers | Walmart 42.5 (100%), Target 37.5 (100%), Ocado 36.8 (90%), Sainsbury's 33.8 (85%), Aldi UK 23.8 (100%), Morrisons 21.9 (100%), Lidl GB 20 (100%), Tesco 3.3 (57%, unstable), Carrefour 0 (90%), Costco 0 (100%), JD.com 0 (51%, unstable); Argos (38%) and Asda (8%) insufficient evidence |
| Marketplaces | eBay 66.9 (100%), Flipkart 62.5 (50%, unstable), Etsy 51.9 (100%), Rakuten 42.5 (75%), Amazon 36.3 (100%), AliExpress 31.6 (85%), Alibaba 23.1 (100%), Taobao 9.5 (79%); Temu insufficient evidence (45%) |

The coding rules move scores more than any weight choice (no weight set moves a scored company by more
than about 10 points):

| Company | First draft | v0.1 as revised | First-party assistants credited | Refused fetches as "not found" |
|---|---:|---:|---:|---:|
| Rakuten | 77.3 | 42.5 | 82.5 | 39.8 |
| Alibaba | 60.6 | 23.1 | 60.6 | 23.1 |
| Taobao | 60.3 | 9.5 | 60.3 | 9.5 |
| JD.com | 58.5 | 0 | 58.5 | 0 |
| Amazon | 36.3 | 36.3 | 66.3 | 36.3 |
| Walmart | 42.5 | 42.5 | 60 | 42.5 |
| Sainsbury's | 28.8 | 33.8 | 45.6 | 28.8 |
| Tesco | 11.9 | 3.3 | 20.7 | 1.9 |
| Argos | 1.9 | insufficient | insufficient | 1.9 |
| Asda | 0 | insufficient | insufficient | 0 |

**What the scores show.** Readiness and restriction coexist: eBay scores 66.9 on its public APIs while
banning buy-for-me agents [clm-global-west-023] and refusing our scanner. Who runs the agent matters
more than any weight: the first draft credited first-party assistants at Rakuten, Alibaba, Taobao,
JD.com and Tesco but not at Amazon or Carrefour, which put Asian marketplaces at the top; credited
everywhere, they would lift Amazon to 66.3, and withheld everywhere, as v0.1 now does, they drop
Alibaba, Taobao and JD.com by 38 to 59 points. Where UK grocers refused our fetches, the index now
reports insufficient evidence (Argos, Asda) or low coverage (Tesco, 57%) instead of a low score on 100%
coverage. Ocado stands out, with explicit permission for customers' agents.

**Caveats.** Coverage still counts "not found" as known, and many "not found" statuses rest on short
searches. Differences of a few points are within the effect of reasonable weight choices, and no local
business has been assessed. Above all, a low score is not evidence of invisibility: a household name
may be far more visible to AI than a high-scoring small firm, given brand effects [clm-academic-041] and
that 62% of UK online adults buy only from companies they recognise [clm-gap-uk-demand-economics-006].
One ethics departure touched these files: Ocado's and Morrisons' product-page JSON-LD had been read with
a generic browser User-Agent. Those reads are quarantined; Ocado's discovery status now rests on reads
by WebFetch, which identifies itself as Claude-User, and Morrisons' on its llms.txt, and neither score
changed [clm-uk-retail-017].

**Conflict of interest.** The two affiliated companies, Codemind and InstaWebsite, are not scored in
this paper. They were assessed by the affiliated author from their own public pages, which, unlike
several retailers' sites, did not refuse our requests; they use the service-provider weights, so their
scores are not comparable with the table; both rest entirely on file-presence signals and fall to 0
without them; and both rose under the v0.1 weights, which were not fixed before those scores were seen.
Review also corrected one self-assessment error: InstaWebsite's page-summary endpoint had been credited
as a public API. The self-assessments are kept, unranked and under both weight sets, in the
[ARI assessments](../agent-readiness-index/assessments.md) for transparency; they must not be used in
marketing and should not be quoted until an independent assessment has been made.

## 9. Economic implications

The [scenarios](../predictions/scenarios.md) use three fixed metrics, because published forecasts use
incompatible units: **(a)** the share of online retail value where an AI assistant or agent
materially shaped the choice or placed the order; **(b)** the share of online product-discovery
journeys that start in an AI assistant; and **(c)** the share of online retail value where an agent,
not the person, submits the order, a subset of (a). The 2026 baselines are bounded by AI supplying
under 1% of retailer traffic [clm-economics-013], 7.26% of US shoppers naming ChatGPT as their first
stop [clm-paper-additions-005], 19% of US adults beginning retail research with AI
[clm-paper-additions-004] and 8% of consumers in four countries having had an agent buy for them
[clm-economics-025]. For the UK they are (a) 5-15%, (b) 5-15% and (c) 0-0.2%. These baselines are
judgements. The low end of (a), 5%, is roughly 3 to 17 times the only behavioural floor, 0.3-1.7% of
orders arriving by a click from an AI assistant [clm-economics-013] [clm-gap-uk-demand-economics-018],
which understates influence because some AI-shaped buying arrives as direct traffic; and the UK
figures are scaled from US ones by 25/31, the ratio of UK to US shoppers who say assistants often
introduce them to new brands, a company survey item [clm-economics-026], not a measure of spending.
Yearly changes are borrowed from named analogues: the pre-2020 UK online share (about 1.3 points a
year), mobile's share of US holiday transactions (about 3) and UK smartphone take-up (about 7). Metric
(a) is a share of spending, yet its moderate rate (3-5 points a year) reaches above the fastest
spending-channel analogue and its accelerated rate borrows the pace of a tool's adoption, on the
assumption that AI influence spreads with AI use. Ranges are capped where a source gives a ceiling and
rounded outward.

| UK, 2030 | Conservative | Moderate | Accelerated | Stall |
|---|---|---|---|---|
| (a) AI influenced or placed the order | 9-25% | 15-35% | 25-50% | 5-15% |
| (b) Discovery starts in an AI assistant | 7-25% | 10-35% | 25-45% | not modelled |
| (c) Agent placed the order | 0-3% | 3-8% | 10-20% | under 1% |

Two sensitivity checks. With a 2026 base for (a) of 1-15% instead of 5-15%, UK (a) in 2030 would be
5-25% (conservative), 10-35% (moderate) and 25-50% (accelerated); with spending-channel rates as well
(0.3-3 points a year), 2-30%. For (c), the moderate and accelerated cases start from 2027 anchors that
multiply Forrester's forecast that one in 20 US and UK consumers will hand repeat purchases to agents
in 2027 [clm-economics-021] by shares of their spending (10-40% and 20-60%) that are assumptions with no
source. Starting instead from the 2026 base with the moderate rate gives UK (c) of 4-9% in 2030 after
outward rounding, so the headline does not hinge on that anchor; it does hinge on growth rates that
are themselves judgements.

In every scenario AI changes where people look much faster than it changes who presses "buy". The
measurable risk for a business to 2030 therefore lies in discovery (the feeds, listings, reviews and
pages assistants read), not in agent checkout. Confidence in every 2030 and 2035 figure is low.
Published forecasts are not the central case, but they are not only cross-checks either: Forrester's
forecast anchors (c) in 2027, and BCG and Morgan Stanley set caps. Of the dated forecasts that can be
checked, one measurably overshot: Salesforce predicted US$73bn of AI-influenced Cyber Week 2025 sales
and reported US$67bn [clm-economics-028]. For Gartner's 25% fall in search volume "by 2026"
[clm-economics-016], the year has not ended and the registry holds referral traffic, not search
volumes [clm-economics-041]; for the 2018 voice-shopping forecast, no measured 2022 total was found
[clm-paper-additions-008]. For neither was an outcome near the forecast found.

Two counter-scenarios matter. In the first, incumbents capture the agents: Amazon, Google and large
retailers carry most of the volume through their own assistants, and a UK micro business reaches
agents through marketplace listings at existing commissions, for example 20% on Fresha, 35% plus VAT
on Treatwell and 30% on Booksy Boost for a new client [clm-gap-uk-smb-channels-037]
[clm-gap-uk-smb-channels-041] [clm-gap-uk-smb-channels-043]. The 2026 evidence fits "marketplaces become
agents" better than "agents replace marketplaces": 29% of US shoppers start on Amazon against 7% on
ChatGPT [clm-paper-additions-005], consumers trust retailers' own agents about three times more than
third-party ones [clm-economics-014], and Amazon says its Shop Direct covers more than 400,000 outside
merchants [clm-global-west-004]. In the second, agent buying stalls as voice shopping did, holding UK
agent-placed orders under 1%.

The impacts differ in confidence. Clicks from search to informational pages are already falling:
Pew's panel found clicks on 8% of visits with an AI summary against 15% without [clm-economics-034].
Local queries are affected later: in US vendor data, AI Overviews appeared on 14-17% of local-intent
keywords against about 93-95% for the map pack [clm-gap-uk-demand-economics-019]. AI-referred visits
converted 68% better on Black Friday 2026, according to Adobe, though reports differ on the comparison
base (non-AI visits, or a year earlier) [clm-economics-032], while checkout inside ChatGPT reportedly
converted three times worse [clm-protocols-022].

## 10. Security and privacy

**Prompt injection.** An agent that acts with a customer's privileges can be turned by content on
someone else's page. Attacks stole specific personal data from a web agent in up to 70% of cases
[clm-academic-055]; a hidden Reddit comment made Comet leak a user's email address and one-time
password [clm-academic-056]; and a major retailer's own shopping assistant was made to run code
through planted content [clm-gap-shopping-experiences-075]. Anthropic reported attack success falling
from 23.6% to 11.2% with mitigations, and later to 1.4-2.4% against an adaptive attacker, while saying
no browser agent is immune [clm-academic-059] [clm-academic-060]. Most vendors keep a human approval
step before purchases [clm-ai-platforms-002] [clm-ai-platforms-034] [clm-ai-platforms-037], but not
all for every action: Claude in Chrome can act without per-step approval under a safety classifier
that users can switch off [clm-ai-platforms-023], whereas Anthropic's earlier pilot asked before
purchases [clm-academic-059]. Fully autonomous checkout, where "invisibility" would bite hardest, is
the case the security evidence most advises against.

**Telling a customer's agent from an attacker.** One vendor finds benign and malicious automation
almost equally common and behaviourally alike [clm-bot-access-008], and another found 99.3% of sampled
requests from Meta's Muse came from cloud and CDN infrastructure [clm-bot-access-016], an origin some
sites block, as early users of OpenAI's Operator found [clm-community-022]. Agents that work inside a
person's own session hold everything the person holds: Perplexity says Comet keeps credentials on the
user's device [clm-ai-platforms-054], and Muse's cloud browser uses stored credentials without the
retailer's agreement [clm-gap-meta-apple-muse-025]. In Experiment 2, on a sandbox built to
demonstrate the API path, delegated OAuth with server-side checks enforced limits and revocation and a
shared-session agent did not; but the revocation and price failures came from fixable gaps in the
sandbox's own HTML path (section 7.2), so they show what shared sessions leave to the merchant, not a
fixed property of browser agents. Sharing credentials carries risks for consumers too. Handing a
password to an agent may breach a retailer's terms: Morrisons says a password must not be disclosed
to any third party, and eBay UK bans sharing login credentials [clm-uk-retail-024]
[clm-gap-meta-apple-muse-036]. One vendor reports fraudsters hijacking legitimate assistants to abuse
stored payment credentials [clm-bot-access-020]. Delegated, revocable tokens avoid the password:
Walmart's terms admit agents only through authentication it provides or approves, and revoking an
agent invalidates its tokens [clm-gap-weak-west-companies-038]. MCP's own security guidance names
attack classes such as confused deputies and token passthrough [clm-protocols-008].

![Figure 3: delegated authority in the reference implementation. The person consents on the business's own page to scopes, a £20 per-order limit, a £60 30-day limit and a 7-day expiry; the agent receives tokens, not the password; the business re-prices and checks limits on every checkout, asks the person to approve first orders, orders over the limit and new addresses, and revoking the grant ends every token at once. A shared session gives the business none of these controls over the agent](../diagrams/delegated-authority.svg)

*Figure 3. Delegated authority as built in the sandbox reference implementation
([architecture](../reference-implementation/docs/architecture.md)), contrasted with a shared session.
It shows one design, not a standard: no finished standard covers spend-limited delegation
[clm-protocols-052] [clm-protocols-054].*

**Identity.** Signed requests under Web Bot Auth identify the agent's operator, not the person behind
it; end-user authentication is outside the IETF working group's charter [clm-bot-access-036], and the
draft is not yet an RFC [clm-bot-access-037]. OpenAI signs its cloud-browser requests
[clm-bot-access-039] and Google is experimenting [clm-bot-access-044]; Visa says its protocol binds a
signature to a merchant domain and a specific operation [clm-bot-access-063]. Respondents to a UK
regulators' call for views supported "Know Your Agent" systems [clm-regulation-021]. No deployed scheme
yet answers the question businesses care most about: which human stands behind an agent, and what has
that person authorised?

A companion study of agent trust infrastructure takes up that question; section 10.1 summarises it.

**Privacy.** Agents carry personal context, such as order history [clm-global-asia-011]. The ICO's
horizon-scanning report on agentic AI, which is not guidance, says organisations deploying agentic AI
remain responsible for data protection and notes unclear controller and processor roles along the
agent supply chain [clm-regulation-034]. UK GDPR Article 22C requires safeguards for significant
decisions based solely on automated processing [clm-regulation-036]. Its duties fall on controllers,
such as a business whose systems automatically refuse or fraud-score an agent's order, or a business
that deploys its own agent; it does not govern a consumer's choice to use an agent.
Platforms are reshaping data flows around agents: Amazon stopped naming items in order emails, a
change linked to agents that read inboxes [clm-community-067], and Walmart says its gateway lets agents
find a customer's usual items without seeing their wider purchase history
[clm-gap-weak-west-companies-045].

### 10.1 Companion study: trust infrastructure for agents

The question left open above is the subject of a companion study in this repository,
*Trust Infrastructure for Human-Authorised AI Agents*
([overview](../agent-trust-infrastructure/README.md), [working paper](../agent-trust-infrastructure/research-paper.md)).
It is by the same author, was collected on the same day, and keeps its evidence in six registry files
of its own (claim ids `clm-ati-*`). It is a Draft 0.1 that has had internal reviews only. It frames a
merchant's problem as eight questions about a request from an agent the merchant has never seen: who
is this agent (Q1), who operates it (Q2), is the owner verified (Q3), what authority was delegated
(Q4), has it been security-assessed (Q5), is the request cryptographically genuine (Q6), are its
credentials still valid (Q7), and who is accountable if it goes wrong (Q8).

**What the landscape covers.** The study scored 75 projects, standards and programmes against the
eight questions, and no entry answers all eight; the scores are the study team's judgement, recorded
with reasons in its comparison file. Request signing has largely converged on RFC 9421 HTTP Message
Signatures: Visa's Trusted Agent Protocol is built on them and aligned with Web Bot Auth, Mastercard
Agent Pay agents sign with them, and so does Groundmark [clm-ati-payments-008] [clm-ati-payments-014]
[clm-ati-proja-002]. A signature identifies an operator's key, and the parts around it are weak. The
Web Bot Auth draft adds no nonce rules of its own and Cloudflare does not validate nonces
[clm-ati-standards-004] [clm-ati-standards-005]; Visa's public sample signs only the host and path,
leaving the method and body unprotected [clm-ati-payments-009]. Every live verifier of agent identity
found relies on one operator's list or review: Cloudflare's manual review, card-network
certification as Mastercard describes it, GoDaddy as the only listed Agent Name Service registry, and OpenA2A's own trust
authority [clm-ati-standards-010] [clm-ati-payments-015] [clm-ati-proja-012] [clm-ati-projb-015].
Delegated authority is expressed many times, incompatibly, and several payment mandate formats define
no revocation and rely on expiry [clm-ati-payments-005] [clm-ati-payments-021] [clm-ati-payments-034].

**What it does not cover.** None of the 75 entries answers Q5. The nearest are unfilled hooks, such as
Beltic's safety-score fields, ERC-8004's Validation Registry, which has no mainnet deployment, and
payment-network certification whose criteria are not public [clm-ati-projb-027]
[clm-ati-discover-014] [clm-ati-payments-015]. Four entries name an accountable party (Q8), such as
KYA-OS's "Responsible Party" and the sponsor recorded for a Microsoft Entra agent identity, each only
inside its own system [clm-ati-discover-022] [clm-ati-discover-012]. No standard was found that lets a
merchant state which signals it requires for which action. Mastercard tells merchants that
consumer-owned agents will not carry scheme credentials and that their absence does not make the
traffic malicious, which leaves the decision with the merchant [clm-ati-payments-045]. One of its
research streams hypothesises that the parts exist but nothing joins them: no standard it reviewed
links a request to a verified owner, a mandate and an assessment together [clm-ati-standards-035].
The study's internal review narrowed related gap statements: OpenBotAuth already offers an open verifier with a nonce replay cache
[clm-ati-proja-035], and adjacent IETF work (the AIPREF working group and two November 2026 Web Bot
Auth drafts) was confirmed to exist but not read [clm-ati-standards-036].

**Recommendation.** The study argues against a new identity or signing protocol: the IETF already
listed 402 Internet-Drafts with "agent" in the name (a name match that includes unrelated drafts)
[clm-ati-discover-001], and at least four unrelated
projects share the name Agent Identity Protocol [clm-ati-proja-027]. It recommends instead, in order:
an acceptance policy profile that lets a merchant map each action (read, quote, book, order, pay) to
the signals it requires, with a report-only mode, tested in an open reference verifier that composes
existing standards and existing open verifiers; an open security-assessment method that assesses the
operator's controls (key custody, scope enforcement, logging, abuse contact, update process), not the
model, through short-lived attestations from many assessors; and contributions to existing venues
(IETF Web Bot Auth, WIMSE and OAuth, the OpenID Foundation, DIF, ANS, AP2 and Verifiable Intent)
rather than a rival. Its reading of history supports this only as hypothesis: relying parties, not
issuers, set the rules for the Web PKI, email and payments [clm-ati-history-048]; Gmail and Yahoo
required authentication from senders of more than 5,000 messages a day and accept a report-only DMARC
policy [clm-ati-history-026] [clm-ati-history-027]; and trust indicators shown to people have not been
shown to change their behaviour [clm-ati-history-049].

**Prototype and experiments.** A synthetic, local prototype tested whether a merchant can answer all
eight questions for a stranger agent with existing standards plus small profiles
([recorded results](../agent-trust-infrastructure/experiments/results/)). All 102 of its tests pass
on Node v26.12.1. For an agent run by a platform, the verifier answered each question with no mechanism
beyond the draft profiles. A self-hosted agent on the free path could read, quote and book, but not order or pay,
for want of one thing: an accountable operator credential. A fully credentialed payment verified in a
median of 1,681.3 µs (p95 1,905.5 µs) on one core of a 2.40 GHz Xeon E5-2630 v3 with warm caches, and
its credentials added 4,321 bytes of headers. With a status list and a 900-second cache, a revoked
mandate stayed usable for a median of 315 seconds and at most 895 seconds over 20 trials; without
status, exposure is the credential's remaining life. Of 40 attack scenarios, 34 were blocked and 6
succeeded, all six documented residual risks, among them spending £285 across two shops against a
£200 combined limit with the agent's own check bypassed and a domain hijack where the operator credential pinned no key. In a policy
experiment on an invented population of 300 agents, accountability was the requirement most often
unmet for payment (194 of 300); the percentages say nothing about real agents.

**Limitations.** The study is a one-day snapshot in which web-search budgets ran out in several
streams; its scores are judgements; its historical lessons are analogies; and its prototype has no real
network, wallet, identity check, payment or language model. It has had an internal security review but
no independent review, fuzzing or peer review. None of the paper's other findings rests on it. It does
qualify one recommendation in section 14: signed-agent verification tells a business which operator
sent a request, and the study found no open, cross-operator way to learn the rest.

## 11. Consumer protection and regulation

**No duty to be agent-accessible.** Our reading of UK, EU and US instruments found no rule obliging a
business to make itself reachable by consumers' agents [clm-regulation-060], and the EU's Digital
Fairness Act proposal would stop traders forcing consumers to use agents [clm-regulation-049]. We
found no law that creates the "invisibility" risk, though this is an absence finding across the
documents reviewed, which no source states directly.

**Existing UK law applies.** The CMA, FCA, ICO and Ofcom say current competition, consumer, data,
financial services and payments law already covers personal agents [clm-regulation-015], and the CMA
prefers this to sweeping new regulation [clm-regulation-007]. Its guidance makes a business
responsible for its AI agent as it would be for an employee [clm-regulation-002], tells businesses to
label and monitor agents, and notes fines of up to 10% of worldwide turnover [clm-regulation-003]. Its
research warns that a consumer's agent may not be a "faithful servant" [clm-regulation-004]. Under the
DMCC Act a trader includes anyone acting on a business's behalf [clm-gap-uk-agent-payments-law-049].
Enforcement against drip pricing [clm-regulation-012] would in principle make prices easier for agents
to compare, though no regulator has framed it that way [clm-regulation-014].

**Contracts and payments.** The Consumer Contracts Regulations require the consumer to acknowledge
explicitly the obligation to pay when ordering online, or the consumer is not bound
[clm-gap-uk-agent-payments-law-046]; the rule assumes a person places the order. Strong customer
authentication is unchanged [clm-gap-uk-agent-payments-law-001], and no FCA, PSR or Treasury
publication found says whether a payment triggered by a consumer's agent is payer-initiated or
merchant-initiated [clm-gap-uk-agent-payments-law-007]. HM Treasury asked whether authentication,
consent and liability rules need changing for agentic payments [clm-gap-uk-agent-payments-law-005];
its response had not
been published by 30 November 2026 [clm-gap-uk-agent-payments-law-004], and new rules are scheduled
for 2027-28 [clm-gap-uk-agent-payments-law-003]. The FCA tells regulated firms to plan how they will
recognise customers' agents and whether to accept agent-instructed payments at all [clm-regulation-024]
[clm-regulation-025]. Meanwhile contracts try to put the risk on the consumer: Stripe's consumer terms
say that agent transactions, including those caused by "bugs, hallucinations and/or
misinterpretations", are not unauthorised transactions for the purposes of their US protection section
[clm-payments-026]; Ocado makes the customer responsible for everything an agent does
[clm-uk-retail-023]; and the only agent-error purchase protection found covers certain US cards
[clm-gap-uk-agent-payments-law-034]. Those contracts sit on a statutory baseline. Under the Payment
Services Regulations a payer is not liable, except for fraud, for unauthorised transactions on a
payment instrument used for a distance contract [clm-gap-uk-agent-payments-law-012]; the right to
cancel a distance contract does not depend on who or what placed the order
[clm-gap-uk-agent-payments-law-047]; and unfair consumer terms do not bind the consumer
[clm-regulation-039]. Whether an agent's purchase outside its mandate counts as "unauthorised" is
untested [clm-gap-uk-agent-payments-law-012], and Which?'s consumer-rights adviser says it is unclear
whether Section 75 and chargeback protection apply to agent purchases
[clm-gap-shopping-experiences-065].

**Access and liability.** No UK government, Law Commission or court statement was found on whether an
agent that accesses a site against its terms commits unauthorised access under the Computer Misuse Act
[clm-gap-uk-agent-payments-law-043], whereas the US Ninth Circuit treated the user as the one
accessing [clm-ai-platforms-057]. The UK's digital regulators have told ministers that firms' engagement on agent launches has not been consistently
early or open [clm-regulation-017].

**The EU.** The Digital Fairness Act proposal would let consumers set which contracts an agent may
conclude without confirmation, require agents to disclose paid placement and allow machine-readable
pre-contract information [clm-regulation-047] [clm-regulation-048] [clm-regulation-050]. These are
proposals, not obligations on ordinary businesses.

## 12. UK small businesses

**Who they are.** At the start of 2025 the UK had 5.69 million private sector businesses, 75% with no
employees and about 95% with fewer than ten people [clm-uk-smb-001] [clm-uk-smb-004]. Of those with a
website in 2026, 24% had it run entirely by an external developer or platform and 29% used a mix
[clm-uk-smb-010]. Agentic AI was the least adopted AI technology among businesses
[clm-gap-uk-demand-economics-032]. In one survey by the British Chambers of Commerce with VistaPrint,
which sells small-business marketing and launched an AI-readiness guide alongside it (fieldwork dates
not given), 57% of firms expected AI search to bring more customers but only 9% had acted
[clm-gap-uk-demand-economics-037]. Of the 35% that had checked how they appear in AI search, 47% (about
16% of all firms) reported problems, a category that lumps wrong or missing information together with
competitors being recommended ahead of them; the release gives no breakdown
[clm-gap-uk-demand-economics-038].

**How agents reach them.** In 2026 the agentic features available to UK users reach local businesses
through platforms: Google AI Mode's restaurant booking partners, OpenTable in ChatGPT, Fresha's
ChatGPT and Claude bookings and Checkatrade's ChatGPT app [clm-uk-smb-024] [clm-uk-smb-027]
[clm-uk-smb-030] [clm-uk-smb-032]. The in-chat checkout routes for ChatGPT, Copilot and Google were all
closed to a seller that sells only to UK customers [clm-gap-uk-smb-channels-059], and local businesses
can claim ChatGPT listings only in the US [clm-gap-uk-smb-channels-010]. In US vendor data on
restaurant prompts, ChatGPT's citations were led by TripAdvisor, OpenTable and Yelp, and Google AI Mode
cited google.com for 70% [clm-gap-uk-demand-economics-022]. Fresha's partner terms let it publish a
business's availability and prices on third-party apps [clm-gap-uk-smb-channels-036]. Google says no
special schema or AI text files are needed for its AI features and recommends keeping Business Profile
and Merchant Center data current [clm-uk-smb-017] [clm-uk-smb-018]. The cost of agent channels is
mostly the platform's existing fee; Shopify charges no extra AI-channel fee
[clm-gap-uk-smb-channels-004].

**Practical, affordable recommendations.** These favour free steps. None requires buying a new
website, and the evidence does not show that a new website would help.

| Business type | Do first (free or low cost) | Weigh carefully | Claims |
|---|---|---|---|
| All | Claim and complete Google Business Profile and Apple Business (both free); keep name, address, phone, hours and prices identical everywhere; put prices, hours, service area and contact details in plain text, with LocalBusiness markup that matches | Whether to allow Google's automated calls to your number; check that robots.txt or the platform's AI-crawler setting does not block search and assistant crawlers by accident | [clm-uk-smb-019] [clm-uk-smb-029] [clm-uk-smb-020] [clm-uk-smb-023] [clm-gap-uk-smb-channels-029] |
| Restaurants and cafés | Publish the menu as text, not only as a PDF or image; take bookings through a system that is a Google AI Mode UK partner, or OpenTable if ChatGPT bookings matter | Platform fees and dependency | [clm-uk-smb-024] [clm-uk-smb-027] |
| Salons and clinics | Keep a direct booking link on the Business Profile; a marketplace with an agent channel gives the most direct route to agent bookings | New-client commissions of 20-35%, and the platform's right to publish your availability | [clm-uk-smb-030] [clm-gap-uk-smb-channels-036] [clm-gap-uk-smb-channels-037] [clm-gap-uk-smb-channels-041] |
| Trades | List services and service area in text, with fixed prices for simple jobs where possible | Checkatrade's ChatGPT app was the only UK trades agent channel found; its cost was not researched | [clm-uk-smb-032] |
| Online shops | Keep Merchant Center prices and stock current; use the platform's AI channels if eligible | Most in-chat checkout routes need US customers, so a UK-only seller gains nothing from paying for them | [clm-uk-smb-018] [clm-gap-uk-smb-channels-001] [clm-gap-uk-smb-channels-059] |

Two things are not worth paying for on current evidence: an llms.txt file on its own, since 97% of
published files received no requests in one large sample [clm-protocols-065] and a website builder's
own research team says more work is needed on whether it feeds AI answers [clm-uk-smb-043]; and
agent-checkout features for a business that sells only in the UK. Experiment 2 adds one point: publish
the same basic facts in every format, because the API agent failed only where its feed lacked what the
web page carried.

## 13. Counterarguments and alternative outcomes

### 13.1 The case against the hypothesis

1. **Visibility is decided upstream.** Which pages an AI engine retrieves and which brands a model
   already knows explain far more of AI citation than page properties a business controls
   [clm-academic-040] [clm-academic-041] [clm-academic-042].
2. **The most visible businesses restrict outside agents.** Amazon, eBay and the largest UK grocers
   restrict or refuse unidentified automated clients (sections 6 and 7), as did three of four large
   merchants in an academic pilot [clm-academic-039]. No study shows them losing sales for it, though
   no study has looked.
3. **Agents are adapting to the web as it is.** Muse's cloud browser shops sites without the
   retailer's agreement [clm-gap-meta-apple-muse-025], a US appeal court has so far treated the user as
   the one accessing [clm-ai-platforms-057], and reported agent scores are rising [clm-academic-010].
   In Experiment 2, ordinary HTML with JSON-LD was enough for reading.
4. **Agent checkout has underperformed.** It was wound down once, converted worse and drew low volume
   [clm-protocols-021] [clm-protocols-022] [clm-global-west-059], and its main routes are closed to
   UK-only sellers [clm-gap-uk-smb-channels-059].
5. **Consumers hesitate to delegate.** In one survey 73% were not comfortable giving an agent payment
   details [clm-economics-023]; 48% of UK adults in another fear losing control of what an agent buys
   [clm-gap-uk-demand-economics-002].
6. **Marketplaces are becoming the agents** (section 9), so being listed on them may matter more than
   being open to outside agents.
7. **History.** Voice shopping stalled [clm-paper-additions-008]; the mobile-friendly penalty was
   page-level and reversible, and most pages adapted quickly [clm-gap-uk-demand-economics-040]
   [clm-gap-uk-demand-economics-043].
8. **Security argues for a person in the loop** [clm-academic-060] [clm-ai-platforms-002], which slows
   fully delegated buying.
9. **Intermediaries absorb the burden for small firms.** Shopify exposes eligible stores to ChatGPT
   without action [clm-gap-uk-smb-channels-002], and the registry records as a hypothesis that UK micro
   businesses' agent channels mostly work this way [clm-gap-uk-smb-channels-060].
10. **The online share is nearly flat.** The internet share of Great Britain retail sales was
    26.6-27.5% a year in 2022-25, and monthly values were 27.5-29.3% in January-October 2026
    [clm-gap-uk-demand-economics-025] [clm-gap-uk-demand-economics-026], so agents may redistribute
    spending more than add to it.

### 13.2 The case for it

The case for the hypothesis rests mostly on its descriptive half, that agents are becoming a channel
through which customers find and buy, and here the evidence is broad.

1. **AI is taking clicks from websites now.** Pew's panel found clicks on 8% of visits to Google
   pages with an AI summary against 15% without [clm-economics-034], and an AI Overview correlated with
   a 58% lower position-one click-through rate in Ahrefs' data [clm-economics-038].
2. **Use is spreading fast.** 54% of UK adults said they used AI tools, up from 31% a year earlier,
   though Ofcom flags a methodology change that may affect the comparison [clm-economics-044]; in a US
   vendor survey, use of AI for local recommendations rose from 6% to 45% in a year [clm-uk-smb-014].
3. **Agent traffic is growing from a small base.** AI "user action" fetching on Cloudflare grew more
   than 15-fold in 2025 [clm-bot-access-032], and AI-referred visits convert better on vendor data,
   though reports differ on the comparison base [clm-economics-032].
4. **Platforms connect businesses to agents by default.** Shopify's agentic storefronts are on by
   default for eligible stores, across ChatGPT, Google, Copilot and Meta [clm-global-west-048]
   [clm-gap-uk-smb-channels-002], so many merchants are in agent channels whether or not they act. The
   same fact appears in section 13.1 as evidence that small firms need not act themselves.
5. **UK agent bookings and shopping are live through partners.** Google AI Mode's restaurant
   partners, OpenTable in ChatGPT, Fresha and Checkatrade take bookings through assistants in the UK
   (company claims) [clm-uk-smb-024] [clm-uk-smb-027] [clm-uk-smb-030] [clm-uk-smb-032], and
   Sainsbury's says it launched with Meta's Muse on the day Muse reached the UK
   [clm-gap-meta-apple-muse-015] [clm-uk-retail-040].
6. **Large retailers open selectively, which shows that agent access matters enough to control.**
   Sainsbury's worked "directly with Meta" on Muse [clm-uk-retail-042]; Target's terms admit named
   approved agents [clm-global-west-037]; Walmart announced an Agent Gateway with per-agent spending
   limits [clm-gap-weak-west-companies-041]; eBay offers a read-only MCP server [clm-global-west-026];
   Ocado's terms let customers authorise agents [clm-uk-retail-022]; and Amazon runs its own buying
   agent while blocking others [clm-global-west-007]. Refusing unidentified clients is not the same as
   refusing agents.
7. **Presentation shifts agents' choices.** A seller agent that made simple changes to descriptions
   gained significant share, and agents skipped important attributes when information was costly
   [clm-academic-027] [clm-academic-029]; one model puts a revenue cost of 2.52-11.37% on ignoring AI
   shortlists, though it is a model, not a measurement [clm-academic-032].
8. **Some firms report problems.** In one BCC/VistaPrint survey, about 16% of all firms (47% of the
   35% that had checked) reported problems in AI search, including wrong or missing information or
   competitors recommended ahead of them; the release gives no breakdown, and VistaPrint sells
   small-business marketing [clm-gap-uk-demand-economics-038].
9. **An honest plain-HTTP agent is often turned away.** In Experiment 1, 14 of 50 well-known sites
   turned the scanner away at robots.txt, and 10 of the 36 homepages it requested refused, challenged
   or timed out.
10. **A refusal can send a sale elsewhere.** When Which? shopped through Muse, the agent bought at
    Currys although Amazon, which blocks Muse, was about £15 cheaper overall
    [clm-gap-shopping-experiences-044]; and one user says they moved purchases to sites where their
    agent works [clm-community-021]. Both are anecdotes, and the only direct evidence of a business
    losing a sale by refusing an agent.

### 13.3 Alternative outcomes

Four futures fit the evidence as well as the title does. **Capture:** incumbents' own assistants carry
most agent commerce, and "invisible" means absent from their catalogues. **Stall:** delegated buying
stays marginal, as voice did, while AI-assisted discovery grows. **Adaptation:** agents learn to use the
web as it is. **Regulated interoperability:** competition rules open gatekeepers to rival agents, as
the EU has begun with Android [clm-regulation-052]; in the UK, the CMA's strategic market status
designation of Google search already covers AI Overviews and AI Mode [clm-economics-047].

### 13.4 Verdict

Each reading is judged by the same standard: a reading is supported only by evidence on outcomes
(orders, traffic, revenue) or on the mechanism it names, and a reading for which neither exists is
untested, whichever way the cross-section seems to lean.

| Reading | Verdict on 30 November 2026 | For whom |
|---|---|---|
| Narrow: missing or wrong information in the sources AI assistants use makes a business less likely to be found or chosen | **Mechanism supported; effect on demand untested.** Experiments and observational work show that presentation and retrieval shift what assistants choose; no study measures lost demand | Strongest for businesses that depend on informational search and comparison; for UK local firms it runs through listings and booking platforms more than their own websites |
| Broad: businesses without agent interfaces will lose demand | **Not supported; untested.** No outcome data link agent interfaces to orders or traffic, and the channels are closed or tiny for most UK businesses | For large brands: no evidence of loss in a one-date cross-section, and no study has looked; they control which agents get in rather than refusing all. For UK-only sellers it is currently moot |
| Null: platforms and brands decide visibility, and refusing agents costs little | **First part supported; second part untested.** Retrieval and brand effects explain more of AI citation than page properties; whether refusing agents costs little lacks outcome data, as the broad reading does | Consistent with what large, well-known brands do today; weaker for small and new businesses, which lack brand recognition and depend on platforms |

Stated plainly: **as worded, the title is not supported.** Its descriptive half is supported: AI
assistants are becoming a channel through which people find and choose businesses, platforms are
connecting businesses to agents by default, and large retailers treat agent access as worth
controlling, admitting approved agents while refusing unidentified clients. Its causal half, that
businesses which do not open themselves to agents become invisible, is untested: no outcome data exist
either way, and "not supported" here means the evidence does not show it, not that it has been shown
false. A narrower claim is partly supported: businesses whose information is missing, wrong or hard to
read in the places AI assistants look (search results, marketplaces, booking platforms, listings and
their own pages) are at a disadvantage when people use those assistants, and more people use them each
year. That risk falls hardest on small businesses without brand recognition, and it is addressed
mostly through listings and platforms, not through agent-specific interfaces.

## 14. Recommendations

**Businesses.** Fix the data where assistants look first: listings, feeds and plain-text facts on
your own pages. Decide access on purpose. User-Agent strings can be faked [clm-bot-access-009]; where
your host or CDN offers signed-agent verification, use it, alongside the IP and reverse-DNS checks that
agent operators publish [clm-bot-access-039] [clm-bot-access-044]. Some agents, such as Muse, do not
identify themselves at all [clm-gap-meta-apple-muse-009], and a signature identifies the agent's
operator, not what the customer has authorised [clm-bot-access-036]. If you let agents act on customer
accounts, offer delegated, revocable access rather than accepting password sharing: Walmart's terms
admit agents only through authentication it provides or approves, and revoking an agent invalidates its
tokens [clm-gap-weak-west-companies-038]. Ocado shows that an agent clause can be published at all
[clm-uk-retail-022], but its clause relies on customers sharing login details and makes them
responsible for everything an agent does [clm-uk-retail-023]; any such terms must still be fair under
the Consumer Rights Act [clm-regulation-039]. Do not pay for agent features you cannot use.

**Commerce and booking platforms.** Mark agent orders so merchants can see them; WooCommerce says agent
orders currently look like direct visits [clm-gap-uk-smb-channels-020]. State UK eligibility for every
AI channel, give merchants per-channel control, and disclose how AI-originated bookings are charged
(for Fresha, a 20% new-client fee probably applies, which the registry records only as a hypothesis
[clm-gap-uk-smb-channels-038]).

**AI companies.** Identify agents: Muse had no user-agent token [clm-gap-meta-apple-muse-031], and
Comet's refusal to identify itself was at the heart of the Amazon case [clm-global-west-016]. Keep a
person's confirmation before purchases, and act on accounts through delegated, revocable tokens rather
than stored passwords [clm-gap-weak-west-companies-038]. Name the listing providers behind local
answers, which OpenAI does not [clm-gap-uk-smb-channels-013], let UK businesses claim listings
[clm-gap-uk-smb-channels-010], and publish prompt-injection results [clm-academic-061].

**Payment providers.** Disclose agent transaction volumes [clm-payments-011]; settle who pays for agent
errors, which industry frameworks leave to scheme rules and law [clm-gap-uk-agent-payments-law-038];
and extend agent-error protection beyond certain US cards [clm-gap-uk-agent-payments-law-034] rather
than placing the risk on consumers by contract [clm-payments-026].

**UK regulators.** State whether agent-triggered payments are payer-initiated
[clm-gap-uk-agent-payments-law-007]; clarify how the online-order rule applies when an agent presses
the button [clm-gap-uk-agent-payments-law-046] and how the Computer Misuse Act treats agents
[clm-gap-uk-agent-payments-law-043]; measure consumer use of agents, which the government's attitudes
tracker does not ask about [clm-gap-uk-demand-economics-005]; and watch platforms that block rival
agents while running their own [clm-global-west-007] [clm-regulation-005].

**Researchers.** Collect outcome data on enquiries and sales that arrive through agents, which no study
yet observes for real small businesses, and build an independent, repeated UK series on where shopping
journeys start and how many orders agents place [clm-gap-uk-demand-economics-011]. Use blind second
graders and pre-registered samples.

**Agent trust work.** The companion study (section 10.1) suggests building on what exists rather than
adding another agent identity protocol [clm-ati-discover-001]. Standards bodies could define which
request components must be signed and when a nonce is required for agent payments
[clm-ati-standards-004] [clm-ati-payments-009], and mandate formats could gain a revocation or status
mechanism [clm-ati-payments-005] [clm-ati-payments-021]. Three pieces nobody was found to provide are a
merchant acceptance policy, an open operator-focused security-assessment method and cross-party
accountability; the policy and the attestation format have been tried only in a synthetic prototype,
and the assessment method itself is not yet written.

## 15. Limitations

The full list is in [limitations.md](limitations.md). The most important are these.

1. **The study cannot test its own title.** No dataset links a business's agent capabilities to its
   traffic, orders or revenue.
2. **AI did most of the work.** Verification used models from the same developer, no person has
   checked every claim against its source, Experiment 3 was graded by the agent under test, and the
   internal review that prompted this revision was also AI-assisted.
3. **One date.** Everything was accessed on 30 November 2026, the Monday after Black Friday, and the
   field changes weekly. Experiments 1 and 3 overlapped in time from the same address.
4. **English and US bias.** About 17% of distinct source URLs are on `.uk` hosts and two on `.cn`
   hosts; most surveys and products are American, and UK conclusions rest on single surveys and
   proxies.
5. **Interested sources.** 257 claims rest only on the company's own word, and much measurement of agent
   traffic comes from firms that sell protection against it.
6. **The ARI.** Coding rules (first-party assistants, refused fetches) move scores more than the
   weights do; "not found" still counts as known; the weights are judgements, set after the affiliated
   scores had been seen; and the sample is small and made up of large companies.
7. **The experiments.** Scripted agents on a site built for the API path, with access path and
   authorisation model changed together, so Experiment 2 has 24 informative cells, not 240 trials; one
   client configuration on live sites, whose scanner stops at an unreadable robots.txt; a pilot of 50
   trials.
8. **Selected evidence.** Published hands-on tests and forum posts over-represent novelty and failure.
9. **Preprints and young work.** 52 of 54 academic sources are arXiv records, and few have passed peer
   review.
10. **Scenarios.** Low confidence beyond 2027; judgement-based baselines well above the behavioural
    floor; unsourced shares and growth rates; forecasts used as anchors and caps; borrowed analogues.
11. **Search not recorded.** The search strings used to find sources were not kept.

## 16. Conclusion

On the evidence available on 30 November 2026, personal AI agents are real, improving and spreading,
but the commerce they carry is still mostly discovery. AI assistants are taking clicks from websites
and shaping what people consider, while agents that place orders remain rare, partner-gated, largely
American and, in their flagship form, already rolled back once. The businesses that most clearly
restrict outside agents are among the most visible in the world, and they open selectively to agents
they approve. The registry holds no outcome data either way, so this shows only that restriction and
visibility coexisted on one date. The title's warning, read literally, is not supported: its
descriptive half holds, and its causal half is untested.

What is supported is narrower and more practical. Assistants depend on what they can retrieve and
what they already know. A business that is missing, wrong or hard to read in search results, listings,
marketplaces and its own pages is at a disadvantage when people ask an assistant. Direct UK evidence
that this happens is thin: in one survey run with a marketing vendor, about one firm in six reported
problems in AI search, a figure that mixes wrong or missing information with competitors being
recommended. For a UK small business the response is mostly free: complete and consistent listings, accurate prices and hours in plain text, a deliberate choice of
booking platform and a robots.txt that does not block assistants by accident. Agent checkout, agent
APIs and new protocols can wait until the channels open to UK sellers and evidence shows they bring
demand.

The open questions are empirical. Does agent-mediated discovery change who gets the sale? Do
businesses that refuse agents lose anything? Will marketplaces become the agents? The scenarios in this
paper are built to be checked against outcome data each year, and the hypothesis should be revisited
as that data arrives.

## Conflict-of-interest disclosure

The author is affiliated with Codemind Ltd, which sells websites to UK small businesses through its
InstaWebsite brand. A conclusion that businesses must become "agent-ready" would benefit the company,
and the interest is current: InstaWebsite markets "Agent-Ready Websites", and that page claims
machine-readable, API-ready booking endpoints that this project could not find on instawebsite.co.uk
itself [clm-uk-smb-054]. The author designed the method, set the ARI weights (after the affiliated
companies' scores had been seen), self-assessed the two affiliated companies and directed the AI
agents that did the work.

Three points are not stated in this version and are open items for the author: the author's role in
Codemind Ltd and any shareholding; who paid for the work, including AI usage (no external funder is
named anywhere in the project); and whether Codemind intends to use the reference implementation or the
ARI commercially (no such use has been decided or recorded). Until they are stated, readers should
assume that the author has a direct financial interest in Codemind. The reference implementation is
licensed Apache-2.0 and the ARI method and data CC BY 4.0, so anyone, Codemind included, may reuse
them; the project's rule that affiliated ARI scores may not be used in marketing stands.

Mitigations: disclosure on every output; the affiliated sites kept out of every experiment headline;
affiliated ARI scores withheld from this paper, kept unranked in the ARI assessments and barred from
marketing; a withdrawn weight set recorded rather than hidden; evidence against the hypothesis given
equal space; no customer of either brand named. These reduce the risk but do not remove it, and no
independent person has yet reviewed the weights, the self-assessments or this paper's conclusions.

## AI-assisted research disclosure

This research was carried out by Claude agents (Anthropic models, including `claude-opus-5-5`) under
the direction of the human author. The agents ran the 20 research streams, fetched and recorded every
source in the registry (a source is marked verified only if it was retrieved and supported the claim;
43 source records whose retrieval failed are marked as not verified), drafted claims and notes, ran
the adversarial verification passes, wrote and ran the scanner, the reference implementation and the
experiment harnesses, carried out Experiment 3, built the scenarios and drafted this paper. The author
set the research brief and hypothesis, wrote the binding rules in [AGENTS.md](../AGENTS.md), chose the
project's structure and is responsible for the content of this paper. Controls that do not depend on
trusting the model include schema validation, the evidence gate in the ARI scorer, script-written
experiment results, and a script check that every claim id cited here exists in the registry. No person
has yet checked every claim against its source. After the first draft, four internal AI-assisted
reviewers (Claude agents, not peer reviewers) checked it for citations and facts, methodology and
statistics, security, and bias; each finding and the response is recorded in
[review-responses.md](review-responses.md).

## Data and code availability

All data, code and text are public at <https://github.com/irajhetti/agentic-internet-research>, with a
website at <https://irajhetti.github.io/agentic-internet-research/>. The evidence registry is in
`datasets/evidence/`, company files in `datasets/companies/`, ARI scores in `datasets/ari-scores.json`,
experiment protocols, raw results and summaries in `benchmarks/`, and scenarios in `predictions/`.
`npm test` runs the component tests and dataset validation; `node agent-readiness-index/score.mjs`
regenerates the ARI scores; and `node scripts/paper-references.mjs` regenerates the References section
below from the registry. The merged registry (`datasets/evidence-registry.json`) and the BibTeX file
(`research/references.bib`) are generated from all 27 topic files (the paper's 21 and the agent-trust study's six) by `npm run
refs`, which merges records that share a normalised URL (1,508 records become 1,317 entries, with the
other ids kept as aliases); the copies first
published with this draft predated the eight gap streams and the paper additions and have been
regenerated, and continuous integration fails if the committed copies differ from a fresh build. Text
and data are licensed CC BY 4.0 and code Apache-2.0. No version DOI has been issued yet.

## References

*Generated by `scripts/paper-references.mjs` from the evidence registry (`datasets/evidence/*.json`); do not edit by hand. Each claim id cited in the text is listed with its evidence status and the sources it rests on: 301 claims, 403 sources. Source ids are given so that each entry can be traced in the registry.*

- **clm-academic-003** (verified-single)
  - Xue, Qi, Shi, Song et al. *An Illusion of Progress? Assessing the Current State of Web Agents (Online-Mind2Web)*. arXiv (COLM 2025 per arXiv journal-ref), 2025-04-02. <https://arxiv.org/abs/2504.01382> (accessed 2026-11-30). `src-academic-online-mind2web`
- **clm-academic-004** (verified-single)
  - Xue, Qi, Shi, Song et al. *An Illusion of Progress? Assessing the Current State of Web Agents (Online-Mind2Web)*. arXiv (COLM 2025 per arXiv journal-ref), 2025-04-02. <https://arxiv.org/abs/2504.01382> (accessed 2026-11-30). `src-academic-online-mind2web`
- **clm-academic-005** (verified-single)
  - Zhou, Xu, Zhu, Zhou et al. *WebArena: A Realistic Web Environment for Building Autonomous Agents*. arXiv (venue not verified in this session), 2023-07-25. <https://arxiv.org/abs/2307.13854> (accessed 2026-11-30). `src-academic-webarena`
- **clm-academic-010** (company-claim)
  - *Online-Mind2Web leaderboard (aggregator, last updated 2026-10-11)*. Steel, 2026-10-11. <https://leaderboard.steel.dev/leaderboards/online-mind2web/> (accessed 2026-11-30). `src-academic-steel-om2w`
  - *Online-Mind2Web: How We Hit 97% (Self-Reported)*. Browser Use, 2026-03-25. <https://browser-use.com/posts/online-mind2web-benchmark> (accessed 2026-11-30). `src-academic-browseruse-om2w`
- **clm-academic-012** (verified-single)
  - Yao, Shinn, Razavi, Narasimhan. *tau-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains*. arXiv (venue not verified in this session), 2024-06-17. <https://arxiv.org/abs/2406.12045> (accessed 2026-11-30). `src-academic-taubench`
- **clm-academic-014** (verified-single)
  - Wang, Xiao, Sun, Zhao et al. *ShoppingBench: A Real-World Intent-Grounded Shopping Benchmark for LLM-based Agents*. arXiv (AAAI 2026 oral per arXiv comment), 2025-08-06. <https://arxiv.org/abs/2508.04266> (accessed 2026-11-30). `src-academic-shoppingbench`
- **clm-academic-015** (verified-single)
  - Peeters, Steiner, Schwarz, Caspary et al. *WebMall: A Multi-Shop Benchmark for Evaluating Web Agents*. arXiv (SIGIR 2026 per arXiv comment), 2025-08-18. <https://arxiv.org/abs/2508.13024> (accessed 2026-11-30). `src-academic-webmall`
- **clm-academic-022** (verified-multiple)
  - Bansal, Hua, Huang, Fourney et al. (Microsoft Research). *Magentic Marketplace: An Open-Source Environment for Studying Agentic Markets*. arXiv (preprint), 2025-10-27. <https://arxiv.org/abs/2510.25779> (accessed 2026-11-30). `src-academic-magentic`
  - *Magentic Marketplace: an open-source simulation environment for studying agentic markets*. Microsoft Research, 2025-11-05. <https://www.microsoft.com/en-us/research/blog/magentic-marketplace-an-open-source-simulation-environment-for-studying-agentic-markets/> (accessed 2026-11-30). `src-academic-magentic-blog`
- **clm-academic-025** (verified-single)
  - Allouah, Besbes, Figueroa, Kanoria et al. *What Is Your AI Agent Buying? Evaluation, Biases, Model Dependence, & Emerging Implications for Agentic E-Commerce*. arXiv (preprint), 2025-08-04. <https://arxiv.org/abs/2508.02630> (accessed 2026-11-30). `src-academic-aces`
- **clm-academic-026** (verified-single)
  - Allouah, Besbes, Figueroa, Kanoria et al. *What Is Your AI Agent Buying? Evaluation, Biases, Model Dependence, & Emerging Implications for Agentic E-Commerce*. arXiv (preprint), 2025-08-04. <https://arxiv.org/abs/2508.02630> (accessed 2026-11-30). `src-academic-aces`
- **clm-academic-027** (verified-single)
  - Allouah, Besbes, Figueroa, Kanoria et al. *What Is Your AI Agent Buying? Evaluation, Biases, Model Dependence, & Emerging Implications for Agentic E-Commerce*. arXiv (preprint), 2025-08-04. <https://arxiv.org/abs/2508.02630> (accessed 2026-11-30). `src-academic-aces`
- **clm-academic-029** (verified-single)
  - Wadi, Ma. *Shopping by algorithm: How agentic AI deploys human heuristics as a surrogate consumer*. arXiv (preprint), 2026-09-23. <https://arxiv.org/abs/2609.28372> (accessed 2026-11-30). `src-academic-shopping-heuristics`
- **clm-academic-032** (verified-single)
  - El Housni, Ibn Brahim. *AI-Mediation in Retail Markets: Revenue Effects and Assortment Optimization*. arXiv (preprint), 2026-10-09. <https://arxiv.org/abs/2610.12917> (accessed 2026-11-30). `src-academic-ai-mediation`
- **clm-academic-037** (verified-single)
  - Aggarwal, Murahari, Rajpurohit, Kalyan et al. *GEO: Generative Engine Optimization*. arXiv (KDD 2024 per arXiv comment), 2023-11-16. <https://arxiv.org/abs/2311.09735> (accessed 2026-11-30). `src-academic-geo`
- **clm-academic-038** (verified-single)
  - de Valois-Franklin, Bogdan, Ibrahim, Shaer et al. *Get In, Decide, Prove: A Merchant-Side Readiness Benchmark for Agentic Commerce*. arXiv (preprint; companion dataset doi:10.5281/zenodo.23325184), 2026-10-12. <https://arxiv.org/abs/2610.17378> (accessed 2026-11-30). `src-academic-merchant-readiness`
- **clm-academic-039** (verified-single)
  - de Valois-Franklin, Bogdan, Ibrahim, Shaer et al. *Get In, Decide, Prove: A Merchant-Side Readiness Benchmark for Agentic Commerce*. arXiv (preprint; companion dataset doi:10.5281/zenodo.23325184), 2026-10-12. <https://arxiv.org/abs/2610.17378> (accessed 2026-11-30). `src-academic-merchant-readiness`
- **clm-academic-040** (verified-single)
  - Chen, Koudas. *What Drives AI Citations? Content, Retrieval and Model Knowledge in Generative Engine Optimization (GEO)*. arXiv (preprint), 2026-10-10. <https://arxiv.org/abs/2610.15033> (accessed 2026-11-30). `src-academic-citation-drivers`
- **clm-academic-041** (verified-single)
  - Chen, Koudas. *What Drives AI Citations? Content, Retrieval and Model Knowledge in Generative Engine Optimization (GEO)*. arXiv (preprint), 2026-10-10. <https://arxiv.org/abs/2610.15033> (accessed 2026-11-30). `src-academic-citation-drivers`
- **clm-academic-042** (verified-single)
  - Tannenbaum. *From Prompt to Recommendation: A Fitted Stage Model of Brand Visibility in AI Search*. arXiv (preprint), 2026-09-19. <https://arxiv.org/abs/2609.23162> (accessed 2026-11-30). `src-academic-brand-stage`
- **clm-academic-045** (verified-single)
  - Volpini, Raad, Gamba, Riccitelli. *Structured Linked Data as a Memory Layer for Agent-Orchestrated Retrieval*. arXiv (preprint), 2026-03-11. <https://arxiv.org/abs/2603.10700> (accessed 2026-11-30). `src-academic-linked-data`
- **clm-academic-049** (verified-single)
  - Bouchaud, Ramaciotti. *Web Crawler Restrictions, AI Training Datasets & Political Biases*. arXiv (preprint), 2025-10-10. <https://arxiv.org/abs/2510.09031> (accessed 2026-11-30). `src-academic-crawler-politics`
- **clm-academic-051** (verified-single)
  - Kim, Bock, Luo, Liswood et al. *Scrapers selectively respect robots.txt directives: evidence from a large-scale empirical study*. arXiv (venue not verified in this session), 2025-05-27. <https://arxiv.org/abs/2505.21733> (accessed 2026-11-30). `src-academic-scrapers-robots`
- **clm-academic-053** (verified-single)
  - Zhan, Liang, Ying, Kang. *InjecAgent: Benchmarking Indirect Prompt Injections in Tool-Integrated Large Language Model Agents*. arXiv (ACL 2024 Findings per arXiv comment), 2024-03-05. <https://arxiv.org/abs/2403.02691> (accessed 2026-11-30). `src-academic-injecagent`
- **clm-academic-055** (verified-single)
  - Liao, Mo, Xu, Kang et al. *EIA: Environmental Injection Attack on Generalist Web Agents for Privacy Leakage*. arXiv (ICLR 2025 per arXiv comment), 2024-09-17. <https://arxiv.org/abs/2409.11295> (accessed 2026-11-30). `src-academic-eia`
- **clm-academic-056** (verified-single)
  - Chaikin, Sahib. *Agentic Browser Security: Indirect Prompt Injection in Perplexity Comet*. Brave, 2025-08-20. <https://brave.com/blog/comet-prompt-injection/> (accessed 2026-11-30). `src-academic-brave-comet`
- **clm-academic-059** (company-claim)
  - *Piloting Claude in Chrome*. Anthropic, 2025-08-25. <https://claude.com/resources/articles/claude-for-chrome> (accessed 2026-11-30). `src-academic-anthropic-chrome`
- **clm-academic-060** (company-claim)
  - *Mitigating the risk of prompt injections in browser use*. Anthropic, 2025-11-24. <https://www.anthropic.com/research/prompt-injection-defenses> (accessed 2026-11-30). `src-academic-anthropic-pi`
- **clm-academic-061** (company-claim)
  - *Continuously hardening ChatGPT Atlas against prompt injection*. OpenAI, 2025-12-22. <https://openai.com/index/hardening-atlas-against-prompt-injection> (accessed 2026-11-30). `src-academic-openai-atlas`
- **clm-academic-062** (verified-single)
  - South, Marro, Hardjono, Mahari et al. *Authenticated Delegation and Authorized AI Agents*. arXiv (preprint), 2025-01-16. <https://arxiv.org/abs/2501.09674> (accessed 2026-11-30). `src-academic-auth-delegation`
- **clm-academic-066** (verified-single)
  - Huang, Narajala, Yeoh, Ross et al. *A Novel Zero-Trust Identity Framework for Agentic AI*. arXiv (preprint), 2025-05-25. <https://arxiv.org/abs/2505.19301> (accessed 2026-11-30). `src-academic-zero-trust-id`
- **clm-academic-068** (verified-single)
  - Shahidi, Rusak, Manning, Fradkin, Horton. *The Coasean Singularity? Demand, Supply, and Market Design with AI Agents (NBER Working Paper 34468, doi:10.3386/w34468)*. National Bureau of Economic Research, 2025-11. <https://www.nber.org/papers/w34468> (accessed 2026-11-30). `src-academic-coasean`
- **clm-academic-069** (verified-single)
  - Rothschild, Mobius, Hofman, Dillon et al. (Microsoft Research). *The Agentic Economy*. arXiv (preprint), 2025-05-21. <https://arxiv.org/abs/2505.15799> (accessed 2026-11-30). `src-academic-agentic-economy`
- **clm-ai-platforms-001** (verified-single)
  - *Introducing ChatGPT agent: bridging research and action*. OpenAI, 2025-07-17. <https://openai.com/index/introducing-chatgpt-agent/> (accessed 2026-11-30). `src-ai-platforms-openai-agent`
- **clm-ai-platforms-002** (company-claim)
  - *Introducing ChatGPT agent: bridging research and action*. OpenAI, 2025-07-17. <https://openai.com/index/introducing-chatgpt-agent/> (accessed 2026-11-30). `src-ai-platforms-openai-agent`
- **clm-ai-platforms-003** (verified-single)
  - *Buy it in ChatGPT: Instant Checkout and the Agentic Commerce Protocol*. OpenAI, 2025-09-29. <https://openai.com/index/buy-it-in-chatgpt/> (accessed 2026-11-30). `src-ai-platforms-openai-instant-checkout`
- **clm-ai-platforms-023** (verified-single)
  - *Claude in Chrome is generally available*. Anthropic, 2026-08-26. <https://claude.com/blog/claude-in-chrome-generally-available> (accessed 2026-11-30). `src-ai-platforms-claude-chrome-ga`
- **clm-ai-platforms-034** (verified-single)
  - *A new era of intelligence with Gemini 3 in the Gemini app*. Google, 2025-11-18. <https://blog.google/products/gemini/gemini-3-gemini-app/> (accessed 2026-11-30). `src-ai-platforms-google-gemini-agent`
- **clm-ai-platforms-036** (verified-single)
  - *About the Universal Commerce Protocol (UCP) and UCP-powered checkout feature on Google (Merchant Center Help)*. Google, n.d. <https://support.google.com/merchants/answer/16837055?hl=en> (accessed 2026-11-30). `src-ai-platforms-google-ucp-merchant-help`
  - *Getting started with Universal Commerce Protocol on Google*. Google, n.d. <https://developers.google.com/merchant/ucp> (accessed 2026-11-30). `src-ai-platforms-google-ucp-dev`
- **clm-ai-platforms-037** (verified-multiple)
  - *Chrome Gemini auto browse: AI agent shops and books for you*. 365i Web Design, 2026-01-30. <https://www.365iwebdesign.co.uk/news/2026/01/30/chrome-gemini-auto-browse-agent-uk-websites/> (accessed 2026-11-30). `src-ai-platforms-365i-auto-browse`
  - *Chrome auto browse lets AI agents book travel and fill forms alone*. PPC Land, 2026-07-14. <https://ppc.land/chrome-auto-browse-lets-ai-agents-book-travel-and-fill-forms-alone/> (accessed 2026-11-30). `src-ai-platforms-ppc-auto-browse`
- **clm-ai-platforms-048** (verified-single)
  - *Microsoft launches checkout inside Copilot as AI commerce battle intensifies*. PPC Land, 2026-01-10. <https://ppc.land/microsoft-launches-checkout-inside-copilot-as-ai-commerce-battle-intensifies/> (accessed 2026-11-30). `src-ai-platforms-ppc-copilot-checkout`
- **clm-ai-platforms-052** (verified-single)
  - *Introducing Comet: browse at the speed of thought*. Perplexity, 2025-07-09. <https://www.perplexity.ai/hub/blog/introducing-comet> (accessed 2026-11-30). `src-ai-platforms-perplexity-comet-launch`
  - *Comet is now available to everyone worldwide*. Perplexity, 2025-10-02. <https://www.perplexity.ai/hub/blog/comet-is-now-available-to-everyone-worldwide> (accessed 2026-11-30). `src-ai-platforms-perplexity-comet-free`
- **clm-ai-platforms-054** (company-claim)
  - *Bullying is not innovation*. Perplexity, 2025-11-04. <https://www.perplexity.ai/hub/blog/bullying-is-not-innovation> (accessed 2026-11-30). `src-ai-platforms-perplexity-bullying`
- **clm-ai-platforms-055** (verified-multiple)
  - *Amazon wins court order to block Perplexity's AI shopping agent*. CNBC, 2026-03-10. <https://www.cnbc.com/2026/03/10/amazon-wins-court-order-to-block-perplexitys-ai-shopping-agent.html> (accessed 2026-11-30). `src-ai-platforms-cnbc-amazon-injunction`
  - *Judge blocks Perplexity's AI bot from shopping on Amazon in early test of agentic commerce*. GeekWire, 2026-03-10. <https://www.geekwire.com/2026/judge-blocks-perplexitys-ai-bot-from-shopping-on-amazon-in-early-test-of-agentic-commerce/> (accessed 2026-11-30). `src-ai-platforms-geekwire-injunction`
- **clm-ai-platforms-057** (verified-multiple)
  - *Amazon.com Services, LLC v. Perplexity AI, Inc., No. 26-1444 (9th Cir. 4 August 2026), opinion*. US Court of Appeals for the Ninth Circuit, 2026-08-04. <https://cdn.ca9.uscourts.gov/datastore/opinions/2026/08/04/26-1444.pdf> (accessed 2026-11-30). `src-ai-platforms-ca9-opinion`
  - *Ninth Circuit holds human user, not developer of AI agent, responsible for websites accessed*. Troutman Pepper Locke (law firm blog), 2026-08-21. <https://www.troutmanprivacy.com/2026/08/ninth-circuit-holds-human-user-not-developer-of-ai-agent-responsible-for-websites-accessed/> (accessed 2026-11-30). `src-ai-platforms-troutman-ca9`
- **clm-ai-platforms-060** (verified-single)
  - *Meet Alexa for Shopping, your personalised AI assistant on Amazon*. Amazon UK, 2026-11-11. <https://www.aboutamazon.co.uk/news/retail/meet-alexa-for-shopping-your-personalised-ai-assistant-on-amazon> (accessed 2026-11-30). `src-ai-platforms-amazon-alexa-shopping-uk`
- **clm-ai-platforms-061** (verified-single)
  - *www.amazon.com robots.txt*. Amazon, n.d. <https://www.amazon.com/robots.txt> (accessed 2026-11-30). `src-ai-platforms-robots-amazon-com`
  - *www.amazon.co.uk robots.txt*. Amazon, n.d. <https://www.amazon.co.uk/robots.txt> (accessed 2026-11-30). `src-ai-platforms-robots-amazon-uk`
- **clm-ai-platforms-065** (verified-multiple)
  - *Power product discovery in ChatGPT (merchants page)*. OpenAI, n.d. <https://chatgpt.com/merchants/> (accessed 2026-11-30). `src-ai-platforms-openai-merchants`
  - *About the Universal Commerce Protocol (UCP) and UCP-powered checkout feature on Google (Merchant Center Help)*. Google, n.d. <https://support.google.com/merchants/answer/16837055?hl=en> (accessed 2026-11-30). `src-ai-platforms-google-ucp-merchant-help`
  - *Microsoft launches checkout inside Copilot as AI commerce battle intensifies*. PPC Land, 2026-01-10. <https://ppc.land/microsoft-launches-checkout-inside-copilot-as-ai-commerce-battle-intensifies/> (accessed 2026-11-30). `src-ai-platforms-ppc-copilot-checkout`
  - *Perplexity Selects PayPal to Power Agentic Commerce*. PayPal, 2025-05-14. <https://newsroom.paypal-corp.com/2025-05-14-Perplexity-Selects-PayPal-to-Power-Agentic-Commerce> (accessed 2026-11-30). `src-ai-platforms-paypal-perplexity`
- **clm-ati-discover-001** (verified-single)
  - *IETF Datatracker API: Internet-Drafts whose name contains 'agent' (402 results)*. IETF, n.d. <https://datatracker.ietf.org/api/v1/doc/document/?name__contains=agent&type=draft&limit=200&format=json> (accessed 2026-11-30). `src-ati-discover-ietf-agent-drafts-api`
- **clm-ati-discover-012** (company-claim)
  - *What are agent identities? (Microsoft Entra Agent ID)*. Microsoft, 2026-11-05. <https://learn.microsoft.com/en-us/entra/agent-id/what-are-agent-identities> (accessed 2026-11-30). `src-ati-discover-entra-agent-identities`
- **clm-ati-discover-014** (verified-single)
  - *erc-8004/erc-8004-contracts (registry contracts and deployment addresses)*. ERC-8004 team, 2025-10-08. <https://github.com/erc-8004/erc-8004-contracts> (accessed 2026-11-30). `src-ati-discover-erc8004-contracts-repo`
- **clm-ati-discover-022** (verified-single)
  - *decentralized-identity/kya-os-mcp (KYA-OS reference implementation and SPEC.md)*. Decentralized Identity Foundation, 2026-03-10. <https://github.com/decentralized-identity/kya-os-mcp> (accessed 2026-11-30). `src-ati-discover-kya-os-repo`
- **clm-ati-history-026** (verified-multiple)
  - Neil Kumaran. *New Gmail protections for a safer, less spammy inbox*. Google, 2023-10-03. <https://blog.google/products/gmail/gmail-security-authentication-spam-protection/> (accessed 2026-11-30). `src-ati-history-gmail-2023`
  - *Email sender guidelines (Google Workspace Admin Help)*. Google, n.d. <https://support.google.com/a/answer/81126?hl=en> (accessed 2026-11-30). `src-ati-history-google-sender-guidelines`
  - *Sender Best Practices (Yahoo Sender Hub)*. Yahoo, n.d. <https://senders.yahooinc.com/best-practices/> (accessed 2026-11-30). `src-ati-history-yahoo-sender`
- **clm-ati-history-027** (verified-multiple)
  - *Email sender guidelines (Google Workspace Admin Help)*. Google, n.d. <https://support.google.com/a/answer/81126?hl=en> (accessed 2026-11-30). `src-ati-history-google-sender-guidelines`
  - *Sender Best Practices (Yahoo Sender Hub)*. Yahoo, n.d. <https://senders.yahooinc.com/best-practices/> (accessed 2026-11-30). `src-ati-history-yahoo-sender`
- **clm-ati-history-048** (unverified)
  - Emily Schechter. *A secure web is here to stay*. Chromium Blog (Google), 2018-02-08. <https://blog.chromium.org/2018/02/a-secure-web-is-here-to-stay.html> (accessed 2026-11-30). `src-ati-history-chromium-not-secure`
  - *Certificate Transparency Enforcement in Google Chrome (ct-policy group notice)*. Google Chrome (ct-policy mailing list), 2018-02. <https://groups.google.com/a/chromium.org/g/ct-policy/c/wHILiYf31DE> (accessed 2026-11-30). `src-ati-history-chrome-ct-2018`
  - Neil Kumaran. *New Gmail protections for a safer, less spammy inbox*. Google, 2023-10-03. <https://blog.google/products/gmail/gmail-security-authentication-spam-protection/> (accessed 2026-11-30). `src-ati-history-gmail-2023`
  - *Deadline extension for Strong Customer Authentication*. Financial Conduct Authority, 2021-05-20. <https://www.fca.org.uk/news/statements/deadline-extension-strong-customer-authentication> (accessed 2026-11-30). `src-ati-history-fca-sca-2021`
- **clm-ati-history-049** (unverified)
  - *EV UI Moving to Page Info (Chromium security docs)*. Chromium project, 2019. <https://chromium.googlesource.com/chromium/src/+/HEAD/docs/security/ev-to-page-info.md> (accessed 2026-11-30). `src-ati-history-chromium-ev-page-info`
  - *BIMI FAQs for Senders and ESPs*. AuthIndicators Working Group (BIMI Group), n.d. <https://bimigroup.org/faqs-for-senders-esps/> (accessed 2026-11-30). `src-ati-history-bimi-faq`
- **clm-ati-payments-005** (verified-single)
  - *AP2 Security and Privacy Considerations, docs/ap2/security\_and\_privacy\_considerations.md*. Google (google-agentic-commerce organisation), 2026-04-28. <https://github.com/google-agentic-commerce/AP2/blob/main/docs/ap2/security_and_privacy_considerations.md> (accessed 2026-11-30). `src-ati-payments-ap2-security`
  - *google-agentic-commerce/AP2 repository*. GitHub, 2025-05-30. <https://github.com/google-agentic-commerce/AP2> (accessed 2026-11-30). `src-protocols-ap2-github`
- **clm-ati-payments-008** (verified-multiple)
  - *Visa Introduces Trusted Agent Protocol: An Ecosystem-Led Framework for AI Commerce*. Visa, 2025-10-14. <https://investor.visa.com/news/news-details/2025/Visa-Introduces-Trusted-Agent-Protocol-An-Ecosystem-Led-Framework-for-AI-Commerce/default.aspx> (accessed 2026-11-30). `src-protocols-visa-tap-press`
  - *Securing agentic commerce: helping AI Agents transact with Visa and Mastercard*. Cloudflare, 2025-10-24. <https://blog.cloudflare.com/secure-agentic-commerce/> (accessed 2026-11-30). `src-payments-cloudflare-agentic-2025`
- **clm-ati-payments-009** (verified-single)
  - *visa/trusted-agent-protocol (GitHub repository README)*. Visa, n.d. <https://github.com/visa/trusted-agent-protocol> (accessed 2026-11-30). `src-bot-access-visa-tap-github`
- **clm-ati-payments-014** (verified-single)
  - *Level 1 Agentic Commerce - Enable Agent Support with Minimal Changes (Mastercard Developers)*. Mastercard, n.d. <https://developer.mastercard.com/merchant-cloud/documentation/tutorials-and-guides/agentic-commerce-guide/21/index.md> (accessed 2026-11-30). `src-ati-payments-mastercard-level1-guide`
- **clm-ati-payments-015** (company-claim)
  - *Level 1 Agentic Commerce - Enable Agent Support with Minimal Changes (Mastercard Developers)*. Mastercard, n.d. <https://developer.mastercard.com/merchant-cloud/documentation/tutorials-and-guides/agentic-commerce-guide/21/index.md> (accessed 2026-11-30). `src-ati-payments-mastercard-level1-guide`
  - *The Rails for Agentic Commerce (Mastercard Developers, merchant-cloud tutorials)*. Mastercard, n.d. <https://developer.mastercard.com/merchant-cloud/documentation/tutorials-and-guides/ai-revolution/14/index.md> (accessed 2026-11-30). `src-ati-payments-mastercard-rails-guide`
- **clm-ati-payments-021** (verified-single)
  - *agent-intent/verifiable-intent repository (Verifiable Intent v0.1 draft spec and Python SDK)*. Verifiable Intent contributors (README: maintained by Mastercard), 2026-04-20. <https://github.com/agent-intent/verifiable-intent> (accessed 2026-11-30). `src-ati-payments-vi-repo`
- **clm-ati-payments-034** (verified-single)
  - *skyfire-xyz/draft-skyfire-oauth-kyapay-token repository (draft source)*. Skyfire Systems, 2026-11-16. <https://github.com/skyfire-xyz/draft-skyfire-oauth-kyapay-token> (accessed 2026-11-30). `src-ati-payments-kyapay-draft-repo`
- **clm-ati-payments-045** (company-claim)
  - *Level 1 Agentic Commerce - Enable Agent Support with Minimal Changes (Mastercard Developers)*. Mastercard, n.d. <https://developer.mastercard.com/merchant-cloud/documentation/tutorials-and-guides/agentic-commerce-guide/21/index.md> (accessed 2026-11-30). `src-ati-payments-mastercard-level1-guide`
- **clm-ati-proja-002** (verified-multiple)
  - E. Noss; M. E. Jeftovic. *draft-noss-jeftovic-groundmark-core (Groundmark Core), revision 01, IETF Datatracker*. IETF Datatracker (individual Internet-Draft), 2026-11-23. <https://datatracker.ietf.org/doc/draft-noss-jeftovic-groundmark-core/> (accessed 2026-11-30). `src-ati-proja-groundmark-core-draft`
  - *Groundmark/groundmark-protocol (drafts and proof-of-concept verifier), GitHub*. Groundmark (GitHub organisation), 2026-11-22. <https://github.com/Groundmark/groundmark-protocol> (accessed 2026-11-30). `src-ati-proja-groundmark-repo`
- **clm-ati-proja-012** (verified-single)
  - *agentnameservice/ans-spec: ANS specifications ANS-0 to ANS-6, API specs, PKI bundles, known registries*. Agent Name Service project (GitHub organisation), 2025-11-19. <https://github.com/agentnameservice/ans-spec> (accessed 2026-11-30). `src-ati-proja-ans-spec-repo`
- **clm-ati-proja-027** (verified-multiple)
  - *openagentidentityprotocol/agentidentityprotocol: AIP spec, conformance suite, docs, GitHub*. Open Agent Identity Protocol (GitHub organisation), 2026-01-20. <https://github.com/openagentidentityprotocol/agentidentityprotocol> (accessed 2026-11-30). `src-ati-proja-aip-oaip-repo`
  - *sunilp/aip: Agent Identity Protocol (Python and Rust), GitHub*. Independent author (GitHub), 2026-03-22. <https://github.com/sunilp/aip> (accessed 2026-11-30). `src-ati-proja-aip-prakash-repo`
  - *opena2a-standards/agent-identity-protocol (OpenA2A AIP spec), GitHub*. OpenA2A (GitHub organisation), 2026-03-23. <https://github.com/opena2a-standards/agent-identity-protocol> (accessed 2026-11-30). `src-ati-proja-aip-opena2a-repo`
  - A. Fane. *draft-fane-opena2a-aip (OpenA2A Agent Identity Protocol), IETF Datatracker*. IETF Datatracker (individual Internet-Draft), 2026-10-06. <https://datatracker.ietf.org/doc/draft-fane-opena2a-aip/> (accessed 2026-11-30). `src-ati-proja-aip-opena2a-draft`
- **clm-ati-proja-035** (verified-single)
  - *OpenBotAuth/openbotauth: registry, verifier, proxy, SDKs, WordPress plugin, GitHub*. OpenBotAuth (GitHub organisation), 2025-11-17. <https://github.com/OpenBotAuth/openbotauth> (accessed 2026-11-30). `src-ati-proja-oba-repo`
- **clm-ati-projb-015** (company-claim)
  - *OpenA2A homepage*. OpenA2A, n.d. <https://opena2a.org> (accessed 2026-11-30). `src-ati-projb-opena2a-site`
- **clm-ati-projb-027** (verified-single)
  - *@belticlabs npm packages (kya, kya-core, verifier, agent-signer, agent-risk-sdk, wizard): registry metadata and kya/kya-core/verifier 1.3.3 tarballs*. npm registry / Beltic, 2026-09-15. <https://www.npmjs.com/org/belticlabs> (accessed 2026-11-30). `src-ati-projb-beltic-npm`
- **clm-ati-standards-004** (verified-single)
  - T. Meunier; S. Major. *HTTP Message Signatures for automated traffic (draft-ietf-webbotauth-httpsig-protocol-01)*. IETF Web Bot Auth WG, 2026-10-29. <https://www.ietf.org/archive/id/draft-ietf-webbotauth-httpsig-protocol-01.txt> (accessed 2026-11-30). `src-ati-standards-draft-webbotauth-protocol-01`
- **clm-ati-standards-005** (company-claim)
  - *Web Bot Auth (Cloudflare bot verification docs)*. Cloudflare, 2026-10-08. <https://developers.cloudflare.com/bots/reference/bot-verification/web-bot-auth/> (accessed 2026-11-30). `src-community-cf-web-bot-auth-docs`
- **clm-ati-standards-010** (company-claim)
  - *Cloudflare Bots docs: Verified bots (the former 'Signed agents' URL redirects here)*. Cloudflare, 2026-11-12. <https://developers.cloudflare.com/bots/concepts/bot/verified-bots/> (accessed 2026-11-30). `src-ati-standards-cf-signed-agents-docs`
  - *Web Bot Auth (Cloudflare bot verification docs)*. Cloudflare, 2026-10-08. <https://developers.cloudflare.com/bots/reference/bot-verification/web-bot-auth/> (accessed 2026-11-30). `src-community-cf-web-bot-auth-docs`
- **clm-ati-standards-035** (unverified)
  - *Web Bot Auth (webbotauth) working group charter*. IETF, 2025-10-23. <https://datatracker.ietf.org/wg/webbotauth/about/> (accessed 2026-11-30). `src-protocols-ietf-webbotauth-wg`
  - P. Kasselman; J. Lombardo; Y. Rosomakho; B. Campbell; N. Steele; A. Parecki. *AI Identity Management System (draft-ietf-wimse-aims-01)*. IETF WIMSE WG, 2026-11-02. <https://www.ietf.org/archive/id/draft-ietf-wimse-aims-01.txt> (accessed 2026-11-30). `src-ati-standards-draft-wimse-aims-01`
  - *A2A Protocol specification (docs/specification.md section 8.4 Agent Card Signing; specification/a2a.proto) at commit 34a8c6a*. A2A Project (Linux Foundation), n.d. <https://github.com/a2aproject/A2A/blob/main/docs/specification.md> (accessed 2026-11-30). `src-ati-standards-a2a-spec`
  - *Model Context Protocol specification 2026-07-28, Basic \> Authorization (docs/specification/2026-07-28/basic/authorization/\*.mdx at commit 1f91d49)*. Model Context Protocol project, 2026-07-28. <https://github.com/modelcontextprotocol/modelcontextprotocol/tree/main/docs/specification/2026-07-28/basic/authorization> (accessed 2026-11-30). `src-ati-standards-mcp-auth-2026-07-28`
  - *Verifiable Credentials Data Model v2.0 (W3C Recommendation)*. W3C, 2025-05-15. <https://www.w3.org/TR/vc-data-model-2.0/> (accessed 2026-11-30). `src-ati-standards-w3c-vc2`
- **clm-ati-standards-036** (verified-single)
  - *IETF Datatracker API: group record for aipref (AI Preferences), state active*. IETF Datatracker, n.d. <https://datatracker.ietf.org/api/v1/group/group/?acronym=aipref&format=json> (accessed 2026-11-30). `src-ati-standards-dt-aipref-group`
  - *IETF Datatracker: draft-meunier-webbotauth-capacity-management-00 (individual submission, 15 Nov 2026)*. IETF Datatracker, n.d. <https://datatracker.ietf.org/doc/draft-meunier-webbotauth-capacity-management/doc.json> (accessed 2026-11-30). `src-ati-standards-dt-meunier-capacity`
  - *IETF Datatracker: draft-suresh-webbotauth-verification-outcome-00 (individual submission, 21 Nov 2026)*. IETF Datatracker, n.d. <https://datatracker.ietf.org/doc/draft-suresh-webbotauth-verification-outcome/doc.json> (accessed 2026-11-30). `src-ati-standards-dt-suresh-outcome`
- **clm-bot-access-005** (company-claim)
  - *Bad Bot Report 2026: Bot Traffic Stats & Trends*. Imperva (Thales), 2026. <https://www.imperva.com/bad-bot-report/> (accessed 2026-11-30). `src-bot-access-imperva-bbr-2026`
  - Tim Chang. *Bad Bot Report 2026: The Internet Is No Longer Human and It's Changing How Business Works*. Imperva (Thales), 2026-04-29. <https://www.imperva.com/blog/bad-bot-report-2026-bots-agentic-age/> (accessed 2026-11-30). `src-bot-access-imperva-blog-2026`
- **clm-bot-access-008** (company-claim)
  - *The 2026 State of AI Traffic & Cyberthreat Benchmark Report*. HUMAN Security, 2026. <https://www.humansecurity.com/wp-content/uploads/HUMAN_Report_2026-State-of-AI-Traffic-and-Cyberthreat-Benchmark.pdf> (accessed 2026-11-30). `src-bot-access-human-2026`
- **clm-bot-access-009** (verified-multiple)
  - *The 2026 State of AI Traffic & Cyberthreat Benchmark Report*. HUMAN Security, 2026. <https://www.humansecurity.com/wp-content/uploads/HUMAN_Report_2026-State-of-AI-Traffic-and-Cyberthreat-Benchmark.pdf> (accessed 2026-11-30). `src-bot-access-human-2026`
  - Thibault Meunier. *Forget IPs: using cryptography to verify bot and agent traffic*. Cloudflare, 2025-05-15. <https://blog.cloudflare.com/web-bot-auth/> (accessed 2026-11-30). `src-bot-access-cf-web-bot-auth`
  - Matthew Mathur; David King. *AI Bots in Q2 2025: Trends from Fastly's Threat Insights Report*. Fastly, 2025-08-19. <https://www.fastly.com/blog/ai-bots-q2-2025-trends-fastlys-threat-insights-report> (accessed 2026-11-30). `src-bot-access-fastly-q2-2025`
- **clm-bot-access-012** (company-claim)
  - *The 2026 State of AI Traffic & Cyberthreat Benchmark Report*. HUMAN Security, 2026. <https://www.humansecurity.com/wp-content/uploads/HUMAN_Report_2026-State-of-AI-Traffic-and-Cyberthreat-Benchmark.pdf> (accessed 2026-11-30). `src-bot-access-human-2026`
- **clm-bot-access-015** (company-claim)
  - Anamarija Pogorelec. *Nearly two-thirds of tested websites fail every bot test*. Help Net Security, 2026-09-23. <https://www.helpnetsecurity.com/2026/09/23/datadome-growing-bad-bot-traffic-report/> (accessed 2026-11-30). `src-bot-access-hns-datadome-2026-09`
- **clm-bot-access-016** (company-claim)
  - Anamarija Pogorelec. *Half the AI bot traffic hammering your website comes from Meta*. Help Net Security, 2026-10-19. <https://www.helpnetsecurity.com/2026/10/19/datadome-ai-agent-traffic-report/> (accessed 2026-11-30). `src-bot-access-hns-datadome-2026-10`
- **clm-bot-access-019** (company-claim)
  - *Akamai Research: Commerce Becomes the Epicenter for AI Bot Attacks and Agentic Fraud in 2026*. Akamai Technologies, 2026-07-15. <https://www.akamai.com/newsroom/press-release/akamai-research-commerce-becomes-the-epicenter-for-ai-bot-attacks-and-agentic-fraud-in-2026> (accessed 2026-11-30). `src-bot-access-akamai-soti-2026`
- **clm-bot-access-020** (company-claim)
  - *Akamai Research: Commerce Becomes the Epicenter for AI Bot Attacks and Agentic Fraud in 2026*. Akamai Technologies, 2026-07-15. <https://www.akamai.com/newsroom/press-release/akamai-research-commerce-becomes-the-epicenter-for-ai-bot-attacks-and-agentic-fraud-in-2026> (accessed 2026-11-30). `src-bot-access-akamai-soti-2026`
- **clm-bot-access-031** (verified-single)
  - *The 2025 Cloudflare Radar Year in Review: the rise of AI, post-quantum, and record-breaking DDoS attacks*. Cloudflare, 2025-12-15. <https://blog.cloudflare.com/radar-2025-year-in-review/> (accessed 2026-11-30). `src-bot-access-cf-yir-2025`
- **clm-bot-access-032** (verified-single)
  - *The 2025 Cloudflare Radar Year in Review: the rise of AI, post-quantum, and record-breaking DDoS attacks*. Cloudflare, 2025-12-15. <https://blog.cloudflare.com/radar-2025-year-in-review/> (accessed 2026-11-30). `src-bot-access-cf-yir-2025`
- **clm-bot-access-036** (verified-single)
  - *WG Action: Formed Web Bot Auth (webbotauth)*. IETF (IESG), 2025-10-23. <https://mailarchive.ietf.org/arch/msg/ietf-announce/4KzSkxT7SqWCtMKcksC5dh5J1Gs/> (accessed 2026-11-30). `src-bot-access-ietf-webbotauth-charter`
- **clm-bot-access-037** (verified-multiple)
  - *Web Bot Auth (webbotauth) working group documents*. IETF Datatracker, n.d. <https://datatracker.ietf.org/group/webbotauth/documents/> (accessed 2026-11-30). `src-bot-access-ietf-webbotauth-docs`
  - *HTTP Message Signatures for automated traffic (draft-ietf-webbotauth-httpsig-protocol)*. IETF, 2026-10-29. <https://datatracker.ietf.org/doc/draft-ietf-webbotauth-httpsig-protocol/> (accessed 2026-11-30). `src-bot-access-ietf-httpsig-protocol`
  - *WG Action: Formed Web Bot Auth (webbotauth)*. IETF (IESG), 2025-10-23. <https://mailarchive.ietf.org/arch/msg/ietf-announce/4KzSkxT7SqWCtMKcksC5dh5J1Gs/> (accessed 2026-11-30). `src-bot-access-ietf-webbotauth-charter`
- **clm-bot-access-039** (verified-multiple)
  - *ChatGPT agent allowlisting (OpenAI Help Center)*. OpenAI, n.d. <https://help.openai.com/en/articles/11845367-chatgpt-agent-allowlisting> (accessed 2026-11-30). `src-ai-platforms-openai-agent-allowlisting`
  - Reid Tatoris. *Perplexity is using stealth, undeclared crawlers to evade website no-crawl directives*. Cloudflare, 2025-08-04. <https://blog.cloudflare.com/perplexity-is-using-stealth-undeclared-crawlers-to-evade-website-no-crawl-directives/> (accessed 2026-11-30). `src-bot-access-cf-perplexity`
  - *The age of agents: cryptographically recognizing agent traffic*. Cloudflare, 2025-08-28. <https://blog.cloudflare.com/signed-agents/> (accessed 2026-11-30). `src-bot-access-cf-signed-agents`
- **clm-bot-access-040** (verified-single)
  - *Overview of OpenAI crawlers*. OpenAI, n.d. <https://developers.openai.com/api/docs/bots> (accessed 2026-11-30). `src-ai-platforms-openai-bots`
- **clm-bot-access-041** (verified-single)
  - *Google's user-triggered fetchers*. Google Search Central, n.d. <https://developers.google.com/search/docs/crawling-indexing/google-user-triggered-fetchers> (accessed 2026-11-30). `src-ai-platforms-google-fetchers`
- **clm-bot-access-042** (verified-single)
  - *Perplexity Crawlers*. Perplexity AI, n.d. <https://docs.perplexity.ai/guides/bots> (accessed 2026-11-30). `src-bot-access-perplexity-bots`
- **clm-bot-access-043** (company-claim)
  - *Does Anthropic crawl data from the web, and how can site owners block the crawler?*. Anthropic, n.d. <https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler> (accessed 2026-11-30). `src-ai-platforms-anthropic-crawlers`
- **clm-bot-access-044** (verified-multiple)
  - *Authenticate requests with Web Bot Auth (experimental)*. Google, 2026-10-13. <https://developers.google.com/crawling/docs/crawlers-fetchers/web-bot-auth> (accessed 2026-11-30). `src-bot-access-google-wba`
  - *Allow Google-Agent traffic*. Google, 2026-11-17. <https://developers.google.com/crawling/docs/crawlers-fetchers/allow-google-agent> (accessed 2026-11-30). `src-bot-access-google-agent-allow`
- **clm-bot-access-046** (verified-multiple)
  - M. Koster; G. Illyes; H. Zeller; L. Sassman. *RFC 9309: Robots Exclusion Protocol*. IETF / RFC Editor, 2022-09. <https://www.rfc-editor.org/rfc/rfc9309.html> (accessed 2026-11-30). `src-bot-access-rfc9309`
  - *The 2025 Cloudflare Radar Year in Review: the rise of AI, post-quantum, and record-breaking DDoS attacks*. Cloudflare, 2025-12-15. <https://blog.cloudflare.com/radar-2025-year-in-review/> (accessed 2026-11-30). `src-bot-access-cf-yir-2025`
- **clm-bot-access-049** (verified-single)
  - *SEO \| 2025 \| The Web Almanac by HTTP Archive*. HTTP Archive, 2026-01-15. <https://almanac.httparchive.org/en/2025/seo> (accessed 2026-11-30). `src-bot-access-almanac-2025-seo`
- **clm-bot-access-053** (verified-single)
  - *AI crawlers need to be more respectful*. Read the Docs, 2024-07-25. <https://about.readthedocs.com/blog/2024/07/ai-crawlers-abuse/> (accessed 2026-11-30). `src-bot-access-rtd-2024`
- **clm-bot-access-060** (verified-single)
  - *The Breaching of Limits on Ticket Sales Regulations 2018 (SI 2018/735)*. legislation.gov.uk (The National Archives), 2018-06-14. <https://www.legislation.gov.uk/uksi/2018/735/made> (accessed 2026-11-30). `src-bot-access-uk-ticket-regs-2018`
- **clm-bot-access-061** (verified-single)
  - *Global privacy authorities issue follow-up joint statement on data scraping after industry engagement*. Information Commissioner's Office, 2024-10-28. <https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2024/10/global-privacy-authorities-issue-follow-up-joint-statement-on-data-scraping-after-industry-engagement/> (accessed 2026-11-30). `src-bot-access-ico-scraping-2024`
- **clm-bot-access-063** (company-claim)
  - *Trusted Agent Protocol: Getting started*. Visa, n.d. <https://developer.visa.com/capabilities/trusted-agent-protocol> (accessed 2026-11-30). `src-bot-access-visa-tap-dev`
  - *visa/trusted-agent-protocol (GitHub repository README)*. Visa, n.d. <https://github.com/visa/trusted-agent-protocol> (accessed 2026-11-30). `src-bot-access-visa-tap-github`
- **clm-bot-access-065** (company-claim)
  - *Akamai Research: Commerce Becomes the Epicenter for AI Bot Attacks and Agentic Fraud in 2026*. Akamai Technologies, 2026-07-15. <https://www.akamai.com/newsroom/press-release/akamai-research-commerce-becomes-the-epicenter-for-ai-bot-attacks-and-agentic-fraud-in-2026> (accessed 2026-11-30). `src-bot-access-akamai-soti-2026`
- **clm-community-021** (anecdotal)
  - *HN comment: bought via Operator until Amazon blocked it*. Hacker News, 2025-07-17. <https://news.ycombinator.com/item?id=44596440> (accessed 2026-11-30). `src-community-hn-c-44596440`
- **clm-community-022** (anecdotal)
  - *HN comment: Operator v1 could not reach sites blocking data-centre IPs*. Hacker News, 2025-07-17. <https://news.ycombinator.com/item?id=44596363> (accessed 2026-11-30). `src-community-hn-c-44596363`
- **clm-community-024** (verified-multiple)
  - *Amazon Blocks Meta's Muse AI Agent From Shopping on Amazon.com Over Bot Access*. TechRepublic, 2026-09-22. <https://www.techrepublic.com/article/news-amazon-blocks-meta-muse/> (accessed 2026-11-30). `src-community-techrepublic-muse`
  - Slobodan Manic. *Amazon blocked Meta's Muse and robots.txt had nothing to say*. Search Engine Journal, 2026-09-29. <https://www.searchenginejournal.com/amazon-blocked-metas-muse-and-robots-txt-had-nothing-to-say/590494/> (accessed 2026-11-30). `src-community-sej-muse-robots`
  - *Amazon Blocks Meta Muse Using Standards It Ignores for Its Own Shopping Agent*. Tech Times, 2026-09-23. <https://www.techtimes.com/articles/327940/20260923/amazon-blocks-meta-muse-using-standards-it-ignores-its-own-shopping-agent.htm> (accessed 2026-11-30). `src-community-techtimes-muse-buyforme`
- **clm-community-025** (verified-multiple)
  - *Amazon Blocks Meta's Muse AI Agent From Shopping on Amazon.com Over Bot Access*. TechRepublic, 2026-09-22. <https://www.techrepublic.com/article/news-amazon-blocks-meta-muse/> (accessed 2026-11-30). `src-community-techrepublic-muse`
  - Slobodan Manic. *Amazon blocked Meta's Muse and robots.txt had nothing to say*. Search Engine Journal, 2026-09-29. <https://www.searchenginejournal.com/amazon-blocked-metas-muse-and-robots-txt-had-nothing-to-say/590494/> (accessed 2026-11-30). `src-community-sej-muse-robots`
- **clm-community-028** (verified-multiple)
  - *Amazon Blocks Meta Muse Using Standards It Ignores for Its Own Shopping Agent*. Tech Times, 2026-09-23. <https://www.techtimes.com/articles/327940/20260923/amazon-blocks-meta-muse-using-standards-it-ignores-its-own-shopping-agent.htm> (accessed 2026-11-30). `src-community-techtimes-muse-buyforme`
  - *Brands are upset that Buy for Me is featuring their products on Amazon without permission*. Modern Retail, 2026-01-06. <https://www.modernretail.co/technology/brands-are-upset-that-buy-for-me-is-featuring-their-products-on-amazon-without-permission/> (accessed 2026-11-30). `src-community-modernretail-buyforme`
  - *HN comment: Amazon double standard on Buy for Me vs Comet*. Hacker News, 2026-01-11. <https://news.ycombinator.com/item?id=46573118> (accessed 2026-11-30). `src-community-hn-c-46573118`
- **clm-community-058** (verified-single)
  - George Nott. *OpenAI launches ChatGPT Agent that can complete online grocery shops*. The Grocer, 2025-07-24. <https://www.thegrocer.co.uk/news/openai-launches-chatgpt-agent-that-can-complete-online-grocery-shops/707355.article> (accessed 2026-11-30). `src-community-grocer-agent`
- **clm-community-067** (verified-single)
  - Mia Sato. *Why your Amazon order confirmation emails have become so unhelpful*. The Verge, 2026-08-11. <https://www.theverge.com/ai-artificial-intelligence/977733/amazon-order-emails-google-gmail-ai-agents-data> (accessed 2026-11-30). `src-community-verge-amazon-emails`
- **clm-economics-001** (verified-single)
  - *McKinsey forecasts up to $5 trillion in agentic commerce sales by 2030*. Digital Commerce 360, 2025-10-20. <https://www.digitalcommerce360.com/2025/10/20/mckinsey-forecast-5-trillion-agentic-commerce-sales-2030/> (accessed 2026-11-30). `src-economics-dc360-mck-2025`
  - *The agentic commerce opportunity: How AI agents are ushering in a new era for consumers and merchants*. McKinsey & Company, 2025-10. <https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-agentic-commerce-opportunity-how-ai-agents-are-ushering-in-a-new-era-for-consumers-and-merchants> (accessed 2026-11-30; not verified). `src-economics-mck-agentic-2025`
- **clm-economics-003** (verified-multiple)
  - *Here Come the Shopping Bots*. Morgan Stanley Research, 2025-12-08. <https://www.morganstanley.com/insights/articles/agentic-commerce-market-impact-outlook> (accessed 2026-11-30). `src-economics-ms-shopbots-2025`
  - *Morgan Stanley: AI 'agentic shoppers' could drive $385 billion in online sales*. Digital Commerce 360, 2025-12-09. <https://www.digitalcommerce360.com/2025/12/09/morgan-stanley-ai-agentic-shoppers-385-billion-online-sales/> (accessed 2026-11-30). `src-economics-dc360-ms-2025`
- **clm-economics-007** (verified-single)
  - *How AI Agents Could Disrupt Consumer Industries*. Morgan Stanley Research, 2026-11-09. <https://www.morganstanley.com/insights/articles/agentic-commerce-ai-agents-30-trillion-consumer-spending> (accessed 2026-11-30). `src-economics-ms-30t-2026`
- **clm-economics-013** (verified-single)
  - *Agentic AI poised to disrupt retail, even with 50% of consumers cautious of fully autonomous purchases (press release)*. Bain & Company, 2025-11-13. <https://www.bain.com/about/media-center/press-releases/20252/agentic-ai-poised-to-disrupt-retail-even-with-50-of-consumers-cautious-of-fully-autonomous-purchasesbain--company/> (accessed 2026-11-30). `src-economics-bain-2025`
- **clm-economics-014** (verified-single)
  - *Agentic AI poised to disrupt retail, even with 50% of consumers cautious of fully autonomous purchases (press release)*. Bain & Company, 2025-11-13. <https://www.bain.com/about/media-center/press-releases/20252/agentic-ai-poised-to-disrupt-retail-even-with-50-of-consumers-cautious-of-fully-autonomous-purchasesbain--company/> (accessed 2026-11-30). `src-economics-bain-2025`
- **clm-economics-016** (verified-single)
  - *Traditional Search Forecast To Fall 25% By 2026: Gartner*. MediaPost, 2024-02-19. <https://www.mediapost.com/research/article/393629/traditional-search-forecast-to-fall-25-by-2026-g.html> (accessed 2026-11-30). `src-economics-mediapost-gartner-2024`
  - *Gartner Predicts Search Engine Volume Will Drop 25% by 2026, Due to AI Chatbots and Other Virtual Agents*. Gartner, 2024-02-19. <https://www.gartner.com/en/newsroom/press-releases/2024-02-19-gartner-predicts-search-engine-volume-will-drop-25-percent-by-2026-due-to-ai-chatbots-and-other-virtual-agents> (accessed 2026-11-30; not verified). `src-economics-gartner-search-2024`
- **clm-economics-021** (verified-single)
  - *Predictions 2027: Digital Commerce Enters Its Post-Click Era*. Forrester, 2026-10-23. <https://forrester.com/blogs/predictions-2027-digital-commerce-enters-its-post-click-era> (accessed 2026-11-30). `src-economics-forrester-p27-2026`
- **clm-economics-023** (company-claim)
  - *AI-first holiday: Salesforce Consumer Shopping survey (US, UK, Canada, Australia)*. Salesforce, 2026-11-12. <https://www.salesforce.com/news/stories/ai-first-holiday/> (accessed 2026-11-30). `src-economics-sf-aifirst-2026`
  - *Salesforce Cyber Week 2026 predictions (AI to influence $75.8B)*. Salesforce, 2026-11-19. <https://www.salesforce.com/news/stories/cyber-week-ai-sales-2026/> (accessed 2026-11-30). `src-economics-sf-cw26-pred`
- **clm-economics-025** (company-claim)
  - *Salesforce Cyber Week 2026 predictions (AI to influence $75.8B)*. Salesforce, 2026-11-19. <https://www.salesforce.com/news/stories/cyber-week-ai-sales-2026/> (accessed 2026-11-30). `src-economics-sf-cw26-pred`
  - *AI-first holiday: Salesforce Consumer Shopping survey (US, UK, Canada, Australia)*. Salesforce, 2026-11-12. <https://www.salesforce.com/news/stories/ai-first-holiday/> (accessed 2026-11-30). `src-economics-sf-aifirst-2026`
- **clm-economics-026** (company-claim)
  - *Beyond Browsing: How AI Agents Are Rewriting the Rules of Cyber Week Shopping in ANZ*. Salesforce, 2026-11-25. <https://www.salesforce.com/au/news/stories/cyber-week-ai-sales-australia-newzealand-2026/> (accessed 2026-11-30). `src-economics-sf-anz-2026`
- **clm-economics-028** (verified-single)
  - *Salesforce Data: Amid Record-Breaking Cyber Week, AI Agents Expected to Influence $73B in Sales*. Salesforce, 2025-11-20. <https://www.salesforce.com/news/stories/2025-cyber-week-predictions/> (accessed 2026-11-30). `src-economics-sf-cw25-pred`
  - *Salesforce Data: AI and Agents Propel Cyber Week to Record $336.6B in Global Spend*. Salesforce, 2025-12-05. <https://www.salesforce.com/news/press-releases/2025/12/05/cyber-week-ai-agents-sales/> (accessed 2026-11-30). `src-economics-sf-cw25-results`
- **clm-economics-032** (company-claim)
  - *Who Won Black Friday Conversions? AI in a Landslide*. CMSWire, 2026-11-28. <https://www.cmswire.com/digital-experience/who-won-black-friday-conversions-ai-in-a-landslide/> (accessed 2026-11-30). `src-economics-cmswire-bf-2026`
  - *US Black Friday online spend rises 11% to a new high of $13.1 billion (Reuters, syndicated)*. Reuters (via WHBL), 2026-11-28. <https://whbl.com/2026/11/28/black-friday-online-shopping-rises-to-13-1-billion-in-the-us-adobe-analytics-data-shows/> (accessed 2026-11-30). `src-economics-reuters-bf-2026`
- **clm-economics-034** (verified-single)
  - *Do people click on links in Google AI summaries?*. Pew Research Center, 2025-07-22. <https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/> (accessed 2026-11-30). `src-bot-access-pew-2025`
- **clm-economics-038** (verified-single)
  - Ryan Law. *Update: AI Overviews Reduce Clicks by 58%*. Ahrefs, 2026-02-04. <https://ahrefs.com/blog/ai-overviews-reduce-clicks-update/> (accessed 2026-11-30). `src-economics-ahrefs-aio-2026`
- **clm-economics-041** (verified-single)
  - *In Graphic Detail: AI platforms are driving more traffic, but not enough to offset 'zero-click' search*. Digiday, 2025-07-10. <https://digiday.com/media/in-graphic-detail-ai-platforms-are-driving-more-traffic-but-not-enough-to-offset-zero-click-search/> (accessed 2026-11-30). `src-economics-digiday-similarweb-2025`
- **clm-economics-044** (verified-single)
  - *Adults' Media Use and Attitudes Report 2026*. Ofcom, 2026-04-02. <https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/media-literacy-research/adults/adults-media-use-and-attitudes-2026/adults-media-use-and-attitudes-2026-report.pdf> (accessed 2026-11-30). `src-economics-ofcom-amu-2026`
- **clm-economics-045** (verified-single)
  - *Internet sales as a percentage of total retail sales (ratio) (%), series J4MC, dataset DRSI*. Office for National Statistics, 2026-11-20. <https://www.ons.gov.uk/businessindustryandtrade/retailindustry/timeseries/j4mc/drsi> (accessed 2026-11-30). `src-economics-ons-j4mc`
- **clm-economics-046** (verified-single)
  - *Internet sales as a percentage of total retail sales (ratio) (%), series J4MC, dataset DRSI*. Office for National Statistics, 2026-11-20. <https://www.ons.gov.uk/businessindustryandtrade/retailindustry/timeseries/j4mc/drsi> (accessed 2026-11-30). `src-economics-ons-j4mc`
- **clm-economics-047** (verified-single)
  - *CMA confirms Google has strategic market status in search services*. Competition and Markets Authority, 2025-10-10. <https://www.gov.uk/government/news/cma-confirms-google-has-strategic-market-status-in-search-services> (accessed 2026-11-30). `src-economics-cma-sms-2025`
- **clm-economics-048** (verified-single)
  - *Communications Market Report 2018 (narrative report)*. Ofcom, 2018-08-02. <https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/multi-sector/cmr/cmr2018/cmr-2018-narrative-report.pdf> (accessed 2026-11-30). `src-economics-ofcom-cmr-2018`
  - *Adults' Media Use and Attitudes Report 2026*. Ofcom, 2026-04-02. <https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/media-literacy-research/adults/adults-media-use-and-attitudes-2026/adults-media-use-and-attitudes-2026-report.pdf> (accessed 2026-11-30). `src-economics-ofcom-amu-2026`
- **clm-economics-049** (verified-multiple)
  - *Finding more mobile-friendly search results*. Google Search Central Blog, 2015-02-26. <https://developers.google.com/search/blog/2015/02/finding-more-mobile-friendly-search> (accessed 2026-11-30). `src-economics-google-mobile-feb-2015`
  - *Rolling out the mobile-friendly update*. Google Search Central Blog, 2015-04-21. <https://developers.google.com/search/blog/2015/04/rolling-out-mobile-friendly-update> (accessed 2026-11-30). `src-economics-google-mobile-apr-2015`
- **clm-economics-050** (company-claim)
  - *Building for the next moment (Inside AdWords)*. Google, 2015-05-05. <https://adwords.googleblog.com/2015/05/building-for-next-moment.html> (accessed 2026-11-30). `src-economics-google-ads-mobile-2015`
- **clm-economics-051** (company-claim)
  - *Adobe: Holiday Shopping Season Drove a Record $257.8 Billion Online with Consumers Embracing Generative AI Tools (press release PDF)*. Adobe, 2026-01-07. <https://news.adobe.com/news/downloads/pdfs/2026/01/010726-2025-holiday-shopping-season.pdf> (accessed 2026-11-30). `src-economics-adobe-holiday-2025`
- **clm-economics-055** (verified-multiple)
  - *Here Come the Shopping Bots*. Morgan Stanley Research, 2025-12-08. <https://www.morganstanley.com/insights/articles/agentic-commerce-market-impact-outlook> (accessed 2026-11-30). `src-economics-ms-shopbots-2025`
  - Inderpreet Batra; Rohan Panjwani; Neema Aggarwal; Ankit Mathur; Alexandria Donohue. *Agentic Commerce: Shopping and Payments Re-(AI)magined (white paper)*. Boston Consulting Group, 2025-09. <https://media-publications.bcg.com/Agentic-Commerce.pdf> (accessed 2026-11-30). `src-economics-bcg-2025`
  - *McKinsey forecasts up to $5 trillion in agentic commerce sales by 2030*. Digital Commerce 360, 2025-10-20. <https://www.digitalcommerce360.com/2025/10/20/mckinsey-forecast-5-trillion-agentic-commerce-sales-2030/> (accessed 2026-11-30). `src-economics-dc360-mck-2025`
- **clm-gap-blocking-census-002** (verified-single)
  - *Marks & Spencer robots.txt*. Marks & Spencer, n.d. <https://www.marksandspencer.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-marksandspencer`
  - *John Lewis robots.txt*. John Lewis, n.d. <https://www.johnlewis.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-johnlewis`
  - *Boots robots.txt*. Boots, n.d. <https://www.boots.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-boots`
  - *Next robots.txt (Internet Archive snapshot 2026-05-01)*. Next, 2026-05-01. <https://web.archive.org/web/20260501020142id_/https://www.next.co.uk/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-next`
  - *Currys robots.txt (Internet Archive snapshot 2026-05-01)*. Currys, 2026-05-01. <https://web.archive.org/web/20260501053938id_/https://www.currys.co.uk/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-currys`
  - *B&Q robots.txt*. B&Q, n.d. <https://www.diy.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-diy`
  - *Screwfix robots.txt*. Screwfix, n.d. <https://www.screwfix.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-screwfix`
  - *Waitrose robots.txt (Internet Archive snapshot 2026-05-01)*. Waitrose, 2026-05-01. <https://web.archive.org/web/20260501080734id_/https://www.waitrose.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-waitrose`
  - *Iceland robots.txt*. Iceland, n.d. <https://www.iceland.co.uk/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-iceland`
  - *Very robots.txt (Internet Archive snapshot 2026-10-06)*. Very, 2026-10-06. <https://web.archive.org/web/20261006195528id_/https://www.very.co.uk/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-very`
  - *ASOS robots.txt (Internet Archive snapshot 2026-10-06)*. ASOS, 2026-10-06. <https://web.archive.org/web/20261006220319id_/https://www.asos.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-asos`
  - *Wayfair UK robots.txt*. Wayfair UK, n.d. <https://www.wayfair.co.uk/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-wayfair`
  - *Vinted UK robots.txt*. Vinted, n.d. <https://www.vinted.co.uk/robots.txt> (accessed 2026-11-30). `src-community-vinted-robots`
  - *Depop robots.txt (Internet Archive snapshot 2026-10-03)*. Depop, 2026-10-03. <https://web.archive.org/web/20261003043711id_/https://www.depop.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-depop`
  - *Gumtree robots.txt*. Gumtree, n.d. <https://www.gumtree.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-gumtree`
  - *OnBuy robots.txt*. OnBuy, n.d. <https://www.onbuy.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-onbuy`
  - *Just Eat UK robots.txt*. Just Eat UK, n.d. <https://www.just-eat.co.uk/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-just-eat`
  - *Deliveroo UK robots.txt*. Deliveroo UK, n.d. <https://deliveroo.co.uk/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-deliveroo`
  - *Trainline robots.txt*. Trainline, n.d. <https://www.thetrainline.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-thetrainline`
  - *Booking.com robots.txt*. Booking.com, n.d. <https://www.booking.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-booking`
  - *JD Sports robots.txt*. JD Sports, n.d. <https://www.jdsports.co.uk/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-jdsports`
  - *Sports Direct robots.txt*. Sports Direct, n.d. <https://www.sportsdirect.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-sportsdirect`
  - *Primark robots.txt (Internet Archive snapshot 2026-04-21)*. Primark, 2026-04-21. <https://web.archive.org/web/20260421205059id_/https://www.primark.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-primark`
  - *Superdrug robots.txt (Internet Archive snapshot 2026-05-01)*. Superdrug, 2026-05-01. <https://web.archive.org/web/20260501012033id_/https://www.superdrug.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-superdrug`
  - *Halfords robots.txt*. Halfords, n.d. <https://www.halfords.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-halfords`
  - *Wickes robots.txt*. Wickes, n.d. <https://www.wickes.co.uk/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-wickes`
  - *Dunelm robots.txt*. Dunelm, n.d. <https://www.dunelm.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-dunelm`
  - *AO robots.txt*. AO, n.d. <https://ao.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-ao`
  - *boohoo robots.txt*. boohoo, n.d. <https://www.boohoo.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-boohoo`
  - *Selfridges robots.txt*. Selfridges, n.d. <https://www.selfridges.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-selfridges`
  - *Harrods robots.txt (Internet Archive snapshot 2026-02-10)*. Harrods, 2026-02-10. <https://web.archive.org/web/20260210204140id_/https://www.harrods.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-harrods`
  - *IKEA robots.txt*. IKEA, n.d. <https://www.ikea.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-ikea`
  - *TK Maxx robots.txt (Internet Archive snapshot 2026-01-22)*. TK Maxx, 2026-01-22. <https://web.archive.org/web/20260122035339id_/https://www.tkmaxx.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-tkmaxx`
  - *Matalan robots.txt*. Matalan, n.d. <https://www.matalan.co.uk/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-matalan`
  - *New Look robots.txt*. New Look, n.d. <https://www.newlook.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-newlook`
  - *notonthehighstreet robots.txt*. notonthehighstreet, n.d. <https://www.notonthehighstreet.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-notonthehighstreet`
  - *Ticketmaster UK robots.txt*. Ticketmaster UK, n.d. <https://www.ticketmaster.co.uk/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-ticketmaster`
  - *Ryanair robots.txt*. Ryanair, n.d. <https://www.ryanair.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-ryanair`
  - *easyJet robots.txt*. easyJet, n.d. <https://www.easyjet.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-easyjet`
  - *Holland & Barrett robots.txt*. Holland & Barrett, n.d. <https://www.hollandandbarrett.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-hollandandbarrett`
  - *Rightmove robots.txt*. Rightmove, n.d. <https://www.rightmove.co.uk/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-rightmove`
  - *Auto Trader robots.txt*. Auto Trader, n.d. <https://www.autotrader.co.uk/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-autotrader`
  - *Moonpig robots.txt*. Moonpig, n.d. <https://www.moonpig.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-moonpig`
  - *Uber Eats robots.txt*. Uber Eats, n.d. <https://www.ubereats.com/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-ubereats`
  - *Zoopla robots.txt (Internet Archive snapshot 2026-05-01)*. Zoopla, 2026-05-01. <https://web.archive.org/web/20260501150553id_/https://www.zoopla.co.uk/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-robots-zoopla`
- **clm-gap-blocking-census-011** (verified-single)
  - *Currys homepage as served to an honest research client (HTTP 403 (Cloudflare)), observed 30 November 2026*. Currys, 2026-11-30. <https://www.currys.co.uk/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-currys`
  - *Very homepage as served to an honest research client (HTTP 403), observed 30 November 2026*. Very, 2026-11-30. <https://www.very.co.uk/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-very`
  - *Depop homepage as served to an honest research client (HTTP 403 (Cloudflare)), observed 30 November 2026*. Depop, 2026-11-30. <https://www.depop.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-depop`
  - *OnBuy homepage as served to an honest research client (HTTP 403 (Cloudflare)), observed 30 November 2026*. OnBuy, 2026-11-30. <https://www.onbuy.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-onbuy`
  - *Just Eat UK homepage as served to an honest research client (HTTP 403 (Cloudflare)), observed 30 November 2026*. Just Eat UK, 2026-11-30. <https://www.just-eat.co.uk/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-just-eat`
  - *Superdrug homepage as served to an honest research client (HTTP 403 (Akamai)), observed 30 November 2026*. Superdrug, 2026-11-30. <https://www.superdrug.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-superdrug`
  - *AO homepage as served to an honest research client (HTTP 403 (Cloudflare)), observed 30 November 2026*. AO, 2026-11-30. <https://ao.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-ao`
  - *Harrods homepage as served to an honest research client (HTTP 403 (Akamai)), observed 30 November 2026*. Harrods, 2026-11-30. <https://www.harrods.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-harrods`
  - *TK Maxx homepage as served to an honest research client (HTTP 403 (Akamai)), observed 30 November 2026*. TK Maxx, 2026-11-30. <https://www.tkmaxx.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-tkmaxx`
  - *easyJet homepage as served to an honest research client (HTTP 403 (Akamai)), observed 30 November 2026*. easyJet, 2026-11-30. <https://www.easyjet.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-easyjet`
  - *Zoopla homepage as served to an honest research client (HTTP 403 (Cloudflare)), observed 30 November 2026*. Zoopla, 2026-11-30. <https://www.zoopla.co.uk/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-zoopla`
  - *B&Q homepage as served to an honest research client (HTTP 503 (CloudFront)), observed 30 November 2026*. B&Q, 2026-11-30. <https://www.diy.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-diy`
  - *Boots homepage as served to an honest research client (interstitial challenge page), observed 30 November 2026*. Boots, 2026-11-30. <https://www.boots.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-boots`
  - *Booking.com homepage as served to an honest research client (HTTP 202 JavaScript challenge), observed 30 November 2026*. Booking.com, 2026-11-30. <https://www.booking.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-booking`
- **clm-gap-blocking-census-012** (verified-single)
  - *Currys homepage as served to an honest research client (HTTP 403 (Cloudflare)), observed 30 November 2026*. Currys, 2026-11-30. <https://www.currys.co.uk/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-currys`
  - *Very homepage as served to an honest research client (HTTP 403), observed 30 November 2026*. Very, 2026-11-30. <https://www.very.co.uk/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-very`
  - *Depop homepage as served to an honest research client (HTTP 403 (Cloudflare)), observed 30 November 2026*. Depop, 2026-11-30. <https://www.depop.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-depop`
  - *OnBuy homepage as served to an honest research client (HTTP 403 (Cloudflare)), observed 30 November 2026*. OnBuy, 2026-11-30. <https://www.onbuy.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-onbuy`
  - *Just Eat UK homepage as served to an honest research client (HTTP 403 (Cloudflare)), observed 30 November 2026*. Just Eat UK, 2026-11-30. <https://www.just-eat.co.uk/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-just-eat`
  - *Superdrug homepage as served to an honest research client (HTTP 403 (Akamai)), observed 30 November 2026*. Superdrug, 2026-11-30. <https://www.superdrug.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-superdrug`
  - *AO homepage as served to an honest research client (HTTP 403 (Cloudflare)), observed 30 November 2026*. AO, 2026-11-30. <https://ao.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-ao`
  - *Harrods homepage as served to an honest research client (HTTP 403 (Akamai)), observed 30 November 2026*. Harrods, 2026-11-30. <https://www.harrods.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-harrods`
  - *TK Maxx homepage as served to an honest research client (HTTP 403 (Akamai)), observed 30 November 2026*. TK Maxx, 2026-11-30. <https://www.tkmaxx.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-tkmaxx`
  - *easyJet homepage as served to an honest research client (HTTP 403 (Akamai)), observed 30 November 2026*. easyJet, 2026-11-30. <https://www.easyjet.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-easyjet`
  - *Zoopla homepage as served to an honest research client (HTTP 403 (Cloudflare)), observed 30 November 2026*. Zoopla, 2026-11-30. <https://www.zoopla.co.uk/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-zoopla`
  - *B&Q homepage as served to an honest research client (HTTP 503 (CloudFront)), observed 30 November 2026*. B&Q, 2026-11-30. <https://www.diy.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-diy`
  - *Boots homepage as served to an honest research client (interstitial challenge page), observed 30 November 2026*. Boots, 2026-11-30. <https://www.boots.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-boots`
  - *Booking.com homepage as served to an honest research client (HTTP 202 JavaScript challenge), observed 30 November 2026*. Booking.com, 2026-11-30. <https://www.booking.com/> (accessed 2026-11-30). `src-gap-blocking-census-obs-home-booking`
- **clm-gap-blocking-census-035** (company-claim)
  - *Amazon statement on Perplexity Comet*. Amazon, 2025-11-04. <https://www.aboutamazon.com/news/company-news/amazon-perplexity-comet-statement> (accessed 2026-11-30). `src-community-amazon-comet-statement`
- **clm-gap-blocking-census-036** (company-claim)
  - *Bullying is not innovation*. Perplexity, 2025-11-04. <https://www.perplexity.ai/hub/blog/bullying-is-not-innovation> (accessed 2026-11-30). `src-ai-platforms-perplexity-bullying`
- **clm-gap-blocking-census-037** (verified-single)
  - *AI Crawler and Agent access policies (Cloudflare docs, last updated 2 November 2026)*. Cloudflare, 2026-11-02. <https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/> (accessed 2026-11-30). `src-gap-blocking-census-cf-ai-policies`
- **clm-gap-blocking-census-044** (verified-multiple)
  - *Vinted UK robots.txt*. Vinted, n.d. <https://www.vinted.co.uk/robots.txt> (accessed 2026-11-30). `src-community-vinted-robots`
  - *Booking.com Customer Terms of Service (page marked updated 15 September 2025)*. Booking.com, 2025-09-15. <https://www.booking.com/content/terms.en-gb.html> (accessed 2026-11-30). `src-gap-blocking-census-booking-terms`
  - *shop.app robots.txt (Shopify robots policy)*. Shopify, n.d. <https://shop.app/robots.txt> (accessed 2026-11-30). `src-gap-blocking-census-shopapp-robots`
  - *Gumtree Terms of Use*. Gumtree, n.d. <https://www.gumtree.com/termsofuse> (accessed 2026-11-30). `src-gap-blocking-census-gumtree-terms`
  - *ASOS Terms and Conditions*. ASOS, n.d. <https://www.asos.com/terms-and-conditions/> (accessed 2026-11-30). `src-gap-blocking-census-asos-terms`
  - *Rightmove Terms of Use page (footer notice)*. Rightmove, n.d. <https://www.rightmove.co.uk/this-site/terms-of-use.html> (accessed 2026-11-30). `src-gap-blocking-census-rightmove-terms`
  - *Trainline Terms and Conditions (last updated 15 April 2026)*. Trainline, 2026-04-15. <https://www.thetrainline.com/terms> (accessed 2026-11-30). `src-gap-blocking-census-trainline-terms`
  - *Amazon statement on Perplexity Comet*. Amazon, 2025-11-04. <https://www.aboutamazon.com/news/company-news/amazon-perplexity-comet-statement> (accessed 2026-11-30). `src-community-amazon-comet-statement`
  - *Akamai Research: Commerce Becomes the Epicenter for AI Bot Attacks and Agentic Fraud in 2026*. Akamai Technologies, 2026-07-15. <https://www.akamai.com/newsroom/press-release/akamai-research-commerce-becomes-the-epicenter-for-ai-bot-attacks-and-agentic-fraud-in-2026> (accessed 2026-11-30). `src-bot-access-akamai-soti-2026`
  - *The Breaching of Limits on Ticket Sales Regulations 2018 (SI 2018/735)*. legislation.gov.uk (The National Archives), 2018-06-14. <https://www.legislation.gov.uk/uksi/2018/735/made> (accessed 2026-11-30). `src-bot-access-uk-ticket-regs-2018`
- **clm-gap-meta-apple-muse-009** (verified-multiple)
  - *Security and safety for AI agents: our approach with Muse*. Meta (muse.ai blog), 2026-09-08. <https://muse.ai/blog/security-and-safety-for-ai-agents-our-approach-with-muse> (accessed 2026-11-30). `src-gap-meta-apple-muse-muse-safety-blog`
  - *Muse security and privacy*. Meta (muse.ai), n.d. <https://muse.ai/security-and-privacy> (accessed 2026-11-30). `src-gap-meta-apple-muse-muse-security-privacy`
  - *Muse Now Available in the UK: Muse Does the Work, You Stay in Control*. Meta Newsroom (EMEA), 2026-11-23. <https://about.fb.com/news/2026/11/muse-now-available-in-the-uk-muse-does-the-work-you-stay-in-control/> (accessed 2026-11-30). `src-gap-meta-apple-muse-meta-muse-uk-control`
  - Slobodan Manic. *Amazon blocked Meta's Muse and robots.txt had nothing to say*. Search Engine Journal, 2026-09-29. <https://www.searchenginejournal.com/amazon-blocked-metas-muse-and-robots-txt-had-nothing-to-say/590494/> (accessed 2026-11-30). `src-community-sej-muse-robots`
- **clm-gap-meta-apple-muse-015** (verified-multiple)
  - *Introducing Muse in the UK: A Personal AI Agent You Control*. Meta Newsroom (EMEA), 2026-11-23. <https://about.fb.com/news/2026/11/introducing-muse-in-the-uk-a-personal-ai-agent-you-control/> (accessed 2026-11-30). `src-gap-meta-apple-muse-meta-muse-uk`
  - George Nott. *Sainsbury’s, M&S and Ocado partner with Meta on UK launch of AI agent Muse*. The Grocer, 2026-11-24. <https://www.thegrocer.co.uk/news/sainsburys-mands-and-ocado-partner-with-meta-on-uk-launch-of-ai-agent-muse/726255.article> (accessed 2026-11-30). `src-community-grocer-muse-uk`
  - *Muse from Meta gives customers even more choice in how they shop with Sainsbury's*. J Sainsbury plc, 2026-11-24. <https://corporate.sainsburys.co.uk/news/press-releases/muse-from-meta-gives-customers-even-more-choice-in-how-they-shop-with-sainsbury-s/> (accessed 2026-11-30). `src-gap-meta-apple-muse-sainsburys-muse`
- **clm-gap-meta-apple-muse-025** (verified-multiple)
  - *Muse Connector Platform: connector guidelines and docs*. Meta (muse.ai), n.d. <https://platform.muse.ai/docs> (accessed 2026-11-30). `src-gap-meta-apple-muse-muse-platform-docs`
  - *Security and safety for AI agents: our approach with Muse*. Meta (muse.ai blog), 2026-09-08. <https://muse.ai/blog/security-and-safety-for-ai-agents-our-approach-with-muse> (accessed 2026-11-30). `src-gap-meta-apple-muse-muse-safety-blog`
  - *Introducing Muse in the UK: A Personal AI Agent You Control*. Meta Newsroom (EMEA), 2026-11-23. <https://about.fb.com/news/2026/11/introducing-muse-in-the-uk-a-personal-ai-agent-you-control/> (accessed 2026-11-30). `src-gap-meta-apple-muse-meta-muse-uk`
- **clm-gap-meta-apple-muse-031** (verified-multiple)
  - Slobodan Manic. *Amazon blocked Meta's Muse and robots.txt had nothing to say*. Search Engine Journal, 2026-09-29. <https://www.searchenginejournal.com/amazon-blocked-metas-muse-and-robots-txt-had-nothing-to-say/590494/> (accessed 2026-11-30). `src-community-sej-muse-robots`
  - *Meta Web Crawlers*. Meta, n.d. <https://developers.facebook.com/docs/sharing/webmasters/web-crawlers> (accessed 2026-11-30). `src-ai-platforms-meta-crawlers`
- **clm-gap-meta-apple-muse-036** (verified-single)
  - *eBay User Agreement (UK, from 10 August 2026)*. eBay, 2026-08-10. <https://www.ebay.co.uk/help/policies/member-behaviour-policies/user-agreement?id=4259> (accessed 2026-11-30). `src-gap-meta-apple-muse-ebay-ua-uk`
- **clm-gap-meta-apple-muse-038** (verified-single)
  - *Siri AI, a profoundly more capable and personal assistant, is here*. Apple Newsroom, 2026-09-14. <https://www.apple.com/newsroom/2026/09/siri-ai-a-profoundly-more-capable-and-personal-assistant-is-here/> (accessed 2026-11-30). `src-gap-meta-apple-muse-apple-siri-ai-here`
- **clm-gap-meta-apple-muse-041** (verified-multiple)
  - *Get started with the next generation of Apple Intelligence*. Apple Support, 2026-11-05. <https://support.apple.com/en-us/121115> (accessed 2026-11-30). `src-gap-meta-apple-muse-apple-intelligence-support`
  - *Apple Intelligence (UK page)*. Apple, n.d. <https://www.apple.com/uk/apple-intelligence/> (accessed 2026-11-30). `src-gap-meta-apple-muse-apple-uk-intelligence`
  - *Siri AI, a profoundly more capable and personal assistant, is here*. Apple Newsroom, 2026-09-14. <https://www.apple.com/newsroom/2026/09/siri-ai-a-profoundly-more-capable-and-personal-assistant-is-here/> (accessed 2026-11-30). `src-gap-meta-apple-muse-apple-siri-ai-here`
  - *Due to DMA, Siri AI delayed in EU for iOS 27 and iPadOS 27*. Apple Newsroom, 2026-06-08. <https://www.apple.com/newsroom/2026/06/due-to-dma-siri-ai-delayed-in-eu-for-ios-27-and-ipados-27/> (accessed 2026-11-30). `src-gap-meta-apple-muse-apple-siri-eu-delay`
- **clm-gap-meta-apple-muse-044** (verified-single)
  - *Siri AI Developer Preview (documentation)*. Apple Developer Documentation, n.d. <https://developer.apple.com/documentation/appintents/siri-ai-developer-preview> (accessed 2026-11-30). `src-gap-meta-apple-muse-apple-siri-devpreview-docs`
- **clm-gap-shopping-experiences-027** (anecdotal)
  - Jennifer Pattison Tuohy. *I tasked Alexa Plus with tackling my to-do list - it was hit or miss*. The Verge, 2025-07-20. <https://www.theverge.com/hands-on/710035/amazon-alexa-plus-ai-agent-features-hands-on> (accessed 2026-11-30). `src-gap-shopping-experiences-verge-alexa-plus-2025`
- **clm-gap-shopping-experiences-044** (anecdotal)
  - Andrew Laughlin. *What is Meta's Muse personal AI agent, and is it safe to use?*. Which?, 2026-11-25. <https://www.which.co.uk/news/article/what-is-metas-muse-personal-ai-agent-axeCD8x2Oicv> (accessed 2026-11-30). `src-gap-shopping-experiences-which-muse`
- **clm-gap-shopping-experiences-065** (verified-single)
  - Hannah Downes. *'I'm a consumer rights expert, here's what you should know about agentic AI'*. Which?, 2026-04-04. <https://www.which.co.uk/news/article/im-a-consumer-rights-expert-heres-what-you-should-know-about-agentic-ai-a0ddr7l8josZ> (accessed 2026-11-30). `src-gap-shopping-experiences-which-rights`
- **clm-gap-shopping-experiences-075** (verified-single)
  - Nelson Aguilar. *Hackers Tricked a Major Retailer's AI Shopping Bot to Do Something It Was Never Supposed To*. CNET, 2026-08-18. <https://www.cnet.com/tech/services-and-software/hackers-tricked-a-major-retailers-ai-shopping-bot-to-do-something-it-was-never-supposed-to/> (accessed 2026-11-30). `src-gap-shopping-experiences-cnet-blackhat`
- **clm-gap-shopping-experiences-077** (anecdotal)
  - Reece Rogers. *I Tested Every Major AI Agent for a Day. Here's the Best One*. WIRED, 2026-10-27. <https://www.wired.com/story/i-tested-every-major-ai-agent-for-a-day-heres-the-best-one/> (accessed 2026-11-30). `src-gap-shopping-experiences-wired-every-agent`
  - Mia Sato. *AI agents are ready to shop. Some retailers are wary*. The Verge, 2026-10-22. <https://www.theverge.com/report/1015811/ai-shopping-agents-blocked-amazon-the-realreal-target-meta-muse> (accessed 2026-11-30). `src-gap-shopping-experiences-verge-retailers-wary`
  - Andrew Laughlin. *What is Meta's Muse personal AI agent, and is it safe to use?*. Which?, 2026-11-25. <https://www.which.co.uk/news/article/what-is-metas-muse-personal-ai-agent-axeCD8x2Oicv> (accessed 2026-11-30). `src-gap-shopping-experiences-which-muse`
  - Amanda Caswell. *I gave ChatGPT, Gemini, and Alexa the same school supply list - one cost 3X as much*. Tom's Guide, 2026-08-08. <https://www.tomsguide.com/ai/i-let-chatgpt-gemini-and-alexa-shop-my-kids-back-to-school-supplies-only-one-got-it-right> (accessed 2026-11-30). `src-gap-shopping-experiences-tg-back-to-school`
- **clm-gap-uk-agent-payments-law-001** (verified-single)
  - *Payment Services Regulations 2017, regulation 100 (authentication)*. legislation.gov.uk, 2017. <https://www.legislation.gov.uk/uksi/2017/752/regulation/100> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-psrs-reg100`
- **clm-gap-uk-agent-payments-law-003** (verified-single)
  - *Payments Forward Plan (accessible version)*. HM Treasury / Payments Vision Delivery Committee, 2026-02-26. <https://www.gov.uk/government/publications/payments-forward-plan/payments-forward-plan-accessible-version> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-hmt-pfp`
- **clm-gap-uk-agent-payments-law-004** (verified-single)
  - *Modernising Payment Services Regulation (consultation page)*. HM Treasury, 2026-07-14. <https://www.gov.uk/government/consultations/modernising-payment-services-regulation> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-hmt-mpr-page`
- **clm-gap-uk-agent-payments-law-005** (verified-single)
  - *Modernising Payment Services Regulation: consultation*. HM Treasury, 2026-07-14. <https://www.gov.uk/government/consultations/modernising-payment-services-regulation/modernising-payment-services-regulation-consultation> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-hmt-mpr-doc`
- **clm-gap-uk-agent-payments-law-007** (unverified)
  - *Payment Services and Electronic Money - Our Approach (version 8)*. Financial Conduct Authority, 2026-05. <https://www.fca.org.uk/publication/finalised-guidance/fca-approach-payment-services-electronic-money-2017.pdf> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-fca-approach-doc`
  - *Strong Customer Authentication*. Financial Conduct Authority, 2019-09-01. <https://www.fca.org.uk/firms/strong-customer-authentication> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-fca-sca`
  - *Our approach to Agentic AI*. Financial Conduct Authority, 2026-11-24. <https://www.fca.org.uk/firms/innovation/ai-approach/agentic-ai> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-fca-agentic`
  - *Modernising Payment Services Regulation: consultation*. HM Treasury, 2026-07-14. <https://www.gov.uk/government/consultations/modernising-payment-services-regulation/modernising-payment-services-regulation-consultation> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-hmt-mpr-doc`
- **clm-gap-uk-agent-payments-law-012** (verified-single)
  - *Payment Services Regulations 2017, regulation 77 (payer liability for unauthorised transactions)*. legislation.gov.uk, 2017. <https://www.legislation.gov.uk/uksi/2017/752/regulation/77> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-psrs-reg77`
- **clm-gap-uk-agent-payments-law-025** (company-claim)
  - *Visa and Banks Across Europe Reach the Next Phase of Agentic Commerce, Unlocking Secure Access to Merchants*. Visa, 2026-07-02. <https://www.visa.co.uk/about-visa/newsroom/press-releases.3457328.html> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-visa-jul-2026`
- **clm-gap-uk-agent-payments-law-034** (verified-single)
  - *American Express: agentic commerce (ACE Developer Kit and Amex Agent Purchase Protection)*. American Express, n.d. <https://www.americanexpress.com/en-us/company/agentic-commerce/> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-amex-agentic`
- **clm-gap-uk-agent-payments-law-038** (verified-single)
  - *EMVCo Requests Feedback on Framework for Secure, Interoperable and Scalable Card-Based Agentic Payments*. EMVCo, 2026-09-01. <https://www.emvco.com/news-publications/emvco-requests-feedback-on-framework-for-secure-interoperable-and-scalable-card-based-agentic-payments/> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-emvco-framework`
  - *How EMVCo is Working to Enable Secure, Interoperable and Scalable Card-Based Agentic Payments*. EMVCo, 2026-09-01. <https://www.emvco.com/news-publications/how-emvco-is-working-to-enable-secure-interoperable-and-scalable-card-based-agentic-payments/> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-emvco-insight`
- **clm-gap-uk-agent-payments-law-043** (unverified)
  - *Review of the Computer Misuse Act 1990: analysis of responses*. Home Office, 2023-11-14. <https://www.gov.uk/government/consultations/review-of-the-computer-misuse-act-1990/outcome/analysis-of-responses-accessible> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-ho-cma90`
  - *AI and the Law: a discussion paper (PDF)*. Law Commission of England and Wales, 2025-07. <https://cdn.websitebuilder.service.justice.gov.uk/uploads/sites/54/2025/07/AI-paper-PDF.pdf> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-lawcom-ai`
- **clm-gap-uk-agent-payments-law-046** (verified-single)
  - *Consumer Contracts Regulations 2013, regulation 14 (electronic contracts)*. legislation.gov.uk, 2013. <https://www.legislation.gov.uk/uksi/2013/3134/regulation/14> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-ccr-reg14`
- **clm-gap-uk-agent-payments-law-047** (verified-multiple)
  - *Consumer Contracts Regulations 2013, regulation 29 (right to cancel)*. legislation.gov.uk, 2013. <https://www.legislation.gov.uk/uksi/2013/3134/regulation/29> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-ccr-reg29`
  - *Consumer Contracts (Information, Cancellation and Additional Charges) Regulations 2013, regulation 5 (definitions)*. legislation.gov.uk, 2013. <https://www.legislation.gov.uk/uksi/2013/3134/regulation/5> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-ccr-reg5`
- **clm-gap-uk-agent-payments-law-049** (verified-single)
  - *Digital Markets, Competition and Consumers Act 2024, section 225*. legislation.gov.uk, 2024. <https://www.legislation.gov.uk/ukpga/2024/13/section/225> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-dmcc-s225`
- **clm-gap-uk-demand-economics-002** (company-claim)
  - *Research from Checkout.com reveals 40% of Brits would let AI agents handle routine shopping tasks*. Checkout.com, 2025-10-29. <https://www.checkout.com/newsroom/research-from-checkout-com-reveals-40-of-brits-would-let-ai-agents-handle-routine-shopping-tasks> (accessed 2026-11-30). `src-gap-uk-demand-economics-checkout-2025`
- **clm-gap-uk-demand-economics-005** (verified-single)
  - *Public attitudes to data and AI: Tracker survey (Wave 4) report*. Department for Science, Innovation and Technology, 2024-12-16. <https://www.gov.uk/government/publications/public-attitudes-to-data-and-ai-tracker-survey-wave-4/public-attitudes-to-data-and-ai-tracker-survey-wave-4-report> (accessed 2026-11-30). `src-economics-dsit-attitudes-w4-2024`
  - *Responsible AI Toolkit (GOV.UK collection listing the tracker waves)*. Department for Science, Innovation and Technology, n.d. <https://www.gov.uk/government/collections/responsible-ai-toolkit> (accessed 2026-11-30). `src-gap-uk-demand-economics-dsit-rai-collection`
- **clm-gap-uk-demand-economics-006** (verified-single)
  - *Adults' Media Use and Attitudes Report 2026*. Ofcom, 2026-04-02. <https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/media-literacy-research/adults/adults-media-use-and-attitudes-2026/adults-media-use-and-attitudes-2026-report.pdf> (accessed 2026-11-30). `src-economics-ofcom-amu-2026`
- **clm-gap-uk-demand-economics-011** (verified-single)
  - *Agentic AI and consumers*. Competition and Markets Authority, 2026-03-09. <https://www.gov.uk/government/publications/agentic-ai-and-consumers/agentic-ai-and-consumers> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-cma-research`
  - *Own the agentic commerce experience: 2026 Consumer Research Study*. IBM Institute for Business Value, n.d. <https://www.ibm.com/downloads/documents/us-en/153d3d3ba44fa7db> (accessed 2026-11-30). `src-gap-uk-demand-economics-ibm-ibv-2026`
- **clm-gap-uk-demand-economics-018** (company-claim)
  - Louise Linehan. *63% of Websites Receive AI Traffic (New Study of 3,000 Sites)*. Ahrefs, 2025-02-06. <https://ahrefs.com/blog/ai-traffic-study/> (accessed 2026-11-30). `src-gap-uk-demand-economics-ahrefs-ai-traffic-2025`
- **clm-gap-uk-demand-economics-019** (company-claim)
  - *Local SEO Still Matters: Where the Map Pack Holds and Which Sources AI Search Cites*. BrightEdge, 2026-11-20. <https://www.brightedge.com/resources/weekly-ai-search-insights/local-seo-map-pack-ai-search-citations> (accessed 2026-11-30). `src-gap-uk-demand-economics-brightedge-local-2026`
- **clm-gap-uk-demand-economics-022** (company-claim)
  - *Local SEO Still Matters: Where the Map Pack Holds and Which Sources AI Search Cites*. BrightEdge, 2026-11-20. <https://www.brightedge.com/resources/weekly-ai-search-insights/local-seo-map-pack-ai-search-citations> (accessed 2026-11-30). `src-gap-uk-demand-economics-brightedge-local-2026`
- **clm-gap-uk-demand-economics-025** (verified-single)
  - *J4MC: Internet sales as a percentage of total retail sales (ratio) (%), dataset DRSI, CSV download*. Office for National Statistics, 2026-11-20. <https://www.ons.gov.uk/generator?format=csv&uri=/businessindustryandtrade/retailindustry/timeseries/j4mc/drsi> (accessed 2026-11-30). `src-gap-uk-demand-economics-ons-j4mc-csv`
- **clm-gap-uk-demand-economics-026** (verified-single)
  - *J4MC: Internet sales as a percentage of total retail sales (ratio) (%), dataset DRSI, CSV download*. Office for National Statistics, 2026-11-20. <https://www.ons.gov.uk/generator?format=csv&uri=/businessindustryandtrade/retailindustry/timeseries/j4mc/drsi> (accessed 2026-11-30). `src-gap-uk-demand-economics-ons-j4mc-csv`
- **clm-gap-uk-demand-economics-032** (verified-single)
  - *AI adoption survey report 2025 (web version)*. Department for Science, Innovation and Technology (IFF Research and Technopolis Group), 2026-01-28. <https://www.gov.uk/government/publications/ai-adoption-research/ai-adoption-research> (accessed 2026-11-30). `src-gap-uk-demand-economics-dsit-ai-adoption-2025`
- **clm-gap-uk-demand-economics-037** (verified-single)
  - *Only 9% of UK businesses taking action on AI search despite potential to attract more customers*. British Chambers of Commerce (with VistaPrint), 2026-11-18. <https://www.britishchambers.org.uk/news/2026/11/only-9-of-uk-businesses-taking-action-on-ai-search-despite-potential-to-attract-more-customers/> (accessed 2026-11-30). `src-gap-uk-demand-economics-bcc-ai-search-2026`
- **clm-gap-uk-demand-economics-038** (verified-single)
  - *Only 9% of UK businesses taking action on AI search despite potential to attract more customers*. British Chambers of Commerce (with VistaPrint), 2026-11-18. <https://www.britishchambers.org.uk/news/2026/11/only-9-of-uk-businesses-taking-action-on-ai-search-despite-potential-to-attract-more-customers/> (accessed 2026-11-30). `src-gap-uk-demand-economics-bcc-ai-search-2026`
- **clm-gap-uk-demand-economics-040** (verified-single)
  - *FAQs about the April 21st mobile-friendly update*. Google Search Central Blog, 2015-04-21. <https://developers.google.com/search/blog/2015/04/faqs-april-21st-mobile-friendly> (accessed 2026-11-30). `src-gap-uk-demand-economics-google-mobile-faq-2015`
- **clm-gap-uk-demand-economics-041** (company-claim)
  - *Rolling out the mobile-friendly update*. Google Search Central Blog, 2015-04-21. <https://developers.google.com/search/blog/2015/04/rolling-out-mobile-friendly-update> (accessed 2026-11-30). `src-economics-google-mobile-apr-2015`
- **clm-gap-uk-demand-economics-043** (company-claim)
  - *Helping users easily access content on mobile*. Google Search Central Blog, 2016-08-23. <https://developers.google.com/search/blog/2016/08/helping-users-easily-access-content-on> (accessed 2026-11-30). `src-gap-uk-demand-economics-google-mobile-2016-08`
- **clm-gap-uk-demand-economics-045** (company-claim)
  - *Duplex is getting smarter and making life a little easier*. Google, 2020-10-15. <https://blog.google/technology/ai/duplex-helpful-updates/> (accessed 2026-11-30). `src-gap-uk-demand-economics-google-duplex-2020`
- **clm-gap-uk-smb-channels-001** (verified-single)
  - *Selling on ChatGPT (Shopify Help Center)*. Shopify, n.d. <https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/chatgpt> (accessed 2026-11-30). `src-gap-uk-smb-channels-shopify-chatgpt-help`
- **clm-gap-uk-smb-channels-002** (verified-single)
  - *Selling on ChatGPT (Shopify Help Center)*. Shopify, n.d. <https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/chatgpt> (accessed 2026-11-30). `src-gap-uk-smb-channels-shopify-chatgpt-help`
  - *Manage agentic checkout for ChatGPT (Shopify Changelog)*. Shopify, 2026-11-23. <https://changelog.shopify.com/posts/manage-whether-ai-agents-can-buy-your-products-for-shoppers-through-chatgpt> (accessed 2026-11-30). `src-ai-platforms-shopify-changelog-chatgpt`
- **clm-gap-uk-smb-channels-004** (verified-single)
  - *Selling on ChatGPT (Shopify Help Center)*. Shopify, n.d. <https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/chatgpt> (accessed 2026-11-30). `src-gap-uk-smb-channels-shopify-chatgpt-help`
  - *Selling on Google AI Mode and Gemini (Shopify Help Center)*. Shopify, n.d. <https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/google> (accessed 2026-11-30). `src-gap-uk-smb-channels-shopify-google-help`
  - *Selling on Microsoft Copilot (Shopify Help Center)*. Shopify, n.d. <https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/microsoft> (accessed 2026-11-30). `src-gap-uk-smb-channels-shopify-microsoft-help`
  - *Selling on Meta (Shopify Help Center)*. Shopify, n.d. <https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/meta> (accessed 2026-11-30). `src-gap-uk-smb-channels-shopify-meta-help`
- **clm-gap-uk-smb-channels-010** (verified-single)
  - *Setting up your business on ChatGPT (OpenAI Help Center)*. OpenAI, n.d. <https://help.openai.com/en/articles/20001635-setting-up-your-business-on-chatgpt> (accessed 2026-11-30). `src-gap-uk-smb-channels-openai-business-hub`
- **clm-gap-uk-smb-channels-013** (verified-single)
  - *Searching the web with ChatGPT (OpenAI Help Center)*. OpenAI, n.d. <https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt> (accessed 2026-11-30). `src-gap-uk-smb-channels-openai-search-help`
- **clm-gap-uk-smb-channels-020** (company-claim)
  - George Jeng. *AI agents can already buy from your Woo store - here's how it works*. WooCommerce, 2026-11-19. <https://woocommerce.com/posts/agentic-commerce-payments/> (accessed 2026-11-30). `src-gap-uk-smb-channels-woo-agentic-payments`
- **clm-gap-uk-smb-channels-029** (verified-single)
  - *Request that AI models exclude your site (Squarespace Help Center)*. Squarespace, 2026-01-08. <https://support.squarespace.com/hc/en-us/articles/360022347072-Request-that-AI-models-exclude-your-site> (accessed 2026-11-30). `src-gap-uk-smb-channels-squarespace-ai-crawlers`
- **clm-gap-uk-smb-channels-036** (verified-single)
  - *Fresha partner terms*. Fresha, n.d. <https://terms.fresha.com/partner-terms> (accessed 2026-11-30). `src-gap-uk-smb-channels-fresha-partner-terms`
- **clm-gap-uk-smb-channels-037** (verified-single)
  - *Fresha pricing (UK)*. Fresha, n.d. <https://www.fresha.com/en-GB/pricing> (accessed 2026-11-30). `src-gap-uk-smb-channels-fresha-pricing`
- **clm-gap-uk-smb-channels-038** (unverified)
  - *Fresha partner terms*. Fresha, n.d. <https://terms.fresha.com/partner-terms> (accessed 2026-11-30). `src-gap-uk-smb-channels-fresha-partner-terms`
  - *Fresha pricing (UK)*. Fresha, n.d. <https://www.fresha.com/en-GB/pricing> (accessed 2026-11-30). `src-gap-uk-smb-channels-fresha-pricing`
- **clm-gap-uk-smb-channels-041** (verified-single)
  - *Treatwell software pricing (UK)*. Treatwell, 2026-10-26. <https://www.treatwell.co.uk/partners/pricing/> (accessed 2026-11-30). `src-gap-uk-smb-channels-treatwell-pricing`
- **clm-gap-uk-smb-channels-043** (verified-single)
  - *Booksy pricing (UK)*. Booksy, n.d. <https://biz.booksy.com/en-gb/pricing> (accessed 2026-11-30). `src-gap-uk-smb-channels-booksy-pricing`
- **clm-gap-uk-smb-channels-059** (verified-multiple)
  - *Selling on ChatGPT (Shopify Help Center)*. Shopify, n.d. <https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/chatgpt> (accessed 2026-11-30). `src-gap-uk-smb-channels-shopify-chatgpt-help`
  - *Selling on Google AI Mode and Gemini (Shopify Help Center)*. Shopify, n.d. <https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/google> (accessed 2026-11-30). `src-gap-uk-smb-channels-shopify-google-help`
  - *Selling on Microsoft Copilot (Shopify Help Center)*. Shopify, n.d. <https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/microsoft> (accessed 2026-11-30). `src-gap-uk-smb-channels-shopify-microsoft-help`
  - *Power product discovery in ChatGPT (merchants page)*. OpenAI, n.d. <https://chatgpt.com/merchants/> (accessed 2026-11-30). `src-ai-platforms-openai-merchants`
  - *Selling on Meta (Shopify Help Center)*. Shopify, n.d. <https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/meta> (accessed 2026-11-30). `src-gap-uk-smb-channels-shopify-meta-help`
  - *Sell through agents with Agentic Commerce Suite (Stripe Docs)*. Stripe, n.d. <https://docs.stripe.com/agentic-commerce/sellers/use-cases/retail/checkout> (accessed 2026-11-30). `src-gap-uk-smb-channels-stripe-acs-checkout`
- **clm-gap-uk-smb-channels-060** (unverified)
  - *Selling on ChatGPT (Shopify Help Center)*. Shopify, n.d. <https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/chatgpt> (accessed 2026-11-30). `src-gap-uk-smb-channels-shopify-chatgpt-help`
  - *Fresha partner terms*. Fresha, n.d. <https://terms.fresha.com/partner-terms> (accessed 2026-11-30). `src-gap-uk-smb-channels-fresha-partner-terms`
  - *Checkatrade is Now Available Within ChatGPT (Insight DIY)*. Insight DIY, 2026-04-20. <https://www.insightdiy.co.uk/news/checkatrade-is-now-available-within-chatgpt/16343.htm> (accessed 2026-11-30). `src-gap-uk-smb-channels-checkatrade-insightdiy`
  - *Searching the web with ChatGPT (OpenAI Help Center)*. OpenAI, n.d. <https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt> (accessed 2026-11-30). `src-gap-uk-smb-channels-openai-search-help`
  - *DID SOMEBODY SAY... 'Alexa, what's for dinner'?*. Just Eat Takeaway.com, 2026-03-19. <https://newsroom.justeattakeaway.com/en-WW/263507-did-somebody-say-alexa-what-s-for-dinner/> (accessed 2026-11-30). `src-gap-uk-smb-channels-justeat-alexa`
  - *Treatwell software pricing (UK)*. Treatwell, 2026-10-26. <https://www.treatwell.co.uk/partners/pricing/> (accessed 2026-11-30). `src-gap-uk-smb-channels-treatwell-pricing`
- **clm-gap-weak-west-companies-038** (verified-single)
  - *Walmart.com Terms of Use (Last Updated October 26, 2026)*. Walmart Inc., 2026-10-26. <https://www.walmart.com/help/article/walmart-com-terms-of-use/3b75080af40340d6bbd596f116fae5a0> (accessed 2026-11-30). `src-gap-weak-west-companies-walmart-terms`
- **clm-gap-weak-west-companies-041** (company-claim)
  - *Walmart Makes It Possible for Agents to Shop on Behalf of Customers, While Keeping Customers in Control*. Walmart Inc., 2026-10-21. <https://corporate.walmart.com/news/2026/10/Making-It-Possible-for-Agents-to-Shop-on-Behalf-of-Customers> (accessed 2026-11-30). `src-gap-weak-west-companies-walmart-agent-gateway`
- **clm-gap-weak-west-companies-045** (company-claim)
  - *Walmart Makes It Possible for Agents to Shop on Behalf of Customers, While Keeping Customers in Control*. Walmart Inc., 2026-10-21. <https://corporate.walmart.com/news/2026/10/Making-It-Possible-for-Agents-to-Shop-on-Behalf-of-Customers> (accessed 2026-11-30). `src-gap-weak-west-companies-walmart-agent-gateway`
  - *Walmart's Black Friday Deals Continue. Meta's Muse Can Now Shop Them, Too.*. Walmart Inc., 2026-11-24. <https://corporate.walmart.com/news/2026/11/black-friday-deals-with-meta-muse> (accessed 2026-11-30). `src-gap-weak-west-companies-walmart-muse`
- **clm-global-asia-009** (company-claim)
  - *Alibaba Group Holding Ltd, Form 6-K, Exhibit 99.1 (results for the quarter ended 30 June 2026)*. U.S. Securities and Exchange Commission (EDGAR filing by Alibaba Group), 2026-08-20. <https://www.sec.gov/Archives/edgar/data/0001577552/000110465926099220/tm2623667d1_ex99-1.htm> (accessed 2026-11-30). `src-global-asia-alibaba-6k-aug2026`
- **clm-global-asia-011** (verified-single)
  - Sophie Yu; Casey Hall. *Alibaba to integrate Qwen AI with Taobao, launch agentic shopping, source says (Reuters, via Yahoo Finance)*. Reuters (republished by Yahoo Finance), 2026-05-10. <https://finance.yahoo.com/sectors/technology/articles/alibaba-integrate-qwen-ai-taobao-014347932.html> (accessed 2026-11-30). `src-global-asia-reuters-qwen-taobao-may2026`
- **clm-global-asia-026** (verified-multiple)
  - *豆包手机助手被微信'限制操作'，多个AI智能体近期碰壁 (WeChat restricts Doubao phone assistant)*. 21世纪经济报道 (21st Century Business Herald), 2025-12-03. <https://www.21jingji.com/article/20251203/herald/c5bd5b6275684669e493723dc4c54e94.html> (accessed 2026-11-30). `src-global-asia-21jingji-doubao-wechat-dec2025`
  - *豆包手机刚上线，就被微信淘宝'拉黑'了 (Doubao phone 'blacklisted' by WeChat and Taobao)*. Sina Finance, 2025-12-04. <https://finance.sina.com.cn/stock/t/2025-12-04/doc-infzrkva0477495.shtml> (accessed 2026-11-30). `src-global-asia-sina-doubao-taobao-dec2025`
  - *豆包手机助手掀翻超级App牌桌，攻防战全面开打 (Doubao phone assistant and the super-app offensive and defensive battle)*. 每日经济新闻 (National Business Daily), 2025-12-07. <https://www.nbd.com.cn/articles/2025-12-07/4171269.html> (accessed 2026-11-30). `src-global-asia-nbd-doubao-dec2025`
- **clm-global-asia-027** (verified-multiple)
  - *豆包手机刚上线，就被微信淘宝'拉黑'了 (Doubao phone 'blacklisted' by WeChat and Taobao)*. Sina Finance, 2025-12-04. <https://finance.sina.com.cn/stock/t/2025-12-04/doc-infzrkva0477495.shtml> (accessed 2026-11-30). `src-global-asia-sina-doubao-taobao-dec2025`
  - *豆包手机助手掀翻超级App牌桌，攻防战全面开打 (Doubao phone assistant and the super-app offensive and defensive battle)*. 每日经济新闻 (National Business Daily), 2025-12-07. <https://www.nbd.com.cn/articles/2025-12-07/4171269.html> (accessed 2026-11-30). `src-global-asia-nbd-doubao-dec2025`
- **clm-global-asia-059** (verified-multiple)
  - *Alibaba Opens All of Taobao to Qwen AI, Ushering in a New Agentic Shopping Experience*. Alibaba Group, 2026-05-11. <https://www.alibabagroup.com/en-US/document-1991231293551017984> (accessed 2026-11-30). `src-global-asia-alibaba-taobao-qwen-may2026`
  - Elaine Wong. *Qwen and Doubao closed China's AI shopping loop. Paid ranking is the next fight.*. China Innovation Watch (newsletter), 2026-05-26. <https://www.ciw.news/p/china-ai-shopping-2026> (accessed 2026-11-30). `src-global-asia-ciw-qwen-doubao-may2026`
  - *京东用户服务协议 (JD User Service Agreement), updated 13 January 2026, effective 20 January 2026*. JD.com, 2026-01-13. <https://in.m.jd.com/help/app/register_info.html> (accessed 2026-11-30). `src-global-asia-jd-user-agreement`
  - *豆包手机助手掀翻超级App牌桌，攻防战全面开打 (Doubao phone assistant and the super-app offensive and defensive battle)*. 每日经济新闻 (National Business Daily), 2025-12-07. <https://www.nbd.com.cn/articles/2025-12-07/4171269.html> (accessed 2026-11-30). `src-global-asia-nbd-doubao-dec2025`
  - *淘宝平台服务协议 (Taobao Platform Service Agreement), effective 2 September 2025*. Taobao (Alibaba Group), 2025-09-02. <https://terms.alicdn.com/legal-agreement/terms/TD/TD201609301342_19559.html> (accessed 2026-11-30). `src-global-asia-taobao-service-agreement`
- **clm-global-west-004** (company-claim)
  - *Amazon expands Shop Direct to external stores*. Amazon, 2026-03-11. <https://www.aboutamazon.com/news/retail/amazon-shop-direct-external-stores> (accessed 2026-11-30). `src-gap-weak-west-companies-amazon-shopdirect`
  - *Amazon expands a program that lets customers shop from other retailers' sites*. TechCrunch, 2026-03-11. <https://techcrunch.com/2026/03/11/amazon-expands-a-program-that-lets-customers-shop-from-other-retailers-sites/> (accessed 2026-11-30). `src-global-west-techcrunch-shopdirect`
- **clm-global-west-006** (verified-single)
  - *Amazon expands Shop Direct program, letting brands sell from Amazon without listing on Amazon*. Retail TouchPoints, 2026-03-12. <https://www.retailtouchpoints.com/news/amazon-expands-shop-direct-program-letting-brands-sell-from-amazon-without-listing-on-amazon/617766/> (accessed 2026-11-30). `src-global-west-retailtouchpoints-shopdirect`
- **clm-global-west-007** (verified-multiple)
  - *www.amazon.com robots.txt*. Amazon, n.d. <https://www.amazon.com/robots.txt> (accessed 2026-11-30). `src-ai-platforms-robots-amazon-com`
  - *Amazon expands Shop Direct to external stores*. Amazon, 2026-03-11. <https://www.aboutamazon.com/news/retail/amazon-shop-direct-external-stores> (accessed 2026-11-30). `src-gap-weak-west-companies-amazon-shopdirect`
  - *Amazon.com Services, LLC v. Perplexity AI, Inc., No. 26-1444 (9th Cir. 4 August 2026), opinion*. US Court of Appeals for the Ninth Circuit, 2026-08-04. <https://cdn.ca9.uscourts.gov/datastore/opinions/2026/08/04/26-1444.pdf> (accessed 2026-11-30). `src-ai-platforms-ca9-opinion`
- **clm-global-west-014** (verified-multiple)
  - *Amazon.com Services, LLC v. Perplexity AI, Inc., No. 26-1444 (9th Cir. 4 August 2026), opinion*. US Court of Appeals for the Ninth Circuit, 2026-08-04. <https://cdn.ca9.uscourts.gov/datastore/opinions/2026/08/04/26-1444.pdf> (accessed 2026-11-30). `src-ai-platforms-ca9-opinion`
  - *Amazon wins court order to block Perplexity's AI shopping agent*. CNBC, 2026-03-10. <https://www.cnbc.com/2026/03/10/amazon-wins-court-order-to-block-perplexitys-ai-shopping-agent.html> (accessed 2026-11-30). `src-ai-platforms-cnbc-amazon-injunction`
- **clm-global-west-016** (verified-single)
  - *Amazon.com Services, LLC v. Perplexity AI, Inc., No. 26-1444 (9th Cir. 4 August 2026), opinion*. US Court of Appeals for the Ninth Circuit, 2026-08-04. <https://cdn.ca9.uscourts.gov/datastore/opinions/2026/08/04/26-1444.pdf> (accessed 2026-11-30). `src-ai-platforms-ca9-opinion`
- **clm-global-west-018** (verified-single)
  - *Amazon.com Services, LLC v. Perplexity AI, Inc., No. 26-1444 (9th Cir. 4 August 2026), opinion*. US Court of Appeals for the Ninth Circuit, 2026-08-04. <https://cdn.ca9.uscourts.gov/datastore/opinions/2026/08/04/26-1444.pdf> (accessed 2026-11-30). `src-ai-platforms-ca9-opinion`
- **clm-global-west-023** (verified-multiple)
  - *eBay User Agreement*. eBay, 2026-06-28. <https://www.ebay.com/help/policies/member-behaviour-policies/user-agreement?id=4259> (accessed 2026-11-30). `src-community-ebay-user-agreement`
  - *eBay bans AI agents, updates arbitration in user agreement (Feb 2026)*. Value Added Resource, 2026-01-21. <https://www.valueaddedresource.net/ebay-bans-ai-agents-updates-arbitration-user-agreement-feb-2026/> (accessed 2026-11-30). `src-community-var-ebay-agreement`
- **clm-global-west-026** (verified-single)
  - *eBay API MCP Server (eBay/npm-public-api-mcp README)*. eBay, n.d. <https://github.com/eBay/npm-public-api-mcp> (accessed 2026-11-30). `src-global-west-ebay-mcp-github`
  - *eBay Developers: AI Tools*. eBay Developers Program, n.d. <https://developer.ebay.com/develop/tools/ai-tools> (accessed 2026-11-30). `src-global-west-ebay-ai-tools`
  - *@ebay/npm-public-api-mcp package metadata (npm registry)*. npm, Inc., 2026-02-18. <https://registry.npmjs.org/@ebay%2fnpm-public-api-mcp> (accessed 2026-11-30). `src-global-west-ebay-mcp-npm`
- **clm-global-west-037** (verified-single)
  - *Target Terms & Conditions (Last Updated September 10, 2026)*. Target Corporation, 2026-09-10. <https://www.target.com/c/terms-conditions/-/N-4sr7l> (accessed 2026-11-30). `src-gap-weak-west-companies-target-terms`
- **clm-global-west-048** (verified-single)
  - *Shopify agentic storefronts*. Shopify, n.d. <https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts> (accessed 2026-11-30). `src-gap-uk-smb-channels-shopify-agentic-help`
  - *Shopify Terms of Service (last updated 20 October 2026)*. Shopify, 2026-10-20. <https://www.shopify.com/legal/terms> (accessed 2026-11-30). `src-gap-blocking-census-shopify-terms`
- **clm-global-west-059** (verified-single)
  - Annie Palmer; Ashley Capoot. *OpenAI retreats from Instant Checkout as retailers build ChatGPT apps*. CNBC, 2026-03-20. <https://www.cnbc.com/2026/03/20/open-ai-agentic-shopping-etsy-shopify-walmart-amazon.html> (accessed 2026-11-30). `src-gap-weak-west-companies-cnbc-retreat`
- **clm-paper-additions-001** (verified-single)
  - Caldarola, Fontanelli. *Scaling up to the cloud: Cloud technology use and growth rates in small and large firms (Research Policy 56(1) 105644, doi:10.1016/j.respol.2026.105644)*. arXiv (journal version: Research Policy), 2024-09-25. <https://arxiv.org/abs/2409.17035> (accessed 2026-11-30). `src-paper-caldarola-fontanelli-cloud`
- **clm-paper-additions-002** (verified-single)
  - Caldarola, Fontanelli. *Scaling up to the cloud: Cloud technology use and growth rates in small and large firms (Research Policy 56(1) 105644, doi:10.1016/j.respol.2026.105644)*. arXiv (journal version: Research Policy), 2024-09-25. <https://arxiv.org/abs/2409.17035> (accessed 2026-11-30). `src-paper-caldarola-fontanelli-cloud`
- **clm-paper-additions-003** (verified-single)
  - Proietti, Magnani. *Assessing AI Adoption and Digitalization in SMEs: A Framework for Implementation*. arXiv, 2025-01-14. <https://arxiv.org/abs/2501.08184> (accessed 2026-11-30). `src-paper-proietti-magnani-sme-ai`
- **clm-paper-additions-004** (verified-single)
  - *The 50 Million Consumer Migration: The Data Behind Retail's Shift Toward AI Discovery*. PYMNTS Intelligence, 2026-08. <https://www.pymnts.com/study_posts/the-50-million-consumer-migration-the-data-behind-retails-shift-toward-ai-discovery/> (accessed 2026-11-30). `src-paper-pymnts-ai-discovery-2026`
- **clm-paper-additions-005** (verified-single)
  - *Google still leads shopping searches as AI falls short at 7%*. PPC Land, 2026-05-21. <https://ppc.land/google-still-leads-shopping-searches-as-ai-falls-short-at-7/> (accessed 2026-11-30). `src-paper-ppcland-smarty-2026`
- **clm-paper-additions-006** (verified-single)
  - Bret Kinsella. *Voice Shopping to Reach $40 Billion in U.S. and $5 Billion in UK by 2022*. Voicebot.ai, 2018-03-05. <https://voicebot.ai/2018/03/05/voice-shopping-reach-40-billion-u-s-5-billion-uk-2022/> (accessed 2026-11-30). `src-paper-voicebot-occ-2018`
- **clm-paper-additions-007** (disputed)
  - *The Information: Only 2% of Alexa users reportedly purchase off the devices*. Retail Dive, 2018-08-08. <https://www.retaildive.com/news/the-information-only-2-of-alexa-users-reportedly-purchase-off-the-devices/529608/> (accessed 2026-11-30). `src-paper-retaildive-alexa-2018`
- **clm-paper-additions-008** (verified-multiple)
  - Bret Kinsella. *Voice Shopping to Reach $40 Billion in U.S. and $5 Billion in UK by 2022*. Voicebot.ai, 2018-03-05. <https://voicebot.ai/2018/03/05/voice-shopping-reach-40-billion-u-s-5-billion-uk-2022/> (accessed 2026-11-30). `src-paper-voicebot-occ-2018`
  - *Amazon Alexa is a “colossal failure,” on pace to lose $10 billion this year*. Ars Technica, 2022-11-21. <https://arstechnica.com/gadgets/2022/11/amazon-alexa-is-a-colossal-failure-on-pace-to-lose-10-billion-this-year/> (accessed 2026-11-30). `src-gap-uk-demand-economics-ars-alexa-2022`
- **clm-paper-additions-009** (verified-single)
  - *UK Business Data Survey 2026*. Department for Culture, Media and Sport; Department for Science, Innovation and Technology, 2026-06-18. <https://www.gov.uk/government/statistics/uk-business-data-survey-2026/uk-business-data-survey-2026> (accessed 2026-11-30). `src-uk-smb-dsit-ukbds-2026`
- **clm-payments-009** (company-claim)
  - *Visa and Banks Across Europe Reach the Next Phase of Agentic Commerce, Unlocking Secure Access to Merchants*. Visa, 2026-07-02. <https://www.visa.co.uk/about-visa/newsroom/press-releases.3457328.html> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-visa-jul-2026`
- **clm-payments-011** (verified-multiple)
  - *Visa and Banks Across Europe Reach the Next Phase of Agentic Commerce, Unlocking Secure Access to Merchants*. Visa, 2026-07-02. <https://www.visa.co.uk/about-visa/newsroom/press-releases.3457328.html> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-visa-jul-2026`
  - *Europe is Building the Foundations for Trusted Agentic Commerce*. Mastercard, 2026-06-02. <https://newsroom.mastercard.com/news/europe/en/perspectives/en/2026/europe-is-building-the-foundations-for-trusted-agentic-commerce/> (accessed 2026-11-30). `src-payments-mc-europe-2026`
- **clm-payments-016** (verified-single)
  - *Europe is Building the Foundations for Trusted Agentic Commerce*. Mastercard, 2026-06-02. <https://newsroom.mastercard.com/news/europe/en/perspectives/en/2026/europe-is-building-the-foundations-for-trusted-agentic-commerce/> (accessed 2026-11-30). `src-payments-mc-europe-2026`
- **clm-payments-026** (verified-single)
  - *Stripe Consumer Terms (incl. Onelink Agentic Terms)*. Stripe, 2026-09-30. <https://stripe.com/gb/legal/consumer> (accessed 2026-11-30). `src-payments-stripe-consumer-terms`
- **clm-payments-049** (verified-single)
  - *Agentic commerce liability is still being written*. Worldpay, 2026-07-30. <https://www.worldpay.com/en-GB/insights/articles/agentic-commerce-liability-is-still-being-written> (accessed 2026-11-30). `src-payments-worldpay-liability-2026`
- **clm-payments-051** (verified-single)
  - *Agentic commerce liability is still being written*. Worldpay, 2026-07-30. <https://www.worldpay.com/en-GB/insights/articles/agentic-commerce-liability-is-still-being-written> (accessed 2026-11-30). `src-payments-worldpay-liability-2026`
- **clm-protocols-001** (verified-single)
  - *Versioning - Model Context Protocol*. Model Context Protocol project, 2026-07-28. <https://modelcontextprotocol.io/docs/2026-07-28/learn/versioning> (accessed 2026-11-30). `src-protocols-mcp-versioning`
  - *The 2026-07-28 Specification (MCP blog)*. Model Context Protocol project, 2026-07-28. <https://blog.modelcontextprotocol.io/posts/2026-07-28/> (accessed 2026-11-30). `src-protocols-mcp-blog-20260728`
- **clm-protocols-006** (verified-multiple)
  - *MCP Specification 2026-07-28: Authorization*. Model Context Protocol project, 2026-07-28. <https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization> (accessed 2026-11-30). `src-protocols-mcp-authz-20260728`
  - *The OAuth 2.1 Authorization Framework (draft-ietf-oauth-v2-1-17), datatracker*. IETF, 2026-10-31. <https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/> (accessed 2026-11-30). `src-protocols-ietf-oauth-v21`
  - *OAuth Client ID Metadata Document (draft-ietf-oauth-client-id-metadata-document-03)*. IETF, 2026-11-02. <https://datatracker.ietf.org/doc/draft-ietf-oauth-client-id-metadata-document/> (accessed 2026-11-30). `src-protocols-ietf-cimd`
- **clm-protocols-008** (verified-single)
  - *MCP Security Best Practices (2026-07-28)*. Model Context Protocol project, 2026-07-28. <https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices> (accessed 2026-11-30). `src-protocols-mcp-security-bp`
- **clm-protocols-010** (verified-single)
  - *Linux Foundation Announces the Formation of the Agentic AI Foundation*. Linux Foundation, 2025-12-09. <https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation> (accessed 2026-11-30). `src-protocols-aaif-formation`
- **clm-protocols-014** (verified-single)
  - *Agent2Agent (A2A) Protocol Specification, latest released version 1.0.0*. A2A Project (Linux Foundation), 2026. <https://a2a-protocol.org/latest/specification/> (accessed 2026-11-30). `src-protocols-a2a-spec`
  - *A2A Protocol Surpasses 150 Organizations, Lands in Major Cloud Platforms, and Sees Enterprise Production Use in First Year*. Linux Foundation, 2026-04-09. <https://www.linuxfoundation.org/press/a2a-protocol-surpasses-150-organizations-lands-in-major-cloud-platforms-and-sees-enterprise-production-use-in-first-year> (accessed 2026-11-30). `src-protocols-lf-a2a-150`
- **clm-protocols-021** (verified-single)
  - Annie Palmer; Ashley Capoot. *OpenAI retreats from Instant Checkout as retailers build ChatGPT apps*. CNBC, 2026-03-20. <https://www.cnbc.com/2026/03/20/open-ai-agentic-shopping-etsy-shopify-walmart-amazon.html> (accessed 2026-11-30). `src-gap-weak-west-companies-cnbc-retreat`
- **clm-protocols-022** (verified-single)
  - Annie Palmer; Ashley Capoot. *OpenAI retreats from Instant Checkout as retailers build ChatGPT apps*. CNBC, 2026-03-20. <https://www.cnbc.com/2026/03/20/open-ai-agentic-shopping-etsy-shopify-walmart-amazon.html> (accessed 2026-11-30). `src-gap-weak-west-companies-cnbc-retreat`
- **clm-protocols-026** (company-claim)
  - *Manage agentic checkout for ChatGPT (Shopify Changelog)*. Shopify, 2026-11-23. <https://changelog.shopify.com/posts/manage-whether-ai-agents-can-buy-your-products-for-shoppers-through-chatgpt> (accessed 2026-11-30). `src-ai-platforms-shopify-changelog-chatgpt`
  - *ChatGPT Instant Checkout Retired: What Sellers Should Do Now*. Brandefyn, 2026-11-26. <https://www.brandefyn.com/blog/chatgpt-instant-checkout-retired> (accessed 2026-11-30). `src-protocols-brandefyn-shopify-chatgpt`
- **clm-protocols-031** (verified-single)
  - *Getting started with Universal Commerce Protocol on Google*. Google, n.d. <https://developers.google.com/merchant/ucp> (accessed 2026-11-30). `src-ai-platforms-google-ucp-dev`
- **clm-protocols-032** (verified-single)
  - *Shopify developer documentation: agents*. Shopify, n.d. <https://shopify.dev/docs/agents> (accessed 2026-11-30). `src-gap-blocking-census-shopify-dev-agents`
- **clm-protocols-034** (verified-multiple)
  - *Agentic Commerce Protocol*. OpenAI and Stripe, n.d. <https://www.agenticcommerce.dev/> (accessed 2026-11-30). `src-ai-platforms-acp-site`
  - *Universal Commerce Protocol (UCP) home page, endorser logos*. UCP project (Google and co-developers), n.d. <https://ucp.dev/> (accessed 2026-11-30). `src-gap-weak-asia-companies-ucp-site`
- **clm-protocols-042** (verified-single)
  - *Visa Intelligent Commerce (developer documentation)*. Visa, n.d. <https://developer.visa.com/capabilities/visa-intelligent-commerce> (accessed 2026-11-30). `src-protocols-visa-vic-dev`
- **clm-protocols-045** (company-claim)
  - *Europe is Building the Foundations for Trusted Agentic Commerce*. Mastercard, 2026-06-02. <https://newsroom.mastercard.com/news/europe/en/perspectives/en/2026/europe-is-building-the-foundations-for-trusted-agentic-commerce/> (accessed 2026-11-30). `src-payments-mc-europe-2026`
- **clm-protocols-049** (verified-single)
  - *HTTP Message Signatures for automated traffic (draft-ietf-webbotauth-httpsig-protocol-01)*. IETF, 2026-10-29. <https://www.ietf.org/archive/id/draft-ietf-webbotauth-httpsig-protocol-01.html> (accessed 2026-11-30). `src-protocols-ietf-webbotauth-protocol-01`
  - *RFC 9421: HTTP Message Signatures*. RFC Editor / IETF, 2024-02. <https://www.rfc-editor.org/rfc/rfc9421.html> (accessed 2026-11-30). `src-protocols-rfc9421`
- **clm-protocols-052** (verified-single)
  - *The OAuth 2.1 Authorization Framework (draft-ietf-oauth-v2-1-17), datatracker*. IETF, 2026-10-31. <https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/> (accessed 2026-11-30). `src-protocols-ietf-oauth-v21`
- **clm-protocols-054** (verified-single)
  - *OAuth for AI agents on behalf of users (draft-oauth-ai-agents-on-behalf-of-user-02)*. IETF (individual submission), 2026-02-27. <https://datatracker.ietf.org/doc/draft-oauth-ai-agents-on-behalf-of-user/> (accessed 2026-11-30). `src-protocols-ietf-obo-agents`
- **clm-protocols-064** (verified-single)
  - Jeremy Howard. *The /llms.txt file (proposal)*. llmstxt.org, 2024-09-03. <https://llmstxt.org/> (accessed 2026-11-30). `src-protocols-llmstxt-org`
  - *AnswerDotAI/llms-txt repository metadata (GitHub API)*. GitHub, 2024-09-01. <https://github.com/AnswerDotAI/llms-txt> (accessed 2026-11-30). `src-protocols-llmstxt-github`
- **clm-protocols-065** (verified-single)
  - *We Analyzed 137K Sites: 97% of llms.txt Files Never Get Read*. Ahrefs, 2026-06-15. <https://ahrefs.com/blog/llmstxt-study/> (accessed 2026-11-30). `src-protocols-ahrefs-llmstxt`
- **clm-regulation-002** (verified-single)
  - *Using AI agents: complying with consumer law*. Competition and Markets Authority, 2026-03-09. <https://www.gov.uk/government/publications/complying-with-consumer-law-when-using-ai-agents/complying-with-consumer-law-when-using-ai-agents> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-cma-guidance`
- **clm-regulation-003** (verified-single)
  - *Using AI agents: complying with consumer law*. Competition and Markets Authority, 2026-03-09. <https://www.gov.uk/government/publications/complying-with-consumer-law-when-using-ai-agents/complying-with-consumer-law-when-using-ai-agents> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-cma-guidance`
- **clm-regulation-004** (verified-single)
  - *Agentic AI and consumers*. Competition and Markets Authority, 2026-03-09. <https://www.gov.uk/government/publications/agentic-ai-and-consumers/agentic-ai-and-consumers> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-cma-research`
- **clm-regulation-005** (verified-single)
  - *Agentic AI and consumers*. Competition and Markets Authority, 2026-03-09. <https://www.gov.uk/government/publications/agentic-ai-and-consumers/agentic-ai-and-consumers> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-cma-research`
- **clm-regulation-007** (verified-single)
  - *Agentic AI and consumers*. Competition and Markets Authority, 2026-03-09. <https://www.gov.uk/government/publications/agentic-ai-and-consumers/agentic-ai-and-consumers> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-cma-research`
  - *Using AI agents: complying with consumer law*. Competition and Markets Authority, 2026-03-09. <https://www.gov.uk/government/publications/complying-with-consumer-law-when-using-ai-agents/complying-with-consumer-law-when-using-ai-agents> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-cma-guidance`
  - *AI Foundation Models: Update paper*. Competition and Markets Authority, 2024-04-11. <https://www.gov.uk/government/publications/ai-foundation-models-update-paper> (accessed 2026-11-30). `src-regulation-cma-fm-update`
- **clm-regulation-012** (verified-single)
  - *CMA provisionally finds that viagogo may have broken the law on hidden fees*. Competition and Markets Authority, 2026-11-19. <https://www.gov.uk/government/news/cma-provisionally-finds-that-viagogo-may-have-broken-the-law-on-hidden-fees> (accessed 2026-11-30). `src-regulation-cma-viagogo-provisional`
  - *Online retailers: including mandatory delivery fees in the total price (open letter)*. Competition and Markets Authority, 2026-11-02. <https://www.gov.uk/government/publications/online-retailers-including-mandatory-delivery-fees-in-the-total-price> (accessed 2026-11-30). `src-regulation-cma-delivery-fees-letter`
- **clm-regulation-014** (unverified)
  - *CMA launches major consumer protection drive focused on online pricing practices*. Competition and Markets Authority, 2025-11-18. <https://www.gov.uk/government/news/cma-launches-major-consumer-protection-drive-focused-on-online-pricing-practices> (accessed 2026-11-30). `src-regulation-cma-pricing-drive`
  - *Online retailers: including mandatory delivery fees in the total price (open letter)*. Competition and Markets Authority, 2026-11-02. <https://www.gov.uk/government/publications/online-retailers-including-mandatory-delivery-fees-in-the-total-price> (accessed 2026-11-30). `src-regulation-cma-delivery-fees-letter`
- **clm-regulation-015** (verified-single)
  - *Protecting people and businesses in an agentic economy: a joint statement by DRCF members*. Digital Regulation Cooperation Forum (CMA, FCA, ICO, Ofcom), 2026-10-30. <https://www.drcf.org.uk/siteassets/drcf/pdf-files/drcf-joint-statement-protecting-people-and-businesses-in-and-agentic-economy2.pdf?v=427414> (accessed 2026-11-30). `src-regulation-drcf-joint-statement`
- **clm-regulation-017** (verified-single)
  - *DRCF Joint Letter on Personal AI Agents (letter to the Chancellor, DCMS and DSIT Secretaries of State and the Minister for AI)*. Digital Regulation Cooperation Forum (CMA, FCA, ICO, Ofcom), 2026-11-16. <https://www.drcf.org.uk/siteassets/drcf/pdf-files/agentic-ai/drcf-joint-letter-on-personal-ai-agents-sent-to-the-chancellor-secretary-of-state-for-digital-culture-media-and-sport-secretary-of-state-for-business-innovation-science-and-trade-and-the-minister-for-ai.pdf?v=428032> (accessed 2026-11-30). `src-regulation-drcf-letter-ministers-pdf`
  - *DRCF joint letter on personal AI agents sent to the Chancellor, DCMS and DSIT Secretaries of State and the Minister for AI*. Digital Regulation Cooperation Forum (CMA, FCA, ICO, Ofcom), 2026-11-16. <https://www.drcf.org.uk/publications/joint-statements/drcf-joint-letter-personal-ai-agents> (accessed 2026-11-30). `src-regulation-drcf-letter-ministers`
- **clm-regulation-021** (verified-single)
  - *The Future of Agentic AI: foresight paper*. Digital Regulation Cooperation Forum, 2026-03-31. <https://www.drcf.org.uk/siteassets/drcf/pdf-files/drcf-the-future-of-agentic-ai-foresight-paper.pdf?v=415479> (accessed 2026-11-30). `src-regulation-drcf-foresight`
- **clm-regulation-024** (verified-single)
  - *Our approach to Agentic AI*. Financial Conduct Authority, 2026-11-24. <https://www.fca.org.uk/firms/innovation/ai-approach/agentic-ai> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-fca-agentic`
- **clm-regulation-025** (verified-single)
  - *Our approach to Agentic AI*. Financial Conduct Authority, 2026-11-24. <https://www.fca.org.uk/firms/innovation/ai-approach/agentic-ai> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-fca-agentic`
- **clm-regulation-034** (verified-single)
  - *ICO tech futures: Agentic AI*. Information Commissioner's Office, 2026-01-08. <https://ico.org.uk/about-the-ico/research-reports-impact-and-evaluation/research-and-reports/technology-and-innovation/tech-horizons-and-ico-tech-futures/ico-tech-futures-agentic-ai/> (accessed 2026-11-30). `src-regulation-ico-tech-futures-agentic`
  - *AI'll get that! Agentic commerce could signal the dawn of personal shopping 'AI-gents'*. Information Commissioner's Office, 2026-01-08. <https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2026/01/ai-ll-get-that/> (accessed 2026-11-30). `src-regulation-ico-agentic-commerce-news`
- **clm-regulation-036** (verified-single)
  - *UK GDPR Article 22C (safeguards for automated decision-making), as inserted by the Data (Use and Access) Act 2025*. legislation.gov.uk (The National Archives), 2026-02-05. <https://www.legislation.gov.uk/eur/2016/679/article/22C> (accessed 2026-11-30). `src-regulation-ukgdpr-art22c`
- **clm-regulation-039** (verified-single)
  - *Consumer Rights Act 2015, section 49 (service to be performed with reasonable care and skill)*. legislation.gov.uk (The National Archives), 2015-03-26. <https://www.legislation.gov.uk/ukpga/2015/15/section/49> (accessed 2026-11-30). `src-regulation-cra2015-s49`
  - *Consumer Rights Act 2015, section 62 (requirement for contract terms and notices to be fair)*. legislation.gov.uk (The National Archives), 2015-03-26. <https://www.legislation.gov.uk/ukpga/2015/15/section/62> (accessed 2026-11-30). `src-regulation-cra2015-s62`
- **clm-regulation-047** (verified-single)
  - *Proposal for a Regulation on promoting fair business-to-consumer commercial practices (Digital Fairness Act), COM(2026) 1100 final*. European Commission, 2026-11-11. <https://commission.europa.eu/document/download/0575d59f-554f-4a9e-b54b-e6b717175809_en?filename=Proposal%20for%20a%20Digital%20Fairness%20Act_0.pdf> (accessed 2026-11-30). `src-regulation-eu-dfa-proposal`
  - *Digital Fairness Act proposal (policy page)*. European Commission, 2026-11-11. <https://commission.europa.eu/law/law-topic/consumer-protection-law/digital-fairness-act_en> (accessed 2026-11-30). `src-regulation-eu-dfa-page`
- **clm-regulation-048** (verified-single)
  - *Proposal for a Regulation on promoting fair business-to-consumer commercial practices (Digital Fairness Act), COM(2026) 1100 final*. European Commission, 2026-11-11. <https://commission.europa.eu/document/download/0575d59f-554f-4a9e-b54b-e6b717175809_en?filename=Proposal%20for%20a%20Digital%20Fairness%20Act_0.pdf> (accessed 2026-11-30). `src-regulation-eu-dfa-proposal`
- **clm-regulation-049** (verified-single)
  - *Proposal for a Regulation on promoting fair business-to-consumer commercial practices (Digital Fairness Act), COM(2026) 1100 final*. European Commission, 2026-11-11. <https://commission.europa.eu/document/download/0575d59f-554f-4a9e-b54b-e6b717175809_en?filename=Proposal%20for%20a%20Digital%20Fairness%20Act_0.pdf> (accessed 2026-11-30). `src-regulation-eu-dfa-proposal`
- **clm-regulation-050** (verified-single)
  - *Proposal for a Regulation on promoting fair business-to-consumer commercial practices (Digital Fairness Act), COM(2026) 1100 final*. European Commission, 2026-11-11. <https://commission.europa.eu/document/download/0575d59f-554f-4a9e-b54b-e6b717175809_en?filename=Proposal%20for%20a%20Digital%20Fairness%20Act_0.pdf> (accessed 2026-11-30). `src-regulation-eu-dfa-proposal`
- **clm-regulation-052** (verified-single)
  - *Commission provides guidance to Google for AI interoperability on Android and sharing of Google Search data under the DMA*. European Commission, 2026-07-16. <https://digital-markets-act.ec.europa.eu/commission-provides-guidance-google-ai-interoperability-android-and-sharing-google-search-data-under-2026-07-16_en> (accessed 2026-11-30). `src-regulation-dma-google-ai-interop`
- **clm-regulation-060** (unverified)
  - *Proposal for a Regulation on promoting fair business-to-consumer commercial practices (Digital Fairness Act), COM(2026) 1100 final*. European Commission, 2026-11-11. <https://commission.europa.eu/document/download/0575d59f-554f-4a9e-b54b-e6b717175809_en?filename=Proposal%20for%20a%20Digital%20Fairness%20Act_0.pdf> (accessed 2026-11-30). `src-regulation-eu-dfa-proposal`
  - *Commission provides guidance to Google for AI interoperability on Android and sharing of Google Search data under the DMA*. European Commission, 2026-07-16. <https://digital-markets-act.ec.europa.eu/commission-provides-guidance-google-ai-interoperability-android-and-sharing-google-search-data-under-2026-07-16_en> (accessed 2026-11-30). `src-regulation-dma-google-ai-interop`
  - *Our approach to Agentic AI*. Financial Conduct Authority, 2026-11-24. <https://www.fca.org.uk/firms/innovation/ai-approach/agentic-ai> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-fca-agentic`
  - *Using AI agents: complying with consumer law*. Competition and Markets Authority, 2026-03-09. <https://www.gov.uk/government/publications/complying-with-consumer-law-when-using-ai-agents/complying-with-consumer-law-when-using-ai-agents> (accessed 2026-11-30). `src-gap-uk-agent-payments-law-cma-guidance`
  - *Protecting people and businesses in an agentic economy: a joint statement by DRCF members*. Digital Regulation Cooperation Forum (CMA, FCA, ICO, Ofcom), 2026-10-30. <https://www.drcf.org.uk/siteassets/drcf/pdf-files/drcf-joint-statement-protecting-people-and-businesses-in-and-agentic-economy2.pdf?v=427414> (accessed 2026-11-30). `src-regulation-drcf-joint-statement`
- **clm-uk-retail-002** (verified-single)
  - *Tesco product page fetch attempt (HTTP 403)*. Project observation (curl / WebFetch, 2026-11-30), 2026-11-30. <https://www.tesco.com/groceries/en-GB/products/254656543> (accessed 2026-11-30). `src-uk-retail-obs-tesco-pdp`
  - *Attempts to read Tesco, Sainsbury's and Argos terms pages (HTTP 403)*. Project observation (curl / WebFetch, 2026-11-30), 2026-11-30. <https://www.tesco.com/help/terms-and-conditions> (accessed 2026-11-30). `src-uk-retail-obs-terms-blocked`
- **clm-uk-retail-004** (verified-single)
  - *Sainsbury's product page fetch attempt (HTTP 403)*. Project observation (curl / WebFetch, 2026-11-30), 2026-11-30. <https://www.sainsburys.co.uk/gol-ui/product/sainsburys-british-semi-skimmed-milk-227l-4-pint> (accessed 2026-11-30). `src-uk-retail-obs-sainsburys-pdp`
  - *Argos product page fetch attempt (HTTP 403)*. Project observation (curl / WebFetch, 2026-11-30), 2026-11-30. <https://www.argos.co.uk/product/9520103> (accessed 2026-11-30). `src-uk-retail-obs-argos-pdp`
  - *Attempts to read Tesco, Sainsbury's and Argos terms pages (HTTP 403)*. Project observation (curl / WebFetch, 2026-11-30), 2026-11-30. <https://www.tesco.com/help/terms-and-conditions> (accessed 2026-11-30). `src-uk-retail-obs-terms-blocked`
- **clm-uk-retail-008** (verified-single)
  - *Asda product page fetch attempt (Cloudflare challenge)*. Project observation (curl / WebFetch, 2026-11-30), 2026-11-30. <https://www.asda.com/groceries/product/milk/asda-british-semi-skimmed-milk-4-pints/910000447328> (accessed 2026-11-30). `src-uk-retail-obs-asda-pdp`
- **clm-uk-retail-011** (verified-single)
  - *Aldi UK robots.txt*. Aldi Stores Ltd, n.d. <https://www.aldi.co.uk/robots.txt> (accessed 2026-11-30). `src-uk-retail-aldi-robots`
- **clm-uk-retail-013** (verified-multiple)
  - *Tesco robots.txt (Wayback Machine capture of 10 November 2026)*. Tesco Stores Ltd, 2026-11-10. <https://www.tesco.com/robots.txt> (accessed 2026-11-30). `src-uk-retail-tesco-robots`
  - *Sainsbury's robots.txt (Wayback Machine capture of 1 May 2026)*. J Sainsbury plc, 2026-05-01. <https://www.sainsburys.co.uk/robots.txt> (accessed 2026-11-30). `src-uk-retail-sainsburys-robots`
  - *Argos robots.txt (Wayback Machine capture of 25 November 2026)*. Argos Ltd, 2026-11-25. <https://www.argos.co.uk/robots.txt> (accessed 2026-11-30). `src-uk-retail-argos-robots`
  - *Asda robots.txt for www.asda.com (Wayback Machine capture of 1 May 2026)*. Asda Stores Ltd, 2025-08-21. <https://www.asda.com/robots.txt> (accessed 2026-11-30). `src-uk-retail-asda-robots`
  - *Asda Groceries robots.txt (groceries.asda.com)*. Asda Stores Ltd, n.d. <https://groceries.asda.com/robots.txt> (accessed 2026-11-30). `src-uk-retail-asda-groceries-robots`
  - *Morrisons Groceries robots.txt*. Wm Morrison Supermarkets Ltd, n.d. <https://groceries.morrisons.com/robots.txt> (accessed 2026-11-30). `src-uk-retail-morrisons-groceries-robots`
  - *Ocado robots.txt*. Ocado Retail Ltd, n.d. <https://www.ocado.com/robots.txt> (accessed 2026-11-30). `src-uk-retail-ocado-robots`
  - *Aldi UK robots.txt*. Aldi Stores Ltd, n.d. <https://www.aldi.co.uk/robots.txt> (accessed 2026-11-30). `src-uk-retail-aldi-robots`
  - *Lidl GB robots.txt*. Lidl Great Britain Ltd, n.d. <https://www.lidl.co.uk/robots.txt> (accessed 2026-11-30). `src-uk-retail-lidl-robots`
- **clm-uk-retail-017** (verified-single)
  - *Morrisons Groceries product page (Maggi Air Fryer Fajita) JSON-LD spot-check*. Project observation (curl / WebFetch, 2026-11-30), 2026-11-30. <https://groceries.morrisons.com/products/maggi-air-fryer-fajita/114486504> (accessed 2026-11-30). `src-uk-retail-obs-morrisons-pdp`
  - *Ocado product page (Sure Men anti-perspirant) JSON-LD spot-check*. Project observation (curl / WebFetch, 2026-11-30), 2026-11-30. <https://www.ocado.com/products/sure-men-maximum-protection-clean-scent-anti-perspirant-stick/44262011> (accessed 2026-11-30). `src-uk-retail-obs-ocado-pdp`
- **clm-uk-retail-022** (verified-single)
  - *Ocado Terms and Conditions: Purchase (Consumer and Business Customers)*. Ocado Retail Ltd, n.d. <https://www.ocado.com/content/terms-conditions-purchase-consumer> (accessed 2026-11-30). `src-uk-retail-ocado-terms`
- **clm-uk-retail-023** (verified-single)
  - *Ocado Terms and Conditions: Purchase (Consumer and Business Customers)*. Ocado Retail Ltd, n.d. <https://www.ocado.com/content/terms-conditions-purchase-consumer> (accessed 2026-11-30). `src-uk-retail-ocado-terms`
- **clm-uk-retail-024** (verified-single)
  - *Morrisons Groceries Terms and Conditions of Sale*. Wm Morrison Supermarkets Ltd, n.d. <https://groceries.morrisons.com/content/terms-and-conditions?type=componentized> (accessed 2026-11-30). `src-uk-retail-morrisons-terms`
- **clm-uk-retail-026** (verified-multiple)
  - *Tesco launches large-scale colleague trial of new AI assistant, designed to lighten the load for customers*. Tesco PLC, 2026-04-09. <https://www.tescoplc.com/tesco-launches-large-scale-colleague-trial-of-new-ai-assistant-designed-to-lighten-the-load-for-customers/> (accessed 2026-11-30). `src-uk-retail-tesco-ai-assistant`
  - *Tesco pilots AI-powered shopping assistant*. Retail Systems, 2026-04-09. <https://retail-systems.com/rs/Tesco_pilots_AI_powered_shopping_assistant.php> (accessed 2026-11-30). `src-uk-retail-retailsystems-tesco`
- **clm-uk-retail-029** (verified-multiple)
  - *Tesco PLC Interim Results 2026/27 (26 weeks ended 29 August 2026)*. Tesco PLC, 2026-10-08. <https://www.tescoplc.com/interim-results-202627/> (accessed 2026-11-30). `src-uk-retail-tesco-interims-2627`
  - *Tesco signals intent to lead UK agentic commerce*. Retail Technology, 2026-09-08. <https://www.retailtechnology.co.uk/news/8758/tesco-signals-intent-to-lead-uk-agentic-commerce/> (accessed 2026-11-30). `src-uk-retail-retailtech-tesco-agentic`
- **clm-uk-retail-033** (company-claim)
  - *Tesco PLC Preliminary Results 2025/26*. Tesco PLC, 2026-04-16. <https://www.tescoplc.com/preliminary-results-202526/> (accessed 2026-11-30). `src-uk-retail-tesco-prelims-2526`
  - *Adobe & Tesco enter strategic AI partnership to personalise experiences and reward loyalty for Tesco's customers*. Tesco PLC, 2026-04-13. <https://www.tescoplc.com/adobe-tesco-enter-strategic-ai-partnership-to-personalise-experiences-and-reward-loyalty-for-tesco-s-customers/> (accessed 2026-11-30). `src-uk-retail-tesco-adobe`
- **clm-uk-retail-040** (company-claim)
  - *Muse from Meta gives customers even more choice in how they shop with Sainsbury's*. J Sainsbury plc, 2026-11-24. <https://corporate.sainsburys.co.uk/news/press-releases/muse-from-meta-gives-customers-even-more-choice-in-how-they-shop-with-sainsbury-s/> (accessed 2026-11-30). `src-gap-meta-apple-muse-sainsburys-muse`
- **clm-uk-retail-041** (company-claim)
  - *Muse from Meta gives customers even more choice in how they shop with Sainsbury's*. J Sainsbury plc, 2026-11-24. <https://corporate.sainsburys.co.uk/news/press-releases/muse-from-meta-gives-customers-even-more-choice-in-how-they-shop-with-sainsbury-s/> (accessed 2026-11-30). `src-gap-meta-apple-muse-sainsburys-muse`
- **clm-uk-retail-042** (company-claim)
  - *Muse from Meta gives customers even more choice in how they shop with Sainsbury's*. J Sainsbury plc, 2026-11-24. <https://corporate.sainsburys.co.uk/news/press-releases/muse-from-meta-gives-customers-even-more-choice-in-how-they-shop-with-sainsbury-s/> (accessed 2026-11-30). `src-gap-meta-apple-muse-sainsburys-muse`
- **clm-uk-retail-066** (verified-multiple)
  - *Tesco launches large-scale colleague trial of new AI assistant, designed to lighten the load for customers*. Tesco PLC, 2026-04-09. <https://www.tescoplc.com/tesco-launches-large-scale-colleague-trial-of-new-ai-assistant-designed-to-lighten-the-load-for-customers/> (accessed 2026-11-30). `src-uk-retail-tesco-ai-assistant`
  - *Muse from Meta gives customers even more choice in how they shop with Sainsbury's*. J Sainsbury plc, 2026-11-24. <https://corporate.sainsburys.co.uk/news/press-releases/muse-from-meta-gives-customers-even-more-choice-in-how-they-shop-with-sainsbury-s/> (accessed 2026-11-30). `src-gap-meta-apple-muse-sainsburys-muse`
  - *Adobe & Tesco enter strategic AI partnership to personalise experiences and reward loyalty for Tesco's customers*. Tesco PLC, 2026-04-13. <https://www.tescoplc.com/adobe-tesco-enter-strategic-ai-partnership-to-personalise-experiences-and-reward-loyalty-for-tesco-s-customers/> (accessed 2026-11-30). `src-uk-retail-tesco-adobe`
  - *Morrisons appoints Chief AI Officer*. Wm Morrison Supermarkets Ltd, 2026-09-24. <https://www.morrisons-corporate.com/media-centre/corporate-news/morrisons-appoints-chief-ai-officer/> (accessed 2026-11-30). `src-uk-retail-morrisons-chief-ai`
- **clm-uk-smb-001** (verified-single)
  - *Business population estimates for the UK and regions 2025: statistical release*. Department for Business and Trade, 2025-10-02. <https://www.gov.uk/government/statistics/business-population-estimates-2025/business-population-estimates-for-the-uk-and-regions-2025-statistical-release> (accessed 2026-11-30). `src-uk-smb-dbt-bpe-2025`
- **clm-uk-smb-004** (verified-single)
  - *Business population estimates for the UK and regions 2025: statistical release*. Department for Business and Trade, 2025-10-02. <https://www.gov.uk/government/statistics/business-population-estimates-2025/business-population-estimates-for-the-uk-and-regions-2025-statistical-release> (accessed 2026-11-30). `src-uk-smb-dbt-bpe-2025`
- **clm-uk-smb-007** (verified-single)
  - *UK Business Data Survey 2024*. Department for Science, Innovation and Technology, 2024-06-27. <https://www.gov.uk/government/statistics/uk-business-data-survey-2024/uk-business-data-survey-2024> (accessed 2026-11-30). `src-uk-smb-dsit-ukbds-2024`
  - *A third of UK businesses remain offline despite digital growth*. Workplace Journal, 2025-09-30. <https://workplacejournal.co.uk/2025/09/a-third-of-uk-businesses-remain-offline-despite-digital-growth/> (accessed 2026-11-30). `src-uk-smb-workplacejournal-2025`
- **clm-uk-smb-008** (verified-single)
  - *UK Business Data Survey 2026*. Department for Culture, Media and Sport; Department for Science, Innovation and Technology, 2026-06-18. <https://www.gov.uk/government/statistics/uk-business-data-survey-2026/uk-business-data-survey-2026> (accessed 2026-11-30). `src-uk-smb-dsit-ukbds-2026`
- **clm-uk-smb-009** (verified-single)
  - *UK Business Data Survey 2026*. Department for Culture, Media and Sport; Department for Science, Innovation and Technology, 2026-06-18. <https://www.gov.uk/government/statistics/uk-business-data-survey-2026/uk-business-data-survey-2026> (accessed 2026-11-30). `src-uk-smb-dsit-ukbds-2026`
- **clm-uk-smb-010** (verified-single)
  - *UK Business Data Survey 2026*. Department for Culture, Media and Sport; Department for Science, Innovation and Technology, 2026-06-18. <https://www.gov.uk/government/statistics/uk-business-data-survey-2026/uk-business-data-survey-2026> (accessed 2026-11-30). `src-uk-smb-dsit-ukbds-2026`
- **clm-uk-smb-014** (verified-single)
  - *Local Consumer Review Survey 2026*. BrightLocal, 2026-02-11. <https://www.brightlocal.com/research/local-consumer-review-survey/> (accessed 2026-11-30). `src-gap-uk-demand-economics-brightlocal-lcrs-2026`
- **clm-uk-smb-017** (verified-single)
  - *AI features and your website*. Google Search Central, n.d. <https://developers.google.com/search/docs/appearance/ai-features> (accessed 2026-11-30). `src-uk-smb-google-ai-features-doc`
- **clm-uk-smb-018** (verified-single)
  - *AI features and your website*. Google Search Central, n.d. <https://developers.google.com/search/docs/appearance/ai-features> (accessed 2026-11-30). `src-uk-smb-google-ai-features-doc`
- **clm-uk-smb-019** (verified-single)
  - *Add or claim your Business Profile*. Google (Business Profile Help), n.d. <https://support.google.com/business/answer/2911778?hl=en-GB> (accessed 2026-11-30). `src-uk-smb-google-gbp-claim`
- **clm-uk-smb-020** (verified-single)
  - *Local business (LocalBusiness) structured data*. Google Search Central, n.d. <https://developers.google.com/search/docs/appearance/structured-data/local-business> (accessed 2026-11-30). `src-uk-smb-google-localbusiness-sd`
- **clm-uk-smb-023** (verified-single)
  - *Automated calls from Google (Business Profile Help)*. Google (Business Profile Help), n.d. <https://support.google.com/business/answer/16190256?hl=en-GB> (accessed 2026-11-30). `src-uk-smb-google-gbp-automated-calls`
- **clm-uk-smb-024** (company-claim)
  - *Use Google Search AI Mode to book restaurants in the UK*. Google, 2026-04-10. <https://blog.google/company-news/inside-google/around-the-globe/google-europe/united-kingdom/ai-mode-restaurants-uk/> (accessed 2026-11-30). `src-uk-smb-google-uk-ai-mode-restaurants`
- **clm-uk-smb-027** (company-claim)
  - *ChatGPT release notes*. OpenAI, 2026-11. <https://help.openai.com/en/articles/6825453-chatgpt-release-notes> (accessed 2026-11-30). `src-uk-smb-openai-release-notes`
- **clm-uk-smb-029** (company-claim)
  - *Introducing Apple Business*. Apple, 2026-03-24. <https://www.apple.com/newsroom/2026/03/introducing-apple-business-a-new-all-in-one-platform-for-businesses-of-all-sizes/> (accessed 2026-11-30). `src-gap-uk-smb-channels-apple-business`
- **clm-uk-smb-030** (company-claim)
  - *Fresha Becomes First Beauty and Wellness Marketplace to Launch Bookings via ChatGPT and Claude (Business Wire via Yahoo Finance)*. Business Wire / Yahoo Finance, 2026-08-04. <https://finance.yahoo.com/technology/ai/articles/fresha-becomes-first-beauty-wellness-132700051.html> (accessed 2026-11-30). `src-gap-uk-smb-channels-fresha-launch`
- **clm-uk-smb-032** (company-claim)
  - *Checkatrade is Now Available Within ChatGPT (Insight DIY)*. Insight DIY, 2026-04-20. <https://www.insightdiy.co.uk/news/checkatrade-is-now-available-within-chatgpt/16343.htm> (accessed 2026-11-30). `src-gap-uk-smb-channels-checkatrade-insightdiy`
- **clm-uk-smb-043** (verified-single)
  - Crystal Carter. *Debunking LLMs.txt myths*. Wix Studio AI Search Lab, 2026-06-01. <https://www.wix.com/studio/ai-search-lab/llms-txt-myths> (accessed 2026-11-30). `src-uk-smb-wix-llmstxt-myths`
- **clm-uk-smb-054** (company-claim)
  - *InstaWebsite 'Agent-Ready Websites' page*. Codemind Ltd (InstaWebsite), n.d. <https://instawebsite.co.uk/agent-ready> (accessed 2026-11-30). `src-uk-smb-instawebsite-agent-ready`
  - *instawebsite.co.uk /.well-known/ai-plugin.json*. Codemind Ltd (InstaWebsite), n.d. <https://instawebsite.co.uk/.well-known/ai-plugin.json> (accessed 2026-11-30). `src-uk-smb-instawebsite-aiplugin`
