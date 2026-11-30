# Gap fill: what seven Western retailers and marketplaces let AI agents do

*Evidence note, topic `gap-weak-west-companies`. As of 30 November 2026. Registry:
[`datasets/evidence/gap-weak-west-companies.json`](../../datasets/evidence/gap-weak-west-companies.json).
Company files updated: `datasets/companies/{carrefour,costco,etsy,walmart,target,ebay,amazon}.json`.
This note fills gaps left by the [global-west](global-west.md) pass.*

*Disclosure: this project is affiliated with Codemind Ltd, which sells websites to UK small
businesses through InstaWebsite. Nothing here is a recommendation to buy any product.*

*Method caveat: the shared web-search budget was used up before this task began. Every source
below was reached by fetching known official URLs, official API contracts (OpenAPI files),
sitemaps, investor-relations feeds, or Wayback Machine copies of official pages where the live
site blocked us. Findings of absence ("not found") are therefore weaker than usual.*

## Summary

The working paper's title is a hypothesis: open your business to AI agents or risk becoming
invisible. This pass filled 40 or so empty capability cells for seven large companies. The
result sharpens the global-west finding that big retailers **open selectively, on their own
terms**, and adds three new points:

1. **Walmart has moved from "unknown" to the most complete agent framework in the sample.** Its
   Terms of Use (26 October 2026) now include a Section 16.L "Authorized Agents"
   (clm-gap-weak-west-companies-035 to -039). It has announced Agent Profiles with spending limits
   and an MCP-based Agent Gateway (clm-gap-weak-west-companies-041), and says Meta's Muse
   agent has completed Walmart purchases in conversation since 24 November 2026
   (clm-gap-weak-west-companies-044). These are company claims; we did not test them.
2. **Etsy has written agents into its terms, but on a permission-only basis.** Its Terms of Use
   (updated 23 November 2026, effective 16 December 2026) define "Automated Agents", reserve the right
   to permit or block them, and allow Etsy to demand identification
   (clm-gap-weak-west-companies-021 to -024). Its Q3 2026 shareholder letter treats AI assistants as
   a *discovery* channel where shoppers then buy on Etsy itself (clm-gap-weak-west-companies-032).
   We found no live in-agent checkout (clm-gap-weak-west-companies-033).
3. **Costco and Carrefour are the quiet end of the spectrum.** Costco has a general
   anti-automation clause and no AI-specific policy (clm-gap-weak-west-companies-014, -016), and
   its investor releases announce no agent partnerships (clm-gap-weak-west-companies-017). We found
   only first-party AI at Carrefour (the Hopla assistant, clm-gap-weak-west-companies-005 to
   -007). Its live sites blocked our honestly identified fetches (clm-gap-weak-west-companies-004).

For post-purchase capabilities (order tracking, returns), the APIs that exist are almost all
**seller-side**: eBay's Fulfillment and Post-Order APIs, Amazon's SP-API, Walmart's Marketplace
APIs and Etsy's Open API. A shopper's agent tracking an order or starting a return is either
first-party (Alexa for Shopping) or allowed only through an approved partner route (Target,
Walmart). UCP's Order capability defines a standard for agent-side order tracking and refunds
(clm-gap-weak-west-companies-071), but we confirmed no retailer in this sample exposing it.

## Findings

### Carrefour

- **Robots files.** carrefour.fr names only ads crawlers and a wildcard group
  (clm-gap-weak-west-companies-001), and carrefour.com has a default CMS file
  (clm-gap-weak-west-companies-003). carrefour.es blocks a long list of legacy bad bots and
  explicitly allows `Google-CloudVertexBot` across the site (clm-gap-weak-west-companies-002).
  That is Google's crawler for Vertex AI agent builders, so Carrefour Spain probably feeds a
  Google Cloud AI search or agent product. The file does not say what for. None of the 14 AI user
  agents we check appears in any Carrefour robots file.
- **Bot protection.** In this pass, as in global-west, carrefour.fr (home page and conditions of
  use), carrefour.com news pages and the carrefour.es legal notice returned HTTP 403 challenges
  (clm-gap-weak-west-companies-004; URL https://www.carrefour.fr/cgu). This is not a published
  policy. In practice, though, an honest automated client cannot read the terms, let alone shop.
- **First-party AI.** Carrefour's own 2023 release (read via Wayback) says Hopla, a
  ChatGPT-based chatbot, launched on carrefour.fr from 8 June 2023 using GPT-4 through Microsoft's
  Azure OpenAI service (clm-gap-weak-west-companies-005). In July 2025 the Hopla page still
  called it a service "in test" (clm-gap-weak-west-companies-006). A 2026 release adds "eat better"
  features: healthier alternatives, basket analysis, photo analysis and voice
  (clm-gap-weak-west-companies-007).
- **Protocols and partners.** ucp.dev lists Carrefour as a UCP endorser
  (clm-gap-weak-west-companies-008). Endorsing is not implementing: we found no Carrefour UCP
  endpoint, no ChatGPT app and no Gemini checkout. The 2024 to 2026 English news archive shows no
  third-party agent announcement (clm-gap-weak-west-companies-010). No developer portal was found
  (clm-gap-weak-west-companies-009, unverified).
- **Not verified:** reported partnerships with Mistral AI and Google, and anything in
  French-language releases.

### Costco

- **Robots.** costco.com and costco.ca have only wildcard rules and no AI user agents
  (clm-gap-weak-west-companies-011, -013). costco.co.uk/robots.txt returns the site's HTML
  application shell, so the UK site publishes no machine-readable crawler rules at all
  (clm-gap-weak-west-companies-012). Crawlers normally read that as "no rules".
- **Terms.** The US terms (last updated 7 October 2026) prohibit "data mining, robots, agents or
  similar data gathering or extraction methods". They also bar software that interacts with the
  services without prior written consent (clm-gap-weak-west-companies-014). Costco may refuse any
  order and limit quantities per membership or household (clm-gap-weak-west-companies-015). There
  is no AI section and no route to authorise an agent (clm-gap-weak-west-companies-016).
- **Partnerships.** Costco's 548-item investor news feed has no AI agent or agentic commerce
  release in 2025 or 2026, and the fiscal 2026 results release does not mention AI
  (clm-gap-weak-west-companies-017). costco.com links to same-day "Grocery by Instacart", and
  Instacart has a ChatGPT app with in-chat checkout (clm-gap-weak-west-companies-019). So an
  indirect agent route to some Costco groceries may exist, but this is an untested hypothesis
  (clm-gap-weak-west-companies-018).

### Etsy

- **Terms (new).** Etsy's live legal pages return HTTP 403, so we read Wayback copies from
  28 November 2026 (clm-gap-weak-west-companies-020). The Terms of Use, last updated 23 November
  2026 and effective 16 December 2026, define an "Automated Agent" to include AI systems and
  agentic technologies acting for a user. They make the person who deploys one responsible for
  it (clm-gap-weak-west-companies-021). Etsy may "permit, condition, or prohibit" agents for
  browsing, data collection, account interaction or transaction execution, and may block them
  (clm-gap-weak-west-companies-022). Permitted agents may have to disclose that they are
  automated, say whom they act for and provide verifiable identification
  (clm-gap-weak-west-companies-023). Automated crawling without express permission is
  forbidden. So is using Etsy content for training, evaluating or *prompting* AI models
  (clm-gap-weak-west-companies-024). The API Terms (5 November 2026) carry matching bans
  (clm-gap-weak-west-companies-025). robots.txt still names no AI agents
  (clm-gap-weak-west-companies-026).
- **APIs.** The Open API v3 specification shows `findAllListingsActive` in general release,
  returning price and quantity with only an API key (clm-gap-weak-west-companies-027). Seller
  apps get receipts, shipment tracking upload, return-policy management and ledger reads. There
  is no refund or return-case endpoint (clm-gap-weak-west-companies-028).
- **ChatGPT and checkout.** Instant Checkout for US Etsy sellers launched in September 2025
  (clm-gap-weak-west-companies-029). In March 2026 OpenAI said the first version lacked
  flexibility and moved merchants to their own checkouts (clm-gap-weak-west-companies-030). CNBC
  reported that Etsy was developing a ChatGPT app, with timing "fluid"
  (clm-gap-weak-west-companies-031). By October 2026 Etsy's letter talks about discovery in AI
  tools and purchases completed on Etsy (clm-gap-weak-west-companies-032). It mentions no app, no
  UCP checkout and no in-agent purchase, and it puts Etsy's own on-site assistants first
  (clm-gap-weak-west-companies-033).

### Walmart

- **Terms.** Our fetch of the Walmart.com Terms of Use succeeded this time; the earlier pass got
  a "Robot or human?" check. Section 16.L "Authorized Agents" says an authorised agent may browse,
  add to cart or buy, and its actions count as the customer's (clm-gap-weak-west-companies-035).
  Agents must follow separate "Agentic Access Terms": identify themselves as agents, not conceal
  automation, and obey rate limits (clm-gap-weak-west-companies-036). Unauthorised or unregistered
  agents are not permitted. Walmart may cancel or reverse their purchases and cap agent purchase
  value, quantity and frequency (clm-gap-weak-west-companies-037). Account access must use
  Walmart-approved authentication, and revocation invalidates the agent's tokens
  (clm-gap-weak-west-companies-038). The general scraping ban now names agents that are not
  authorised under 16.L (clm-gap-weak-west-companies-039). We did not find the Agentic Access
  Terms themselves (clm-gap-weak-west-companies-040).
- **Agent Profiles and Agent Gateway (company claims).** The 21 October 2026 announcement
  describes three things (clm-gap-weak-west-companies-041). An Agent Profile per agent sits inside
  the customer's account, with per-purchase approval or a spending limit. An MCP-based Walmart Agent
  Gateway starts as a beta for companies and developers. And there are published rules for agents.
  Walmart says agents see the same prices as humans (clm-gap-weak-west-companies-042). Agents do
  not get card details or change payment methods, purchases need approval by default, and normal
  returns apply (clm-gap-weak-west-companies-043). The gateway is meant to find a customer's
  "usuals" without giving the agent their purchase history (clm-gap-weak-west-companies-045).
- **Live use (company claims).** From 24 November 2026 Meta's Muse agent can build a Walmart basket
  and pay in conversation with a card saved in the Walmart account (clm-gap-weak-west-companies-044).
  Walmart lists integrations with Muse, ChatGPT and Gemini (clm-gap-weak-west-companies-046). No
  source we read shows live checkout inside Gemini.
- **Own agent.** Sparky gained image, handwritten-list and voice input and shows local store
  stock (clm-gap-weak-west-companies-047). US usage rose 129% year on year in Q3 FY27
  (clm-gap-weak-west-companies-048).
- **APIs.** The Marketplace Orders and Returns APIs serve sellers and approved Solution Providers
  (clm-gap-weak-west-companies-049, -050). Walmart also documents a developer-docs MCP for coding
  agents (clm-gap-weak-west-companies-051). robots.txt names no AI agents
  (clm-gap-weak-west-companies-052).

### Target, eBay and Amazon (remaining cells)

- **Target.** We re-read the terms (10 September 2026). Approved Agents (Target's own assistant,
  OAI, Google, Microsoft) may sign in, edit carts, order and start returns
  (clm-gap-weak-west-companies-053). Other agents may not collect prices or listings
  (clm-gap-weak-west-companies-054). Target says its ChatGPT app handles multi-item baskets, fresh
  food and Drive Up or pickup choices. That implies live availability, but neither source says it
  directly (clm-gap-weak-west-companies-055). No source mentions agent order tracking
  (clm-gap-weak-west-companies-056). robots.txt is wildcard only (clm-gap-weak-west-companies-057).
- **eBay.** The Browse API contract returns price and availability status with an
  application-level token (clm-gap-weak-west-companies-058). The Sell Fulfillment API covers seller
  orders, shipping fulfilments and refunds (clm-gap-weak-west-companies-059). The Post-Order API
  covers returns, cancellations, inquiries and cases (clm-gap-weak-west-companies-060).
  Buyer-side ordering stays Limited Release (clm-gap-weak-west-companies-061). robots.txt still
  says checkouts are for humans (clm-gap-weak-west-companies-062). eBay's human-readable API pages
  returned HTTP 403, so we read the OpenAPI contracts instead.
- **Amazon.** All of Amazon's post-purchase APIs are for sellers. The SP-API Orders v2026-01-01
  adds package tracking (clm-gap-weak-west-companies-063). The Product Pricing API serves
  repricers (clm-gap-weak-west-companies-064). Returns data comes through reports and the
  External Fulfillment Returns API (clm-gap-weak-west-companies-065). Amazon's developer docs carry
  `agentTools` front-matter for AI coding agents (clm-gap-weak-west-companies-066), while its
  robots.txt still blocks AI shopping and search agents (clm-gap-weak-west-companies-070). For
  shoppers, only Amazon's own Alexa for Shopping tracks orders in conversation
  (clm-gap-weak-west-companies-068). For Buy for Me orders, the outside merchant handles returns
  (clm-gap-weak-west-companies-069). The Creators API gives Associates offer data through OffersV2
  (clm-gap-weak-west-companies-067).

## Contradicting evidence

Several findings cut against the claim that businesses must "open to agents or become
invisible":

- **Etsy gets visibility without in-agent checkout.** It reports AI discovery as a growing channel
  while purchases happen on Etsy (clm-gap-weak-west-companies-032). It now requires permission for
  any agent (clm-gap-weak-west-companies-022). Being *discoverable* through agents and being
  *transactable* by them are separate choices, and a large marketplace is choosing the first
  without the second.
- **Costco shows no agent strategy at all.** It has no published agent policy and no agent
  partnerships (clm-gap-weak-west-companies-016, -017). The UK site does not even serve a valid
  robots.txt (clm-gap-weak-west-companies-012). We found no evidence that this has cost it
  visibility, though we also did not measure that.
- **Opening is controlled, not open.** Walmart's framework is the most "open" in the sample, yet
  every door is gated by registration, Walmart's own authentication, spending limits and the right
  to cancel (clm-gap-weak-west-companies-037, -038). Target uses a named allowlist
  (clm-gap-weak-west-companies-053). eBay and Amazon keep shopper checkout closed to outside agents
  (clm-gap-weak-west-companies-062, -070). The evidence favours "open on your terms, through
  partners" over "open your business to AI agents".
- **First-party agents compete with outside ones.** Etsy says its on-site assistants can do better
  than "off-site agents" (clm-gap-weak-west-companies-033). Walmart pushes Sparky
  (clm-gap-weak-west-companies-047, -048), Carrefour Hopla, and Amazon Alexa for Shopping. Large
  retailers want shoppers' agent use to happen inside their own channels.

On the other side, the hypothesis gets some support. Walmart, Target and Etsy all rewrote their
terms in autumn 2026 specifically for agents, and Walmart built dedicated infrastructure. Large
firms clearly expect agent traffic to matter.

## Open questions

- What do Walmart's "Agentic Access Terms" say, and how does an agent operator register? The text
  was not publicly linked (clm-gap-weak-west-companies-040).
- Is Walmart checkout live inside Gemini, or only discovery (clm-gap-weak-west-companies-046)?
- Does Etsy's pre-16 December 2026 Terms of Use already contain the Automated Agent clause, and has
  Etsy granted permission to any named agent?
- Are Costco items reachable through Instacart's ChatGPT app, and does Costco object
  (clm-gap-weak-west-companies-018)?
- What is Carrefour Spain using `Google-CloudVertexBot` access for
  (clm-gap-weak-west-companies-002)? Are the reported Carrefour links with Mistral AI and Google
  real, and do they include agent commerce?
- Will any retailer expose UCP's Order capability, so that agents can track orders and returns
  in a standard way (clm-gap-weak-west-companies-071)?
- None of the Walmart claims was tested. A benchmark against the Agent Gateway sandbox, if one
  is published without an account requirement, would turn company claims into evidence.

## Confidence

- **High** for robots.txt contents, the text of the Costco, Walmart, Target and Etsy terms, and
  the API contracts (Etsy, eBay, Amazon, Walmart Marketplace). We read these directly in this
  session. The Etsy terms came from a Wayback copy two days old.
- **Medium** for Walmart's Agent Profiles, Agent Gateway and Muse checkout. They come from
  Walmart's own newsroom and are recent, specific and consistent with its terms, but they are
  untested company claims.
- **Medium-low** for Etsy's "no live in-agent checkout" status. It rests on the absence of any
  mention in the Q3 letter and on the March 2026 reporting. A small launch since late October 2026
  could have been missed without web search.
- **Low** for Carrefour and Costco absence findings ("not found"). Bot protection, the lack of web
  search and incomplete archives mean that missing evidence here is weak evidence of absence.
