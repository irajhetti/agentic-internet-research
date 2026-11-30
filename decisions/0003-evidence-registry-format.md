# 0003. Evidence registry format

- Status: accepted
- Date: 2026-11-30

## Context

Many contributors, human and AI, add evidence in parallel. The paper, the website, the company
assessments and the bibliography all depend on it. It needs to be easy to edit, easy to review in a
diff, and checkable by a machine.

## Decision

- One JSON file per topic in `datasets/evidence/<topic>.json`, with `sources` and `claims`, as
  specified in AGENTS.md section 3.1. Company assessments are one file per company in
  `datasets/companies/`, citing registry source ids.
- Ids are globally unique and stable: `src-...` for sources, `clm-<topic>-NNN` for claims. The paper and
  other text cite these ids.
- Each claim carries a **classification** (fact, company claim, reported claim, opinion, hypothesis,
  prediction, anecdote) and a **status** (verified by several sources, by one, company claim only,
  anecdotal, unverified, contradicted, disputed), so the strength of the evidence is visible next to the
  claim.
- JSON Schemas live in `datasets/schema/`. `tests/validate-datasets.mjs` implements the subset of JSON
  Schema they use and adds cross-file checks: unique ids, every cited source exists, real and not future
  `accessed` dates, all 13 capabilities present, `verified-multiple` has at least two sources, file names
  match topics and slugs.
- `npm run refs` merges the topic files into `datasets/evidence-registry.json` and
  `research/references.bib`. Sources with the same URL are merged; the smallest id becomes canonical and
  the others are kept as aliases. Both outputs are generated and deterministic.

## Consequences

- JSON is less pleasant to write than Markdown, but it validates and diffs cleanly, and the issue forms
  let people submit evidence without editing it.
- Changing a field is a format change: update the schema, the validator fixtures and AGENTS.md together.
