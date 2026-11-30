# OATP Federation and Trust Lists

**Status: Draft 0.1 — for discussion.** As of 30 November 2026. Part of the OATP suite; see
[README](README.md). Key words as in BCP 14 (RFC 2119, RFC 8174) when in capitals.

## 1. Problem and stance

Every agent verifier operating today trusts one operator's list: Cloudflare's review, each card
network's directory, GoDaddy's ANS registry, OpenA2A's authority, Beltic's keys
(clm-ati-standards-010, clm-ati-payments-015, clm-ati-proja-012, clm-ati-projb-015). No format for a
public list of agent-credential issuers, and no way to distrust one, was found (research-gap-analysis.md
gaps 2 and 10).

The Web PKI precedent is that each relying party (browser) runs its own root programme and can
eject an issuer, and issuers fail: DigiNotar, Symantec and Entrust were distrusted, the last two in
stages (clm-ati-history-012 to -016, -050). OATP copies the mechanics, not the governance:

- **No root.** There is no OATP root key, root list or registry. This project does not operate one
  and the reference verifier ships with no trust list enabled.
- **Relying parties choose.** Each acceptance policy names the lists it uses, pinned by key.
- **Lists compete.** Anyone may publish a list. A list is worth what its inclusion policy and track
  record are worth to the relying parties who adopt it.
- **Full trust framework deferred.** A rulebook with legal footing needs relying parties committed to
  enforce it; none has committed (research-gap-analysis.md option 3). 0.1 defines only the list
  format and the rules a verifier applies.

## 2. Roles

| Role | Issues | Levels |
|---|---|---|
| `operator-verifier` | Agent Operator Credentials | OAL 2-3 |
| `delegation-issuer` | Mode A Delegation Credentials | IAL 1-3 of the principal it asserts |
| `identity-issuer` | identity credentials used in Mode B delegations (existing credential types, listed by `vct`) | IAL 1-3 |
| `assessor` | Security Assessment Attestations | ASL 1-3 |
| trust-list operator | trust lists | n/a |

One organisation MAY hold several roles. A trust-list operator SHOULD NOT list itself, and if it does,
its inclusion policy MUST say so.

## 3. Trust list format

A trust list is a compact JWS (RFC 7515) with header `typ: "oatp-tl+jwt"`, signed with `EdDSA` or
`ES256`, whose payload validates against
[schemas/trust-list.schema.json](schemas/trust-list.schema.json). Example payload:
[examples/trust-list.json](examples/trust-list.json).

Payload members:

- `list_id`, `list_operator` (name, URI, contact), `inclusion_policy_uri`.
- `sequence`: increases by exactly one on every publication, so the history has no gaps.
- `issued_at`, `next_update`: `next_update` SHOULD be at most 7 days after `issued_at`.
- `previous_sha256`: base64url SHA-256 of the previous version's complete JWS (REQUIRED when
  `sequence` > 1). Versions thus form a hash chain.
- `entries[]`: `issuer`, `jwks_uri`, optional `issuance_log_uri` (the issuer's issuance log,
  section 6; needed for staged distrust to keep earlier credentials valid), `roles[]` (each with `max_level`, and for `identity-issuer` the
  accepted `vct` values), `status` (`active`, `suspended`, `distrusted`), optional
  `distrust_issued_after`, `accreditation[]`, `added_at`, and `reason_uri` (REQUIRED unless active).

Publication rules for list operators:

1. Serve the current JWS at a stable HTTPS URL and every past version at
   `<list_id>/history/<sequence>.jws`, permanently. Removing history is a breach of the format.
2. Publish signing keys at `list_operator.uri`; announce key changes at least 30 days ahead in the
   list itself (a new key's thumbprint in the inclusion policy) so relying parties can update pins.
3. Never remove an entry that was ever `active`; change its `status` instead, so that history shows
   every decision.

## 4. Verifier rules

A verifier holds the valid lists named in `trust.trust_lists` plus the direct pins in
`trust.issuers`. For a credential issuer I and role R:

1. If I is in `trust.deny_issuers`: untrusted.
2. If I is pinned in `trust.issuers` for R: trusted at the pinned `max_level`. Pins override lists,
   except deny.
3. Otherwise, collect the entries for I across lists:
   - If `distrust_veto` is true (default) and **any** list marks I `distrusted` or `suspended`:
     untrusted (`OATP-CRED-DISTRUSTED`). One list operator can thus raise the alarm for all; the
     cost is that one list operator can also wrongly block an issuer, which the relying party
     accepted when it chose that list.
   - Count the lists where I is `active` for R. Fewer than `min_lists` (default 1): untrusted.
   - Effective `max_level`: with `min_lists` = 1, the highest `max_level` among active listings;
     with `min_lists` = n > 1, the n-th highest (so n lists must each grant at least that level).
4. **Staged distrust.** If any counted entry has `distrust_issued_after` T, credentials from I with
   `iat` > T are untrusted; those issued earlier stay valid until they expire. This lets a list
   operator stop new issuance at once while existing holders migrate, as Chrome did for Symantec
   and Entrust (clm-ati-history-015, -016). A later version can set `status: distrusted` to finish.
   Because I writes `iat` itself, `iat` alone cannot stop a rogue or compromised issuer key from
   backdating (security review S-8). So:
   - an earlier credential stays valid only if its SHA-256 digest appears in I's issuance log
     (`issuance_log_uri`, section 6) with a log time at or before T, in every counted entry's log;
     an entry under staged distrust without `issuance_log_uri` makes the distrust full;
   - for `delegation-issuer` and `identity-issuer` roles, which do not log (privacy), staged distrust
     is full distrust.
   Chrome's staged distrusts had Certificate Transparency to date each certificate independently;
   the issuance log plays that part here. Residual risk: a log run by the same compromised issuer can
   be backfilled unless it has signed checkpoints that others have already seen (threat model T-03).
5. Issuer keys are fetched from the `jwks_uri` given by the entry (or pin). If two counted lists give
   different `jwks_uri` values for I, the verifier MUST use only keys present at both.

## 5. Inclusion policy (minimum content)

A list's `inclusion_policy_uri` MUST state, per role and level:

1. the criteria for inclusion, including any accreditation required (for example, for
   `operator-verifier` level 3, certification under a statutory identity scheme such as the UK
   digital verification services register, clm-ati-history-045; for `assessor` level 3, evidence of
   testing competence such as ISO/IEC 17025 accreditation or a named equivalent);
2. what the issuer must report, and when (mis-issuance, key compromise, change of control);
3. the triggers for suspension and distrust, and the staged-distrust procedure;
4. how an excluded issuer can appeal;
5. the list operator's own conflicts of interest and funding.

## 6. Issuance transparency

ANS is the only agent project found with a CT-style log of issuance (clm-ati-proja-010, -013).
ERC-8004 registrations sit on public append-only blockchains, and KYA-OS has a local audit module
that builds Merkle checkpoints; both are partial analogues rather than issuance logs (see
[../research-gap-analysis.md](../research-gap-analysis.md) gap 10). OATP asks
for the minimum that lets misissuance be found without exposing people:

- Operator verifiers and assessors SHOULD publish, for every credential they issue, an append-only
  log entry with: the credential's SHA-256 digest, `sub`, `vct`, `iat`, `exp`, level and the time it
  was logged. Logs MAY use
  any append-only structure with signed checkpoints (a Merkle tree as in RFC 9162, or a hash chain).
  An operator can then watch the log for credentials it never requested.
- Delegation-issuers and identity-issuers MUST NOT log individual credentials. Delegations
  concern private individuals ([privacy.md](privacy.md)).
- Trust-list history (section 3) is itself the transparency log for listing decisions.

## 7. Bootstrapping (honest position)

No OATP trust list exists. For the prototype, the repository ships two **test-only** lists signed by
throwaway keys, to exercise multi-list rules. Plausible future list operators are bodies that already
curate issuers: national identity trust-framework registers (if they choose to republish in this
format), industry associations, CDNs or platforms acting for their own customers, and research
groups. Whether any will is unknown. If none does, merchants are left with direct pins, which is no
worse than today's single-operator allowlists but no better either.

## 8. What this does not solve

- A list operator that is captured or careless. Relying parties mitigate by `min_lists` > 1 and by
  choosing lists with independent governance.
- Liability. A list asserts inclusion criteria, not a guarantee; the accountable party for an
  agent's act is still the one named in its Operator Credential.
- The forcing function. DNSSEC shows a sound open design can stall for decades without one
  (clm-ati-history-021). Nothing here creates demand; relying parties' enforcement would.
