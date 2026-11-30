# Gap fill: UK demand, adoption and historical analogues for the economic scenarios

*Evidence note, topic `gap-uk-demand-economics`. As of 30 November 2026. Registry: [`datasets/evidence/gap-uk-demand-economics.json`](../../datasets/evidence/gap-uk-demand-economics.json) (32 sources, 47 claims). This note fills gaps listed in [`economics.md`](economics.md) (open questions 1 to 4).*

> **Conflict of interest.** This project is affiliated with Codemind Ltd, which sells websites to UK small businesses through InstaWebsite. Several findings below (for example, that small firms are not acting on AI search) could be used to sell services. They are reported as measurements with their methods and sponsors stated, not as advice to buy anything.

> **Method limit.** The web-search budget for this session ran out before the first search ran. Every source here was reached by fetching known primary URLs or by following links from pages already fetched. Sources that could not be reached that way are listed under "What could not be verified". Absence of a UK poll in this note means it was not found, not that it does not exist.

## Summary

- **UK consumer demand for delegating purchases is measured almost only by companies with a stake in it.** The only UK figure on willingness to let an agent buy comes from Checkout.com and OnePoll: 40% of 2,000 UK adults would let an agent handle "boring" purchases up to about £200, while 48% worry about losing control (`clm-gap-uk-demand-economics-001`, `002`). The government's public-attitudes tracker has not asked about it, and its latest listed wave is from 2024 (`005`). The CMA's 2026 paper on agentic AI cites no UK consumer survey, only IBM's global one (`010`, `011`).
- **UK AI referral traffic is small but measurable, and no retail-specific UK share was found.** ChatGPT had 252 million UK visits in August 2025 (`012`). E-commerce and shopping makes up only a few per cent of ChatGPT's outbound UK referrals (`013`). The only UK sector figure found puts ChatGPT referrals at around 3 per 10,000 visits (about 0.03%) for the challenger banks that receive the most (`016`). A global study puts AI at 0.17% of the average site's traffic (`018`).
- **AI answers have so far largely spared local transactional queries.** In BrightEdge's US October 2026 data, AI Overviews appeared on 14 to 17% of "near me" and local-service keywords, while the map pack appeared on 93 to 99% (`019`). For a UK trade or shop, the visibility risk in 2026 is still mainly the map pack and listings, not AI answers. When AI does answer, it cites platforms (TripAdvisor, OpenTable, Yelp, Google) more than businesses' own sites (`022`).
- **UK online retail is not accelerating.** ONS J4MC rose about 1.3 points a year from 2007 to 2019. Since 2022 it has risen about 0.3 points a year. Monthly values in 2026 stayed between 27.5% and 29.3% (`025`, `026`).
- **UK business AI adoption roughly tripled in three years, but estimates disagree by a factor of three or more.** ONS BICS gives 30% in September 2026, up from 9% in September 2023 (`028`). DSIT's telephone survey gave 16% in early 2025 (`031`). BCC's online surveys give 54 to 72% (`035`, `036`). Agentic AI was used by about 1% of businesses in early 2025 (`032`, derived).
- **The historical analogues point more to adaptation and limited uptake than to mass invisibility.** Google's 2015 mobile update was page-level and reversible, and by August 2016 85% of pages in mobile results met the standard (`040`, `043`). Duplex completed about a million bookings in two years, and its main reach came from updating business listings without any action by owners (`045`). Voice shopping on Alexa fell well short of expectations (`046`, `047`).

**Overall:** for UK scenario inputs, the measured baseline is slow-moving (online share, consumer delegation) while business-side AI use and AI-mediated discovery are growing quickly. The evidence fits a narrow form of the hypothesis: wrong or missing information in AI answers and listings is a real and common problem (`038`). It does not support the broad form, that businesses without agent interfaces are already losing measurable demand.

## Findings

### 1. UK consumer polling on delegating purchases

| Source | Sample, date, method | Figure | Status | Claim |
|---|---|---|---|---|
| Checkout.com / OnePoll | 2,000 UK adults (plus 2,000 US), online, 25-26 Sep 2025 | 40% comfortable letting agentic AI handle "boring" purchases; average limit about £200; 48% fear losing control; 40% fear fraud or data misuse; 70% of 25-34s willing | company-claim | `001`, `002` |
| IBM IBV | 18,000+ consumers in 23 countries, Q3 2025 | 41% use AI assistants to research products, 31% to find deals; no UK breakout | company-claim | `003` |
| DSIT tracker wave 4 | 4,947 online plus 200 by phone, Jul-Aug 2024 | 40% use chatbots for personal tasks at least monthly (34% in wave 3); no agent or purchase question | fact | `004`, `005` |
| Ofcom Adults' Media Use 2026 | 7,533 UK adults, 29 Sep to 28 Nov 2025, panel and face-to-face | 54% use AI tools; 62% only buy from companies they recognise; 55% check a site looks secure | fact | `006`, `007` |
| Ofcom (same) | Adults without home internet | 42% have asked someone to do something online for them, most often shopping (56%) | fact | `008` |
| Ada Lovelace / Turing | Nationally representative, 2024/25 | 40% have used LLMs; nearly three-quarters say laws would make them more comfortable with AI | fact | `009` |

These figures add to the Salesforce UK subsample already in the economics registry (`clm-economics-023`, `026`). Three points matter for modelling:

1. **Stated willingness is not behaviour.** The 40% Checkout.com figure is an attitude measured over two days by a payments company that sells agentic-commerce integrations ([Checkout.com](https://www.checkout.com/newsroom/research-from-checkout-com-reveals-40-of-brits-would-let-ai-agents-handle-routine-shopping-tasks)). Salesforce's cross-country survey found 73% unwilling to give an agent payment details (`clm-economics-023`). Both can be true, since willingness for low-value routine purchases and willingness to hand over a card are different questions. A scenario should use the lower, behavioural figures for the base case.
2. **Brand recognition is the dominant trust signal.** 62% of UK online adults only buy from companies they recognise ([Ofcom 2026](https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/media-literacy-research/adults/adults-media-use-and-attitudes-2026/adults-media-use-and-attitudes-2026-report.pdf), `006`). If that habit carries over to which merchants people let an agent use, delegation would favour large, familiar brands over small businesses, whatever their technical readiness. This is a hypothesis to test, not a finding.
3. **Delegation already exists in a human form.** Among offline adults, asking someone else to shop online for them is the most common kind of proxy use (`008`). This does not show that people will hand tasks to agents, but it shows a real need to delegate, and it is concentrated among older and digitally excluded people. They are the group least likely to adopt AI agents.

The regulator's view matches the thin evidence base. The CMA's *Agentic AI and consumers* (9 March 2026, updated 30 October 2026) calls consumer-facing agentic AI early-stage and "relatively bounded and cautious". It cites only IBM's global study as consumer research (`010`, `011`; [CMA](https://www.gov.uk/government/publications/agentic-ai-and-consumers/agentic-ai-and-consumers)).

### 2. UK AI-referral traffic

- **Scale of AI platforms.** Ofcom, using Similarweb data, reports 252 million UK visits to ChatGPT in August 2025, up 156%, against about 3 billion monthly Google searches (`012`; [Online Nation 2025](https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/online-research/online-nation/2025/online-nations-report-2025.pdf)). No 2026 edition was listed on the access date.
- **What AI sends people to.** In the 12 months to August 2025, computer and technology topics made up 36% of ChatGPT's outbound UK referrals (55% of Google's). Excluding those, e-commerce and shopping was roughly 4.5% of ChatGPT's referrals and 2.2% of Google's, and business and consumer services was about 2.8% for both (`013`, `014`). The values come from chart labels and are approximate. They show which topics each platform sends clicks to. They do not show AI's share of retailers' traffic.
- **The only UK sector share found.** Similarweb found UK challenger banks got more than 3 ChatGPT referrals per 10,000 visits, which is about 0.03% (`016`). GenAI tools sent UK finance sites 30 to 40% as much traffic as the top broker sites (`017`). This is finance, not retail or local services, and it is vendor data.
- **Global benchmark.** In Ahrefs' 3,000-site study, AI chatbots supplied 0.17% of the average site's traffic, and some AI traffic shows up as "direct" (`018`). Bain and Similarweb put AI under 1% of retailer traffic (`clm-economics-013`).

**Input for scenarios:** UK AI-referral share for retail and local services is probably under 1% of visits in 2025-26 (inferred from global and UK-finance data), but no UK retail measurement was found. Adobe's UK figures and IMRG's index were not reachable without search.

### 3. Do AI answers reduce clicks for local transactional queries?

This was economics open question 2. No click study isolates UK local transactional queries. The best available evidence is on whether AI answers *appear* for them:

- On BrightEdge's US local-intent keywords (October 2026), AI Overviews appeared on 13.9% of "near me" keywords, 13.9% of "hotels in [place]" and 16.6% of local-service category words. The Local 3-Pack appeared on 94.6%, 99.3% and 93.0% (`019`; [BrightEdge](https://www.brightedge.com/resources/weekly-ai-search-insights/local-seo-map-pack-ai-search-citations)). Whitespark's May 2025 data, as cited by BrightEdge, showed 15% for local-intent queries against 92% for informational ones (`021`).
- Adding a city name changes the picture. 84.2% of city-modified keywords had an AI Overview and no pack, because most of them are informational ("things to do in…") (`020`).
- On purchase-intent ecommerce keywords, Google briefly raised AI Overview coverage from 9% to 26% in September 2025 and then cut it back to about 9% (`023`).
- Consumers are using AI for local recommendations more. BrightLocal's US survey found use rising from 6% to 45% in a year (`024`). When AI does answer restaurant questions, ChatGPT cites TripAdvisor, OpenTable and Yelp, and Google AI Mode cites google.com 70% of the time (`022`).

**Reading:** click losses measured for informational queries (`clm-economics-037` to `039`) should not be applied to "plumber near me" type queries. For those, the map pack and Business Profile still dominate. As AI recommendations grow, the inputs that matter are listings and review platforms, not a business's own site. All of this evidence is US vendor data, so it is weaker as a UK input.

### 4. ONS internet-sales baseline (J4MC)

| Period | Online share of GB retail | Change |
|---|---|---|
| 2007 to 2019 | 3.4% to 19.2% | about +1.3 points a year |
| 2020, 2021 | 28.1%, 30.7% | pandemic shock |
| 2022 to 2025 | 26.6%, 26.7%, 27.1%, 27.5% | about +0.3 points a year |
| Jan to Oct 2026 (monthly) | 27.5% to 29.3% | November 2025 seasonal peak 32.5% |

Sources: `025`, `026` ([ONS J4MC CSV, release 20 November 2026](https://www.ons.gov.uk/generator?format=csv&uri=/businessindustryandtrade/retailindustry/timeseries/j4mc/drsi)). The October 2026 bulletin gives 29.2% online and online spending up 8.9% year on year (`027`). That differs slightly from the CSV (29.3%), probably because of seasonal adjustment, so models should state which series they use.

### 5. UK business AI adoption

| Source | Method | Period | Any AI use | Claim |
|---|---|---|---|---|
| ONS MES | ~55,000 firms sampled, weighted | 2023 | 9% | `034` |
| ONS BICS | ~9,900 responses a wave, weighted, voluntary | Sep 2023 / Mar 2025 / Dec 2025 / Mar 2026 / Sep 2026 | 9% / ~18% / 25% / 26% / 30% | `028`-`030` |
| DSIT AI adoption survey | 3,500 telephone interviews, commercial sample frame | Feb-May 2025 | 16% (micro 14%) | `031`-`033` |
| BCC (with Atos, TCS) | 1,300+ online, chamber network, 87-94% SMEs | 2023 / 2024 / 2025 / Mar 2026 / Oct-Nov 2026 | 23% / 25% / 35% / 54% / 72% | `035`, `036` |

The spread between sources is itself a finding (`039`). For scenarios, ONS BICS is the defensible central series: it is weighted, regular and official. BCC figures describe engaged chamber members and should be treated as an upper bound. Two details matter for the agentic hypothesis:

- **Agentic AI is rare in businesses.** In DSIT's survey it was used by 7% of AI adopters, about 1% of all firms (derived), and few could define it (`032`). In BCC's November 2026 survey, 3% of AI users had platforms that "decide and execute" (`035`).
- **Small firms see AI search coming but have not acted.** In the BCC/VistaPrint survey (1,000+ firms, November 2026), 57% expect AI search to bring more customers, 9% have acted and 53% have done nothing. 47% of those who checked found wrong or missing information or competitors recommended instead. 30% of firms with fewer than 10 staff did not know they could appear in AI search (`037`, `038`; [BCC](https://www.britishchambers.org.uk/news/2026/11/only-9-of-uk-businesses-taking-action-on-ai-search-despite-potential-to-attract-more-customers/)). VistaPrint sells to small businesses and published a guide alongside the survey, so it has an interest in the result.

### 6. Historical analogues for the "invisible" mechanism

**Google's 2015 mobile-friendly update.** Google gave eight weeks' notice (`clm-economics-049`). The update was page-level, applied only to mobile searches, and pages were re-assessed on every crawl. A business that fixed its pages recovered without waiting for another update (`040`). Google also said query intent stayed "a very strong signal" (`041`). It strengthened the signal in May 2016 (`042`). By August 2016, 85% of pages in mobile results met the standard, and Google removed the label (`043`). The measured outcome was fast adaptation across the ecosystem. No independent study of losses among small businesses could be fetched (see below). The analogue therefore supports "a ranking penalty that most sites fixed within about 16 months", not "a lasting invisible underclass".

**Google Duplex.** Announced in May 2018 for restaurant, salon and holiday-hours calls (`044`). By October 2020 Google reported about a million bookings, 99% of calls fully automated, and more than 3 million business-listing updates seen over 20 billion times (`045`). Two lessons follow. First, agent booking demand grew slowly even with Google's distribution behind it. Second, the agent came to the business over an existing channel (the phone), so businesses did not need to "open up" to be reached. That is the opposite of the hypothesis's premise.

**Voice commerce (Alexa).** Reported internal accounts describe about a billion Alexa interactions a week, mostly trivial. By 2020 the team had stopped setting voice-shopping sales targets because so few people used it, and heavy losses followed (`046`, `047`; secondary report via [Ars Technica](https://arstechnica.com/gadgets/2022/11/amazon-alexa-is-a-colossal-failure-on-pace-to-lose-10-billion-this-year/)). The confident 2018 voice-shopping forecasts could not be fetched, so the gap between forecast and outcome cannot be put into numbers here. The qualitative lesson matches the Checkout.com and Salesforce findings: consumers resist letting an assistant spend money on things they cannot see.

## Contradicting evidence

Against the hypothesis that businesses not open to agents risk invisibility:

- Local transactional queries mostly still show the map pack, not AI answers (`019`, `021`). Google pulled AI Overviews back from purchase-intent ecommerce queries (`023`).
- UK online share is flat. There is no sign in the ONS series of AI changing how much people buy online (`025`, `026`).
- Measured AI referral shares are a fraction of 1% of traffic (`016`, `018`).
- The analogues show adaptation (mobile: 85% compliance), slow uptake of agent booking (Duplex), and failure of assistant-led shopping (Alexa) (`043`, `045`, `046`).
- Agentic AI use among UK businesses is about 1% (`032`), and consumer delegation is mostly stated intent (`001`).

For the hypothesis, in its narrower form:

- Use of AI for local recommendations rose sharply in the US (`024`). UK AI tool use passed half of adults (`007`).
- Nearly half of UK firms that checked found AI answers wrong, missing or favouring competitors (`038`).
- AI answers cite platforms more than businesses' own sites (`022`), and the Duplex listing updates show agents acting on listing data (`045`). Being missing or wrong in those sources is a real visibility risk.
- A brand-recognition habit (`006`) could put small firms at a disadvantage under delegation, regardless of how ready they are.

## Open questions

1. What share of UK retail and local-services visits come from AI referrals? No Adobe UK, IMRG or Similarweb UK retail figure was reached. A first-party measurement (for example, consenting UK small-business analytics, with referrer and "direct" caveats) would fill this.
2. Has any UK pollster (YouGov, Which?, Citizens Advice, UK Finance, Barclays) asked a representative sample about letting an agent *buy*, with behavioural follow-up? None was found without search.
3. Does the 2016 figure of 85% mobile-friendly hide concentrated losses among small businesses? An independent panel study of the 2015 update is needed. Search Engine Land coverage returned 403, and the Stone Temple, Moz and Searchmetrics URLs were dead or redirected.
4. Do UK local-intent queries behave like BrightEdge's US set? A UK replication with a fixed UK location would settle this.
5. Will DSIT's public-attitudes tracker (wave 5 or later) or Ofcom's Online Nation 2026 add questions on agents and purchasing?

## What could not be verified

- No YouGov, Which?, Citizens Advice, UK Finance (403) or Barclays consumer surveys on AI shopping were reached. Listing pages are rendered by JavaScript, and the web-search budget was exhausted.
- Adobe UK AI-traffic figures were not found (guessed URLs redirected to the newsroom home page). IMRG's index page held no AI data.
- Mobilegeddon impact studies (Adobe Digital Index 2015, Stone Temple, Moz, Searchmetrics) were not reached.
- The Information's 2018 voice-shopping report (403 paywall) and the OC&C 2018 voice forecast (404) were not reached. Neither is recorded in the registry.
- YouGov's February 2025 "53% often see AI summaries" figure and the Whitespark May 2025 local study are recorded only as secondary (`015`, `021`).

## Confidence

- **High:** the ONS baselines (J4MC flat since 2022; BICS AI use 9% to 30% between 2023 and 2026), the Ofcom survey figures, and the Google statements on how the 2015 update worked and on 85% compliance by 2016.
- **Medium:** the claim that local-intent queries are largely spared AI Overviews. It rests on consistent results from two vendors (BrightEdge, Whitespark), but both use US keyword sets and measure presence, not clicks. Also medium: the BCC finding of low action on AI search, which comes from a sponsored, non-probability sample.
- **Low:** any UK figure for consumer willingness to delegate purchases (single company-sponsored poll), any UK retail AI-referral share (not measured), and voice-commerce forecast-versus-outcome (secondary reporting only, forecast not verified).
