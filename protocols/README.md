# Agent protocols and standards: comparison

Status as of **30 November 2026**. Every row is backed by claims in
[`datasets/evidence/protocols.json`](../datasets/evidence/protocols.json) (`clm-protocols-NNN`), and the
narrative with contradicting evidence is in
[`evidence/industry/protocols.md`](../evidence/industry/protocols.md). "Adoption evidence" means
what we could verify, not what vendors claim; company claims are marked as such.

Status vocabulary: **public-production** (anyone can use it in production), **restricted-partnership**
(live, but only with the steward's approval), **pilot-beta**, **announced**, **draft** (standards
document not yet final).

## Comparison table

| Protocol / standard | Purpose | Layer | Steward | Status (Nov 2026) | Licence | Adoption evidence (verified) | Identity model | Payments | Main limitations | Claims |
|---|---|---|---|---|---|---|---|---|---|---|
| Model Context Protocol (MCP) | Connect models/agents to tools and data | Agent to tool | Agentic AI Foundation (Linux Foundation) | Public-production; revision 2026-07-28 current | Mixed: moving from MIT to Apache 2.0 (new spec contributions Apache 2.0; docs CC-BY-4.0); GitHub shows NOASSERTION | Company claim of ~0.5bn SDK downloads/month; no count of business-run servers | Optional OAuth 2.1 resource-server profile (RFC 9728, RFC 8707, CIMD) | None | Auth optional; rests on unfinished IETF drafts; stateless redesign broke 2025 handshake | 001-013 |
| Agent2Agent (A2A) | Agent-to-agent task exchange | Agent to agent | Linux Foundation (listed by AAIF) | Public-production; v1.0.0 | Apache 2.0 | LF claim of 150+ organisations and cloud integrations; no named production users | Agent Card (optionally JWS-signed); OAuth/OIDC/mTLS/API key schemes | None | Signing optional; enterprise-focused; no evidence of SME use | 014-018 |
| Agentic Commerce Protocol (ACP) | Agent checkout and payment-credential hand-off | Commerce | OpenAI and Stripe | Spec in beta (latest dated version 2026-04-17); Instant Checkout wound down March 2026; Shopify switched agentic checkout for ChatGPT on for eligible stores 23 Nov 2026 (company claim, protocol not named) | Apache 2.0 | OpenAI is the only AI platform listed; ~30 Shopify merchants live before wind-down (Forrester estimate via CNBC) | Platform-to-merchant API keys; Stripe Shared Payment Token | Delegated card tokens via PSP | Vendor-led; weak conversion reported; checkout gated by OpenAI | 019-026, 033-034 |
| Universal Commerce Protocol (UCP) | Discovery to checkout to orders across agent surfaces | Commerce | Google with retail co-developers | Spec 2026-08-25; Google checkout restricted-partnership (waitlist) | Apache 2.0 | Google checkout in AI Mode/Gemini for eligible US retailers; Shopify permission needed for third-party checkout | `/.well-known/ucp` profile; API key, OAuth 2.0, mTLS or RFC 9421 | Payment handlers; AP2 for autonomous case | No neutral body; waitlist/permission gates; US-first | 027-034 |
| Agent Payments Protocol (AP2) | Verifiable user mandates for agent payments | Payments / authorisation | FIDO Alliance working groups (from Google) | Draft / samples (v0.2 per trade press) | Apache 2.0 | Repository is "code samples and demos" | Signed mandates / verifiable credentials | Card, other methods; "Human Not Present" payments in v0.2 (trade press) | Pre-1.0; FIDO specification work only started April 2026 | 035-037 |
| Visa Trusted Agent Protocol / Intelligent Commerce | Recognise approved agents; tokenised agent payments | Identity + payments | Visa (with Cloudflare) | Restricted-partnership; pilots | Proprietary (Visa Developer Center terms), not open source | Visa claims live European transactions (30+ issuers) and a B2B pilot; no volumes | RFC 9421 signatures, Visa key directory, agent registry | Visa agentic tokens, passkeys | Approval, registry and mTLS required; tags differ from IETF draft | 038-044 |
| Mastercard Agent Pay | Registered agents pay with agentic tokens | Identity + payments | Mastercard | Restricted-partnership; controlled live transactions in Europe | No public spec found | Mastercard says all European issuers enabled at network level; controlled transactions only | Agent registration; Web Bot Auth signatures | Mastercard agentic tokens | No public specification found; press pages blocked our fetcher | 040, 045-047 |
| Web Bot Auth | Cryptographically identify bots and agents to websites | Identity (HTTP) | IETF `webbotauth` WG | Draft (-01, Oct 2026) | IETF Trust | Used by card-network profiles; OpenAI documents ChatGPT cloud-browser requests signed with Web Bot Auth | RFC 9421 signatures + JWKS directory at `/.well-known/http-message-signatures-directory` | None | Not finished; milestones slipped; competing tag values | 040-041, 048-051 |
| HTTP Message Signatures (RFC 9421) | Sign parts of HTTP messages | Identity primitive | IETF | Proposed Standard (Feb 2024) | IETF Trust | Basis of Web Bot Auth, TAP, UCP option | Key-based signatures | None | Primitive only; needs a profile and key discovery | 039, 049 |
| OAuth 2.1 and agent drafts | Delegated authorisation | Authorisation | IETF `oauth` / `wimse` WGs | OAuth 2.1 draft -17; identity chaining in RFC Editor queue; agent OBO draft expired | IETF Trust | Required by MCP authorization profile | Client, resource server, tokens; CIMD for client identity | None | No finished standard for spend-limited agent delegation | 006, 052-056 |
| robots.txt (RFC 9309) | Crawl preferences | Access preference | IETF | Proposed Standard | IETF Trust | Universal | None (user-agent string only) | None | "Not a form of access authorization"; user-triggered agents may ignore it | 057, 060-063 |
| IETF AI Preferences (aipref) | Vocabulary for AI-use preferences (train-ai, ai-use, search) | Access preference | IETF `aipref` WG | Draft (vocab -08, attach -05) | IETF Trust | None verified; Google plans to honour `__usage_ai-training` in early 2027 (company claim) | None | None | No full consensus yet; voluntary | 058, 080 |
| Cloudflare Content Signals | search / ai-input / ai-train in robots.txt | Access preference | Cloudflare | Public-production | CC0 | Company claim: 3.8m domains on managed robots.txt | None | None | Voluntary; Cloudflare concedes some may ignore it | 059 |
| llms.txt | Markdown site index for LLMs | Content discovery | Community proposal (llmstxt.org) | Informal proposal | Apache 2.0 (repo) | 97% of files got no requests in Ahrefs' May 2026 sample | None | None | No platform documents using it; Google said no AI system used it (2025) | 064-068 |
| Product feeds (Google Merchant Center, OpenAI feed spec) | Machine-readable catalogues | Product discovery | Google; OpenAI | Public-production (eligibility rules apply) | Proprietary specs | Required fields overlap (id, title, description, link/url, image, availability, price) | Merchant account | Checkout gated separately | Platform-specific; display not guaranteed | 024, 076 |
| Shopify Catalog / Shop MCP | Cross-merchant product search and carts | Product discovery + commerce | Shopify | Public-production for catalogue; checkout needs Shopify permission | Proprietary | Documented in Shopify developer docs | Shopify-managed | Shop Pay | Only for Shopify merchants | 032 |
| Schema.org (Product, Offer, LocalBusiness, potentialAction) | Structured data vocabulary | Content semantics | Schema.org community | Release 30.1 (Sept 2026) | Not checked in this round | Retail-feed vocabulary added in 30.1 | None | None | No agent-specific vocabulary; actions rarely consumed | 072 |
| JSON-LD 1.1 | Linked-data serialisation | Content semantics | W3C | Recommendation (2020) | W3C | Common carrier for Schema.org | None | None | Syntax only | 071 |
| OpenAPI 3.2.1 | Describe HTTP APIs | API description | OpenAPI Initiative (LF) | Released 10 Sept 2026 | Apache 2.0 | Used by UCP REST binding | Declares security schemes | None | Describes an API; does not create one | 070 |
| RFC 9727 api-catalog | Discover a publisher's APIs | API discovery | IETF | Proposed Standard (June 2025) | IETF Trust | None verified | None | None | Little evidence of crawler/agent support | 069 |
| NLWeb | Natural-language "ask" endpoint over Schema.org data | Site query | nlweb-ai GitHub organisation (began at Microsoft) | Reference implementation, no releases | MIT | Repository only | Inherits MCP | None | No release; unclear uptake | 075 |
| WebMCP | Let web pages expose tools to in-browser agents | Browser / page tools | W3C Web ML Community Group (Microsoft, Google editors) | Community Group draft; Chrome origin trial (Chrome 149-156), not shipped | W3C Community Group terms (not checked) | Early preview and origin-trial sites only | Same-origin, permissions policy | None | Not on W3C standards track; prompt-injection risks | 073-074, 081 |
| x402 | HTTP 402 pay-per-request | Payments | x402 Foundation (Linux Foundation) | Public-production (crypto rails) | Apache 2.0 | Unquantified claim of "millions of transactions" | Wallet-based | Stablecoins mainly | Little fit for card-based small merchants | 077-079 |

## Why supporting one protocol does not make a business agent-ready

1. **The protocols sit at different layers, and an agent journey crosses all of them.** Discovery
   (feeds, Schema.org, llms.txt), identity (Web Bot Auth, OAuth), tools (MCP, A2A), checkout (ACP,
   UCP) and payment (AP2, card-network tokens, x402) are separate layers. An MCP server with no
   reliable product data, or a UCP profile with no payment handler the agent's platform accepts,
   leaves the journey broken at another layer (clm-protocols-029, -032, -042).
2. **The gate is usually the platform, not the protocol.** Google's checkout is waitlisted,
   Shopify must give permission for third-party checkout, and Visa and Mastercard only accept
   registered agents. Implementing the open spec does not get a business through these gates
   (clm-protocols-031, -032, -042, -045).
3. **Protocols are not deployments.** OpenAI shipped ACP and then scaled Instant Checkout back
   within six months, amid reports of thin selection, errors and weak conversion (clm-protocols-021,
   -022). Checkout in ChatGPT returned in November 2026 because Shopify switched it on for eligible
   stores, not because merchants adopted a protocol (clm-protocols-026). Data quality, stock accuracy and fulfilment decide whether an agent can finish a task.
4. **Competing protocols cover the same job.** ACP and UCP both do agent checkout, with different
   stewards and no neutral body; card networks use signature tags that differ from the IETF draft
   (clm-protocols-034, -041). Supporting one reaches one set of agents.
5. **The security and delegation layers are unfinished.** OAuth 2.1 and CIMD are drafts, Web Bot
   Auth is a draft, and there is no finished standard for spend-limited delegation to an agent
   (clm-protocols-006, -049, -052, -054). Early adopters should expect breaking changes, as MCP's
   2026-07-28 revision showed (clm-protocols-002).
6. **Some agents do not ask permission at all.** User-triggered fetchers may ignore robots.txt and
   preference signals, so "opening up" is not the only route by which agents read a site, and
   "closing" via robots.txt is not reliable either (clm-protocols-057, -060, -061, -063).
7. **Readiness is also operational.** Agent-readiness needs accurate prices and stock, clear terms
   on automated access, a way to authenticate the agent and the person behind it, and support for
   returns and order queries. No single protocol supplies these; they are business processes that
   the protocols carry.

## Not verified in this round

Mastercard press pages (HTTP 403 to our fetcher), Search Engine Land's llms.txt report (HTTP 403),
AP2 v0.2 details, the date A2A joined AAIF, UCP merchant counts from third-party trackers, Shopify's
reported November 2026 ChatGPT checkout, and the MCP specification's licence. See the registry for
the `unverified` claims.
