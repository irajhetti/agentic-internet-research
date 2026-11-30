# Predictions: agentic commerce adoption scenarios

*As of 30 November 2026. Author: Iraj Hettiarachchige (Codemind Ltd, UK).*

> **Conflict of interest.** Codemind Ltd sells websites to UK small businesses through InstaWebsite.
> Higher adoption scenarios would suit that business. The scenarios below are therefore built only
> from inputs in the evidence registry, show their arithmetic, give the low and stall cases the same
> space as the high ones, and say where the evidence runs against the project's hypothesis.

This folder holds the project's adoption scenarios for agentic commerce in the UK and globally. They
are **hypotheses to be tested**, not forecasts. No source in the registry has made them. The project
derived them from cited inputs.

| File | Contents |
|---|---|
| [`scenarios.md`](scenarios.md) | Definitions, 2026 baselines, historical analogues, conservative / moderate / accelerated scenarios for 2027, 2030 and 2035, counter-scenarios (capture by incumbents; a stall like voice commerce), and impacts on twelve areas, each with evidence for, against and a confidence level |
| [`scenarios.json`](scenarios.json) | The same ranges in machine-readable form: one row per scenario, year, metric and region, with `low`, `high`, the arithmetic, the assumptions and the claim ids used as inputs |
| [`tracking.md`](tracking.md) | How to check the scenarios each year: indicators, sources, the threshold that would move the UK between scenarios, and the dated third-party forecasts that can be scored |

## The three metrics

1. **(a) Agent-influenced share of online retail.** The share of online retail purchase value where an
   AI assistant or agent materially shaped the choice or placed the order.
2. **(b) AI-assistant discovery-start share.** The share of online product-discovery journeys whose
   first step is an AI assistant rather than a search results page, marketplace, social feed or
   retailer site.
3. **(c) Agent-executed share of online retail.** The share of online retail purchase value where an
   agent, not the person, submits the order. This is a subset of (a).

Full definitions are in [`scenarios.md`](scenarios.md#1-what-is-being-estimated) and in the `metrics`
block of [`scenarios.json`](scenarios.json).

## Headline (UK, 2030)

| Metric | Conservative | Moderate | Accelerated | Stall counter-scenario |
|---|---|---|---|---|
| (a) Influenced or executed | 9-25% | 15-35% | 25-50% | 5-15% |
| (b) Discovery starts in an AI assistant | 7-25% | 10-35% | 25-45% | not modelled |
| (c) Agent-executed | 0-3% | 3-8% | 10-20% | under 1% |

The pattern in every scenario is the same. AI is already changing **where people look**. It is
changing **who presses "buy"** far more slowly. For the hypothesis, that means the measurable risk of
"invisibility" sits in discovery: in the feeds, listings, reviews and pages that assistants read. It
does not sit in agent checkout, which stays a minority channel to 2030 in all but the accelerated
scenario. Confidence in any 2030 or 2035 figure is **low** (see
[`scenarios.md`](scenarios.md#9-confidence-and-limits)).

## Method in one paragraph

Each metric starts from a 2026 baseline range built from registry claims. A yearly change in
percentage points is then added for each scenario, taken from a named historical analogue: the
pre-2020 UK online share of retail (about 1.3 points a year), mobile's share of US holiday
transactions (about 3 points a year on average), and UK smartphone take-up (about 7 points a year).
Ranges are capped where a source gives a ceiling and rounded outward. Third-party forecasts
(Morgan Stanley, BCG, McKinsey, Forrester) are not the central case, but some are inputs: Forrester's
2027 forecast anchors metric (c), multiplied by assumed shares with no source, and BCG and Morgan
Stanley set caps. Of the dated forecasts that can already be checked, one (Salesforce) measurably
overshot; for the other two no outcome near the forecast was found. Sensitivity checks for a lower
2026 baseline and for (c) without the Forrester anchor are in section 5 of the scenarios.

## Relationship to the evidence notes

These scenarios replace the provisional table in
[`evidence/industry/economics.md` section 6](../evidence/industry/economics.md). They use the same
inputs plus discovery and voice-commerce evidence added on 30 November 2026
(`clm-paper-additions-004` to `008` in
[`datasets/evidence/paper-additions.json`](../datasets/evidence/paper-additions.json)).
