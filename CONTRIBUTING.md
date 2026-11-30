# Contributing

Thank you for helping. This is an open research project: evidence, corrections and replications from
people outside the project are what make it credible. Humans and AI agents both contribute, under the
same rules.

Before you start, read [AGENTS.md](AGENTS.md). Its research-integrity and safety rules apply to every
contribution, whoever or whatever writes it.

## Ground rules

- **Never fabricate** a source, quotation, statistic, date, URL, capability or result. If you cannot
  verify something, mark it `unverified` or leave it out.
- **Fetch before you cite.** Mark a source `"verified": true` only if you read the page and it supports
  the claim. A search-result snippet is not verification.
- **Separate kinds of statement**: fact, company claim, reported claim, opinion, hypothesis, prediction,
  anecdote. A company announcing a capability is a company claim, not proof that it works.
- **Record contradicting evidence.** Evidence against the central hypothesis is as welcome as evidence
  for it.
- **Quote sparingly** (no more than about 25 words from a copyrighted source) and paraphrase.
- **No personal data** about private individuals; cite the thread URL instead of usernames.
- **British English.** Amounts in GBP, stating the conversion date when converting.
- **Do not** bypass access controls, CAPTCHAs, bot protection, paywalls or rate limits; do not create
  accounts on third-party services, place real orders or spend money.

## Ways to contribute

You can open an issue (there is a form for each type below) or a pull request. Small, focused pull
requests are easier to review.

### Evidence

1. Find the topic file in `datasets/evidence/<topic>.json`, or propose a new topic.
2. Add the source to `sources` and one specific, checkable claim per entry to `claims`, following the
   format in AGENTS.md section 3.1. Ids are globally unique: sources start `src-`, claims `clm-<topic>-NNN`.
3. Set `accessed` to the date you read the page.
4. Run `npm run validate`.

Not ready to edit JSON? Use the **Evidence submission** issue form.

### Corrections

Use the **Correction** issue form, or open a pull request that fixes the item and says what was wrong.
Accepted corrections to published material are listed as public errata (see [GOVERNANCE.md](GOVERNANCE.md)).
Companies are welcome to correct their own assessments; please disclose the affiliation.

### Replications

Re-run an experiment in `benchmarks/<experiment-id>/` following its README, and report with the
**Replication report** form or a pull request that adds your trials to `results.jsonl`. Every trial
records the timestamp (UTC), agent and model/version, target, access method, permissions, task id,
outcome, failure reason, duration, cost and evidence path. Transactions run only against the reference
implementation in this repository or a public sandbox that needs no account.

### New company assessments

Add `datasets/companies/<slug>.json` with all 13 capability keys (AGENTS.md section 3.2). Use `unknown`
for anything you did not research, and remember that `not-found` means "no public evidence found", not
"does not exist". Every status other than `unknown` should cite registry source ids. Do not name Codemind
or InstaWebsite customers.

### Methodology changes

Open a **Methodology proposal** issue first. Changes to the method or to the Agent Readiness Index are
decided in the open (see [GOVERNANCE.md](GOVERNANCE.md)), are versioned, and record their reasoning in
`decisions/`.

### Protocol updates

When a protocol or standard changes, use the **Protocol update** form or edit `protocols/` and the
matching registry entries, citing the specification or changelog.

### Software

The scanner, the reference implementation and the tooling use Node.js 20 or later, ES modules and no
runtime dependencies. Add a `node:test` test for new behaviour; tests must not use the network (start
local servers on `127.0.0.1` instead). Report security issues privately (see [SECURITY.md](SECURITY.md)).

## Before you open a pull request

- `npm test` passes (component tests plus dataset validation).
- `npm run site` builds. Do not edit `docs/` or `research/references.bib` by hand; they are generated.
- `CHANGELOG.md` is updated under *Unreleased*.
- The pull request template is filled in, including the **AI-assistance disclosure**.

## Developer Certificate of Origin

Every commit must be signed off, certifying the [Developer Certificate of Origin 1.1](https://developercertificate.org/):
that you wrote the contribution or otherwise have the right to submit it under the project's licences.
Add the sign-off with `git commit -s`, which appends:

```
Signed-off-by: Your Name <your.address@example.org>
```

An AI agent cannot certify the DCO. The person who runs the agent and submits its work signs off and
takes responsibility for it.

## Licence of contributions

By contributing you agree that your contribution is licensed under the project's licences:

- code (scanner, reference implementation, scripts, tests) under the [Apache License 2.0](LICENSE);
- text, data and figures under [Creative Commons Attribution 4.0 International](LICENSE-CONTENT).

## Conduct

Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).
