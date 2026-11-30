# Agent trust infrastructure: roadmap

**Status: Draft 0.1 — for discussion.** As of 30 November 2026. Dates are targets, not promises, and
every phase depends on outside input. The commitments in the "We will not" section take effect when
the project owner approves this roadmap.

This roadmap follows the ranked recommendation in [research-gap-analysis.md](research-gap-analysis.md)
section 6 and the working paper [research-paper.md](research-paper.md) section 13. Its aim is to test,
and if the evidence holds, hand over a small set of profiles (merchant acceptance policy, assessment
method, accountability claim, trust-list format) to existing standards venues. It is not a plan to
build or run trust infrastructure.

## Where we are

- OATP 0.1 specification, threat model and abuse cases: drafted ([specification/](specification/README.md)).
- Prototype: synthetic, local only, 102 of 102 tests passing; four experiments recorded
  ([prototype/](prototype/README.md), [experiments/](experiments/README.md)).
- Reviews: one internal research review and one internal security review (same team). No independent
  review yet.
- Open issues: OI-1 to OI-10 in [specification/README.md](specification/README.md#open-issues);
  prototype findings F-1 to F-10 in [prototype/README.md](prototype/README.md#findings-for-the-specification).

## Phases

### Phase 0: publish for comment (December 2026)

| Milestone | Done when |
|---|---|
| 0.1 Public request for comments | [community/request-for-comments.md](community/request-for-comments.md) is published on the repository with GitHub Discussions open |
| 0.2 Prior-art check | The content of the IETF AIPREF documents and the two November 2026 Web Bot Auth individual drafts (capacity management, verification outcome) has been read and compared with the acceptance policy; any overlap is written up and OATP text is dropped where it duplicates them |
| 0.3 Specification fixes from the prototype | F-3 (directory-cache floor), F-6 (`min_lists` overlap check), F-7 (report row keys), F-8, F-9, F-10 resolved in the spec text |
| 0.4 Integration | This directory's evidence is merged into the main project registry by the coordinating agent, with ids unchanged |

### Phase 1: independent scrutiny (January to March 2027)

| Milestone | Done when |
|---|---|
| 1.1 Independent security review | Someone outside the research team has reviewed the prototype and specification, and the structured-field and SD-JWT parsers have been fuzzed; findings published with fixes or reasons |
| 1.2 Second implementation | At least one implementation of the verification procedure not written by this project exists (for example a contribution to an existing open verifier) and passes a shared test-vector set |
| 1.3 Test vectors | Published, language-neutral vectors for the policy, the four credential profiles, trust lists and reports |
| 1.4 Level 3 injection suite | The suite named in open issue OI-6 is written, published and run against at least one agent by someone other than its author |
| 1.5 Open-issue decisions | OI-3 (free path to `pay`), OI-8 (cross-merchant totals) and F-5 (per-origin mandate batches) have written positions, each with the evidence for and against |

### Phase 2: contributions to existing venues (from April 2027)

| Milestone | Done when |
|---|---|
| 2.1 Web Bot Auth | Small-business and open-web use cases, and a proposal on mandatory signed components and nonce rules for payment actions, have been sent to the working group list |
| 2.2 WIMSE AIMS | The open-web and cross-organisation gap has been raised on the WIMSE list |
| 2.3 Status for mandates | A status-list profile has been offered to AP2 and Verifiable Intent (accepting that both were inactive when measured) |
| 2.4 DIF | Assessment and accountability claim types offered to the Trusted AI Agents Working Group, and to Groundmark if it moves there |
| 2.5 ANS | A delegation profile or an assessment attestation type offered to the ANS project |
| 2.6 OpenID Foundation | Open-web and small-business use cases offered to the AI Identity Management Community Group |

### Phase 3: report-only field measurement (only with willing partners)

| Milestone | Done when |
|---|---|
| 3.1 Partners | At least two relying parties, unconnected to Codemind, agree in writing to run the verifier in `report` mode on their own traffic |
| 3.2 Measurement | Aggregate counts (never request data) show how many agent requests carry signatures and credentials, and which requirements fail |
| 3.3 Decision | The project publishes whether the evidence supports continuing, narrowing or stopping |

Phase 3 follows the repository's safety rules: no real orders, no payments, no accounts on third-party
services, nothing that bypasses access controls.

### Phase 4: hand-over or stop

If any venue takes up an element, OATP's own version of it is frozen and points there. If no venue or
relying party shows interest by the end of 2027, the work is recorded as a negative result and
archived; that outcome is acceptable and will be published.

## What needs community input

| Question | Why it matters | Best placed to answer |
|---|---|---|
| Should a self-hosted agent reach `pay` without any issuer (OI-3)? | It decides whether the free path is real | Open-source agent builders, merchants, consumer groups |
| Are the ten assessment controls the right ones, and is self-assessment worth anything? | Q5 has no precedent | Security assessors, OWASP, agent platforms |
| Who would operate a trust list, and under what governance? | No list operator exists | Identity-framework operators, industry bodies, CDNs |
| Will identity wallets let a holder key sign a delegation (OI-4)? | Mode B depends on it | Wallet providers, EUDI implementers |
| How should cross-merchant spending caps be enforced (OI-8)? | No merchant can enforce them alone | Banks, payment networks, mandate-protocol authors |
| Do merchants want a policy file at all, or only CDN or platform settings? | Adoption route | Merchants, e-commerce platforms, CDNs |
| Which privacy guarantees are missing? | SD-JWT is linkable; escrow is organisational | Privacy researchers, regulators, civil-society groups |

## Standards bodies and groups to engage

| Venue | What we would bring | Evidence it is the right place |
|---|---|---|
| IETF Web Bot Auth WG | Small-business use cases; signed-component and nonce rules for payments; acceptance-policy discussion alongside the verification-outcome draft | Charter and adopted protocol draft (clm-ati-standards-001, -003, -036) |
| IETF WIMSE WG | Open-web and cross-organisation gaps in `draft-ietf-wimse-aims` | AIMS is the adopted best-practice document (clm-ati-discover-002, clm-ati-standards-016) |
| IETF OAuth WG | Implementation feedback on SD-JWT VC and Token Status List; the `oatp_commerce` RAR type if it is useful beyond OATP | Both drafts are with the IESG or RFC Editor (clm-ati-standards-034) |
| OpenID Foundation AI Identity Management CG, and the AAuth WG | Use cases and the gap analysis; the CG cannot write specifications itself | clm-ati-standards-030, clm-ati-discover-009 |
| W3C Verifiable Credentials WG | A VC 2.0 and Bitstring Status List encoding of the credential profiles (OI-5) | VC 2.0 and Bitstring Status List are W3C Recommendations (clm-ati-standards-032) |
| DIF Trusted AI Agents WG | Assessment and accountability claim types; comparison with KYA-OS's Responsible Party | KYA-OS sits there and Groundmark says it is moving there (clm-ati-discover-020, clm-ati-proja-001) |
| OWASP GenAI Security Project | Assessment controls C1 to C10 and the level 3 injection suite | ANS originated there (clm-ati-proja-006) |
| FIDO Alliance | Hardware-backed keys for operator key custody (C1) and principal confirmation (C3); whether passkey-style keys can sign Mode B delegations | Passkey platform commitments (clm-ati-history-040); no agent-specific FIDO work was researched |

Also to follow, without contributing for now: NIST's agent standards initiative (clm-ati-standards-027,
-028) and the UK digital verification services trust framework (clm-ati-history-045, -046), as a
possible inclusion criterion for operator verifiers.

## Criteria for success

The project succeeds if, by the end of 2027:

1. at least one element (acceptance policy, assessment method, accountability claim or trust-list
   format) is discussed or taken up in an existing venue, in whatever form that venue chooses;
2. at least two independent implementations interoperate on the published test vectors;
3. an independent security review has been completed and its findings addressed;
4. at least two trust-list operators or assessors, if any exist, are unconnected to this project and to
   each other;
5. the free path for self-hosted agents either reaches `pay` or there is a published, evidence-based
   reason why it should not;
6. every negative result (an element that turned out to duplicate existing work, a hypothesis that
   failed, a partner who declined) is published.

It fails, and should stop, if it ever becomes the only operator of anything that relying parties depend
on, or if its existence depends on selling something.

## We will not

- Operate a root, a registry, a trust list, an assessor or any service that relying parties must trust.
- Sell assessments, listings, verification, badges or certification under OATP, through Codemind Ltd or
  anyone else.
- Mint a new identity, signing or credential format where an existing one works.
- Claim that anyone supports, endorses or has adopted this work unless they have said so publicly.
- Present the prototype as production software, or run it against real merchants, real payments or
  third-party services without their agreement.
- Collect request-level data from partners; only aggregate counts, as the report format defines.
- Display agent "trust badges" to consumers or encourage others to.
- Send outreach, post publicly or open issues on other projects without the owner's approval (drafts are
  in [community/outreach-drafts.md](community/outreach-drafts.md)).
- Use the research to market Codemind's or InstaWebsite's products, or name their customers.
