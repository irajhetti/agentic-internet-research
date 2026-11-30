# OATP Verification Procedure

**Status: Draft 0.1 — for discussion.** As of 30 November 2026. Part of the OATP suite; see
[README](README.md). Key words as in BCP 14 (RFC 2119, RFC 8174) when in capitals.

This is the algorithm a relying party's verifier runs for each incoming request. Its output is a
decision plus an answer to each of the eight trust questions. A verifier is conforming if it
produces the same decision and error codes as this procedure for the same inputs; internal order
may differ where it cannot change the outcome.

## 1. Inputs and state

- The HTTP request (method, target URI, headers, body).
- The effective acceptance policy ([agent-acceptance-policy.md](agent-acceptance-policy.md)).
- The merchant's own order state, for the transaction amount and currency (never agent-supplied).
- Caches: key directories, trust lists, status lists (each bounded by `status.max_cache_seconds`),
  verified-credential digests.
- A **replay cache** of `(operator_id, keyid, nonce)`, each entry kept until
  `created + max_age_seconds + max_skew_seconds`. For every request that needs a nonce (any method
  other than GET/HEAD, and any action other than `read` and `quote` whatever its method; see V2) the
  cache MUST survive a verifier restart or the verifier MUST reject signatures created before its
  start time.
- A **spend ledger** of running totals per delegation, keyed by (`iss`, `jti`) (in Mode B the
  principal chooses the `jti`, so `jti` alone could collide with someone else's mandate), only if any
  delegation uses `max_total`. A verifier with several nodes or concurrent requests MUST keep the
  ledger in shared storage with an atomic check-and-reserve (V10).
- Last-seen `sequence` and SHA-256 per trust list (anti-rollback), in durable storage: a copy held
  only in memory lets an older, validly signed list in after a restart.

Any failure inside the procedure that is not covered by an error code below (an exception, a
malformed structure) MUST end in `reject` with `OATP-INTERNAL-ERROR`; a verifier fails closed and no
input may stop it from answering. Request bodies SHOULD be size-limited before verification.

### 1.1 Fetching rules

The verifier fetches URLs that arrive in requests (`Signature-Agent`) or in credentials (status list
`uri`). These are attacker-influenced, so:

1. Fetch only `https` URLs on port 443, resolving to public unicast addresses (no loopback, private,
   link-local or metadata ranges), with no redirects to other hosts, a 5-second timeout and a
   256 KiB response limit for directories and 2 MiB for status lists.
2. Fetch a status list only after the credential's issuer signature has been verified against a
   trusted issuer key, and only if the list `uri` is on the same host as the issuer identifier or its
   `jwks_uri` (for a self-issued assessment, the operator's host).
3. At most one directory fetch per registrable domain (Public Suffix List) per minute, negative
   results cached too, and a global cap on directory fetches per minute. Rate limits keyed by
   `operator_id` are not enough: every path, subdomain or spelling of a `Signature-Agent` value is a
   new `operator_id`, so 50 junk requests made 50 fetches to one host in the prototype before this
   rule (security review S-5). Caches and counters keyed by attacker-chosen values MUST be bounded
   (for example least-recently-used eviction). Even with these limits, junk values can make a
   verifier spend its global budget and delay key discovery for new operators; this is the accepted
   cost of not amplifying.
4. Fetch both A and AAAA records and refuse the fetch if any answer is a non-public address,
   including NAT64 (64:ff9b::/96), 6to4 (2002::/16), multicast, 198.18.0.0/15 and 192.0.0.0/24, and
   check the address actually connected to (DNS rebinding).

## 2. Output

```json
{
  "action": "pay",
  "mode": "enforce",
  "decision": "accept | reject | challenge | would-reject",
  "errors": ["OATP-DEL-AMOUNT"],
  "answers": {
    "q1_agent":       { "agent_id": "https://agents.platform.example/agents/shopper", "software": "platform-shopper 2.4.1" },
    "q2_operator":    { "operator_id": "https://agents.platform.example", "assurance": 2, "jurisdiction": "GB" },
    "q3_owner":       { "assurance": "ial2", "entity_type": "natural-person", "mode": "issuer-attested" },
    "q4_authority":   { "jti_hash": "…", "actions": ["order", "pay"], "max_per_transaction": "GBP 120.00" },
    "q5_assessment":  { "level": 2, "assessor": "https://assess.lab-one.example", "expires": 1780012800 },
    "q6_genuine":     { "signature": "valid", "keyid": "…", "tag": "web-bot-auth" },
    "q7_valid":       { "checked": ["aoc", "adc", "saa"], "status_unavailable": [] },
    "q8_accountable": { "role": "operator", "abuse_contact": "mailto:abuse@platform.example", "dispute_uri": "https://platform.example/disputes" }
  }
}
```

Answers contain only claims that were disclosed and verified. A question with no verified answer is
`null`. The result object is for the merchant's own logs; it MUST NOT be sent to third parties
except as aggregate counts (section 7).

## 3. Algorithm

Steps run in order. "Record E" adds error code E to `errors`. Unless a step says "stop", processing
continues so that the report shows every unmet requirement.

**V0. Classify the action.** From the merchant's own route configuration only
(agent-acceptance-policy.md section 6.5). Compute the effective requirements R: base rule, raised
by applying tiers, with baseline values filling gaps (sections 6.3, 6.4).

**V1. Find a signature.** Look for an RFC 9421 signature whose `tag` is in `signature.tags`.
- None: if R.signature is `required`, record `OATP-SIG-MISSING`. Set OAL = 0, skip to V9.
- Malformed `Signature-Input` or `Signature`: record `OATP-SIG-MALFORMED`, set OAL = 0, skip to V9.

**V2. Check signature parameters.**
- `alg`/key type not in `signature.algorithms`, or an `alg` parameter that does not name the
  resolved key's own algorithm (checked once the key is known in V4): `OATP-SIG-ALG`.
- Any required component not covered: `OATP-SIG-COMPONENTS`. The required list is always at least
  `@method`, `@authority`, `@path` and `signature-agent` (a policy cannot remove them; see
  agent-acceptance-policy.md 5), plus the mandatory additions in agent-acceptance-policy.md 6.2.
- `created` more than `max_skew_seconds` in the future, `expires` in the past, missing `expires`, or
  `expires - created` or `now - created` above `max_age_seconds`: `OATP-SIG-WINDOW`.
- Nonce required (6.2) but absent: `OATP-SIG-NONCE-MISSING`. A nonce is required for every method
  other than GET/HEAD and for every action other than `read` and `quote`, including `x-` extension
  actions, whatever the method.
- If the request has a body, recompute `Content-Digest` (RFC 9530, sha-256 or sha-512) and compare:
  `OATP-SIG-DIGEST` on mismatch.
If any error was recorded in V2, set OAL = 0 and skip to V9 (credentials cannot be bound to an
untrustworthy signature).

**V3. Derive `operator_id`** from `Signature-Agent` (credential-profiles.md 2.3). If its host
(lower case, trailing dot removed) equals the host of any `trust.deny_operators` entry, whatever the
path: record `OATP-OP-DENIED`, stop with `reject` (in `enforce` mode). Comparing whole `operator_id`
strings is not enough: a denied operator could return with a path-scoped `Signature-Agent` on the
same host (security review S-3).

**V4. Resolve the key.**
1. If the `Agent-Credential` header contains an AIC (`vct` `oatp:instance:0.1`), verify the AIC's
   JWS with a key from the directory at `operator_id` (`OATP-INST-ISSUER` on failure), check
   `iss` = `operator_id`, lifetime ≤ 24 h and validity window (`OATP-CRED-LIFETIME`,
   `OATP-CRED-EXPIRED`). The candidate signing key is the AIC's `cnf.jwk`.
2. Otherwise, fetch the key directory over HTTPS (cache bounded by `status.max_cache_seconds`) and
   select the key whose RFC 7638 thumbprint equals `keyid`. Not found after one forced refresh:
   `OATP-KEY-UNKNOWN`. Directory unreachable with no valid cached copy:
   `OATP-KEY-DIRECTORY-UNAVAILABLE`.
On either error set OAL = 0 and skip to V9.

**V5. Verify the signature** over the RFC 9421 signature base with the candidate key. Failure:
record `OATP-SIG-INVALID`, set OAL = 0, skip to V9. This is a failure even when R.signature is
`optional`.

**V6. Replay check.** If a nonce is present and `(operator_id, keyid, nonce)` is in the replay cache:
record `OATP-SIG-REPLAY`, set OAL = 0, skip to V9. Otherwise insert it. (Insert only after V5, so
unauthenticated requests cannot fill the cache.)

Q6 is now answered. OAL = 1 if `operator_id` is an origin (credential-profiles.md 2.3), else 0.
`agent_id` and software come from the AIC if present (Q1).

**V7. Verify each presented credential.** Parse `Agent-Credential` (oversized:
`OATP-CRED-TOO-LARGE`; unparsable item: `OATP-CRED-MALFORMED`, item ignored). For each SD-JWT VC
other than the AIC:
1. Look up `iss` in the trust state for the role implied by `vct` (operator → `operator-verifier`,
   delegation → `delegation-issuer`, assessment → `assessor`, any other `vct` → `identity-issuer`),
   applying [federation-and-trust-lists.md](federation-and-trust-lists.md) section 4. Self-issued
   assessments (`iss` = `operator_id`) and Mode B delegations are the two exceptions, resolved with
   the directory key and the principal key respectively. Issuer in `trust.deny_issuers`, unknown, or
   not trusted for that role: `OATP-CRED-ISSUER-UNTRUSTED`, credential ignored. Fully distrusted, or
   under staged distrust and not shown to predate it (federation-and-trust-lists.md 4.4: `iat` after
   T, not found in the issuer's issuance log before T, or a delegation or identity issuer):
   `OATP-CRED-DISTRUSTED`, ignored.
2. Verify the JWS and the disclosures (RFC 9901). Failure: `OATP-CRED-SIGNATURE`, ignored. A
   protected claim delivered through a disclosure, or a disclosure where the profile forbids one
   (credential-profiles.md 1.4): `OATP-CRED-MALFORMED`, ignored. All later checks use the processed
   claims.
3. Check `exp`/`nbf` (`OATP-CRED-EXPIRED`) and maximum lifetime (`OATP-CRED-LIFETIME`).
4. If `cnf` is present, check holder binding against the key verified in V5:
   `OATP-CRED-BINDING` on mismatch, ignored. (Identity credentials in Mode B bind to the principal
   key instead; see step V7.6.)
5. Status: if `status` is present, fetch or reuse the list, check signature, `exp` (required; an
   expired token is unavailable), a positive integer `ttl` if present (the cache never outlives
   `exp`), and the bit. Not 0:
   `OATP-CRED-REVOKED`, ignored. List unavailable: record `OATP-STATUS-UNAVAILABLE`; the credential
   is kept only if R.on_status_unavailable is `accept-and-report`. A credential that the profile
   requires to have status but has none: `OATP-CRED-MALFORMED`, ignored.
6. Type-specific checks:
   - **AOC**: `sub` = `operator_id` else `OATP-CRED-SUBJECT`. If the AOC has `cnf` and neither the
     AIC signer nor the request-signing key matches it: `OATP-CRED-BINDING`, ignored (the AOC's
     `cnf` binds the operator's key, not the instance key; step V7.4 does not apply to it). A `cnf`
     that yields no key thumbprint (for example `{}`) never matches.
     Otherwise OAL = max(1, min(`operator.assurance`, entry `max_level`)) when OAL was 1. Record
     `accountable_party` (Q8).
   - **ADC**: Mode A, or Mode B with a matching identity credential (else `OATP-DEL-CHAIN`). Compute
     effective owner assurance (credential-profiles.md 5.2, 5.3). Evaluate
     `authorization_details` against the action, origin and merchant-computed amount
     (5.4): `OATP-DEL-ACTION`, `OATP-DEL-AUDIENCE`, `OATP-DEL-CURRENCY`, `OATP-DEL-AMOUNT`,
     `OATP-DEL-TOTAL`.
   - **SAA**: `sub` = `operator_id` (`OATP-CRED-SUBJECT`), scope match (`OATP-ASSESS-SCOPE`), effective
     level per credential-profiles.md section 6.

**V8. Trust-list health** is checked out of band (section 5), not per request.

**V9. Compare with requirements R.** For each field:

| Requirement | Failure when | Code |
|---|---|---|
| `operator_assurance` | effective OAL < required | `OATP-OP-ASSURANCE` |
| `delegation: required` | no valid ADC for this action | `OATP-DEL-MISSING` (unless a more specific `OATP-DEL-*` was recorded) |
| `owner_assurance` | effective IAL < required | `OATP-OWNER-ASSURANCE` |
| `max_amount` | merchant-computed amount > cap, or other currency | `OATP-POLICY-AMOUNT` |
| `assessment_level` | effective ASL < required | `OATP-ASSESS-MISSING` if none valid, else `OATP-ASSESS-LEVEL` |
| `accountability: true` | no valid AOC with `accountable_party` | `OATP-ACCT-MISSING` |
| `on_status_unavailable: reject` | any `OATP-STATUS-UNAVAILABLE` on a credential needed to meet R | (already recorded) |

**V10. Decide.**
- No *blocking* errors: `accept`. Blocking errors are all codes except those recorded only on
  credentials that R did not need (for example an expired assessment on a `read`).
- Blocking errors and `mode: report`: `would-reject`, and the request proceeds.
- Blocking errors and `mode: enforce`: apply R's `on_fail` (`allow-and-report` → proceed and record
  `would-reject`; `challenge` → `challenge`; `reject` → `reject`).
- Spend ledger: when the request will proceed and an ADC was used for an amount, reserve the amount
  under (`iss`, `jti`) in the same atomic step as the V7 `max_total` check, so that no concurrent
  request can pass the check in between. Release the reservation if the merchant's transaction fails;
  keep it if it commits. A **transaction** is one merchant basket or order (its `txid`): an `order`
  followed by a `pay` of the same basket counts once, and the merchant MUST refuse a second payment
  of a basket already paid. Without that refusal one basket could be paid repeatedly while the
  ledger counted it once (security review S-2).

**V11. Record** the result for aggregate reporting (section 7).

## 4. Error codes

| Code | Step | Meaning |
|---|---|---|
| `OATP-SIG-MISSING` | V1 | No signature with an accepted tag, and one is required |
| `OATP-SIG-MALFORMED` | V1 | Signature headers cannot be parsed |
| `OATP-SIG-ALG` | V2 | Algorithm not accepted |
| `OATP-SIG-COMPONENTS` | V2 | A required component is not covered |
| `OATP-SIG-WINDOW` | V2 | `created`/`expires` outside the allowed window |
| `OATP-SIG-NONCE-MISSING` | V2 | Nonce required but absent |
| `OATP-SIG-DIGEST` | V2 | Body does not match `Content-Digest` |
| `OATP-OP-DENIED` | V3 | Operator on the policy deny list |
| `OATP-KEY-UNKNOWN` | V4 | `keyid` not in the operator's directory |
| `OATP-KEY-DIRECTORY-UNAVAILABLE` | V4 | Directory unreachable and no valid cached copy |
| `OATP-INST-ISSUER` | V4 | Instance credential not signed by a directory key of `operator_id` |
| `OATP-SIG-INVALID` | V5 | Cryptographic verification failed |
| `OATP-SIG-REPLAY` | V6 | Nonce already seen in the window |
| `OATP-CRED-TOO-LARGE` | V7 | `Agent-Credential` above the verifier's limit |
| `OATP-CRED-MALFORMED` | V7 | Credential cannot be parsed or lacks a required member |
| `OATP-CRED-ISSUER-UNTRUSTED` | V7 | Issuer unknown, denied, or not trusted for this role |
| `OATP-CRED-DISTRUSTED` | V7 | Issuer distrusted, or staged distrust covers this `iat` |
| `OATP-CRED-SIGNATURE` | V7 | Issuer signature or disclosure digest invalid |
| `OATP-CRED-EXPIRED` | V4, V7 | Outside `nbf`/`exp` |
| `OATP-CRED-LIFETIME` | V4, V7 | `exp - iat` above the type's maximum |
| `OATP-CRED-BINDING` | V7 | `cnf` does not match the request-signing key |
| `OATP-CRED-REVOKED` | V7 | Status bit not 0 |
| `OATP-STATUS-UNAVAILABLE` | V7 | Status list could not be fetched or verified |
| `OATP-CRED-SUBJECT` | V7 | `sub` does not equal `operator_id` |
| `OATP-DEL-CHAIN` | V7 | Principal-signed delegation without a matching identity credential |
| `OATP-DEL-ACTION` | V7 | Action not permitted by the delegation |
| `OATP-DEL-AUDIENCE` | V7 | This origin not in `locations` |
| `OATP-DEL-CURRENCY` | V7 | Transaction currency differs from the cap's currency |
| `OATP-DEL-AMOUNT` | V7 | Amount above `max_per_transaction` |
| `OATP-DEL-TOTAL` | V7 | Running total for this `jti` would exceed `max_total` |
| `OATP-ASSESS-SCOPE` | V7 | Assessment not for this operator, agent, version or action |
| `OATP-OP-ASSURANCE` | V9 | Operator assurance below requirement |
| `OATP-DEL-MISSING` | V9 | Delegation required, none valid |
| `OATP-OWNER-ASSURANCE` | V9 | Principal assurance below requirement |
| `OATP-POLICY-AMOUNT` | V9 | Amount above the policy's own cap |
| `OATP-ASSESS-MISSING` | V9 | Assessment required, none valid |
| `OATP-ASSESS-LEVEL` | V9 | Assessment below the required level |
| `OATP-ACCT-MISSING` | V9 | Accountable party required, none verified |
| `OATP-INTERNAL-ERROR` | any | The procedure failed for a reason not covered by another code; always `reject` |
| `OATP-TL-SIGNATURE` | §5 | Trust list JWS invalid or signed by an unpinned key |
| `OATP-TL-ROLLBACK` | §5 | Trust list `sequence` lower than last seen, or hash chain broken |
| `OATP-TL-STALE` | §5 | Trust list past `next_update` plus grace |
| `OATP-TL-UNAVAILABLE` | §5 | Trust list could not be fetched |

The `OATP-TL-*` codes are operational alerts, not per-request outcomes.

## 5. Trust-list maintenance (out of band)

The verifier refreshes each configured trust list at least daily and at `next_update`:

1. Verify the compact JWS with a key whose thumbprint is in the policy's `key_thumbprints`
   (`OATP-TL-SIGNATURE`: keep the previous copy). Any malformed input (a header that is not a JSON
   object, an unsupported key type) is `OATP-TL-SIGNATURE` too. Each list is refreshed on its own:
   a failure on one list MUST NOT stop the refresh of the others, or a bad file at one list URL
   would also hold back a distrust published on another (security review S-6).
2. `sequence` lower than the last seen (from durable storage, so this survives restarts), or equal
   with different content: `OATP-TL-ROLLBACK`; keep the previous copy and alert. When `sequence` is
   higher, the verifier MUST fetch every version in between from `<list_id>/history/<n>.jws`, check
   each signature, and check that every `previous_sha256` matches the version before it; any break,
   or a missing version: `OATP-TL-ROLLBACK`. (Skipping the check on gaps would let a list operator's
   compromised server hide a version.)
3. Past `next_update` by more than 7 days with no valid newer copy: `OATP-TL-STALE`; stop using the
   list's entries. Entries marked `distrusted` in the last valid copy stay distrusted.

## 6. HTTP responses

For `challenge` and `reject` the verifier responds `403 Forbidden` with an RFC 9457 problem details
body (`application/problem+json`):

```json
{
  "type": "urn:oatp:error:requirements-unmet",
  "title": "Agent requirements not met for this action",
  "status": 403,
  "action": "pay",
  "errors": ["OATP-OWNER-ASSURANCE", "OATP-ASSESS-MISSING"],
  "required": { "signature": "required", "owner_assurance": "ial2", "delegation": "required", "assessment_level": 1 },
  "policy": "https://shop.example/.well-known/agent-acceptance-policy"
}
```

- When the error is `OATP-SIG-MISSING` or `OATP-SIG-COMPONENTS`, the response SHOULD include an
  `Accept-Signature` field (RFC 9421 section 5) listing the required components and tag.
- `challenge` and `reject` differ only in intent: a `challenge` invites a retry with more
  credentials; a `reject` does not. Agents MUST NOT retry a `reject` with the same credentials.
- The body MUST NOT echo credential contents, issuer responses or internal state beyond the codes.

## 7. Recording for reports

For each request the verifier increments one counter keyed by (`operator_id` or `unsigned`,
`agent_id`, action, mode, decision) and one per error code, plus the observed OAL, ASL and IAL.
Nothing else from the request is retained for reporting. Report format and k-threshold:
agent-acceptance-policy.md section 8.

## 8. Worked example

A platform agent buys a £95 basket at `shop.example`, policy `enforce`, baseline `pay` rule.

1. V0: `POST /checkout/pay` → `pay`. R = signature required, OAL 1, `ial2`, delegation, ASL 1,
   accountability, status fail-closed.
2. V1-V6: Web Bot Auth signature, tag `web-bot-auth`, covers `@method`, `@authority`, `@path`,
   `content-digest`, `signature-agent`, `agent-credential`; nonce fresh; key from the AIC, whose
   signer is in the directory at `https://agents.platform.example`. OAL 1.
3. V7: AOC from `verify.idp-one.example` (operator-verifier, max 2) → OAL 2, accountable party
   recorded. ADC Mode A from the platform (delegation-issuer, max 2), `ial2`, `pay` permitted at
   `https://shop.example`, £95 ≤ £120 per transaction, ledger total 0 + 95 ≤ 200. SAA level 2 from
   `assess.lab-one.example`, version 2.4.1 within `^2.4.0`. All status bits 0.
4. V9: all requirements met; V10: `accept`. After the order commits, the ledger for this `jti`
   becomes £95. A second £120 basket would fail with `OATP-DEL-TOTAL`.
