# OATP Credential Profiles

**Status: Draft 0.1 — for discussion.** As of 30 November 2026. Part of the OATP suite; see
[README](README.md). Key words as in BCP 14 (RFC 2119, RFC 8174) when in capitals.

This document profiles existing formats. It defines four credential types and one HTTP header. It
defines no new cryptography, signature scheme, token format or identifier scheme.

| Credential | Issued by | About | Answers | Status list | Max lifetime |
|---|---|---|---|---|---|
| Agent Operator Credential (AOC) | operator verifier | the operator | Q2, Q8 (and Q3 for self-run agents) | REQUIRED | 365 days |
| Agent Instance Credential (AIC) | the operator itself | one signing key | Q1 | none | 24 hours |
| Delegation Credential (ADC) | delegation issuer, or the principal | one mandate | Q3, Q4, part of Q8 | REQUIRED if lifetime > 24 h | 30 days |
| Security Assessment Attestation (SAA) | assessor, or operator at level 1 | operator + agent + versions | Q5 | REQUIRED unless self-issued | 90 days (level 1), 180 days (levels 2-3) |

Accountability (Q8) is a claim set inside the AOC, not a fifth credential: the smallest design that
names a responsible party with contact, terms and a dispute route.

## 1. Common rules

### 1.1 Format

1. Every credential MUST be an SD-JWT VC (draft-ietf-oauth-sd-jwt-vc, in IESG Evaluation on
   30 November 2026, clm-ati-standards-034) built on SD-JWT (RFC 9901). The JOSE header `typ` MUST be
   the value SD-JWT VC defines (`dc+sd-jwt` in current drafts).
2. Verifiers MUST support JWS algorithms `EdDSA` (Ed25519) and `ES256`, and MUST reject `none` and
   any symmetric algorithm.
3. `vct` values are provisional strings: `oatp:operator:0.1`, `oatp:instance:0.1`,
   `oatp:delegation:0.1`, `oatp:assessment:0.1`. Resolvable type metadata URLs will replace them
   before any 1.0.
4. The JSON Schemas in [schemas/](schemas/) describe the payload **after** disclosures are
   processed (RFC 9901 section 7). Withheld claims are simply absent.
5. `iat` and `exp` are REQUIRED. A credential whose `exp - iat` exceeds the maximum lifetime for its
   type MUST be rejected (`OATP-CRED-LIFETIME`), so that "short-lived" is enforced by verifiers, not
   left to issuer goodwill.
6. Issuer keys are taken from the `jwks_uri` of the issuer's entry in a trust list or in the
   policy's `trust.issuers` pins ([federation-and-trust-lists.md](federation-and-trust-lists.md)),
   except where this document says the key comes from the operator's key directory. Issuer metadata
   discovery defined by SD-JWT VC MAY be used only to cross-check, never to establish trust.

7. **Selective disclosure is limited** (security review S-7). The claims `iss`, `sub`, `iat`,
   `nbf`, `exp`, `cnf`, `vct`, `status` and `jti` MUST appear in clear in the issuer-signed payload,
   never through a disclosure: a holder who could withhold them could hide `iat` from a
   staged-distrust check, drop `status`, or change the spend-ledger key. In the four OATP credential
   types, only members of `principal` and `operator` MAY be selectively disclosable; in particular
   nothing in `authorization_details` (a holder must not be able to withhold `max_total`) or
   `assessment`. Array-element disclosures are not used. A verifier MUST reject a credential that
   breaks these rules (`OATP-CRED-MALFORMED`) even though its issuer signed it, and MUST run every
   check on the processed claims. Identity credentials in Mode B (section 5.3) follow their own
   profile for other claims but are bound by the protected-claim rule.

### 1.2 Status

Credentials that need status carry a Token Status List reference (draft-ietf-oauth-status-list,
in the RFC Editor queue on 30 November 2026):

```json
"status": { "status_list": { "idx": 4211, "uri": "https://verify.idp-one.example/status/7" } }
```

- The status list token MUST be signed by the same issuer, with a key from the same `jwks_uri`.
- Status value 0 is valid. Any other value MUST be treated as not valid (`OATP-CRED-REVOKED`).
  0.1 does not distinguish suspension from revocation.
- Lists MUST hold at least 131,072 entries, following the group-privacy minimum of W3C Bitstring
  Status List (clm-ati-standards-032), and verifiers fetch whole lists, never per-credential status.
- The status list token MUST carry `exp`; verifiers MUST treat an expired token as unavailable, so an
  old signed list cannot be replayed by whoever serves it. `ttl`, if present, MUST be a positive
  integer.
- Verifiers cache a list for no longer than the lowest of the list's `ttl`, its `exp` and the
  policy's `status.max_cache_seconds` (default 900).

### 1.3 Clock

Verifiers MUST allow at most 30 seconds of clock skew on `iat`, `nbf` and `exp`.

## 2. Carriage and binding

### 2.1 Request signature

Every signed request uses RFC 9421 HTTP Message Signatures as profiled by Web Bot Auth
(draft-ietf-webbotauth-httpsig-protocol-01): a `Signature-Agent` header naming the operator's key
directory, served at `/.well-known/http-message-signatures-directory` (clm-ati-standards-003).
Covered components and nonce rules are set by the acceptance policy
([agent-acceptance-policy.md](agent-acceptance-policy.md) section 6.2). Nothing in this suite changes
Web Bot Auth.

### 2.2 The `Agent-Credential` header

Credentials travel in one request header, a Structured Field List (RFC 9651) of String items, each
item one SD-JWT presentation (issuer-signed JWT, chosen disclosures, trailing `~`):

```
Agent-Credential: "eyJhbGciOiJFZERTQSIsInR5cCI6ImRjK3NkLWp3dCJ9...~WyJzYWx0Iiwi...~",
                  "eyJhbGciOiJFZERTQSIs...~"
```

1. When present, `agent-credential` MUST be a covered component of the request signature.
2. **Holder binding is the request signature.** A credential with `cnf` is bound to the agent key
   that signed the request: the verifier MUST check that the RFC 7638 thumbprint of the key that
   verified the signature equals `cnf.jkt` (or the thumbprint of `cnf.jwk`). Because the signature
   also covers `@authority`, a presentation cannot be replayed to another site. A Key Binding JWT
   (RFC 9901) is therefore not required; if one is present, the verifier MUST verify it, with
   `aud` equal to the request origin and `nonce` equal to the signature's `nonce`.
3. Verifiers MAY reject a header larger than 16 KiB (`OATP-CRED-TOO-LARGE`). Agents SHOULD send only
   the credentials the site's policy needs for the action.
4. Verifiers SHOULD cache successful verification of an issuer-signed JWT by its SHA-256 digest until
   the earlier of its `exp` and the status cache expiry.
5. The header name is provisional and should be aligned with the Web Bot Auth working group.

### 2.3 `operator_id`

`operator_id` is derived from the `Signature-Agent` value, never from a credential:

- If the value is an HTTPS origin, or an origin followed only by
  `/.well-known/http-message-signatures-directory`, `operator_id` is that origin, lower-cased,
  without a default port. Example: `https://agents.platform.example`.
- `did:web:agents.platform.example` is treated as the same `operator_id`, and its DID document's
  verification methods MAY serve as the key directory (did:web and the Web Bot Auth directory share
  one trust model: an HTTPS document on the operator's own domain).
- Any other value (for example a path on a shared registry host) gives a verified key but **no
  operator**: operator assurance 0. Shared registries are open issue OI-2 in the
  [README](README.md).
- A host with a trailing dot (`https://agents.platform.example./`, `did:web:agents.platform.example.`)
  MUST be refused: it names the same host as the form without the dot but would give a different
  `operator_id`. Deny rules, rate limits and volume counts are applied to the host or registrable
  domain, not to the `operator_id` string, because path-scoped values on one host are free to
  multiply (security review S-3, S-5).

## 3. Agent Operator Credential (AOC)

Schema: [schemas/operator-credential.schema.json](schemas/operator-credential.schema.json).
Example: [examples/operator-credential.json](examples/operator-credential.json).

### 3.1 Operator assurance levels (OAL)

| OAL | Meaning | How it is established | Cost to the operator |
|---|---|---|---|
| 0 | Unknown | Unsigned, invalid, or key not under an operator origin | none |
| 1 | Controls a domain | Valid signature with a key from the directory at `operator_id` over HTTPS. No credential needed. | a domain |
| 2 | Identified party | AOC with `operator.assurance` ≥ 2 from an issuer trusted as `operator-verifier` with `max_level` ≥ 2. The issuer has checked a legal person against an official register, or a natural person at IAL2 or higher. | issuer's fee, if any |
| 3 | Identified under a recognised scheme | As 2, from an issuer whose trust-list entry has `max_level` 3, which list operators grant only with evidence of certification under a recognised identity scheme (for example the UK's statutory digital verification services register, clm-ati-history-045). `accountable_party` MUST include `terms_uri`. | as above |

Effective OAL is the minimum of the AOC's `operator.assurance` and the issuer entry's `max_level`.
OAL 1 is deliberately automatic, like domain validation under ACME (RFC 8555,
clm-ati-history-011): it proves control, not identity.

### 3.2 Claims

- `sub` MUST equal `operator_id` (`OATP-CRED-SUBJECT` otherwise).
- `operator.entity_type`, `jurisdiction` (ISO 3166-1 alpha-2, optionally with subdivision),
  `verified_at` and `assurance` are always disclosed.
- `operator.legal_name` and `operator.registration` MUST be selectively disclosable when
  `entity_type` is `natural-person`, and MAY be when it is `legal-person`. Agents disclose them only
  if the site's `disclosure.operator_claims` lists them.
- `accountable_party` is always disclosed:
  - `role`: `operator` (the operator answers directly) or `issuer-escrow` (the issuer relays
    contact and holds the identity for disputes; intended for natural-person operators);
  - `abuse_contact` and `dispute_uri` REQUIRED; `security_contact`, `terms_uri`, `report_uri`
    OPTIONAL (`terms_uri` REQUIRED at OAL 3).

- `cnf` (OPTIONAL at OAL 2, RECOMMENDED at OAL 3): the operator's long-term AIC-signing key. When
  present, the AOC raises assurance above 1 only for requests whose AIC was signed by that key, or
  that were signed by that key directly. Without it, anyone who takes over the operator's domain can
  publish a new directory key and inherit the AOC's assurance until the credential is revoked
  (threat-model T-11). Rotating that key means re-issuance, which is the price of the protection.

The merchant therefore learns "verified operator, assurance level, accountable party, jurisdiction"
without passport or document data. See [privacy.md](privacy.md) for escrow rules.

### 3.3 Issuance requirements

An operator verifier MUST, before issuing:

1. prove the applicant controls `operator_id`, by a challenge the applicant must answer from the key
   directory (sign a verifier-chosen nonce with a directory key) or by an ACME-style HTTP or DNS
   challenge;
2. verify the entity to the level claimed, and record the evidence for at least the credential
   lifetime plus one year;
3. check that `abuse_contact` reaches a human or a monitored queue;
4. publish its issuance practices at a stable HTTPS URI and give that URI to every trust-list
   operator that lists it.

## 4. Agent Instance Credential (AIC)

Schema: [schemas/instance-credential.schema.json](schemas/instance-credential.schema.json).
Example: [examples/instance-credential.json](examples/instance-credential.json).

Purpose: lets an operator sign requests with short-lived per-instance or per-session keys that are
**not** in its public directory, and names which agent product and version is acting.

- `iss` MUST equal `operator_id`, and the AIC MUST be signed with a key from the operator's key
  directory (`OATP-INST-ISSUER` otherwise). Operators SHOULD use directory keys dedicated to AIC
  signing, separate from request-signing keys.
- `sub` is the `agent_id`: a stable HTTPS URI under `operator_id` naming the agent product
  (for example `https://agents.platform.example/agents/shopper`).
- `cnf.jwk` is the instance's signing key; the request signature MUST verify under it.
- `software.name` and `software.version` (semantic version) identify what is running; assessment
  scope is checked against them (section 6).
- Lifetime at most 24 hours; no status list. Revocation is expiry, plus removing the signing key
  from the directory.

Without an AIC, `agent_id` is `operator_id` followed by `#` and the signature's `keyid`, and the
software version is unknown.

## 5. Delegation Credential (ADC)

Schema: [schemas/delegation-credential.schema.json](schemas/delegation-credential.schema.json).
Example: [examples/delegation-credential.platform-issued.json](examples/delegation-credential.platform-issued.json).

### 5.1 Content

- `cnf.jkt`: thumbprint of the agent key that may use this mandate (instance key or directory key).
  A delegation without `cnf` MUST be rejected: bearer mandates are not allowed.
- `jti`: unique id, used for spend tracking (section 5.4). Never included in reports.
- `principal.entity_type`; `principal.assurance` (issuer-attested mode only); `principal.pairwise_id`
  (selectively disclosable, different for every relying-party origin); `principal.dispute_uri`.
- `authorization_details`: an OAuth Rich Authorization Requests array (RFC 9396), reusing RAR's
  common fields `type`, `actions` and `locations`. 0.1 defines one type, `oatp_commerce`, with:
  - `actions`: actions from the acceptance policy vocabulary;
  - `locations`: relying-party origins, or `"*"`; `"*"` MUST NOT permit `pay` unless
    `max_per_transaction` is present;
  - `max_per_transaction`, `max_total`: money as `{currency (ISO 4217), value (decimal string)}`;
  - `merchant_categories`: optional ISO 18245 merchant category codes.

### 5.2 Mode A: issuer-attested

`iss` is an HTTPS issuer trusted as `delegation-issuer` (for example an agent platform that
authenticated the user, a bank, or a wallet provider). The issuer asserts `principal.assurance`.
Effective owner assurance is the lower of that claim and the issuer entry's `max_level`
(1 = `ial1`, 2 = `ial2`, 3 = `ial3`). This mirrors AP2 v0.2's option of rooting a mandate in a trusted
agent provider's key (clm-ati-payments-002).

### 5.3 Mode B: principal-signed

`iss` is `urn:oatp:principal-key:<jkt>`, the principal's own key thumbprint, and the ADC is signed
with that key. The same `Agent-Credential` header MUST then also carry an **identity credential**:
any SD-JWT VC from an issuer trusted as `identity-issuer` (with the credential's `vct` listed in that
entry), whose `cnf` key thumbprint equals `<jkt>`. Otherwise `OATP-DEL-CHAIN`.

- The identity credential SHOULD be presented with **no** optional disclosures. Its assurance comes
  from the issuer's trust-list `max_level`, not from any claim in it.
- The identity credential's lifetime MUST be at most 365 days, and if it is longer than 24 hours it
  MUST carry `status` (as for an AOC). Without these limits a stolen or mis-issued wallet credential
  would anchor Mode B mandates indefinitely with no way to revoke it (security review S-15). Whether
  real wallet credentials meet this is part of open issue OI-4.
- This mirrors Verifiable Intent's L1 (issuer binds the user to a key) and L2 (user signs
  constraints and the agent key) (clm-ati-payments-019), and lets a principal delegate to a
  self-hosted agent with a wallet credential they already hold. EU Member States must provide EU
  Digital Identity Wallets by the end of 2026 (clm-ati-history-042); whether those wallets expose a
  holder key usable this way is open issue OI-4.

### 5.4 Evaluation

The verifier finds the first `authorization_details` entry where the action is in `actions` and the
request origin matches `locations`; none means `OATP-DEL-ACTION` or `OATP-DEL-AUDIENCE`. Then:

1. The **amount** is computed by the merchant from its own basket or order, in the merchant's
   currency. If the currency differs from the cap's currency: `OATP-DEL-CURRENCY` (no conversion).
2. Amount above `max_per_transaction`: `OATP-DEL-AMOUNT`.
3. If `max_total` is present, the verifier MUST keep a running total per (`iss`, `jti`) for its own
   origin and reject when the new total would exceed it (`OATP-DEL-TOTAL`). The total counts
   **transactions**: one merchant basket or order (`txid`) counts once, so an `order` followed by a
   `pay` of the same basket is not counted twice, and the merchant MUST refuse to take a second
   payment for a basket already paid. The check and the addition MUST be one atomic step (a
   reservation released if the transaction fails), with shared storage when several verifier nodes
   serve one origin (verification-procedure.md V10). A merchant cannot see spending at other
   merchants; enforcing a cross-merchant total is the issuer's and agent's job (threat-model T-02,
   residual risk).

### 5.5 Lifetime and revocation

At most 30 days. If longer than 24 hours, `status` is REQUIRED. In Mode B the principal cannot run a
status list, so Mode B delegations MUST be at most 24 hours long; principals re-sign daily, or use
Mode A for longer mandates.

### 5.6 Adapters for existing mandate formats (informative)

A verifier MAY accept other mandate formats through adapters that output the same normalised
fields (holder key, principal assurance, actions, audience, per-transaction and total caps,
currency, expiry, status). Notes from the research streams, untested:

| Format | Holder key | Caps | Audience | Status | Gap to fill |
|---|---|---|---|---|---|
| AP2 v0.2 open mandate (SD-JWT VC) | agent key in `cnf` | constraints | merchant in constraints / `aud` on closing KB-JWT | none (clm-ati-payments-005) | short lifetime only |
| Verifiable Intent L2 | agent key | constraints | constraints | none in v0.1 (clm-ati-payments-021) | as above |
| ACP allowance | none (bearer token at PSP) | amount, currency | merchant, checkout session | via PSP | no holder binding |
| Stripe Shared Payment Token | none | usage limits | seller | revocation by agent, webhook (clm-ati-payments-026) | no holder binding |
| RFC 9396 access token | per AS (DPoP or mTLS) | per type | `locations` | introspection | AS-specific types |

Adapters are where the interoperability mapping lives; the suite does not publish a separate
mapping layer (research-gap-analysis.md, recommendation 6).

## 6. Security Assessment Attestation (SAA)

Schema: [schemas/assessment-attestation.schema.json](schemas/assessment-attestation.schema.json).
Example: [examples/assessment-attestation.json](examples/assessment-attestation.json).
Method, levels and controls: [assessment-levels.md](assessment-levels.md).

- `sub` MUST equal `operator_id`.
- `assessment.scope.agent_id` MUST equal the request's `agent_id`, and the AIC's
  `software.version` MUST satisfy `scope.software.versions` (a caret range on one major version)
  with a matching `software.name`. Otherwise `OATP-ASSESS-SCOPE`.
- If `scope.actions` is present, the current action MUST be in it.
- **Issuer**: either an issuer trusted as `assessor` (effective level = min(`level`, entry
  `max_level`)), or the operator itself (`iss` = `operator_id`, signed with a directory key,
  `independence: "self"`), whose effective level is capped at 1.
- Without an AIC the software version cannot be checked, so the effective level is capped at 1.
- Lifetime at most 90 days at level 1 and 180 days at levels 2 and 3. Third-party attestations MUST
  carry `status`; the assessor MUST revoke on a re-assessment trigger it learns of.
- `assessment.method` names the method document and version, so a verifier can refuse methods it
  does not recognise.

## 7. Encoding as W3C VC 2.0 (informative)

The same claims MAY be issued as W3C Verifiable Credentials Data Model 2.0 credentials secured with
JOSE, using a `BitstringStatusListEntry` (W3C Bitstring Status List) for status. Claim names map
one-to-one under `credentialSubject`. 0.1 conformance and the prototype cover the SD-JWT VC encoding
only; a VC 2.0 adapter is open issue OI-5.
