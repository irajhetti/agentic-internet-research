# Changelog

All notable changes to this project are recorded here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Software follows
[Semantic Versioning](https://semver.org/spec/v2.0.0.html); research outputs use vMAJOR.MINOR
(see [GOVERNANCE.md](GOVERNANCE.md)).

## Unreleased

Nothing yet.

## 0.1.0 - 2026-11-30

First public release of the project: working paper v0.1 (not peer-reviewed), evidence registry, ARI
v0.1 (draft), Experiments 1-3, adoption scenarios, `ari-scan` 0.1.0 and the reference
implementation, plus the companion agent-trust study. Tagged as v0.1.0; the Zenodo DOI is pending owner action (see
[ROADMAP.md](ROADMAP.md) and `decisions/0005-zenodo-doi-plan.md`).

### Added before tagging

- Three accessible SVG diagrams in `diagrams/` (agent-business interaction layers, ARI v0.1
  categories and weights, delegated-authority flow), each with a title, long description and source,
  linked from the working paper as Figures 1-3. They restate existing content; no new claims.

### Changed before tagging

- Working paper, abstract and README wording on the companion agent-trust study narrowed to what it
  found (scoped "found" qualifiers, the stream hypothesis no longer called the study's central one,
  three missing pieces including accountability, the bypassed agent check in the £285 attack). Stale
  registry counts in the methodology, limitations and literature review are scoped to the paper's own
  21 files. `scripts/build-refs.mjs` now ranks `src-ati-*` ids last when merging by URL, so the
  paper's References keep their main-topic titles. The PDF is regenerated.

### Summary

- **Verdict on the title hypothesis.** As worded, "Open Your Business to AI Agents or Risk Becoming
  Invisible" is not supported. Its descriptive half (assistants are becoming a channel through which
  people find and choose businesses) is supported; its causal half is untested, because no outcome data
  exist either way. A narrower reading about missing or wrong information in the sources assistants use
  is partly supported.
- **Evidence base.** 1,202 source records and 1,249 classified claims in 21 topic files, all accessed
  on 30 November 2026; 37 company capability files (481 statuses); ARI scores for the retailers and
  marketplaces with enough coverage, affiliated self-assessments kept unranked.
- **Experiments.** Passive scan of 65 sites (14 of 50 businesses turned the scanner away at
  robots.txt; 10 of 36 homepages requested refused, challenged or timed out); scripted agents against
  the reference implementation (24 task-agent cells, 240 runs); a language-model agent pilot on ten UK
  retailers (9 of 50 tasks completed).
- **Agent trust study included.** The companion study *Trust Infrastructure for Human-Authorised AI
  Agents* (Draft 0.1, `agent-trust-infrastructure/`): a review of 75 projects, standards and
  programmes against eight trust questions, a historical analysis, a gap analysis, OATP 0.1 draft
  profiles, a threat model, a synthetic prototype (102 of 102 tests pass) and four experiments. Its six
  registry files are copied to `datasets/evidence/ati-*.json` (a test keeps the copies equal), bringing
  the merged registry to 1,317 unique sources (1,508 records) and 1,485 claims in 27 topic files. The
  working paper summarises it in a new section 10.1, adds an "Agent trust work" recommendation and one
  abstract sentence, and now cites 301 claims. The site publishes the study's overview, working paper
  and specification (`agent-trust/`, `agent-trust/paper/`, `agent-trust/specification/`).
- **Known issues carried into this release.** No independent or human review; no person has checked
  every claim; Experiment 3 was self-graded; the reference implementation's HTML checkout has a
  re-pricing defect (A3) and a sign-out gap (A2); the ARI weights were set after the affiliated scores
  were seen; the conflict-of-interest disclosure has open items for the author.

### Added (release documents)

- `README.md` rewritten as the project front page: summary, key findings, quick start, contributing,
  citation, licences, conflict of interest and AI disclosure.
- `ROADMAP.md`: v0.2, v0.3 and v1.0 milestones, open questions, replication invitations, annual
  prediction tracking and the Zenodo DOI plan.
- `publications/`: drafts for the author's website, a Codemind technical article, a small-business
  guide, LinkedIn, Reddit and Hacker News, an index with an approval checklist, and
  `issues-to-create.json` (20 issues). All are drafts, not published, and need the owner's approval.


### Changed (internal AI-assisted review of the working paper, 30 November 2026)

- Working paper v0.1 revised after four internal AI-assisted reviewers (citations, methodology,
  security, bias); every finding and response is in `research/review-responses.md` (38 findings: 33
  accepted, 5 partly accepted). Verdict restated under one standard of evidence: the title as worded is
  not supported; its descriptive half is supported and its causal half untested.
- ARI v0.1 (still draft): two coding rules written down and applied to every company (refused fetches
  are `unknown`, not `not-found`; a business's own assistants earn no credit). 40 statuses recoded,
  scores and sensitivity tables updated, affiliated self-assessments removed from the paper and shown
  unranked under both weight sets, InstaWebsite `public_api` corrected to not found.
- Quarantined product-page reads made with a generic browser User-Agent at Morrisons and Ocado
  (`clm-uk-retail-017` corrected); Ocado's discovery status now rests on WebFetch (Claude-User) reads.
- Experiment 1 now reports robots.txt-stage and homepage-stage refusals separately, with confidence
  intervals; Experiment 2 is reported per cell (24), with the A4 prompt-injection cells marked not
  informative and A3 recorded as a checkout defect in the reference implementation.
- Scenarios: forecasts described as anchors and caps, not only cross-checks; sensitivity checks for a
  lower 2026 baseline and for metric (c) without the Forrester anchor.
- Added `clm-paper-additions-009` (DSIT survey fieldwork periods); regenerated the merged registry and
  bibliography, which had been stale (12 of 21 topic files).

### Added (research outputs and tooling)

- Working paper v0.1 (`research/working-paper.md`) and abstract (`research/abstract.md`): synthesis of
  the registry, ARI v0.1, Experiments 1-3 and the scenarios, with a stated verdict on the title
  hypothesis (not supported as worded; a narrower reading about missing or wrong information in the
  sources AI assistants use is partly supported). Its References section is generated from the registry
  by `node scripts/paper-references.mjs`, which fails on any cited claim id not in the registry.
- Adoption scenarios (`predictions/`): conservative, moderate and accelerated ranges for 2027, 2030 and
  2035 (UK and global) for agent-influenced share, AI-assistant discovery starts and agent-executed
  share of online retail, each derived from registry claims with stated arithmetic; capture and
  voice-commerce-style stall counter-scenarios; impacts on twelve areas; `scenarios.json`; annual
  tracking guide. Adds discovery-start and voice-commerce claims `clm-paper-additions-004` to `008`.
- Experiment 2 (`benchmarks/exp2-reference-agents/`): scripted browser-style vs structured-API agent
  against the reference implementation, 8 task types plus 4 adversarial variants, 240 sandbox trials.
- Agent Readiness Index v0.1 (draft): methodology, scoring rules, profiles, evidence requirements,
  limitations, version history and `weights.json` in `agent-readiness-index/`; zero-dependency scorer
  (`node agent-readiness-index/score.mjs`, writes `datasets/ari-scores.json`) with tests; first
  assessments of 24 companies (enablers not scored; Codemind and InstaWebsite self-assessed).
- Dataset schemas (`datasets/schema/`) and a zero-dependency validator with cross-file checks
  (`npm run validate`).
- Generated bibliography and merged evidence registry (`npm run refs`).
- Static website generator for GitHub Pages, with JSON-LD, `llms.txt`, a data index and an API
  catalogue (`npm run site`); PDF build of the working paper (`npm run pdf`); link checker
  (`npm run links`).
- Continuous integration, issue forms, pull request template and Dependabot configuration.
- Contributing guide, Code of Conduct, security policy, governance, citation metadata and decision
  records 0001 to 0005.

### Security

- The site build validates the datasets before writing anything, puts only `http:`/`https:` dataset
  URLs into links, rejects unsafe company slugs, and wipes only `docs/` or an empty (or previously
  built) folder outside the repository.
- CI checks on Node 20 and 22 that the committed `docs/`, evidence registry and bibliography match a
  fresh build; actions are pinned to commit SHAs.

### Changed (validator)

- The validator requires verified claims to cite enough verified sources (one, or two distinct URLs
  for `verified-multiple`), and a source for every capability status except `unknown`, `not-found`
  and `not-applicable`.
