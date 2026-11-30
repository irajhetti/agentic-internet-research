# Agent trust infrastructure: competitive landscape

As of 30 November 2026. Data: [`project-comparison.json`](project-comparison.json) (75 de-duplicated
entries). Evidence: `sources/*.json` (ids `src-ati-*`, claims `clm-ati-*`). Stream notes: `notes/`.
History: [`historical-analysis.md`](historical-analysis.md).

## How to read this

- **Scope.** Projects, standards and programmes that help answer eight questions about an autonomous
  agent: (Q1) who is this agent, (Q2) who operates it, (Q3) is the owner verified, (Q4) what authority
  was delegated, (Q5) has it been security-assessed, (Q6) is the request cryptographically genuine,
  (Q7) are its credentials valid, (Q8) who is accountable.
- **Answers** are Y (a mechanism exists), P (partial), N (not addressed) or ? (unknown). They describe
  what the specification or code provides, not what deployments do. Where two research streams
  disagreed, the lower value is kept (four merged entries; see `merged_records` in the JSON).
- **GitHub figures** were measured on 30 November 2026 with the authenticated GitHub API and re-measured
  by a second agent; all matched. Stars are not adoption evidence: several "agent identity"
  repositories have star or fork counts far out of line with their activity
  (clm-ati-discover-037, clm-ati-discover-029).
- **Maturity** is a synthesis label (see `fields.maturity` in the JSON). "Production" often rests on a
  company claim; the table marks those, and the JSON's `production_adoption` field gives the
  evidence. Labels were revised on 30 November 2026 after an internal research review: ACP, UCP and
  Zalando moved to limited production, cloudflare/web-bot-auth to early open source, and four entries
  were marked stalled.
- **Superlatives** ("most", "best", "closest") are the authors' judgement against the named
  alternatives, not measurements, unless a claim id says otherwise.
- **Limits.** A shared web-search budget ran out in several streams. Some vendor pages returned HTTP 403
  and were not bypassed. Items affected are listed under "Not found or not verified" below.
- **Conflict of interest.** This project is affiliated with Codemind Ltd, a UK website company. No
  project here is a Codemind product, and nothing below is a recommendation to buy anything.

## The landscape in seven points

1. **Card networks, Cloudflare and the IETF have converged on RFC 9421 for request signing.** HTTP
   Message Signatures underlie IETF Web Bot Auth, Cloudflare's verification, Visa's Trusted Agent
   Protocol, Mastercard Agent Pay, Groundmark, OpenBotAuth, UCP and Beltic's verifier
   (clm-ati-payments-008, clm-ati-payments-014, clm-ati-proja-002, clm-ati-payments-041,
   clm-ati-projb-026). It is not universal: ACP identifies the platform with a bearer API key and HMAC
   webhooks (clm-ati-payments-024), ANS uses mTLS or DPoP (clm-ati-proja-011), Forter TACP uses JWS and
   JWE (clm-ati-payments-040), and x402 authorises payment with EIP-3009 wallet signatures
   (clm-ati-payments-031).
2. **Every live verifier of agent *identity* found relies on one operator's registry or review.**
   Cloudflare grants Verified status by manual review (clm-ati-standards-010); Visa and Mastercard
   keep their own key directories and certification with unpublished criteria (clm-ati-payments-015);
   GoDaddy is the only ANS registry (clm-ati-proja-012); OpenA2A says it runs the only trust authority
   under its specs (clm-ati-projb-015). Counter-examples exist outside identity verification as such:
   ERC-8004 registration is permissionless (clm-ati-discover-015), ID-JAGs are issued and accepted by
   several independent identity providers (clm-ati-discover-007). (Whether x402 has several
   independent facilitators was raised in review but is not in the evidence registry, so it is not
   claimed here.)
3. **Delegation is solved many times, incompatibly.** RFC 8693, RAR, ID-JAG, AP2 and Verifiable Intent
   mandates, ACP allowances, Stripe SPT limits, APS and ZeroID chains each carry scope, with no shared
   vocabulary (notes/payments.md; clm-ati-payments-002, -019, -023, -026).
4. **Nobody answers "has it been security-assessed?".** No entry of 75 scores Y on Q5. The nearest
   hooks are unfilled schema fields (Beltic safety scores, NANDA AgentFacts, ERC-8004's undeployed
   Validation Registry, ANS's trust-discovery "safety" dimension, which scores 0 in v1)
   (clm-ati-projb-027, clm-ati-discover-014, clm-ati-proja-034).
5. **Owner verification exists outside the agent world.** OpenID4VP, SD-JWT, W3C VC 2.0, ISO mDL and
   NIST SP 800-63-4 can prove a person or business (clm-ati-standards-031 to -034). *Hypothesis, not
   verified:* no published standard binds such a proof to an agent's signed request
   (clm-ati-standards-035, marked unverified). A non-standard counter-example is Skyfire's KYAPay, an
   individual draft that puts claims about a KYC-verified human in an issuer-signed token that may be
   sender-constrained to the presenter's key with `cnf` (clm-ati-payments-033).
6. **Two camps rarely meet.** Enterprise work (WIMSE AIMS, ID-JAG, Entra, Keycard, ZeroID, Zalando)
   treats agents as workloads acting for a logged-in employee. Open-web and decentralised work (KYA-OS,
   AGNTCY, ERC-8004, Groundmark, ANS) targets strangers meeting strangers. Payments sits between, with
   network-run trust (notes/discover.md, finding 1).
7. **Fragmentation is extreme.** The IETF Datatracker listed 402 drafts with "agent" in the name on
   30 November 2026 (clm-ati-discover-001), and at least four unrelated projects call themselves
   "Agent Identity Protocol" (clm-ati-proja-027).

## Summary table

Q1 who is the agent, Q2 who operates it, Q3 owner verified, Q4 delegated authority, Q5 security
assessed, Q6 request genuine, Q7 credentials valid, Q8 accountability. Stars are for the main
repository where one exists; † marks a count that belongs to a general-purpose parent repository
(a toolkit, examples, or a whole specification), not to the named product. "(company claim)" marks a
`production` label that rests only on the vendor's or project's own statement. "Stalled" marks an
`early-open-source` entry with no default-branch commits in the 90 days to 30 November 2026.

| Project | Stars | Licence | Maturity | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Web request signing** | | | | | | | | | | | |
| AAuth | 145 | IETF Trust | standard-individual-draft | Y | P | N | Y | N | Y | Y | P |
| Akamai agent / Web Bot Auth verification | n/a | unknown | not-found | ? | ? | ? | ? | ? | ? | ? | ? |
| Cloudflare Verified Bots / Signed Agents | n/a | proprietary | production (company claim) | P | Y | P | N | N | Y | P | P |
| cloudflare/web-bot-auth | 194 | Apache-2.0 | early-open-source | P | P | N | N | N | Y | P | N |
| Fastly agent / Web Bot Auth verification | n/a | unknown | not-found | ? | ? | ? | ? | ? | ? | ? | ? |
| IETF Web Bot Auth working group | 11 | IETF Trust | standard-wg-draft | P | P | N | N | N | Y | P | P |
| OpenBotAuth | 7 | Apache-2.0 | early-open-source | P | P | N | N | N | Y | P | N |
| RFC 9421 HTTP Message Signatures | n/a | IETF Trust | published-standard | N | N | N | N | N | Y | N | N |
| **Workload identity and OAuth delegation** | | | | | | | | | | | |
| Grant Negotiation and Authorization Protocol | 160 | IETF Trust | published-standard | P | N | N | Y | N | Y | P | P |
| IETF WIMSE | 11 | IETF Trust | standard-wg-draft | Y | P | N | N | N | Y | P | P |
| AI Identity Management System | 24 | IETF Trust | standard-wg-draft | Y | P | N | Y | N | Y | P | P |
| Model Context Protocol authorisation | 9796† | MIT to Apache-2.0 | published-standard | P | P | P | Y | N | N | P | P |
| OAuth 2.1 Authorization Framework | 112 | IETF Trust | standard-wg-draft | P | N | N | Y | N | N | P | N |
| Individual OAuth drafts for AI agents | n/a | IETF Trust | standard-individual-draft | P | P | N | Y | N | N | P | P |
| Identity Assertion JWT Authorization Grant | 10 | IETF Trust | standard-wg-draft | P | P | P | Y | N | N | P | P |
| OAuth 2.0 Rich Authorization Requests | n/a | IETF Trust | published-standard | N | N | N | Y | N | N | P | P |
| OAuth 2.0 Token Exchange | n/a | IETF Trust | published-standard | P | N | N | Y | N | N | P | P |
| OAuth Transaction Tokens | 17 | IETF Trust | standard-wg-draft | P | P | N | Y | N | P | P | Y |
| SPIFFE | 1916 | Apache-2.0 | published-standard | Y | P | N | N | N | Y | P | P |
| SPIRE | 2644 | Apache-2.0 | production | Y | P | N | N | P | Y | Y | P |
| **Credential and VC ecosystems** | | | | | | | | | | | |
| AGNTCY Identity | 110 | Apache-2.0 | early-open-source | Y | Y | P | P | N | P | Y | P |
| Billions Network Know Your Agent / Verified Agen | 752 | none declared | early-open-source, stalled | Y | P | Y | N | N | P | P | P |
| C2PA Content Credentials | 458 | C2PA spec | published-standard | N | P | P | N | N | N | Y | P |
| did:web DID method | 51 | W3C | standard-individual-draft | P | P | N | N | N | P | P | P |
| Indicio Proven | n/a | proprietary | announced | N | ? | P | N | ? | ? | P | ? |
| ISO/IEC 18013-5 mobile driving licence | n/a | ISO (paid) | published-standard | N | N | Y | N | N | N | ? | N |
| KYA-OS | 33 | MIT | early-open-source | Y | P | P | Y | N | Y | Y | Y |
| NIST SP 800-63-4 Digital Identity Guidelines | n/a | US Gov | published-standard | N | N | Y | N | N | N | P | P |
| OpenID Shared Signals Framework 1.0 and CAEP 1.0 | 82 | OIDF IPR | published-standard | N | N | N | N | N | N | Y | P |
| OpenID for Verifiable Credentials | 118 | OIDF IPR | published-standard | P | P | Y | P | N | P | Y | P |
| Selective Disclosure for JWTs | 63 | IETF Trust | published-standard | P | P | P | P | P | P | Y | P |
| W3C Bitstring Status List v1.0 | 27 | W3C | published-standard | N | N | N | N | N | N | Y | N |
| W3C Decentralized Identifiers | 480 | W3C | published-standard | P | N | N | P | N | P | P | N |
| W3C Verifiable Credentials Data Model v2.0 | 376 | W3C | published-standard | P | P | P | P | P | N | Y | P |
| World AgentKit | 25 | MIT | inactive-or-deprecated | P | P | Y | N | N | P | P | P |
| **Payment-network agent programmes** | | | | | | | | | | | |
| Adyen Agentic | n/a | proprietary | announced | ? | ? | ? | ? | ? | ? | ? | ? |
| Agentic Commerce Protocol | 1612 | Apache-2.0 | limited-production (disputed) | P | Y | P | Y | ? | P | Y | P |
| American Express agentic commerce | n/a | proprietary | announced | ? | ? | ? | ? | ? | ? | ? | P |
| Forter Trusted Agentic Commerce Protocol | 180 | MIT | early-open-source, stalled | Y | P | N | N | N | Y | P | P |
| Agent Payments Protocol | 3288 | Apache-2.0 | early-open-source, stalled | P | P | P | Y | N | P | P | Y |
| Mastercard Agent Pay | n/a | proprietary | production (company claim) | Y | P | P | P | P | P | Y | P |
| Mastercard Agent Pay Acceptance Framework | n/a | unknown | not-found | ? | ? | ? | ? | ? | ? | ? | ? |
| PayPal agentic services | 201† | Apache-2.0 kit; service proprietary | limited-production | N | P | P | P | ? | ? | Y | P |
| Skyfire KYAPay / Know Your Agent | 13 | CSL 1.0 spec; MIT code | standard-individual-draft | Y | Y | Y | P | ? | P | P | P |
| Stripe Shared Payment Tokens | 2102† | proprietary | limited-production | P | P | P | Y | ? | ? | Y | P |
| Universal Commerce Protocol | 3532 | Apache-2.0 | limited-production | P | P | P | P | N | Y | P | P |
| Verifiable Intent | 107 | Apache-2.0 | early-open-source, stalled | P | N | Y | Y | N | P | P | P |
| Visa Intelligent Commerce | 49† | proprietary | limited-production | P | Y | Y | Y | P | P | Y | P |
| Visa Trusted Agent Protocol | 227 | proprietary | limited-production | Y | P | P | N | ? | P | P | P |
| Worldpay | n/a | proprietary | announced | ? | ? | ? | ? | ? | ? | ? | ? |
| x402 | 6844 | Apache-2.0 | production (company claim) | P | N | N | P | N | Y | Y | P |
| **Enterprise agent IAM and KYA vendors** | | | | | | | | | | | |
| Beltic | n/a | proprietary | limited-production | Y | Y | P | P | P | Y | P | P |
| Highflame ZeroID | 215 | Apache-2.0 | early-open-source | Y | P | P | Y | P | P | Y | P |
| Keycard | 4 | MIT | commercial-availability-unverified | P | P | N | Y | N | P | Y | P |
| Microsoft Entra Agent ID | n/a | proprietary | production (company claim) | Y | Y | P | Y | P | P | Y | Y |
| Prove Verified Agent | n/a | proprietary | announced | ? | ? | ? | ? | ? | ? | ? | ? |
| Trulioo Know Your Agent / Digital Agent Passport | n/a | proprietary | announced | ? | ? | ? | ? | ? | ? | ? | ? |
| Zalando Agentic Identity Broker | 82 | MIT | limited-production (company claim) | P | P | P | Y | N | P | Y | P |
| **Naming and discovery** | | | | | | | | | | | |
| A2A Agent Cards and Agent Card signing | 26753† | Apache-2.0 | published-standard | P | P | N | N | N | N | N | N |
| Agent Name Service | 60 | Apache-2.0 | limited-production | Y | P | P | N | N | Y | Y | P |
| Agent Identity & Discovery | 48 | MIT/Apache-2.0 | early-open-source | P | P | N | N | N | P | N | P |
| ERC-8004 Trustless Agents | 244 | none (contracts) | limited-production | Y | P | N | N | P | N | P | P |
| Project NANDA | 11 | Apache-2.0 | early-open-source | P | Y | P | N | P | N | N | P |
| **Early-stage open projects** | | | | | | | | | | | |
| Agent Identity Protocol | 39 | Apache-2.0 | inactive-or-deprecated | P | N | N | Y | N | N | P | P |
| OpenA2A Agent Identity Protocol | 3 | Apache-2.0 | prototype | ? | ? | ? | ? | ? | ? | ? | ? |
| Agent Identity Protocol | 8 | Apache-2.0 | prototype | Y | ? | N | Y | N | P | P | P |
| Agent Passport System | 154 | Apache-2.0 | early-open-source | Y | P | N | Y | P | P | Y | P |
| AgentIDP | 0 | Apache-2.0 | limited-production | Y | P | P | Y | N | P | P | P |
| Alien Agent ID | 40 | MIT | limited-production | Y | P | Y | P | N | Y | P | P |
| Creduent Protocol | 7 | Apache-2.0 | early-open-source | Y | P | P | P | ? | P | P | N |
| Groundmark | 1 | none declared | prototype | Y | P | P | N | N | Y | P | P |
| OpenA2A AIM | 70 | Apache-2.0 | early-open-source | Y | P | P | P | P | P | Y | P |
| **Government and research programmes** | | | | | | | | | | | |
| NIST AI Agent Standards Initiative | n/a | US Gov | programme | ? | ? | ? | ? | ? | ? | ? | ? |
| NIST NCCoE: Accelerating the Adoption of Softwar | n/a | US Gov | programme | ? | ? | ? | ? | ? | ? | ? | ? |
| OpenID Foundation AI Identity Management Communi | n/a | n/a | programme | ? | ? | ? | P | ? | ? | ? | ? |

† Parent repository: Stripe SPT is `stripe/ai` (a general toolkit), Visa Intelligent Commerce is
`visa/ai` (examples only), PayPal is `paypal/agent-toolkit` (no identity features,
clm-ati-payments-037), MCP authorisation is the whole MCP specification repository and A2A Agent
Cards the whole A2A repository. These counts say nothing about the named feature.

## Per-category evidence

### Web request signing

**IETF Web Bot Auth** signs each request with RFC 9421, a `Signature-Agent` header and a JWKS key
directory at a well-known URI, with `tag="web-bot-auth"` (clm-ati-standards-003). Its charter rules
out end-user authentication, intent vocabularies and reputation (clm-ati-standards-001), so by design
it identifies the operator's key, not the human or the mandate. The WG draft was only at -01 on
29 October 2026, past a 30 April 2026 IESG milestone (clm-ati-standards-002), and it adds no nonce
rules, leaving replay to verifiers (clm-ati-standards-004).
[Charter](https://datatracker.ietf.org/wg/webbotauth/about/) (src-ati-standards-dt-webbotauth-charter).

**cloudflare/web-bot-auth** (194 stars, Apache-2.0) is the reference library; its npm package recorded
about 1.0m downloads in 30 days, which counts CI and mirrors, not deployments (clm-ati-standards-011).
Its verifier leaves replay detection to a caller hook (clm-ati-standards-012).
**Cloudflare Verified Bots / signed agents** is probably the most widely used Web Bot Auth
verifier, given Cloudflare's position in front of many sites, but no measurement of verifier use was
found, so this is the authors' judgement. Status follows a
dashboard submission and Cloudflare's review and can be withdrawn by Cloudflare
(clm-ati-standards-010, company claim); Cloudflare says it does not check nonces and recommends short
expiry instead (clm-ati-standards-005).

**OpenBotAuth** (7 stars, Apache-2.0) is an open registry plus origin verifier for Web Bot Auth. Its
verifier service checks signatures and keeps a nonce replay cache (`nonce-manager.ts`, with a replay
test; read in a shallow clone, nothing run), so an open verifier for small sites does exist as prior
art. Owner identity is a GitHub login; the WordPress plugin reported fewer than ten active installs, and the
project domain served a certificate for an unrelated host on 30 November 2026 (clm-ati-proja-019 to
-021).

**AAuth** (145 stars) gives each agent an `aauth:local@domain` identifier bound to a key and signs every
request, so no credential is a bearer token (clm-ati-discover-010). It is an individual IETF draft; an
OpenID Foundation working group was due to meet for the first time on 30 November 2026
(clm-ati-discover-009). No production use was found.

### Workload identity and OAuth delegation

**WIMSE and draft-ietf-wimse-aims** are the IETF's consolidation point for agents inside
organisations: one WIMSE identifier per agent (possibly a SPIFFE ID), short-lived key-bound
credentials, and no new protocols (clm-ati-standards-014 to -016). Authors come from Defakto, AWS,
Zscaler, Ping, OpenAI and Okta (clm-ati-discover-003). **SPIFFE/SPIRE** supplies the mature
implementation: SPIRE is CNCF-graduated, was audited by Cure53 in 2021 and added experimental
WIT-SVIDs in 1.16.0 on 5 November 2026 (clm-ati-standards-018, -020). It relies on short lifetimes,
not CRL/OCSP (clm-ati-standards-019).

**OAuth building blocks** carry delegation: RFC 8693 token exchange with `act` chains, RFC 9396 RAR,
Transaction Tokens (awaiting write-up, intra-domain only, clm-ati-standards-021) and OAuth 2.1 (still a
draft, yet pinned by MCP, clm-ati-standards-022). Individual "OAuth for agents" drafts are numerous and
unadopted (clm-ati-standards-026). **ID-JAG / Cross App Access** is the agent-specific delegation
grant with the most independent implementers found (RFC 8693 token exchange, on which it builds, is
also implemented by Keycard, ZeroID and Zalando): MCP's documentation lists Okta, PingFederate, Descope, Athenz, Janssen and
ThunderID as issuing and accepting ID-JAGs (clm-ati-discover-007), but Okta itself scopes it to agents
acting for a signed-in user (clm-ati-discover-008). **MCP authorisation** is optional, identifies
client software rather than an agent instance, and uses ID-JAG in its enterprise extension
(clm-ati-standards-023, -024). **GNAP** (RFC 9635) has no agent deployment found.

### Credential and VC ecosystems

The standards are final: W3C VC 2.0 and Bitstring Status List (May 2025), DID Core 1.0, SD-JWT
(RFC 9901), OpenID4VP/VCI and SSF/CAEP 1.0 (clm-ati-standards-031 to -034). did:web remains an
unofficial CCG draft. None defines how an agent's request binds to a credential (clm-ati-standards-035,
a hypothesis marked unverified).

**KYA-OS** (formerly MCP-I, donated by Vouched to DIF in March 2026) roots every delegation chain at an
accountable "Responsible Party" DID and uses VCs plus StatusList revocation (clm-ati-discover-020,
-022). It is one of four entries scoring Y on accountability (with Entra, AP2 and Transaction Tokens), and the only open project that names an accountable party at the root of every chain. Activity is
high (625 commits in 90 days; 44,624 npm downloads in a month, clm-ati-discover-023), but 610 of those
625 commits came from one account, 14 from dependabot and 1 from another account
(clm-ati-discover-038), so it carries the same single-maintainer risk as Agent Passport System and
OpenA2A AIM below. Its "ratified DIF standard" status is stated only in its own spec
(clm-ati-discover-021).

**AGNTCY Identity** (LF Projects; TSC includes Cisco, Dell, Google, Oracle, Red Hat) issues VC "badges"
and marks issuers unverified unless their registration proof comes from a supported IdP
(clm-ati-discover-017, -018). Its supply-chain hygiene is strong (CodeQL, Scorecard, SLSA
provenance), comparable to Zalando's broker (CodeQL, Scorecard, fuzzing, osv-scanner) and, for
independent review, behind SPIRE's Cure53 audit; it has no verified production.

**World AgentKit** bound agents to World ID proof of personhood through x402; its repository was
deprecated and archived on 20 October 2026, seven months after the beta (clm-ati-discover-025, -026).
**Billions Network** (US$30m disclosed in August 2025, clm-ati-discover-028) links an iden3 DID to a
verified unique human; its repository shows 752 stars, 6,565 forks and 3 contributors, which is not
read as adoption (clm-ati-discover-029). **Indicio Proven** issues credentials to humans; agent
credentials are roadmap (clm-ati-discover-034).

### Payment-network agent programmes

**Visa TAP** and **Mastercard Agent Pay** use Web Bot Auth with their own tags and key directories
(clm-ati-payments-013, -014). Trust means "the network certified this agent", under criteria that are
not public (clm-ati-payments-015). Visa's TAP repository is a sample under proprietary terms: two
contributors, no tests, it signs only `@authority` and `@path`, and its proxy never enforces the tag
(clm-ati-payments-009 to -012). Mastercard advises merchants not to block agents merely for lacking
scheme credentials (clm-ati-payments-045). The authors read this as evidence against any single
scheme becoming the gate (clm-ati-payments-046, a hypothesis). **Visa Intelligent Commerce** adds token enrolment, payment passkeys and a certification path,
and is "in the process of deployment" (clm-ati-payments-042, -043).

**AP2** (3,288 stars, Apache-2.0) moved in v0.2 to SD-JWT Checkout and Payment Mandates bound to the
agent key, with no revocation and no default-branch commits since 29 April 2026 (clm-ati-payments-002,
-005, -006). **Verifiable Intent** (Mastercard) is a three-layer SD-JWT chain, also without revocation
in v0.1 (clm-ati-payments-019, -021). Both are stalled by this file's definition: AP2's last
default-branch commit was 29 April 2026 and Verifiable Intent's 20 April 2026. **ACP** (OpenAI,
Stripe, Meta; 1,612 stars) identifies the agent platform with a bearer API key and optional signing;
payment authority is an allowance-limited token (clm-ati-payments-022 to -024). Its production status
is disputed: ChatGPT Instant Checkout launched in the US on 29 September 2025 (clm-ati-payments-025),
but Mastercard's merchant guide says OpenAI discontinued it in March 2026 in favour of discovery with
checkout on the merchant's own site (clm-ati-payments-047, single third-party source, not confirmed
by OpenAI), while PayPal's Agent Ready page still offers "instant checkout in ChatGPT Apps". The ACP
main branch has had no commits since 18 July 2026. **Stripe SPT** adds agent-side revocation and one-time resolve
(clm-ati-payments-026). **x402** (6,844 stars, LF Projects foundation) has, among the open payment
protocols here (AP2, ACP, Verifiable Intent, TACP), the most security evidence found: three Cantina
audits, three published advisories and about 399 contributors. Its production status rests on
x402.org's own "millions of transactions" (company claim), and its identity is a wallet
(clm-ati-payments-028 to -031). **Skyfire KYAPay** puts verified human,
platform and agent claims in one issuer-signed JWT; it is an individual draft with no revocation, and
its "60% of the web" acceptance claim is unverified (clm-ati-payments-033 to -035). **UCP** publishes
signing keys at `/.well-known/ucp` and carries an AP2 extension (clm-ati-payments-041); PayPal's docs
name it for Google AI Mode and Gemini checkout without a live or beta status, so it is labelled
limited production. **Forter TACP**
identifies agents by DNS domain and encrypts per recipient (clm-ati-payments-040). **PayPal** and
**Adyen** act as rails for others' protocols (clm-ati-payments-036 to -038); **American Express ACE**
and **Worldpay** could not be documented from primary sources.

### Enterprise agent IAM and KYA vendors

**Microsoft Entra Agent ID** names a human sponsor for each Copilot Studio agent and is described as
available to all Entra customers, though Microsoft pages disagree on preview status (clm-ati-discover-011,
-012, company claims). **Keycard** (US$38m, clm-ati-discover-032) ships MIT SDKs implementing RFC 8693
with separate subject and actor tokens (clm-ati-discover-033). **Highflame ZeroID** (215 stars,
Apache-2.0) is an OAuth server for non-human identities with WIMSE URIs and cascading revocation down
delegation chains (clm-ati-projb-006, -007); no adopters or funding were found (clm-ati-projb-010).
**Zalando's Agentic Identity Broker** (82 stars, MIT) vaults third-party tokens behind per-agent user
consent and is used internally in production, per its README (clm-ati-projb-022, -023): one
operator's own statement, so it is labelled limited production. **Beltic**
(USD 7.3m seed, company claim, clm-ati-projb-025) has the fullest "owner verified / assessed" schema
seen (KYB tier, per-field assurance, safety scores) but no public source, a single issuer, and a request
verifier with no revocation check (clm-ati-projb-026 to -028). **Trulioo** and **Prove** have
announcements only (clm-ati-discover-030, -031).

### Naming and discovery

**Agent Name Service**, in the authors' judgement, covers the most of the issuance lifecycle of the
open codebases read (compared with KYA-OS, AGNTCY and OpenA2A AIM): ACME-validated private-CA
certificates, a Merkle transparency log with SCITT receipts, mTLS or DPoP authentication, and an LF Projects charter
(clm-ati-proja-008, -010, -011). GoDaddy holds three of five TSC seats and runs the only registry; its
log held 465,869 leaves (events, not agents) on 30 November 2026 (clm-ati-proja-009, -012, -013).
Delegation is out of scope. **AID** publishes a `_agent.<domain>` TXT record with an optional key for
endpoint proof; its own draft says this is not authorisation (clm-ati-projb-001, -003). **ERC-8004**
registries are deployed on 25 mainnets with 2.2m registrations reported by a third-party explorer; the
contract is owner-upgradeable and registration is permissionless (clm-ati-discover-014 to -016).
**Project NANDA** proves domain ownership by DNS TXT; signed resolution pointers are only proposed
(clm-ati-discover-035). **A2A Agent Cards** may be JWS-signed, but the spec names no trusted signers and
no revocation (clm-ati-standards-025).

### Early-stage open projects

**Groundmark** (1 star; individual draft -01 moving to DIF) is, on paper, the closest match to an
open, DNS-anchored trust layer, but it is very young: its repository was created on 22 November 2026,
eight days before measurement, with 17 commits since 1 September (38 in total, the oldest dated May
2026, so some history predates the repository). Nothing about its durability can be inferred yet. Its
design: a DNSSEC `_agentid` key, RFC 9421 requests, and attestations from many independent
identity service providers with levels 0 to 3 and mandatory method disclosure (clm-ati-proja-001 to
-005). It has no delegation model and no live DNSSEC validator yet.
**Alien Agent ID** (MIT, USD 7.1m pre-seed, clm-ati-proja-015) binds agent keys to proof of a unique
human through Alien's own SSO; a public PoC forged pre-v3 bindings (clm-ati-proja-016, -017).
**Creduent** pairs a signed `agent.json` with a DNS TXT record, but checks DNS without DNSSEC and sets
trust levels through a single admin key (clm-ati-proja-022, -023). **AgentIDP** issues 24-hour
key-bound JWTs with owner levels 0 to 3; revocation checks are off by default (clm-ati-proja-029,
-030). **OpenA2A AIM** (70 stars) verifies registration by proof of possession and keeps a nine-factor
trust score, with eight advisories including CVE-2026-82400 on unenforced delegation expiry
(clm-ati-projb-011 to -014); 792 of its 935 commits in 90 days came from one account and the rest from
bots (clm-ati-projb-030). **Agent Passport System** (154 stars) has, among the early-stage projects,
the delegation model with the most constraint types (scope, depth, expiry, spend; authors' judgement),
but a self-asserted principal and one dominant maintainer: 372 of 406 commits in 90 days from one
account (clm-ati-projb-017 to -019, -030). The three other **"Agent Identity Protocol"** projects range from an
unsigned-token MCP proxy (inactive) to a single-author draft that discloses missing proof-of-possession
checks (clm-ati-proja-025, -026, -028).

### Government and research programmes

NIST's AI Agent Standards Initiative (17 February 2026) includes an agent identity and authorisation
concept paper; its page has since been retitled "SI Agent Standards Initiative" without explanation
(clm-ati-standards-027, -028). The OpenID Foundation whitepaper (7 October 2025) says current
frameworks were not designed for recursive delegation; its community group cannot write specifications
(clm-ati-standards-030).

## Not found or not verified

| Item | Status | What was tried |
|---|---|---|
| Mastercard "Agent Pay Acceptance Framework" | Not found under that name | Developer index searched; press pages HTTP 403, not bypassed (notes/payments.md) |
| Akamai agent / Web Bot Auth verification | Not found publicly | TechDocs page behind customer login (src-ati-standards-akamai-techdocs-wba, unverified) |
| Fastly agent verification | Not found | Bot Management page mentions Apple verification only; guessed doc URLs 404 (clm-ati-standards-013) |
| American Express ACE primary documentation | Not retrievable | Pages are script-rendered; known only via Mastercard, Stripe, Cloudflare |
| Worldpay agentic offering | No primary source | Appears only in partner lists |
| Visa Intelligent Commerce Connect | Reported only by Mastercard | No Visa page confirmed it |
| World AgentKit successor | Not found | docs page 404, repository archived |
| Skyfire and Highflame funding | Not publicly verified | A search was attempted on 30 November 2026 during the review, but the web-search budget was exhausted; Business Wire 403. Stays "not publicly verified" until a source is fetched |
| ANS Linux Foundation press release; GoDaddy Nov 2025 alpha | Not verified | Search budget exhausted |
| NIST NCCoE project page; ISO 18013-5 page | HTTP 403 | Facts taken from NIST press and OpenID4VP |
| OIDF whitepaper text | Downloaded, not parsed | Content from the OIDF announcement only |
| "OAuth for AI agents" as one standard | Not found | Many individual drafts, none adopted (clm-ati-standards-026) |
| Persona, Dock, Spruce, Natoma, Incode, Kite AI passport | Not researched | Search budget exhausted; not evidence of absence |

Absence from this landscape is not evidence that a project does not exist; it means it was not found
or not reached with the tools available on 30 November 2026.
