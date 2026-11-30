# Agent trust infrastructure: research gap analysis

As of 30 November 2026. Inputs: [`project-comparison.json`](project-comparison.json) (75 entries),
[`competitive-landscape.md`](competitive-landscape.md), [`historical-analysis.md`](historical-analysis.md)
and the evidence registries in `sources/`. Claim ids (`clm-ati-*`) and source ids (`src-ati-*`) refer to
those registries. Statements labelled *hypothesis* are our interpretation, not established fact.

## 1. Question

Is there a gap in open, decentralised trust infrastructure for autonomous agents that a research
project could fill, and if so, which contribution would add most with least duplication? The eight
questions are: Q1 who is this agent, Q2 who operates it, Q3 is the owner verified, Q4 what authority was
delegated, Q5 has it been security-assessed, Q6 is the request genuine, Q7 are its credentials valid,
Q8 who is accountable.

## 2. Coverage matrix

### 2.1 All 75 entries, by question

Counts of mechanism values across every entry in `project-comparison.json`. "Unknown" is concentrated
in announced, not-found and programme entries.

| Question | Yes | Partial | No | Unknown |
|---|---|---|---|---|
| Q1 who is the agent | 24 | 30 | 9 | 12 |
| Q2 who operates it | 8 | 40 | 13 | 14 |
| Q3 owner verified | 9 | 26 | 28 | 12 |
| Q4 delegated authority | 24 | 15 | 25 | 11 |
| Q5 security assessed | **0** | 12 | 44 | 19 |
| Q6 request genuine | 19 | 25 | 16 | 15 |
| Q7 credentials valid | 23 | 35 | 4 | 13 |
| Q8 accountability | 4 | 50 | 9 | 12 |

### 2.2 Agent-specific projects

Y = mechanism exists, P = partial, N = not addressed, ? = unknown. Reasons for every cell are in the
JSON `answers` field.

| Project | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 |
|---|---|---|---|---|---|---|---|---|
| ietf-web-bot-auth | P | P | N | N | N | Y | P | P |
| cloudflare-verified-bots-signed-agents | P | Y | P | N | N | Y | P | P |
| aauth | Y | P | N | Y | N | Y | Y | P |
| ietf-wimse-aims | Y | P | N | Y | N | Y | P | P |
| oauth-id-jag-xaa | P | P | P | Y | N | N | P | P |
| mcp-authorization | P | P | P | Y | N | N | P | P |
| spire | Y | P | N | N | P | Y | Y | P |
| kya-os | Y | P | P | Y | N | Y | Y | Y |
| agntcy-identity | Y | Y | P | P | N | P | Y | P |
| openid4vc | P | P | Y | P | N | P | Y | P |
| sd-jwt-rfc9901 | P | P | P | P | P | P | Y | P |
| visa-trusted-agent-protocol | Y | P | P | N | ? | P | P | P |
| visa-intelligent-commerce | P | Y | Y | Y | P | P | Y | P |
| mastercard-agent-pay | Y | P | P | P | P | P | Y | P |
| google-ap2 | P | P | P | Y | N | P | P | Y |
| verifiable-intent | P | N | Y | Y | N | P | P | P |
| agentic-commerce-protocol | P | Y | P | Y | ? | P | Y | P |
| x402 | P | N | N | P | N | Y | Y | P |
| skyfire-kyapay | Y | Y | Y | P | ? | P | P | P |
| microsoft-entra-agent-id | Y | Y | P | Y | P | P | Y | Y |
| highflame-zeroid | Y | P | P | Y | P | P | Y | P |
| zalando-agentic-identity-broker | P | P | P | Y | N | P | Y | P |
| beltic | Y | Y | P | P | P | Y | P | P |
| agent-name-service | Y | P | P | N | N | Y | Y | P |
| aid | P | P | N | N | N | P | N | P |
| erc-8004 | Y | P | N | N | P | N | P | P |
| groundmark | Y | P | P | N | N | Y | P | P |
| alien-agent-id | Y | P | Y | P | N | Y | P | P |
| agentidp | Y | P | P | Y | N | P | P | P |
| opena2a-aim | Y | P | P | P | P | P | Y | P |
| agent-passport-system | Y | P | N | Y | P | P | Y | P |

No row is Y in all eight columns. The best-covered rows are closed or single-operator services
(Entra, Visa Intelligent Commerce, Mastercard Agent Pay, Beltic), projects whose trust anchor is one
issuer (KYAPay, AgentIDP), or KYA-OS, where each verifier configures its own list of trusted root
issuers (Responsible Party DIDs) and agents use did:key or did:web, so its anchor is per verifier
rather than single.

## 3. What is solved, and how

**Solved individually (one standard or project answers it well):**

- **Q6 request genuine.** RFC 9421 is a Proposed Standard, and Web Bot Auth, WIMSE HTTP signatures,
  DPoP and AAuth all apply it or an equivalent. The weak points are operational. Replay is left to
  verifiers (clm-ati-standards-004, -005, -012), and Visa's public sample signs only `@authority` and
  `@path`, leaving method and body unprotected (clm-ati-payments-009).
- **Q4 delegated authority, inside one trust domain.** RFC 8693, RAR, ID-JAG, Transaction Tokens, AP2
  and Verifiable Intent mandates, ACP allowances, APS and ZeroID chains all express scope. Each works
  within its own ecosystem. There are at least five incompatible constraint vocabularies in payments
  alone (notes/payments.md).
- **Q1 who is the agent, inside one namespace.** SPIFFE IDs, Web Bot Auth key directories, ANS
  certificates, DIDs and ERC-8004 tokens each name an agent. None is recognised by the others.

**Solved collectively (the parts exist but nothing joins them):**

- **Q3 owner verified.** OpenID4VP, SD-JWT, W3C VC 2.0, ISO mDL and NIST SP 800-63-4 assurance levels
  can prove a person or business (clm-ati-standards-031 to -034). The UK now runs a statutory register of
  certified digital verification services (clm-ati-history-045, -046). What is missing is the link from
  an agent's signed request to such a proof (clm-ati-standards-035, *hypothesis*). The projects that do
  bind an owner do it through one operator: Alien's SSO, World ID, Skyfire, Visa issuer step-up.
- **Q7 credentials valid.** Bitstring Status List, Token Status List and CAEP are final or nearly so.
  Agent projects largely do not use them: AP2, Verifiable Intent and KYAPay define no revocation
  (clm-ati-payments-005, -021, -034), and AgentIDP checks revocation only when a verifier opts in
  (clm-ati-proja-030).
- **Q2 who operates it.** Web Bot Auth proves which operator key signed a request. Legal identity of
  the operator comes only from allowlists (Cloudflare) or network certification (Visa, Mastercard), or
  from Level 1+ attestations in designs that are not yet deployed (Groundmark).

**Not solved:**

- **Q5 security assessed.** Zero of 75 entries. The partial answers are hooks with no issuer: Beltic
  safety-score fields, NANDA certification fields, ERC-8004's undeployed Validation Registry, ANS's
  zero-scoring safety dimension, and payment-network certification whose criteria are not public
  (clm-ati-projb-027, clm-ati-discover-014, clm-ati-proja-034, clm-ati-payments-015).
- **Q8 accountability, across parties.** Four entries name an accountable party: KYA-OS (Responsible
  Party), Entra (sponsor), AP2 (mandates as dispute evidence) and Transaction Tokens (an audit
  chain). Each does so within its own system, and none publishes liability terms a merchant could rely
  on (clm-ati-discover-022, clm-ati-discover-012).

## 4. Specific gaps

1. **Merchant-side acceptance policy.** No standard was found that lets a website or merchant state
   which agent signals it requires for which action (read, quote, book, order, pay), or evaluate them
   consistently. Adjacent work exists and was not fully checked: the IETF AI Preferences (AIPREF)
   working group, which deals with usage preferences rather than identity signals, and two
   individual drafts filed in November 2026, draft-meunier-webbotauth-capacity-management and
   draft-suresh-webbotauth-verification-outcome. Their existence was confirmed on Datatracker; their
   content was not reviewed (clm-ati-standards-036). Mastercard tells merchants not to block agents just because they lack scheme
   credentials (clm-ati-payments-045), so merchants are left to decide alone. History suggests
   relying parties, not issuers, end up setting the rules (clm-ati-history-048, *hypothesis*).
2. **Cross-issuer federation and trust lists.** Every operating verifier trusts one list: Cloudflare's
   review, each card network's directory, GoDaddy's ANS registry, OpenA2A's authority, Beltic's JWKS
   (clm-ati-standards-010, clm-ati-payments-015, clm-ati-proja-012, clm-ati-projb-015). No format for
   a public list of agent-credential issuers, and no way to distrust one, was found. The Web PKI's root
   programmes and CA/Browser Forum are the precedent (clm-ati-history-004, -050).
3. **Security-assessment attestations.** There is no claim vocabulary, assessment method, assessor
   accreditation or expiry rule for "this agent was assessed against X by Y on date Z".
4. **Accountability and liability binding.** There is no signed, machine-readable statement of who
   answers for an agent's actions, how to contact them, and under which terms. American Express's
   reported "Agent Purchase Protection" could not be verified (notes/payments.md).
5. **Privacy-preserving owner verification.** Owner proofs exist, but agent projects either reveal
   identity to one vendor (Alien, Skyfire, Beltic) or give anonymity with no accountability (World ID
   nullifiers, Groundmark Level 0). Selective disclosure (SD-JWT, RFC 9901) has not been profiled
   for "verified owner, identity withheld unless dispute".
6. **Inclusion of self-hosted and open-source agents.** Network certification criteria are private and
   Cloudflare's status is a manual review. There is no free, automated path comparable to ACME for a
   hobbyist or small business agent. Let's Encrypt shows how much free automation mattered for HTTPS
   (clm-ati-history-009 to -011, company claims for figures).
7. **Revocation and freshness at web scale.** Most agent credentials have no status mechanism, and
   short expiry is the fallback. No project defines when a verifier must fail closed. Groundmark does,
   by level (clm-ati-proja-004).
8. **Replay protection and signed-component policy.** Web Bot Auth adds no nonce rules and Cloudflare
   does not check nonces, so the protocol leaves both to each verifier. Open verifiers exist:
   OpenBotAuth's verifier service keeps a nonce replay cache (clm-ati-proja-035),
   cloudflare/web-bot-auth exposes a replay hook (clm-ati-standards-012), and @agentidp/verify is
   published on npm (clm-ati-proja-032). What none of these defines is a shared policy for which
   components must be signed and when a nonce is required.
9. **Mandate interoperability.** AP2 and Verifiable Intent are close enough for one profile
   (notes/payments.md), but ACP allowances, SPT limits, RAR and APS delegations need a mapping before
   a merchant can read "what was this agent allowed to do" from any of them.
10. **Issuance transparency and issuer failure.** ANS is the only agent project found with a CT-style
    log of issuance (clm-ati-proja-010). Partial analogues exist: ERC-8004 registrations sit on public
    append-only blockchains (25 mainnets; permissionless, but the contracts are upgradeable by their
    owner, clm-ati-discover-014 to -016), and KYA-OS has an audit module that builds local Merkle
    checkpoints (project-comparison.json, `architecture`). DigiNotar, Symantec and Entrust show that issuers fail and must be
    distrusted in stages (clm-ati-history-012 to -016). Agent ecosystems have no such procedure.

## 5. Contribution options

### Option 1: a new protocol

- **For:** no single protocol answers all eight questions, and a clean design could.
- **Against:** fragmentation is the dominant failure. There are 402 agent-named IETF drafts
  (clm-ati-discover-001), four unrelated "Agent Identity Protocols" (clm-ati-proja-027), and many
  unadopted OAuth-for-agents drafts (clm-ati-standards-026). The working pieces exist; the standards
  stream found the chain "only as separate parts" (clm-ati-standards-035). Card networks, Cloudflare and
  the IETF have converged on RFC 9421, and a competitor would have to displace that.
- **Verdict:** not recommended. The evidence does not demand it.

### Option 2: an interoperability layer

- **For:** concrete convergence points exist. The Signature Agent Card reuses the OAuth client-metadata
  namespace used by MCP's Client ID Metadata Documents (clm-ati-standards-006). did:web and the Web Bot
  Auth directory share one trust model. UCP keys, AID records and A2A cards could all point at one
  operator document.
- **Against:** a pure mapping does not decide anything. It does not fill Q5 or Q8, and mapping
  documents age fast while drafts move (AP2 changed shape between v0.1 and v0.2,
  clm-ati-payments-001, -002).
- **Verdict:** useful as a component of option 6, not on its own.

### Option 3: a federated trust framework

- **For:** gap 2 is real, and history shows that a shared rulebook plus relying parties who can eject
  issuers is what made the Web PKI work (clm-ati-history-004, -050). The UK's statutory DVS framework is
  a working model for certifying identity providers (clm-ati-history-044 to -046).
- **Against:** a framework needs relying parties who will enforce it, and none has committed. It needs
  governance, legal footing and money. The UK framework took from Royal Assent (June 2025) to a 1.0
  framework (June 2026). A new framework run by a small research project would become one more central
  authority, which is the problem it is meant to solve.
- **Verdict:** premature as a full framework. Start with its smallest useful part: a public,
  append-only list of issuers and assessors that relying parties can choose to trust, in the
  transparency-log style already used by ANS.

### Option 4: an open certification methodology

- **For:** it addresses the only question nobody answers (Q5). It can be published as a method plus a
  credential profile (W3C VC 2.0 or SD-JWT VC with a status list), issued by many independent assessors,
  so it fits decentralised designs. Groundmark's extensible claim vocabulary, ANS's safety dimension
  and Beltic's schema are ready to consume such a claim.
- **Against:** "assessed" is hard to define for agents whose behaviour depends on models and prompts.
  AP2's threat model assumes prompt injection cannot be prevented (clm-ati-payments-004). An assessment
  can become stale after one model update. A badge risks becoming a gatekeeper that excludes
  open-source agents, and positive indicators shown to people have a poor record (EV,
  clm-ati-history-006, -049). The methodology must be machine-consumed, scoped, dated and short-lived.
- **Verdict:** recommended, scoped to the operator's controls and configuration (key custody, scope
  enforcement, logging, abuse contact, update process), not to model "safety".

### Option 5: a merchant acceptance policy standard

- **For:** it is the decision point nobody has standardised (gap 1). Relying-party enforcement drove
  HTTPS, CT and email authentication (clm-ati-history-007, -018, -026, -048). A staged policy can begin
  in a report-only mode, like DMARC's `p=none`, and tighten by action risk and volume, like Gmail's
  5,000-message threshold (clm-ati-history-026, -027). It consumes existing signals rather than
  inventing new ones, and it can require free, automated credentials so small operators are not shut
  out.
- **Against:** a policy needs adopters. Small merchants will not write policy themselves, so it must
  ship as defaults in an open verifier and in CDN or platform settings. Large relying parties may keep
  their own rules.
- **Verdict:** recommended, as a machine-readable profile with default tiers, delivered through
  option 6.

### Option 6: a reference implementation combining existing technology

- **For:** it tests whether the separate parts really compose: RFC 9421 and Web Bot Auth request
  verification, an operator document (did:web or Signature Agent Card), an owner credential over
  OpenID4VP or SD-JWT VC, a mandate (AP2 or Verifiable Intent profile), status lists, a replay cache
  and the acceptance policy. Open verifiers exist: OpenBotAuth's verifier checks signatures and keeps
  a nonce replay cache (clm-ati-proja-035), and Cloudflare's library leaves replay to a caller hook
  (clm-ati-standards-012). No open verifier was found that combines signature verification, a replay
  cache, owner credentials, mandates and status checks with an acceptance policy. OpenBotAuth is prior
  art and a possible place to contribute rather than a gap to fill from scratch. A working verifier
  is also the strongest input to standards bodies.
- **Against:** the drafts underneath it are moving, so maintenance will be continuous. A reference
  implementation can be mistaken for a product. It must stay a test vehicle, run only against the
  repository's own reference site and public sandboxes (AGENTS.md §2).
- **Verdict:** recommended, as the vehicle for options 4 and 5.

### Option 7: contributions to existing projects

- **For:** it costs least and directly reduces fragmentation. Specific openings: small-business and
  open-web use cases for Web Bot Auth and WIMSE AIMS (the AIMS draft is enterprise-centred); a
  security-assessment claim type and a delegation profile for Groundmark's planned DIF working group;
  safety signals and a second, independent registry operator for ANS; Token Status List profiles for
  AP2 and Verifiable Intent; conformance tests for Web Bot Auth verifiers including payment tags
  (notes/standards.md, notes/projA.md, notes/payments.md).
- **Against:** contributions alone do not close the cross-cutting gaps (1, 3, 4), because each project
  has scoped those out. Influence depends on sustained participation.
- **Verdict:** recommended throughout, as the route by which options 4 to 6 reach the standards.

## 6. Recommendation (ranked)

1. **Write a relying-party acceptance policy profile and an open reference verifier** (options 5 and
   6). The profile maps actions (read, quote, book, order, pay) to required signals (Q1 to Q8), with a
   report-only mode, volume tiers and fail-closed rules. The verifier composes existing standards
   only. This fills gaps 1, 7 and 8 and tests whether gaps 2 to 5 can be closed with existing parts.
   It does not start from nothing: it should compose with, and where possible contribute to, existing
   open verifiers (OpenBotAuth) and check its policy format against the IETF AIPREF work and the new
   Web Bot Auth individual drafts before claiming a gap (clm-ati-proja-035, clm-ati-standards-036).
2. **Publish an open security-assessment methodology and attestation profile** (option 4). Cover
   operator controls, not model safety. Make the attestation short-lived, scoped, issued by many
   assessors and revocable through a status list. This fills gap 3.
3. **Contribute to existing efforts** (option 7). Bring use cases to Web Bot Auth and WIMSE, the claim
   types to Groundmark at DIF and to ANS, and status-list profiles to AP2 and Verifiable Intent.
   Groundmark is a risky partner for now: its repository was created on 22 November 2026, eight days
   before measurement, with 1 star and draft -01. AP2 and Verifiable Intent have had no default-branch
   commits since April 2026, so contributions there may find no one to review them.
4. **Define a minimal accountability and owner-verification credential profile** (part of options 4 and
   6). This is a "responsible party" claim with contact, terms and selectively disclosed owner
   verification, using SD-JWT VC or VC 2.0 (gaps 4 and 5).
5. **Publish a transparency-logged list of issuers and assessors** as the seed of federation
   (option 3, minimal form). Defer a full trust framework until relying parties commit (gaps 2 and 10).
   Reuse existing log designs (ANS's Merkle log with SCITT receipts, RFC 9162) and treat ERC-8004's
   on-chain registries and KYA-OS's audit checkpoints as inputs to compare against, not as absent.
6. **Keep the interoperability mapping inside the verifier's adapters** (option 2). Publish it only as
   documentation of what the verifier accepts (gap 9).
7. **Do not design a new identity or signing protocol** (option 1).

The design stage should test one hypothesis above all: that a site can answer all eight questions for
a stranger agent using only existing standards, plus a policy profile and two credential profiles
(assessment, accountability). If it cannot, the failure will show which new mechanism is genuinely
needed.

## 7. Evidence against this recommendation

- The "nothing exists" premises are weaker than first written. An internal research review on
  30 November 2026 found open verifiers with replay caches (OpenBotAuth), partial transparency logs
  (ERC-8004, KYA-OS) and adjacent IETF work not examined (AIPREF and two new Web Bot Auth individual
  drafts). Recommendations 1 and 5 therefore rest on narrower grounds: the combination is missing,
  not the parts.

- Payment networks may keep their own registries and criteria regardless of any open profile. The
  network-centred model is already in production (clm-ati-payments-015).
- Cloudflare's single-provider allowlist works today for most sites behind it (clm-ati-standards-010).
  Small merchants may never need more than their CDN's default.
- DNSSEC shows that a technically sound, open design can stall for twenty years without a forcing
  function (clm-ati-history-021). An open policy profile has no forcing function of its own.
- The analogies to the Web PKI, email and payments are hypotheses (clm-ati-history-048, -049), not
  evidence that agents will follow the same path.

## 8. Key sources

- Web Bot Auth charter: https://datatracker.ietf.org/wg/webbotauth/about/ (src-ati-standards-dt-webbotauth-charter)
- Web Bot Auth protocol draft -01: https://www.ietf.org/archive/id/draft-ietf-webbotauth-httpsig-protocol-01.txt (src-ati-standards-draft-webbotauth-protocol-01)
- Cloudflare Web Bot Auth docs: https://developers.cloudflare.com/bots/reference/bot-verification/web-bot-auth/ (src-ati-standards-cf-wba-docs)
- draft-ietf-wimse-aims-01: https://www.ietf.org/archive/id/draft-ietf-wimse-aims-01.txt (src-ati-standards-draft-wimse-aims-01)
- MCP Enterprise-Managed Authorization: https://modelcontextprotocol.io/extensions/auth/enterprise-managed-authorization (src-ati-discover-mcp-ema)
- Mastercard agentic commerce guide: https://developer.mastercard.com/merchant-cloud/documentation/tutorials-and-guides/agentic-commerce-guide/21/index.md (src-ati-payments-mastercard-level1-guide)
- AP2 v0.2 specification: https://github.com/google-agentic-commerce/AP2/blob/main/docs/ap2/specification.md (src-ati-payments-ap2-spec-v02)
- Verifiable Intent: https://github.com/agent-intent/verifiable-intent (src-ati-payments-vi-repo)
- KYA-OS: https://github.com/decentralized-identity/kya-os-mcp (src-ati-discover-kya-os-repo)
- Groundmark core draft: https://datatracker.ietf.org/doc/draft-noss-jeftovic-groundmark-core/ (src-ati-proja-groundmark-core-draft)
- ANS reference implementation: https://github.com/agentnameservice/ans (src-ati-proja-ans-repo)
- Beltic SDKs: https://www.npmjs.com/org/belticlabs (src-ati-projb-beltic-npm)
- W3C Bitstring Status List: https://www.w3.org/TR/vc-bitstring-status-list/ (src-ati-standards-w3c-bsl)
- SD-JWT, RFC 9901: https://www.rfc-editor.org/rfc/rfc9901.txt (src-ati-standards-rfc9901)
- IETF agent drafts listing: https://datatracker.ietf.org/api/v1/doc/document/?name__contains=agent&type=draft&limit=200&format=json (src-ati-discover-ietf-agent-drafts-api)
