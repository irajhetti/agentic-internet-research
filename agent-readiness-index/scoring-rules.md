# ARI scoring rules (v0.1)

*These rules are implemented in [`score.mjs`](score.mjs) and tested in [`score.test.mjs`](score.test.mjs).
Where the prose and the code disagree, that is a bug; report it.*

## 1. Status to credit

Each criterion maps to one capability in the company file. Its status gives a credit between 0 and 1:

| Capability status | Credit | Counted in denominator? | Notes |
|---|---:|---|---|
| `public-production` | 1 (full) | yes | Generally available to agents or the public. |
| `restricted-partnership` | 0.5 (partial) | yes | Works, but only for approved partners or allowlisted agents. |
| `pilot-beta` | 0.5 (partial) | yes | Live but limited (beta, preview, pilot, waitlist). |
| `announced` | 0 | yes | A company statement is not a working capability. |
| `not-found` | 0 | yes | Looked for and not found. Not the same as "does not exist" (see limitations). |
| `blocked` | 0, **negative signal noted** | yes | The company publicly restricts agents. Listed under `negative_signals`; no extra penalty in v0.1. |
| `unknown` | none | **no** | Excluded from the denominator; lowers coverage. |
| `not-applicable` | none | **no** | Excluded; the remaining weights are renormalised. |

Each of the 13 capabilities in a company file carries one of these eight statuses (`AGENTS.md`
section 3.2), and the same mapping applies to all of them.

Two consequences are deliberate:

- **Partnership models cap at half.** A business that lets in only allowlisted agents (for example
  Walmart's authorised-agent terms or Target's approved-agent list) earns 0.5 per criterion even when
  the programme is mature. The ARI measures openness to agents generally; a business may have good
  reasons to restrict, and a lower score is not a judgement that it chose wrongly.
- **Blocked is not penalised below zero.** A blocked status already earns nothing. A negative score
  would mix two questions (readiness and hostility) on one scale. Blocks are reported beside the score.

### 1a. Two coding rules (added 30 November 2026, before release, after internal review)

- **Unreadable is `unknown`, not `not-found`.** If a capability could not be examined because our
  requests were refused, challenged or stopped at a login, its status is `unknown`, even when the
  failed attempt is kept in its sources as a record. It stays `not-found` only when a source that was
  actually read bears on it (an archived copy, a press release, terms read elsewhere). This applies the
  rule above (`not-found` means looked for and not found); before it was written down, 26 statuses at
  Argos, Asda, Sainsbury's, Tesco and Rakuten had been coded `not-found` on refused fetches alone.
- **A business's own assistants earn no credit.** The capabilities describe what agents operated by
  others (a customer's agent, an AI platform, a partner) can do. An assistant run by the business or its
  corporate group (for example Rakuten AI, Qwen at Taobao and Alibaba, JD's Dongdong, Tesco's in-app
  assistant, Amazon's Alexa for Shopping) is recorded in the summary but earns nothing; a capability that
  outside agents can use only as named partners is `restricted-partnership`. Before this rule, first-party
  assistants earned credit at some companies and not at others (Amazon and Carrefour). A sensitivity run
  that credits first-party assistants at every company is reported in [`methodology.md`](methodology.md).

## 2. Evidence gate

Before credit is given, the scorer checks the cited sources against the evidence registry:

- A status other than `unknown` or `not-applicable` must cite at least one source that exists in the
  registry. A `not-found` with no cited source is treated as `unknown`: there is no record of where the
  researcher looked.
- A positive status (`public-production`, `restricted-partnership`, `pilot-beta`) must cite at least one
  source marked `"verified": true`. Otherwise it is treated as `unknown`.
- Every source that contributed to a known status is listed in the output under `sources`.

## 3. Weights and renormalisation

For a company with profile *P*:

1. Each category *c* has a weight *W(c)* for profile *P* (summing to 100; see [`weights.json`](weights.json)).
2. Inside a category, *W(c)* is spread over its **applicable** criteria in proportion to their points.
   A criterion is not applicable if its capability is `not-applicable`. If no criterion in a category is
   applicable, the whole category drops out.
3. Applicable weight *A* = sum of *W(c)* over categories that did not drop out.
4. Known weight *K* = sum of criterion weights whose status is known (not `unknown`).
5. Earned *E* = sum over known criteria of criterion weight × credit.

Then:

- **Score** = 100 × *E* / *K* (one decimal place). Unknowns do not count for or against.
- **Coverage** = *K* / *A*. This is the share of the applicable weight backed by evidence.
- **Range** = 100 × *E* / *A* (every unknown absent) to 100 × (*E* + *A* − *K*) / *A* (every unknown
  public-production). This shows how much the unknowns could move the score.
- **No score where coverage < 50%.** The result is `insufficient evidence` and `score` is `null`.
- Enabler profiles (`platform`, `payments`, `ai-platform`) are not scored; see [`profiles.md`](profiles.md).

## 4. Criteria, points and evidence per category

Points set the split inside a category. "Evidence for full credit" is what a cited source must show.
Partial credit needs the same kind of source showing a restricted or pilot form.

### Discoverability

| Criterion | Capability | Points | Evidence for full credit |
|---|---|---:|---|
| d1 Agent discovery surface | `agent_product_discovery` | 1 | A fetched page or document showing products or services can be found by AI assistants or agents in general availability: a product feed accepted by an AI platform, an agent-readable catalogue, structured data or discovery files the business publishes, or presence in a live AI shopping surface. |

### Machine-readable information

| Criterion | Capability | Points | Evidence for full credit |
|---|---|---:|---|
| m1 Public interface | `public_api` | 1 | Public documentation of an API, feed or catalogue endpoint usable without a bespoke partnership (an API key from self-serve sign-up counts as public). |
| m2 Listing data (not retailers) | `listing_management` | 1 | Documentation that listings (seller catalogue, or business-listing platforms for local and service businesses) are maintained through a managed, machine-readable channel. |

### Authorised agent access

| Criterion | Capability | Points | Evidence for full credit |
|---|---|---:|---|
| a1 Authorised automation | `authorised_browser_automation` | 2 | Published terms, a programme or an allowlist that authorises third-party browser agents acting for a customer, generally available. An allowlist of named agents is partial. |
| a2 Partner API | `partner_api` | 1 | Documentation of an integration through which agents or AI platforms reach the business. Most are partner-only, so partial. |
| a3 Published policy | `published_agent_policy` | 1 | A published policy (terms clause, robots.txt groups for AI agents, content signals) that permits agent or AI-crawler access on stated terms. A published policy that restricts agents is `blocked`. |

### Accurate pricing and availability

| Criterion | Capability | Points | Evidence for full credit |
|---|---|---:|---|
| p1 Price and stock | `realtime_price_stock` | 1 | An agent-readable source of current price and availability (stock, delivery or booking slots) documented as current, not merely a price in page markup marked as an estimate. |

### Transaction capabilities

| Criterion | Capability | Points | Evidence for full credit |
|---|---|---:|---|
| t1 Agent checkout or booking | `automated_checkout` | 1 | Documentation or a dated first-hand test showing an agent can complete a purchase or booking through a supported channel (own API, agent checkout protocol, or a platform acting for the business), in general availability. |

### Identity and delegated permissions

| Criterion | Capability | Points | Evidence for full credit |
|---|---|---:|---|
| i1 Agent identity | `agent_identity_verification` | 1 | Documentation that the business or its platform verifies agents (signed requests, registered agent identity, published verification method). |
| i2 Delegated authorisation | `delegated_authentication` | 1 | Documentation of scoped, revocable delegation (for example OAuth for agent clients) so a customer need not share credentials. |

### Secure payment capabilities

| Criterion | Capability | Points | Evidence for full credit |
|---|---|---:|---|
| y1 Agent payment | `agent_payments` | 1 | Documentation that agent-initiated payment with the customer's authorisation is accepted (agent tokens, network agent programmes, wallet integration). |

### Post-purchase support

| Criterion | Capability | Points | Evidence for full credit |
|---|---|---:|---|
| s1 Order tracking | `order_tracking` | 1 | An agent-usable channel (API, integration, assistant) for order or booking status. |
| s2 Returns and refunds | `returns_refunds_support` | 1 | An agent-usable channel to start or track a return, refund or cancellation. |

## 5. Worked example

A retailer with discovery `public-production`, a published policy that allows AI crawlers
(`public-production`), browser automation `blocked`, and everything else `not-found` (this is the
pattern of the Aldi UK file):

- Authorised agent access (15): a1 has 2 of 4 points (weight 7.5, credit 0), a2 1 point (3.75, 0), a3
  1 point (3.75, credit 1). Earned 3.75.
- Discoverability (20): earned 20. All other categories: earned 0.
- Score = 100 × 23.75 / 100 = 23.8. Coverage 100%. Negative signal: `authorised_browser_automation`.
