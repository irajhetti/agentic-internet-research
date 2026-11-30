# Tracking the scenarios

*As of 30 November 2026. Companion to [`scenarios.md`](scenarios.md) and [`scenarios.json`](scenarios.json).*

The scenarios are only useful if they are scored. This note sets out what to measure, where to get
it, when, and what result would move the UK from one scenario to another. A check that cannot
be made from a public source is recorded as "not measured". It is not filled in by inference.

## Annual procedure (each December, after the Black Friday and Cyber Week data)

1. **Collect.** For each indicator below, fetch the latest release, add it to the evidence
   registry as a claim with its source (AGENTS.md section 3.1), and run `npm run validate`.
2. **Place.** For each metric, region and scenario row in `scenarios.json` for the coming
   checkpoint year, record which scenario range the observed value or proxy falls in. A value in
   none of them is a miss, and the miss is reported.
3. **Score dated third-party forecasts** (table at the end). Record "met", "missed (overshot)",
   "missed (undershot)" or "not checkable", with the claim id of the outcome.
4. **Revise in the open.** Do not overwrite a previous range. Add a new `as_of` version of
   `scenarios.json`, explain each change in `scenarios.md`, and log it in `CHANGELOG.md`. Replace
   the unsourced assumptions listed in `scenarios.md` section 9 first, as soon as data exist.
5. **Keep definitions fixed.** If a source changes its definition (for example, what "AI-influenced"
   covers, or whether Google AI Mode counts as search), record the series break. Do not splice the
   two series together.

## Metric (a): influenced or executed share of online retail

| Indicator | Source | Cadence | Registry baseline | Reading |
|---|---|---|---|---|
| AI-"influenced" share of Cyber Week orders (global) | Salesforce Shopping Index holiday results | Annual, December | 20% (2025), 21% forecast (2026): [clm-economics-027], [clm-economics-029] | Vendor definition, broad. Track the trend, not the level. Two years flat point to conservative or stall. |
| AI-referred share of retail visits, and its conversion premium | Adobe Analytics holiday report; Bain/Similarweb | Annual | under 1% of visits; converts 68% better: [clm-economics-013], [clm-economics-032] | Gives the floor for (a). A share above 3% of retail visits would point to moderate or accelerated. |
| UK AI referral share for retail and local services | No public retail series found; Ofcom Online Nation if it adds one | Annual | not measured; the only UK sector figure is finance, about 0.03% of visits ([clm-gap-uk-demand-economics-016]) | The main UK gap. A first-party measurement with referrer and "direct" caveats would fill it. |
| UK AI shoppers introduced to new brands | Salesforce consumer survey, UK cut | Annual | 25% UK against 31% US: [clm-economics-026] | Drives the UK/US ratio used in the baselines. |
| UK online share of retail | ONS series J4MC | Monthly | 27.5% (2025), 27.5-29.3% (Jan-Oct 2026): [clm-gap-uk-demand-economics-025], [clm-gap-uk-demand-economics-026] | Context. A break above about 30% outside November would suggest agents are adding online spending, not only moving it. |

## Metric (b): discovery starts in an AI assistant

| Indicator | Source | Cadence | Registry baseline | Reading |
|---|---|---|---|---|
| Share of shoppers who begin product research with AI (US) | PYMNTS Intelligence; Smarty Marketing or a similar repeated survey | Annual | 19% (any AI, including Google AI features); 7.26% (ChatGPT first choice): [clm-paper-additions-004], [clm-paper-additions-005] | Ask for Google AI Mode to be reported separately from stand-alone assistants. Assistants overtaking Amazon (29%) as first stop would point to accelerated and to the "agent rather than marketplace" path. |
| UK AI-assistant visits against Google searches | Ofcom Online Nation (Similarweb) | Annual | 252m ChatGPT visits against about 3bn Google searches a month: [clm-gap-uk-demand-economics-012] | The ratio feeds the UK proxy. Use a like-for-like unit if Ofcom publishes one. |
| Shopping share of AI referrals (UK) | Ofcom Online Nation referral chart | Annual | about 4.5% of ChatGPT's against 2.2% of Google's: [clm-gap-uk-demand-economics-013] | Shopping weight in the UK proxy. |
| UK adult AI tool use | Ofcom Adults' Media Use and Attitudes | Annual | 54%: [clm-economics-044], method change [clm-gap-uk-demand-economics-007] | Ceiling input for 2035 caps. |
| AI for local recommendations | BrightLocal Local Consumer Review Survey (US) | Annual | 45%: [clm-gap-uk-demand-economics-024] | US only; look for a UK equivalent. |
| AI Overview coverage on local and commerce queries | BrightEdge (US) | Periodic | 14-17% local; about 9% commerce: [clm-gap-uk-demand-economics-019], [clm-gap-uk-demand-economics-023] | Rising coverage on transactional queries would extend click losses to small businesses. |
| CMA conduct requirements on Google search, including AI Overviews and AI Mode | CMA | On publication | SMS designation 10 Oct 2025: [clm-economics-047] | Could change how AI answers treat businesses' own sites. |

## Metric (c): agent-executed share of online retail

| Indicator | Source | Cadence | Registry baseline | Reading |
|---|---|---|---|---|
| Consumers who have had an agent buy for them; agent use at checkout | Salesforce consumer survey (US, UK, CA, AU) | Annual | 8%; 19% of agent users: [clm-economics-025] | Above about 20% of consumers by 2027 would point to accelerated. |
| Forrester's 2027 heavy-adopter share | Forrester predictions and benchmark surveys | 2027-28 | 1 in 20 US and UK consumers predicted: [clm-economics-021] | Sets the 2027 anchor directly. |
| Disclosed agent-transaction counts or values | Visa, Mastercard, Amex, Stripe, PayPal results and announcements | Quarterly | none disclosed: [clm-payments-011] | The first disclosed volumes become the base for (c). |
| UK availability of in-assistant checkout | OpenAI, Google, Microsoft, Perplexity, Shopify help centres | Twice yearly | none open to UK consumers or UK-only sellers: [clm-ai-platforms-065], [clm-gap-uk-smb-channels-059] | A UK launch is a precondition for UK moderate. |
| Amazon agent services in the UK | Amazon announcements | On publication | Alexa for Shopping UK, 11 Nov 2026; no Buy for Me mentioned: [clm-ai-platforms-060] | Buy for Me or auto-buy reaching the UK would lift (c) inside the incumbent-capture counter-scenario. |
| UK payments law: Treasury response, FCA rules, statutory instrument on SCA and agents | HM Treasury, FCA | 2026 Q4 to 2028 | scheduled: [clm-gap-uk-agent-payments-law-003] | Delay beyond 2028 points to conservative for the UK. |
| Commercial VRP for e-commerce | UKPI | On publication | not yet e-commerce: [clm-gap-uk-agent-payments-law-018] | An alternative rail for agent payments. |
| Liability rules for agent errors | EMVCo, card scheme rules, FCA | On publication | unresolved: [clm-payments-049] | Resolution is an accelerated precondition. |
| Platform access for third-party agents | Amazon robots.txt and terms; Amazon v Perplexity on remand | Twice yearly | blocking in steps; injunction vacated: [clm-community-018], [clm-gap-blocking-census-031] | Amazon opening to identified agents would weaken the incumbent-capture counter-scenario. |
| This project's own transaction experiments | `benchmarks/` | Each run | see benchmark summaries | Success without a human stepping in is a supply-side check on (c). |

## Signals that would move the UK between scenarios

| Towards accelerated | Towards conservative or stall |
|---|---|
| Disclosed agent-payment volumes growing quarter on quarter | Networks still disclose no volumes by end-2027 |
| In-assistant checkout open to UK consumers and UK-only sellers | UK still excluded by end-2027 |
| AI-assistant starts overtake marketplace starts in repeated surveys | Salesforce "influenced" share stays at 20-22% for a third year |
| Liability shift or agent purchase protection for UK cards | FCA and Treasury agent rules slip beyond 2028 |
| Amazon opens to identified third-party agents | More large UK sites block or challenge agents (14 of 45 in 2026: [clm-gap-blocking-census-011]) |
| ONS online share rises clearly above its 2022-26 level (26.6-27.5% a year; 27.5-29.3% a month in 2026) | Repeated reports of agent errors and refunds; more consumers say they would never delegate (24%: [clm-payments-048]) |

## Dated third-party forecasts to score

| Forecast | Claim | Check due | Outcome source |
|---|---|---|---|
| Salesforce: AI influences US$75.8bn (21%) of Cyber Week 2026 | [clm-economics-029] | December 2026 | Salesforce results; compare with its 2025 shortfall ([clm-economics-028]) |
| Forrester: 1 in 20 US and UK consumers replace shopping with conversations | [clm-economics-021] | 2027-28 | Forrester data; Salesforce agent-purchase share |
| Forrester: a third of retail marketplace projects abandoned | [clm-economics-019] | 2027 | Trade press and company announcements |
| Gartner: 90% of B2B purchases agent-intermediated, over US$15tn | [clm-economics-018] | 2028-29 | No independent measure exists; record "not checkable" unless one appears |
| Morgan Stanley: agentic shoppers 10-20% of US e-commerce | [clm-economics-003] | 2030-31 | US Census e-commerce plus agent-volume disclosures |
| McKinsey: up to US$1tn orchestrated US B2C revenue | [clm-economics-001] | 2030-31 | Probably not checkable, because the unit is undefined |
| Not yet scorable in numbers | Gartner search volume -25% by 2026 ([clm-economics-016]); OC&C voice US$40bn by 2022 ([clm-paper-additions-006], [clm-paper-additions-008]) | Gartner: after 2026 ends; OC&C: done | No outcome near either forecast was found, but neither shortfall can be measured: 2026 has not ended and the registry holds referral traffic, not search volumes ([clm-economics-041]); no measured 2022 voice-commerce total was found. Only Salesforce's Cyber Week 2025 forecast is a measured overshoot ([clm-economics-028]) |

## What would count as evidence against the whole framework

- (a) and (b) stay flat for two years while AI tool use keeps rising. That would mean people use
  assistants but not for shopping.
- (c) stays under 1% through 2030 even after UK checkout routes and payment rules are in place.
  That would be the voice-commerce pattern.
- Businesses absent from agent channels show no measurable loss against comparable businesses that
  are present. This is the direct test of "invisible". No such study exists in the registry. It is
  the highest-value study this project could run.
