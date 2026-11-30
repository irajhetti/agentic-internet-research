# UK small businesses and the agentic internet

**Topic slug:** `uk-smb` · **Registry:** [`datasets/evidence/uk-smb.json`](../../datasets/evidence/uk-smb.json) · **Company files:** [`codemind.json`](../../datasets/companies/codemind.json), [`instawebsite.json`](../../datasets/companies/instawebsite.json) · **As of:** 30 November 2026

> **Conflict of interest.** This project is affiliated with Codemind Ltd, which sells websites to UK small businesses under the InstaWebsite brand. The last part of this note reviews Codemind's and InstaWebsite's own public websites as a *disclosed self-assessment*. It is not a recommendation to buy anything, and no Codemind or InstaWebsite customer is named or was examined.

## Summary

The working paper's hypothesis is that businesses which do not open themselves to AI agents risk becoming invisible. For UK small businesses the evidence from this review supports a narrower version of that claim and contradicts a broader one.

- **Who we are talking about.** Almost all UK businesses are very small. At the start of 2025 there were 5.69 million private sector businesses; 75% had no employees and another 20% had 1 to 9 (`clm-uk-smb-001`, `002`, `004`). The 2026 release puts the total at 5.59 million, down 1.8% (`clm-uk-smb-005`).
- **Many still have no website, but the gap is closing.** DSIT's UK Business Data Survey found 68% of businesses had a website in 2024 and 78% in 2026. About a quarter of sole traders and a sixth of micro businesses still had none in 2026 (`clm-uk-smb-007`, `008`, `009`).
- **In the UK, agents reach local businesses mainly through intermediaries.** The agentic features announced as available to UK users in 2026 work through Google AI Mode restaurant booking via partners such as OpenTable and TheFork, ChatGPT reservations via OpenTable, Fresha's ChatGPT and Claude bookings, and Checkatrade's ChatGPT app. All of them go through a platform, not the business's own website (`clm-uk-smb-024`, `027`, `030`, `032`).
- **Several of the most agentic features are not in the UK yet.** Google's "Let Google call" and ChatGPT Wallet were US-only at the time of writing (`clm-uk-smb-021`, `028`).
- **Google says no special AI files or markup are needed** to appear in AI Overviews or AI Mode, and it recommends keeping Business Profile and Merchant Center data current (`clm-uk-smb-017`, `018`). This weakens claims that small businesses must buy "AI-ready" websites to stay visible.

**Bottom line:** the practical risk for a UK micro business in 2026 is less "my website is not agent-ready" and more "my details are missing, wrong or inconsistent in the listings and platforms agents read from." The hypothesis holds better at that level: agents can only find and book businesses whose data is in the places they look.

## Findings

### 1. The business population

The Department for Business and Trade's 2025 release (2 October 2025) counts 5,690,265 private sector businesses at the start of 2025. Of these, 4,272,535 had no employees, 1,150,875 were micro (1 to 9 employees), 220,085 small, 38,435 medium and 8,335 large (`clm-uk-smb-001`, `002`; <https://www.gov.uk/government/statistics/business-population-estimates-2025/business-population-estimates-for-the-uk-and-regions-2025-statistical-release>). SMEs were 99.85% of businesses, 60% of private sector employment and 51% of turnover (`clm-uk-smb-003`). Counting non-employers and micro businesses together gives about 95% of all businesses with fewer than 10 people (`clm-uk-smb-004`, derived).

The 2026 release (5 November 2026) estimates 5,586,835 businesses, down 104,000. The fall came from non-employers (down 3.7%); employing businesses rose 3.8% (`clm-uk-smb-005`, `006`; <https://www.gov.uk/government/statistics/business-population-estimates-2026/business-population-estimates-for-the-uk-and-regions-2026-statistical-release>).

**Implication.** Any "agent readiness" requirement that needs a developer, an API or ongoing technical work falls on a population that is mostly one-person businesses. Measures have to be cheap or free and work through tools these businesses already use.

### 2. Websites and digital adoption

DSIT's UK Business Data Survey is the best official source found on website ownership by size:

| Size band | Has a website, 2024 | Has a website, 2026 |
|---|---|---|
| Sole traders | 65% | 76% |
| Micro (1-9) | 74% | 84% |
| Small (10-49) | 93% | 92% |
| Medium (50-249) | 97% | 97% |
| Large (250+) | 99% | 99% |
| All businesses | 68% | 78% |

Sources: `clm-uk-smb-007`, `008`; <https://www.gov.uk/government/statistics/uk-business-data-survey-2024/uk-business-data-survey-2024>, <https://www.gov.uk/government/statistics/uk-business-data-survey-2026/uk-business-data-survey-2026>. The two waves use different samples, so the 10-point rise should be treated with some caution.

Most small businesses that have a website depend on someone else to run it. In 2026, 24% had their site run entirely by an external developer or platform and 29% used a mix of in-house and external help (`clm-uk-smb-010`). Agent-related features therefore reach most small businesses as **platform defaults** (Wix, Shopify, WordPress plugins, booking marketplaces), not as decisions the owner makes.

AI use is now common but shallow. UKBDS 2026 found 41% of businesses that handle digitised data used AI, but only 3% of sole-trader and 8% of micro AI users had a formal written AI policy (`clm-uk-smb-011`). ONS BICS found about 25% of businesses using some form of AI in late December 2025, and 44% among large firms (`clm-uk-smb-012`; <https://www.ons.gov.uk/businessindustryandtrade/business/businessservices/bulletins/businessinsightsandimpactontheukeconomy/8january2026>). The definitions differ, so the two figures should not be compared directly.

No current Lloyds Bank Business Digital Index was found: the old index URL now serves Lloyds' Consumer Digital Index page, which lists no business edition (`clm-uk-smb-013`). No FSB survey on AI or websites was found in this session.

### 3. How local discovery works in AI assistants

**Google.** Google's guidance says there are "no additional requirements" to appear in AI Overviews or AI Mode and no special schema or AI text files are needed. It recommends keeping Merchant Center and Business Profile information up to date (`clm-uk-smb-017`, `018`; <https://developers.google.com/search/docs/appearance/ai-features>). A Business Profile is free to add or claim (`clm-uk-smb-019`). Google's LocalBusiness structured data requires only `name` and `address` and recommends hours, telephone, URL, geo, price range, menu and cuisine (`clm-uk-smb-020`).

Google's agentic local features are split by country:

- **UK, available according to Google (company claim):** since 10 April 2026, AI Mode in the UK finds restaurant availability and shows a curated list with direct links to finalise the booking through partners such as TheFork, SevenRooms, ResDiary, Mozrest, Foodhub, Dojo, DesignMyNight and OpenTable (`clm-uk-smb-024`; <https://blog.google/company-news/inside-google/around-the-globe/google-europe/united-kingdom/ai-mode-restaurants-uk/>). The post does not say whether restaurants must do anything to take part.
- **US only:** "Let Google call" phones nearby shops to check stock, prices and deals for signed-in US users, excluding five states. It depends on the phone number on the Business Profile (`clm-uk-smb-021`, `022`; <https://support.google.com/googleshopping/answer/16742225?hl=en-GB>).
- **Automated calls to businesses:** Google may call, text or WhatsApp the number on a Business Profile to check details or handle bookings, waiting times, prices, stock and hours. Businesses can switch this off under Business Profile advanced settings (`clm-uk-smb-023`; <https://support.google.com/business/answer/16190256?hl=en-GB>). Google says this works "only in select regions and languages" and does not list the UK.

**ChatGPT.** OpenAI says ChatGPT may use an approximate IP-based location and may share location with unnamed third-party providers of "nearby business listings" (`clm-uk-smb-026`; <https://help.openai.com/en/articles/9237897-chatgpt-search>). OpenAI does not publish which listings providers it uses, so SEO-industry claims about Yelp, Foursquare, Mapbox or Bing as the source are **not verified** here. Since 10 August 2026 ChatGPT can book restaurants through OpenTable (global), Resy (US) and Yelp (US and Canada). For UK restaurants only OpenTable applies (`clm-uk-smb-027`; <https://help.openai.com/en/articles/6825453-chatgpt-release-notes>). ChatGPT Wallet, where an agent buys after the user approves, was rolling out only to US Pro subscribers from 13 November 2026 (`clm-uk-smb-028`).

**Apple.** Apple announced on 24 March 2026 that Apple Business, a free service, would be available from 14 April 2026 in the US and more than 200 other countries and regions, taking over Apple Business Connect's tools for managing how businesses appear in Apple Maps, Wallet and other apps (`clm-uk-smb-029`, company claim; <https://www.apple.com/newsroom/2026/03/introducing-apple-business-a-new-all-in-one-platform-for-businesses-of-all-sizes/>). Apple's announcement names Siri as a way to reach local customers but does not say how listings feed Siri answers.

**Consumer behaviour.** In BrightLocal's 2026 survey, use of ChatGPT and other generative AI for local recommendations rose from 6% to 45%. Google's share as a review source fell from 83% to 71%, and 40% of consumers said they trust AI recommendations (`clm-uk-smb-014`, `015`, `016`; <https://www.brightlocal.com/research/local-consumer-review-survey/>). This is a **US** sample of 1,002 adults; no equivalent UK figure was found.

### 4. Booking, ordering and trades platforms

| Platform | Agent channel found (status) | robots.txt toward AI agents | Terms on automated access |
|---|---|---|---|
| Fresha (salons) | ChatGPT and Claude bookings via a public MCP server, announced 4 Aug 2026 (company claim) [030] | No AI-specific groups [031] | Not retrieved |
| Treatwell (salons) | None found [036] | Explicit `Allow` for GPTBot, ChatGPT-User, ClaudeBot, PerplexityBot, Google-Extended, CCBot [034] | Prohibits automated extraction without a written licence [035] |
| OpenTable (restaurants) | Booking partner in Google AI Mode UK and ChatGPT [024, 027] | Not retrieved (timed out) | Not retrieved |
| Just Eat (takeaway) | In-app voice assistant only, UK first, Jan 2026 [037] | No AI-specific rules [038] | Not retrieved (403) |
| Deliveroo (takeaway) | Partner APIs documented (Order, Menu, Site and others) [039]; no consumer-agent channel found | No AI-specific rules [038] | Credit and offer terms bar "automated means" [058] |
| Checkatrade (trades) | ChatGPT app with fixed-price booking for simple jobs, reported 20 Apr 2026, company claim [032] | Named AI crawlers get a crawl delay and extra disallowed sections (reviews, booking, checkout); Bytespider blocked [033] | Not retrieved (bot protection) |
| MyBuilder, Bark (trades) | None found | No AI-specific rules [040] | Not retrieved / no clause found |

Bracketed numbers are `clm-uk-smb-NNN`. Two patterns stand out. First, **platforms with an official agent channel still limit general crawling**: Checkatrade opened a ChatGPT app while limiting AI crawlers to parts of its site (`clm-uk-smb-032`, `033`). Second, **crawler permission and contract terms can pull in different directions**: Treatwell's robots.txt welcomes AI crawlers, while its terms ban automated data extraction without a licence (`clm-uk-smb-034`, `035`). For a salon or tradesperson listed on these platforms, whether an agent can book them is decided by the platform, not by the business.

### 5. Website platforms used by small businesses

- **Wix** says every site includes a site MCP server for agents to query products, business details, posts and services, plus llms.txt and NLWeb on eligible sites (`clm-uk-smb-041`; <https://www.wix.com/blog/agentic-commerce-on-wix>). Another Wix page says llms.txt is automatic only on premium eCommerce plans, with wider rollout planned (`clm-uk-smb-042`). Eligibility is therefore unclear. Wix's own AI Search Lab says more research is needed on whether llms.txt feeds AI answers (`clm-uk-smb-043`).
- **Shopify** Agentic Storefronts connect merchants to ChatGPT, Copilot, Google AI Mode and Gemini from Shopify Admin, with products discoverable in ChatGPT by default (`clm-uk-smb-045`; <https://www.shopify.com/news/agentic-commerce-momentum>). UK availability was not stated.
- **WordPress** has an official, pre-1.0 MCP Adapter that exposes Abilities API abilities as MCP tools, private by default (`clm-uk-smb-044`; <https://github.com/WordPress/mcp-adapter>). It needs a developer to configure it.
- **Squarespace**: no primary source was retrieved (`clm-uk-smb-046`). Its status is unknown, not absent.

### 6. Disclosed self-assessment: Codemind and InstaWebsite

Both sites were fetched on 30 November 2026: homepage, robots.txt, llms.txt, sitemap, JSON-LD, response headers and terms.

**Codemind (codemind.uk)**, strengths:
- llms.txt and llms-full.txt; Markdown served on `Accept: text/markdown`; a `content-signal` header (`ai-train=no, search=yes, ai-input=yes`) (`clm-uk-smb-047`).
- Organization JSON-LD with legal name, Companies House number, locality and `sameAs` to the Companies House record (`clm-uk-smb-048`).
- A robots.txt that allows the site to all user agents apart from two path prefixes, and a 34-URL sitemap (`clm-uk-smb-049`).

Codemind, improvements:
1. State the same AI preferences in robots.txt as well as in the header, because many crawlers read only robots.txt.
2. Add a short section to the terms of use on automated and agent access, for example whether agents may submit the contact form for a person.
3. robots.txt discloses non-public paths. Remove them and rely on authentication instead.

**InstaWebsite (instawebsite.co.uk)**, strengths:
- robots.txt explicitly allows GPTBot, ClaudeBot, PerplexityBot, Amazonbot and CCBot (`clm-uk-smb-050`).
- llms.txt, a 558-URL sitemap, and homepage JSON-LD that includes a GBP 19.99 Offer (`clm-uk-smb-051`).
- The key facts are in the server-rendered HTML.

InstaWebsite, improvements:
1. `/.well-known/ai-plugin.json` declares an OpenAPI API but points to a schema.org ItemList (`clm-uk-smb-052`). Fix or remove the manifest; this ChatGPT-plugin format has no current consumer that this review could confirm.
2. Remove the WebSite `SearchAction`. Google stopped showing sitelinks search boxes in November 2024 (`clm-uk-smb-053`).
3. The "Agent-Ready Websites" page claims "API-ready booking endpoints", but no MCP manifest, OpenAPI description or booking endpoint was found on instawebsite.co.uk itself (`clm-uk-smb-054`). Either publish such an endpoint with documentation or soften the claim.
4. Add Markdown content negotiation and a content-signal policy, and add a terms clause on agent access (`clm-uk-smb-055`).
5. robots.txt lists many non-public paths. Remove them and rely on authentication.
6. The JSON page-summary endpoint covers 49 pages against 558 in the sitemap. Either keep it complete or say it is a selection.

**For customers' sites** (the general recommendations below apply to them too). The evidence suggests that for a small local business a matching Google Business Profile, Apple Business and Bing listing, plus correct LocalBusiness markup, matters more than llms.txt or plugin manifests (`clm-uk-smb-017`, `019`, `020`, `029`). A provider claiming "agent-ready" sites should be able to show which agent can actually find or book a customer, and through which channel.

### 7. Practical, affordable recommendations

These are free or nearly free unless stated, and are ordered by likely effect.

**All sectors**
1. Claim and complete a Google Business Profile: hours (including holidays), phone, services or menu, photos, booking link. It is free (`clm-uk-smb-019`). Decide on purpose whether to leave Google's automated calls switched on (`clm-uk-smb-023`).
2. Claim Apple Business (free) and keep name, address, phone and hours identical across Google, Apple, Bing and the main directories (`clm-uk-smb-029`).
3. On the website, put prices, service area, hours and contact details in plain text, and add LocalBusiness JSON-LD that matches the visible text (`clm-uk-smb-017`, `020`).
4. Do not block search and AI-user crawlers by accident. Check robots.txt or the platform's AI-crawler setting.
5. Do not pay extra for llms.txt alone. Google says it is not needed, and evidence that it changes answers is thin (`clm-uk-smb-017`, `043`).

**Restaurants.** Use a reservation system that is one of Google AI Mode's UK partners, or OpenTable if ChatGPT bookings matter (`clm-uk-smb-024`, `027`). Publish the menu as text, not only as a PDF or image.

**Salons and clinics.** Being on a marketplace with an agent channel (Fresha, according to its own claim) currently gives the most direct route to agent bookings (`clm-uk-smb-030`). Weigh commission and dependency against that, and keep a direct booking link on the Business Profile.

**Tradespeople.** Checkatrade's ChatGPT app is the only UK trades agent channel found (`clm-uk-smb-032`). Membership costs were not researched. List services with clear fixed prices where possible, because agents can quote and book fixed-price jobs more easily.

**Shops.** For product discovery, platform channels such as Shopify Agentic Storefronts or Wix's agentic commerce features do the work (`clm-uk-smb-041`, `045`). Keep stock and prices in Merchant Center current (`clm-uk-smb-018`).

**Professional services.** Publish clear service descriptions, fees or fee ranges and contact routes as text. Organization markup with a Companies House number is a cheap way to strengthen identity (`clm-uk-smb-048`).

## Contradicting evidence

- **Google says no AI-specific work is required** for its AI features (`clm-uk-smb-017`). This contradicts the strong form of the hypothesis, that businesses must build something new for agents.
- **Website ownership is rising without an agent push.** Website ownership rose from 68% to 78% between 2024 and 2026 (`clm-uk-smb-007`, `008`). Small businesses are becoming more visible through conventional means.
- **The UK lags.** The most agentic features (Google calling shops, ChatGPT Wallet) were US-only (`clm-uk-smb-021`, `028`), so UK invisibility risk from agents is currently lower than US-centred commentary suggests.
- **Intermediaries absorb the burden.** Agent bookings in the UK run through OpenTable, Fresha, Checkatrade and Google's partners (`clm-uk-smb-056`, hypothesis). A business can be agent-bookable without its own site doing anything, and a perfectly "agent-ready" site can still be passed over if the business is not on those platforms.
- **Trust in AI recommendations is far from universal.** In the US, 32% of consumers do not trust AI recommendations (`clm-uk-smb-016`).
- **Platforms restrict as well as open.** Checkatrade limits AI crawlers and Treatwell's terms ban automated extraction (`clm-uk-smb-033`, `035`). Openness is selective and controlled by the platform.

## Open questions

1. What share of UK local-intent queries in ChatGPT, Gemini and AI Mode end in a business contact or booking? No UK measurement was found.
2. Which listings providers does ChatGPT use for UK businesses? OpenAI does not say (`clm-uk-smb-026`).
3. When, if ever, will "Let Google call" and Google's automated booking calls reach the UK (`clm-uk-smb-021`, `023`)?
4. Are all Fresha partner businesses exposed through its MCP server by default, or do they opt in (`clm-uk-smb-030`)?
5. Squarespace, Treatwell, Bark and MyBuilder agent features: unknown in this session (`clm-uk-smb-036`, `046`).
6. What do the agent channels cost small businesses (commission, membership, credits)? Not researched.
7. Does llms.txt measurably change AI answers for local businesses? Wix's own lab says this is unresolved (`clm-uk-smb-043`).
8. A UK replication of BrightLocal's AI-recommendation question would close a major gap (`clm-uk-smb-014`).

## Confidence

- **High:** business population counts, website ownership by size, Google's statement on AI features, and the UK and US availability of the Google and OpenAI features (primary government and company documentation, fetched).
- **Medium:** platform agent channels. Fresha's launch is a company claim. The Checkatrade ChatGPT app is known only from a Checkatrade announcement republished by trade press, because Checkatrade's own pages were blocked by bot protection and were not bypassed. Wix's llms.txt eligibility is internally inconsistent.
- **Low:** consumer behaviour in the UK (only US data found), and ChatGPT's local data sources.
- **Self-assessment:** what is on Codemind's and InstaWebsite's public sites was observed directly. Whether InstaWebsite customer sites have booking endpoints was deliberately not checked.
- **Limits of this session:** the shared web-search budget ran out partway through, so Squarespace, Treatwell APIs, FSB surveys and the Lloyds index were not covered. OpenTable's robots.txt timed out, and Checkatrade and Just Eat terms pages returned 403.
