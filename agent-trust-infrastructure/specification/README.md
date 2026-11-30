# Open Agent Trust Profiles (OATP) 0.1

**Status: Draft 0.1 — for discussion.** As of 30 November 2026. Not a standard, not implemented in
production, not submitted to any standards body. Written by a research project affiliated with
Codemind Ltd (UK); nothing here is a product or a recommendation to buy anything.

OATP lets a website or merchant answer eight questions about an agent it has never met, using
standards that already exist plus a few small profiles:

| # | Question | Answered by |
|---|---|---|
| Q1 | Who is this agent? | Agent Instance Credential (`agent_id`, software version) |
| Q2 | Who operates it? | Web Bot Auth `Signature-Agent` origin (OAL 1); Agent Operator Credential (OAL 2-3) |
| Q3 | Is the owner verified? | Delegation Credential (issuer-attested, or principal-signed with an identity credential) |
| Q4 | What authority was delegated? | Delegation Credential `authorization_details` (RFC 9396 RAR) |
| Q5 | Has it been security-assessed? | Security Assessment Attestation (open method, levels 1-3) |
| Q6 | Is the request genuine? | RFC 9421 signature with mandatory components, nonce and replay cache |
| Q7 | Are its credentials valid? | Enforced maximum lifetimes, status lists, trust-list distrust |
| Q8 | Who is accountable? | `accountable_party` in the Operator Credential; principal dispute escrow |

Why this shape: the research found no gap that needs a new identity or signing protocol, and among
the projects and standards it checked did not find a merchant-side acceptance policy for agent
identity signals, assessment attestations, shared issuer lists or an accountability claim
([../research-gap-analysis.md](../research-gap-analysis.md)). Adjacent work exists and was not all
examined (for example the IETF AIPREF working group on usage preferences, and open verifiers such as
OpenBotAuth); OATP is meant to compose with such work, not to replace it.

**Revision, 30 November 2026.** After an internal security review of the prototype (findings S-1 to
S-17 in [../prototype/README.md](../prototype/README.md#security-review-30-november-2026)), the
following normative text changed: fail-closed rule and `OATP-INTERNAL-ERROR`, fetch limits per
registrable domain plus a global cap, A/AAAA and extra blocked ranges (verification-procedure.md
1, 1.1); mandatory components a policy cannot remove, `alg` tied to the key, nonce for every action
other than `read`/`quote`, path normalisation and a strict fallback for classification
(agent-acceptance-policy.md 6.2, 6.4, 6.5); deny rules by host, trailing-dot refusal, limits on
selective disclosure, status-token `exp`, Mode B identity lifetime, the ledger keyed by (`iss`, `jti`)
with atomic reservation and one count per transaction (credential-profiles.md 1.1, 1.2, 2.3, 5.3,
5.4); issuance-log check for staged distrust, gap-free sequences and durable anti-rollback state
(federation-and-trust-lists.md 3, 4.4; verification-procedure.md 5).

## Documents

| Document | Kind | Contents |
|---|---|---|
| [agent-acceptance-policy.md](agent-acceptance-policy.md) | normative | Policy document, DNS record, modes, requirements, baseline profile, reporting |
| [credential-profiles.md](credential-profiles.md) | normative | Four SD-JWT VC profiles, the `Agent-Credential` header, holder binding, OAL |
| [verification-procedure.md](verification-procedure.md) | normative | Step-by-step verifier algorithm, error codes, HTTP responses |
| [federation-and-trust-lists.md](federation-and-trust-lists.md) | normative | Roles, trust-list format, combination rules, staged distrust, transparency |
| [assessment-levels.md](assessment-levels.md) | normative | Open security-assessment method: controls C1-C10, levels, tests, who may assess |
| [privacy.md](privacy.md) | normative + guidance | What each party learns, correlation handles, selective disclosure, escrow |
| [schemas/](schemas/) | normative | JSON Schemas (2020-12) for the policy, four credentials, trust list, report |
| [examples/](examples/) | informative | One valid example per schema (placeholder keys and domains) |
| [../architecture.md](../architecture.md) | informative | Components, sequence diagrams, question-to-standard mapping |
| [../threat-model/](../threat-model/README.md) | informative | STRIDE plus 15 agent-specific threats, abuse cases |

Every example in `examples/` was checked against its schema with a JSON Schema 2020-12 validator on
30 November 2026, together with negative checks (unknown action, invalid mode, distrust without
reason, broken hash chain).

## Design principles

1. **Compose, do not invent.** No new cryptography, token format or identifier scheme. New material
   is limited to one policy document, four claim sets, one RAR type, one header, a trust-list payload,
   an assessment method, error codes and a report format ([../architecture.md](../architecture.md)
   section 5).
2. **Relying parties decide.** The merchant's policy, not an issuer or a network, sets what each
   action needs.
3. **Report before enforce.** Every policy can run in `report` mode first, as DMARC `p=none` did.
4. **A free path exists.** Domain control gives OAL 1, self-assessment gives ASL 1, and a principal
   can delegate with a wallet credential they already hold. The baseline lets such agents read,
   quote and, with a verified principal, book.
5. **No root.** Trust lists compete; relying parties pin the ones they choose; this project runs none.
6. **Short-lived by default, revocable when not.** Maximum lifetimes are enforced by verifiers.
7. **Minimum disclosure.** Merchants learn assurance levels and accountability routes, not identity
   documents.

## Conformance roles

| Role | Must implement |
|---|---|
| Verifier | verification-procedure.md in full; agent-acceptance-policy.md sections 5-8; trust-list rules; fetching rules |
| Agent | Web Bot Auth signing with the mandatory components; `Agent-Credential`; disclosure ceiling; C2 before signing |
| Operator | key directory; AIC issuance; `abuse_contact`; at least a level 1 self-assessment to meet the baseline for `order`/`pay` |
| Credential issuer | the relevant profile in credential-profiles.md; status lists; issuance log (operator verifiers and assessors) |
| Trust-list operator | federation-and-trust-lists.md sections 3, 5 and 6 |

## Normative references

RFC 2119 and RFC 8174 (key words); RFC 3339 (timestamps); RFC 5234 (ABNF); RFC 7515 (JWS);
RFC 7638 (JWK thumbprint); RFC 8615 (well-known URIs); RFC 9396 (Rich Authorization Requests);
RFC 9421 (HTTP Message Signatures); RFC 9457 (Problem Details); RFC 9530 (Digest Fields);
RFC 9651 (Structured Field Values); RFC 9901 (SD-JWT); draft-ietf-oauth-sd-jwt-vc (SD-JWT VC);
draft-ietf-oauth-status-list (Token Status List); draft-ietf-webbotauth-httpsig-protocol-01 (Web Bot
Auth); W3C Bitstring Status List v1.0 and Verifiable Credentials Data Model v2.0 (informative
encoding); did:web (W3C CCG draft, informative); NIST SP 800-63-4 (IAL names); ISO 3166-1, ISO 4217,
ISO 18245. Drafts are cited at their state on 30 November 2026 (clm-ati-standards-003, -034).

## Open issues

| Id | Issue |
|---|---|
| OI-1 | `Agent-Credential` header name, `vct` strings, `_agent-policy` DNS label (RFC 8552 underscore registry) and the well-known suffix are provisional and unregistered. Align with the Web Bot Auth WG before 1.0. |
| OI-2 | Operators on shared key-directory hosts (path-scoped `Signature-Agent`, for example OpenBotAuth's registry, clm-ati-projA-019) get OAL 0 for the operator. A safe rule for path-scoped operators is needed. |
| OI-3 | A self-hosting principal who is also the operator cannot meet `accountability: true` without an Operator Credential. Should a Mode B chain with an escrow-capable identity issuer satisfy it? The prototype will show the gap (test `e2e_self_hosted_agent_free_path_reads_and_quotes_and_learns_pay_requirements`). |
| OI-4 | Whether EU Digital Identity Wallets and other wallets will let a holder key sign an arbitrary Delegation Credential (Mode B). Not verified. |
| OI-5 | W3C VC 2.0 + Bitstring Status List adapter (credential-profiles.md section 7). |
| OI-6 | The injection test suite for assessment level 3 is not written. |
| OI-7 | Cryptographic identity escrow instead of issuer-held escrow. |
| OI-8 | Cross-merchant total spend caps cannot be enforced by any one merchant. |
| OI-9 | How unsigned traffic is counted for volume tiers. |
| OI-10 | Whether payment-network keys (Visa TAP, Mastercard Agent Pay directories) should map to an OAL by a published rule rather than local configuration. |

## Prototype behaviours

The prototype (planned under `../prototype/`) is a test vehicle, not a product. Constraints from
AGENTS.md section 2: Node.js with no runtime dependencies (`node:crypto` for Ed25519 and ES256,
`node:zlib` for status lists, `node:test` for tests); all DNS and HTTPS fetches are stubbed or
served by a local test server; every key, issuer and trust list is generated at test time and is
test-only; nothing is sent to any third party.

It must demonstrate each behaviour below as a named test. Group J tests the central hypothesis and
comes first in priority; the others prove each mechanism.

**A. Policy**
1. `policy_txt_record_points_to_well_known`: TXT `v=OATP1; u=…` is found and the document fetched.
2. `policy_digest_pin_mismatch_is_ignored_by_agent`: `h` mismatch → agent treats the policy as absent.
3. `policy_schema_rejects_unknown_action`: unknown members or actions fail validation.
4. `policy_report_mode_never_blocks`: every failing request proceeds and is recorded `would-reject`.
5. `policy_tier_raises_requirements_above_volume`: request 5,001 of the day from one operator needs a signature.
6. `policy_action_from_route_not_agent`: an agent-supplied action label is ignored.
7. `policy_baseline_fills_missing_fields`: omitted fields take the baseline values.
8. `policy_max_amount_applies_even_if_delegation_allows_more`: `OATP-POLICY-AMOUNT`.
9. `problem_details_on_reject_and_challenge`: 403 `application/problem+json` with codes, plus `Accept-Signature` when the signature is missing.

**B. Signature and keys**
10. `sig_valid_signed_get_accepted`
11. `sig_unsigned_read_allowed_by_baseline`
12. `sig_unsigned_pay_rejected_with_problem_details`: `OATP-SIG-MISSING`.
13. `sig_invalid_signature_fails_even_when_optional`: `OATP-SIG-INVALID` on a `read`.
14. `sig_body_tamper_rejected`: `OATP-SIG-DIGEST`.
15. `sig_required_component_missing_rejected`: `OATP-SIG-COMPONENTS`.
16. `sig_window_expired_rejected`: `OATP-SIG-WINDOW`.
17. `sig_replayed_nonce_rejected`: `OATP-SIG-REPLAY`.
18. `sig_cross_site_replay_rejected`: same request at a second origin fails.
19. `sig_post_without_nonce_rejected`: `OATP-SIG-NONCE-MISSING`.
20. `key_unknown_keyid_rejected`: `OATP-KEY-UNKNOWN`.
21. `key_removed_from_directory_rejected_after_cache_ttl`
22. `fetch_refuses_private_address_signature_agent`: no fetch to private or link-local addresses.

**C. Operator and instance**
23. `oal_domain_control_only_yields_level_1`
24. `oal_path_scoped_signature_agent_yields_level_0`
25. `operator_credential_raises_to_level_2`
26. `operator_credential_subject_mismatch_rejected`: `OATP-CRED-SUBJECT`.
27. `operator_credential_untrusted_issuer_ignored`: falls back to OAL 1; `OATP-OP-ASSURANCE` if 2 is required.
28. `operator_credential_key_pin_blocks_new_directory_key`: AOC `cnf` defeats a hijacked directory.
29. `operator_denylist_rejected`: `OATP-OP-DENIED`.
30. `instance_credential_binds_ephemeral_key`: request signed by a key not in the directory verifies via AIC.
31. `instance_credential_not_signed_by_directory_key_rejected`: `OATP-INST-ISSUER`.
32. `instance_credential_over_24h_rejected`: `OATP-CRED-LIFETIME`.

**D. Delegation and owner**
33. `delegation_missing_for_order_rejected`: `OATP-DEL-MISSING`.
34. `delegation_wrong_audience_rejected`: `OATP-DEL-AUDIENCE`.
35. `delegation_action_not_permitted_rejected`: `OATP-DEL-ACTION`.
36. `delegation_amount_over_per_transaction_cap_rejected`: `OATP-DEL-AMOUNT`.
37. `delegation_amount_taken_from_merchant_cart_not_agent`: an agent-declared lower amount is ignored.
38. `delegation_total_cap_enforced_across_requests`: `OATP-DEL-TOTAL` on the third of three £80 orders against £200.
39. `delegation_currency_mismatch_rejected`: `OATP-DEL-CURRENCY`.
40. `delegation_bound_to_other_key_rejected`: `OATP-CRED-BINDING`.
41. `delegation_without_cnf_rejected`: bearer mandates refused.
42. `delegation_principal_signed_with_identity_credential_accepted`: Mode B chain verifies.
43. `delegation_principal_signed_without_identity_credential_rejected`: `OATP-DEL-CHAIN`.
44. `delegation_principal_signed_over_24h_rejected`
45. `owner_assurance_capped_by_trust_list_level`: `ial3` claim from a `max_level` 2 issuer counts as `ial2`.

**E. Status and lifetime**
46. `status_revoked_delegation_rejected`: `OATP-CRED-REVOKED`.
47. `status_unavailable_pay_fails_closed`
48. `status_unavailable_book_accepts_and_reports`
49. `short_lived_credential_needs_no_status`
50. `credential_lifetime_over_type_maximum_rejected`

**F. Assessment and accountability**
51. `assessment_level_below_required_rejected`: `OATP-ASSESS-LEVEL`.
52. `assessment_expired_rejected`
53. `assessment_out_of_version_scope_rejected`: `OATP-ASSESS-SCOPE`.
54. `assessment_self_issued_capped_at_level_1`
55. `assessment_without_instance_credential_capped_at_level_1`
56. `assessment_by_issuer_above_its_max_level_capped`
57. `accountability_missing_rejected_for_order`: `OATP-ACCT-MISSING`.

**G. Federation**
58. `trust_list_bad_signature_ignored`: `OATP-TL-SIGNATURE`, previous copy kept.
59. `trust_list_rollback_rejected`: `OATP-TL-ROLLBACK`.
60. `trust_list_staged_distrust_by_issue_date`
61. `trust_list_distrust_veto_across_lists`
62. `trust_list_stale_beyond_grace_dropped`: `OATP-TL-STALE`.
63. `trust_list_min_lists_two_requires_both`

**H. Privacy**
64. `agent_discloses_no_more_than_policy_ceiling`
65. `agent_refuses_disclosure_to_other_origin`
66. `verifier_result_omits_undisclosed_claims`
67. `pairwise_id_differs_per_origin`

**I. Reporting**
68. `report_contains_counts_only`: no URLs, IPs, nonces, `jti`, status indexes or pairwise ids.
69. `report_folds_rows_below_k_threshold`
70. `report_validates_against_schema`

**J. End to end (the hypothesis)**
71. `e2e_unknown_platform_agent_answers_eight_questions`: a never-seen platform agent pays; the result has a verified, non-null answer for each of Q1-Q8.
72. `e2e_self_hosted_agent_free_path_reads_and_quotes_and_learns_pay_requirements`: domain-only agent with self-assessment and a Mode B mandate reads, quotes and books; `order` and `pay` return 403 problem details naming exactly what is missing (expected `OATP-ACCT-MISSING`, see OI-3).
73. `e2e_self_hosted_agent_with_escrow_operator_credential_can_pay`: the same agent plus an `issuer-escrow` AOC pays.
74. `e2e_injected_instruction_cannot_exceed_mandate`: injected page content cannot produce a signed over-cap request; a forced one is rejected by the merchant.
75. `e2e_report_mode_then_enforce_same_traffic`: identical traffic gives `would-reject` rows in report mode and `reject` in enforce mode, with the same error codes.

If test 71 cannot pass using only the mechanisms above, the failing step identifies the new
mechanism that is genuinely needed; record it as a finding rather than patching around it.
