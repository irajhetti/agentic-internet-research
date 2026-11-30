# Agent Readiness Index (ARI)

*Version 0.1, draft, 30 November 2026. Author: Iraj Hettiarachchige (Codemind Ltd, UK).*

The Agent Readiness Index records how much public evidence there is that AI agents acting for a
customer can find a business, read accurate information about it, reach it with permission, transact
with it and get help after a purchase. It is a research instrument for testing the project's
hypothesis, "Open Your Business to AI Agents or Risk Becoming Invisible". It is **not** a ranking of
quality, a measure of visibility, or advice to open up.

> **Caution.** Scores depend on how much evidence could be found and read. Unknown capabilities are
> left out and shown as coverage; below 50% coverage no score is given. Codemind and InstaWebsite are
> assessed by the affiliated author and carry a conflict of interest.

## How it works in one paragraph

Each company file in `datasets/companies/` gives 13 capabilities a status (public production,
restricted partnership, pilot or beta, announced, not found, blocked, not applicable, unknown), each
backed by sources in the evidence registry. The ARI groups the capabilities into eight weighted
categories, gives full credit for public production and half for partnership or pilot, nothing for
announced, not found or blocked, and leaves unknowns out of the denominator. A capability that could
not be examined because the site refused our requests is unknown, and a business's own assistant earns
no credit ([`scoring-rules.md`](scoring-rules.md), section 1a). Weights differ by profile
(retailer, marketplace, local business, service provider). Platforms, payment companies and AI
platforms are enablers and are not scored.

## Files

| File | Contents |
|---|---|
| [`methodology.md`](methodology.md) | Purpose, categories, weights with the evidence for and against, sensitivity |
| [`scoring-rules.md`](scoring-rules.md) | Status-to-credit mapping, evidence gate, formulas, criteria per category |
| [`profiles.md`](profiles.md) | The four scored profiles and why enablers are not scored |
| [`evidence-requirements.md`](evidence-requirements.md) | What evidence each status needs |
| [`limitations.md`](limitations.md) | What the score cannot tell you, and the conflict of interest |
| [`version-history.md`](version-history.md) | Weights by version, including the provisional set |
| [`assessments.md`](assessments.md) | Scores for every assessed company with coverage and justification |
| [`weights.json`](weights.json) | Machine-readable weights and criteria (used by the website calculator) |
| [`score.mjs`](score.mjs) | Zero-dependency scorer; writes `datasets/ari-scores.json` |
| [`score.test.mjs`](score.test.mjs) | Tests on synthetic companies |

## Run it

```sh
node agent-readiness-index/score.mjs        # writes datasets/ari-scores.json
node --test agent-readiness-index/          # runs score.test.mjs
```

## v0.1 weights (retailer and marketplace)

Discoverability 20, Machine-readable information 15, Authorised agent access 15, Accurate pricing and
availability 15, Transaction capabilities 10, Identity and delegated permissions 10, Secure payment
capabilities 5, Post-purchase support 10. The provisional set (15, 15, 15, 10, 15, 10, 10, 10) moved
ten points from executing a purchase towards being found and described accurately, because the
registry finds discovery moving to AI now while agent purchasing is not
([`methodology.md`](methodology.md)).
