# Economics: impact evidence and forecasts for agentic commerce

*Evidence note, topic `economics`. As of 30 November 2026. Registry: [`datasets/evidence/economics.json`](../../datasets/evidence/economics.json) (46 sources, 56 claims).*

> **Conflict of interest.** This project is affiliated with Codemind Ltd, which sells websites to UK small businesses through InstaWebsite. A finding that businesses "must" become agent-ready would suit that business. This note therefore leads with measured behaviour, says which forecasts come from parties with commercial interests, and gives the counter-evidence equal space.

## Summary

The working paper's hypothesis is that businesses that do not open themselves to AI agents risk becoming invisible. The economic evidence collected here supports a **narrower** version of it. Discovery is moving to AI. Buying is not yet moving to agents.

1. **Discovery and clicks are shifting now, and the evidence is measured, not forecast.** Independent and semi-independent studies agree that AI answers in search reduce click-through to websites: Pew's panel data, Ahrefs and Seer's click-through studies, Similarweb referral data, and Ofcom's UK figures all point the same way. Google disputes the aggregate effect (clm-economics-034 to 043).
2. **Agent-completed purchasing is still small, and consumers, including UK consumers, are reluctant to hand over payment.** Late-2026 surveys put agent-completed purchases at about 8% of consumers ever. About 73% are unwilling to give an agent their card details. Forrester describes true autonomy as "rare" (clm-economics-020, 023 to 025).
3. **Most of the headline forecasts come from parties that profit from the narrative.** McKinsey's US$1 trillion, Morgan Stanley's 10 to 20% of US e-commerce by 2030, BCG's 18% autonomous potential, Gartner's US$15 trillion in B2B, and Salesforce's and Adobe's holiday statistics all come from consultancies, banks or vendors with interests in AI adoption. Two dated forecasts can be checked against outcomes. Salesforce predicted AI-influenced sales for Cyber Week 2025 and then reported a lower figure, a measured overshoot (clm-economics-028). Gartner predicted search volume would fall 25% by 2026; the year has not ended and no measure of search volume was found, only referral traffic, which fell about 6.7% (clm-economics-016, 041), so that one cannot yet be scored in numbers.
4. **The UK has no independent forecast of agentic commerce.** The UK numbers that do exist (ONS, Ofcom, CMA) describe the baseline. The online share of retail has been roughly flat at about 27 to 29% since 2022. AI tool use jumped to 54% of adults. Google still handles over 90% of UK searches (clm-economics-042 to 047).

## Findings

### 1. Forecasts and their methods

| Forecaster (interest) | Claim | Horizon | Method disclosed | Claim id |
|---|---|---|---|---|
| McKinsey (AI consulting) | Up to US$1tn "orchestrated" US B2C retail revenue; US$3-5tn global | 2030 | Adoption of AI discovery plus "moderate" merchant-readiness assumptions (via coverage; primary page timed out) | clm-economics-001 |
| Morgan Stanley (covers listed internet and retail stocks) | US$190-385bn of US e-commerce, 10% likely and 20% optimistic share | 2030 | AlphaWise survey plus analyst model; no bear case published | clm-economics-003 |
| Morgan Stanley | About US$30tn of consumer spending "could be digitised" through agents | none stated | Addressable-market framing | clm-economics-006 |
| BCG (payments/retail consulting) | 55% of US e-commerce agent-assisted, 18% autonomous (US$0.4tn) | none stated | Survey of 2,532 (July 2025) mapped onto 2024 BEA data | clm-economics-010 |
| Gartner (sells research to IT buyers) | 90% of B2B buying agent-intermediated, over US$15tn | 2028 | Not public (primary returned 403) | clm-economics-018 |
| Forrester (sells research) | 1 in 20 US **and UK** consumers replace traditional shopping with conversations | 2027 | Client-only report | clm-economics-021 |
| Salesforce (sells Agentforce) | US$75.8bn (21%) of global Cyber Week sales "influenced" by AI | Nov 2026 | Shopping Index modelled on platform data | clm-economics-029 |

Three points stand out about method. First, the units differ. McKinsey counts "orchestrated" revenue, Salesforce counts "influenced" orders, Morgan Stanley counts "agentic shopper" spend, and BCG separates "assisted" from "autonomous". These are not the same thing, and adding them together, or citing them side by side as if comparable, overstates agreement. Second, no forecaster publishes a full model, and only BCG states its base (2024 BEA e-commerce of US$2.3 trillion). Third, all of them are US-centred. None is UK-specific.

([McKinsey via Digital Commerce 360](https://www.digitalcommerce360.com/2025/10/20/mckinsey-forecast-5-trillion-agentic-commerce-sales-2030/); [Morgan Stanley](https://www.morganstanley.com/insights/articles/agentic-commerce-market-impact-outlook); [BCG](https://media-publications.bcg.com/Agentic-Commerce.pdf); [Gartner via SiliconANGLE](https://siliconangle.com/2025/10/21/gartner-predicts-ai-will-upend-job-markets-trigger-lawsuits-rewire-global-commerce-2027/); [Forrester](https://forrester.com/blogs/predictions-2027-digital-commerce-enters-its-post-click-era))

### 2. Measured AI-referred retail traffic: fast growth, small base, high conversion

- Adobe reported a **693.4%** year-on-year rise in generative-AI referrals to US retail sites over the 2025 holiday season. Adobe itself called the base of users "modest" (clm-economics-030; [Adobe PDF](https://news.adobe.com/news/downloads/pdfs/2026/01/010726-2025-holiday-shopping-season.pdf)).
- On Black Friday 2026, US online spend hit a record US$13.1bn. AI referrals rose about **100%**, and AI visits converted 68% better with 126% more revenue per visit, by CMSWire's reading of Adobe (clm-economics-031, 032). The ~700% figure covers the whole 2025 holiday season and the ~100% a single day, so they are not directly comparable, but both point to a channel growing fast from a small base. Reuters and CMSWire describe the 68% figure differently, so the comparator is unresolved. Adobe's own page timed out and could not be checked.
- Bain and Similarweb found AI supplies up to 25% of referral traffic for some retailers but **under 1% of total traffic** (clm-economics-013; [Bain](https://www.bain.com/about/media-center/press-releases/20252/agentic-ai-poised-to-disrupt-retail-even-with-50-of-consumers-cautious-of-fully-autonomous-purchasesbain--company/)).

**What this means:** AI referrals are a high-intent, high-converting channel that is growing quickly. Its scale is still too small to be a reason that today's websites become "invisible".

### 3. Measured search click loss: real, contested, uneven

- **Pew** (900 US adults, March 2025 browsing data): users clicked a result on **8%** of visits where an AI summary appeared, against **15%** without one. They clicked a link inside the summary on **1%** (clm-economics-034; [Pew](https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/)).
- **Ahrefs** (300,000 keywords): an AI Overview correlated with a 34.5% lower position-one click-through rate in March 2025, and **58%** lower by December 2025 (clm-economics-037, 038; [2026 update](https://ahrefs.com/blog/ai-overviews-reduce-clicks-update/)).
- **Seer Interactive** (3,119 informational queries, 42 organisations): organic click-through was 0.52% where an AI Overview appeared and the brand was not cited, down 65% year on year. Seer also found click-through on queries *without* an AI Overview fell 41%. That points to a wider shift away from clicking, not only to AI Overviews (clm-economics-039; [Seer](https://www.seerinteractive.com/insights/aio-impact-on-google-ctr-september-2025-update)).
- **Similarweb**: zero-click news searches rose from 56% to about 69% (May 2024 to May 2025). Search referrals to 1,000 domains fell about 6.7% year on year. ChatGPT supplied 81.7% of AI referrals (clm-economics-040, 041; [Digiday](https://digiday.com/media/in-graphic-detail-ai-platforms-are-driving-more-traffic-but-not-enough-to-offset-zero-click-search/)).
- **UK (Ofcom)**: ChatGPT had 1.8bn UK visits in January to August 2025, up from 368m a year earlier. Ofcom also shows Similarweb data in which Google Search clicks fell 26% six months after a user's first ChatGPT visit, but that chart uses US data as a proxy for the UK, so it is not UK behavioural evidence (clm-economics-042, 043; [Online Nation 2025](https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/online-research/online-nation/2025/online-nations-report-2025.pdf)).

The losses fall mostly on informational queries (publishers, how-to and review content). Most of these studies say little about local transactional queries such as "plumber near me", which matter most to small businesses. That is an evidence gap.

### 4. Publishers, affiliates and retail media

- The affiliates-and-partners channel drove **20.4%** of US online holiday revenue in 2025 (Adobe, clm-economics-051). Comparison, review and affiliate content is informational, so it is the most exposed to zero-click answers.
- Morgan Stanley and Bain both argue that **retail media** is more at risk than retail transactions, because agents change where people *discover* products more than where they *buy*. About 65% of retail media spend is still on retailers' own sites (clm-economics-007, 014). For now the UK data show the opposite trend: IAB UK reports retail media grew **32%** year on year in H1 2026 (clm-economics-052; [IAB UK](https://www.iabuk.com/adspend)).
- In the UK, the CMA designated Google with strategic market status on 10 October 2025, and that designation covers AI Overviews and AI Mode. This gives a regulator a lever over how AI search treats publishers and businesses (clm-economics-047; [CMA](https://www.gov.uk/government/news/cma-confirms-google-has-strategic-market-status-in-search-services)).

I could not verify publisher lawsuits over AI Overviews from primary sources in this session, so they are left out.

### 5. Historical analogues (UK where possible)

| Shift | Data | Pace | Claim id |
|---|---|---|---|
| UK online share of retail | 3.4% (2007) to 19.2% (2019); 28.1% in 2020 (pandemic); 27.5% (2025); 29.3% (Oct 2026) | About 1.3 percentage points a year before the shock; flat since 2022 | clm-economics-045, 046 ([ONS J4MC](https://www.ons.gov.uk/businessindustryandtrade/retailindustry/timeseries/j4mc/drsi)) |
| UK smartphone take-up | 27% (2011), 78% (2018) | Quarter to three-quarters of adults in about 7 years | clm-economics-048 ([Ofcom CMR 2018](https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/multi-sector/cmr/cmr2018/cmr-2018-narrative-report.pdf)) |
| US mobile share of holiday transactions | 56.4% (2025) | Majority only about 17 years after the iPhone | clm-economics-051 |
| Google mobile-friendly update | Announced 26 Feb 2015, live 21 Apr 2015; mobile results only, page by page | 8 weeks' notice | clm-economics-049 |
| Mobile overtakes desktop search | More Google searches on mobile in 10 countries (May 2015) | Ranking rule *followed* majority usage | clm-economics-050 |
| UK AI tool use | 31% to 54% of adults in a year | Faster than smartphones | clm-economics-044 ([Ofcom AMU 2026](https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/media-literacy-research/adults/adults-media-use-and-attitudes-2026/adults-media-use-and-attitudes-2026-report.pdf)) |

The mobile analogue is useful, but in a way that cuts both ways. Google rewarded mobile-ready pages only once mobile was already the majority of searches. In contrast, businesses are now being urged to become agent-ready while agent purchasing is a minority behaviour. Getting ready early costs a small amount. The case for doing it urgently rests on forecasts, not on what consumers are doing now.

### 6. Scenario inputs for 2027, 2030 and 2035 (project hypotheses, not sourced forecasts)

> **Superseded.** The table below was a first draft. The project's scenarios, with three fixed metrics, shown arithmetic and counter-scenarios, are now in [`predictions/scenarios.md`](../../predictions/scenarios.md) and [`predictions/scenarios.json`](../../predictions/scenarios.json).

The registry records the inputs. The ranges below are this project's own **hypotheses**, built from those inputs, and are clearly not predictions by any source. The metric is the *share of UK online retail sales where an AI agent places the order*. This is separate from AI-*influenced* discovery, which Salesforce already puts at about 20% of orders globally (clm-economics-027).

| Scenario | 2027 | 2030 | 2035 | Key assumptions and inputs |
|---|---|---|---|---|
| Conservative | under 1% | 2-4% | 8-12% | UK lags the US because UK shoppers are less AI-influenced (clm-economics-026). Payment reluctance persists, with 73% unwilling (clm-economics-023). Autonomy stays limited to repeat grocery and household buying (clm-economics-005, 022). Pace resembles the pre-2020 online-share curve of about 1.3 percentage points a year (clm-economics-046). |
| Moderate | 1-2% | 5-10% | 15-25% | Forrester's "1 in 20" heavy adopters in the US and UK in 2027 (clm-economics-021). The UK reaches about Morgan Stanley's US *base* case of 10% around 2030-31 (clm-economics-003). Embedded retailer agents, which are trusted three times more than third-party agents, carry most volume (clm-economics-014). |
| Accelerated | 3-5% | 15-20% | 30-40% | Adoption tracks the smartphone curve of about 7 years from a quarter to three-quarters (clm-economics-048) and the AI-tool jump (clm-economics-044). Morgan Stanley's bull case of 20% (clm-economics-003) and BCG's 18% autonomous ceiling (clm-economics-010) are reached. Payments and identity standards resolve trust. |

Leading indicators that would move the UK between scenarios: Forrester's 2027 heavy-adopter share, Salesforce's agent-checkout share (8% of consumers in 2026), Adobe's undisclosed AI share of visits, the ONS online share breaking out of the 27 to 29% band, and any CMA conduct requirements on AI search.

## Contradicting evidence

- **Google says aggregate clicks are stable.** It describes organic click volume as "relatively stable year-over-year" and calls third-party reports flawed. It also disputes Pew's method (clm-economics-035, 036; [Google](https://blog.google/products/search/ai-search-driving-more-queries-higher-quality-clicks/)). Google publishes no data, but Similarweb's aggregate fall of about 6.7% (clm-economics-041) is modest. So "invisible" overstates what the measured aggregate decline shows.
- **A failed forecast.** Gartner's prediction that search volume would fall 25% by 2026 was criticised at the time (clm-economics-017) and was not borne out by anything found here. Google still serves about 3bn UK searches a month and over 90% share (clm-economics-042, 047).
- **Vendor forecasts overshoot.** Salesforce forecast US$73bn of AI-influenced Cyber Week 2025 sales and then reported US$67bn, even though its results window was two days longer than the forecast window (clm-economics-028). The share it says is AI-influenced has been flat at 20 to 22% across 2025 and 2026 (clm-economics-029).
- **Consumers are reluctant to delegate.** 49% are not interested in agents buying for them, and 73% will not share payment details. In the 2026 Salesforce survey, which included UK respondents, 27% of agent users had an agent buy something too expensive (clm-economics-023, 024). Bain found around 50% cautious and 24% comfortable (clm-economics-012, 015). Forrester says hype is "running ahead of behavior" (clm-economics-020). Synchrony and Oxford Economics find people want final approval (clm-economics-053). UK trust in big tech's handling of data is declining (clm-economics-054).
- **UK online retail is not accelerating.** The online share has been flat since 2022 (clm-economics-045). Agents could therefore redistribute existing online sales rather than grow them.
- **Incumbents may capture the shift.** Morgan Stanley and Bain both suggest trusted retail platforms keep transactions (clm-economics-007, 014). On that view small independent sites would be squeezed by large platforms, not by agents as such.
- **Evidence *for* the hypothesis that is not just forecast:** AI referrals convert better and are growing (clm-economics-032). Users click less on Google Search after adopting ChatGPT, in US data Ofcom uses as a UK proxy (clm-economics-043). Click-through falls 35 to 65% where AI Overviews appear (clm-economics-037 to 039). Merchants are already blocking agents, with 22% of agent users reporting a blocked purchase (clm-economics-024). That means readiness is now a variable that affects outcomes.

## Open questions

1. What share of UK retail visits come from AI referrals? Adobe and Salesforce do not disclose it, and no UK equivalent was found.
2. Do AI answers cut clicks for **local transactional** queries (trades, restaurants, services) as much as for informational ones? None of the click-through studies isolates this.
3. What did UK surveys (YouGov, Which?, DSIT later waves) find specifically about delegating purchases? The web-search budget ran out before UK-specific polling beyond Ofcom, DSIT and Salesforce's UK subsample could be located.
4. Did the 2015 mobile-friendly update measurably harm small businesses that were not mobile-ready? This would be the closest test of the "invisible" mechanism, but no impact data were fetched.
5. How should "orchestrated", "influenced", "assisted" and "autonomous" be reconciled into one measurable metric for this project's scenarios?
6. Will Salesforce's final 2026 Cyber Week results (due after the access date) again come in below its forecast?

## Confidence

- **High:** AI summaries reduce click-through on informational queries. Several independent methods agree (Pew panel, Search Console aggregates, Similarweb), even though Google disputes it. The UK online share of retail is about 27 to 29% and flat. UK AI tool use passed half of adults in 2025/26.
- **Medium:** AI-referred retail visits convert better and are growing quickly from a base under 1%. This rests on vendor data (Adobe, Salesforce) whose AI share of visits is not disclosed. Consumers are reluctant to delegate payment. Several surveys agree, but most are US-weighted and vendor-run.
- **Low:** Any 2030 or 2035 share for agent-completed commerce, in the UK especially. Every published forecast comes from a commercially interested party, no full models are public, definitions differ, and the one dated forecast that can be measured against its outcome (Salesforce, Cyber Week 2025) overshot. The scenario table above is a set of explicit hypotheses for testing, not a prediction.

**Verification notes.** Primary pages for McKinsey, Adobe's business blog and 2026 holiday page, and Gartner's newsroom timed out or returned 403. Their figures are recorded via independent news coverage, and the primary sources are marked `verified: false`. The Similarweb, EMARKETER and Bain-payments figures are secondary. The web-search budget for this session was exhausted part-way through, so Ahrefs, Seer, ONS, Ofcom, CMA and Google 2015 were fetched from known primary URLs. No publisher-lawsuit or affiliate-network primary sources were verified.

**Adversarial verification (2026-11-30).** All 42 verified sources were re-fetched and every numeric, dated or regulatory claim re-checked. Corrections: the Ofcom 26% search-click fall uses US data as a UK proxy (clm-economics-043); a 2015 smartphone figure not in the cited Ofcom report was removed (clm-economics-048); Salesforce's 2025 "22%" was year-on-year growth, not share, and its forecast and results windows differ (clm-economics-028); Google's statement on Pew re-labelled company-claim (clm-economics-035); MediaPost date corrected to 19 February 2024. McKinsey, Adobe's holiday page and Gartner's newsroom still timed out or returned 403 and remain unverified.
