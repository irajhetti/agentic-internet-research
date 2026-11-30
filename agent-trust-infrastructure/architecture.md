# Open Agent Trust Profiles (OATP): architecture

**Status: Draft 0.1 — for discussion.** As of 30 November 2026. Normative text is in
[specification/](specification/README.md); this document explains how the parts fit. The design
follows the ranked recommendation in [research-gap-analysis.md](research-gap-analysis.md): no new
identity or signing protocol; a relying-party policy, an open verifier, and small credential
profiles composed from existing standards.

## 1. Hypothesis under test

> A site can answer all eight trust questions for an agent it has never seen, using only existing
> standards plus one policy profile and a small set of credential profiles.

If the prototype cannot do this, the failing step shows which new mechanism is genuinely needed
(research-gap-analysis.md section 6).

## 2. Components

| Component | Run by | Does | Built from |
|---|---|---|---|
| Agent runtime + signer | operator (platform or self-hosted) | Signs each request; attaches credentials; enforces the mandate before signing (control C2) | RFC 9421, Web Bot Auth |
| Key directory | operator | Publishes request-signing and AIC-signing keys at `/.well-known/http-message-signatures-directory` | Web Bot Auth draft -01; did:web equivalent |
| Operator verifier | independent issuers | Verifies the operator's identity; issues Agent Operator Credentials | SD-JWT VC, Token Status List |
| Delegation issuer (Mode A) | agent platform, bank or wallet provider | Authenticates the principal; issues Delegation Credentials | SD-JWT VC, RFC 9396 RAR |
| Identity issuer (Mode B) | existing identity wallet issuers | Issues ordinary identity credentials with a holder key | OpenID4VCI, SD-JWT VC |
| Principal wallet (Mode B) | the principal | Signs a Delegation Credential to the agent key | SD-JWT VC, OpenID4VP-style holder keys |
| Assessor | independent assessors, or the operator at level 1 | Issues Security Assessment Attestations | SD-JWT VC, Token Status List |
| Status-list host | each issuer | Publishes revocation bits | Token Status List (or W3C Bitstring Status List) |
| Trust-list operator | several, competing | Publishes signed lists of issuers by role and level, hash-chained | JWS (RFC 7515) |
| Acceptance policy | relying party (merchant) | States requirements per action; DNS pointer | RFC 8615 well-known, DNS TXT |
| Verifier | merchant, CDN or platform | Runs the procedure; answers Q1-Q8; decides; reports | all of the above |
| Report collector | merchant, operators | Receives aggregate counts | DMARC-style aggregate reporting |

```mermaid
flowchart LR
  subgraph Operator
    AR[Agent runtime + signer]
    KD[Key directory]
  end
  P[Principal] -- mandate --> DI[Delegation issuer / own wallet]
  DI -- Delegation Credential --> AR
  OV[Operator verifier] -- Operator Credential --> AR
  AS[Assessor] -- Assessment Attestation --> AR
  AR -- signed request + Agent-Credential --> V[Merchant verifier]
  V -- fetch keys --> KD
  V -- fetch policy --> POL[Acceptance policy]
  V -- fetch status --> SL[Status lists]
  V -- fetch signed lists --> TL1[Trust list A]
  V -- fetch signed lists --> TL2[Trust list B]
  TL1 -. lists .-> OV
  TL1 -. lists .-> AS
  TL2 -. lists .-> DI
  V -- aggregate reports --> RC[Operator report_uri / merchant rua]
```

## 3. Flows

### 3.1 Set-up and issuance (platform operator)

```mermaid
sequenceDiagram
  autonumber
  participant Op as Operator (agents.platform.example)
  participant OV as Operator verifier
  participant As as Assessor
  participant TL as Trust-list operator
  Op->>Op: Publish key directory at /.well-known/http-message-signatures-directory
  Op->>OV: Apply for Operator Credential (company details, contacts)
  OV->>Op: Challenge: sign nonce with a directory key
  Op-->>OV: Signed nonce
  OV->>OV: Check company register; test abuse contact
  OV-->>Op: AOC (OAL 2, accountable_party, status idx); log digest
  Op->>As: Request level 2 review of agent "shopper" ^2.4.0
  As->>Op: Review documents, configuration, log sample, revocation drill
  As-->>Op: SAA (level 2, scope, 180 days, status idx); log digest
  TL->>TL: Already lists OV (operator-verifier, max 2) and As (assessor, max 3)
```

### 3.2 A platform agent pays at an unknown shop

```mermaid
sequenceDiagram
  autonumber
  participant U as Principal
  participant A as Agent (platform)
  participant S as shop.example verifier
  participant KD as Operator key directory
  participant TL as Trust lists
  participant SL as Status lists
  U->>A: "Buy this, up to £120, at shop.example, today"
  A->>A: Platform issues ADC (Mode A, ial2, pay, cap £120, cnf=instance key)
  A->>S: GET /.well-known/agent-acceptance-policy
  S-->>A: Policy (pay: OAL1, ial2, ASL1, accountability, disclosure ceiling)
  A->>A: C2 check: action, origin, amount within ADC and policy
  A->>S: POST /checkout/pay, Signature (tag web-bot-auth, nonce), Agent-Credential [AIC, AOC, ADC, SAA]
  S->>S: V0 classify route as pay; amount £95 from own basket
  S->>KD: Fetch directory (cached)
  S->>S: V2-V6 signature window, digest, AIC chain, signature, replay
  S->>TL: Trust state (cached, daily)
  S->>SL: Status lists for AOC, ADC, SAA (cached, whole lists)
  S->>S: V7 credentials; V9 compare; V10 accept
  S-->>A: 200 order confirmed
  S->>S: Ledger jti total = £95; count for daily report
```

### 3.3 A self-hosted agent on the free path

```mermaid
sequenceDiagram
  autonumber
  participant H as Hobbyist (alice.example)
  participant W as Alice's identity wallet
  participant A as Self-hosted agent
  participant S as shop.example verifier
  H->>H: Publish key directory on alice.example (OAL 1, no issuer)
  H->>H: Self-issue SAA level 1 for agent ^1.0.0; publish answers
  W->>A: Mode B ADC signed by Alice's wallet key (pay, £40, 24 h, cnf=agent key)
  A->>S: POST /checkout/pay, signed; Agent-Credential [AIC, SAA(self), ADC, identity credential (no disclosures)]
  S->>S: OAL 1 from directory; ASL 1 (self, capped); IAL from identity issuer's list level
  S->>S: Accountability: needs AOC (issuer-escrow) for baseline "pay"
  S-->>A: 403 OATP-ACCT-MISSING (challenge if policy says so)
```

This flow shows one honest result of the design: under the baseline policy, a fully free path
reaches `pay` only if the operator also holds an Operator Credential for accountability (which can
be an `issuer-escrow` credential from a low-cost verifier). Whether `accountability: true` should
be satisfiable by the principal's Mode B chain alone, when the principal is the operator, is open
issue OI-3.

### 3.4 Revocation and staged distrust

```mermaid
sequenceDiagram
  autonumber
  participant Op as Operator
  participant DI as Delegation issuer
  participant TL as Trust-list operator
  participant S as Verifier
  Op->>Op: Instance key leaked: remove key from directory
  DI->>DI: Set status bit for affected ADCs
  S->>S: Directory cache expires (≤ 900 s): OATP-KEY-UNKNOWN
  S->>S: Status cache expires: OATP-CRED-REVOKED
  Note over TL: Issuer X found mis-issuing
  TL->>TL: Publish seq n+1: X distrust_issued_after = T
  S->>TL: Daily refresh, check chain (previous_sha256)
  S->>S: Credentials from X with iat > T rejected; older valid until exp
  TL->>TL: Later seq: X status distrusted (reason_uri)
```

### 3.5 Reporting

```mermaid
sequenceDiagram
  autonumber
  participant S as shop.example verifier (report mode)
  participant M as Merchant rua
  participant O as Operator report_uri
  S->>S: Count per operator, action, decision, error code
  S->>S: Fold rows with count < 5 into "other"
  S->>M: POST aggregate report (signed RFC 9421)
  S->>O: POST that operator's rows only
  O->>O: Learns 4 x OATP-DEL-AMOUNT, 2 x OATP-STATUS-UNAVAILABLE
```

## 4. The eight questions: mechanism and reused standard

| # | Question | OATP mechanism | Existing standard reused | New in OATP |
|---|---|---|---|---|
| Q1 | Who is this agent? | `agent_id` and software version from the Agent Instance Credential; else operator_id + keyid | SD-JWT VC; Web Bot Auth key directory | `oatp:instance` claim set |
| Q2 | Who operates it? | `operator_id` from `Signature-Agent` (OAL 1, domain control); Operator Credential for OAL 2-3 | Web Bot Auth, did:web, SD-JWT VC | OAL scale; `oatp:operator` claim set |
| Q3 | Is the owner verified? | Delegation Credential: issuer-attested IAL (Mode A) or principal-signed plus identity credential (Mode B); level capped by trust lists | SD-JWT VC (RFC 9901), OpenID4VCI identity credentials, NIST SP 800-63-4 IAL names | Mode A/B rules |
| Q4 | What authority was delegated? | `authorization_details` of type `oatp_commerce`: actions, origins, per-transaction and total caps; holder-bound | RFC 9396 RAR; AP2/VI chain pattern | `oatp_commerce` RAR type; merchant spend ledger rule |
| Q5 | Has it been security-assessed? | Security Assessment Attestation, levels 1-3, scoped to operator, agent and major version | SD-JWT VC, Token Status List | Assessment method and controls C1-C10 |
| Q6 | Is the request genuine? | RFC 9421 signature with mandatory method, authority, path, query, body digest, nonce for unsafe actions, replay cache | RFC 9421, RFC 9530, Web Bot Auth | Mandatory component and nonce rules |
| Q7 | Are credentials valid? | Max lifetimes enforced by verifiers; status lists; fail-closed per action; trust-list distrust | Token Status List, Bitstring Status List, JWS | `on_status_unavailable`; staged-distrust field |
| Q8 | Who is accountable? | `accountable_party` in the Operator Credential (contacts, terms, dispute route); principal dispute escrow | SD-JWT VC selective disclosure | Claim set and escrow duties |

Cross-cutting: the **Acceptance Policy** (DNS TXT + well-known JSON) decides which answers each
action needs; **trust lists** decide whose credentials count; **aggregate reports** close the loop.

## 5. What is genuinely new (and therefore at risk)

1. The acceptance policy document, its DNS pointer and the baseline profile.
2. Four `vct` claim sets, one RAR type and the `Agent-Credential` header.
3. The trust-list payload and combination rules.
4. The assessment method (controls, levels, tests).
5. Error codes and the aggregate report format.

Everything cryptographic is reused. If any item above duplicates work that appears in an existing
venue (Web Bot Auth WG, OAuth WG, DIF Trusted AI Agents WG, Groundmark at DIF), the right move is to
contribute it there rather than keep it here (research-gap-analysis.md, recommendation 3).

## 6. Deployment shape

- **Small merchant**: the open reference verifier as middleware, or a CDN/platform setting, with the
  baseline policy in `report` mode. Publishing the well-known file is optional at first.
- **Large merchant**: own policy, two independent trust lists, `enforce` for `order`/`pay` after a
  reporting period.
- **Agent platform**: key directory, AIC per session, AOC, Mode A delegations, level 2-3 assessment.
- **Self-hosted agent**: domain + key directory (OAL 1), self-assessment (ASL 1), Mode B delegation
  from the principal's wallet, optional low-cost AOC for accountability.

## 7. Evidence against this architecture

Carried over from research-gap-analysis.md section 7 and not resolved by design:

- Payment networks may keep their own registries and never read an OATP policy
  (clm-ati-payments-015). OATP coexists with them; it does not replace scheme rules.
- Cloudflare's allowlist may be enough for most sites behind it (clm-ati-standards-010).
- There is no forcing function (clm-ati-history-021). Adoption depends on relying parties or
  platforms choosing to enforce.
- The Web PKI and email analogies are hypotheses (clm-ati-history-048, -049).
