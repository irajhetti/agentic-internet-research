# ARI v0.1 assessments

*Generated from `datasets/companies/*.json` (as of 30 November 2026) by `score.mjs`; full breakdown,
unknowns and sources per company in [`datasets/ari-scores.json`](../datasets/ari-scores.json).*

> **Caution.** These scores depend on how much public evidence could be found and read. They are not
> rankings of quality, of how visible a company is to AI, or of how well it serves customers. Companies
> that refused automated fetches have more unknowns and lower coverage, and companies that work through
> partners rather than public documentation score lower for that reason alone. Compare scores only
> within a profile, and read each with its coverage
> and range. Differences of a few points are not meaningful ([`methodology.md`](methodology.md),
> Sensitivity).

> **Conflict of interest.** Codemind Ltd and its InstaWebsite brand are affiliated with this project
> and were assessed by the affiliated author from their own public pages. They are self-assessments,
> have not been independently reviewed, and must not be used in marketing.

Score is out of 100 over the evidence-backed (known) weight. Coverage is the share of applicable weight
with known evidence. Range is the score if every unknown turned out absent (low) or fully public (high).
Negative signals are capabilities recorded as `blocked`.

## Retailers

| Company | Score | Coverage | Range | Negative signals | Justification |
|---|---:|---:|---|---|---|
| Aldi UK | 23.8 | 100% | 23.8 | browser automation | Product JSON-LD and a robots.txt that allows named AI agents; terms forbid automated data collection without consent; nothing transactional. |
| Argos | insufficient evidence | 38% | 1.9 to 64.4 | none | The site refused every automated request, so eight capabilities are unknown; what is known is a marketplace seller partnership (partial) and no Muse partnership. |
| Asda | insufficient evidence | 8% | 0 to 92.5 | agent policy | The site challenged every automated request, so almost nothing could be examined; groceries robots.txt reserves AI training through content signals. |
| Carrefour | 0 | 90% | 0 to 10 | browser automation | Its own assistant (Hopla) serves its own shoppers and earns no credit under the first-party rule; no third-party agent access found; post-purchase unknown. |
| Costco | 0 | 100% | 0 | browser automation, checkout, agent policy | Terms ban robots and agents; no agent interface found. |
| JD.com | 0 | 51% | 0 to 48.8 | browser automation | All earlier credit came from JD's own assistants (company claims), which earn none under the first-party rule; half the weight is unknown, so the score is unstable. |
| Lidl GB | 20 | 100% | 20 | none | Product JSON-LD (no price, in-store only) is the only positive; no agent policy or interface. |
| Morrisons | 21.9 | 100% | 21.9 | delegated authentication | llms.txt for discovery (product-page JSON-LD read through a browser user agent is quarantined); partner delivery apps (partial); terms forbid sharing passwords with third parties. |
| Ocado | 36.8 | 90% | 33.1 to 43.1 | none | Terms clause 1.8 explicitly lets customers use AI agents on their account; product pages are served to an AI fetch tool that identifies itself (Claude-User); no agent API, price feed or payment support. |
| Sainsbury's | 33.8 | 85% | 28.8 to 43.8 | none | Muse partnership gives partial discovery, pricing, delegated access and checkout (company claims); the site refused our fetches, so a public API is unknown. |
| Target | 37.5 | 100% | 37.5 | none | Broad but allowlist-only: approved agents and partner apps (partial credit throughout). |
| Tesco | 3.3 | 57% | 1.9 to 44.4 | none | Partner integrations (partial) are the only credit; its own in-app assistant earns none under the first-party rule, and tesco.com refused every automated request, so six capabilities are unknown and the score is unstable. |
| Walmart | 42.5 | 100% | 42.5 | none | Every capability present but partner-gated or beta (Agent Gateway, authorised-agent terms), so each earns half. |

## Marketplaces

| Company | Score | Coverage | Range | Negative signals | Justification |
|---|---:|---:|---|---|---|
| Alibaba | 23.1 | 100% | 23.1 | agent policy | Partner buyer APIs and Alipay agent payments for named partners (partial); Qwen's own discovery, checkout and order tracking earn no credit under the first-party rule; robots.txt blocks AI crawlers. |
| AliExpress | 31.6 | 85% | 26.9 to 41.9 | browser automation, agent policy | Affiliate and seller APIs for registered apps (partial); robots.txt blocks AI crawlers. |
| Amazon | 36.3 | 100% | 36.3 | discovery, browser automation, checkout, agent policy | Strong public seller and order APIs, but robots.txt disallows AI agents and Amazon sued Perplexity over its Comet agent; its own agents (Alexa for Shopping, Buy for Me) earn no credit under the first-party rule. |
| eBay | 66.9 | 100% | 66.9 | browser automation, checkout, agent policy | Public Browse API with price and availability, OAuth, read-only MCP server; agent policy restricts browser agents and checkout. |
| Etsy | 51.9 | 100% | 51.9 | browser automation, agent policy | Open API with listings, price and stock; new terms require agents to have permission. |
| Flipkart | 62.5 | 50% | 31.3 to 81.3 | browser automation | Seller and partner APIs plus a Gemini checkout test (partial); exactly at the coverage threshold, so unstable. |
| Rakuten | 42.5 | 75% | 31.9 to 56.9 | none | Public Ichiba item API with prices and stock; its own AI concierge and Travel booking agent (company claims) earn no credit under the first-party rule. |
| Taobao | 9.5 | 79% | 7.5 to 28.8 | browser automation | Merchant listing tools are the only credit; discovery, checkout, payment and order tracking run through Alibaba's own Qwen agent, which earns none under the first-party rule. |
| Temu | insufficient evidence | 45% | 5.6 to 60.6 | browser automation, checkout, payments, agent policy | Pages unreadable to a plain client and search budget ran out; known evidence is mostly restrictions. |

## Service providers (self-assessed, conflict of interest; unranked)

These two are assessed by the affiliated author, use the service-provider weights, and are **not
comparable** with the tables above. They are shown under both the v0.1 and the provisional (v0.0)
weights, are not reported in the working paper, and must not be quoted until an independent assessment
has been made.

| Company | Score, v0.1 weights | Score, v0.0 weights | Coverage (v0.1) | Range (v0.1) | Justification |
|---|---:|---:|---:|---|---|
| Codemind | 45.2 | 39.5 | 88% | 39.6 to 52.1 | llms.txt, Markdown pages, JSON-LD and a content-signal policy; bespoke quoted services, so pricing, checkout, payment and post-purchase are not applicable; no API or agent identity. |
| InstaWebsite | 32.8 | 25.9 | 91% | 29.7 to 39.1 | llms.txt, sitemap, JSON-LD offer and a read-only page-summary endpoint (credited once, under discovery); robots.txt allows AI crawlers; no documented API; sign-up is a human form, with no agent checkout, payment or identity. |

Both scores rest entirely on file-presence signals: with no credit for llms.txt, sitemaps, JSON-LD,
robots.txt or content signals, both fall to 0 ([`methodology.md`](methodology.md), Sensitivity).
Elsewhere the registry finds that 97% of llms.txt files got no requests [clm-protocols-065] and that
Google needs no special files [clm-uk-smb-017], so these points may say little about real agent use.
InstaWebsite's `public_api` was corrected from public production to not found on 30 November 2026: its
page-summary endpoint is content, already credited under discovery, and its manifest mislabels it.

## Enablers (not scored)

Anthropic, Apple, Google, Meta, Microsoft, OpenAI, Perplexity (`ai-platform`), Mastercard, PayPal,
Stripe, Visa (`payments`), Shopify and WooCommerce (`platform`) are listed in `ari-scores.json` with
status counts only. See [`profiles.md`](profiles.md) for why.

## Coverage summary

- 37 company files: 24 in scored profiles, 13 enablers.
- Of the 24: 21 scored, 3 insufficient evidence (Argos 38%, Asda 8%, Temu 45%).
- Coverage: mean 80.4%, median 90%; 10 of 24 have 100% coverage; lowest Asda 8%, Argos 38% and Temu
  45%, then Flipkart 50%, JD.com 51% and Tesco 57%.
- 14 of 24 carry at least one negative signal (`blocked`).
- No local business has been assessed yet.

## Reading across the table

- **First-party assistants earn no credit** ([`scoring-rules.md`](scoring-rules.md), section 1a). Under
  the first draft, which credited them at some companies and not others, Rakuten scored 77.3, Alibaba
  60.6, Taobao 60.3 and JD.com 58.5. Crediting first-party assistants at every company instead would
  lift Amazon from 36.3 to 66.3 and Walmart from 42.5 to 60. The choice of rule moves scores more than
  any weight change ([`methodology.md`](methodology.md), Sensitivity).
- **Refused fetches are unknown, not absent.** Argos and Asda now show insufficient evidence and Tesco
  57% coverage, instead of 100% coverage on fetches that were refused. A low score for a UK grocer is
  not evidence that it is closed.
- Several of the most "open" companies by policy (Walmart, Target) are capped by partial credit for
  allowlist models, and several with strong public APIs (Amazon, eBay, Etsy) also publish restrictions
  on browser agents. Readiness and restriction coexist in the same company.
