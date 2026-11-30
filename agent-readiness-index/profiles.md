# ARI profiles (v0.1)

A profile sets the category weights and which criteria apply. The company file's `profile` field
chooses it. Four profiles are scored. Three profiles describe **enablers** and are not scored.

## Scored profiles

| Category | Retailer | Marketplace | Local business | Service provider |
|---|---:|---:|---:|---:|
| Discoverability | 20 | 20 | 25 | 20 |
| Machine-readable information | 15 | 15 | 20 | 15 |
| Authorised agent access | 15 | 15 | 10 | 15 |
| Accurate pricing and availability | 15 | 15 | 15 | 10 |
| Transaction capabilities | 10 | 10 | 10 | 15 |
| Identity and delegated permissions | 10 | 10 | 5 | 10 |
| Secure payment capabilities | 5 | 5 | 5 | 5 |
| Post-purchase support | 10 | 10 | 10 | 10 |
| **Total** | 100 | 100 | 100 | 100 |

Within a profile, any criterion whose capability is `not-applicable` for that company drops out and
the rest are renormalised (see [`scoring-rules.md`](scoring-rules.md)). This, rather than a separate
weight set, is how a subscription service without stock or returns is handled.

### Retailer

Sells its own goods (grocers, department stores, Costco, Walmart). All criteria apply except **m2
listing data**: in the company files, `listing_management` for a retailer describes third-party sellers
on its marketplace arm, which says nothing about whether agents can read the retailer's own catalogue.
Weights are the v0.1 default; the reasons are in [`methodology.md`](methodology.md).

### Marketplace

Hosts other sellers (Amazon, eBay, Etsy, Rakuten, Temu). **Weights are identical to retailer.** No
evidence in the registry separates how agents use marketplaces from how they use retailers, so a
different weight set would be invented precision. The only difference is that **m2 listing data
applies**: a documented seller listings API is how a marketplace's catalogue reaches agents.

### Local business

Trades, salons, restaurants, shops with a local customer base. No local business has been assessed
yet; the profile exists for the website calculator and for future UK assessments. Changes from the
default, with evidence:

- **Discoverability 25 and machine-readable information 20 (m2 = business listings).** For local
  queries the map pack, not AI answers, still dominates (US vendor data) [clm-gap-uk-demand-economics-019];
  when AI does answer, it cites platforms such as TripAdvisor, OpenTable and Google more than the
  business's own site [clm-gap-uk-demand-economics-022]; Google's Duplex reach came largely through
  business-listing updates [clm-gap-uk-demand-economics-045]; Google recommends keeping Business
  Profile current [clm-uk-smb-018]; in one BCC/VistaPrint survey, 47% of the 35% of UK firms that had
  checked (about 16% of all firms) reported problems in AI search, including wrong or missing
  information or competitors recommended ahead of them; VistaPrint sells small-business marketing
  [clm-gap-uk-demand-economics-038].
- **Authorised agent access 10, identity 5.** Agents reach UK local businesses mainly through
  intermediaries such as OpenTable, TheFork, Fresha and Checkatrade, not the business's own site
  [clm-uk-smb-024] [clm-uk-smb-027] [clm-uk-smb-030] [clm-uk-smb-032]. Agent identity schemes are run
  by networks and platforms [clm-protocols-040], so there is little a small business can switch on
  itself.
- **Transactions 10.** In-chat checkout is largely closed to UK-only sellers
  [clm-gap-uk-smb-channels-001] [clm-gap-uk-smb-channels-009], and ChatGPT local listings can only be
  claimed in the US [clm-gap-uk-smb-channels-010]. A booking made through a platform the business uses
  counts for t1.

**Evidence against the profile's premise:** platforms may publish a business's availability and
prices to AI apps under their own terms whatever the business does [clm-gap-uk-smb-channels-036]. For
a local business, much of its "readiness" is therefore its platforms' readiness, and the score partly
measures which platforms it chose.

### Service provider

Quoted, subscription or professional services (including Codemind and InstaWebsite). Changes from
the default:

- **Pricing and availability 10.** Many services are quoted individually or sell a fixed price, so
  real-time price data matters less and is often `not-applicable`.
- **Transactions 15.** For services, the action agents are reported to complete is a booking or
  sign-up, and fixed-price service bookings inside AI assistants exist in the UK (company claims)
  [clm-uk-smb-032] [clm-uk-smb-030].

An earlier draft of this profile raised discoverability to 25 and machine-readable information to 20.
That was withdrawn before publication: the supporting evidence was generic, Google says no special
files are needed [clm-uk-smb-017], and the draft gave the self-assessed InstaWebsite 51.7
against 43.1 under the published weights (Codemind 47.9 against 45.2), figures computed on the
self-assessments before the review corrections of 30 November 2026. It is recorded in
[`version-history.md`](version-history.md).

## Enablers: not scored

`platform` (Shopify, WooCommerce), `payments` (Visa, Mastercard, PayPal, Stripe) and `ai-platform`
(OpenAI, Google, Anthropic, Apple, Meta, Microsoft, Perplexity) are **not scored** in v0.1.

Reasons:

1. **The statuses mean something different.** For an enabler, `automated_checkout: public-production`
   means it offers checkout to merchants or users, and `agent_identity_verification` means it signs its
   own agent's requests. These are supply-side capabilities, not readiness to be used by agents.
   Putting them on the same 0 to 100 scale as a grocer would compare unlike things.
2. **A separate enabler rubric would be unvalidated.** The useful question about an enabler is whether
   a UK business can actually use what it offers (region, eligibility, fees). Most checkout offers are
   US-only or partner-gated [clm-ai-platforms-065] [clm-gap-uk-smb-channels-001]. Building that rubric
   needs its own evidence pass, so it is left for a later version rather than improvised.
3. **League-table risk.** Ranking the platforms that the affiliated company builds on, or competes
   with, invites misuse ([decision 0004](../decisions/0004-passive-scanner-not-a-score.md)).

`score.mjs` lists enablers in `datasets/ari-scores.json` with `result: "not scored (enabler)"` and a
count of their capability statuses, for context only.
