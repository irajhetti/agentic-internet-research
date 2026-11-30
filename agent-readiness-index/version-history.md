# ARI version history

Research outputs use vMAJOR.MINOR (see `GOVERNANCE.md`). A change to weights, criteria or scoring
rules is a new version. Each version's weights stay recorded here.

## v0.1 (draft, 30 November 2026)

First published method: eight categories, four scored profiles, enablers not scored, scorer
(`score.mjs`) and first assessments of 24 companies (13 enablers listed but not scored).

Weights (category order: Discoverability, Machine-readable information, Authorised agent access,
Accurate pricing and availability, Transaction capabilities, Identity and delegated permissions, Secure
payment capabilities, Post-purchase support):

| Profile | Weights |
|---|---|
| retailer | 20, 15, 15, 15, 10, 10, 5, 10 |
| marketplace | 20, 15, 15, 15, 10, 10, 5, 10 |
| local-business | 25, 20, 10, 15, 10, 5, 5, 10 |
| service-provider | 20, 15, 15, 10, 15, 10, 5, 10 |

Rules: public-production 1, restricted-partnership and pilot-beta 0.5, announced, not-found and
blocked 0 (blocked noted as a negative signal), unknown excluded and reported as coverage,
not-applicable excluded and renormalised, no score below 50% coverage. Reasons in
[`methodology.md`](methodology.md).

### Revised before release after internal review (30 November 2026)

Internal AI-assisted reviewers (see `research/review-responses.md`) found coding errors. Weights are
unchanged; the coding rules and data changed:

- **Rule written down:** a capability that could not be examined because our requests were refused is
  `unknown`, not `not-found`. 26 statuses recoded (Argos 8, Asda 10, Tesco 6, Sainsbury's 1, Rakuten 1).
- **Rule added:** a business's own or its group's assistants earn no credit. 14 statuses recoded
  (Rakuten, Taobao, Alibaba, JD.com, Tesco). Before this, first-party assistants were credited at some
  companies and not at Amazon or Carrefour.
- **Quarantine:** product-page JSON-LD at Morrisons and Ocado read with a generic browser user agent
  after an honest client was refused is no longer used; Ocado's discovery rests on reads by WebFetch,
  which identifies itself as Claude-User.
- **Self-assessment correction:** InstaWebsite `public_api` from public production to not found.
- **Effect:** Rakuten 77.3 → 42.5, Alibaba 60.6 → 23.1, Taobao 60.3 → 9.5, JD.com 58.5 → 0, Tesco 11.9 →
  3.3 (57% coverage), Sainsbury's 28.8 → 33.8, InstaWebsite 43.1 → 32.8; Argos and Asda now
  insufficient evidence. All variants are in the sensitivity table in [`methodology.md`](methodology.md).
- The v0.1 weights were not fixed before the affiliated scores were seen: scores under candidate weight
  sets, including the withdrawn one below, were computed during drafting. Affiliated scores are no longer
  reported in the working paper.

### Withdrawn during drafting

- **service-provider 25, 20, 15, 10, 10, 10, 5, 5.** Raised discoverability and machine-readable
  information further for service businesses. Withdrawn before publication because the evidence was
  generic and it favoured the affiliated, self-assessed companies (InstaWebsite 51.7 against 43.1;
  Codemind 47.9 against 45.2, on the self-assessments as they stood before the review corrections). See
  [`profiles.md`](profiles.md).

## v0.0 (provisional, 30 November 2026)

Set before the evidence review, the same for every profile: 15, 15, 15, 10, 15, 10, 10, 10. Never used
for published scores; kept in `weights.json` (`provisional_v0_0`) and in the sensitivity table in
[`methodology.md`](methodology.md).

## Planned

- Independent review of weights and of the Codemind and InstaWebsite self-assessments.
- An enabler rubric (UK availability, eligibility and cost of each agent channel for a small business).
- Region-aware credit (UK availability versus US-only).
- First local-business assessments, chosen so that no Codemind or InstaWebsite customer is named.
