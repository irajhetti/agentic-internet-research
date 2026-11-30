# AI companies and agent platforms

*Evidence note, topic `ai-platforms`. As of 30 November 2026. Registry: `datasets/evidence/ai-platforms.json`. Company files: `datasets/companies/{openai,anthropic,google,meta,microsoft,perplexity}.json`.*

*Conflict of interest: this project is affiliated with Codemind Ltd, which sells websites to UK small businesses. Nothing here is a recommendation to buy anything.*

## Summary

The working paper's hypothesis is that businesses must open themselves to AI agents or risk becoming invisible. This note tests the supply side of that claim: what the large AI companies and the open-source projects actually ship, where, and on what terms.

Three findings matter most.

1. **Agent shopping exists, but in-assistant checkout has been harder than the launch announcements suggested.** OpenAI launched Instant Checkout in September 2025 (clm-ai-platforms-003). By March 2026 it had moved away from it and refocused on discovery, with purchases completed on merchants' own sites (clm-ai-platforms-005, -007, -008). Google and Microsoft run checkout programmes limited to selected merchants, and Perplexity announced one with PayPal (clm-ai-platforms-032, -036, -048, -053). Shopify says it switched on agentic checkout for ChatGPT by default for eligible stores on 23 November 2026, a company claim with no stated region (clm-ai-platforms-009).
2. **Almost nothing transactional is live for UK consumers.** Every native in-assistant checkout found is US-only, plus Canada and Australia for Google's UCP checkout (clm-ai-platforms-065). OpenAI apps launched without the UK (clm-ai-platforms-010). Chrome auto browse is US-only (clm-ai-platforms-037), and Gemini Spark was reported unavailable in the UK (clm-ai-platforms-039). The main agentic shopping assistant live in the UK is Amazon's own Alexa for Shopping, launched on 11 November 2026 (clm-ai-platforms-060).
3. **General browser agents are in production and act on websites with or without permission.** Claude in Chrome reached general availability in August 2026 (clm-ai-platforms-023) and Perplexity's Comet has been a free download since October 2025 (clm-ai-platforms-052). In August 2026 the Ninth Circuit held that, on the record before it, the *user* rather than Perplexity accessed Amazon when Comet shopped there (clm-ai-platforms-057). That is a US ruling, but it points the same way as the products: agents reach business websites whether or not the business has built anything for them.

For the hypothesis, the evidence supports a weaker version than the title. Visibility to agents currently comes mostly through **discovery** (product feeds, search crawlers, ordinary web pages that a browser agent can read). Machine-readable checkout is a minority, US-centred, partner-gated channel that has already been rolled back once.

## Findings

### OpenAI

- **ChatGPT agent** launched on 17 July 2025 for Pro, Plus and Team users and absorbed Operator. It was not available in the EEA or Switzerland at launch, and the UK was not mentioned (clm-ai-platforms-001). OpenAI says it asks for permission before purchases and refuses bank transfers (clm-ai-platforms-002, company claim). <https://openai.com/index/introducing-chatgpt-agent/>
- **Instant Checkout and ACP.** Launched on 29 September 2025 for US users buying from US Etsy sellers, single items only. It was built on the Agentic Commerce Protocol with Stripe, the merchant stayed merchant of record, and the merchant paid a fee (clm-ai-platforms-003). ACP is an Apache-2.0 standard covering checkout over REST or MCP plus delegated payment (clm-ai-platforms-004). <https://openai.com/index/buy-it-in-chatgpt/>, <https://www.agenticcommerce.dev/>
- **The retreat.** CNBC (24 March 2026) reported that OpenAI moved away from Instant Checkout. OpenAI told CNBC the first version did not offer "the level of flexibility that we aspire to provide", and analysts cited onboarding, product-data accuracy, multi-item carts and loyalty schemes as obstacles (clm-ai-platforms-005, -006). An OpenAI spokesperson told Modern Retail that "Instant Checkout is moving to Apps" (clm-ai-platforms-007). OpenAI's merchant page now says shopping is US-only, shoppers buy on the merchant's site by default, and there are no fees for purchases made on the merchant's own site or app (clm-ai-platforms-008). <https://www.cnbc.com/2026/03/24/openai-revamps-shopping-experience-in-chatgpt-after-instant-checkout.html>, <https://chatgpt.com/merchants/>
- **A partial reversal.** Shopify's changelog dated 23 November 2026 says "direct checkout" is now "agentic checkout", is available for ChatGPT, and is on by default for eligible stores with "Manage for me" or "Automatically enable new channels" switched on (clm-ai-platforms-009). This is a **company claim**; the changelog states no regional scope and no order volumes. <https://changelog.shopify.com/posts/manage-whether-ai-agents-can-buy-your-products-for-shoppers-through-chatgpt>
- **Apps SDK** (6 October 2025) is built on MCP. Apps launched outside the EEA, Switzerland **and the UK** (clm-ai-platforms-010). **Shopping research** (24 November 2025) produces buyer's guides and sends users to retailers to buy (clm-ai-platforms-011).
- **Atlas.** The browser launched on macOS on 21 October 2025 with agent mode in preview (clm-ai-platforms-012). OpenAI now describes it as deprecated and retired (clm-ai-platforms-013). Press reports of a 9 August 2026 shutdown were not verified.
- **Identity.** OpenAI's cloud browser signs requests with RFC 9421 HTTP Message Signatures, and major CDNs verify them automatically (clm-ai-platforms-014). This is the most mature agent-identity mechanism found in this review. ChatGPT-User fetches "may not" honour robots.txt (clm-ai-platforms-015). OpenAI's Europe Terms of Use, which cover UK users, ban programmatic extraction from its services (clm-ai-platforms-016).

### Anthropic

- **Computer use** has been an API beta since 22 October 2024, which Anthropic itself called "cumbersome and error-prone" (clm-ai-platforms-020).
- **Claude in Chrome.** The pilot ran from 25 August 2025 with 1,000 Max users and blocked financial-services, adult and pirated-content sites (clm-ai-platforms-021). Prompt-injection success was 23.6% without mitigations and 11.2% with them (clm-ai-platforms-022, company claim). General availability followed on 26 August 2026 on all paid plans. The extension runs in Chrome only and can act without per-step approval under a classifier (clm-ai-platforms-023). Anthropic reports near-zero attack success with its safeguards on current models (clm-ai-platforms-024, company claim, unaudited). <https://claude.com/blog/claude-in-chrome-generally-available>
- **MCP** was donated to the Linux Foundation's Agentic AI Foundation on 9 December 2025, with Anthropic, Block and OpenAI as co-founders (clm-ai-platforms-025). Anthropic claimed over 10,000 public servers and 97 million monthly SDK downloads (clm-ai-platforms-026).
- **Commerce.** No consumer shopping or checkout feature was found. On 2 September 2026 Anthropic published an open blueprint for retailers to build their own shopping agents. The blueprint leaves payment to the retailer (clm-ai-platforms-030), and Anthropic's conversion uplift figures come without published methodology (clm-ai-platforms-031).
- **Identity and policy.** Anthropic's crawlers honour robots.txt (clm-ai-platforms-027). Its hosted browsers add a `Claude-Agent` token and publish their IP addresses but are not described as signed (clm-ai-platforms-028). Its consumer terms ban bot access to its own services (clm-ai-platforms-029).

### Google

- **AI Mode and Gemini shopping; agentic checkout; "Let Google Call".** On 13 November 2025 Google launched agentic checkout in Search and AI Mode for eligible US merchants, paid with Google Pay after the user confirms (clm-ai-platforms-032). The same launch added Duplex calls to US stores to check stock and price (clm-ai-platforms-033). The phone-call feature matters for small shops: an agent can reach them with no web integration at all. <https://blog.google/products/shopping/agentic-checkout-holiday-ai-shopping/>
- **Gemini Agent** (18 November 2025) is experimental and limited to US Ultra subscribers. It builds on Project Mariner and asks for confirmation before purchases (clm-ai-platforms-034). Project Mariner's current standalone status was not established.
- **UCP.** Announced on 11 January 2026 and co-developed with Shopify, Etsy, Wayfair, Target and Walmart (clm-ai-platforms-035). Merchant Center help limits UCP checkout to products eligible in the US, Canada and Australia, for select merchants in early access (clm-ai-platforms-036). <https://support.google.com/merchants/answer/16837055?hl=en>
- **Chrome.** Auto browse is US-only for AI Pro and Ultra subscribers and pauses before purchases. Sources disagree on the launch date, 28 January or 14 July 2026 (clm-ai-platforms-037). Gemini in Chrome reached UK desktops on 14 July 2026, but auto browse was not reported as part of that rollout (clm-ai-platforms-038). Gemini Spark was reported excluded from the UK and EEA (clm-ai-platforms-039).
- **Identity and policy.** Google documents a `Google-Agent` user-triggered fetcher and is experimenting with Web Bot Auth for it. User-triggered fetchers "generally ignore robots.txt" (clm-ai-platforms-040). Google's own terms nonetheless forbid automated access that breaches robots.txt (clm-ai-platforms-041).

### Meta

Meta is the weakest-evidenced company in this set. Press reports in May 2026 described an agentic assistant called "Hatch", including an Instagram shopping agent targeted before Q4 2026, and Meta had not confirmed it (clm-ai-platforms-043). One outlet claims a 1 November 2026 launch in the US, UK, Canada and Germany but cites nothing from Meta (clm-ai-platforms-044, **unverified**). Native Instagram checkout was phased out for US merchants from June 2025 (clm-ai-platforms-045, secondary). Meta documents `meta-externalfetcher`, used partly to help AI navigate websites, which "may bypass robots.txt" (clm-ai-platforms-046). Its terms ban automated collection from its own products (clm-ai-platforms-047).

### Microsoft

Copilot Checkout was announced on 8 January 2026. It is US-only on Copilot.com, with PayPal, Shopify and Stripe as partners, and Shopify merchants are enrolled automatically unless they opt out (clm-ai-platforms-048; secondary source, because the primary page was not reached). Copilot Mode in Edge (28 July 2025) is experimental, and the ability to act with stored credentials was announced as coming later (clm-ai-platforms-049). NLWeb (May 2025) makes each website instance an MCP server and has moved to an independent GitHub organisation (clm-ai-platforms-050). The Microsoft Services Agreement bans scraping of Microsoft's AI services (clm-ai-platforms-051).

### Perplexity and the Amazon case

Comet launched on 9 July 2025 and became free on 2 October 2025 (clm-ai-platforms-052). In May 2025 PayPal and Perplexity announced in-chat checkout, to start that summer in the US; its launch was not verified (clm-ai-platforms-053). Perplexity says Comet buys on Amazon through the user's own logged-in session (clm-ai-platforms-054). On 9 March 2026 a US district court enjoined Comet from password-protected parts of Amazon (clm-ai-platforms-055). Amazon alleged that Comet disguised itself as Chrome and got round a block within 24 hours (clm-ai-platforms-056, disputed). On 4 August 2026 the Ninth Circuit vacated the injunction in a published opinion. It found the user, not Perplexity, did the accessing, but expressly limited this to the record before it and did not address other contexts such as tort claims (clm-ai-platforms-057). <https://cdn.ca9.uscourts.gov/datastore/opinions/2026/08/04/26-1444.pdf>. Perplexity's own terms make users responsible for the instructions they give its "Agentic Actions" (clm-ai-platforms-058).

### Amazon

Amazon runs agents as well as blocking them. "Buy for Me" (US beta, April 2025) has Amazon's agent buy on brands' own websites (clm-ai-platforms-059). Alexa for Shopping launched in the UK on 11 November 2026, free without Prime; Amazon's UK post describes it as combining Rufus's product expertise with Alexa+ (a secondary report says it retired Rufus in the US). Price alerts and scheduled actions are still to come, and Buy for Me is not mentioned for the UK (clm-ai-platforms-060). amazon.com and amazon.co.uk disallow the whole site to dozens of named AI agents, including ChatGPT-User, Claude-User, Perplexity-User, GoogleAgent-Mariner, GoogleAgent-Shopping and Copilot (clm-ai-platforms-061).

### AI platforms' own robots.txt

AI platforms are not uniformly open to each other's agents. claude.ai blocks OpenAI's agents and Google-Extended (clm-ai-platforms-019). chatgpt.com blocks Anthropic's legacy tokens, PerplexityBot and others. Its Perplexity-User line uses a non-breaking hyphen, so a byte-exact parser would not apply it (clm-ai-platforms-017). The corporate sites (openai.com, anthropic.com, meta.com, microsoft.com, perplexity.ai) have no AI-specific rules (clm-ai-platforms-018). google.com puts about 40 AI crawler tokens under path rules similar to its general rules, not a site-wide block (clm-ai-platforms-042). No admin or private paths from these files are reproduced here.

### Open-source agents

On 30 November 2026 the star counts were: browser-use 122,385, OpenHands 94,600, Playwright MCP 40,334, Stagehand 26,192, Skyvern 23,566 and Nanobrowser 14,437. All are under permissive licences except Skyvern, which uses AGPL (clm-ai-platforms-062). The commerce protocols draw much less attention: UCP 3,532, AP2 3,288 and ACP 1,612, against 9,796 for the MCP specification repository. AP2 and ACP had no pushes after mid-2026 (clm-ai-platforms-063). Stars measure developer interest, not deployment. Still, general "drive any website" tooling attracts far more developers than "integrate checkout with agents" protocols. That fits the view that agents will mostly use websites as they are.

## Contradicting evidence

- **Checkout pull-back.** OpenAI scaled back Instant Checkout within about six months of launch (clm-ai-platforms-005, -006, -007). That is direct evidence that opening a structured checkout for agents did not, at least at first, produce the volume that would make it essential. An unsourced newsletter claim that Walmart saw about three times lower conversion in ChatGPT (clm-ai-platforms-064) is recorded but **unverified**.
- **Agents do not need permission.** General browser agents (clm-ai-platforms-023, -052) and the Ninth Circuit's user-centred reasoning (clm-ai-platforms-057) suggest a business can be "visible" to agents without opening anything, because the agent reads its ordinary website. That cuts against the "must open up" framing. It supports instead "must be legible", meaning clear prices, availability and policies on normal pages.
- **The largest marketplace blocks agents.** Amazon blocks almost every third-party AI agent while building its own (clm-ai-platforms-061, -059, -060). Being closed to outside agents has not made Amazon invisible. Market power can outweigh openness.
- **UK lag.** With most agentic transaction features US-only (clm-ai-platforms-065, -010, -037, -039), a UK small business in 2026 faces little immediate penalty for not integrating agent checkout.
- **Security limits.** Even the vendors report non-trivial prompt-injection rates (clm-ai-platforms-022, -024) and keep purchase confirmations or hand payment back to humans (clm-ai-platforms-002, -034, -037, -039). That slows fully autonomous buying.

## Open questions

1. Does Shopify's November 2026 "agentic checkout for ChatGPT" (confirmed in its changelog) cover UK stores, and how many orders does it carry (clm-ai-platforms-009)?
2. When will Google UCP checkout, Chrome auto browse and OpenAI shopping reach the UK? A UCP terms page title names the UK, but no launch was found (clm-ai-platforms-036).
3. Has Meta launched any agentic shopping product? Clm-ai-platforms-044 needs a primary source.
4. What does Microsoft's primary Copilot Checkout announcement say, and has Edge Copilot Mode's credential-based acting shipped?
5. Will Anthropic's hosted agents adopt cryptographic signing as OpenAI and Google have done (clm-ai-platforms-014, -028, -040)?
6. How will Amazon v. Perplexity proceed on remand, and would a UK court reason the same way under the Computer Misuse Act 1990? No UK case was found.
7. Apple was not researched. The web-search budget ran out before Apple Intelligence or Siri agent features could be checked.
8. How big are these channels? No platform has published agent-originated order volumes.

## Confidence

- **High** for launch dates, scopes and regional limits taken from fetched primary pages (OpenAI, Anthropic, Google, Amazon, PayPal, Perplexity), the Ninth Circuit opinion, robots.txt contents and GitHub metrics (all fetched on 30 November 2026).
- **Medium** for Microsoft Copilot Checkout and Chrome auto browse, which rest on secondary sources with conflicting dates, and for Meta's Instagram checkout changes.
- **Low** for Meta's agent launch, the reach of Shopify's November 2026 ChatGPT checkout, and any figure on conversion or attack rates that is self-reported or unsourced.
- **Method limits.** The shared web-search budget ran out part-way through. Several primary pages (Search Engine Land, Microsoft's Copilot Checkout post, Meta's newsroom, Google's auto browse post) were not reached. Search-result snippets were used only to find URLs and never as verification.
- **Verification pass (30 November 2026).** An adversarial re-check re-fetched the sources behind the dated, numeric, launch and legal claims. Corrections: merchant fee wording (clm-ai-platforms-008), Shopify checkout upgraded to a company claim from its changelog (-009), OpenAI terms narrowed to the Europe version (-016), "desktop" removed from Chrome auto browse (-037), "contract claims" removed from the Ninth Circuit summary (-057), "replaced Rufus" removed for the UK (-060), and several claims downgraded from verified-multiple where sources were not independent. Perplexity's PayPal checkout and payments were downgraded to "announced" in its company file.
