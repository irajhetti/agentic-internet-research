# OATP Privacy Considerations

**Status: Draft 0.1 — for discussion.** As of 30 November 2026. Part of the OATP suite; see
[README](README.md). Key words as in BCP 14 (RFC 2119, RFC 8174) when in capitals.

## 1. Goal

Today's agent projects either reveal the owner to one vendor (Alien, Skyfire, Beltic) or give
anonymity with nobody accountable (World ID nullifiers, Groundmark Level 0)
(research-gap-analysis.md gap 5). OATP aims for the middle: **a merchant learns that a verified,
accountable party stands behind a request, at a stated assurance level, without learning who the
principal is unless a dispute justifies it.** Data minimisation is also a legal duty for UK and EU
relying parties under the GDPR principle of data minimisation; this document is not legal advice.

## 2. What each party learns

| Party | Learns | Does not learn |
|---|---|---|
| Merchant (relying party) | operator_id, agent_id, software version; operator assurance, jurisdiction, accountable-party contacts; principal assurance level and entity type; mandate scope and caps; assessment level and assessor; pairwise id only if its policy asks | principal's name, address, document data; operator legal name if a natural person and not asked; the principal's activity at other merchants |
| Operator | everything its agent does for the principal (it runs the agent) | nothing new from OATP |
| Operator verifier | the operator's identity (it verified it) | which merchants the agent visits |
| Delegation issuer (Mode A) | the principal and the mandate it signed | where and when the mandate is used, unless it also runs the agent |
| Identity issuer (Mode B) | nothing at presentation time | where its credential is presented |
| Status-list host | that some verifier fetched a list (whole lists only) | which credential was checked |
| Trust-list operator | that a verifier fetched its list | anything about requests |
| Report recipients | per-operator counts by action, decision and error, rows under 5 folded | URLs, IPs, nonces, credential ids, pairwise ids, times within the period |

## 3. Correlation handles and mitigations

| Handle | Risk | Mitigation (normative where marked) |
|---|---|---|
| Request-signing key / `keyid` | Links all requests from one key across merchants | Operators SHOULD use AIC instance keys per principal and per session, so a key does not span principals; MUST NOT reuse one instance key across principals. |
| `agent_id`, `instance` | Stable per product, so not personal; `instance` could be | `instance` SHOULD NOT be stable across principals or sessions. |
| Issuer signature over a credential | Same credential presented twice is linkable (SD-JWT gives no unlinkability) | Issuers of delegations and identity credentials SHOULD issue batches of single-use credentials; agents SHOULD use each at one merchant only. |
| Status list index | The index is a stable per-credential value | Lists ≥ 131,072 entries (clm-ati-standards-032); verifiers fetch whole lists (MUST NOT query per credential); indexes allocated at random. |
| `pairwise_id` | Correlation if not pairwise | MUST differ per relying-party origin; derived by the issuer, e.g. HMAC(issuer secret, principal ‖ origin); disclosed only if the site's `disclosure` lists it. |
| `jti` | Stable per mandate | Kept only in the merchant's spend ledger; MUST NOT appear in reports or logs sent to third parties. |
| Status checks to issuer | OCSP-style queries reveal who is checking what and from where; DigiNotar's rogue-certificate OCSP traffic revealed users' locations (clm-ati-history-012) | Whole-list fetches with caching, never per-credential queries. |
| Policy over-asking | A planted or hostile policy asks for more disclosure | The `disclosure` ceiling (agent-acceptance-policy.md section 7), `h` pin in DNS, and C9: agents disclose only to the request origin and only what the published policy lists. |

## 4. Selective disclosure rules

1. Operator `legal_name` and `registration` MUST be selectively disclosable for natural-person
   operators. A self-hosting individual therefore proves "verified natural person in GB, accountable
   via issuer escrow" without naming themselves.
2. Mode B identity credentials SHOULD be presented with no optional disclosures. Their value is the
   issuer's signature, the key binding and the issuer's trust-list level.
3. An agent MUST NOT present a credential the action's requirements do not need. For a `read` with
   `signature: optional`, it SHOULD send no `Agent-Credential` header at all.

## 5. Dispute escrow

The principal's identity is held by the issuer that verified it (Mode A: delegation issuer; Mode B:
identity issuer; natural-person operators: operator verifier with `role: issuer-escrow`). The
`dispute_uri` is the only route to it. An issuer offering escrow MUST:

1. require the requesting merchant to authenticate (RFC 9421 signature from its own key directory)
   and to supply the disputed request's evidence: the signed request, the credential presentation and
   the transaction record;
2. release identity only where its published terms allow (for example a chargeback, a court order,
   or fraud reported to the police), and only the minimum needed;
3. log every release and, unless legally barred, notify the principal;
4. publish yearly counts of requests and releases.

This is an organisational control, not cryptography. A cryptographic escrow (for example identity
encrypted to an escrow agent) would remove the issuer's discretion but adds new crypto; it is out of
scope for 0.1 (open issue OI-7).

## 6. Residual privacy risks

- **Issuer and merchant collusion** can link a presentation to a principal, because SD-JWT
  signatures are not unlinkable. Batch issuance reduces cross-merchant linking only.
- **The operator sees everything** its agent does. OATP does not change that; choosing an operator is
  the principal's trust decision.
- **Network metadata** (IP addresses, TLS fingerprints) remains outside this suite.
- **Small populations**: a principal assurance level plus jurisdiction plus a rare agent may identify
  someone at a small merchant. Merchants SHOULD NOT log answers beyond their need.
- **Reports** with k = 5 can still reveal that a rare operator visited a site. Operators that are
  individuals are such a case; folding thresholds above 5 are allowed.
