# OATP threat model

**Status: Draft 0.1 — for discussion.** As of 30 November 2026. Covers the design in
[../architecture.md](../architecture.md) and [../specification/](../specification/README.md).
Narrative attack scenarios are in [abuse-cases.md](abuse-cases.md). Test names refer to the
prototype behaviour list in [../specification/README.md](../specification/README.md#prototype-behaviours).

## 1. Scope, assets and assumptions

**Assets:** the merchant's goods and money; the principal's money and personal data; the operator's
keys and reputation; issuers' and assessors' signing keys; the integrity of trust lists; the
privacy of who uses which agent where.

**Trust boundaries:** (1) agent to merchant over the internet; (2) model to signer inside the agent
runtime; (3) verifier to fetched documents (directories, status lists, trust lists, policies);
(4) issuers and assessors to the parties they vouch for; (5) relying party to the trust-list
operators it chose.

**Assumptions:** TLS and the Web PKI work for HTTPS fetches; Ed25519 and P-256 are unbroken; the
merchant's own route configuration and order state are not compromised; at least one trust list a
relying party chose is honest. Where an assumption fails, the residual risk says so.

**Out of scope:** model alignment; payment-scheme fraud controls; bot detection of unsigned
traffic; denial of service at the network layer.

## 2. STRIDE summary

| Category | Threat in OATP | Main mitigations | Section |
|---|---|---|---|
| Spoofing | Stolen agent or directory key; hijacked operator domain; fake issuer; Sybil operators | Short-lived AIC keys, C1 key custody, AOC `cnf` pin, trust lists, OAL ≥ 2 for high-value actions, per-operator tiers | T-01, T-03, T-10, T-11 |
| Tampering | Modified body or path; edited policy; forged or rolled-back trust list | Mandatory covered components and `content-digest`; DNS `h` pin; JWS with pinned keys and hash chain | T-05, T-07, T-13 |
| Repudiation | Principal denies the mandate; operator denies the request | Holder-bound signed mandates; signed requests; C4 audit trail; escrowed principal identity | T-02, T-04 |
| Information disclosure | Cross-site tracking; over-disclosure to a hostile policy; leaks in errors and reports | Instance keys per principal and session, pairwise ids, batch credentials, whole-list status, disclosure ceiling, count-only reports | T-07, T-09 |
| Denial of service | Status host outage blocks payments; SSRF and fetch amplification; replay-cache exhaustion | Per-action `on_status_unavailable`, caching, fetch rules, replay insert only after verification | T-12, T-14 |
| Elevation of privilege | Agent exceeds mandate; action misclassification; level inflation by an issuer | C2 enforcement before signing; merchant-computed amount; merchant-side action classification; `max_level` caps | T-02, T-06, T-08 |

## 3. Agent-specific threats

Each entry gives the threat, mitigations with spec references, residual risk, and the prototype tests
that demonstrate the mitigation.

### T-01 Key theft

- **Threat:** an attacker obtains an agent's request-signing key, an operator's directory key, or an
  AIC-signing key, and signs requests as that agent.
- **Mitigations:** instance keys live at most 24 hours (credential-profiles.md 4); delegations are
  bound to one key (`cnf.jkt`), so a stolen instance key without its delegation reaches only
  `read`/`quote`; C1 requires non-exportable keys kept out of model context; removing a key from the
  directory revokes it within the cache bound (900 s default); C10 incident disclosure.
- **Residual:** a stolen key **and** its delegation work until expiry or revocation plus cache time,
  within the mandate's caps. A stolen directory key lets the attacker mint AICs until rotation; the
  AOC `cnf` pin limits that only if the pinned key is a different, better-guarded key.
- **Tests:** `key_removed_from_directory_rejected_after_cache_ttl`, `delegation_bound_to_other_key_rejected`,
  `instance_credential_over_24h_rejected`.

### T-02 Delegated-scope escalation

- **Threat:** an agent (buggy, malicious or injected) acts beyond its mandate: higher amount, other
  merchant, other action, after expiry, or many purchases that together exceed the total.
- **Mitigations:** the verifier checks action, origin, per-transaction cap and currency against a
  merchant-computed amount (verification-procedure.md V7, V9); per-merchant running total per
  (`iss`, `jti`), reserved atomically with the check and counting each transaction (basket) once,
  with a paid basket refused a second payment; limits cannot be made selectively disclosable
  (credential-profiles.md 1.1 rule 7), so a holder cannot withhold `max_total`; policy `max_amount`
  applies regardless; `"*"` audience cannot permit `pay` without a per-transaction cap; C2 requires
  the agent to refuse before signing.
- **Residual:** `max_total` across **different** merchants is not enforceable by any one merchant
  (open issue OI-8); the issuer or agent must enforce it. A mandate with `"*"` audience and a cap of
  £X can be spent £X at a time at many merchants until expiry. A merchant running several verifier
  nodes without shared atomic ledger storage can let concurrent payments each pass the check.
  Before the security review of 30 November 2026 the prototype let the same basket be paid
  repeatedly (S-2) and let a holder drop a selectively disclosable `max_total` (S-7).
- **Tests:** `delegation_amount_over_per_transaction_cap_rejected`, `delegation_wrong_audience_rejected`,
  `delegation_action_not_permitted_rejected`, `delegation_total_cap_enforced_across_requests`,
  `delegation_amount_taken_from_merchant_cart_not_agent`, `policy_max_amount_applies_even_if_delegation_allows_more`.

### T-03 Issuer compromise or mis-issuance

- **Threat:** an operator verifier, delegation issuer, identity issuer or assessor issues false
  credentials, through compromise (as DigiNotar, clm-ati-history-012, -013) or negligence.
- **Mitigations:** issuers are trusted only per role and up to `max_level`; trust lists can suspend,
  stage distrust by issue date, or distrust (federation-and-trust-lists.md 4); `distrust_veto` lets
  any chosen list raise the alarm; `min_lists` > 1 requires agreement; operators can watch issuance
  logs for AOCs and SAAs they never requested (6); status lists revoke individual credentials.
- **Residual:** detection depends on someone noticing. Delegation and identity issuers are not
  logged (privacy), so their mis-issuance is found only through disputes, and staged distrust of
  them is full distrust. **Backdating:** the issuer writes `iat` itself, so a rogue or compromised
  issuer key can set `iat` before the staged-distrust date T (an AOC then lasts up to 365 days).
  The procedure therefore accepts an earlier credential only if it appears in the issuer's issuance
  log before T (federation-and-trust-lists.md 4.4). That defence is only as good as the log: one run
  by the same compromised issuer, without signed checkpoints already seen by others, can be
  backfilled. The prototype's log is plain JSON without checkpoints.
- **Tests:** `trust_list_staged_distrust_by_issue_date` (including a backdated credential), `s8_staged_distrust_is_full_distrust_for_unlogged_roles`, `trust_list_distrust_veto_across_lists`,
  `operator_credential_untrusted_issuer_ignored`, `assessment_by_issuer_above_its_max_level_capped`.

### T-04 Collusion

- **Threat:** (a) an assessor rubber-stamps an operator it is paid by; (b) an operator verifier
  issues OAL 2 to shell companies; (c) a merchant and an issuer combine data to de-anonymise
  principals; (d) an operator and a delegation issuer under common control invent principals.
- **Mitigations:** (a) assessor independence rules and lead-assessor rotation (assessment-levels.md
  6), scoped and short-lived attestations, merchants can require `min_lists` > 1; (b) issuance
  logs and inclusion policies with audit evidence; (c) pairwise ids, batch issuance, escrow
  release rules with logging and yearly counts (privacy.md 5); (d) trust-list entries are per
  issuer, so a list can decline platforms that issue delegations for their own agents, or give them
  a lower `max_level`.
- **Residual:** (c) cannot be prevented cryptographically with SD-JWT; (d) is the normal case for
  platform agents (Mode A) and is accepted risk: the platform is also the accountable party.
- **Tests:** `trust_list_min_lists_two_requires_both`, `pairwise_id_differs_per_origin`,
  `owner_assurance_capped_by_trust_list_level`.

### T-05 Replay

- **Threat:** reuse of a captured signed request at the same site (double order), at another site
  (cross-site), or reuse of a credential presentation with a different request.
- **Mitigations:** nonce mandatory for unsafe methods and for every action other than `read` and
  `quote`, whatever the method; replay cache keyed by operator, key and nonce for the whole validity
  window; `max_age_seconds` 300 by default; signature must cover `@authority`, `@method`, `@path`,
  `@query`, `content-digest` and `agent-credential`, so a presentation is bound to one request at one
  origin (credential-profiles.md 2.2). A policy cannot remove `@authority`, `@method`, `@path` or
  `signature-agent` from the required list (agent-acceptance-policy.md 6.2); before the security
  review of 30 November 2026 it could, and the prototype then accepted a cross-site replay (S-4). Cloudflare's
  approach (expiry only, no nonce check, clm-ati-standards-005) is not enough for payments.
- **Residual:** a verifier cluster without a shared replay cache can accept one replay per node;
  restarts lose an in-memory cache (the procedure requires persistence or rejecting pre-start
  signatures for every request that needs a nonce).
- **Tests:** `s4_policy_cannot_drop_mandatory_components`, `s16_get_routes_for_strict_actions_need_a_nonce`, `sig_replayed_nonce_rejected`, `sig_cross_site_replay_rejected`, `sig_post_without_nonce_rejected`,
  `sig_body_tamper_rejected`, `sig_required_component_missing_rejected`, `sig_window_expired_rejected`.

### T-06 Prompt-injected agent

- **Threat:** content the agent reads (a product page, a review, an email) instructs it to buy, pay,
  disclose data or contact another site.
- **Mitigations:** OATP assumes injection succeeds (as AP2 does, clm-ati-payments-004) and bounds the
  damage: C2 and C8 require the signer to refuse anything outside the mandate; the merchant's verifier
  independently rejects out-of-mandate requests; C3 human confirmation above a threshold; the
  disclosure ceiling limits what can leak to a site.
- **Residual:** an injected agent can still do anything **inside** its mandate (buy the wrong item up
  to the cap at an allowed merchant). OATP narrows the blast radius; it does not prevent the injection.
- **Tests:** `e2e_injected_instruction_cannot_exceed_mandate`, `agent_discloses_no_more_than_policy_ceiling`.

### T-07 Policy downgrade or tampering

- **Threat:** (a) an attacker changes the merchant's published policy to demand more disclosure
  (harvesting) or less (so agents present too little and fail); (b) a CDN or plugin applies a weaker
  policy than the merchant intends; (c) `enforce` is silently switched to `report`.
- **Mitigations:** (a) optional DNS `h` pin needs DNS and web control together; agents never disclose
  beyond the ceiling or to other origins; (b) third-party verifiers send aggregate reports to the
  merchant's `rua`, which show the mode and policy id applied; (c) reports carry `mode` per row.
  Unknown policy members are rejected, so no field can be silently ignored.
- **Residual:** without `h` and DNSSEC, a web-only compromise can publish a hostile policy; agents
  then over-disclose up to what the hostile policy lists, but only to that compromised origin.
- **Tests:** `policy_digest_pin_mismatch_is_ignored_by_agent`, `policy_schema_rejects_unknown_action`,
  `policy_report_mode_never_blocks`, `report_contains_counts_only`.

### T-08 Action misclassification

- **Threat:** an agent labels a payment request as `read` to fall into the weakest rule.
- **Mitigations:** the verifier classifies by its own routes only, on the path as its router
  normalises it; unclassified unsafe methods are treated as the strictest configured action, `pay`
  under the baseline (agent-acceptance-policy.md 6.5). Raw prefix matching would miss
  `/checkout//pay` or `/checkout/%70ay` where a framework routes them to the payment handler
  (security review S-9).
- **Residual:** a merchant that misconfigures its routes, or whose classifier normalises paths
  differently from its router, exposes itself. Reports showing `pay`
  amounts on `read` would be visible only in its own logs.
- **Tests:** `policy_action_from_route_not_agent`.

### T-09 Privacy correlation and tracking

- **Threat:** merchants, issuers or report recipients link a principal's activity across sites
  using stable keys, credential signatures, status indexes, pairwise ids or report rows.
- **Mitigations:** see [../specification/privacy.md](../specification/privacy.md) section 3: instance
  keys per principal and session, single-use credential batches, whole-list status, pairwise ids,
  disclosure only on request, reports without identifiers and with k = 5 folding.
- **Residual:** SD-JWT is linkable when the same credential is shown twice; issuer-merchant collusion;
  IP-level tracking; small-population re-identification.
- **Tests:** `pairwise_id_differs_per_origin`, `verifier_result_omits_undisclosed_claims`,
  `report_folds_rows_below_k_threshold`, `agent_refuses_disclosure_to_other_origin`.

### T-10 Sybil operators

- **Threat:** an abuser registers many domains, each with its own key directory, to get OAL 1 many
  times, evade per-operator volume tiers, and replace denied operators instantly.
- **Mitigations:** OAL 1 buys only what the baseline allows for domain control (`read`, `quote`, and
  `book`/`order`/`pay` only with a verified principal's delegation, which the abuser must also
  obtain); merchants can require OAL 2 for any action; verified identity at OAL 2 is the Sybil cost;
  denials can target issuers as well as operators.
- **Residual:** OAL 1 is cheap by design, so tiers keyed on `operator_id` can be evaded by spreading
  load. Rate limiting of unsigned and OAL 1 traffic stays with existing bot management.
- **Tests:** `oal_domain_control_only_yields_level_1`, `policy_tier_raises_requirements_above_volume`,
  `operator_denylist_rejected`.

### T-11 DNS hijack

- **Threat:** (a) hijack of the merchant's DNS to publish a hostile `_agent-policy` record; (b) hijack
  of the operator's domain to publish attacker keys in its directory and inherit its reputation and
  AOC; (c) hijack of an issuer's or trust-list operator's domain.
- **Mitigations:** (a) the policy document must still come over HTTPS and match `h`; DNSSEC
  RECOMMENDED; (b) AOC `cnf` pins the operator's AIC-signing key, so a new directory key does not
  carry OAL ≥ 2 (credential-profiles.md 3.2); issuance logs show unexpected AOCs; (c) trust-list keys
  are pinned by thumbprint in the policy, not discovered via DNS, and issuer keys come from the
  trust list's `jwks_uri`; a mismatch across lists means only common keys are used.
- **Residual:** an operator without an AOC `cnf` pin loses everything above OAL 1 to a domain
  hijacker until revocation; an issuer whose `jwks_uri` host is hijacked can be impersonated until a
  trust list reacts. DNSSEC validation coverage is around 40% of users (clm-ati-history-021).
- **Tests:** `operator_credential_key_pin_blocks_new_directory_key`, `trust_list_bad_signature_ignored`.

### T-12 Revocation lag

- **Threat:** a revoked key, delegation or attestation keeps working while caches are warm or status
  hosts are down.
- **Mitigations:** short maximum lifetimes enforced by verifiers; status cache bound 900 s by default;
  directory cache bound the same; fail-closed for `order`/`pay` when status is unavailable; staged
  distrust for issuers.
- **Residual:** up to `max_cache_seconds` plus issuer reaction time; fail-closed turns a status-host
  outage into lost sales for that issuer's credential holders, which is the trade-off merchants set
  per action.
- **Tests:** `status_revoked_delegation_rejected`, `status_unavailable_pay_fails_closed`,
  `status_unavailable_book_accepts_and_reports`, `short_lived_credential_needs_no_status`.

### T-13 Trust-list operator compromise, rollback or freeze

- **Threat:** an attacker serves an old list (before a distrust), forges a list, or a list operator
  stops publishing.
- **Mitigations:** JWS with keys pinned in the policy; anti-rollback on `sequence`, with the
  last-seen sequence and digest in durable storage so a restart does not reset it; hash chain via
  `previous_sha256`, walked through `/history/` across any gap; each list refreshed independently,
  so a malformed file at one list URL raises an alert without stopping the others (before the
  security review of 30 November 2026 it threw and froze every list, S-6); stale lists dropped
  7 days after `next_update`; distrusts persist from the last valid copy.
- **Residual:** a verifier that first sees a list after the rollback has nothing to compare against;
  a compromised list signing key works until relying parties update their pins; a verifier that
  keeps the last-seen sequence only in memory re-opens rollback at every restart.
- **Tests:** `trust_list_rollback_rejected`, `trust_list_stale_beyond_grace_dropped`, `trust_list_bad_signature_ignored`, `s6_bad_trust_list_raises_an_alert_and_others_still_refresh`, `s11_trust_list_rollback_survives_restart_and_gaps_walk_history`.

### T-14 Verifier abuse (SSRF, amplification, resource exhaustion)

- **Threat:** `Signature-Agent` or status `uri` values point at internal addresses or at a victim;
  floods of random signatures fill caches; malformed input crashes the verifier.
- **Mitigations:** fetching rules (verification-procedure.md 1.1), including A and AAAA lookups and
  NAT64, 6to4, multicast and benchmarking ranges; status lists fetched only after issuer verification
  and only from the issuer's host; replay-cache insertion only after signature verification;
  directory fetches limited per registrable domain and globally, with bounded caches; any exception
  ends in `reject`, and request bodies are size-limited.
- **Residual:** CPU cost of signature verification on junk traffic remains, and junk values can use
  up the global directory-fetch budget for a minute at a time, delaying new operators. Before the
  security review of 30 November 2026 a JWS header of `null` crashed the prototype without any key
  (S-1), and the per-`operator_id` rate limit let 50 junk requests make 50 fetches to one victim
  (S-5); the earlier claim that the limit prevented amplification was wrong.
- **Tests:** `fetch_refuses_private_address_signature_agent`, `s1_null_jws_header_rejects_instead_of_crashing`, `s5_random_signature_agents_cannot_amplify_fetches`, `s17_special_purpose_addresses_and_aaaa_are_blocked`.

### T-15 Report spoofing and poisoning

- **Threat:** fake aggregate reports mislead a merchant into tightening or loosening its policy, or
  mislead an operator.
- **Mitigations:** reports are signed with RFC 9421 by the sender's own key directory; recipients
  MAY ignore unsigned reports; reports carry the `policy_id` they were produced under.
- **Residual:** a real but malicious verifier (for example a hostile CDN) can lie in its counts.
- **Tests:** `report_validates_against_schema`.

## 4. Summary of residual risks the design accepts

1. Mandate abuse inside the mandate (T-06), and cross-merchant totals (T-02).
2. SD-JWT linkability and issuer-merchant collusion (T-09).
3. Up to one cache period of revocation lag (T-12).
4. Cheap OAL 1 identities (T-10), by design, for inclusion.
5. Dependence on relying parties choosing honest, independent trust lists (T-03, T-13), and on
   issuance logs that a distrusted issuer cannot backfill (T-03).
6. No forcing function for adoption (architecture.md section 7), which is not a security threat but
   determines whether any of these mitigations is ever deployed.
