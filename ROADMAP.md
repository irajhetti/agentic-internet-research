# Roadmap

*As of 30 November 2026. This is a plan, not a promise. Target dates are aims and will move; changes
to the method go through the process in [GOVERNANCE.md](GOVERNANCE.md).*

Version 0.1 of the working paper tested the hypothesis "Open Your Business to AI Agents or Risk
Becoming Invisible" on evidence collected on a single day and found that, as worded, it is not
supported: the descriptive half holds and the causal half is untested (paper, section 13.4). The work
below is aimed at the gaps that verdict exposed, above all the lack of outcome data, of independent
review and of anything beyond a one-day, English-language cross-section.

## Milestones

### v0.1: first public working paper (30 November 2026)

- Working paper, evidence registry (1,202 source records, 1,249 claims), 37 company files, ARI v0.1
  (draft), Experiments 1-3, scenarios and tracking guide, scanner and reference implementation.
- The companion agent trust study (Draft 0.1), merged and summarised in section 10.1 of the paper;
  with it the merged registry holds 1,317 unique sources and 1,485 claims.
- Internal AI-assisted review only. Not peer-reviewed.
- Open owner actions: tag the release, switch on Zenodo archiving, and state the open items in the
  conflict-of-interest disclosure (role and shareholding in Codemind Ltd, who paid for the work,
  intended commercial use of the reference implementation or the ARI).

### v0.2: checked and corrected (target: first quarter of 2027)

The aim is that a reader can trust what v0.1 already says before more is added.

- **Independent review.** At least one non-affiliated human reviewer for the paper, the ARI weights
  and the two affiliated self-assessments; reviews and responses published in full.
- **Human claim checks.** A sampled, documented human check of registry claims against their sources,
  starting with every claim the paper cites (301), with error rates reported by stream.
- **Adversarial pass for the eight gap streams**, which v0.1 lacks.
- **Reference implementation fixes.** Fix the sign-out gap (A2) and the HTML re-pricing defect (A3)
  before the sandbox is offered as a model; add a browser-agent arm with delegated authorisation to
  Experiment 2.
- **Blind second grading** of Experiment 3, so the agent under test no longer grades itself.
- **ARI weight calibration**, argued in public, with the weights fixed before any score is seen.
- **Decision on the title.** Whether to retitle the project (for example as a question), recorded as a
  decision record.
- **Zenodo DOI** for v0.1 and v0.2, once the owner has switched archiving on.
- **Agent trust study.** Its own phases (publication for comment, independent security review, a
  second implementation, contributions to existing standards venues) are in
  [agent-trust-infrastructure/roadmap.md](agent-trust-infrastructure/roadmap.md).

### v0.3: wider and repeated (target: mid-2027)

- **A larger language-model agent study.** A pre-registered sample, several models and agent products
  (including agents that run in a real browser), more task types, repeated runs on several days, and
  graders who are blind to the agent.
- **More companies**, including UK small and local businesses assessed with their consent, and a
  first assessment under the local-business profile, which v0.1 has none of.
- **Non-English markets.** Sources and assessments read in the original language for at least China,
  Japan, India and one EU market, by contributors who read those languages.
- **Scanner features.** Optional product-page checks, a recorded-response mode so results can be
  replayed, charset handling, and versioned checks for UCP, MCP and agent-card formats. Still passive,
  still honest about its User-Agent, still no ranking.
- **Protocol conformance.** Work towards tested conformance of the reference implementation with
  published versions of ACP and UCP (and MCP for its endpoint), or a clear statement of why not. Today
  it claims no conformance with any of them.
- **Translations** of the abstract, the small-business guidance and the summary of findings.
- **A second cross-section**, so the study can say something about change over time.

### v1.0: a citable reference version (target: after the first annual check, early 2028)

- Peer review through a journal, a conference or a documented open review, with the outcome published.
- **Outcome data.** At least one study that links agent-related capabilities or AI-assistant
  visibility to real enquiries, bookings or sales, for example with small businesses that volunteer
  anonymised analytics. This is the only way to test the causal half of the hypothesis.
- ARI v1.0 with calibrated weights, inter-rater agreement measured on a sample of companies, and a
  stable data format.
- Two annual scenario checks completed and published, including misses.
- A versioned DOI for every release and a stable citation for the dataset.

## Annual prediction tracking

Each December, after the Black Friday and Cyber Week data, the scenarios are scored against the
indicators in [predictions/tracking.md](predictions/tracking.md): new values go into the registry,
each scenario range is marked as met or missed, dated third-party forecasts are scored, and changes
are made in a new versioned file rather than by overwriting the old ranges. The first check is due in
December 2027.

## Open questions

These are empirical, and most need data the project does not have.

1. Does agent-mediated discovery change which business gets the sale?
2. Do businesses that refuse or restrict agents lose anything measurable, and does it differ between
   household names and small firms without brand recognition?
3. Will marketplaces and incumbent platforms become the agents, so that being listed matters more
   than being open to outside agents?
4. How often is information about UK small businesses missing or wrong in AI answers, and where does
   the error come from (the business, a listing, a platform or the model)?
5. Do signals a business controls (structured data, llms.txt, robots.txt choices) change AI visibility
   once retrieval and brand effects are accounted for?
6. How will UK payments law treat a purchase placed by a consumer's agent, and who carries the loss
   when an agent gets it wrong?
7. Which forms of agent identity (signed requests, delegated tokens, verified credentials) will
   businesses actually rely on, and can any of them say which person stands behind an agent?

## Replication invitations

Replications are among the most useful contributions, especially by people with no connection to
Codemind. Each experiment's README gives its protocol; report results with the **Replication report**
issue form or a pull request that adds trials to `results.jsonl`.

- **Experiment 1 (passive scan):** re-run `ari-scan` on the same 65 targets from another network, at
  another date, or with a different honest client, and report what changes.
- **Experiment 2 (reference agents):** run the scripted agents, or your own, against the reference
  implementation; add the delegated-authorisation browser arm.
- **Experiment 3 (LLM agent pilot):** repeat the 50 trials with another model or agent product, with a
  second, blind grader.
- **ARI:** assess a company already in `datasets/companies/` independently and compare your statuses
  with ours; disagreements are data.
- **Scenarios:** challenge the baselines and growth rates in `predictions/scenarios.md` with sourced
  alternatives.

All experiments must follow the safety rules in [AGENTS.md](AGENTS.md): no bypassing of bot
protection, no accounts on third-party services, no real orders and no spending.

## Zenodo DOI plan (pending owner action)

The plan is in [decisions/0005-zenodo-doi-plan.md](decisions/0005-zenodo-doi-plan.md). It needs the
repository owner to act, on purpose, because it uses the owner's own account:

1. Sign in to Zenodo with GitHub, sync, and switch this repository on.
2. Run `npm test` and `npm run site`, then tag `v0.1.0` and publish a GitHub release; Zenodo archives
   it and issues a version DOI.
3. Add the concept DOI to `CITATION.cff`, `README.md`, the website's citation block and the changelog.

Zenodo records are permanent, so releases are cut deliberately. Until then the project is cited by
URL and version.
