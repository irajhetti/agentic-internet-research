# ARI evidence requirements

An ARI score is only as good as the company file behind it. These rules apply to every assessment,
in addition to the integrity rules in `AGENTS.md`.

## Sources

1. **Registry first.** Every source cited in a company file is in `datasets/evidence/*.json`, with
   URL, publisher, access date and `source_type`. A capability cites source ids, never bare URLs.
2. **Fetched, not searched.** A source may be `"verified": true` only if it was retrieved in the session
   that added it and supports the statement. Search snippets do not count. Positive statuses earn
   points only with at least one verified source (see [`scoring-rules.md`](scoring-rules.md), section 2).
3. **Primary where possible.** For a capability, the best evidence is the company's own documentation,
   terms, robots.txt, developer portal or a dated first-hand test. A press release is a
   `company-claim`: enough for `announced`, and for `pilot-beta` or `public-production` only if it
   describes something customers or agents can use now. News reports are secondary.
4. **Dated.** The company file's `as_of` and each source's `accessed` date fix the point in time.
   An ARI score is a statement about that date only.
5. **Archived copies are allowed** where the live page refuses automated clients (for example a
   Wayback capture of robots.txt), and the summary must say so.

## Statuses

| Status | Minimum evidence |
|---|---|
| `public-production` | Documentation or a test showing general availability to agents or the public. |
| `restricted-partnership` | Documentation that the capability exists for named partners or allowlisted agents. |
| `pilot-beta` | Documentation of a live beta, preview, pilot or waitlist. |
| `announced` | A dated company statement of intent with no evidence of use. |
| `not-found` | A cited record of where the researcher looked (the page, file or documentation checked). Without one, the scorer treats it as `unknown`. |
| `blocked` | A public restriction on agents: terms clause, robots.txt group, or documented enforcement, with a source. Bot protection that refused *our* request is evidence for the summary, not by itself `blocked`. |
| `not-applicable` | A one-line reason (for example, a first-party retailer has no seller listings). |
| `unknown` | Not researched, or the evidence could not be reached. Say which. |

## What a reviewer checks

- Each status matches its summary and the summary matches the cited source.
- `not-found` is not used where the site refused the fetch and nothing else was checked; that is
  `unknown` (scoring rules, section 1a). A refusal stated in the summary does not turn it into
  `not-found`.
- A business's own assistant is recorded in the summary but earns no credit (scoring rules, section 1a).
- No status rests on a read made with a misleading user agent; such reads are quarantined.
- A company claim is not presented as a production capability.
- Region: a capability live only in the US is recorded with that limit in the summary. v0.1 does not
  score by region (see [`limitations.md`](limitations.md)).
- Conflict of interest: assessments of Codemind or InstaWebsite are marked as self-assessments, and a
  reviewer without the affiliation should check them before any public use.

## Re-scoring

Scores are regenerated with `node agent-readiness-index/score.mjs` after any change to a company file,
the registry or `weights.json`. A change to weights or rules is a new ARI version
([`version-history.md`](version-history.md)); `datasets/ari-scores.json` records the version that
produced it, and earlier outputs stay in the repository history.
