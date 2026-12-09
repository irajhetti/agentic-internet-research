# Agent abuse accountability — research charter (draft)

9 December 2026. AI-assisted proposal, not peer-reviewed. Extends OATP 0.1; does not replace its existing identity or acceptance profiles. No claim of novelty or production readiness.

## Problem and intended output
A merchant receiving an unfamiliar automated request cannot necessarily establish accountable ownership, delegated authority or relevant abuse history across operators. Test whether interoperable, signed, independently adjudicated incident findings improve merchant decisions without disproportionate false positives or privacy loss. Deliver an open evidence/report profile, local verifier integration, portable test vectors, synthetic benchmark and reproducible paper. Do not operate a mandatory registry or sell certification; preserve the existing roadmap's neutrality.

## Starting evidence
The existing README reports 75 reviewed projects, 102 passing prototype tests and 34/40 blocked synthetic attacks as of 30 November. These are historical self-reported results, not rerun here. Start by reproducing them and reading the six residual risks.
Prior-art leads (not newly verified registry claims):
- https://www.rfc-editor.org/rfc/rfc9421.html — request signing; signatures do not establish intent or protect confidentiality.
- https://developers.cloudflare.com/bots/reference/bot-verification/web-bot-auth/ — deployed bot authentication documentation; compare operator-level and individual agent attribution.
- https://datatracker.ietf.org/doc/draft-meunier-web-bot-auth-architecture/ — check current revision and status.
Review existing OATP landscape and current IETF drafts before proposing any new wire format. Record counterexamples and fetch full sources before marking verified.

## Proposed model
Separate owner assurance, agent credential validity, delegated authority and abuse findings. Reuse OATP credentials and RFC 9421-compatible verification. Report fields: version, report ID, issuer, subject credential reference, policy ID/version, observed time, evidence digest, evidence access policy, allegation category, signature. A report is not a finding. Independent adjudicators issue signed, scoped, expiring decisions referencing reports, with reasons, appeal and supersession. A relying party chooses trusted adjudicators and local policy; no global mandatory ban. Keep evidence private and minimise public identifiers. Revocation for key compromise is distinct from misconduct. No automatic owner-wide guilt.

## Execution queue (elapsed-minute targets, not deadlines)
0–10: reproduce baseline; inspect existing schemas, tests and open issues; allocate independent workers.
0–25: parallel primary-source review of identity, reputation, abuse exchanges, governance and privacy; deduplicate against existing registry.
10–35: reproduce issue #24 and propose narrow retry semantics with duplicate-order and changed-body tests. Credit Matt Abate (@mattabate) for reporting https://github.com/irajhetti/agentic-internet-research/issues/24 ; do not claim fixed until tests pass.
25–50: compare evidence/report formats and decide reuse versus extension; publish threat model and falsifiable hypotheses.
50–85: implement local-only verifier extension and fixtures in isolated worktrees; no real identities, payments or external attacks.
85–110: run independent review, negative tests and synthetic benchmark; record raw results, environment and limitations.
110–120: assemble draft release candidate, update evidence registry, changelog, generated site and paper only as supported. Continue failed gates rather than release by clock.

## Experiments and gates
Compare identity-only, local-only and federated finding policies on identical seeded synthetic traces. Include benign agents, stolen keys, forged reports, colluding adjudicators, stale decisions, replay, cross-merchant correlation, false reports, key rotation, identity whitewashing, appeal and reinstatement. Measure false positives/negatives, decision latency, revocation/finding propagation, evidence disclosure and resource cost. Publish denominators, seeds and raw logs. No invented results. Target 1,000 synthetic agents and 100,000 requests only after small deterministic tests pass; scale if compute permits. No external attacks.

Release gates: baseline and new tests pass; npm test and npm run site pass; independent review findings addressed; no unresolved critical security issues; source claims verified and registry validated; DCO sign-off by authorised contributor; explicit human approval for paid compute, outreach and release. Independent external review cannot be substituted by another model. No production claim.

## Open questions
Can findings be portable without enabling surveillance? Can independent review resist collusion? Does shared reputation actually outperform local enforcement? What evidence is sufficient for each abuse category? What are the UK privacy and liability implications? Can existing formats express everything? If existing standards solve the problem, contribute there instead of inventing a competing protocol.

## Execution status
Charter only. No new experiments, code fixes or external reviews completed in this change. The repository's AGENTS.md, CONTRIBUTING.md and governance rules remain binding.
