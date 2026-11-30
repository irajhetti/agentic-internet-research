# Agent trust in payments: research notes

Stream: payments. As of 2026-11-30. Registry: `../sources/payments.json` (42 sources, 45 claims).
Per-project records: `../sources/projects-payments.json` (17 entries).

## How the work was done

- GitHub metadata came from the authenticated `gh api` on 2026-11-30. `commits_last_90d` counts
  default-branch commits since 2026-09-01.
- Eleven repositories were shallow-cloned and read with grep and sed only. Nothing was installed,
  built or run: AP2, Visa TAP, visa/ai, ACP, x402, KYAPay (both repos), Forter TACP, Verifiable
  Intent, UCP and the Mastercard toolkit.
- The web-search budget shared by every agent in this turn ran out after two queries. After that,
  official pages were fetched by known URL or through each company's `llms.txt` index. As a result:
  - Mastercard press pages returned HTTP 403 to automated fetches. This was not bypassed.
  - American Express pages are rendered by scripts and could not be read.
  - Skyfire funding was not checked.
  A follow-up session with a search budget should close these gaps.

## Main findings

1. **The card networks have converged on IETF Web Bot Auth (RFC 9421) for agent identity, and
   each network runs its own registry.**
   - Visa TAP uses the tags `agent-browser-auth` and `agent-payer-auth`.
   - Mastercard Agent Pay uses `Agent-pay-auth`, with `Signature-Agent:
     https://agentpay-key-directory.mastercard.com/`.
   - Cloudflare reported that American Express would build on Web Bot Auth as well.
   - The merchant checks the key directory, the `created`/`expires` window, nonce reuse, the tag
     and the signature (clm-ati-payments-008, -013, -014).
   - Trust means "the network certified this agent", and the certification criteria are not
     public (clm-015). This is network-centred trust, not a decentralised layer. Mastercard's own
     guide tells merchants not to block consumer-run agents just because they have no scheme
     credentials (clm-045). That is contradicting evidence for any claim that one trust layer
     covers all agents.

2. **The Visa TAP repository is a sample, not an open reference implementation.**
   - The licence is Visa's developer terms (GitHub reports NOASSERTION). The specification is
     publicly readable, but access and use are subject to the same proprietary product terms.
   - The repository has 2 contributors and no tests, and its last push was 28 October 2025.
   - The sample signs only `@authority` and `@path`, so the request method and body are not
     protected.
   - Its CDN proxy parses the `tag` but never enforces it. Its comments even use a third value,
     `agent-payment-auth` (clm-009 to -012).
   - It cannot be used as evidence of what Visa's production verifiers check.

3. **AP2 changed shape in v0.2, and descriptions written in 2025 are now out of date.**
   - v0.1 (September 2025) had Intent, Cart and Payment Mandates as VCs.
   - v0.2 (April 2026) has Checkout and Payment Mandates as SD-JWT VCs:
     - "Open" mandates carry constraints plus the agent's key in `cnf`.
     - The agent "closes" a mandate with a key-binding JWT (with `aud`, `nonce` and `sd_hash`)
       for one transaction.
   - The verifier can trust the root in one of two ways: a user credential presented over
     OpenID4VP, or a trusted agent provider's signing key.
   - The SDK walks the chain in `code/sdk/python/ap2/sdk/sdjwt/chain.py`, accepting either an
     `x5c` root or a `kid` lookup.
   - AP2 has no revocation, and there have been no default-branch commits since 29 April 2026
     (clm-001 to -006).

4. **Mastercard's Verifiable Intent is a second SD-JWT delegation chain.**
   - L1 is signed by the issuer and binds the user's identity to a key.
   - L2 is signed by the user and holds constraints plus the agent's key.
   - L3 is signed by the agent and lasts about five minutes.
   - Mastercard says it was open-sourced with Google in March 2026. The repository itself names
     only Mastercard as maintainer, and has 1 contributor.
   - Like AP2, it has no revocation in v0.1. Token Status List is on its roadmap (clm-019 to -021).
   - AP2 v0.2 and VI are close enough that one shared specification looks feasible.

5. **ACP (OpenAI, Stripe, Meta) does not identify agents with cryptography.**
   - The merchant knows the agent platform through a bearer API key, and request signing is
     optional.
   - Payment authority is a PSP-vaulted token. An "allowance" limits it by amount, currency,
     checkout session, merchant and expiry.
   - The repository does not mention RFC 9421 or Web Bot Auth (clm-022 to -024).
   - Stripe's Shared Payment Tokens add revocation by the agent, a deactivation webhook and a
     single resolve, which can return card-network agentic tokens. Their `agent_details` field is
     a Stripe assertion, not a credential the agent presents (clm-026, -027).

6. **x402 is the most mature open project here by engineering evidence.**
   - It is run by the x402 Foundation (TSC: Coinbase, Cloudflare, Stripe; charter 31 March 2026).
   - The repository holds three Cantina audits and has published three advisories. It has about
     400 contributors and 453 commits in the last 90 days (clm-028 to -031).
   - However, its identity is a wallet. Human binding, operator identity and mandates are out of
     scope unless an extension (CAIP-122 sign-in or RFC 9421 signatures) or a facilitator adds them.

7. **Skyfire KYAPay is the only design here that puts verified human, platform and agent identity
   in one token.**
   - The token types are `kya+jwt`, `pay+jwt` and `kya-pay+jwt`, signed by the issuer and checked
     against its JWKS at `/.well-known/jwks.json`, with optional `cnf` proof of possession.
   - It is an IETF individual draft (revision 04, 16 November 2026), not a working-group item.
   - The trust anchor is the issuer (Skyfire) and there is no revocation.
   - The "60% of the Web" acceptance claim is unverified (clm-033 to -035).

8. **PayPal and Adyen act as rails for other parties' protocols, with no identity scheme of their
   own.**
   - PayPal Agent Ready processes ACP tokens and UCP Google Pay credentials.
   - Adyen claims support for "all the major agentic protocols" without naming them (clm-036 to
     -038).

## Answers to the eight trust questions (across the stream)

| Question | Best current answer in payments | Gap |
|---|---|---|
| Who is this agent? | Web Bot Auth key in a network directory (Visa, Mastercard); KYA `aid` claim | Directories are per-network and not interoperable |
| Who operates it? | Network registration; KYA `apd`; Forter TACP domain | Not exposed to merchants in a standard form |
| Is the owner verified? | VIC passkeys and issuer step-up; VI L1; KYA KYC | Not visible to merchants in card flows |
| What authority was delegated? | AP2 and VI constraint chains; VIC mandates; ACP allowance; SPT usage limits | Five incompatible constraint vocabularies |
| Has it been security-assessed? | Network certification (claimed) | Criteria and results not public |
| Is the request genuine? | RFC 9421 over authority and path; x402 signed payloads | Method and body are usually not signed |
| Are credentials valid? | Network tokens and directory lookups; SPT status | No status lists for AP2, VI or KYA |
| Who is accountable? | Signed mandates as dispute evidence; network rules | Agent liability terms unpublished; Amex "Agent Purchase Protection" reported but not verified |

## Named items not found or not verified

- **Mastercard "Agent Pay Acceptance Framework"**: not found under that name. The developer index
  was searched; press pages were blocked with 403 and not bypassed.
- **Public Mastercard Agent Pay code**: none found (clm-044).
- **American Express primary documentation**: not retrievable. ACE is known only from Mastercard,
  Stripe and Cloudflare mentions.
- **Visa Intelligent Commerce Connect**: reported only by Mastercard; no Visa page confirmed it.
- **Worldpay**: no primary source fetched; it appears only in partner lists.
- **Funding**: Skyfire's funding is not publicly verified (not checked this session).

## Open questions for follow-up

- Fetch Adyen's agentic-commerce documentation (docs.adyen.com) and an American Express source by
  hand.
- Read the three x402 Cantina audit PDFs. (The charter question is settled: the charter names the
  project "x402 a Series of LF Projects, LLC", the Linux Foundation's LF Projects structure.)
- Check whether Visa's production verifier signs or checks more components than the sample does.

## Collaboration angles (research, not commercial)

- Conformance tests for Web Bot Auth verifiers that cover the payment tags.
- A shared revocation and status profile (RFC 9701 Token Status List) for SD-JWT mandate chains,
  covering AP2 and VI.
- A mapping that links UCP `/.well-known/ucp` keys, Web Bot Auth directories and KYA claims, so a
  merchant can answer "who operates this agent" across schemes.

## Verification log (adversarial check, 2026-11-30)

- Re-measured with `gh api`: all 15 repositories (stars, forks, created, pushed, licence, contributors,
  commits since 2026-09-01, latest release). Every figure matched.
- Re-fetched 22 web sources. All but the Mastercard press release (HTTP 403, still `verified: false`)
  returned 200 and supported their claims, except as corrected below.
- Re-checked code claims in the clones for TAP, AP2, VI, ACP, x402, KYAPay, Forter TACP and UCP.
- Corrections:
  - clm-011 and the TAP record: the TAP specification is not gated. It is publicly readable on
    developer.visa.com under proprietary product terms. The source URL now points at the real
    specification page, and a Product Terms source was added. The public specification also lists
    only `@authority` and `@path` as signed components.
  - clm-023: the OpenAI Instant Checkout page does not describe the ACP allowance. It was removed as
    a source and the status lowered from verified-multiple to verified-single.
  - AP2: the last default-branch commit was 29 April 2026, not June (17 June was a push to another
    branch). The test count is 16 Python files (15 test modules plus conftest.py), not 17.
  - clm-028: TSC membership comes from TSC.md, not the charter. The charter confirms Linux
    Foundation (LF Projects) hosting.
  - clm-039: added the datatracker documents page as a source for the draft revision.
  - Stripe SPT: removed "incl. GB", because the country list was not re-checked.
  - Forter TACP: its last push (26 November 2026) was not to the default branch, whose last commit
    was 8 July 2026.
- Deletions: none. No invented project, repository or funding figure was found.
- Still open: Skyfire funding is unchecked, because the search budget was used up. The Mastercard
  press release and American Express pages are still unread.
