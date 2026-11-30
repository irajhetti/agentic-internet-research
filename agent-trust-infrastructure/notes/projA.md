# Stream projA: named projects, inspection notes

As of 2026-11-30. Machine-readable results: `../sources/projects-projA.json` (per-project profile) and
`../sources/projA.json` (sources and claims in evidence-registry format; ids `src-ati-projA-*`,
`clm-ati-projA-NNN`).

## Method

- GitHub metrics measured on 2026-11-30 with the authenticated `gh api`: stars, forks, created and
  pushed dates, licence, latest release, contributors (Link header with `anon=1`, so e-mail variants
  of one person can count twice), and commits since 2026-09-01 (paginated).
- Repositories shallow-cloned (`--depth 50`) into the scratchpad and read with grep, sed and cat only.
  Nothing was installed, built, tested or executed. Text found in the repos was treated as data.
- Websites and IETF Datatracker pages fetched in-session. Package and plugin figures come from the
  npm downloads API, the PyPI JSON API and the WordPress.org plugin API.
- Limits: the session's web-search budget ran out part-way through. A Linux Foundation press release
  for ANS and GoDaddy's reported November 2025 ANS API alpha were therefore **not** verified.
  Linux Foundation status rests on the project's own site and governance repo.

## Quick comparison

| Project | Found | Code depth | Stars | Commits since 1 Sep | Identity anchor | Request proof | Human/owner binding | Delegation | Revocation |
|---|---|---|---|---|---|---|---|---|---|
| Groundmark | yes | PoC verifier (TS) | 1 | 17 | DNSSEC `_agentid` TXT | RFC 9421 | via IDSP attestation, L1+ | none | DNS withdrawal + per-attestation endpoint |
| Agent Name Service | yes | full RA + TL (Go) | 60 | 27 | FQDN + private-CA X.509 | mTLS or DPoP | KYC/DID/vLEI anchors, optional | out of scope | CA revoke + TL leaf + status tokens |
| Alien Agent ID | yes | agent plugins (JS) | 40 | 90 | local Ed25519 key | DPoP | proof of human (vendor SSO) | local approvals | OAuth refresh revocation |
| OpenBotAuth | yes | registry + verifier (TS) | 7 | 2 | GitHub-login registry JWKS | RFC 9421 Web Bot Auth | GitHub account only | planned | cert revoke, JWKS filter |
| Creduent | yes | registry (Python) | 7 | 25 | signed agent.json + `_creduent` TXT | metadata signing; PoP for delegation tokens | admin-set level | specified (CDT) | admin-only revoke |
| AIP (openagentidentityprotocol) | yes | MCP proxy (Go) | 39 | 0 | policy metadata name | none (unsigned token) | none | local policy | expiry only |
| AIP (sunilp, draft-prakash-aip) | yes | layout + README | 8 | 19 | Ed25519 + DNS doc | JWT/Biscuit | none | attenuable chains | not implemented |
| AIP (OpenA2A) | yes | README only | 3 | 69 | did:opena2a | unknown | unknown | unknown | unknown |
| AgentIDP | yes | SDK + verifier (TS) | 0 | 29 | hosted registry | key-bound JWT (cnf.jkt) | owner levels 0-3 | narrowing JWS hops | status endpoint (opt-in) |

No named project was entirely missing. The name "Agent Identity Protocol" covers at least four
unrelated projects (see below). "AgentIDP" is also used by an unrelated one-commit repo
(`orensteintomer/agentidp`), which is recorded and set aside.

## Groundmark

- Website: groundmark.org. Repo: `Groundmark/groundmark-protocol` (created 22 Nov 2026 with history
  imported from May to November 2026). Companion: `Groundmark/open-personal-agent` (Apache-2.0).
- Standards status: `draft-noss-jeftovic-groundmark-core-01` (23 Nov 2026) replaces core-00 and
  attestation-00. It is an individual draft with no working group. The authors say they will not
  advance it in the IETF; work moves to a planned DIF working group, with open meetings first.
- Files read:
  - `poc/lib/src/verifyRequest.ts`: RFC 9421 verify steps, 300 s skew, optional nonce with
    `NonceStore.consumeOnce`, optional signature-bound `Groundmark-Claim` header.
  - `poc/lib/src/dns/resolver.ts`: DNSSEC status contract. Only `secure` answers are usable. The
    concrete validating resolver is "a pending decision".
  - `poc/lib/src/revocation/revocation.ts`: fail-closed at L3, conditional soft-fail at L2,
    logged fail-open at L1. Audit entries hash the bearer-like `ref=` URL.
  - `poc/dns/*.txt`: record formats, e.g. `v=gm1; k=ed25519; p=...` and
    `v=gm1; claim=operator-verified; idsp=...; ref=...; exp=...`.
  - `poc/attestations/operator-verified.json`: level 1 claim with `method_disclosure`, such as a
    corporate-registry lookup plus domain-control e-mail.
  - `poc/tools/generate.py`: fixture generator. It refuses to mint new keys unless asked.
- Design notes:
  - Trust is decided by the relying party. No central authority picks which IDSPs count.
  - Level 0 is the default and covers most traffic.
  - Pseudonymous operation is deliberate.
  - Attestations must disclose how a conclusion was reached, which differs from CA practice.
- Gaps: no delegation or scope model, and no security-assessment claim type in the fixtures (the
  vocabulary is extensible). DNSSEC dependence limits which domains can take part.
- Fit: the closest match in this stream to an open, decentralised, DNS-anchored trust layer.

## Agent Name Service (ANS)

- Lineage:
  1. OWASP GenAI ASI paper, v1.0, 14 May 2025.
  2. `draft-narajala-ans-00`, replaced by `draft-narajala-courtney-ansv2` (rev 02, 26 Oct 2026).
     This is an Independent Submission, not an IETF working-group document. Authors come from
     GoDaddy, OWASP, DistributedApps.ai and Cisco.
  3. GoDaddy registry announcement, 2 Oct 2025, described as a proof of concept.
  4. `agentnameservice` GitHub organisation (created May 2026), now "a Series of LF Projects, LLC".
     The charter was adopted on 9 Nov 2026.
- Governance: three of the five initial TSC seats are GoDaddy staff. TSC.md itself flags this and
  caps any one organisation below half after the first election. In a 50-commit shallow clone of `ans`, 15 commits use
  godaddy.com e-mail addresses.
- Files read in `agentnameservice/ans` (Go):
  - `internal/ra/service/lifecycle.go`: `VerifyACME`, `VerifyDNS`, `Revoke`. Revoke sweeps
    certificates, writes an `AGENT_REVOKED` leaf to the TL and returns DNS records to remove.
    Pending registrations are cancelled without a TL entry.
  - `identitykinds.go`: did:web and did:key are registered. Further kinds (did:plc, did:ion,
    did:ethr, lei) are added through a seam, with an explicit "no stubs" rule.
  - `leiverifier.go`: vLEI/CESR port.
  - `dnsrecords.go`: `_ans` TXT, `_ans-badge`, SVCB (DNS-AID profile) and TLSA.
  - `internal/crypto`: CSR, JWS, JCS, X.509.
  - `internal/tl`: Merkle log, SCITT receipts, status tokens.
- Files read in `ans-spec`:
  - `spec/ans-6-agent-authentication.md`: mTLS or DPoP, badge or SCITT tier. Authorisation and
    delegation are explicitly out of scope.
  - `registries/known-registries.json`: GoDaddy is the only registry listed.
  - `pki/README.md`: two CA hierarchies. AWS Private CA issues v1 certificates and GoDaddy Private
    CA issues v2.
- Live check: `transparency.ans.godaddy.com/checkpoint` returned a signed checkpoint with tree size
  465,869 on 30 Nov 2026. That counts log leaves (events), not agents.
- Community implementation `ruvnet/Agent-Name-Service` (84 stars, one contributor, OWASP v1 era):
  file-listed only.
- Fit: the most complete open codebase here, with neutral LF governance and an open TSC. Its gaps
  are delegation, security assessment, and a second independent registry operator.

## Alien Agent ID

- Org `alien-id`, repo `agent-id` (MIT). The `alien-agent-id/alien-agent-id` repo is a stub that
  points to it. Most commits in the shallow clone (98 of 125) use eti.co e-mail addresses.
- Funding: USD 7.1m pre-seed, 1 Apr 2026, per SiliconANGLE (news; no primary release fetched).
- Files read:
  - `plugins/agent-id-core/lib/assurance.mjs`: three levels, L0 self-asserted, L1 anonymous-human,
    L2 linked. They are derived from `cnf.jkt` and `sub` in the Alien SSO id_token.
  - `crypto.mjs`: Ed25519, JWK thumbprint, DPoP proof.
  - `oidc.mjs`: PKCE, refresh, and `verifyIdTokenSignatureOnly`.
  - `plugins/agent-id-auth/lib/manifest.mjs`: `/.well-known/alien-agent-id.json` service
    manifest, auth schemes DPoP, Bearer or none.
  - `plugins/agent-id-git/bin/cli.mjs`: v3 commit verify. It needs the `Agent-ID-JKT` trailer and
    rejects pre-v3 commits. Expiry and audience are skipped for historical commits.
- Security history: a public PoC (`truehazker-eti/agent-id-forgery-poc`, April 2026) showed that
  pre-v3 bindings were forgeable. The SSO token never referenced the agent key and was published in
  git notes. Current code binds the key with `cnf.jkt`, which appears to address this. Not
  independently tested.
- Human binding: Alien ID, proof of unique human from phone face biometrics plus continuous
  verification, with no government ID (company claim). Alien describes its Alien Network as its own
  proof-of-humanity L1 blockchain; its token is bridged to Solana, and the vault/proxy plugins hold
  Solana and EVM wallet keys.
- Fit: a strong human-binding signal, but one vendor runs the SSO. It could serve as one
  "proof of human" provider behind a neutral attestation format.

## OpenBotAuth

- Repo `OpenBotAuth/openbotauth` (Apache-2.0, two contributors). Little activity since February
  2026; the last commit (Oct 2026) moved to Node 22.
- Files read:
  - `packages/registry-service/src/routes/certs.ts`: proof of possession over
    `cert-issue:{agent_id}:{timestamp}` with a 5-minute window and nonce replay table.
    `/v1/certs/revoke` takes RFC 5280 reasons.
  - `utils/ca.ts`: CA lifetime defaults to 3650 days. Leaf certificates have the clientAuth EKU.
  - `routes/jwks.ts`, `signature-agent-card.ts`: revoked certificates are excluded.
  - `routes/auth.ts`: GitHub OAuth.
  - `packages/verifier-service/src/signature-verifier.ts`: `tag="web-bot-auth"`, Signature-Agent
    (dictionary or legacy URL), created and expires required, JWKS by keyid.
- Adoption on 30 Nov 2026:
  - WordPress.org plugin: 0 active installs (that is, fewer than ten).
  - npm, last month: verifier-client 33, registry-signer 56.
  - openbotauth.org served a TLS certificate for an unrelated host.
- Fit: a small reference for Web Bot Auth at the origin. Owner identity is a GitHub account only.

## Creduent

- `idevsec/creduent` and SDKs/CLI (Apache-2.0, May 2026 onwards). Stewarded by IDevSec, which the
  site describes as MSME-registered in India. No funding claimed.
- Files read:
  - `registry/verifier.py`: fetches agent.json, validates the schema, checks the agent id, verifies
    the Ed25519 signature over the canonicalised document, then checks the `_creduent.<domain>` TXT
    record contains the agent id. It uses plain `dns.resolver` with **no DNSSEC validation**.
  - `registry/signer.py`: attestations expire after 365 days, although the site advertises a
    30-day TTL.
  - `registry/main.py`: open registration always signs level "unverified".
    `/admin/attest` upgrades to "verified" or "trusted". `DELETE /revoke` is gated by a single
    shared `CREDUENT_ADMIN_KEY` header.
  - `registry/signer.py`: one registry Ed25519 key, read from the environment.
  - `standards/CREDUENT-007-delegation.md`: delegation token with proof of possession (headings).
- The site claims a security audit is "active" and design "built to satisfy OWASP AISVS controls".
  No audit report was found.
- Fit: a DNS plus signed-manifest pattern similar to Groundmark, but trust levels are set centrally
  by an admin. Evidence is mostly company claims.

## Agent Identity Protocol (name collision)

1. **openagentidentityprotocol** (`draft-aip-agent-identity-protocol-00`, expired; 39 stars;
   inactive since March 2026).
   - `aip-go/pkg/identity/token.go`: the identity token is **unsigned** base64url JSON. It holds
     agent id, policy hash, session, nonce, expiry and process/host binding.
   - The real substance is an MCP enforcement proxy: tool allow-lists, argument checks, DLP, rate
     limits, audit log, and human approval prompts (`pkg/ui/prompt.go`).
   - Not identity infrastructure in the cross-organisation sense.
2. **sunilp/aip** (`draft-prakash-aip-02`, active to April 2027; one author).
   - Ed25519 identity with JWT or Biscuit delegation chains that can only narrow.
   - The README discloses that the JWT path is bearer-equivalent (no PoP check), that `cnf` is not
     tied to `sub`, and that revocation is not implemented.
3. **OpenA2A AIP** (`opena2a-standards/agent-identity-protocol`, `draft-fane-opena2a-aip`).
   README and layout only; the implementation (`opena2a-org/agent-identity-management`) was left
   for another stream.
4. **The-Nexus-Guard/aip** (PyPI `aip-identity`; 14 stars; no commits since 1 Sep). Metrics only.

## AgentIDP

- `agentidp/agentidp` (Apache-2.0; 0 stars but 29 commits since 1 Sep). The site credits GudLab.
  An expired `draft-gudlab-agentid-protocol-00` (Mar 2026) from a gudlab.org author defines the
  same Agent Identity Token idea.
- Files read:
  - `spec/AGENTID-RFC-v0.1.0.md` §3.2: owner levels are 0 account, 1 e-mail, 2 domain via DNS TXT,
    3 organisation KYB.
  - §3.6: token exchange with a proof JWT. The registry returns an ES256 `AIT+jwt` of at most
    24 h, bound to the agent key with `cnf.jkt`.
  - §4.3: revocation is not real-time. `checkRevocation` is off by default. No CRL or OCSP is
    deployed.
  - `packages/verify/src/levels.ts`: level parsing.
  - Test list includes `jwks-revocation` and `cnf-aud`.
- Live on 30 Nov 2026:
  - `registry.agentidp.dev/.well-known/jwks.json` served an ES256 key (kid dated 2026-11-16).
  - npm, last month: @agentidp/verify 638, @agentidp/sdk 513.
- Fit: a tidy, OAuth-like model whose owner verification levels answer "is the owner verified".
  It is centralised on one hosted registry.

## Cross-cutting observations

- **Delegation is the common gap.** Only AgentIDP, sunilp/aip and Creduent (spec only) carry
  scoped, attenuable delegation. ANS rules it out of scope.
- **No project answers "has it been security-assessed?"** with a verifiable attestation. Groundmark's
  extensible claim vocabulary and ANS's trust-discovery "safety" dimension are the nearest hooks
  (the latter is a placeholder that scores 0 in v1).
- **The DNS-anchored designs differ on DNSSEC.**
  - Groundmark requires DNSSEC.
  - ANS uses ACME and DANE/TLSA.
  - Creduent uses a plain TXT lookup.
- **Human binding happens only through a single operator.** Alien does it with biometric proof of
  personhood, AgentIDP with KYB levels at its registry, and Groundmark with IDSPs. Of these, only
  Groundmark is designed for many independent attesters.
- **Revocation freshness is weak almost everywhere.**
  - Only ANS (status tokens, where a missing token counts as revoked) and Groundmark L3
    (fail-closed) treat lost revocation information as a reason to reject.
  - AgentIDP and Groundmark L1 accept the risk explicitly.

## Adversarial verification log (2026-11-30)

- Re-measured with `gh api` all 18 repositories named in this stream (main repos plus companions,
  stubs and name-collision repos). Stars, forks, created/pushed dates, licences, contributor counts,
  commits since 1 Sep and latest releases all matched the recorded figures. Companion repos listed
  (ANS SDKs, agent-trust-discovery, Creduent SDKs, OpenBotAuth docs/demos, aip-rust/aip-python,
  opena2a-org/agent-identity-management) all exist.
- Re-fetched 29 web sources (Datatracker pages, project sites, GoDaddy post, OWASP page,
  SiliconANGLE, PoC README, WordPress.org, npm and PyPI APIs, AgentIDP JWKS, GoDaddy TL checkpoint,
  openbotauth.org TLS). All resolved and supported their claims; npm, WordPress and PyPI numbers
  matched. The openbotauth.org certificate mismatch was reproduced. The TL checkpoint had grown by
  one leaf (465,870).
- Re-read the code behind key yes/partial/no answers in the Alien, Creduent, OpenBotAuth, AIP-Go,
  sunilp/aip, AgentIDP, ANS and Groundmark clones.
- Corrections:
  - Alien: removed "token network runs on Solana" / "Solana-based Alien network"; alien.org calls
    the Alien Network its own L1 blockchain.
  - ANS `security_assessed` partial -> no: the trust-discovery safety dimension scores 0 in v1.
    New claim clm-ati-projA-034.
  - AgentIDP `who_operates` yes -> partial: at Level 0 the owner is an unverified account.
  - clm-ati-projA-018 status verified-multiple -> company-claim (both sources trace to Alien).
  - clm-ati-projA-007 reworded: the header says Independent Submission, but Datatracker shows no
    RFC stream yet.
  - Creduent: added clm-ati-projA-033 (code: 365-day attestations; site: 30-day TTL).
  - Groundmark repo history starts May 2026, not July.
  - Governance source date set to the TSC.md commit date (5 Nov 2026); charter adoption date
    (9 Nov 2026) is stated inside the file.
  - Added sources for draft-fane-opena2a-aip and agentnameservice/agent-trust-discovery.
- Deletions: none. No fabricated project, repo, figure or URL was found.
