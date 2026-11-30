# Potential collaborators and projects to contribute to

**Status: Draft 0.1 — for discussion.** As of 30 November 2026.

**Nobody listed here has been contacted, and nobody has agreed to anything.** This is a list of places
where the evidence suggests a contribution from this project could be useful, with the contribution we
would offer and the evidence behind it. Being listed says nothing about a project's view of this work.
Claim ids refer to [../sources/registry.json](../sources/registry.json); figures are as measured on
30 November 2026. Draft first messages, none sent, are in [outreach-drafts.md](outreach-drafts.md).

Priority reflects fit and the chance that someone is there to review a contribution, not the
importance of the project.

## Standards venues

| Venue | Concrete contribution | Evidence | Caveats |
|---|---|---|---|
| **IETF Web Bot Auth WG** ([charter](https://datatracker.ietf.org/wg/webbotauth/about/)) | Small-business origin use cases (verifying agents without a CDN); a proposal for mandatory signed components (`@method`, `@authority`, `@path`, `content-digest`) and nonce rules for payment actions; interoperability results from the prototype; discussion of a merchant acceptance policy next to the verification-outcome draft | Charter scopes out end-user authentication and intent (clm-ati-standards-001); draft -01 adds no nonce rules (clm-ati-standards-004); Visa's sample signs only `@authority` and `@path` (clm-ati-payments-009); new individual drafts on capacity and verification outcome (clm-ati-standards-036) | Priority high. Read the two new individual drafts and AIPREF first; the WG is behind its milestone (clm-ati-standards-002) and may not want scope growth |
| **IETF WIMSE WG**, `draft-ietf-wimse-aims` ([Datatracker](https://datatracker.ietf.org/doc/draft-ietf-wimse-aims/)) | Comments on the open-web and cross-organisation gap: agents meeting merchants with no shared identity provider | AIMS is the adopted best-practice document and applies existing standards without new protocols (clm-ati-discover-002, clm-ati-standards-016) | Priority medium. The document is enterprise-centred by design; the gap may be judged out of scope |
| **IETF OAuth WG** (SD-JWT VC, Token Status List) | Implementation feedback from the prototype: holder binding through a request signature, protected claims that must not be selectively disclosable, status-token expiry handling | SD-JWT VC in IESG evaluation and Token Status List in the RFC Editor queue (clm-ati-standards-034); review findings S-7 and S-12 | Priority medium. Feedback only; both drafts are late-stage |
| **OpenID Foundation AI Identity Management Community Group** ([page](https://openid.net/cg/artificial-intelligence-identity-management-community-group/)) | Small-business and open-web use cases; the 75-entry gap analysis | Its whitepaper is the main industry gap analysis; the CG cannot write specifications itself (clm-ati-standards-030) | Priority medium. Participation agreement required |
| **OpenID Foundation AAuth WG** ([page](https://openid.net/wg/aauth/)) | Comparison of AAuth's signed-request model with Web Bot Auth plus OATP credentials | WG formed, first meeting scheduled 30 November 2026 (clm-ati-discover-009); every AAuth request is signed (clm-ati-discover-010) | Priority low until the WG's scope is clear |
| **DIF Trusted AI Agents WG** | Assessment and accountability claim types; a mapping between KYA-OS's Responsible Party and OATP's `accountable_party` | KYA-OS was donated to DIF and roots every chain at an accountable party (clm-ati-discover-020, -022); Groundmark says it is moving to DIF (clm-ati-projA-001) | Priority medium. DIF membership may be needed for substantial contribution; KYA-OS's "ratified" status is only self-stated (clm-ati-discover-021) |
| **W3C Verifiable Credentials WG** | A VC 2.0 plus Bitstring Status List encoding of the four OATP credential profiles (open issue OI-5) | VC 2.0 and Bitstring Status List are Recommendations (clm-ati-standards-032) | Priority low. Only useful once the profiles are stable |
| **OWASP GenAI Security Project** | Controls C1 to C10 and the level 3 injection test suite for review; the suite is not yet written (OI-6) | ANS began as an OWASP GenAI Security Project paper (clm-ati-projA-006) | Priority medium once the suite exists |
| **FIDO Alliance** | A question rather than a contribution: can passkey-style, hardware-backed keys sign Mode B delegations and protect operator keys (controls C1, C3)? | Platform passkey commitments (clm-ati-history-040) | Priority low. No agent-specific FIDO work was researched |

## Open-source projects

| Project | Concrete contribution | Evidence | Caveats |
|---|---|---|---|
| **cloudflare/web-bot-auth** ([repo](https://github.com/cloudflare/web-bot-auth)) | A replay-cache helper for the existing `validate` hook and an origin-side policy example that does not need a CDN | Verifier leaves replay to a caller hook (clm-ati-standards-012); widely downloaded library, though downloads include CI (clm-ati-standards-011) | Priority high. Company-maintained; contribution terms not checked |
| **OpenBotAuth** ([repo](https://github.com/OpenBotAuth/openbotauth)) | Policy-driven decisions (which components, when a nonce, per action) on top of its existing verifier and replay cache | Verifier with a Redis nonce replay cache (clm-ati-projA-035); Web Bot Auth registry and origin verifier (clm-ati-projA-019) | Priority medium. Low activity, fewer than ten WordPress installs, and a certificate mismatch on its site on 30 November 2026 (clm-ati-projA-020, -021); treat as prior art first |
| **Agent Name Service** ([repo](https://github.com/agentnameservice/ans)) | A delegation profile (explicitly out of scope today); an assessment attestation as a signal for its "safety" dimension; a second, non-GoDaddy registry to test multi-registry federation | Merkle transparency log with SCITT receipts (clm-ati-projA-010); delegation out of scope (clm-ati-projA-011); safety scores 0 in v1 (clm-ati-projA-034); one registry, GoDaddy (clm-ati-projA-012) | Priority medium. GoDaddy holds three of five TSC seats (clm-ati-projA-009) |
| **Groundmark** ([repo](https://github.com/Groundmark/groundmark-protocol)) | A security-assessment claim type and a delegation profile for its attestation levels | DNS-anchored keys, RFC 9421, attestation levels 0 to 3, fail-closed rules by level (clm-ati-projA-002 to -004) | Priority low for now. Repository created 22 November 2026 with one star when measured; individual draft; no deployment found (clm-ati-projA-001, -005) |
| **KYA-OS** ([repo](https://github.com/decentralized-identity/kya-os-mcp)) | Cross-test its Responsible Party and StatusList revocation against OATP's verifier; propose a shared accountability claim | Active code and an explicit accountability model (clm-ati-discover-022, -023) | 610 of 625 recent commits from one account (clm-ati-discover-038) |
| **AP2** ([repo](https://github.com/google-agentic-commerce/AP2)) | A status-list (revocation) profile for Checkout and Payment Mandates; test vectors | v0.2 defines no revocation (clm-ati-payments-005); SD-JWT mandates bound to the agent key (clm-ati-payments-002) | No default-branch commits since 1 September 2026 (clm-ati-payments-006); may find no reviewer |
| **Verifiable Intent** ([repo](https://github.com/agent-intent/verifiable-intent)) | The same status-list profile; alignment with AP2 v0.2 since both use SD-JWT key-binding chains | No credential-layer revocation; Token Status List named as a future option (clm-ati-payments-021) | Last push 20 April 2026 when measured |
| **Universal Commerce Protocol** ([repo](https://github.com/Universal-Commerce-Protocol/ucp)) | Interoperability tests between its RFC 9421 keys at `/.well-known/ucp`, its AP2 extension and an OATP verifier | clm-ati-payments-041 | Priority medium |
| **Agentic Commerce Protocol** ([repo](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol)) | An optional RFC 9421 / Web Bot Auth profile for agent-to-merchant calls; revocation for delegated payment tokens | Bearer API key, optional signing, no RFC 9421 reference (clm-ati-payments-024); allowance-limited tokens (clm-ati-payments-023) | Production status disputed (clm-ati-payments-047); main branch quiet since July 2026 |
| **x402** ([repo](https://github.com/x402-foundation/x402)) | A mapping from wallet identity to a Web Bot Auth operator key; a mandate extension carrying AP2 or Verifiable Intent chains | Identity beyond the wallet is optional (clm-ati-payments-031); active, foundation-governed, audited (clm-ati-payments-028 to -030) | Payment proofs are on-chain; scope fit uncertain |
| **AGNTCY Identity** ([repo](https://github.com/agntcy/identity)) | Badge verification from a third-party verifier; owner and assessment credentials as additional badges | Marks issuers unverified unless proven by a supported IdP; checks revocation (clm-ati-discover-018, -019) | No verified production use |
| **SPIFFE / SPIRE** ([repo](https://github.com/spiffe/spire)) | A bridge: WIT-SVID identities inside an operator, signing outbound requests with RFC 9421 for Web Bot Auth verifiers | Experimental WIT-SVIDs in 1.16.0 (clm-ati-standards-018) | Inside-operator only by design |
| **Agent Passport System** ([repo](https://github.com/agent-passport-system/agent-passport-system)) | Reuse of its delegation conformance vectors to test OATP's `oatp_commerce` evaluation | Delegations with scope, depth, expiry and spend limits (clm-ati-projB-017) | Self-asserted principals (clm-ati-projB-018); 372 of 406 recent commits from one account (clm-ati-projB-030) |
| **Highflame ZeroID** and **Zalando Agentic Identity Broker** | RFC 8693 delegation interoperability tests between the two, and with an open-web verifier | ZeroID cascading revocation (clm-ati-projB-007); broker token exchange (clm-ati-projB-022) | Enterprise-focused; Zalando's production use is its own statement (clm-ati-projB-023) |

## Payment and industry programmes (ask, not contribute)

| Programme | What we would ask for | Evidence |
|---|---|---|
| Visa Trusted Agent Protocol ([repo](https://github.com/visa/trusted-agent-protocol)) | Coverage of method and body digest in signatures; whether an open conformance test suite for TAP-tagged signatures would be welcome | Sample signs only `@authority` and `@path`; proxy does not enforce tags; proprietary terms (clm-ati-payments-009 to -011) |
| Mastercard Agent Pay | Public certification criteria and a machine-readable directory format, so open verifiers can map scheme keys to an assurance level (OI-10) | Criteria not public (clm-ati-payments-015) |
| UK digital verification services framework (OfDIA) | Whether the statutory register could be published in a signed, machine-readable form usable as a trust-list input | Public register of certified providers (clm-ati-history-045, -046) |

## Not recommended as collaborators now

- **Projects with unsigned tokens, expired drafts or no activity** (for example the inactive "Agent
  Identity Protocol" implementation, clm-ati-projA-025, -026): useful for comparison only.
- **Repositories with anomalous star or fork counts** relative to their activity
  (clm-ati-discover-029, -037): not evidence of a community to work with.
- **Vendors with announcements only** (Trulioo, Prove, Indicio's agent features; clm-ati-discover-030,
  -031, -034): revisit when documentation is public.
