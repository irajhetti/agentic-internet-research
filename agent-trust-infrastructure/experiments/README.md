# OATP 0.1 prototype experiments

**Status: Draft 0.1 — for discussion.** Run on 30 November 2026 (UTC) against the synthetic,
local-only [prototype](../prototype/README.md). No network, no real parties, fake money. Numbers
describe this prototype on one machine; they are not predictions of production systems.

## Environment of the recorded run

| Item | Value |
|---|---|
| Date and time (UTC) | 2026-11-30, first run from 11:44:31Z; all four re-run from 12:05:01Z after the security-review fixes (each result file records its own `run_at_utc`) |
| Node.js | v26.12.1 (OpenSSL 3.5.9) |
| CPU | Intel(R) Xeon(R) CPU E5-2630 v3 @ 2.40GHz (`os.cpus()[0].model`), 16 logical CPUs, single-threaded runs |
| OS | Linux 6.18.58.1-microsoft-standard-WSL2 x64 |
| Prototype | `oatp-prototype` 0.1.0, no dependencies |

## Reproduce

```bash
cd agent-trust-infrastructure/prototype
npm run experiments                       # all four, about one minute on the machine above
# or individually, with the parameters used for the recorded results:
N=2000 node ../experiments/latency.mjs
POP=300 SEED=20261130 node ../experiments/policy-matrix.mjs
TRIALS=20 SEED=7 node ../experiments/revocation.mjs
node ../experiments/attacks.mjs
```

Each script writes `results/<name>.json` with its metadata (command, time, Node version, CPU).
`results/test-run.txt` is the output of `npm test` from the same session. `lib.mjs` holds the shared
metadata, percentile and seeded-PRNG helpers; `agents.mjs` builds synthetic agents from attribute specs.

## 1. Verification latency and cost per request (`latency.mjs`)

**Protocol.** For each request type, 2,200 requests are prepared by the agent and then verified one
after another by the merchant's verifier (`verifier.verify`); the first 200 are discarded. "Warm"
means key directory, issuer keys and status lists are cached (the normal state under
`max_cache_seconds: 900`); "cold" clears all three before every request (700 requests), served by
the in-process HTTPS stand-in, so no network round trip is included. CPU cost is process CPU time
divided by requests. Agent-side signing and one loopback HTTP end-to-end run are measured separately.

**Results** (µs; warm unless stated):

| Request | Signature verifications | OATP header bytes | p50 | p95 | p99 | CPU per request | Single-thread req/s | Cold p50 |
|---|---|---|---|---|---|---|---|---|
| Unsigned read | 0 | 0 | 5.1 | 12.8 | 43.4 | 10.7 | 127,863 | 5.2 |
| Signed read (instance key + AIC) | 2 | 920 | 484.2 | 655.3 | 814.6 | 580.9 | 1,887 | 558.1 |
| Platform pay (AIC, AOC, ADC, SAA) | 5 (+3 status-list JWS cold) | 4,321 | 1,681.3 | 1,905.5 | 2,126.8 | 1,802.1 | 584 | 3,336.3 |
| Self-hosted book (Mode B chain) | 4 | 2,736 | 1,108.0 | 1,334.5 | 1,469.3 | 1,233.9 | 852 | 1,642.8 |

- Raw Ed25519 on this CPU: verify p50 132 µs, sign p50 51.9 µs. Signature verification is most of
  the cost: about 0.26 ms of the 0.48 ms signed read and about 0.7 ms of the 1.7 ms pay.
- Agent-side signing (presentations, digest, RFC 9421 signature): p50 98.5 µs for a read, 127.0 µs
  for a pay.
- Loopback HTTP, platform pay end to end (signing, `node:http` on 127.0.0.1, verification, sandbox
  payment), sequential: p50 2,967.9 µs, p95 3,277.7 µs; 1,200 of 1,200 returned 200. Each pay now
  uses its own basket, quoted outside the timed region, because a paid basket is refused (review S-2).
- The first run (11:44Z, before the fixes) gave pay p50 1,719.4 µs, signed read p50 561.6 µs and
  unsigned read p50 3.1 µs. The fixes add no signature verification, so the differences are not
  attributed to them; they were not measured over repeated runs. Header bytes differ by 2 because
  the random status-list index varies in length.
- A cold pay made 7 local fetches (directory, three JWKS, three status lists).

**Reading.** On a 2014-era server core, a fully credentialed payment costs about 2 ms of CPU to
verify with warm caches, so verification is unlikely to be the bottleneck for a small shop. Real
cold-cache cost adds one network round trip per directory, JWKS and status list, each cached for up
to 900 s. These are single-run numbers and vary with CPU frequency and load.

## 2. Policy-decision matrix (`policy-matrix.mjs`)

**Protocol.** 14 named agent profiles and a seeded random population of 300 synthetic agents
(attribute mix in `randomSpec()`), each sending `read`, `quote`, `book`, `order` and `pay` (basket
£80) to a shop under five policies. The agent's own mandate check is bypassed so that the
merchant's decision is what is measured. Full matrix with blocking codes per cell:
`results/policy-matrix.json`.

The re-run after the security-review fixes gave the same matrix and population figures as the first
run, cell for cell.

**Named profiles: number accepted out of 14**

| Policy | read | quote | book | order | pay |
|---|---|---|---|---|---|
| Baseline only (enforce) | 13 | 13 | 9 | 4 | 3 |
| Spec small-shop example (enforce) | 13 | 13 | 9 | 4 | 3 |
| Strict: OAL 2 + ASL 2 for order/pay | 13 | 13 | 9 | 2 | 1 |
| Strict + `min_lists: 2` | 13 | 13 | 0 | 0 | 0 |
| Small-shop example (report) | 13 (14 proceed) | 13 (14) | 9 (14) | 4 (14) | 3 (14) |

The one `read`/`quote` not accepted is the tampered-signature profile: recorded as `would-reject`
under the default `allow-and-report`, so it proceeds. Under the small-shop policy, `pay` is accepted
for the platform agent with full credentials, the platform agent with only a self-assessment, and
the self-hosted agent with an issuer-escrow Operator Credential. The self-hosted free-path agent is
refused `order`/`pay` with `OATP-ACCT-MISSING` only (open issue OI-3).

**Random population (300 agents), share accepted**

| Policy | read | quote | book | order | pay |
|---|---|---|---|---|---|
| Baseline only (enforce) | 100% | 100% | 70.3% | 16.7% | 13.0% |
| Small-shop example (enforce) | 100% | 100% | 70.3% | 16.7% | 13.0% |
| Strict: OAL 2 + ASL 2 | 100% | 100% | 70.3% | 6.7% | 5.3% |
| Strict + `min_lists: 2` | 100% | 100% | 0% | 0% | 0% |
| Small-shop example (report) | 100% | 100% | 70.3% | 16.7% | 13.0% |

Most common blocking codes for `pay` under the small-shop policy: `OATP-ACCT-MISSING` (194 agents),
`OATP-OWNER-ASSURANCE` (166), `OATP-ASSESS-MISSING` (119), `OATP-DEL-MISSING` (70),
`OATP-DEL-AMOUNT` (51).

**Reading.** The acceptance numbers follow from the synthetic attribute mix and say nothing about
real agent populations. What the matrix does show: the baseline and the small-shop example decide
identically for a £80 basket; report mode records the same decisions while letting everything
through; accountability is the requirement most often unmet for `pay`; and `min_lists: 2` stops
every delegation and assessment when, as here, only one issuer appears on both lists (finding F-6).

## 3. Revocation propagation versus credential lifetime (`revocation.mjs`)

**Protocol.** Part A (prototype, simulated clock): a 7-day mandate with status is revoked at a
random point in the verifier's status-cache period; the agent then pays every 5 s until refused
(each pay against its own copy of the quoted basket, since a paid basket is refused).
20 trials per cache bound. A second run sends one pay every 10 s for an hour and counts status-list
fetches. Part B (prototype): a mandate without status (lifetime L ≤ 24 h) is "revoked" by the
principal at a random point; requests continue until expiry. Part C (model, 100,000 samples):
revocation time uniform over the credential's life, cache phase uniform. Part D (prototype): status
token size at different revocation densities.

**Part A, measured: exposure after revocation at one verifier (20 trials each)**

| `max_cache_seconds` | Exposure p50 | Exposure max | Status-list fetches per hour (3 lists, 1 pay / 10 s) | Steady-load pays accepted |
|---|---|---|---|---|
| 0 | 0 s (but see note) | 0 s | 177 | 59 / 360 |
| 60 | 30 s | 60 s | 180 | 360 / 360 |
| 300 | 195 s | 295 s | 36 | 360 / 360 |
| 900 | 315 s | 895 s | 12 | 360 / 360 |

Note: at 0 s every first refusal was `OATP-KEY-DIRECTORY-UNAVAILABLE`, not `OATP-CRED-REVOKED`,
because the directory cache also expires at once while directory fetches are limited to one per
registrable domain per minute (finding F-3). The re-run after the review fixes reproduced every
figure in parts A to D exactly. At 60, 300 and 900 s all 20 trials ended with `OATP-CRED-REVOKED`.

**Part B, measured: mandates without status**

| Lifetime | Exposure p50 | Exposure max |
|---|---|---|
| 1 h | 1,494 s | 3,600 s |
| 6 h | 7,452 s | 18,684 s |
| 24 h | 45,360 s | 86,400 s |

**Part C, model (publication delay 0; a 300 s delay case is in the JSON)**

| Mechanism | Exposure p50 | Exposure p95 | Status fetches per verifier per issuer per day |
|---|---|---|---|
| Expiry only, 1 h mandate | 1,802 s | 3,422 s | 0 |
| Expiry only, 24 h mandate | 43,043 s | 82,099 s | 0 |
| Status, cache 60 s (24 h mandate) | 30 s | 57 s | 1,440 |
| Status, cache 300 s | 149 s | 285 s | 288 |
| Status, cache 900 s | 446 s | 855 s | 96 |

Re-issuance: 24 signatures per mandate per day at 1 h lifetimes, 1 per day at 24 h (the Mode B
maximum, so principals re-sign daily), 0.03 at 30 days.

**Part D, measured: status token size (131,072 entries)**: 379 bytes with nothing revoked, 1,061
bytes at 0.1% revoked, 4,095 bytes at 1%, 15,929 bytes at 10%.

**Reading.** With a status list and the default 900 s cache, a revoked mandate stays usable at one
verifier for up to 15 minutes (median about 5 to 7.5 minutes), for about 96 small fetches per issuer
per verifier per day under continuous traffic. Without status, exposure is the remaining lifetime:
a median of about half an hour for 1-hour mandates and about 12 hours for 24-hour ones. Short-lived
credentials without status are only comparable to status lists when lifetimes are a few minutes,
which multiplies issuance. The model assumes the issuer publishes revocations at once; a real
publication delay adds to every status-list figure.

## 4. Attack-scenario suite (`attacks.mjs`)

**Protocol.** 40 scenarios, each in a fresh world, mostly against the small-shop policy in enforce
mode (a stricter `pay` where stated). Each records whether the attack was blocked, where, and the
codes. Scenarios expected to succeed are residual risks named in the
[threat model](../threat-model/README.md).

**Result: 34 blocked, 6 succeeded; all 40 matched their expected outcome.** A33 to A40 were added
after the security review of 30 November 2026 (prototype README, findings S-1 to S-8). Before the
fixes, A33 crashed the verifier with an uncaught `TypeError` and A34 to A40 all succeeded (shown by
the reviewer's proof-of-concept scripts against the earlier code); after them, all eight are blocked.

| Succeeded (residual risk) | Threat | What happened |
|---|---|---|
| A11 revoked mandate used inside the status cache window | T-12 | accepted 60 s after revocation |
| A17 cross-merchant spend beyond `max_total`, agent check bypassed | T-02, OI-8 | £285 spent against a £200 mandate total across two shops |
| A18 domain hijack, Operator Credential without key pin | T-11 | attacker's directory key inherited OAL 2 |
| A22 DNS and web both compromised, planted policy with matching `h` | T-07, T-11 | agent disclosed operator `legal_name` (bounded by the schema's ceiling vocabulary) |
| A30 status host offline during a booking | T-12 | booking proceeds and is reported, by design (`accept-and-report`) |
| A31 volume tier evaded by spreading 6,000 reads over 3 domains | T-10 | no request hit the 5,000/day tier |

Blocked, with the first code: forged request (`OATP-KEY-UNKNOWN`), replay (`OATP-SIG-REPLAY`),
cross-site replay (`OATP-SIG-INVALID`), basket swap (`OATP-SIG-DIGEST`), delayed replay
(`OATP-SIG-WINDOW`), stolen mandate (`OATP-CRED-BINDING`), borrowed Operator Credential
(`OATP-CRED-SUBJECT`), unlisted issuer (`OATP-CRED-ISSUER-UNTRUSTED`), distrusted issuer
(`OATP-CRED-DISTRUSTED`), revoked mandate after cache expiry (`OATP-CRED-REVOKED`), injected
over-mandate purchase (refused by the agent before signing; with the check bypassed,
`OATP-DEL-AMOUNT`), under-declared amount (`OATP-DEL-AMOUNT`), payment labelled as a read
(classified `pay`), salami purchases at one shop (`OATP-DEL-TOTAL`), domain hijack with key pin
(`OATP-CRED-BINDING`), SSRF via `Signature-Agent` (no fetch made), web-only policy plant (digest
mismatch), trust-list rollback and unpinned list key, shared-registry key (`OATP-OP-ASSURANCE`),
self-assessment claiming level 3 (`OATP-ASSESS-LEVEL`), principal key without identity credential
(`OATP-DEL-CHAIN`), oversized credential header (`OATP-CRED-TOO-LARGE`), status outage on `pay`
(fails closed), a rare operator's report row (folded under k = 5), and the review scenarios: a null
JWS header (now a reject, no crash), the same basket paid four times (HTTP 409 after the first), a
denied operator under a path-scoped `Signature-Agent` (`OATP-OP-DENIED`), a policy without
`@authority` (refused as invalid), 50 junk `Signature-Agent` values on one domain (one fetch), a
malformed trust list (`OATP-TL-SIGNATURE`, other lists still refresh), a withheld selectively
disclosable `max_total` (`OATP-CRED-MALFORMED`) and a backdated credential from a distrusted issuer
(`OATP-CRED-DISTRUSTED`, not in the issuance log before T).

**Reading.** The suite checks the prototype against the threats it was designed for; it is not a
penetration test and cannot find attacks nobody wrote down. The six successes are the honest
limits: revocation lag, cross-merchant totals, domain hijack without a key pin, full DNS-and-web
compromise, availability-over-security for bookings, and cheap Sybil domains.

## Caveats for all experiments

- Synthetic world, simulated clock, in-process HTTPS stand-in and DNS stub. No measurement includes
  real network latency, TLS, DNS resolution or a real issuer's behaviour.
- Single runs on one shared WSL2 machine; latency percentiles will differ between runs.
- The random population's attribute mix is invented for coverage, not drawn from any data.
