# Agentic commerce scenarios for 2027, 2030 and 2035

*As of 30 November 2026. Author: Iraj Hettiarachchige (Codemind Ltd, UK). Machine-readable version:
[`scenarios.json`](scenarios.json). Annual checks: [`tracking.md`](tracking.md).*

> **Conflict of interest.** Codemind Ltd sells websites to UK small businesses (InstaWebsite). A
> finding that agent adoption will be fast would suit that business. Every number below is derived
> from registry claims with the arithmetic shown. Low and stall cases get the same space as high
> ones. Nothing here is advice to buy anything.

> **Status.** The title "Open Your Business to AI Agents or Risk Becoming Invisible" is a hypothesis.
> These scenarios are the project's own hypotheses, built to be tested against it. They are not
> predictions made by any source.

## Contents

1. What is being estimated
2. Where 2026 starts
3. Historical analogues and their pace
4. Why agent adoption may differ
5. The scenarios
6. Checks against published forecasts
7. Counter-scenarios and the "agent rather than marketplace" question
8. Impacts on twelve areas
9. Confidence and limits

## 1. What is being estimated

Published forecasts use incompatible units: McKinsey's "orchestrated" revenue, Salesforce's
"influenced" orders, Morgan Stanley's "agentic shopper" spend, BCG's "assisted" and "autonomous"
spend ([clm-economics-001], [clm-economics-003], [clm-economics-010], [clm-economics-027]). Putting
them side by side overstates agreement. This document therefore uses three metrics with fixed
definitions.

| Metric | Definition | Unit |
|---|---|---|
| **(a) Influenced or executed** | Share of online retail purchase value (B2C) where an AI assistant or agent materially shaped the choice or placed the order. "Materially shaped" means the research started in an AI assistant, an AI search mode or a retailer's own AI assistant, or the shortlist came from one. Includes (c). | % of online retail value |
| **(b) Discovery starts in an AI assistant** | Share of online product-discovery journeys whose first step is an AI assistant (ChatGPT, Gemini app, Copilot, Perplexity, Claude, Meta AI, Google AI Mode) rather than a search results page, marketplace search box, social feed or retailer site. | % of journeys |
| **(c) Agent-executed** | Share of online retail purchase value where an AI agent, not the person, submits the order. This includes cases where the person gives a one-tap confirmation. It covers an assistant's own checkout, a platform agent buying on a merchant's site, and a browser agent. | % of online retail value |

All three are shares **of online retail**, not of all retail. The UK online share of retail has
been nearly flat since 2022: 26.6-27.5% a year in 2022-25, and 27.5-29.3% a month in January-October
2026 ([clm-gap-uk-demand-economics-025], [clm-gap-uk-demand-economics-026]). Nothing in the registry shows agents increasing it. Agents may
redistribute existing online spending more than they add to it. B2B purchasing, travel and local
service bookings are discussed under impacts but not modelled.

**Regions.** "UK" means the UK market. "Global" is a judgement band anchored on US data. US data
make up most of the registry, and China appears in it only through company claims. No global
survey of these metrics was found.

## 2. Where 2026 starts

### (a) Influenced or executed, 2026

Three independent kinds of input put bounds on the 2026 level.

| Bound | Input | Arithmetic | Result |
|---|---|---|---|
| Floor: orders arriving by a click from an AI assistant | AI supplies under 1% of retailer traffic ([clm-economics-013]) and 0.17% of the average site's traffic ([clm-gap-uk-demand-economics-018]). AI visits convert 68% better ([clm-economics-032]). | 0.17% x 1.68 = 0.3%; 1% x 1.68 = 1.7% | about 0.3-1.7% of orders |
| Survey middle: research starts in AI (US) | 7.26% name ChatGPT as their first stop for shopping searches ([clm-paper-additions-005]). 19% of US adults begin retail research with AI, including Google's AI features ([clm-paper-additions-004]). | If those shoppers buy online at average rates and the assistant shaped those purchases | about 7-19% (US) |
| Ceiling: vendor "influenced" share | Salesforce: AI and agents influenced 20% of global Cyber Week 2025 orders ([clm-economics-027]). This definition includes on-site recommendations and service chat, so it over-counts "material" influence. | taken as is | about 20% (global, peak week) |

The floor understates the level, because many people research in an assistant and then go
directly to a shop or a search engine. That is why some AI traffic appears as "direct"
([clm-gap-uk-demand-economics-018]). The survey middle and the vendor ceiling agree on roughly
**7-20%** for the US and the world. The low end is set at **5%** by judgement: a journey that starts
in AI does not always end in a purchase the AI shaped, and survey samples skew towards people who use
AI. That judgement puts the low end roughly 3 to 17 times above the behavioural floor (0.3-1.7%); a
lower base is tested in section 5.

For the UK, Salesforce found 25% of UK AI shoppers say general assistants often introduce them to
new brands, against 31% in the US ([clm-economics-026]). The ratio is 25 / 31 = 0.8. It comes from
a company survey question about brand introduction, not from a measure of spending, and is used for
want of a UK spending measure.
Applying it gives 7 x 0.8 = 5.6% and 20 x 0.8 = 16%, rounded to **UK 5-15%**.

**2026 base: UK 5-15%; global 5-20%.**

### (b) Discovery starts in an AI assistant, 2026

- **US surveys.** 7.26% named ChatGPT as their first stop ([clm-paper-additions-005]). That survey
  did not report other assistants, so the true figure is higher. 19% begin with AI, counting
  Google's own AI features ([clm-paper-additions-004]). That gives a US range of **7-19%**.
- **UK proxy from Ofcom.** ChatGPT had 252 million UK visits in August 2025, against about 3 billion
  monthly Google searches ([clm-gap-uk-demand-economics-012]). 252 / (3,000 + 252) = **7.7%** of
  combined sessions. Visits and searches are different units, so this is an order of magnitude only.
  Weighting by shopping intent: e-commerce was about 4.5% of ChatGPT's outbound UK referrals and
  2.2% of Google's ([clm-gap-uk-demand-economics-013]). Then 0.077 x 4.5 / (0.077 x 4.5 + 0.923 x
  2.2) = 0.35 / 2.38 = **about 15%** of shopping-related starts. This assumes both platforms send
  the same number of referrals per session, which is not known. It is an upper estimate.
- **UK from US.** Applying the 0.8 UK/US ratio from (a) to 7-19% gives 6-15%.

**2026 base: UK 5-15%; global 5-20%.** The global upper end allows for China. There, ByteDance's
Doubao had about 345 million and Alibaba's Qwen about 166 million monthly users in Q1 2026
([clm-global-asia-013]). Alibaba says 250 million users have had their first AI-driven shopping
experience through Qwen ([clm-global-asia-009], company claim).

### (c) Agent-executed, 2026

- 8% of consumers in the US, UK, Canada and Australia have had a personal agent buy something
  for them. Only 19% of agent users have used one at checkout ([clm-economics-025], company claim).
  Forrester calls true autonomy "rare" ([clm-economics-020]).
- **Assumption (not sourced):** those consumers put 1-5% of their online spending through agents.
  This fits the hands-on record, where a human stepped in during 39 of 54 published tests
  ([clm-gap-shopping-experiences-077]). The arithmetic is 8% x 1-5% = **0.08-0.4%**, rounded to
  **0.1-0.5%** for the four-country group and the world.
- **UK:** no native in-assistant checkout from OpenAI, Google, Microsoft or Perplexity is open to
  UK consumers ([clm-ai-platforms-065]). Sellers who sell only to UK customers cannot use the
  in-chat checkout routes ([clm-gap-uk-smb-channels-059]). Amazon's Alexa for Shopping launched in
  the UK on 11 November 2026 ([clm-ai-platforms-060]). Visa and Mastercard have disclosed no
  volumes ([clm-payments-011]). The UK figure is therefore below the four-country one.

**2026 base: UK 0-0.2%; global 0.1-0.5%.**

## 3. Historical analogues and their pace

| Shift | Data | Pace (percentage points a year) | Claims |
|---|---|---|---|
| UK online share of retail, 2007-2019 | 3.4% to 19.2% | about 1.3 | [clm-economics-046] |
| UK online share of retail, 2022-2025 | 26.6% to 27.5% | about 0.3 | [clm-gap-uk-demand-economics-025] |
| US mobile share of holiday online transactions | 56.4% in 2025 (54.5% in 2024) | about 3 on average, **assuming** near zero in 2007; about 2 in the latest year | [clm-economics-051] |
| UK smartphone take-up (adults) | 27% (2011) to 78% (2018) | about 7.3 | [clm-economics-048] |
| UK AI tool use (adults) | 31% to 54% in a year | about 23, but Ofcom changed its survey method, so treat with caution | [clm-economics-044], [clm-gap-uk-demand-economics-007] |
| US use of AI for local recommendations | 6% to 45% in a year | about 39 (vendor survey) | [clm-gap-uk-demand-economics-024] |
| Salesforce "AI-influenced" Cyber Week share | 20% (2025) to 21% forecast (2026) | about 1 | [clm-economics-027], [clm-economics-029] |
| Google mobile-friendly ranking | 85% of pages in mobile results compliant about 16 months after launch | sites adapted quickly | [clm-economics-049], [clm-gap-uk-demand-economics-043] |
| Voice shopping (Alexa) | under 1% of online spend in 2017; forecast to reach US$40bn (US) by 2022; about 2% of device owners bought by voice in 2018 (disputed); targets dropped by 2020 | stalled | [clm-paper-additions-006], [clm-paper-additions-007], [clm-paper-additions-008], [clm-gap-uk-demand-economics-046] |
| Google Duplex bookings | about 1 million in about two years | slow, despite Google's distribution | [clm-gap-uk-demand-economics-045] |
| ChatGPT Instant Checkout | launched September 2025; scaled back to discovery by March 2026 | rolled back | [clm-ai-platforms-003], [clm-ai-platforms-005], [clm-protocols-021] |

**Reading.** Two kinds of curve appear. **Tool adoption** (smartphones, AI tools, AI for
recommendations) moves 7 to 40 points a year. **Share of spending through a new channel** (online
retail, mobile transactions, voice) moves 0 to 3 points a year. Metric (b) is about using a tool.
Metric (a) is defined as a share of spending, yet the scenarios give it rates at or above the fastest
spending analogue in the moderate case (3-5 points a year) and the tool-adoption pace in the
accelerated case, on the assumption that AI influence on purchases spreads with AI use. That is a
judgement, tested in section 5. Metric (c) is about spending, so it gets slower rates and a stall
case. The mobile-friendly episode also shows that ranking rules *followed* majority
usage ([clm-economics-050]) and that most sites adapted within about 16 months. That is evidence
against lasting mass invisibility.

## 4. Why agent adoption may differ

### Reasons it may be slower than smartphones or ecommerce

- **Trust and control.** 73% of consumers in the US, UK, Canada and Australia are not comfortable
  giving an agent payment details, and 49% are not interested in agents buying for them
  ([clm-economics-023]). In the UK, 48% fear losing control of what an agent buys
  ([clm-gap-uk-demand-economics-002]). People want to approve the final decision
  ([clm-economics-053]). 62% of UK online adults buy only from companies they recognise
  ([clm-gap-uk-demand-economics-006]). UK trust in big technology firms' handling of data is
  falling ([clm-economics-054]). In one survey 24% said they would never delegate
  ([clm-payments-048]).
- **Errors.** 27% of agent users say an agent bought something too expensive, and 22% had a
  purchase blocked ([clm-economics-024]). Shopping benchmarks remain below 50-65% success on harder
  tasks ([clm-academic-014], [clm-academic-015]). No browser agent is immune to prompt injection
  ([clm-academic-060]).
- **Liability.** No liability shift exists yet for agent transactions ([clm-payments-049]). Amex's
  agent purchase protection covers only certain US cards ([clm-gap-uk-agent-payments-law-034]).
  UK firms report uncertainty about liability and consent ([clm-regulation-032],
  [clm-regulation-029]).
- **Platform gatekeeping.** Amazon blocks third-party agents while running its own buying agent on
  other merchants' sites ([clm-global-west-007], [clm-community-017], [clm-community-024]).
  Booking.com does not authorise AI assistants to book ([clm-gap-blocking-census-023]). In a census,
  14 of 45 large UK sites refused or challenged a single honestly identified request
  ([clm-gap-blocking-census-011]). Ecommerce and smartphones did not face a gatekeeper deciding
  whether the shopper's tool could enter the shop.
- **Payments rules.** UK strong customer authentication is unchanged
  ([clm-gap-uk-agent-payments-law-001]). The Treasury response and FCA rules are scheduled for
  2027-28 ([clm-gap-uk-agent-payments-law-003]). Commercial variable recurring payments do not yet
  cover e-commerce ([clm-gap-uk-agent-payments-law-017], [clm-gap-uk-agent-payments-law-018]).
- **Regulation of the contract itself.** Under the Consumer Contracts Regulations, the consumer
  must explicitly acknowledge the obligation to pay ([clm-gap-uk-agent-payments-law-046]). The EU's
  Digital Fairness Act proposal would let consumers choose which contracts an agent may conclude
  without confirmation ([clm-regulation-047]).
- **UK availability lag.** Most agentic features launch in the US first ([clm-ai-platforms-065],
  [clm-gap-uk-smb-channels-010]).

### Reasons it may be faster

- **No new device or network.** Agents use existing websites, card rails and accounts
  ([clm-economics-002], opinion; [clm-payments-051], [clm-payments-023]). Smartphones needed
  hardware and 4G.
- **Defaults favour exposure.** Shopify turns ChatGPT discovery and checkout on by default for
  eligible stores ([clm-gap-uk-smb-channels-002], [clm-ai-platforms-009]). Cloudflare's default for
  new domains is to allow agents ([clm-gap-blocking-census-037]). Akamai reports that its commerce
  customers mostly only monitor AI bots ([clm-gap-blocking-census-041]).
- **The base is already large.** UK AI tool use has passed half of adults ([clm-economics-044]).
  40% of UK adults say they would let an agent handle routine purchases up to about £200
  ([clm-gap-uk-demand-economics-001], company-sponsored poll).
- **Incumbents are pushing it.** Amazon's Alexa for Shopping is free to signed-in UK customers
  ([clm-ai-platforms-060]), and Amazon says Rufus helped over 300 million customers in 2025
  ([clm-global-west-010]). Price-drop auto-buy in Alexa+ and Rufus already completes orders with the default address
  and card ([clm-gap-shopping-experiences-062]).
- **The legal barrier fell in one US case.** The Ninth Circuit held that the user, not the agent's
  maker, accessed Amazon ([clm-ai-platforms-057]).

## 5. The scenarios

### Method

For each metric and region: **2026 base range + (yearly change in points x years since 2026)**.
The low end uses the low base and low rate. The high end uses the high base and high rate. Caps
apply where a source gives a ceiling. Each end is rounded outward by its own size: to 5 points at 10%
or more, to 1 point from 2% to 10%, and to 0.5 points below that. Rounding outward widens a range
and never narrows it. The full arithmetic for every cell is in `scenarios.json` (`arithmetic` field).

| Scenario | Story | Rate for (a) | Rate for (b) | Rule for (c) | Analogue |
|---|---|---|---|---|---|
| **Conservative** | AI is a research aid. Trust and payment reluctance persist. Google keeps most starts. Agent buying stays with repeat items inside incumbents' own assistants. | +1 to +2 points/yr | +0.5 to +1.5 points/yr | +0.1 to +0.5 points/yr (UK); +0.2 to +0.6 (global) | UK online share before 2020 (1.3/yr); Salesforce flat 20-22%; voice commerce |
| **Moderate** | Assistants become a normal first step. Retailers' own agents carry much of the volume. UK payment rules settle in 2027-28. | +3 to +5 points/yr | +2 to +4 points/yr | 2027 anchor of 0.5-2%, then +1 to +2 points/yr (UK); +1.5 to +2.5 (global) | mobile share of US transactions (about 3/yr) |
| **Accelerated** | Adoption at smartphone pace. Payments, identity and liability are resolved. Large platforms open to third-party agents. UK checkout routes open by default. | +6 to +8 points/yr | +5 to +7 points/yr | 2027 anchor of 1-3%, then +3 to +5 points/yr (UK); +4 to +6 (global) | UK smartphone take-up (about 7/yr) |

**The 2027 anchors for (c).** Forrester predicts that in 2027 one in 20 US and UK consumers will
replace traditional shopping with conversations, moving commoditised repeat purchases to agents
([clm-economics-021]). The project assumes, without a source, that those consumers put 10-40% of
their online spend through agents in the moderate case and 20-60% in the accelerated case. The
forecast is therefore an input to (c), not only a cross-check:

- 5% x 10-40% = **0.5-2%**
- 5% x 20-60% = **1-3%**

**Caps.**

- (a) is capped at 55% to 2030, which is BCG's "agent-assisted" potential ([clm-economics-010]).
- (a) and (b) are capped at 75% in 2035, which is the share of UK online adults who read AI search
  summaries at least sometimes ([clm-economics-044]).
- (c) is capped at 20% in 2030, which is Morgan Stanley's US bull case. BCG gives 18% as the
  autonomous potential ([clm-economics-003], [clm-economics-010]).

### (a) Influenced or executed, share of online retail value

| Region | Scenario | 2027 | 2030 | 2035 |
|---|---|---|---|---|
| UK | Conservative | 6-20% | 9-25% | 10-35% |
| UK | Moderate | 8-20% | 15-35% | 30-60% |
| UK | Accelerated | 10-25% | 25-50% | 55-75% (cap) |
| Global | Conservative | 6-25% | 9-30% | 10-40% |
| Global | Moderate | 8-25% | 15-40% | 30-65% |
| Global | Accelerated | 10-30% | 25-55% | 55-75% (cap) |

Example, UK moderate 2030: low 5% + 3 x 4 = 17%; high 15% + 5 x 4 = 35%; rounded outward to
15-35%.

### (b) Discovery starts in an AI assistant, share of journeys

| Region | Scenario | 2027 | 2030 | 2035 |
|---|---|---|---|---|
| UK | Conservative | 5-20% | 7-25% | 9-30% |
| UK | Moderate | 7-20% | 10-35% | 20-55% |
| UK | Accelerated | 10-25% | 25-45% | 50-75% (cap) |
| Global | Conservative | 5-25% | 7-30% | 9-35% |
| Global | Moderate | 7-25% | 10-40% | 20-60% |
| Global | Accelerated | 10-30% | 25-50% | 50-75% (cap) |

The conservative rate reflects Google's position. It still handles over 90% of UK searches
([clm-economics-047]) and is the first stop for 57% of US shoppers ([clm-paper-additions-005]).
It has also pulled AI answers back from purchase-intent queries before
([clm-gap-uk-demand-economics-023]). One definitional risk matters here. If Google moves most
searches into AI Mode, (b) rises by definition without any change in where people go. The tracking
note asks for AI Mode to be reported separately.

### (c) Agent-executed, share of online retail value

| Region | Scenario | 2027 | 2030 | 2035 |
|---|---|---|---|---|
| UK | Conservative | 0-1% | 0-3% | 0.5-5% |
| UK | Moderate | 0.5-2% | 3-8% | 8-20% |
| UK | Accelerated | 1-3% | 10-20% | 25-45% |
| Global | Conservative | 0-1.5% | 0.5-3% | 1.5-6% |
| Global | Moderate | 0.5-2% | 5-10% | 10-25% |
| Global | Accelerated | 1-3% | 10-20% (cap) | 30-55% |

Example, UK moderate 2035: low 0.5% + 1 x 8 = 8.5%; high 2% + 2 x 8 = 18%; rounded outward to
8-20%. Under the moderate case the UK reaches Morgan Stanley's US 2030 base case of 10% in the early
to mid 2030s. The lag reflects later UK availability and the 2027-28 payments timetable.

### Sensitivity checks (added after internal review)

The central ranges depend on judgements that the paper's reviewers questioned. Three checks, using the
same method and outward rounding:

| Check | UK 2030 result | Compare with |
|---|---|---|
| (a) with a 2026 base of 1-15% instead of 5-15% | conservative 5-25%, moderate 10-35%, accelerated 25-50% | 9-25%, 15-35%, 25-50% |
| (a) with a 1-15% base and spending-channel rates (0.3-3 points a year) | 2-30% | as above |
| (c) moderate, starting from the 2026 base (0-0.2%) with the moderate rate, no Forrester anchor | 4-9% (accelerated: 10-20%, unchanged) | 3-8% |

Arithmetic: (a) conservative low 1 + 1 x 4 = 5, high 15 + 2 x 4 = 23, rounded to 25; moderate low 1 +
3 x 4 = 13, rounded down to 10; accelerated low 1 + 6 x 4 = 25. Spending-channel rates: 1 + 0.3 x 4 =
2.2, rounded to 2; 15 + 3 x 4 = 27, rounded to 30. (c) moderate: 0 + 1 x 4 = 4; 0.2 + 2 x 4 = 8.2,
rounded up to 9.

**Reading.** The headline for (c) does not hinge on the Forrester anchor: without it the moderate
case is slightly higher, because the rate runs for four years instead of three. It does hinge on growth
rates that are themselves judgements. The low end of (a) is sensitive to the baseline: a base nearer
the behavioural floor widens the 2030 range downwards by four or five points, and spending-channel
rates widen it further.

### What the three metrics show together

In every scenario, (c) is a small fraction of (a). By 2030 AI shapes between about one in ten and
one in two UK online purchases, depending on the scenario. Agents place between none and one in
five. The commercial question for a business through 2030 is therefore mainly **whether
assistants find and describe it correctly**, not whether an agent can complete its checkout. This
supports the narrow form of the hypothesis (discovery visibility) much more than the broad form
(agent transactability).

## 6. Checks against published forecasts

| Forecast | Horizon | Where it sits in these scenarios |
|---|---|---|
| Morgan Stanley: agentic shoppers 10% (likely) to 20% (optimistic) of US e-commerce ([clm-economics-003]) | 2030 | 10%: top of global moderate (c). 20%: top of accelerated (c). If it is read as "influenced", it sits inside conservative-to-moderate (a). |
| BCG: 55% agent-assisted, 18% autonomous ([clm-economics-010]) | undated | Used as caps, not as targets |
| McKinsey: up to US$1tn "orchestrated" US B2C retail revenue ([clm-economics-001]) | 2030 | A different unit; not converted |
| Forrester: 1 in 20 US and UK consumers replace shopping with conversations ([clm-economics-021]) | 2027 | Used as the 2027 anchor for (c) |
| Gartner: 90% of B2B purchases agent-intermediated ([clm-economics-018]) | 2028 | B2B; not modelled |

**Why vendor forecasts are not the central case.** Forecasts still enter the scenarios as anchors
(Forrester for (c) in 2027) and caps (BCG, Morgan Stanley), but not as the central path. Three dated
forecasts in the registry can be checked against outcomes, and only one measurably overshot:

- Salesforce forecast US$73bn of AI-influenced Cyber Week 2025 sales and later reported US$67bn
  ([clm-economics-028]). This is the one measured shortfall.
- Gartner predicted a 25% fall in search volume "by 2026". The year has not ended, and the registry
  holds referral-traffic data, not search volumes: Similarweb's figures show a fall of about 6.7% in
  search referrals to 1,000 domains in a year ([clm-economics-016], [clm-economics-017],
  [clm-economics-041]). No outcome near the forecast was found.
- OC&C forecast that voice shopping would grow more than twentyfold by 2022. By 2020 Amazon's team
  had reportedly stopped setting voice-shopping targets, but no measured 2022 total was found, so the
  gap cannot be put into numbers ([clm-paper-additions-006], [clm-paper-additions-008]).

Every 2030 forecast in the registry comes from a party with an interest in AI adoption, and none
publishes a full model ([clm-economics-055]). Measured 2026 behaviour is far below what the 2030
forecasts imply ([clm-economics-056]).

## 7. Counter-scenarios and the "agent rather than marketplace" question

### 7.1 Do consumers choose an agent rather than a marketplace?

The strongest version of the hypothesis has the consumer's loyalty moving from a marketplace
(Amazon, eBay) to a personal agent (ChatGPT, Gemini, Perplexity). The agent would then compare
across all merchants, so a business that agents cannot read or buy from would lose out.

**Evidence for:**

- Agents could pressure business models that profit from search friction and help competitively
  priced sellers reach more buyers ([clm-economics-008], opinion).
- Forrester predicted a third of retail marketplace projects would be abandoned as answer engines
  take traffic ([clm-economics-019]).
- The Ninth Circuit lowered the legal barrier to agents shopping on platforms with the user's
  permission ([clm-ai-platforms-057]).
- One user moved some purchases to agent-friendly shops after Amazon blocked their agent
  ([clm-community-021], a single anecdote).
- Shopify exposes its merchants to several assistants by default ([clm-global-west-048]).

**Evidence against:**

- In 2026 the marketplace is still the bigger starting point: 29% of US shoppers start on Amazon
  against 7% on ChatGPT ([clm-paper-additions-005]).
- Consumers trust retailers' own agents about three times more than third-party ones
  ([clm-economics-014]).
- Amazon is turning the marketplace into the agent. It blocks outside agents and runs Alexa for
  Shopping and Shop Direct, which lists products from over 400,000 outside merchants, tens of
  millions of them buyable through Buy for Me ([clm-global-west-007], [clm-global-west-004],
  [clm-ai-platforms-060]).
- An agent that is shut out of the biggest marketplace can give worse deals. Which?'s Muse
  purchase at Currys cost about £15 more than Amazon, which blocks Muse
  ([clm-gap-shopping-experiences-044], anecdote). That weakens the reason to choose the agent.
- In-assistant checkout has underperformed. Walmart reportedly saw conversion three times lower
  inside ChatGPT ([clm-protocols-022]), and Etsy described volumes as relatively low
  ([clm-global-west-059]).

**Assessment (low confidence).** The 2026 evidence fits "marketplaces become agents" better than
"agents replace marketplaces". The deciding signals are Amazon's next step (keep blocking or open
to identified agents, [clm-community-018]) and whether AI-assistant starts overtake marketplace
starts in repeated surveys. Both are in [`tracking.md`](tracking.md).

### 7.2 Counter-scenario: agents captured by incumbent platforms

**Story.** Volumes follow roughly the moderate path. Most influence and execution, however, happens
inside assistants owned by incumbents: Amazon's Alexa for Shopping, Google's AI Mode and Gemini,
Walmart's Sparky and retailers' own agents. Independent agents reach only merchants who opt in
through Shopify, Stripe or card-network programmes.

**Evidence for:**

- Amazon blocks outside agents while running its own ([clm-global-west-007]).
- Google AI Mode cites google.com in 70% of restaurant answers ([clm-gap-uk-demand-economics-022]).
- Google's checkout protocol uses a waitlist and approved merchants ([clm-protocols-031]).
- Retailers' own agents are trusted more ([clm-economics-014]).
- UK retail media grew 32% in a year ([clm-economics-052]).
- Walmart's own agent, Sparky, is scaling ([clm-gap-weak-west-companies-047]).

**Evidence against:**

- The EU requires Google to give rival assistants equal access to Android features
  ([clm-regulation-052]).
- The CMA's strategic market status designation covers Google's AI Overviews and AI Mode
  ([clm-economics-047]).
- Shopify's default channels include several assistants ([clm-global-west-048]).
- US case law currently favours user-directed agents ([clm-ai-platforms-057]).

**Consequence for the hypothesis.** In this world "invisible" means "absent from the incumbents'
catalogues and listings", not "closed to agents". For a UK micro business, the route in is
marketplace and booking-platform listings, at those platforms' existing commissions: for example
20% on Fresha, 35% plus VAT on Treatwell and 30% on Booksy Boost for a new client
([clm-gap-uk-smb-channels-037], [clm-gap-uk-smb-channels-041], [clm-gap-uk-smb-channels-043]).
Building its own agent interface would change little.

**Numbers.** The same totals as the moderate case for (a) to (c). This counter-scenario changes who
captures the volume, not how much of it there is, and the registry has no data on how the volume
would split between platforms.

### 7.3 Counter-scenario: agentic commerce stalls, as voice commerce did

**Story.** Discovery through AI keeps its 2026 level. Delegated buying repeats voice shopping: a
small, mostly one-off behaviour that stays under 1% of online spend.

**The voice precedent.**

- In March 2018 OC&C forecast US voice shopping would grow from US$1.8bn in 2017 (under 1% of
  online spending) to about US$40bn by 2022, with the UK growing from US$200m to US$5bn
  ([clm-paper-additions-006]).
- In August 2018 The Information reported that about 2% of Alexa device owners had bought by voice
  that year and about 90% of those did not do it again. Amazon disputed the figures
  ([clm-paper-additions-007]).
- By 2020 the Alexa team had reportedly stopped setting voice-shopping targets
  ([clm-gap-uk-demand-economics-046]). The devices unit was reported to be on course to lose US$10bn
  in 2022 ([clm-gap-uk-demand-economics-047]).
- No measured 2022 total was found, so the size of the miss cannot be stated
  ([clm-paper-additions-008]).

**Evidence that agents are following the same path:**

- ChatGPT's Instant Checkout was scaled back within six months ([clm-ai-platforms-005],
  [clm-protocols-021]).
- Salesforce's "influenced" share was flat across 2025-26 ([clm-economics-029]).
- Duplex made about a million bookings in two years ([clm-gap-uk-demand-economics-045]).
- Most hands-on tests ended with a human finishing the purchase
  ([clm-gap-shopping-experiences-077]).
- Payment reluctance is high ([clm-economics-023]).

**Evidence that agents differ from voice:**

- One plausible reason voice stalled (the project's reading, not a sourced finding) is that
  shoppers could not see what they were buying. Chat and browser agents show products on a screen.
- Discovery through AI is already measurable, which it never was for voice: 7-19% of US shoppers
  start with AI ([clm-paper-additions-004], [clm-paper-additions-005]), and AI-referred visits
  convert better ([clm-economics-032]).
- Payment networks, Shopify and Stripe are building agent checkout into existing rails
  ([clm-payments-051], [clm-ai-platforms-009]). Nobody did that for voice.

**Numbers (in `scenarios.json` as `counter-stall`).** UK (a) is held at 5-15% through 2035. UK (c)
stays under 1%. A stall is more plausible for (c) than for (a) or (b).

## 8. Impacts on twelve areas

Each area gives the likely direction under the moderate scenario, the evidence for and against,
and a confidence level. "Confidence" refers to the direction, not the size.

### 8.1 Search traffic to websites

- **Direction:** fewer clicks from search to informational pages. Local and transactional queries
  are hit later and less.
- **For:**
  - Users clicked 8% of the time with an AI summary against 15% without ([clm-economics-034]).
  - Position-one click-through fell 34.5%, then 58%, where an AI Overview appeared
    ([clm-economics-037], [clm-economics-038]).
  - Organic click-through on informational queries fell 65% ([clm-economics-039]).
  - Search referrals to 1,000 domains fell 6.7% ([clm-economics-041]).
  - In US data used as a UK proxy, Google clicks fell 26% after users started using ChatGPT
    ([clm-economics-043]).
- **Against:**
  - Google says aggregate clicks are stable, though this is disputed ([clm-economics-036]).
  - Gartner's 25% search-drop forecast failed ([clm-economics-016]).
  - Google still handles about 3bn UK searches a month and over 90% share ([clm-economics-042],
    [clm-economics-047]).
  - AI Overviews appear on only 14-17% of local-intent keywords, against 93-99% for the map pack
    ([clm-gap-uk-demand-economics-019]).
- **Confidence:** high for informational queries; low for local and transactional queries.

### 8.2 Advertising

- **Direction:** search advertising becomes less efficient, and spend moves towards retail media
  and platform-owned assistants.
- **For:**
  - Paid click-through fell 78% on AI Overview queries ([clm-economics-039]).
  - Morgan Stanley sees retail media at greater risk than retail transactions ([clm-economics-007],
    opinion).
  - In experiments, agents penalise "sponsored" tags ([clm-academic-027]).
- **Against:**
  - The UK digital ad market grew 10% in 2025 and 13% in H1 2026, with retail media up 32%
    ([clm-economics-052]).
  - 65% of retail media spend is still on retailers' own sites ([clm-economics-014]).
- **Confidence:** medium on search-ad efficiency; low on any fall in total ad spend.

### 8.3 Affiliate marketing

- **Direction:** pressure on comparison and review publishers. Affiliate feeds may become a supply
  of data to agents.
- **For:**
  - Affiliates drove 20.4% of US holiday online revenue ([clm-economics-051]), largely through
    informational content of the kind most exposed to zero-click answers.
  - Zero-click news searches rose to about 69% ([clm-economics-040]).
- **Against:**
  - No measured decline in affiliate revenue was found in the registry.
  - AliExpress already exposes product, price and promotion data through affiliate APIs
    ([clm-gap-weak-asia-companies-017]). Affiliate infrastructure could feed agents rather than
    lose to them.
- **Confidence:** low. This is an evidence gap.

### 8.4 Customer acquisition cost (CAC)

- **Direction:** unclear. CAC may fall for businesses that agents favour and rise for the rest.
- **For lower CAC:**
  - AI-referred visits convert 68% better, by Adobe's account; reports differ on the comparison base
    ([clm-economics-032]).
  - Shopify charges no AI-channel fee ([clm-gap-uk-smb-channels-004]).
  - Fresha presents agent bookings as a new acquisition channel ([clm-gap-uk-smb-channels-035]).
- **For higher CAC:**
  - Agents concentrate demand on a few products ([clm-academic-025]).
  - Agents favour the first proposal they receive ([clm-academic-022]).
  - Brand names alone reorder recommendations ([clm-academic-041]).
  - Platforms charge 20-35% commission on new clients ([clm-gap-uk-smb-channels-037],
    [clm-gap-uk-smb-channels-041], [clm-gap-uk-smb-channels-043]).
- **Confidence:** low. No CAC measurement for AI channels is in the registry.

### 8.5 Marketplace competition

- **Direction:** marketplaces compete by becoming agents and by restricting outside agents (see
  7.1).
- **For change:**
  - The Ninth Circuit decision ([clm-ai-platforms-057]).
  - Forrester's prediction on abandoned marketplace projects ([clm-economics-019]).
  - Shopify's multi-assistant defaults ([clm-global-west-048]).
- **Against:**
  - Amazon's blocking and own agents ([clm-global-west-007]).
  - Higher trust in on-site agents ([clm-economics-014]).
- **Confidence:** low to medium.

### 8.6 Brand loyalty

- **Direction:** mixed. Loyalty weakens in commodity categories and strengthens for brands that
  models already know.
- **For erosion:**
  - 25% of UK AI shoppers say assistants often introduce new brands ([clm-economics-026]).
  - Simple changes to product descriptions shifted market share ([clm-academic-027]).
  - Model updates reshuffle shares ([clm-academic-025]).
- **Against:**
  - Brand names alone reorder ChatGPT's rankings ([clm-academic-041]).
  - Which pages the engine retrieves explains far more than page properties: 32% against 2.8%
    ([clm-academic-040]).
  - 62% of UK online adults buy only from companies they recognise
    ([clm-gap-uk-demand-economics-006]).
  - Familiarity is a top condition for letting an agent buy ([clm-economics-011]).
- **Confidence:** low to medium.

### 8.7 Price transparency

- **Direction:** more comparison in principle, limited by blocking, bias and fees.
- **For:**
  - Agents can pressure profits that depend on search friction ([clm-economics-008]).
  - Price cues rarely misled shopping models when information was free to obtain
    ([clm-academic-029]).
  - Price-drop auto-buy exists ([clm-gap-shopping-experiences-062]).
- **Against:**
  - Blocked agents miss the cheapest offer ([clm-gap-shopping-experiences-044]).
  - When information costs effort to obtain, agents skip attributes ([clm-academic-029]).
  - First-proposal bias ([clm-academic-022]).
  - Users worry that merchant fees steer recommendations ([clm-community-065], anecdote).
  - 27% of agent users report an agent overpaying ([clm-economics-024]).
- **Confidence:** low to medium.

### 8.8 Small business (SMB) competitiveness

- **Direction:** the risk lies in data quality and platform presence more than in agent interfaces.
- **For risk:**
  - In one BCC/VistaPrint survey (VistaPrint sells small-business marketing; fieldwork dates not
    given), only 9% of UK firms had acted on AI search, and 47% of the 35% that had checked (about 16%
    of all firms) reported problems, including wrong or missing information or competitors recommended
    ahead of them ([clm-gap-uk-demand-economics-037], [clm-gap-uk-demand-economics-038]).
  - AI answers cite platforms more than businesses' own sites ([clm-gap-uk-demand-economics-022]).
  - UK-only sellers are excluded from in-chat checkout ([clm-gap-uk-smb-channels-059]).
  - In French data, smaller firms gained more than larger ones from cloud software, but only
    where they already had ICT skills ([clm-paper-additions-001], [clm-paper-additions-002]; cloud
    rather than agents). A gain that depends on in-house skills may pass many micro businesses by.
- **For opportunity:**
  - Agents may help competitively priced local sellers reach buyers ([clm-economics-008], opinion).
  - Intermediaries expose micro businesses without effort on their part
    ([clm-gap-uk-smb-channels-002]; [clm-gap-uk-smb-channels-060], hypothesis).
  - Google says no special files are needed ([clm-uk-smb-017]).
  - 78% of UK businesses said they had a website in DSIT's 2025-26 survey, against 68% in its
    2023-24 survey, on different samples ([clm-uk-smb-008], [clm-paper-additions-009]).
- **Confidence:** medium that correct data in listings and feeds matters; low on the net effect.

### 8.9 Conversion rates

- **Direction:** AI-referred visits convert better. Checkout inside the assistant has so far
  converted worse.
- **For:**
  - AI-referred visits converted 68% better in 2026 (38% in 2025), with 126% more revenue per visit
    ([clm-economics-032], vendor data; reports differ on whether the comparison is with non-AI visits
    or with a year earlier).
- **Against:**
  - Walmart reportedly saw conversion three times lower inside ChatGPT ([clm-protocols-022]).
  - Agent errors and blocks are common ([clm-economics-024]).
  - The uplift may be a selection effect: AI visitors arrive with high intent.
- **Confidence:** medium for click-outs (vendor data); low for in-assistant checkout.

### 8.10 Website interfaces

- **Direction:** machine-readable catalogues and checkout profiles spread through platforms.
  Bespoke agent files matter little.
- **For:**
  - 21 of 22 sampled UK Shopify stores already serve a UCP profile ([clm-gap-blocking-census-017]).
  - Shopify's robots.txt now sets terms for agents rather than banning them
    ([clm-gap-blocking-census-015]).
  - Wix ships a per-site MCP server ([clm-uk-smb-041]).
  - WebMCP is in a Chrome origin trial ([clm-protocols-081]).
  - The EU proposal provides for machine-readable pre-contract information
    ([clm-regulation-050]).
- **Against:**
  - 97% of llms.txt files received no requests ([clm-protocols-065]).
  - WebMCP is a draft, not a standard ([clm-protocols-073]).
  - Google says no AI files are needed ([clm-uk-smb-017]).
  - Browser agents read ordinary pages, if less accurately ([clm-gap-uk-smb-channels-028]).
- **Confidence:** medium.

### 8.11 Business software

- **Direction:** commerce and booking platforms add agent channels. Businesses' own agentic use
  stays rare for years.
- **For:**
  - UK business AI use rose from 9% to 30% (ONS) ([clm-gap-uk-demand-economics-028]).
  - Shopify opened its catalogue to brands not using Shopify for their store
    ([clm-global-west-047]).
  - Forrester predicts agents play a role in 75% of B2B purchase decisions ([clm-economics-022]).
  - Gartner predicts 90% of B2B buying will be agent-intermediated ([clm-economics-018]).
- **Against:**
  - Agentic AI is used by about 1% of UK firms ([clm-gap-uk-demand-economics-032]). In BCC's
    survey only 3% use platforms that "decide and execute" ([clm-gap-uk-demand-economics-035]).
  - 77% of adopters have seen no revenue change ([clm-gap-uk-demand-economics-033]).
  - Adoption estimates vary threefold between sources ([clm-gap-uk-demand-economics-039]).
- **Confidence:** high that platforms add channels; low on the benefit to small businesses.

### 8.12 Payment infrastructure

- **Direction:** agent payments ride existing card and processor rails. The open issues are
  authentication and liability rules.
- **For:**
  - Seven UK issuers have completed live agent transactions in Visa's pilot
    ([clm-gap-uk-agent-payments-law-025]).
  - Merchants can accept agent payments through their existing card acceptance ([clm-payments-051]).
  - Stripe routes network agent tokens ([clm-payments-023]).
  - A Visa B2B agent-payment pilot is live ([clm-protocols-044]).
  - UK reform is scheduled ([clm-gap-uk-agent-payments-law-003], [clm-regulation-030]).
- **Against:**
  - Visa and Mastercard have disclosed no volumes ([clm-payments-011]).
  - Liability is unresolved ([clm-payments-049]).
  - Strong customer authentication is unchanged ([clm-gap-uk-agent-payments-law-001]).
  - Agent purchase protection is US-only ([clm-gap-uk-agent-payments-law-034]).
- **Confidence:** high that the rails exist in pilot; low on volumes.

## 9. Confidence and limits

- **Medium confidence:** the 2026 baselines for (a) and (b), as ranges. Several independent kinds
  of evidence (traffic, surveys, vendor data) bound them, but the surveys are US-weighted and most
  are vendor-run.
- **Low confidence:**
  - Every 2030 and 2035 cell.
  - The 2026 baseline for (c), which rests on an unsourced spend-share assumption.
  - All "global" figures, which are anchored on US data.
- **Assumptions with no source.** These are marked in `scenarios.json` and should be replaced
  first when data arrive:
  - The 1-5% share of spend delegated by consumers who have used an agent to buy.
  - The 10-40% and 20-60% delegated shares used for the 2027 anchors.
  - Mobile commerce starting near zero in 2007.
  - The use of US-to-UK ratios from one Salesforce question.
- **Structural risk.** All three metrics depend on definitions that vendors and platforms change.
  An AI Mode default in Google Search would inflate (b), and a broad "AI-influenced" definition
  inflates (a). [`tracking.md`](tracking.md) sets out how to keep the definitions fixed.
- **What would most improve these scenarios:** a UK, independent, repeated measurement of where
  shopping journeys start and of agent-placed orders. No such series exists as of 30 November 2026
  ([clm-gap-uk-demand-economics-005], [clm-gap-uk-demand-economics-011]).

