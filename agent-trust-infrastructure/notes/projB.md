# Stream projB: six named agent-trust projects

Accessed and measured on 2026-11-30. Structured data is in `../sources/projects-projB.json`. The
evidence registry is in `../sources/projB.json` (sources `src-ati-projB-*`, claims
`clm-ati-projB-001` to `029`).

## Method

- GitHub metrics come from the authenticated `gh api`. Contributors are counted with `anon=1`,
  so bots and email-only authors are included. "Commits last 90 days" counts default-branch
  commits since 2026-09-01.
- Five repositories were cloned with `--depth 50` and read with grep, sed and cat. Nothing was
  installed, built or run.
- Beltic has no public repository. Its MIT npm tarballs (`@belticlabs/kya`, `kya-core`,
  `verifier`) were downloaded and the compiled JS and `.d.ts` files were read. None were
  installed.
- Limits:
  - The web-search budget ran out part-way through, so Highflame funding was not searched for
    specifically.
  - The Business Wire ZeroID release returned 403 and is recorded as `verified: false`.
  - beltic.com serves `Content-Signal: ai-input=no`. Only its homepage was read, once, to confirm
    the product description and the GitHub organisation link. Facts about Beltic come mainly
    from its press release and SDK code.

## All six were found

| Project | Repo | Stars | Contributors | Commits since 1 Sep | Latest release | Licence | Evidence |
|---|---|---|---|---|---|---|---|
| AID | agentcommunity/agent-identity-discovery | 48 | 3 | 5 | none (package tags only) | MIT or Apache-2.0 | verified |
| Highflame ZeroID | highflame-ai/zeroid | 215 | 15 | 181 | v1.35.1 (2026-11-30) | Apache-2.0 | verified |
| OpenA2A AIM | opena2a-org/agent-identity-management | 70 | 8 | 935 | sdk-py-v2.0.3 (2026-09-09) | Apache-2.0 | verified |
| Agent Passport System | agent-passport-system/agent-passport-system | 154 | 14 (one dominant) | 406 | v9.0.4 (2026-11-28) | Apache-2.0 | verified |
| Zalando Agentic Identity Broker | zalando-incubator/agentic-identity-broker | 82 | 10 | 293 | v0.1.147 (2026-11-17) | MIT | verified |
| Beltic | none public (npm only) | n/a | n/a | n/a | npm 1.3.3 | SDK MIT, platform proprietary | partially verified |

Name caveats:
- The AID repository's GitHub description reads "Agent Interface Discovery". The specification
  and website use "Agent Identity & Discovery".
- The Agent Passport System repository moved from `aeoess/` to its own organisation.
- Several unrelated projects share the "agent passport" name (for example AgentPass and
  agentpassportai). They were not investigated.
- The Beltic CLI exists only in a personal repository whose README points to a non-public
  `belticlabs/beltic-cli`. Its link to Beltic is unverified.

## What each one actually is (from code)

- **AID** handles discovery only. It reads a DNS TXT record at `_agent.<domain>` that gives a
  URI, a protocol token, an optional auth hint and an optional Ed25519 key. An RFC 9421 challenge
  then proves the endpoint holds that key, and this can be bound to the domain. Its own draft
  says this is not authorisation, and that without domain binding any domain can republish
  another operator's key. Both Internet-Drafts are individual submissions. The first has
  expired. Neither has been adopted by a working group.
- **ZeroID** is an OAuth authorisation server for non-human identities. It uses WIMSE/SPIFFE
  URIs, RFC 8693 token exchange with scope intersection, DPoP, CIBA and attestation-gated trust
  levels, and cascades revocation down delegation chains. Within one deployment it has the
  strongest delegation and revocation of the six. The owner is a tenant-supplied string.
- **OpenA2A AIM** is a registry for Ed25519 (optionally post-quantum hybrid) agent keys. Its
  `aim_` identifier is only the first eight hex characters of the key's SHA-256, so the key, not
  the short id, is the real identity. It verifies registration by proof of possession, signs action requests with replay nonces, keeps
  a nine-factor trust score and publishes a revocation list. Its release process and
  vulnerability disclosure look mature, but its eight advisories include a high-severity flaw
  where delegation expiry was not enforced (CVE-2026-82400). The website says OpenA2A runs the
  only trust authority under its specs.
- **Agent Passport System** is a TypeScript SDK with a Rust verifier and a Lean model. It covers
  principal-endorsed agent passports (`did:aps`), signed delegations with scope, depth, expiry
  and spend limits, signed receipts, and a signed `aps.txt` site file. It has the richest
  delegation model and a candid threat model, which says receipts are declarations rather than
  proofs. Commits are concentrated in one maintainer (1,190 commits on one account plus 220 on an
  email-only entry under the draft author's name), and the principal is self-asserted.
- **Zalando Agentic Identity Broker** is an enterprise OAuth broker. Users consent to permission
  sets per agent, the broker vaults the third-party tokens, and a gateway swaps the agent's broker
  token for the provider token per request with RFC 8693 (act claim for impersonation), and
  Envoy ExtProc and OPA enforce at the gateway. Human identity comes from the company's own SSO
  proxy. Zalando says it runs the broker in production internally (company claim).
- **Beltic** is a closed KYA platform with funding confirmed by the company (USD 7.3m seed, about
  USD 8.8m in total). Its open SDKs verify Web Bot Auth-style RFC 9421 signatures, Beltic-signed
  JWS agent and developer credentials, and scoped delegation credentials. Its schema has the
  fullest set of "owner verified / assessed" fields seen: KYB tier, assurance level per field
  and safety scores. However, the verification process is not public, the verifier calls itself
  a POC, and its request verifier does not check revocation at all (kya-core has only an optional
  status hook).

## Cross-cutting observations (hypotheses for the synthesis)

1. **Nobody covers all eight questions.** The open projects are strong on "who is the agent",
   "what was delegated" and "are credentials valid". All of them are weak on "is the owner
   verified" and "has it been security-assessed". Only Beltic, a closed and single-issuer
   platform, models KYB and safety assurance explicitly.
2. **Request authenticity is converging on RFC 9421 HTTP Message Signatures.** AID's endpoint
   proof and Beltic's agent-request signing both use them. ZeroID and the Zalando broker rely on
   OAuth tokens (DPoP in ZeroID) instead.
3. **Delegation is converging on RFC 8693.** ZeroID, the Zalando broker and the APS adapters all
   use it. Scope narrowing is implemented independently three times.
4. **DNS integration is rare.** Only AID uses DNS. AIM uses did:web over HTTPS, and APS uses
   `aps.txt` over HTTPS.
5. **Trust authorities are centralised in practice.** OpenA2A says it runs the only authority,
   Beltic's JWKS is the only issuer, and ZeroID and the Zalando broker are per-deployment. No
   multi-issuer federation was seen in operation.
6. **Young code, real advisories.** AIM, APS and the Zalando broker have 17 published advisories
   between them in 2026, many in the verification paths themselves. No independent audit was
   found for any of the six.

## Collaboration openings

- AID's `_agent` record could point to a key directory or credential endpoint. That would join
  discovery to the identity layers above.
- Beltic's credential field list is the best starting point for a vendor-neutral
  "owner verified / assessed" credential profile, issued by multiple parties.
- APS conformance vectors and the Lean model could be reused to test delegation semantics across
  ZeroID, the Zalando broker and APS.
- Comparing AIM's and ZeroID's revocation designs would inform a shared revocation and status
  approach.

## Verifier pass (2026-11-30)

An adversarial check of this stream re-measured every GitHub metric, re-listed the security
advisories, re-read the cloned code and re-fetched the web sources.

- Items checked: 5 repositories (stars, forks, contributors, created, last push, latest release,
  commits since 1 September), 17 security advisories across AIM (8), APS (7) and the Zalando
  broker (2), zero for AID and ZeroID; 15 web sources (4 IETF Datatracker pages, AID, Highflame,
  OpenA2A, APS, Beltic and broker websites, Help Net Security, AGNTCon Sched page, PR Newswire);
  npm registry metadata and download counts for Beltic; code claims in all five clones and the
  Beltic tarballs.
- All GitHub numbers matched the original measurement. Funding, licence, IETF status and
  company-claim labels were confirmed.
- Corrections:
  - clm-ati-projB-019 and the APS maintainer text: an email-only author entry has 220 commits,
    dependabot 55 and another email-only author 26 and 11; the earlier "every other contributor
    has seven or fewer" was wrong. Single-maintainer conclusion kept, with the caveat.
  - APS test-file count: about 310 files named `*.test.*`, not 181 (181 was the number of entries
    in `tests/`).
  - Beltic revocation: the `@belticlabs/verifier` request verifier has no revocation or status
    check; the optional `checkStatus` hook is in `kya-core`. Claim 026 notes and the project's
    revocation, security and answer fields updated.
  - clm-ati-projB-016: the `aim_` identifier uses only the first eight hex characters of the key
    hash; the draft header says Standards Track although it has no stream.
  - clm-ati-projB-022 and the broker architecture: RFC 8693 is used by the gateway to swap the
    agent's broker token for the provider token, not to issue broker tokens to agents.
  - clm-ati-projB-029 reworded to match the press release wording.
  - Added source `src-ati-projB-aib-site` (the broker's documentation site, fetched).
- Deletions: none. No invented project, repository, funding figure or adoption claim was found.
- Residual doubts: Highflame funding is still unsearched (the shared web-search budget was used up
  again) and the Business Wire release still returns 403; the APS IETF/W3C/OWASP/CoSAI/LF logos
  are image alt text on the site, so "work in progress" is the site's own framing; npm download
  counts for `@belticlabs/kya` (115 in the 30 days to 29 November) are tiny and include any CI.
