# Agent trust infrastructure: evidence registry

As of 30 November 2026. This directory holds the evidence behind every factual statement in
[`../research-paper.md`](../research-paper.md), [`../competitive-landscape.md`](../competitive-landscape.md),
[`../historical-analysis.md`](../historical-analysis.md) and [`../research-gap-analysis.md`](../research-gap-analysis.md).

## Relationship to the main registry

The registry follows the format in the repository's `AGENTS.md` section 3.1. The stream files here are
canonical; each is copied unchanged to `datasets/evidence/ati-<stream>.json` (lower case), and
`tests/ati-registry-sync.test.mjs` fails if a copy differs. Edit here, re-copy, then rebuild
`registry.json`. Every id is namespaced so the two can never collide:

- source ids start `src-ati-<stream>-`;
- claim ids are `clm-ati-<stream>-NNN`.

The rules of `AGENTS.md` section 1 apply: a source is `verified: true` only if an agent retrieved it
in the session and it supports the claim; company statements are `company-claim`; interpretations are
`hypothesis` with status `unverified`; contradicting evidence is recorded in `notes`.

## Files

| File | Contents |
|---|---|
| `discover.json`, `history.json`, `payments.json`, `projA.json`, `projB.json`, `standards.json` | One evidence registry per research stream (`topic`, `sources`, `claims`) |
| `registry.json` | All six merged, deduplicated by URL (generated; do not edit by hand) |
| `build-registry.mjs` | Builds `registry.json` and prints the counts below; fails if any claim cites an unknown source or any id is duplicated |
| `projects-*.json` | Per-stream project records that were merged into [`../project-comparison.json`](../project-comparison.json); they cite source ids from the registries |

Rebuild after editing a stream file (Node 20 or later, no dependencies):

```bash
node agent-trust-infrastructure/sources/build-registry.mjs
```

### How `registry.json` is merged

Sources are deduplicated by exact URL. The first id seen (in the order discover, history, payments,
projA, projB, standards) is kept; any later id for the same URL is mapped in the top-level
`id_aliases` object, so every claim's `sources` list still resolves. A merged source counts as
verified if any stream verified it. Claims are copied unchanged. The extra top-level members
(`merged_from`, `dedupe_note`, `id_aliases`) are not part of the section 3.1 format; the `sources` and
`claims` arrays are.

## Counts (computed by `build-registry.mjs` on 30 November 2026)

| Stream | Source records | Claims |
|---|---|---|
| discover | 45 | 38 |
| history | 60 | 50 |
| payments | 42 | 47 |
| projA | 37 | 35 |
| projB | 26 | 30 |
| standards | 96 | 36 |
| **Total** | **306** | **236** |

- **Sources:** 306 records, **299 unique URLs** after deduplication (7 ids mapped as aliases).
- **Verified:** **291 of 299** unique sources are `verified: true` (298 of the 306 records). The eight
  unverified sources returned HTTP 403, needed a customer login, or were downloaded but not parsed:
  `src-ati-discover-vouched-donation-pr`, `src-ati-discover-prove-pr`,
  `src-ati-payments-mastercard-agentpay-press`, `src-ati-projb-zeroid-businesswire`,
  `src-ati-standards-akamai-techdocs-wba`, `src-ati-standards-nccoe-agent-idauth`,
  `src-ati-standards-oidf-wp-pdf`, `src-ati-standards-iso-18013-5`. None of them is cited in the
  paper's reference list.

**Claims by status** (236)

| Status | Claims |
|---|---|
| verified-single | 177 |
| company-claim | 31 |
| verified-multiple | 22 |
| unverified | 5 |
| disputed | 1 |
| contradicted | 0 |
| anecdotal | 0 |

**Claims by classification:** fact 190, company-claim 31, reported-claim 11, hypothesis 4.

The five `unverified` claims are the four hypotheses (clm-ati-history-048, clm-ati-history-049,
clm-ati-payments-046, clm-ati-standards-035) and clm-ati-standards-013 (Akamai and Fastly
documentation could not be retrieved). The one `disputed` claim is clm-ati-payments-047 (a single
third-party report that ChatGPT Instant Checkout was discontinued).

**Unique sources by type:** standard 90, primary-official 74, primary-docs 57, dataset 49 (mostly
API measurements such as GitHub, npm and Datatracker), regulatory 12, news 7, community 4,
industry-report 3, legal-filing 2, academic 1.

## Known limits

- Everything was accessed on one day, 30 November 2026. Figures such as stars, commit counts and draft
  revisions change quickly; each claim carries its own `as_of`.
- A shared web-search budget ran out in several streams, so some vendors were not researched (listed in
  [`../competitive-landscape.md`](../competitive-landscape.md), "Not found or not verified").
- "Not found" means not found with the tools available, not that something does not exist.
- Funding is recorded only where a public source was fetched; otherwise it is "not publicly verified".
