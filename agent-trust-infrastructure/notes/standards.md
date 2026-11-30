# Standards stream: agent trust infrastructure

As of 2026-11-30. Machine-readable data: `../sources/projects-standards.json` (32 entries) and the
evidence registry `../sources/standards.json` (83 sources, 35 claims). All ids use the prefixes
`src-ati-standards-` and `clm-ati-standards-NNN`. These notes summarise the data. Where the two
disagree, the JSON is authoritative.

## Method

- IETF documents were read as plain-text Internet-Drafts from `ietf.org/archive/id/`. Status, revision and
  working-group state came from the Datatracker JSON API. RFC dates came from RFC Editor metadata, and
  abstracts from the RFC text.
- GitHub figures were taken from the authenticated REST API on 2026-11-30. "Commits last 90d" means commits
  on the default branch since 2026-09-01. The contributor count includes anonymous contributors.
- Code was read with grep and sed only, from depth-50 clones of `spiffe/spire`, `cloudflare/web-bot-auth`,
  `a2aproject/A2A` and `modelcontextprotocol/modelcontextprotocol`. Nothing was installed, built or run.
- Limitation: the shared web-search budget ran out before this stream began, so this stream ran no web
  searches. Every source was fetched directly from a known primary URL. Three pages were not bypassed: the
  NCCoE project page and the ISO catalogue page (both HTTP 403 bot challenges), and Akamai TechDocs (customer
  login). These sources are marked `verified: false`.

## Findings

1. **The open web has one agent-authentication standard in progress, and it identifies only the operator.**
   - Web Bot Auth (IETF WG) signs each request with RFC 9421. It uses a `Signature-Agent` header and an
     HTTPS key directory at `/.well-known/http-message-signatures-directory`, with `tag="web-bot-auth"`.
   - The charter rules out three things: authenticating the end user, an intent vocabulary, and reputation.
   - So, by design, it answers "which operator's key signed this request". It does not answer "who is the
     human behind it" or "what were they allowed to do" (clm-001, clm-003).
2. **Standardisation lags deployment.**
   - The charter milestone sent authentication specifications to the IESG by 30 April 2026. The WG protocol
     draft is only at -01 (29 October 2026) (clm-002).
   - Meanwhile Cloudflare has verified Web Bot Auth since August 2025 (clm-008).
   - The reference library is heavily downloaded: about 1.0M npm downloads in 30 days. Downloads are not
     deployments (clm-011).
3. **The largest verifier in practice is a single-provider allowlist.**
   - Cloudflare grants Verified status after a dashboard submission and its own review, and can revoke it
     (clm-010).
   - Cloudflare documents Ed25519 as its supported key algorithm and does not check nonces or guard against
     replay. It recommends short expiry instead, saying a minute is often sufficient (clm-005).
   - Since 1 July 2026 "signed agents" have been folded into Verified Bots, with a Direct or Intermediary
     label (clm-009).
   - Cloudflare says it is testing the `Forwarded` header to pass end-user information for intermediary
     agents. This is a company claim.
4. **Replay protection is left to verifiers.**
   - The protocol draft adds no nonce rules (clm-004).
   - The Cloudflare TypeScript verifier leaves replay detection to a caller hook (clm-012).
   - An open verifier for small sites would need its own replay cache.
5. **Two convergence points exist:**
   - The Signature Agent Card draft reuses OAuth Dynamic Client Registration metadata. That is the same
     namespace MCP uses for Client ID Metadata Documents (clm-006).
   - did:web and the Web Bot Auth key directory have the same trust model: an HTTPS document on the
     operator's own domain.
6. **Agent identity inside organisations is converging on WIMSE/SPIFFE plus OAuth.**
   - WIMSE adopted `draft-ietf-wimse-aims`, formerly `draft-klrc-aiagent-auth`. Its authors come from
     Defakto, AWS, Zscaler, Ping, OpenAI and Okta.
   - It requires one WIMSE identifier per agent (which may be a SPIFFE ID) and short-lived, key-bound
     credentials. It explicitly defines no new protocols (clm-014 to clm-016).
   - SPIRE 1.16.0 (5 November 2026) shipped experimental WIT-SVIDs, so the WIMSE token now has an
     implementation, still experimental, inside a mature project (clm-018).
   - The WIMSE HTTP-signature draft is in AD Evaluation (clm-017).
7. **OAuth carries delegation, but agent-specific OAuth work is fragmented.**
   - The building blocks are RFC 8693 token exchange (`act` chains), RFC 9396 RAR (fine-grained mandates),
     Transaction Tokens (near WG completion, clm-021), and ID-JAG and identity chaining (cross-domain).
   - Many overlapping individual drafts (on-behalf-of, agent instance profile, transaction tokens for agents
     and others) are not adopted (clm-026).
   - OAuth 2.1 is still a draft, yet MCP normatively pins `-13` (clm-022).
8. **Agent protocols leave issuer trust and revocation undefined.**
   - MCP authorisation is optional. It identifies client software through a CIMD URL, not an agent
     instance (clm-023). Its enterprise extension uses ID-JAG (clm-024).
   - A2A Agent Card signatures are optional JWS over a JCS-canonicalised card. The specification does not
     say which signers to trust and has no revocation (clm-025).
9. **Owner verification and revocation are solved elsewhere, but not linked to agents.**
   - OpenID4VP and OpenID4VCI (Final, 2025), SD-JWT (RFC 9901, November 2025), W3C VC 2.0 and Bitstring
     Status List (Recommendations, May 2025), and ISO 18013-5 mdoc (cited via OpenID4VP) can prove a human
     or business owner and revoke credentials.
   - OpenID SSF/CAEP 1.0 can push revocation events.
   - None of them defines how an agent's request is bound to such a credential (clm-031 to clm-034).
10. **Government and industry research is still at the gap-analysis stage.**
    - NIST launched an AI Agent Standards Initiative on 17 February 2026, which includes an agent identity
      and authorisation concept paper (clm-027).
    - The NIST page has since been retitled "SI (Super Intelligence) Agent Standards Initiative". The page
      gives no reason (clm-028).
    - The OIDF whitepaper of 7 October 2025 says current frameworks were not designed for recursive
      delegation. The community group that wrote it cannot itself write specifications (clm-030).

## Coverage of the eight trust questions

Key: Y = mechanism exists, P = partial, N = not addressed. The full reasons are in the JSON.

| Standard / project | Who is agent | Operator | Owner verified | Delegated authority | Security assessed | Request genuine | Credentials valid | Accountability |
|---|---|---|---|---|---|---|---|---|
| Web Bot Auth (IETF) | P | Y | N | N | N | Y | P | P |
| Cloudflare Verified Bots | P | Y | P | N | N | Y | P | P |
| WIMSE / AIMS | Y | P | N/P | N/Y | N | Y | P | P |
| SPIFFE / SPIRE | Y | P | N | N | N/P | Y | P/Y | P |
| OAuth 8693 / RAR / Txn-Tokens | P | N | N | Y | N | N | P | P |
| MCP authorisation | P | P | P | Y | N | N | P | P |
| A2A Agent Cards | P | P | N | P | N | N | N | P |
| VC 2.0 + Bitstring Status List / SD-JWT | P | P | P | P | P | N/P | Y | P |
| OpenID4VC / ISO mDL | P | P | Y | P | N | P | Y | P |
| SSF / CAEP | N | N | N | N | N | N | Y | P |

No row answers "security assessed". The nearest mechanisms are a VC issued by an assessor (possible but not
profiled) and SPIRE's platform attestation (not a security review). The combined chain (request
signature → operator → verified owner → mandate → status) exists only as separate parts (clm-035, a
hypothesis).

## Adversarial verification (2026-11-30)

- A second agent re-fetched the key sources and re-measured every GitHub repository. Corrections: clm-005
  (Ed25519 wording overstated), clm-009 (Cloudflare signed-agents URL now redirects to Verified bots),
  clm-010 reclassified as company-claim, ten composite claims downgraded from verified-multiple to
  verified-single, SPIRE commit count 156 to 157, a duplicate repository removed from Web Bot Auth, two
  coverage answers lowered (Cloudflare security assessed, A2A who is agent). Nothing was deleted.
- Akamai and Fastly remain "not found" without a web search: the shared search budget was exhausted for
  the verifier as well, so a public announcement may exist that neither agent saw.

## Not found or not verified

- **Akamai agent verification**: not found. A TechDocs path `/bot-manager/docs/web-bot-auth` exists but
  sits behind a customer login. Its content was not read.
- **Fastly agent verification**: not found. The Fastly Bot Management page mentions Apple Automatic
  Verification only. Three guessed documentation URLs returned 404.
- **NIST NCCoE agent identity and authorisation project**: its existence and comment deadline are confirmed
  only through NIST's initiative page and press release. The project page returned 403.
- **ISO/IEC 18013-5**: the ISO page returned 403. The standard is cited from OpenID4VP 1.0.
- **OIDF whitepaper PDF**: downloaded, but its text was not parsed (no PDF tools available). Its content is
  taken from the OIDF announcement only.
- **"OAuth for AI agents" as one named standard**: not found. There are many individual drafts, none
  adopted. The WG-level consolidation is happening in WIMSE AIMS.

## Collaboration openings

- Map the Web Bot Auth Signature Agent Card onto MCP CIMD and A2A Agent Cards, so that one HTTPS document
  per operator serves all three.
- Contribute open-web and small-business use cases to the Web Bot Auth and WIMSE lists. The AIMS draft is
  enterprise-centred.
- Prototype a SPIRE-issued agent identity (WIT-SVID) that also signs outbound HTTP with RFC 9421. This would
  bridge workload identity and web bot authentication.
- Profile a VC or SD-JWT VC for "owner verified" and "security assessed" attestations, with Bitstring or Token
  Status List revocation and CAEP events.
