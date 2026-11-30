# Governance

This document says who decides what, how releases are numbered, how errors are corrected, and how the
project protects its independence from its affiliated company.

## Roles

- **Lead maintainer**: Iraj Hettiarachchige (Codemind Ltd). Responsible for the research direction,
  releases, final decisions on methodology, and enforcement of the Code of Conduct.
- **Maintainers**: people with write access, added by the lead maintainer after a record of sustained,
  careful contributions. Maintainers review and merge pull requests and triage issues. The current list
  is the repository's collaborator list; changes are announced in Discussions.
- **Contributors**: anyone who opens an issue, discussion or pull request. Contributors keep the
  copyright in their work and license it under the project's licences (see CONTRIBUTING.md).
- **AI agents** contribute through people. Whoever runs an agent signs off its commits, discloses its
  use in the pull request and answers for its output.

## How decisions are made

1. **Routine changes** (new evidence, corrections with clear sources, bug fixes, documentation) are
   merged by a maintainer after review and passing checks. A maintainer does not merge their own
   research change without a second review when another maintainer is available.
2. **Significant changes** (methodology, Agent Readiness Index scoring, dataset formats, new research
   streams) start as an issue or Discussion, stay open for comment for at least seven days, and are
   recorded as a decision record in `decisions/` stating the options considered and the reasons.
3. **Disagreement** is settled by evidence first. Where evidence cannot settle it, the lead maintainer
   decides and records the reasoning in the decision record, including the dissent.

## Releases and versioning

- **Software** (`scanner/`, `reference-implementation/`, tooling) follows
  [Semantic Versioning](https://semver.org/): MAJOR for breaking changes, MINOR for features, PATCH for
  fixes.
- **Research outputs** (the working paper, the evidence registry, the Agent Readiness Index method) use
  **vMAJOR.MINOR**: MINOR for added evidence, clarifications and corrections that do not change a
  conclusion; MAJOR when a conclusion, a score scale or the method changes.
- The repository as a whole is released with Git tags and GitHub releases, recorded in
  [CHANGELOG.md](CHANGELOG.md). Each release states the version of each research output it contains.
  Releases are archived with a DOI once Zenodo archiving is switched on (see
  `decisions/0005-zenodo-doi-plan.md`).
- Every finding carries an `as_of` date. Findings describe the evidence on that date, not the present.

## Corrections and errata

- Anyone can report an error with the **Correction** issue form.
- Corrections are made openly: the fix is a pull request that links the report, and nothing is deleted
  silently. A withdrawn claim is kept with status `contradicted` or `disputed` and a note, unless keeping
  it would harm a person (for example personal data), in which case it is removed and the removal is
  logged.
- Corrections to released material are listed as **errata** in the changelog of the next release,
  stating what was wrong, what changed, and who reported it (with their permission).
- Errors that change a conclusion are fixed in a new version of the paper promptly, with a note at the
  top of the affected section.
- Companies may correct their own assessments. Their evidence is weighed like any other, and the
  affiliation is recorded.

## Conflict of interest

The project is affiliated with **Codemind Ltd**, which sells websites (InstaWebsite) to UK small
businesses. Research about how businesses become ready for AI agents could benefit that business. So:

- The affiliation is disclosed on the website, in the paper and in the citation metadata.
- Research text is never marketing. It does not promote Codemind or InstaWebsite products, and it does
  not name Codemind or InstaWebsite customers.
- Any assessment of Codemind, InstaWebsite or a direct competitor is labelled as such and, where
  possible, reviewed by a contributor with no affiliation.
- Contributors and maintainers disclose relevant affiliations (employment, clients, investments,
  payments) in their pull requests and step back from reviewing changes where they have one.
- No funder, sponsor or company may review findings before publication or require changes to them.

## Independence safeguards

- **Everything is open**: data, code, methods, scores and their history are public, so anyone can
  check or rerun them.
- **Evidence before opinion**: every claim cites sources, and claim status (verified, company claim,
  unverified, contradicted) is shown next to it.
- **Contradicting evidence is kept**, not filtered out.
- **The scanner reports what it observes, not a ranking** of companies (see
  `decisions/0004-passive-scanner-not-a-score.md`).
- **Methodology changes are versioned** and argued in public before they affect scores, so a score
  cannot be tuned quietly.
- **No paid placement**: nobody can pay to be included, excluded, or scored differently.

## Code of Conduct

Everyone follows the [Code of Conduct](CODE_OF_CONDUCT.md). The lead maintainer handles reports; if a
report concerns the lead maintainer, another maintainer handles it.

## Changing this document

Changes to governance are significant changes (see above) and are recorded in `decisions/`.
