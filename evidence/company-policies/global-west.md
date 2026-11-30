# Western marketplaces, retailers and commerce platforms: how they treat AI agents

*Evidence note, topic `global-west`. As of 30 November 2026. Registry:
[`datasets/evidence/global-west.json`](../../datasets/evidence/global-west.json). Company files:
`datasets/companies/{amazon,ebay,walmart,target,costco,carrefour,shopify,etsy,woocommerce}.json`.*

*Disclosure: this project is affiliated with Codemind Ltd, which sells websites to UK small
businesses through InstaWebsite. Nothing here is a recommendation to buy any product.*

## Summary

The working paper's title is a hypothesis: open your business to AI agents or risk becoming
invisible. This note tests it against nine large Western commerce companies. In November 2026 they
do not open up evenly. They **open selectively, on their own terms, through partners and protocols
they control**, and they **close the door on agents they have not approved**.

- **Closed to outside agents, while running their own:** Amazon blocks almost every named AI user
  agent in robots.txt, including user-initiated fetchers such as ChatGPT-User and Claude-User
  (clm-global-west-001, -002), and it sued Perplexity over the Comet agent (clm-global-west-014). At the
  same time its own agent, Buy for Me, buys on other merchants' websites (clm-global-west-005, -007).
- **Closed by policy, with an official API route:** eBay's User Agreement and robots.txt ban
  buy-for-me agents and LLM-driven bots at checkout. Approved integrations must use the official
  API, and the checkout API is a limited release (clm-global-west-021 to -025).
- **Allowlist:** Target's terms name four approved agents (its own assistant, OpenAI, Google,
  Microsoft) and ban all others (clm-global-west-037), while selling inside ChatGPT and Google
  Gemini (clm-global-west-036, -038).
- **Platform-mediated openness:** Shopify switches its merchants into AI channels by default
  (clm-global-west-048) and publishes MCP and UCP interfaces with agent identity profiles and
  permissioned checkout (clm-global-west-049 to -051). It still says checkouts are for humans unless
  an agent goes through sanctioned tools (clm-global-west-052).
- **Silent or defensive:** Costco has only a general anti-automation clause (clm-global-west-041).
  Carrefour's sites put a human-verification challenge in front of automated clients
  (clm-global-west-043).

The strongest counter-evidence to the urgency in the title is commercial. OpenAI scaled back
ChatGPT Instant Checkout in March 2026. Walmart reported in-chat conversion three times lower than
click-out, Etsy reported low volume, and a Forrester analyst counted only about 30 Shopify merchants live in February 2026
(clm-global-west-029, -030, -057, -059). In 2026, discovery inside AI assistants mattered more than
agent checkout.

## Findings

### 1. Amazon: closed at home, agentic abroad

**Robots.txt.** On 30 November 2026 amazon.com and amazon.co.uk disallowed the whole site to GPTBot,
ChatGPT-User, OAI-SearchBot, ClaudeBot, Claude-User, Claude-SearchBot, PerplexityBot,
Perplexity-User, Google-Extended, Meta-ExternalAgent, CCBot and Bytespider
([amazon.com/robots.txt](https://www.amazon.com/robots.txt); clm-global-west-001). It also blocks
agent tokens such as GoogleAgent-Mariner, GoogleAgent-Shopping, Gemini-Deep-Research, Copilot and
Devin (clm-global-west-002). Amazonbot and Applebot-Extended are not named. These rules target
browsing and shopping agents as well as training crawlers.

**Litigation.** Amazon sued Perplexity in November 2025 (N.D. Cal. 3:25-cv-09514) under the CFAA
and California's CDAFA (clm-global-west-014). Judge Chesney granted a preliminary injunction in March
2026 ([CNBC](https://www.cnbc.com/2026/03/10/amazon-wins-court-order-to-block-perplexitys-ai-shopping-agent.html);
clm-global-west-015). The court records that the dispute centred on Perplexity's choice not to send a
user-agent string that would let Amazon block it (clm-global-west-016). On 4 August 2026 the Ninth
Circuit vacated the injunction. It held that the user, not Perplexity, "accessed" Amazon's computers,
using the agent as a tool, and remanded the case
([opinion No. 26-1444](https://cdn.ca9.uscourts.gov/datastore/opinions/2026/08/04/26-1444.pdf);
clm-global-west-017). Footnote 5 matters most for policy: the outcome "does not impair Amazon's
ability to regulate access to Amazon.com via private terms of service for its users"
(clm-global-west-018). On remand the judge stayed discovery at a hearing reported on 20 November
2026 while she considers a dismissal motion. No ruling had been reported by 30 November
([Courthouse News](https://www.courthousenews.com/back-in-lower-court-amazon-wants-to-continue-suit-against-ai-assistant/);
clm-global-west-019). Perplexity argues that Comet acts only at the user's request, with credentials
stored on the device (clm-global-west-020).

**Amazon's own agents.** Buy for Me started as a US beta in April 2025, running on Bedrock with Nova
and Claude models (clm-global-west-003). By March 2026 Amazon claimed Shop Direct covered over 100
million products from 400,000+ merchants, with "tens of millions" purchasable by its agent
([aboutamazon.com](https://www.aboutamazon.com/news/retail/amazon-shop-direct-external-stores);
clm-global-west-004). The agent fills in the merchant's checkout with the customer's encrypted
details, and the merchant handles delivery and returns (clm-global-west-005). Some brands said it
operated on their sites without permission (clm-global-west-006). Rufus and Alexa+ merged into
"Alexa for Shopping" on 13 May 2026. By 13 November it was fully available in 13 countries including
the UK (clm-global-west-008), with target-price buying, scheduled basket actions and Buy for Me
(clm-global-west-009). Amazon claims Rufus helped over 300 million customers in 2025
(clm-global-west-010). Alexa+ is available to all customers in the US and Canada and in early access in the UK
(clm-global-west-011); its web-navigation example (booking a repair through Thumbtack) is described as
future capability.

**APIs.** PA-API 5 is deprecated, calls return 403, and the Creators API replaces it
(clm-global-west-012). SP-API remains the seller-side route; its documentation has an llms.txt
index but no agent interface (clm-global-west-013). Amazon is still listed as a UCP co-developer
on [ucp.dev](https://ucp.dev) (clm-global-west-045). We found no evidence that Amazon.com accepts UCP
agents.

So Amazon is open to agents where it controls the agent, and closed where someone else does
(clm-global-west-007).

### 2. eBay: written ban, API route

eBay's robots.txt (labelled August 2026) opens with a "Robots & Agent Policy". It says checkouts are
strictly for human users and prohibits buy-for-me agents, LLM-driven bots and end-to-end ordering
without human review ([ebay.com/robots.txt](https://www.ebay.com/robots.txt); clm-global-west-021).
The file separates two kinds of bot. Training crawlers (GPTBot, ClaudeBot, PerplexityBot,
Amazonbot, Applebot-Extended, Meta-ExternalAgent, CCBot, Bytespider) are blocked apart from a few
help and seller pages. Search and user-initiated fetchers (OAI-SearchBot, ChatGPT-User,
Claude-SearchBot, Claude-User) get path-level rules (clm-global-west-022). The User Agreement
contains the same ban "except with the prior express permission of eBay"
([User Agreement](https://www.ebay.com/help/policies/member-behaviour-policies/user-agreement?id=4259);
clm-global-west-023). The wording was posted on 20 January 2026 and took effect on 20 February 2026
(clm-global-west-024). The Buy Order API, which handles checkout, is a "Limited Release" for
developers approved by business units (clm-global-west-025). eBay's official MCP server is
read-only in production (clm-global-west-026). eBay's robots wording is almost the same as Shopify's
shop.app policy, so the "human checkout" clause may be spreading as a template (clm-global-west-027).

### 3. Walmart: tried in-chat checkout, moved to apps

Walmart announced ChatGPT Instant Checkout in October 2025 (clm-global-west-028). About 200,000
products went live. Walmart then found in-chat conversion three times lower than sending shoppers
to its own site
([CNBC](https://www.cnbc.com/2026/03/20/open-ai-agentic-shopping-etsy-shopify-walmart-amazon.html);
clm-global-west-029). OpenAI moved checkout to merchant apps and its own discovery protocol
(clm-global-west-030), and Walmart launched a ChatGPT app with account, loyalty and payment linking
(clm-global-west-031). With Google, Walmart announced a Gemini experience built on UCP in January
2026, where checkout stays in Walmart's environment (clm-global-west-032). July 2026 coverage still
described it as being integrated (clm-global-west-033). Walmart's robots.txt names no AI agents,
but its Terms of Use page answered our automated fetch with a "Robot or human?" check, so its agent
terms could not be read (clm-global-west-034). Its developer APIs are for sellers, suppliers and
advertisers. No agent interface was found (clm-global-west-035).

### 4. Target: published allowlist

Target's Terms (updated 10 September 2026) contain an "Agentic Commerce" section. Only Approved
Agents may act in a customer's account: "Target's AI Shopping Assistant, OAI, Google and Microsoft".
They may build carts, place orders and start returns. All other agentic tools are prohibited
([Target terms](https://www.target.com/c/terms-conditions/-/N-4sr7l); clm-global-west-037). Target
runs an app in ChatGPT (clm-global-west-036). By an 18 June 2026 update, Target said shoppers can buy directly in Google AI Mode
and Gemini through UCP, with Target sign-in and Google Pay (clm-global-west-038). It reports ChatGPT
traffic growing 40% a month and tests ads in ChatGPT (clm-global-west-039). Its robots.txt is silent
on AI agents (clm-global-west-040), so control sits in the contract, not the crawler file.

### 5. Costco and Carrefour: no agent programme found

Costco's terms prohibit "robots, agents or similar" data gathering and unapproved software. Its
robots.txt has no AI-specific rules (clm-global-west-041). Carrefour's robots files name no AI user agents
(clm-global-west-042), but both carrefour.com and carrefour.fr returned a 403
human-verification page to our honestly identified client (clm-global-west-043). Carrefour is
listed as a UCP endorser, not a co-developer (clm-global-west-044). Neither company had an agent
channel that we could verify.

### 6. Shopify: agentic by default, with conditions

Google and Shopify launched UCP on 11 January 2026
([Google](https://blog.google/products/ads-commerce/agentic-commerce-ai-tools-protocol-retailers-platforms/);
clm-global-west-046). Shopify said Copilot Checkout was live and opened its Catalog to brands not
on Shopify (clm-global-west-047). Agentic storefronts are on by default for eligible stores, across
ChatGPT, Google, Copilot and Meta, under supplemental terms
([Help Center](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts);
clm-global-west-048). Shop MCP supports search, carts, checkout and order tracking. Without Shop
sign-in the buyer pays on the merchant's checkout page; with sign-in the agent completes checkout
after the buyer confirms (clm-global-west-049). Checkout inside an agent through UCP directly needs
Shopify's permission, and a published agent profile sets the agent's trust tier
(clm-global-west-050). Each store has a Storefront Catalog MCP endpoint (clm-global-west-051).

There are limits. The shop.app robots policy says checkouts are for humans and points integrators
to Checkout Kit (clm-global-west-052, -056). The stores we sampled disallow `/checkout` and `/cart`
to all user agents (clm-global-west-053). The Terms of Service ban robots and scrapers
(clm-global-west-054). Checkout bot protection is a merchant-scheduled CAPTCHA window and does not
mention AI agents (clm-global-west-055).

### 7. Etsy and WooCommerce

Etsy was the first Instant Checkout partner (clm-global-west-058). It later called the volume low
and said it was building a ChatGPT app (clm-global-west-059). It co-developed UCP
(clm-global-west-060). Its Open API offers seller apps and a developer MCP server
(clm-global-west-061). Its robots.txt is silent on AI, and its legal pages returned 403, so its
agent terms were not verified (clm-global-west-062).

WooCommerce's agent work is merchant-side and experimental. Its MCP integration is in developer
preview, and 11.3 removed the older WooCommerce-specific MCP endpoint (clm-global-west-063). The unauthenticated Store API can already turn a cart into an order
(clm-global-west-064). WooCommerce's Claude Commerce Agent reference hands the shopper off to the
normal checkout and puts every merchant change behind human approval (clm-global-west-065). For
payments, Stripe's Agentic Commerce Suite works on any platform (clm-global-west-066). We found no
WooCommerce-specific ACP or UCP plugin.

## Contradicting evidence

1. **Agent checkout underperformed.** Walmart's in-chat conversion was three times lower
   (clm-global-west-029). Etsy reported low volume (clm-global-west-059). A Forrester analyst put
   Shopify merchants live in February 2026 at about 30, against "over a million" promised
   (clm-global-west-057). OpenAI retreated to discovery
   and apps (clm-global-west-030). If agents had made non-participants invisible, early adopters
   should have seen strong results. They did not.
2. **The most powerful marketplace closes its doors and still thrives.** Amazon blocks almost all
   third-party agents (clm-global-west-001) and launched its own assistant in 13 countries
   (clm-global-west-008). It is in no danger of becoming invisible.
3. **The law leaves room to block agents.** The Ninth Circuit narrowed the CFAA route. It said
   terms of service remain a valid way to restrict agents (clm-global-west-018), and eBay and Target
   use exactly that (clm-global-west-023, -037). Opening up is a choice businesses can lawfully
   decline.
4. **"Open" usually means a managed channel, not the open web.** Visibility for Shopify and Amazon
   Shop Direct merchants comes from feeds and catalogues that platforms syndicate
   (clm-global-west-005, -048). It does not come from agents browsing an open site. A small
   business may become visible through its platform without taking any agent-specific step.

Evidence **for** the hypothesis: large retailers (Target, Walmart, Etsy, Shopify) are building
inside ChatGPT and Gemini (clm-global-west-031, -036, -038). Target reports fast traffic growth
from ChatGPT (clm-global-west-039). Amazon's agent buys from merchants listed in Shop Direct, mostly through feeds
(clm-global-west-004), though some brands say they never agreed (clm-global-west-006). Shopify makes agent channels the default (clm-global-west-048). These suggest
that being absent from agent catalogues will cost reach over time.

## Open questions

- Will the remanded Amazon v. Perplexity case be dismissed, and will a terms-of-service (contract)
  claim succeed where the CFAA failed? The amended complaint and en banc denial were not verified.
- Is Walmart's checkout in Gemini live? Has Etsy launched its ChatGPT app?
- Does Amazon.com accept UCP agents in any form, given that Amazon is listed as a co-developer?
- How do Walmart and Etsy word their agent terms? Bot protection blocked our fetches.
- Do Costco and Carrefour have AI partnerships? The search budget ran out, and earlier Carrefour
  work (a 2023 ChatGPT-based assistant, links with Mistral) is unverified here.
- How common is the "checkouts are for humans" robots clause across Shopify stores and other
  marketplaces? A census, not two samples, is needed.
- Reports that eBay blocked Meta's Muse agent (November 2026) need a primary source.

## Confidence

- **High** for the policy texts we fetched directly: robots.txt files, eBay, Target, Costco and
  Shopify terms, and the Ninth Circuit opinion. These are primary and dated.
- **Medium** for capability and scale claims. They are company claims (Amazon product counts,
  Rufus usage, Target traffic growth) with no independent measurement. Amazon's own figures for
  Buy for Me differ by two orders of magnitude between November 2025 and March 2026.
- **Medium-low** for the commercial-performance evidence. The Walmart conversion figure and the
  Shopify merchant count come from one CNBC report, citing Walmart and a Forrester analyst.
- **Corrections:** an adversarial verification pass on 30 November 2026 re-fetched the sources
  behind dated, numeric, legal and launch claims and corrected wording on Alexa+ partners, the
  Target–Google launch date, the Shopify merchant count, Carrefour robots rules and Etsy's current
  checkout status (downgraded to unknown).
- **Low** for Costco, Carrefour, Walmart and Etsy agent terms, which were blocked or not searched.

Method note: robots.txt files were fetched with curl on 30 November 2026 and parsed for 14 AI user
agents. Pages that blocked an honestly identified client were not retried by other means, except that
an adversarial verification pass re-read a few blocked pages with a standard fetch tool (no
challenge bypass). A shared
web-search quota ran out part-way through, so later checks relied on direct fetches of known primary
URLs.
