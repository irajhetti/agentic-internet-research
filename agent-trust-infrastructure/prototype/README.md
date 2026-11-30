# OATP 0.1 prototype

**Status: Draft 0.1 — for discussion.** Built and run on 30 November 2026. A test vehicle for the
[OATP specification](../specification/README.md), not a product, not a reference implementation and
not safe for production. Every key, issuer, operator, principal, trust list, shop and payment is
synthetic and created at run time. Nothing is sent to any third party.

## Run it

Requires Node.js 20 or later (built and measured on Node v26.12.1). There are **no runtime or
development dependencies**: only `node:crypto` (Ed25519, ES256 verification, SHA-256, HMAC),
`node:zlib` (status lists), `node:http` (loopback server) and `node:test`. No `npm install` is needed,
so there is no `package-lock.json`.

```bash
cd agent-trust-infrastructure/prototype
npm test             # = node --test ; runs every suite in ../tests (102 tests)
node --test          # same thing
npm run demo         # narrated scenario
npm run experiments  # the four experiments in ../experiments, results to ../experiments/results/
```

`node --test` finds `all.test.js`, which imports `../tests/*.test.mjs` in order (group J, the
hypothesis, first). The suites can also be run directly: `node --test ../tests/`.

## Layout

| Path | Contents |
|---|---|
| `src/sf.js` | RFC 9651 Structured Field subset (items, inner lists, parameters, lists, dictionaries) |
| `src/crypto.js` | RFC 7638 thumbprints, RFC 7515 compact JWS (EdDSA sign/verify, ES256 verify; `none` and HMAC refused), money arithmetic |
| `src/httpsig.js` | RFC 9421 signature base, signing, parsing, verification; RFC 9530 `Content-Digest` |
| `src/sdjwt.js` | SD-JWT (RFC 9901) issuance, presentation, disclosure processing |
| `src/schema.js` | Minimal JSON Schema 2020-12 validator for the keywords the OATP schemas use |
| `src/dns.js`, `src/net.js` | In-memory DNS zone; in-process HTTPS stand-in with the verifier fetching rules (https only, port 443, public unicast only, no redirects, size caps) |
| `src/policy.js` | Baseline profile, effective requirements and tiers, route classification, policy validation, agent-side discovery (DNS TXT with `h` pin, then well-known) |
| `src/trust.js` | Verifier trust state: pinned, hash-chained trust lists; anti-rollback; staleness; `min_lists`; distrust veto; staged distrust |
| `src/parties.js` | Synthetic issuers (status lists, issuance logs, escrow), operators (key directory, Instance Credentials, self-assessment), principals (Mode B wallets), trust-list operators, operator onboarding |
| `src/verifier.js` | Steps V0-V11 of the verification procedure, spend ledger, aggregate reports |
| `src/merchant.js` | Merchant: publishes its policy, verifies and enforces, sandbox checkout (fake money), audit log, loopback HTTP server |
| `src/agent.js` | Agent client: policy discovery, disclosure ceiling, mandate check before signing (control C2), RFC 9421 signing |
| `src/world.js` | The synthetic world used by tests, demo and experiments |
| `demo.js` | `npm run demo` |

The world contains two competing operator verifiers (`verify.idp-one.example`, listed at level 2 on
both lists; `verify.idp-two.example`, level 3 on list B only), one distrusted issuer
(`verify.revoked-idp.example`, distrusted on list A, active on list B), one unlisted issuer, an
assessor, a wallet identity issuer, a platform operator that also issues Mode A mandates, a
self-hosted operator (`home-agent.example`) and two shops. All hosts use `.example` names resolving
to the TEST-NET-3 documentation range in the DNS stub.

## Results (30 November 2026)

- **Tests: 102 run, 102 pass, 0 fail** (`npm test`, Node v26.12.1, re-run after the security-review
  fixes). The 75 named behaviours in
  [specification/README.md](../specification/README.md#prototype-behaviours) each have a test of the
  same name (checked by diffing the lists), plus 12 extra tests: the RFC 9421 Appendix B.2.6 Ed25519
  test vector (byte-identical signature), SD-JWT forgery, JWS algorithm refusal, all seven spec
  examples against their schemas, revoked operator credential, expired mandate, wildcard audience,
  status-list host rule, policy downgrade, onboarding failures, issuance-log content and `did:web`;
  plus 15 regression tests for the security review (`tests/12-review-fixes.test.mjs`, below).
  Output: [../experiments/results/test-run.txt](../experiments/results/test-run.txt).
- **Passing tests are not a security claim.** Before the review, all 87 tests then present passed
  while findings S-1 to S-7 below were exploitable; none of those tests exercised them.
- **The hypothesis test passes.** `e2e_unknown_platform_agent_answers_eight_questions` pays at a
  shop that has no configuration about the agent beyond two trust-list key pins, over real loopback
  HTTP, and the verifier returns a verified, non-null answer for each of Q1 to Q8 using only the
  mechanisms in the specification. No new mechanism was needed for that path.
- Experiments: see [../experiments/README.md](../experiments/README.md).

## What this demonstrates

- RFC 9421 signature base construction matching the RFC's own Ed25519 test vector; Web Bot Auth
  style `Signature-Agent` and key directories; nonce, window, digest and component rules; replay
  cache; cross-site replay failure through `@authority`.
- The four SD-JWT VC credential profiles with holder binding through the request signature, maximum
  lifetimes, Token Status List revocation (whole-list fetch, cache bounded by policy), and
  selective disclosure under a published ceiling.
- Mode A (issuer-attested) and Mode B (principal-signed plus wallet identity credential)
  delegations, RAR `oatp_commerce` evaluation with the amount taken from the merchant's basket, and
  a per-mandate spend ledger at each merchant.
- Federation without a root: two signed, hash-chained trust lists, rollback refusal, staleness,
  `min_lists`, distrust veto and staged distrust by issue date.
- Report mode versus enforce mode on identical traffic, RFC 9457 problem details with
  `Accept-Signature`, and DMARC-style aggregate reports with k = 5 folding.
- An agent-side mandate check (C2) that refuses over-mandate requests before signing, and a
  merchant that still refuses them when the agent's check is bypassed.

## What this does not demonstrate

- **Anything about the real world.** There is no real network, DNS, TLS, DNSSEC, wallet, identity
  check, payment service, model or user. The "injected instruction" test uses a scripted plan, not
  a language model. Synthetic success says nothing about adoption, cost, or whether issuers,
  trust-list operators or merchants would take these roles.
- Web Bot Auth details beyond the request signature: the signed directory response, directory media
  type negotiation and the `Signature-Agent` dictionary form of later drafts are not implemented.
- SD-JWT Key Binding JWTs (refused), decoy digests, array-element disclosures (refused in OATP
  credentials since review finding S-7); W3C VC 2.0 encoding
  (OI-5); `did:web` DID documents (only `did:web:<host>` as an alias of the HTTPS directory).
- ES256 request signing (ES256 is verified for JWS only), multiple signature labels per request,
  agents retrying after a `challenge`, signed report delivery to `rua`, dispute escrow procedures,
  the assessment method itself, the level 3 injection suite (OI-6), and whether EU Digital Identity
  Wallets can sign a Mode B delegation (OI-4).
- A persistent replay cache: the verifier keeps it in memory and refuses non-GET signatures created
  before it started, as the procedure allows.

## Findings for the specification

These came out of building and running the prototype. Each is a candidate edit or open issue, not a
settled conclusion.

| Id | Finding | Evidence |
|---|---|---|
| F-1 | OI-3 confirmed: a self-hosted agent on the free path (domain, self-assessment, Mode B mandate) gets `read`, `quote` and `book`; `order` and `pay` fail with exactly `OATP-ACCT-MISSING`. An `issuer-escrow` Operator Credential closes the gap. | tests 72, 73; policy matrix |
| F-2 | Discovery rules conflict: section 3.2 rule 4 ("first valid document wins", ending at the well-known URI) would let a web-only attacker win after rule 3 rejects a digest mismatch. The prototype stops at a mismatch; the spec should say so. | `policy.js` `discoverPolicy`; attack A21 |
| F-3 | `status.max_cache_seconds` also bounds key-directory caches, while directory fetches are limited to one per registrable domain per minute (one per operator per minute before review finding S-5). With `max_cache_seconds: 0` (allowed by the schema), signed requests failed between fetches with `OATP-KEY-DIRECTORY-UNAVAILABLE`: 59 of 360 pays accepted. Any bound under 60 s leaves the same gap. The directory cache needs a 60 s floor or its own bound. | revocation experiment, part A |
| F-4 | Assessment without an Instance Credential: section 6 says `scope.agent_id` MUST equal the request's `agent_id` (which is then `operator_id#keyid`, never an HTTPS URI) and also that the level is "capped at 1". Read literally the first rule always gives `OATP-ASSESS-SCOPE`. The prototype skips the scope check without an AIC and caps at 1. | test 55 |
| F-5 | Per-origin delegation batches (needed for pairwise ids and to limit linking, privacy.md 3) each carry their own `max_total`, so a "£200 in total" mandate becomes £200 per merchant unless the issuer splits the budget. This widens OI-8. With one multi-origin mandate, attack A17 spent £285 against a £200 total. | attack A17 |
| F-6 | `min_lists: 2` only works where lists overlap. With the two test lists only one issuer appears on both, so every delegation and assessment failed and `book`/`order`/`pay` acceptance fell to 0%. | policy matrix |
| F-7 | Reports key rows by `operator_id` or `unsigned`, but some requests have neither: invalid signatures (reported as `unsigned`) and verified keys on path-scoped registries (reported as `unattributed`). The spec should name these. | `verifier.js` `record` |
| F-8 | Every failed delegation also yields `OATP-OWNER-ASSURANCE` (owner assurance is only proven through a delegation), which makes problem details noisier than the `OATP-DEL-MISSING` suppression rule intends. | tests 33-45 |
| F-9 | privacy.md 4.3 says a `read` with optional signature SHOULD send no `Agent-Credential`, but an agent signing with an instance key must send its AIC or the signature cannot be verified. The prototype sends the AIC alone. | test 64 |
| F-10 | The status-list same-host rule has no error code; the prototype treats a foreign-host list as unavailable without fetching. | extra test `status_list_on_foreign_host_is_not_fetched` |

## Security review (30 November 2026)

An internal review (a separate agent in the same research team, not an independent auditor) ran
proof-of-concept scripts against the prototype and found two high, eight medium and seven low
findings. All seventeen were accepted. The fix for each is in the code and, where the finding was
about the specification, in the specification text. Regression tests are in
`tests/12-review-fixes.test.mjs`; attack scenarios A33 to A40 in
[../experiments/README.md](../experiments/README.md#4-attack-scenario-suite-attacksmjs).

| Id | Severity | Finding | Fix | Check |
|---|---|---|---|---|
| S-1 | high | A JWS whose header decodes to `null` threw a `TypeError` in `jwsVerify` before any signature check; `verify()`, `handle()` and the HTTP handler had no guard, so one unauthenticated request could kill the process. The body size was not capped. | `jwsDecode` refuses non-object header or payload; `verify()` turns any exception into a reject (`OATP-INTERNAL-ERROR`); the HTTP handler catches, and bodies over 64 KiB get 413. | `s1_…`, A33 |
| S-2 | high | The same basket could be paid again and again; the ledger counted its txid once, so four £120 payments passed a £200 total. | A paid basket is refused (409); a txid is one merchant transaction (spec V10, credential-profiles 5.4). | `s2_…`, A34 |
| S-3 | medium | `deny_operators` compared the exact `operator_id`, so a path-scoped `Signature-Agent` on the denied host, or a trailing-dot host, escaped it. | Deny rules match on the normalised host; trailing-dot hosts are refused. | `s3_…`, A35 |
| S-4 | medium | A policy's `required_components` replaced the default list, so `@authority` could be dropped and a signature for one shop replayed at another. | Policies lacking `@method`, `@authority`, `@path` or `signature-agent` are invalid. | `s4_…`, A36 |
| S-5 | medium | Directory fetches were limited per `operator_id`, so random paths or subdomains made one fetch each (50 requests, 50 fetches to one victim); caches grew without bound. | One fetch per registrable domain per minute, 120 per minute in total, 10,000 entries per cache map (oldest evicted). Volume tiers also count per registrable domain. | `s5_…`, A37 |
| S-6 | medium | A trust list with a `null` header or an RSA key threw out of `refresh()`, which stopped the merchant starting and froze every other list. | Each list refresh is fully guarded and raises an alert; one bad list never stops the others. | `s6_…`, A38 |
| S-7 | medium | A holder could withhold limits the issuer made selectively disclosable inside `authorization_details` (and `iat` or `status`). | Protected claims (`iss`, `sub`, `iat`, `nbf`, `exp`, `cnf`, `vct`, `status`, `jti`) must be issuer-signed in clear; in OATP credentials only `principal` and `operator` members may be disclosable (credential-profiles 1.4). | `s7_…`, A39 |
| S-8 | medium | Staged distrust relied on the `iat` the distrusted issuer writes, so a rogue key could backdate. | A credential from an issuer under staged distrust must be in the issuer's issuance log before T; delegation and identity issuers (which do not log) are fully distrusted. | updated staged-distrust test, `s8_…`, A40 |
| S-9 | medium (spec) | Raw prefix matching let `/checkout//pay`, `%70ay`, case or `;` variants miss the `pay` route, and unmatched unsafe requests fell back to `order`. | Classification uses a normalised path; unmatched unsafe requests are `pay`. | `policy_action_from_route_not_agent` |
| S-10 | medium (spec) | Check-then-record ledger, keyed by `jti` alone (in Mode B the principal picks the `jti`). | The amount is reserved in the same step as the check and released if the transaction fails; the ledger is keyed by (`iss`, `jti`). Shared atomic storage across nodes is a deployment requirement in the spec. | `s10_…` |
| S-11 | low | Last-seen trust-list sequence held only in memory; a sequence gap skipped the hash-chain check. | `TrustState` takes a `store` for the last accepted sequence and digest (durable in a deployment); gaps are filled from `/history/` and the chain checked. | `s11_…` |
| S-12 | low | Status-list token `exp` and `iat` unchecked; a non-numeric `ttl` cached forever. | `exp` required and enforced; `ttl` must be a positive integer; cache never outlives `exp`. | `s12_…` |
| S-13 | low | `alg` not tied to the key type; schemas allowed `rsa-pss-sha512`, which the code never supported. | A declared `alg` must match the key; RSA removed from the policy schema. | `s13_…` |
| S-14 | low | An Operator Credential with an empty `cnf` passed the key-pin check when no instance credential was sent. | A `cnf` that names no key fails `OATP-CRED-BINDING`. | `s14_…` |
| S-15 | low | Mode B identity credentials had no maximum lifetime and status was optional. | 365-day maximum; status required above 24 hours (credential-profiles 5.2). | no dedicated test; existing Mode B tests still pass |
| S-16 | low | After a restart, replay protection covered only non-GET methods, and GET routes classified `book`/`order`/`pay` or `x-` needed no nonce. | Every action other than `read` and `quote` needs a nonce and a post-start `created`, whatever the method. | `s16_…` |
| S-17 | low | Blocked-address list missed NAT64, 6to4, multicast, 198.18.0.0/15 and 192.0.0.0/24; AAAA records were never resolved. | Ranges added (Node `BlockList`); A and AAAA both resolved and any blocked answer refuses the fetch. | `s17_…` |

The reviewer also confirmed what held: no real network access beyond the loopback server, no secrets
in the code, a correct RFC 9421 signature base in the common case, the replay cache filled only after
signature verification, the amount always taken from the merchant's basket, and `none`/HMAC refused.
The structured-field parser has still not been fuzzed.

## Security caveats

- Test-only code. Keys live in process memory; there is no key custody (C1), no constant-time
  review, no fuzzing and no independent review.
- The SSRF checks run against the DNS stub. A real verifier must check the address it actually
  connects to (DNS rebinding), enforce timeouts, and refuse redirects in the HTTP client.
- The registrable-domain rule uses the last two labels instead of the Public Suffix List (wrong for
  `.co.uk` and similar). Since review finding S-5 it also keys directory rate limits and volume
  counts, so under this shortcut every operator under one `.co.uk`-style suffix would share a budget.
  The global cap of 120 directory fetches a minute means a flood of junk `Signature-Agent` values can
  delay key discovery for new operators for up to a minute; that trade-off is deliberate.
- The issuer issuance log is served as plain JSON with no signed checkpoints, and the trust-list
  sequence store defaults to memory; a deployment needs a real append-only log and durable storage. The JSON Schema validator covers only the keywords the OATP schemas use and
  treats `format` as an annotation.
- Replay, spend-ledger, volume and status caches are in memory and per process; a real deployment
  with several verifier instances needs shared state for the spend ledger and replay cache.
- `force: true` in the agent API deliberately bypasses the C2 check to model a compromised runtime;
  it exists for tests and experiments.
