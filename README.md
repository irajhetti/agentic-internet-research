# The Agentic Internet: Open Your Business to AI Agents or Risk Becoming Invisible

**Status:** working paper v0.1, 30 November 2026 · not peer-reviewed · no DOI yet · the title is a
hypothesis under test, and as worded the evidence does not support it.

Personal AI agents that search, compare and buy for people are moving from demonstrations into
products. This open research project tests one claim often made about them: that businesses which do
not open themselves to such agents risk becoming invisible. It combines a public evidence registry
(1,317 unique sources and 1,485 classified claims, including a companion study of agent trust),
capability files for 37 companies scored with a
draft Agent Readiness Index (ARI), three experiments, a passive readiness scanner, a reference
implementation of an agent-ready small business, and adoption scenarios to 2035. Everything was
collected or run on 30 November 2026, with a UK focus. Evidence against the hypothesis gets the same
space as evidence for it, and the author's commercial interest is disclosed below.

- **Paper:** [research/working-paper.md](research/working-paper.md), on the site at
  <https://irajhetti.github.io/agentic-internet-research/paper/>, abstract in
  [research/abstract.md](research/abstract.md)
- **PDF:** [publications/working-paper.pdf](publications/working-paper.pdf) (built by `npm run pdf`;
  attached to each release)
- **Website:** <https://irajhetti.github.io/agentic-internet-research/>
- **Repository:** <https://github.com/irajhetti/agentic-internet-research>

## Key findings (as of 30 November 2026)

1. **Verdict.** As worded, the title is not supported. Its descriptive half is supported: AI
   assistants are becoming a channel through which people find and choose businesses. Its causal half,
   that businesses which do not open up become invisible, is untested, because no outcome data link
   agent capabilities to traffic, orders or revenue either way. A narrower claim is partly supported:
   businesses whose information is missing, wrong or hard to read in the places assistants look
   (search, marketplaces, booking platforms, listings, their own pages) are at a disadvantage when
   people use those assistants (paper, section 13.4).
2. **AI is taking clicks now.** In Pew's US browsing panel, people clicked a traditional result on 8%
   of Google visits with an AI summary against 15% without [clm-economics-034].
3. **Agent buying is small, gated and mostly American.** About 0.3-1.7% of orders arrive by a click
   from an AI assistant [clm-economics-013]
   [clm-gap-uk-demand-economics-018]. OpenAI wound down its first in-chat checkout in March 2026
   [clm-protocols-021], and none of the verified in-chat checkout routes for ChatGPT, Copilot or Google
   was open to a seller that sells only to UK customers [clm-gap-uk-smb-channels-059].
4. **Visibility is decided mostly upstream.** In a study of 468,037 citations, which pages ChatGPT's
   own search retrieved explained 32% of the variation, against 2.8% for page properties a business
   controls [clm-academic-040].
5. **Large sites restrict unidentified automated clients.** An honestly identified plain-HTTP scanner
   was turned away at robots.txt by 14 of 50 well-known business sites, and 10 of the 36 homepages it
   requested refused, challenged or timed out (Experiment 1). None of the 63 non-affiliated sites
   served a UCP profile, A2A agent card, MCP descriptor or `openapi.json` at the paths checked.
6. **A language-model agent struggled on large UK retail sites.** It completed 9 of 50 basic shopping
   tasks on ten retailers' sites, with 4 partial results and 37 failures, 31 of them blocks
   (Experiment 3, a pilot graded by the agent itself).
7. **In a sandbox, the two access paths differed on control.** Scripted agents read
   products and prices equally well through HTML and an API; delegated OAuth with server-side checks
   enforced spending limits and revocation, which a shared-session agent did not (Experiment 2, 24
   task-agent cells, 240 runs). The sandbox's HTML checkout has a re-pricing defect that must be fixed
   before it is offered as a model.
8. **Readiness and restriction coexist.** eBay scores highest on the draft ARI (66.9) while banning
   buy-for-me agents [clm-global-west-023]. Coding rules move scores more than any weight choice.
9. **Scenarios.** Agent-placed orders at 0-3% (conservative) and 3-8% (moderate) of UK online retail
   value in 2030, against 9-35% for AI-influenced purchases. Confidence is low and the growth rates are
   judgements.
10. **For UK small businesses** the practical risk is wrong or missing information in listings and
    platforms, not missing agent checkout, and most of the response is free (paper, section 12).
11. **No open, cross-operator way yet tells a business who stands behind an unknown agent.** A companion study reviewed
    75 agent-trust projects, standards and programmes: none answers all eight of its trust questions,
    none has a mechanism for saying an agent has been security-assessed, and every live verifier of
    agent identity it found relies on one operator's list or review. It recommends a merchant acceptance policy
    profile, an open security-assessment method and contributions to existing standards, not a new
    protocol. In a synthetic prototype, 102 of 102 tests pass and 34 of 40 attack scenarios were
    blocked, the other six being documented residual risks (paper, section 10.1;
    [agent-trust-infrastructure/](agent-trust-infrastructure/README.md)).

## What is in the repository

| Path | Contents |
|---|---|
| [research/](research/) | Working paper, abstract, literature review, methodology, limitations, internal review responses |
| [datasets/](datasets/) | Evidence registry ([datasets/evidence/](datasets/evidence/)), company capability files ([datasets/companies/](datasets/companies/)), ARI scores, schemas |
| [evidence/](evidence/) | Narrative evidence notes, each linked to registry ids |
| [agent-readiness-index/](agent-readiness-index/) | ARI v0.1 (draft): method, scoring rules, profiles, weights, scorer |
| [scanner/](scanner/) | `ari-scan`, a passive readiness scanner with a local web UI |
| [reference-implementation/](reference-implementation/) | A fictional agent-ready bakery, used as the experiment sandbox |
| [benchmarks/](benchmarks/) | Experiments 1-3: protocols, raw results, summaries |
| [predictions/](predictions/) | Adoption scenarios for 2027, 2030 and 2035, and an annual tracking guide |
| [protocols/](protocols/) | Comparison of agent protocols and standards |
| [agent-trust-infrastructure/](agent-trust-infrastructure/README.md) | Companion study of agent identity and trust: [working paper](agent-trust-infrastructure/research-paper.md), landscape of 75 entries, OATP 0.1 draft profiles, synthetic prototype and experiments, [roadmap](agent-trust-infrastructure/roadmap.md) |
| [diagrams/](diagrams/) | Accessible SVG figures used by the working paper (Figures 1-3) |
| [decisions/](decisions/) | Decision records |
| [publications/](publications/) | Drafts for other channels (not published without the owner's approval) |
| [ROADMAP.md](ROADMAP.md) | What comes next, and where help is wanted |

The companion study of agent trust infrastructure, *Trust Infrastructure for Human-Authorised AI
Agents* (Draft 0.1), is summarised in section 10.1 of the working paper. Its evidence is in the main
registry as `datasets/evidence/ati-*.json` (ids `clm-ati-*`, `src-ati-*`), copied from its canonical
files in `agent-trust-infrastructure/sources/`.

## Quick start

Node.js 20 or later. The only development dependency is a Markdown renderer for the site.

```bash
git clone https://github.com/irajhetti/agentic-internet-research.git
cd agentic-internet-research
npm ci
npm test               # scanner, reference implementation, ARI scorer and dataset validation
npm run validate       # dataset validation only
npm run site           # regenerate the bibliography and the website in docs/
npm run pdf            # build publications/working-paper.pdf (needs a local Chromium)
node agent-readiness-index/score.mjs   # recompute datasets/ari-scores.json
```

Scan a site you are entitled to assess (honest User-Agent, robots.txt obeyed, at most 20 requests):

```bash
node scanner/bin/ari-scan.mjs https://www.example.co.uk                  # JSON report
node scanner/bin/ari-scan.mjs example.co.uk --format md --out report.md  # Markdown report
node scanner/bin/ari-scan.mjs serve --port 8787                          # local web UI on 127.0.0.1
```

The scanner reports what a polite robot can observe. Its output is a passive indicator, not an ARI
score. Run the reference implementation and its scripted agents with:

```bash
cd reference-implementation
npm start      # http://127.0.0.1:8080
npm run demo   # both scripted agents against a fresh sandbox
```

## How to contribute

Corrections, new evidence, company assessments and replications are all welcome, and evidence against
the hypothesis is as useful as evidence for it. Read [AGENTS.md](AGENTS.md) (binding integrity and
safety rules for people and AI agents alike) and [CONTRIBUTING.md](CONTRIBUTING.md), then open an issue
with one of the forms or a pull request. Run `npm test` before you submit. How decisions, releases and
errata work is in [GOVERNANCE.md](GOVERNANCE.md); open questions and replication invitations are in
[ROADMAP.md](ROADMAP.md). Please report security problems as described in [SECURITY.md](SECURITY.md).

## How to cite

Cite the version you used. No DOI has been issued yet; once Zenodo archiving is switched on, each
release will get one (see [decisions/0005-zenodo-doi-plan.md](decisions/0005-zenodo-doi-plan.md)).
Until then:

> Hettiarachchige, I. T. (2026). *The Agentic Internet: Open Your Business to AI Agents or Risk
> Becoming Invisible* (Working paper v0.1, not peer-reviewed). Codemind Ltd.
> https://irajhetti.github.io/agentic-internet-research/paper/

```bibtex
@techreport{hettiarachchige2026agentic,
  author      = {Hettiarachchige, Iraj Tharaka},
  title       = {The Agentic Internet: Open Your Business to AI Agents or Risk Becoming Invisible},
  institution = {Codemind Ltd},
  type        = {Working paper, not peer-reviewed},
  number      = {v0.1},
  year        = {2026},
  url         = {https://irajhetti.github.io/agentic-internet-research/paper/}
}
```

Machine-readable metadata is in [CITATION.cff](CITATION.cff) and [.zenodo.json](.zenodo.json).

## Licences

- Text, data and documentation: Creative Commons Attribution 4.0 International (CC BY 4.0), see
  [LICENSE-CONTENT](LICENSE-CONTENT).
- Code (scanner, reference implementation, scripts, tests): Apache License 2.0, see [LICENSE](LICENSE).

## Conflict of interest

The author, Iraj Hettiarachchige, is affiliated with Codemind Ltd, which sells websites to UK small
businesses through its InstaWebsite brand. A finding that every business must become "agent-ready"
would suit the company, and the interest is current: InstaWebsite markets "Agent-Ready Websites", and
that page claims booking endpoints this project could not find on instawebsite.co.uk itself
[clm-uk-smb-054]. The author designed the method, set the ARI weights after the affiliated companies'
scores had been seen, and self-assessed the two affiliated companies. Those self-assessments are kept
out of the paper's rankings and must not be used in marketing. No Codemind or InstaWebsite customer is
named anywhere in the project. Readers should assume the author has a direct financial interest in
Codemind until the open items in the paper's disclosure are stated. The full policy is in
[GOVERNANCE.md](GOVERNANCE.md).

## AI disclosure

This research was carried out by Claude agents (Anthropic models, including `claude-opus-5-5`) under
the direction of the human author. The agents ran the research streams, fetched and recorded the
sources, drafted claims, wrote the software, ran the experiments and drafted the paper and these
documents. The author set the brief and the hypothesis, wrote the binding rules in
[AGENTS.md](AGENTS.md) and is responsible for the content. Controls that do not depend on trusting a
model include schema validation, the evidence gate in the ARI scorer, script-written experiment results
and a check that every claim id the paper cites exists in the registry. No person has yet checked every
claim against its source, and the internal review of the paper was also AI-assisted. Independent human
review is the main thing this project needs next.
