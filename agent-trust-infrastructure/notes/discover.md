# Discover stream: agent identity and trust projects outside the seed list

As of 2026-11-30. Data: `../sources/projects-discover.json` (15 project records) and
`../sources/discover.json` (44 sources, 37 claims; ids `src-ati-discover-*`, `clm-ati-discover-*`).

## Method

- GitHub: `gh search repos` for "agent identity", "agent authentication", "know your agent",
  "agent credential", "mcp auth", "verifiable credentials agent", "agent identity protocol",
  "ai agent trust", plus organisation listings (agntcy, decentralized-identity, oauth-wg,
  worldcoin, projnanda, keycardai, Aembit, vouched, Indicio-tech). Metrics measured with
  `gh api` on 2026-11-30 (stars, forks, contributors via Link header, commits since 2026-09-01,
  latest release).
- IETF: Datatracker API, every draft whose name contains "agent" (402 results) and WG drafts.
- Vendor and press pages fetched with WebFetch; npm download counts from api.npmjs.org.
- Open-source repositories shallow-cloned (`--depth 50`) and read with grep/sed only. Nothing was
  installed, built or run.
- Limit: the shared web-search budget ran out partway through. Vendors that needed a search
  to locate a primary page (Persona, Dock, Spruce, Natoma, Incode, Descope's own pages, Ping's
  own pages, Auth0 for AI Agents) were not researched in depth. Ping, Descope, Stytch and Auth0
  appear only through the MCP implementation table (see ID-JAG).

## Selected projects (15)

| id | What it is | Evidence |
|---|---|---|
| ietf-wimse-aims | IETF WIMSE WG draft profiling SPIFFE/WIMSE + OAuth for agents; authors from Defakto, AWS, Zscaler, Ping, OpenAI, Okta | verified |
| oauth-id-jag-xaa | ID-JAG (IETF OAuth WG), Okta Cross App Access, MCP Enterprise-Managed Authorization; most implemented agent-delegation mechanism found | verified |
| aauth | Dick Hardt's signed-request agent auth; OpenID Foundation WG first meets 30 Nov 2026 | partially-verified |
| microsoft-entra-agent-id | Entra agent identities, blueprints, sponsors; "available for all Entra customers" | partially-verified |
| erc-8004 | Ethereum "Trustless Agents" registries; 2.2m registrations reported by 8004scan | verified |
| agntcy-identity | LF Projects (Cisco-originated) VC "Agent Badges" with IdP-verified issuers and revocation | verified |
| kya-os | Formerly MCP-I (Vouched), now at DIF TAAWG; DIDs + VC delegation chains + StatusList revocation | verified |
| a2a-agent-card-signing | JWS-signed A2A Agent Cards (optional) | verified |
| world-agentkit | World ID proof-of-human for agents via x402; repo deprecated Oct 2026 | partially-verified |
| billions-kya | iden3 DID for agents linked to a verified unique human; US$30m funding | partially-verified |
| trulioo-kya-dap | Digital Agent Passport with Worldpay/PayOS | company-claim-only |
| prove-verified-agent | Phone/ID-anchored agent credentials | company-claim-only |
| keycard | Agent IAM, US$38m; open SDKs implement RFC 8693 token exchange | partially-verified |
| project-nanda | MIT-originated agent index with DNS TXT ownership proof | partially-verified |
| indicio-proven | VC platform; agent credentials are roadmap only | company-claim-only |

## Findings worth carrying into the synthesis

1. **Two camps, little overlap.** Enterprise standards people (WIMSE AIMS, ID-JAG, AAuth) reuse
   OAuth/SPIFFE and treat agents as workloads acting for an authenticated employee. The
   decentralised camp (KYA-OS, AGNTCY, ERC-8004, Billions, World) uses DIDs, VCs or chains and
   focuses on open-web discovery and human binding. Nothing found covers both: a stranger
   agent arriving at a small business website, with a verified owner and delegated authority.
2. **Security assessment is the empty column.** No project issues a credential saying an agent
   has been security-assessed. ERC-8004's Validation Registry and NANDA's AgentFacts
   "certification" fields are hooks without issuers.
3. **Accountability is explicit in only a few.** KYA-OS (Responsible Party at the root of every
   chain) and Entra (sponsor) name an accountable party. ERC-8004 and World give a pseudonymous or
   anonymous one.
4. **Deployment is ahead on the OAuth side.** ID-JAG has multiple vendor implementations labelled
   "Available" (Okta, PingFederate, Descope, Athenz, Janssen, ThunderID, Stytch). The
   decentralised projects have code but few verified production deployments.
5. **IETF fragmentation.** 402 drafts with "agent" in the name; dozens propose agent identity
   (e.g. draft-sharif-apki-agent-pki, draft-drake-agent-identity-registry with EPP/RDAP,
   draft-narvaneni-agent-uri, draft-yu-agent-identifier-rdap, draft-ayoub-agis-agent-identity-system,
   draft-kanojia-creduent-agent-uri). Only WIMSE AIMS and ID-JAG are WG-adopted among those read.
   An `agentproto` WG draft (draft-ietf-agentproto-usecases-requirements-00, 29 Nov 2026) also exists.
6. **Unreliable GitHub signals.** Several "agent identity" repos have star or fork counts out of
   line with activity (OrgKernel 2,671 stars/1 contributor/0 recent commits;
   unicity-aos/capsule-identity 8,398 stars; Billions skill 6,565 forks vs 752 stars). Stars were
   not used as adoption evidence.
7. **Contradicting evidence.** World's AgentKit repo is deprecated and archived seven months after
   launch; Microsoft pages disagree on preview vs available; Trulioo and Prove have no public
   specification; Indicio's agent credentials are not shipped.

## Considered and excluded

| Candidate | Reason |
|---|---|
| Okta for AI Agents / Auth0 for AI Agents | Folded into `oauth-id-jag-xaa`; Auth0 listed there as early access |
| Ping Identity, Descope Agentic Identity Hub, Stytch Connected Apps, WorkOS, Scalekit | Appear as ID-JAG implementers in the MCP table; no separate primary research (search budget) |
| DIF Trusted AI Agents WG | Folded into `kya-os` (its main deliverable) |
| HUMAN Security "Verified AI Agent" (40 stars, last push 2025-09) | Demonstration of HTTP Message Signatures for A2A; overlaps Web Bot Auth, which is on the seed list |
| Cloudflare signed agents, Browserbase signed agents | Web Bot Auth based (seed list) |
| Skyfire KYAPay | Skyfire is on the seed list |
| Aembit "IAM for Agentic AI" | Product page only; no specification or substantive open code (public repos are Terraform/SDK helpers) |
| Astrix | astrix.security now 301-redirects to a Cisco identity-intelligence page; acquisition not confirmed here |
| Natoma, Persona, Incode Agentic Identity, Dock, Spruce | Not researched: web-search budget exhausted (Persona site returned 403). Incode seen only in a search snippet |
| cheqd | Appears as an optional DID method inside KYA-OS; not a separate agent-trust project |
| MetapriseAI/OrgKernel, VibeTensor/attestix, newtype-ai/nit | Single-company code with anomalous or low activity; no standards involvement or adoption found |
| open-kya/kya-standard, LuciferForge/KYA | 1 and 0 listed contributors respectively, no pushes since January and March 2026 |
| zCloak ATP, MolTrust, TrustAdd, AgentFolio SATP | Small reputation/score services, minimal evidence |
| draft-drake-agent-identity-registry (EPP/RDAP), draft-sharif-* agent PKI series | Individual drafts; listed under finding 5 rather than profiled |
| Kite AI passport | Possible overlap with seed "Agent Passport System" naming; not researched |
| "Workday completes C1.ai acquisition" GitHub repo | Looks like SEO spam; claim not verified and not used |
| OpenID Foundation AI Identity Management CG | Not fetched this session; the OIDF AAuth WG is covered under `aauth` |

## Named items that could not be confirmed

- World AgentKit's current home: docs.world.org/agents/agent-kit returned 404 and the GitHub repo is
  archived, yet the npm package is still downloaded. Successor not found.
- KYA-OS "ratified as a DIF standard": stated in its own SPEC.md only.
- Vouched's donation press release and Prove's Business Wire release: seen as snippets / HTTP 403, so
  marked `verified: false`; the facts rely on the DIF blog and Finovate instead.
- AAuth draft revision -11: confirmed by the verifier on the Datatracker page (last updated 2026-09-25; individual draft with no IETF standing).

## Verifier pass (2026-11-30)

An adversarial re-check re-measured all 28 GitHub repositories named here with `gh api` (all figures
matched), re-fetched 25 web sources and re-read the cited code in fresh shallow clones. Corrections:
Okta's XAA page names Claude, Cursor, Glean and others only as example scenarios, not integrations;
World AgentKit's beta was reported as released "this week" on 17 March 2026, and the Coinbase/x402 v2
framing is a company statement; Billions is "from the team behind Privado ID" (the Polygon ID lineage and
the HSBC/Sony Bank "used by" entries refer to its human-verification stack, not agent identity); Trulioo's
forward-looking wording and Prove's launch date (Finovate, 27 October 2025) corrected; the ERC-8004 README
lists 25 mainnets at the same addresses; the AAuth Datatracker page and the NANDA arXiv paper are now
fetched and marked verified. Residual doubt: the DIF Trusted AI Agents WG README does not list a KYA-OS
task force; the Vouched and Prove Business Wire releases still return HTTP 403. No items deleted.
