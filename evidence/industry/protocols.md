# Agent protocols and standards: status at 30 November 2026

Topic slug: `protocols`. Registry: [`datasets/evidence/protocols.json`](../../datasets/evidence/protocols.json)
(80 sources, 81 claims; adversarially re-verified 30 November 2026). Comparison table: [`protocols/README.md`](../../protocols/README.md).

Conflict of interest: this project is affiliated with Codemind Ltd, which sells websites to UK small
businesses. Nothing below is a recommendation to buy anything. The working-paper title ("Open your
business to AI agents or risk becoming invisible") is treated here as a hypothesis under test.

## Summary

The protocol layer for AI agents has grown fast and is now crowded. It has also split into layers.
For tool and agent plumbing, Model Context Protocol (MCP) and Agent2Agent (A2A) have moved under
Linux Foundation governance and have stable releases (MCP revision 2026-07-28, A2A 1.0.0). Commerce
and payments are still contested between vendor-led protocols: OpenAI and Stripe's Agentic
Commerce Protocol (ACP), Google's Universal Commerce Protocol (UCP), Google's AP2 (now with the FIDO
Alliance), the card networks' agent programmes (Visa Trusted Agent Protocol and Intelligent
Commerce, Mastercard Agent Pay) and x402. None of the commerce protocols has a neutral standards
body that has finished its work, and the ones that matter most for checkout require the platform's
permission (Google waitlist, Shopify permission, Visa approval).

Three findings matter most for the hypothesis:

1. **A published checkout protocol did not by itself produce working agentic checkout.** OpenAI
   launched Instant Checkout on ACP in September 2025 and, according to CNBC, began winding it down
   in March 2026 in favour of retailer apps that send buyers to the retailer's own site. Walmart
   reportedly saw conversion three times lower inside ChatGPT (clm-protocols-019, -021, -022).
   This is direct evidence *against* a simple "support the protocol or become invisible" reading.
   Checkout inside ChatGPT came back on 23 November 2026, but through Shopify switching it on by
   default for eligible stores, not through merchants adopting a protocol themselves
   (clm-protocols-026).
2. **The identity layer for agents is converging on HTTP Message Signatures (RFC 9421) but is not
   finished.** The IETF Web Bot Auth working-group draft (-01, 29 October 2026) defines a
   `Signature-Agent` header and a JWKS key directory, while Visa and Mastercard use their own tags
   and their own directories of registered agents (clm-protocols-040, -041, -049). OAuth 2.1, on
   which MCP authorization rests, is still an Internet-Draft (clm-protocols-006, -052).
3. **Lightweight "make yourself readable to AI" signals have weak evidence of use.** llms.txt is an
   informal proposal; in Ahrefs' May 2026 data 97% of llms.txt files got no requests at all
   (clm-protocols-064, -065). robots.txt is explicitly not access control (RFC 9309), and the
   user-triggered agents of OpenAI and Perplexity say robots.txt may not apply to them
   (clm-protocols-057, -060, -061).

For a UK small business, the practical reading is that being *discoverable* (product and business
data in the feeds and structured formats that existing platforms already read) is reachable today,
while being *transactable by third-party agents* depends mostly on platform intermediaries
(Shopify, Google, OpenAI, card networks) rather than on anything the business can switch on alone.

## Findings

### 1. Model Context Protocol (MCP)

- **Version.** The current revision is 2026-07-28; 2025-11-25 and earlier are Final
  (clm-protocols-001; https://modelcontextprotocol.io/docs/2026-07-28/learn/versioning). The new
  revision makes MCP stateless: no initialise handshake, no session header, protocol version
  carried per request, and a `server/discover` call (clm-protocols-002;
  https://blog.modelcontextprotocol.io/posts/2026-07-28/).
- **Authorization.** Authorization is *optional*. Where an HTTP server supports it, it acts as an
  OAuth 2.1 resource server, MUST publish RFC 9728 Protected Resource Metadata, and clients MUST
  send RFC 8707 resource indicators so tokens are bound to one server (clm-protocols-003, -004).
  Dynamic Client Registration is now deprecated in favour of Client ID Metadata Documents
  (clm-protocols-005). The profile rests on IETF drafts (OAuth 2.1 -17, CIMD -03) that can still
  change (clm-protocols-006; https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/).
- **Security model.** The best-practice page lists confused-deputy attacks through proxy servers,
  token passthrough (forbidden), SSRF during OAuth discovery, state-handle hijacking and local
  server compromise (clm-protocols-008). The new stateless design pushes state into handles such as
  cart IDs, which must be bound to the authenticated user.
- **Extensions.** Tasks, MCP Apps and Enterprise Managed Authorization are now extensions
  (clm-protocols-009).
- **Governance.** MCP was contributed by Anthropic to the Agentic AI Foundation (AAIF), formed
  under the Linux Foundation on 9 December 2025 with goose and AGENTS.md (clm-protocols-010).
  AAIF reported 305 members by 22 October 2026 (clm-protocols-011), and its projects page lists ten
  projects including A2A (clm-protocols-012). GitHub reports the spec repository's licence as
  NOASSERTION because the project is mid-way through moving from MIT to Apache 2.0, with
  documentation under CC-BY-4.0 (clm-protocols-013).
- **Adoption.** The only figure from the project is a company claim of close to half a billion SDK
  downloads a month (clm-protocols-007). Downloads are not deployed servers, and we found no
  primary count of businesses running public MCP servers.

### 2. Agent2Agent (A2A)

A2A 1.0.0 is the latest release (clm-protocols-014; https://a2a-protocol.org/latest/specification/).
Agents publish an Agent Card (discovery example: `/.well-known/agent-card.json`) that MAY be signed
with JWS (clm-protocols-015). It defines JSON-RPC, gRPC and HTTP+JSON bindings and declares API-key,
HTTP, OAuth 2.0, OpenID Connect and mTLS security schemes (clm-protocols-016). It is Apache 2.0
(clm-protocols-018). The Linux Foundation claims more than 150 supporting organisations, integration
in Azure AI Foundry, Copilot Studio and Bedrock AgentCore, and production use, but names no
production customer (clm-protocols-017). A2A is aimed at agent-to-agent work inside and between
enterprises; we found no evidence of small businesses publishing Agent Cards.

### 3. Commerce protocols: ACP and UCP

- **ACP.** Released by OpenAI and Stripe on 29 September 2025, Apache 2.0, with dated spec versions
  up to 2026-04-17 (clm-protocols-019, -020; https://github.com/agentic-commerce-protocol/agentic-commerce-protocol).
  The ACP site names only OpenAI as an implementing AI platform and Stripe as the first payment
  provider (clm-protocols-025). CNBC reported on 20 March 2026 that OpenAI was ending Instant
  Checkout and moving purchases into apps (clm-protocols-021;
  https://www.cnbc.com/2026/03/20/open-ai-agentic-shopping-etsy-shopify-walmart-amazon.html). OpenAI's
  commerce documentation now centres on product feeds, payments, Sign in with ChatGPT and plugins,
  and does not mention Instant Checkout (clm-protocols-023). Shopify's changelog says agentic
  checkout for ChatGPT became available on 23 November 2026, on by default for eligible stores with
  automatic channel settings; it names no protocol, countries or merchant counts (clm-protocols-026;
  https://changelog.shopify.com/posts/manage-whether-ai-agents-can-buy-your-products-for-shoppers-through-chatgpt).
  The ACP repository still describes the specification as "in beta" (clm-protocols-020).
- **UCP.** Announced by Google on 11 January 2026 with Shopify, Etsy, Wayfair, Target and Walmart,
  saying it would "soon" power checkout in AI Mode and Gemini (a company claim, clm-protocols-027; https://blog.google/products/ads-commerce/agentic-commerce-ai-tools-protocol-retailers-platforms).
  Spec version 2026-08-25 has businesses publish `/.well-known/ucp` and binds to REST, MCP, A2A and
  an embedded checkout (clm-protocols-029). It recommends platform authentication by API key,
  OAuth 2.0, mTLS or RFC 9421 signatures (clm-protocols-030). Access to Google's checkout is via
  a waitlist, with embedded checkout for approved merchants only (clm-protocols-031;
  https://developers.google.com/merchant/ucp). Shopify exposes catalogue MCP servers, but checkout
  inside a third-party agent needs Shopify's permission (clm-protocols-032; https://shopify.dev/docs/agents).
- **Shared pattern.** Both keep the retailer as merchant or seller of record (clm-protocols-033).
  Two overlapping protocols with different stewards exist and neither is under a neutral body
  (clm-protocols-034).

### 4. Payments and agent identity: AP2, Visa, Mastercard, x402

- **AP2.** On 28 April 2026 the FIDO Alliance formed an Agentic Authentication working group and
  started agent-commerce specification work in its existing Payments working group, drawing on
  Google's AP2 and Mastercard's Verifiable Intent (clm-protocols-035;
  https://fidoalliance.org/fido-alliance-to-develop-standards-for-trusted-ai-agent-interactions/).
  The public repository is still samples and demos (clm-protocols-036). Trade press reports that
  Google published AP2 v0.2 with "Human Not Present" payments at the same time (clm-protocols-037;
  not checked against a release tag).
- **Visa.** TAP was announced on 14 October 2025 with Cloudflare, built on RFC 9421 and aligned
  with Web Bot Auth (clm-protocols-038, -039); its sample code is offered under Visa's developer
  terms, not an open-source licence (clm-protocols-039). Production Visa Intelligent Commerce access needs
  Visa approval, registry enrolment, onboarded keys and mTLS (clm-protocols-042). Visa reports live
  European transactions with 30+ issuers (clm-protocols-043) and a B2B pilot with BILL and Billtrust
  (clm-protocols-044); both are company claims without volumes.
- **Mastercard.** Mastercard says all European issuers are enabled at network level for Agent Pay
  and that banks have made controlled live transactions (clm-protocols-045;
  https://newsroom.mastercard.com/news/europe/en/perspectives/en/2026/europe-is-building-the-foundations-for-trusted-agentic-commerce).
  The Santander payment was described as controlled and not a commercial rollout (clm-protocols-046);
  Mastercard's own press pages returned HTTP 403 to our fetcher, so this rests on a secondary source.
- **Signatures in practice.** Cloudflare says both networks use Web Bot Auth with tags
  `agent-browser-auth` / `agent-payer-auth` and their own key directories (clm-protocols-040;
  https://blog.cloudflare.com/secure-agentic-commerce/). The IETF draft requires the tag
  `web-bot-auth` (clm-protocols-041), so a merchant may face several signature profiles.
- **x402.** The x402 Foundation launched under the Linux Foundation on 14 July 2026 with Visa,
  Mastercard, Stripe, Google, AWS and Cloudflare among premier members (clm-protocols-077). Usage
  claims are unquantified (clm-protocols-078), and its stablecoin focus makes it marginal for a
  card-accepting high-street business today (clm-protocols-079, an opinion).

### 5. Web Bot Auth and delegated authorisation

The IETF `webbotauth` working group covers AI agents acting for users but excludes end-user
authentication, reputation and intent vocabularies (clm-protocols-048;
https://datatracker.ietf.org/wg/webbotauth/about/). Its April 2026 milestones have passed. The
working-group draft defines `Signature-Agent` and a directory at
`/.well-known/http-message-signatures-directory` (clm-protocols-049, -050). The charter also leaves
HTTP APIs and agent-to-agent interfaces out of scope (clm-protocols-048). OpenAI documents that
ChatGPT signs its cloud-browser requests with Web Bot Auth and publishes its keys at
`chatgpt.com/.well-known/http-message-signatures-directory`, while its crawlers are verified by IP
range (clm-protocols-051; https://developers.openai.com/commerce/agent-access). This is the clearest
production use of the IETF draft by a major agent we found.

On delegated authorisation, OAuth 2.1 is still a draft (clm-protocols-052), identity chaining is in
the RFC Editor queue (clm-protocols-053), the only agent-specific on-behalf-of draft found has
expired (clm-protocols-054), and the WIMSE AIMS draft applies existing standards rather than
inventing new ones (clm-protocols-055). Transaction Tokens and the Identity Assertion Authorization
Grant are active OAuth working-group drafts (clm-protocols-056). There is no finished, widely
deployed standard for "this agent may spend up to £X on this person's behalf at this shop".

### 6. Access preferences: robots.txt, aipref, Content Signals

RFC 9309 says robots rules are not access authorisation (clm-protocols-057). The IETF aipref
vocabulary (train-ai, ai-use, search) is still a draft that disclaims working-group consensus, and
the attachment draft would update RFC 9309 (clm-protocols-058). Google says it intends to honour a
shared `__usage_ai-training` robots.txt signal in early 2027 (clm-protocols-080, a company claim). Cloudflare's Content Signals add search, ai-input
and ai-train to robots.txt for a claimed 3.8 million domains, while conceding some companies may
ignore them (clm-protocols-059; https://blog.cloudflare.com/content-signals-policy/). OpenAI says
robots.txt "may not apply" to ChatGPT-User; Perplexity says Perplexity-User generally ignores it;
Google-Extended does not affect Search, and grounding in AI Overviews and AI Mode is controlled
separately in Search Console (clm-protocols-060, -061, -062;
https://developers.google.com/crawling/docs/google-extended). Cloudflare accused Perplexity
of stealth crawling in August 2025 (clm-protocols-063).

### 7. llms.txt

llms.txt is a September 2024 community proposal, not a standard (clm-protocols-064;
https://llmstxt.org/). Ahrefs found 28% of 137,210 SEO-leaning domains publish one but 97% received
no requests in May 2026; named AI bots were 19.5% of requests to the remaining 3%
(clm-protocols-065; https://ahrefs.com/blog/llmstxt-study/). Google's John Mueller said in June 2025
that no AI system used it (clm-protocols-066). The clearest real use is developer documentation:
both the MCP and A2A doc sites point agents to their own llms.txt (clm-protocols-068).

### 8. Description and discovery standards

RFC 9727 defines `/.well-known/api-catalog` (clm-protocols-069). OpenAPI is at 3.2.1
(clm-protocols-070). JSON-LD 1.1 (2020) remains the published Recommendation (clm-protocols-071).
Schema.org 30.1 added retail-feed vocabulary but nothing agent-specific (clm-protocols-072). WebMCP
is a W3C Community Group draft, not a W3C Standard. Chrome opened an early preview in February 2026
and Chrome Platform Status now lists an origin trial for Chrome 149 to 156, still not shipped
by default (clm-protocols-073, -074, -081). NLWeb, which began at Microsoft and now sits in the
nlweb-ai GitHub organisation, is an MIT reference implementation with no releases
(clm-protocols-075). Product feeds (OpenAI's spec, Google Merchant Center) are the most concrete
discovery channel; OpenAI's feed requires nine basic fields plus country tags and gates checkout
separately (clm-protocols-024), and Google Merchant Center's required attributes overlap heavily
with it, so one maintained feed can serve several AI surfaces (clm-protocols-076;
https://support.google.com/merchants/answer/7052112).

## Contradicting evidence

- **Instant Checkout's retreat.** The best-funded attempt to make agents check out on merchants'
  behalf through an open protocol was scaled back within six months, with weak conversion
  reported (clm-protocols-021, -022). Its November 2026 return came through Shopify's default
  settings rather than merchant protocol adoption (clm-protocols-026). This weakens the claim that protocol support is the deciding
  factor; trust, catalogue quality and checkout reliability appear to matter more.
- **Gatekeeping, not openness.** The live or near-live checkout routes all need the platform's
  approval: Google's waitlist, Shopify's permission, Visa approval and registry, Mastercard
  registration (clm-protocols-031, -032, -042, -045). A small business cannot make itself
  agent-transactable by adopting a protocol alone.
- **Low evidence that "AI-readiness files" are read.** llms.txt is mostly unread (clm-protocols-065,
  -066), and robots-based preference signals are voluntary (clm-protocols-057, -059, -061).
- **Agents that ignore preferences.** User-triggered fetchers can bypass robots.txt by design
  (clm-protocols-060, -061), and Cloudflare alleged deliberate evasion (clm-protocols-063). This
  means agents may reach a business's pages whether or not it "opens up", which also weakens the
  "invisible" framing.
- **Downloads and memberships are not deployment.** Headline numbers (MCP SDK downloads, AAIF and
  A2A membership counts, x402 "millions of transactions") are company claims without measures of
  business-side use (clm-protocols-007, -011, -017, -078).

Evidence *for* the hypothesis is narrower: major platforms (Google, OpenAI, Shopify, the card
networks) are all building agent-specific discovery and payment channels, and these channels read
structured product data and signed agent identities that a business without such data cannot
supply (clm-protocols-024, -027, -029, -040, -045, -076).

## Open questions

1. How many merchants are actually live on Google UCP checkout and on any ACP checkout in November
   2026? Tracker figures seen in search (for example 8,000+ UCP stores, mostly Shopify) were not
   verified.
2. Will the card networks align their Web Bot Auth tags and directories with the IETF draft, or
   will merchants have to verify several profiles?
3. When will OAuth 2.1 and CIMD become RFCs, and will MCP's authorization profile change again?
4. Did A2A formally join AAIF, and on what date? (Listed on the AAIF projects page; date not verified.)
   Which Shopify stores are "eligible" for ChatGPT agentic checkout, and does it reach UK merchants?
5. Does any major AI platform document reading llms.txt, the aipref vocabulary or Content Signals
   when deciding what to fetch or cite?
6. Is there any UK-specific launch of Visa Intelligent Commerce or Mastercard Agent Pay for small
   merchants, and on what terms?
7. Will Google's planned 2027 support for `__usage_ai-training` be matched by other AI platforms?

## Confidence

- **High** for spec versions, dates, licences and normative requirements read directly from
  specifications, RFCs and IETF datatracker records (MCP, A2A, UCP, Web Bot Auth, OAuth drafts,
  RFC 9309/9421/9727/9728, OpenAPI, Schema.org, WebMCP).
- **Medium** for deployment status of commerce and payment programmes: these rest on company
  announcements and one news report (CNBC), with no published volumes.
- **Low** for adoption figures from third-party trackers and for claims we could not fetch
  (Mastercard press pages blocked with HTTP 403; Search Engine Land blocked with HTTP 403; AP2 v0.2
  details rest on one trade-press report).
- Verification pass (30 November 2026): every verified source was re-fetched; corrections were made
  to clm-protocols-013, -022, -025, -026, -035, -037, -039, -043, -044, -050, -051, -058, -062 and
  -075, and clm-protocols-080 and -081 were added.
- Limit on method: this session's web-search budget ran out before searches on Google Merchant
  Center feed specifications, Shopify Catalog details and a few smaller standards; those sections
  rely on directly fetched documentation pages only.
