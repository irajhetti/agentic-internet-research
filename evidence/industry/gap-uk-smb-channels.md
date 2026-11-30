# UK small-business agent channels: defaults, eligibility and cost (gap fill)

Registry: `datasets/evidence/gap-uk-smb-channels.json` (59 sources, 60 claims). As of 30 November 2026.
This note fills open questions 2, 4, 5 and 6 in `evidence/industry/uk-smb.md`. The working paper's
title ("open your business to AI agents or risk becoming invisible") is treated as a hypothesis.
Affiliation: Codemind Ltd, which sells websites to UK small businesses, funds this project; nothing
here recommends any vendor, and no Codemind or InstaWebsite customer is named.

## Summary

- **In-chat checkout is mostly closed to UK-only sellers.** Shopify's help centre says ChatGPT and
  Microsoft Copilot agentic checkout need a store that sells to US customers, and Google AI Mode and
  Gemini need US, Canadian or Australian customers (`clm-gap-uk-smb-channels-001`, `005`, `006`).
  OpenAI says shopping in ChatGPT is live for US users only (`009`). Meta is the only Shopify AI
  channel that lists the UK (`007`). This answers the regional question in `clm-ai-platforms-009`:
  a UK store that sells only in the UK is not covered.
- **Stripe's agentic suite does list GB**, which resolves "select European countries" in
  `clm-payments-021`, but each AI agent must accept a seller's connection request (`015`, `016`).
- **Defaults favour exposure.** Shopify turns ChatGPT discovery and checkout on by default for
  eligible stores (`002`); Squarespace leaves its AI-crawler block unticked (`029`); Fresha's
  partner terms let it publish partners' availability and prices to third-party apps, and opting
  out depends on Fresha agreeing (`036`).
- **ChatGPT local listings cannot yet be claimed from the UK.** OpenAI's Business Hub says local
  stores and restaurants can claim only an existing US listing (`010`). OpenAI still does not name
  the listings provider behind local results (`013`).
- **Cost to the business is mostly the intermediary's existing fee.** Shopify charges no AI-channel
  fee (`004`); WooCommerce says it adds none (`018`); marketplaces keep their usual new-client
  commissions: Fresha 20% (minimum £4), Treatwell 35% plus VAT, Booksy Boost 30% (minimum £5),
  Bark per-lead credits (`037`, `041`, `043`, `045`). No marketplace said how AI-originated bookings
  are charged.

## Findings

### 1. Website and commerce platforms

**Shopify (open question on `clm-ai-platforms-009`).** The ChatGPT channel page sets the decisive
rule: the store "must sell to customers in the United States", though it may be based elsewhere
(`001`, [Shopify ChatGPT help](https://help.shopify.com/en/manual/online-sales-channels/agentic-storefronts/chatgpt)).
For eligible stores, discovery through Shopify Catalog needs no action, and agentic checkout is on
by default, confirmed in the 23 November 2026 changelog (`002`,
[changelog](https://changelog.shopify.com/posts/manage-whether-ai-agents-can-buy-your-products-for-shoppers-through-chatgpt)).
Merchants can turn off checkout or Catalog access, which can take up to seven days to take effect.
Shopify also says removing Catalog access does not stop products appearing through ordinary web
crawling, and switching off agentic checkout "might not prevent" an agent buying on the store's own
checkout (`003`). Google AI Mode and Gemini checkout needs US, Canadian or Australian customers and a
Merchant Center account (`005`); Copilot needs US customers (`006`); Meta lists the UK among seven
countries (`007`). Shopify states there is no fee for any of these routes beyond payment processing
(`004`). Its no-subscription Agentic plan, aimed at merchants on other platforms, keeps checkout off
until the merchant opts in (`008`). Shopify's page also describes a ChatGPT Business app for claiming
a business profile (`011`).

**OpenAI's own merchant route.** The merchants page says shopping is live for US ChatGPT users,
other merchants join a waitlist, Shopify and Etsy catalogues are already integrated, and purchases
completed on the merchant's site carry no fee (`009`, [chatgpt.com/merchants](https://chatgpt.com/merchants/)).

**WooCommerce and Stripe (`clm-payments-021`).** Stripe's checkout guide lists 34 supported
countries including GB (`015`,
[Stripe docs](https://docs.stripe.com/agentic-commerce/sellers/use-cases/retail/checkout)). Selling
through a given AI agent is opt-in twice over: the seller requests a connection and the agent must
accept it (`016`). Stripe's service-booking pattern (APIs or MCP tools plus the Onelink Agent Wallet)
is relevant to salons and trades but uses preview API versions (`017`). WooCommerce's agentic
commerce lead says any Woo store that takes cards can already receive agent orders through its
normal checkout, with no extension and no Woo fee (`018`,
[WooCommerce](https://woocommerce.com/posts/agentic-commerce-payments/)). But Link's agent payments
were open only to US and Canadian shoppers (`019`), agent orders look like direct-traffic guest
orders (`020`), and UCP and ACP checkout are pilots or limited (`021`). WooCommerce named itself a
launch partner for Stripe's suite in December 2025, yet the Stripe extension page still calls
catalogue sync for agent discovery "coming soon" (`022`). WooCommerce's MCP integration is a
merchant-side developer preview (`023`).

**PayPal Store Sync.** PayPal's developer page gates Store Sync behind a request form and names Wix,
Commerce and Shopware as connectors (`024`). The June 2026 Hey Savi release told UK merchants to sign
up via PayPal.ai (`025`). On Wix, PayPal's agentic beta is limited to US stores selling in dollars
(`026`). No UK small merchant live on Store Sync was found.

**Wix.** Wix's 29 November 2026 post says structured data and a per-site MCP server are automatic,
with llms.txt and NLWeb on eligible sites (`028`), and that its Stripe integration is rolling out to
"eligible" merchants without naming countries (`027`). The post repeats that browser agents can read
any page, only less accurately.

**Squarespace (open question 5).** Squarespace's AI-crawler checkbox is unticked by default, and its
help page says this is to avoid losing traffic from chat answers (`029`,
[Squarespace help](https://support.squarespace.com/hc/en-us/articles/360022347072-Request-that-AI-models-exclude-your-site)).
The block list names training crawlers but not OAI-SearchBot, ChatGPT-User, PerplexityBot or Claude's
search and user agents (`030`), so even a site that ticks the box stays reachable by AI search.
Squarespace sells AI visibility monitoring paid in plan-dependent AI credits (`031`). Its help-centre
sitemap listed no article on MCP, agentic checkout or llms.txt (`032`); that is "not found", not
"does not exist".

**GoDaddy.** GoDaddy's 2026 announcements are about control and building: Cloudflare AI Crawl
Control in its hosting and its ANS agent-identity standard (`033`), APIs for AI coding agents and
the Airo AI Builder (`034`). No GoDaddy route that exposes small-business sites to shopping agents
was found; godaddy.com returned HTTP 403 to our client.

### 2. Booking and lead marketplaces

**Fresha (open question 4).** Fresha's 4 August 2026 release says ChatGPT and Claude recommend from
its "marketplace inventory" and hand users to Fresha's flow to book and pay; it mentions no partner
opt-in (`035`, [release via Yahoo Finance](https://finance.yahoo.com/technology/ai/articles/fresha-becomes-first-beauty-wellness-132700051.html)).
The partner terms are clearer: Fresha may publish partners' availability, business information,
services and prices on third-party apps via APIs, and a partner's only remedy is to ask Fresha (which
need not agree) to disconnect a platform, or to leave (`036`,
[partner terms](https://terms.fresha.com/partner-terms)). So exposure is a contractual default, and
opting out is at Fresha's discretion. Fresha's UK prices are £14.95 a month for a sole trader or
£9.95 per team member, plus a one-time 20% fee (minimum £4) on new marketplace clients (`037`,
[pricing](https://www.fresha.com/en-GB/pricing)). Whether AI-assistant bookings attract that fee is
not stated; the terms' rule on booking links suggests they probably do, which we record only as a
hypothesis (`038`). Fresha's terms of use bar crawlers and bots (`039`), so agents reach Fresha
businesses through its sanctioned integrations. Fresha also sells its own AI Concierge from £23.95
per location a month (`040`).

**Treatwell and Booksy (open question 5).** No Treatwell AI-assistant integration was found
(`clm-uk-smb-036` stands). Its UK price list charges 35% plus VAT on a new client's first marketplace
booking and 0% on bookings through the salon's own site, widget or Google "Book Now" button (`041`,
[Treatwell](https://www.treatwell.co.uk/partners/pricing/)); Connect includes booking on the salon's
Google Business Profile (`042`). Booksy UK costs £40 a month, includes Reserve with Google, and
charges 30% only on clients won while its optional Boost is on (`043`,
[Booksy](https://biz.booksy.com/en-gb/pricing)). Booksy's robots.txt names no AI agents (`044`).

**Bark, MyBuilder, Checkatrade and Rated People.** Bark sells leads through prepaid credits with no
commission (`045`); its llms.txt returned 404 and no agent integration was found. MyBuilder's pages
returned HTTP 403, so its features and prices are unverified. Rated People joined Checkatrade Group
in September 2026, closed its memberships and routes leads to Checkatrade (`046`,
[Rated People](https://www.ratedpeople.com/blog/rated-people-joins-checkatrade-group)). Checkatrade
offers a fixed lead plan priced by trade and area, or a free board where trades pay per lead (`047`).
Its ChatGPT app, reported on 20 April 2026, returns vetted trades or books fixed-price jobs inside
ChatGPT (`048`, [Insight DIY](https://www.insightdiy.co.uk/news/checkatrade-is-now-available-within-chatgpt/16343.htm)).
Checkatrade's own pages were blocked to us, so member opt-out and per-booking charges are unknown.
Rated People's robots.txt names AI crawlers but allows them with a crawl delay (`049`).

**Yell.** Yell now markets itself as a managed agency for visibility in Google, Maps and "AI search"
(`050`). No agent booking channel was found; this is AI visibility sold as a service.

**Restaurants and takeaways.** ChatGPT's reservation search uses OpenTable globally, but Resy and Yelp
only in North America (`014`), so OpenTable is the only ChatGPT booking route for UK restaurants.
Google AI Mode's UK restaurant partners include ResDiary (`clm-uk-smb-024`); ResDiary's robots.txt
has no AI rules (`053`). OpenTable's UK plan page timed out and ResDiary's pricing host did not
resolve, so restaurant-side costs are not recorded. Just Eat announced Alexa+ ordering across its
100,000 UK partner brands for 2026 (`051`); its WhatsApp ordering pilot was in the Netherlands and
Spain, not the UK (`052`). Just Eat's commission page returned HTTP 403.

### 3. Which listings feed which assistant (open question 2)

- **ChatGPT:** OpenAI names Microsoft and Shopify as search providers and says location may be shared
  with unnamed "trusted third-party providers" of nearby business listings (`013`,
  [OpenAI help](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt)). A local
  business is counted as "mentioned" whenever ChatGPT shows it, claimed or not (`012`). UK local
  businesses cannot claim a listing yet (`010`).
- **Gemini:** Google's Maps grounding feeds Gemini answers from Google Maps places, reviews and
  opening hours (`054`), so the Google Business Profile is the listing that matters. This is API
  documentation; the consumer app's path was not separately documented.
- **Copilot:** Microsoft named OpenTable and Tripadvisor among Copilot Actions launch partners
  (`055`). Bing Places' page rendered nothing readable, so Copilot's use of Bing Places data is not
  confirmed from a primary source here.
- **Apple:** Apple Business is free in over 200 countries and covers Maps and Siri (`056`).
- **Perplexity:** not resolved; Perplexity's hub returned HTTP 403.
- **Data providers' own signals:** Foursquare blocks GPTBot and ChatGPT-User from its whole site
  (`057`); Tripadvisor UK blocks training crawlers but leaves ChatGPT-User, OAI-SearchBot,
  PerplexityBot and Gemini-Deep-Research under its general rules (`058`). Yelp UK's robots.txt
  returned 403.

## Contradicting evidence

1. **Visibility without action.** ChatGPT shows local businesses whether or not they claim a profile
   (`012`); Shopify stores are in ChatGPT by default (`002`); Fresha, Checkatrade and OpenTable put
   their members in front of assistants without any step by the business (`035`, `036`, `048`,
   `014`). For many UK micro businesses, a marketplace or platform listing does the "opening" for
   them (`060`, a hypothesis). This weakens the claim that a business must act itself.
2. **Opting out is hard, which also cuts against "invisible".** Shopify says products may still
   appear via crawling after an opt-out (`003`); Squarespace's block list leaves AI search agents
   untouched (`030`). A business that does nothing is not invisible; it is visible on someone else's
   terms.
3. **The commerce side is not open to UK sellers yet.** Agent checkout in ChatGPT, Copilot and
   Google is US- or North-America-first (`059`), Link agent payments are US and Canada only
   (`019`), and ChatGPT local claiming is US-only (`010`). For a UK business in late 2026, being
   "open to agents" mostly means being readable, not transactable.
4. **No volume data.** WooCommerce cannot tell agent orders from direct traffic (`020`), and no
   marketplace published AI-assistant booking volumes. The commercial cost of being absent is not
   measured.

## Open questions

1. Who supplies ChatGPT's and Perplexity's UK local listings? OpenAI still does not say (`013`);
   Perplexity's pages were blocked. A controlled test (a new UK listing added to one provider at a
   time) would answer it.
2. Do Fresha, Checkatrade and OpenTable charge their normal new-client or per-cover fees on bookings
   that start in ChatGPT or Claude (`038`)? Can a Checkatrade member opt out of the ChatGPT app?
3. When does Shopify's ChatGPT channel accept UK-only sellers, and when does OpenAI let UK local
   businesses claim listings (`001`, `010`)?
4. Which AI agents accept GB sellers through Stripe's suite (`016`)?
5. MyBuilder, Just Eat commission, OpenTable UK and ResDiary pricing could not be read; Treatwell
   and Booksy show no agent integration, which should be rechecked.
6. Is Just Eat's Alexa+ ordering live in the UK (`051`)?

## Confidence

- **High** for platform eligibility rules, defaults and published prices (Shopify, OpenAI, Stripe,
  Squarespace, Fresha, Treatwell, Booksy, Bark): fetched from primary documentation on 30 November
  2026. These pages change often; Shopify's ChatGPT rule changed only a week earlier.
- **Medium** for vendor statements about what works (WooCommerce, Wix, GoDaddy, Fresha, Checkatrade,
  Just Eat): company claims, not observed in operation.
- **Low** for the listings-provider map beyond Google: OpenAI does not name its provider, and
  Perplexity, Yelp, Bing Places, MyBuilder, Checkatrade and Just Eat pages blocked or did not render.
- The web-search budget for this run was spent before this task began, so sources were reached by
  fetching known URLs, sitemaps and newsroom indexes. Recent announcements found only through search
  may be missing.
