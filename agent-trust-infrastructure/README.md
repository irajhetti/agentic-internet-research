# Agent trust infrastructure

**Status: Draft 0.1 — for discussion. Research in progress, not peer-reviewed.** As of 30 November 2026.

A research workstream of the [agentic-internet-research](../README.md) project, affiliated with
Codemind Ltd (UK). It asks what open, decentralised infrastructure would let any website or merchant,
including a small business, decide whether to serve a request from an AI agent it has never seen, and
on what terms.

Start with the working paper: **[research-paper.md](research-paper.md)**, *Trust Infrastructure for
Human-Authorised AI Agents: Lessons from Web PKI, Email Authentication and Payments*.

## The eight questions

| # | Question |
|---|---|
| Q1 | Who is this agent? |
| Q2 | Who operates it? |
| Q3 | Is the owner verified? |
| Q4 | What authority was delegated? |
| Q5 | Has it been security-assessed? |
| Q6 | Is the request cryptographically genuine? |
| Q7 | Are its credentials valid? |
| Q8 | Who is accountable? |

## Headline findings

Each finding is scoped to what was found with the tools available on 30 November 2026; claim ids are
in [sources/registry.json](sources/registry.json).

1. **75 projects, standards and programmes** were reviewed. No entry answers all eight questions.
2. **Request signing has largely converged** on RFC 9421 HTTP Message Signatures among the IETF (Web Bot
   Auth), Cloudflare, Visa and Mastercard. ACP, ANS, Forter TACP and x402 use other mechanisms.
3. **Every live verifier of agent identity found relies on one operator's registry or review**
   (Cloudflare, each card network, GoDaddy's ANS registry, OpenA2A).
4. **Nobody answers Q5.** None of the 75 entries has a security-assessment mechanism; the nearest are
   unfilled schema fields and private network certification.
5. **Accountability across parties (Q8) is unsolved.** Four entries name an accountable party, each only
   inside its own system.
6. **Delegation is solved many times, incompatibly**, and several payment mandate formats define no
   revocation.
7. **No merchant-side acceptance policy** standard was found. Adjacent IETF work (AIPREF, two November
   2026 Web Bot Auth drafts) exists and was not fully reviewed.
8. **The parts exist; the combination does not.** Open verifiers with replay caches and partial issuance
   logs exist, but nothing joins signatures, owner credentials, mandates, status, issuer lists and a
   merchant policy.
9. **History** (Web PKI, DNSSEC, DMARC, card tokens, identity frameworks) suggests relying parties set
   the rules, free automation must come before enforcement, report-only modes ease adoption, and
   issuance logs make issuer failure survivable. These are hypotheses.
10. **In a synthetic prototype**, a merchant answered all eight questions for an unknown platform agent
    using existing standards plus small profiles. A self-hosted agent on the free path could read, quote
    and book but not order or pay without an accountable operator credential.

## Recommendation

Do not build a new identity or signing protocol. Instead:

1. write a **merchant acceptance policy** profile (per action: read, quote, book, order, pay) and test it
   in an open verifier, composed with existing open verifiers rather than replacing them;
2. publish an **open security-assessment method** that assesses the operator's controls, not the model,
   with short-lived, multi-assessor attestations;
3. **contribute** use cases and profiles to existing venues (IETF Web Bot Auth, WIMSE and OAuth; OpenID
   Foundation; DIF; ANS; AP2 and Verifiable Intent);
4. define a minimal **accountability and owner-verification** credential with selective disclosure;
5. seed federation with **competing, transparency-logged trust lists**, and operate none of them.

See [research-gap-analysis.md](research-gap-analysis.md) section 6 and [roadmap.md](roadmap.md),
including its "We will not" list.

## Prototype, tests and experiments

Node.js 20 or later. No dependencies; nothing to install. Everything is synthetic and local: no real
network, merchant, wallet, payment or third party.

```bash
cd agent-trust-infrastructure/prototype
npm test             # 102 tests (node --test); output recorded in experiments/results/test-run.txt
npm run demo         # narrated scenario
npm run experiments  # latency, policy matrix, revocation, attack suite -> ../experiments/results/
```

Recorded results (Node v26.12.1, 30 November 2026): 102 of 102 tests pass; a fully credentialed
payment verifies in a median 1.68 ms with warm caches; 40 attack scenarios, 34 blocked and 6 succeeded
(all six documented residual risks). Details: [experiments/README.md](experiments/README.md). The
prototype has had an internal security review (17 findings, all fixed) but no independent review and no
fuzzing. It is a test vehicle, not production software.

Rebuild the merged evidence registry: `node agent-trust-infrastructure/sources/build-registry.mjs`.

## File map

| Path | Contents |
|---|---|
| [research-paper.md](research-paper.md) | Working paper (Draft 0.1) |
| [competitive-landscape.md](competitive-landscape.md) | Landscape of 75 entries, per category, with evidence |
| [project-comparison.json](project-comparison.json) | Machine-readable comparison: Q1-Q8 scores, GitHub metrics, maturity, sources |
| [historical-analysis.md](historical-analysis.md) | Web PKI, DNSSEC, email, payments and identity history, and lessons |
| [research-gap-analysis.md](research-gap-analysis.md) | Coverage matrix, ten gaps, seven options, ranked recommendation |
| [architecture.md](architecture.md) | OATP components, flows and the question-to-standard mapping |
| [specification/](specification/README.md) | OATP 0.1 normative drafts, JSON Schemas and examples |
| [threat-model/](threat-model/README.md) | STRIDE plus 15 agent-specific threats; abuse cases |
| [prototype/](prototype/README.md) | Synthetic test implementation; security-review table |
| [tests/](tests/) | 12 test suites run by the prototype |
| [experiments/](experiments/README.md) | Four experiments, scripts and recorded results |
| [sources/](sources/README.md) | Evidence registry: six stream files, merged `registry.json`, counts |
| [notes/](notes/) | Each research stream's working notes, kept as the record of what it found (they predate the review's wording changes) |
| [roadmap.md](roadmap.md) | Phases, milestones, venues, success criteria, "We will not" |
| [community/request-for-comments.md](community/request-for-comments.md) | Public request for comments with questions by audience |
| [community/collaborators.md](community/collaborators.md) | Possible contributions to existing projects and venues (no one contacted) |
| [community/outreach-drafts.md](community/outreach-drafts.md) | Draft messages, **not sent**, needing owner approval |

## Relationship to the main paper

The main project paper, *The Agentic Internet: Open Your Business to AI Agents or Risk Becoming
Invisible*, looks at business readiness for agents. This workstream covers one question that paper
depends on: how a business can tell which agents to trust. It is self-contained so it can be reviewed
on its own. Its registry files here are canonical (ids `src-ati-*` and `clm-ati-*`, which cannot collide
with the main registry); they are copied unchanged to `datasets/evidence/ati-*.json`, and the main
paper summarises the study in [section 10.1](../research/working-paper.md).

## Integrity and disclosures

- Every source was fetched and checked as recorded in [sources/](sources/README.md); 291 of 299 unique
  sources are verified, and the 8 that are not are marked. Claims are classified as fact, company claim,
  reported claim or hypothesis.
- Conflict of interest: the project is affiliated with Codemind Ltd, which sells websites to UK small
  businesses. No project reviewed is a Codemind product; nothing here recommends buying anything.
- Prepared with Claude agents under human direction. Both reviews so far were internal.

## Licences

Following the repository root: written content (Markdown, data and specifications) is licensed under
[CC BY 4.0](../LICENSE-CONTENT); code (the prototype, tests, experiment scripts and
`sources/build-registry.mjs`) under [Apache 2.0](../LICENSE).
