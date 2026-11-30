# Gap fill: Temu, AliExpress, Rakuten and Alibaba

*Evidence note. Registry: `datasets/evidence/gap-weak-asia-companies.json` (38 sources, 45 claims). Company files updated:
`datasets/companies/temu.json`, `aliexpress.json`, `rakuten.json`, `alibaba.json`. As of 30 November 2026.*

*Disclosure: this project is affiliated with Codemind Ltd, which sells websites to UK small businesses (InstaWebsite).
None of the companies here is a customer or competitor of Codemind.*

## Summary

The earlier global-Asia pass left Temu entirely unknown and AliExpress and Rakuten mostly unknown. This gap fill read
primary documents directly: terms of use, robots.txt files (live or archived), developer API catalogues, press releases
and Alibaba's latest SEC filing. The shared web-search budget was used up before this task started, so no web searches
ran. Every finding below comes from pages fetched directly, and consumer-facing AI features found only through search
coverage (for example any AliExpress or Temu shopping assistant) remain open.

Three findings matter most for the working hypothesis ("open your business to AI agents or risk becoming invisible"):

1. **Temu is the clearest case of "browse yes, transact no".** Its archived robots.txt puts OpenAI, Anthropic, Perplexity
   and Google-Extended user agents in the same group as Googlebot, so it wants to be found by AI search. Its US Terms of Use
   effective 7 December 2026 add a clause that names "buy-for-me agents" and "large language model-driven bots" and bans
   "any end-to-end flow that attempts to place orders without human review" where such use undermines Temu's controls,
   unless Temu permits it ([clm-gap-weak-asia-companies-002](https://web.archive.org/web/20261124084134/https://www.temu.com/robots.txt),
   [-004, -005](https://web.archive.org/web/20261129112854/https://www.temu.com/terms-of-use.html)). The clause was not in
   the January or September 2026 versions (-006).
2. **Programmatic commerce already exists, just not for consumer agents.** AliExpress's Open Platform lists 203 APIs,
   including dropshipper APIs that place and pay for orders and fetch tracking, and seller-side dispute APIs (-016 to -019).
   Alibaba.com documents partner "Buyer" APIs for search, inventory, BuyNow ordering and logistics tracking (-038).
   Rakuten's public Ichiba Item Search API returns price and an in-stock flag (-032). The plumbing an agent would need is
   there. It is reserved for registered businesses and approved apps.
3. **The agentic layer these companies are building is first-party.** Rakuten Travel's own AI agent now completes hotel and
   car-rental bookings (-026, -027). Alibaba's Qwen app and the new Qwen Go! agent act across Alibaba services (-041), and
   QwenWork E-commerce automates merchant work (-040). None of the four appears on the UCP or ACP endorser pages (-036).
   On the payments side, Ant International (an Alibaba affiliate) has published an open-source Agentic Mobile Protocol,
   while Alipay's ACTP still has no public specification (-043 to -045).

## Findings

### Temu

**Access to robots.txt.** A plain request for `temu.com/robots.txt` returns an obfuscated JavaScript challenge, not the
file (clm-gap-weak-asia-companies-001). This was not bypassed. The Internet Archive capture of 24 November 2026
(`text/plain`, HTTP 200) was read instead.

| Agent token | Temu (archived 24 Nov 2026) | AliExpress | rakuten.co.jp / rakuten.com | alibaba.com |
|---|---|---|---|---|
| GPTBot | Googlebot group (path rules) | Disallow / | not named | Disallow / |
| ChatGPT-User | Googlebot group | not named | not named | not named |
| OAI-SearchBot | Googlebot group | not named | not named | not named |
| ClaudeBot | Googlebot group | Disallow / | not named | not named |
| Claude-User | Googlebot group | not named | not named | not named |
| Claude-SearchBot | Googlebot group | not named | not named | not named |
| PerplexityBot | Googlebot group | not named | not named | not named |
| Perplexity-User | not named (permissive wildcard) | not named | not named | not named |
| Google-Extended | Googlebot group | Disallow / | not named | Disallow / |
| Amazonbot | not named (permissive wildcard) | Disallow / | not named | not named |
| Applebot-Extended | not named (permissive wildcard) | not named | not named | not named |
| Meta-ExternalAgent | not named (permissive wildcard) | not named | not named | not named |
| CCBot | not named (permissive wildcard) | Disallow / | not named | not named |
| Bytespider | Disallow /* | Disallow / | not named | not named |

"Googlebot group" means the token shares a group with Googlebot, Googlebot-Image and Bingbot, which has about 100
path-level Disallow lines (account, personal and parameter URLs; not reproduced here) and no site-wide block (-002).
Temu's wildcard group contains only an Allow line for `/.well-known/`, so unnamed agents are effectively unrestricted
(-003). "Not named" agents on the other sites fall under each site's wildcard group, which in all four cases has only
path-level rules (-012, -021, -022, -037). Sources: [Temu (archive)](https://web.archive.org/web/20261124084134/https://www.temu.com/robots.txt),
[AliExpress](https://www.aliexpress.com/robots.txt), [Rakuten JP](https://www.rakuten.co.jp/robots.txt),
[Rakuten US](https://www.rakuten.com/robots.txt), [Alibaba](https://www.alibaba.com/robots.txt).

Temu's choice is unusual. It explicitly lists the newest user-triggered and search tokens (Claude-User, Claude-SearchBot,
OAI-SearchBot, ChatGPT-User) beside Googlebot, which reads as a deliberate decision to be visible in AI answers. But a
crawler that does not execute JavaScript cannot read the rules at all on the live site (-001).

**Terms of use.** The US terms (Whaleco Inc.) shown "for reference" and effective 7 December 2026 contain a new
prohibition, item (13), on accessing ordering, payments, promotions, rewards or account management "through any
automated, programmatic, or non-human means", naming buy-for-me agents, LLM-driven bots and end-to-end flows without
human review (-004, -005). It is qualified: it applies where such use undermines Temu's technical measures, security
controls or intended operation, "except as expressly permitted by Temu". That wording leaves room for a future
permission scheme but none was found. The older crawl, scrape and spider ban (item 12) remains in the US terms
(captures of [14 January](https://web.archive.org/web/20260114121755/https://www.temu.com/terms-of-use.html) and
[30 September 2026](https://web.archive.org/web/20260930023732/https://www.temu.com/terms-of-use.html)) and in the
[UK terms](https://web.archive.org/web/20260921101819/https://www.temu.com/uk/terms-of-use.html) (Whaleco UK Limited),
which do not yet mention agents (-006, -007).

**Seller integrations.** [seller.temu.com](https://seller.temu.com/) embeds a list of approved integration apps: Temu
Connector for Shopify, Rithum, ShipStation, GoFlow, LitCommerce and Base.com (-008). The page offers listing matching
or creation, order management and return options (-009). The partner documentation at `partner.temu.com` is a
JavaScript shell with no readable content, live or archived (-010). Temu therefore has a partner API, but its scope
(listings, orders, returns) is inferred, not read. No consumer AI assistant, public API or ChatGPT/Gemini/Perplexity/UCP/ACP
integration was verified (-011, unverified because no search could run).

### AliExpress

AliExpress is the most closed of the four to AI crawlers. Its robots.txt blocks GPTBot, CCBot, Google-Extended, ClaudeBot,
Amazonbot and Bytespider site-wide (-012), and a plain request to the home page lands on an anti-bot verification page
(-013). The [Terms of Use](https://terms.alicdn.com/legal-agreement/terms/suit_bu1_aliexpress/suit_bu1_aliexpress202204182115_66077.html)
(updated 26 August, effective 26 September 2026) ban "systematic retrieval" by robots, spiders or automatic devices
without written permission (clause 3.2(a), with a Digital Services Act research exception) and list "automated or
bot-like activities" and purchasing patterns unlike ordinary consumers as a breach (clause 6.3(f)) (-014, -015). Neither
clause names AI agents. But a shopping agent using a consumer's account would plausibly fall under 6.3(f).

In contrast, the [Open Platform](https://openservice.aliexpress.com/doc/api.htm) is large and well documented once its
JavaScript data endpoint is read: 18 categories and 203 APIs (-016). The affiliate family offers product search, SKU-level
price and delivery detail and "real-time" promotion and coupon lookup (-017). The dropshipper family can create orders,
pay after ordering and fetch tracking (-018). Seller families cover product posting, batch price and inventory updates,
orders, logistics, settlement and five dispute (refund and return) APIs (-019). All calls need a registered app key and
OAuth token. The approval criteria were not read, so these are recorded as restricted-partnership, not public-production.

No AliExpress consumer AI shopping agent was verified (-020). Alibaba's September-quarter 2026 results discuss
AliExpress only in terms of falling revenue after the EU customs reform (-042).

### Rakuten

**Policy.** Neither rakuten.co.jp nor rakuten.com names any AI crawler or agent in robots.txt (-021, -022). The
[membership terms](https://corp.rakuten.co.jp/terms/) (revised 19 December 2025) ban external tools with unintended
effects and excessive server load, done directly or through a third party, without mentioning robots, scraping or AI
(-023). Rakuten has published no rule for or against outside agents.

**First-party agents.** The Ichiba app's [Rakuten AI concierge](https://global.rakuten.com/corp/news/press/2026/0105_02.html)
(January 2026) recommends products. The release does not mention cart, purchase, tracking or returns (-024). It was
extended to the June 2026 Super SALE for picking sale items (-025). The agent that actually transacts is in travel. In
[April 2026](https://global.rakuten.com/corp/news/press/2026/0430_01.html) Rakuten Travel added an "end-to-end booking"
feature: users pick from the agent's suggestions and complete the reservation without re-entering card details when
logged in (-026). [Car rental](https://global.rakuten.com/corp/news/press/2026/1117_01.html) followed on 17 November 2026
(-027). This is agentic checkout in production, but only for Rakuten's own agent. The
[July 2025 "Agentic Ecosystem"](https://global.rakuten.com/corp/news/press/2025/0730_01.html) release positions Rakuten AI
as the gateway to Rakuten services. It gives no dates and says nothing about outside agents (-028).

**Super agent and AI store managers (clm-global-asia-048).** The Rakuten page cited for these returns HTTP 404 and has no
Internet Archive capture. No 2025-2026 press-release title about either was found in the English or Japanese indexes
(-029). The claim stays unverified. The nearest verified merchant-side AI is Rakuten Rakuma's photo-to-listing tool for
C2C sellers (October 2025) (-030).

**APIs.** The live Rakuten Web Service portal returned HTTP 503 throughout (-033). An archived copy of 5 October 2026
lists public Ichiba APIs (item, genre, attribute, ranking, product search) that need an approved application ID (-031).
The [Item Search API](https://web.archive.org/web/20260615194942/https://webservice.rakuten.co.jp/documentation/ichiba-item-search)
(version 2026-04-01) returns price and an availability flag and can filter to in-stock items (-032). This is a usable
price-and-stock feed for agent builders. The merchant RMS API portal redirects to a login page, so its scope was not read
(-033).

**Platform partners.** Rakuten Ichiba's February 2026 tie-up with Google is YouTube Shopping affiliate links, with no
Gemini, UCP or agent checkout (-034). Rakuten does not appear on the UCP or ACP logo pages (-036).

### Alibaba (remaining unknowns) and Alipay ACTP

- **public_api / realtime_price_stock:** The [Alibaba.com Open Platform](https://openapi.alibaba.com/) catalogue (76 APIs)
  includes "Buyer" APIs described as for partners: product and image search, product detail, inventory by shipping
  origin, BuyNow order creation, payment, order lists and logistics tracking (-038). Recorded as restricted-partnership.
- **returns_refunds_support:** None of the 76 APIs handles refunds, returns or disputes (-039). Alibaba's claim that Qwen
  skills cover "after-sales" remains unspecific.
- **Merchant agents:** Alibaba's [September-quarter 2026 results](https://www.sec.gov/Archives/edgar/data/1577552/000110465926130115/tm2630263d1_ex99-1.htm)
  (filed 19 November 2026) say QwenWork E-commerce launched in October 2026 to automate store operations, analytics,
  advertising and customer service on Taobao and Tmall (-040). Qwen now covers 20+ service categories and Qwen Go! is
  a cloud personal agent that executes multi-step tasks across platforms (-041). These are company claims.
- **ACTP:** The only verified source is still a news report. Alipay launched ACTP with partners in January 2026 and Qwen
  was its first adopter. No specification, repository or non-Alibaba adopter was found (-043).
- **AMP (new):** Ant International's [Agentic Mobile Protocol](https://www.alipayplus.com/agentic-mobile-protocol/) is
  published under Apache 2.0 at [github.com/ant-intl/AMP](https://github.com/ant-intl/AMP). It has a specification
  folder, Python libraries for an SD-JWT mandate chain and a reference implementation with shopping-agent, merchant,
  credential-provider and acquirer roles (-044). Its claims are "know your agent" registration, passkey-bound agent
  binding, spending limits and one-time payment credentials (-045). No production adopter was named. Ant International
  (not Alibaba) is a [UCP](https://ucp.dev/) endorser (-036). So the Alibaba-affiliated payments world has one open
  protocol (AMP) and one closed, ecosystem-internal one (ACTP).

## Contradicting evidence

- **Visibility does not require transaction access.** Temu welcomes AI search and user agents in robots.txt while
  banning transacting agents in its terms (-002, -004). If the hypothesis means "open to transactions", Temu, one of the
  most successful marketplaces of the period, contradicts it. Being *findable* by AI and being *operable* by AI are
  separate decisions.
- **Closed-to-crawlers incumbents are not obviously invisible.** AliExpress and Alibaba.com block the main AI training
  and search crawlers site-wide (-012, -037). Yet AliExpress's revenue fall is attributed to EU customs reform, not to
  AI invisibility (-042). Nothing here links crawler blocking to commercial harm.
- **Agentic commerce here is first-party.** Rakuten Travel and Alibaba Qwen show large firms building their own agents
  and keeping outside agents out or unaddressed (-026, -041). This favours "become the agent" over "open to agents".
- **Demand is modest.** In Rakuten Insight's July 2026 survey, 25.6% had used AI for shopping, and only 13.4% followed
  the AI when it conflicted with their own judgement (-035). This is one company's panel in Japan.
- **Supporting evidence, for balance:** all four companies expose substantial programmatic commerce to approved partners
  (-016 to -019, -031, -032, -038). Temu's explicit admission of ChatGPT-User, Claude-User and similar agents suggests that
  large retailers do value AI-mediated discovery.

## Open questions

1. Does Temu, AliExpress or Rakuten have a consumer AI shopping assistant in late 2026? (Not searchable in this session.)
2. Will Temu grant "express permission" to any agent (an allowlist like Target's), and will the clause reach the UK terms?
3. What are the AliExpress and Alibaba.com developer approval criteria, and do they exclude agent builders?
4. What does Rakuten's RMS API cover for listings, orders and returns, and does Rakuten plan an outside-agent policy?
5. Has ACTP been published, or adopted outside Alibaba? Has AMP any production wallet or merchant?
6. Is the Rakuten Web Service 503 regional or an outage?

## Confidence

- **High:** robots.txt contents (live for AliExpress, Rakuten and Alibaba; archived for Temu), Temu and AliExpress terms
  clauses, API catalogue contents (read from the companies' own documentation data), Rakuten press releases and the
  Alibaba 6-K text.
- **Medium:** inferences about scope (Temu's partner API from its integration list; status labels of restricted-partnership
  where approval rules were not read; first-party "production" status, which rests on company claims).
- **Low / unverified:** absence of consumer AI features at Temu and AliExpress (no search possible); Rakuten "super agent"
  and AI store managers; ACTP specification and adoption; AMP adoption.
