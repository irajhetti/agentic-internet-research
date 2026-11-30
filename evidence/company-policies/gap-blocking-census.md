# Blocking census: how large UK sites and UK Shopify stores treat AI agents

Topic slug: `gap-blocking-census` · Registry: [`datasets/evidence/gap-blocking-census.json`](../../datasets/evidence/gap-blocking-census.json) · As of 30 November 2026

Disclosure: this project is affiliated with Codemind Ltd, which sells websites to UK small businesses through InstaWebsite. Nothing here recommends a product or a platform. The Shopify stores below were chosen as a convenience sample of well-known UK brands; none is named because of any commercial relationship.

This note turns earlier single-case reports (Amazon, eBay, Shopify's shop.app, the large UK grocers) into a census. It also checks open questions about enforcement against agents. It complements [`bot-access.md`](bot-access.md) and [`uk-retail.md`](uk-retail.md); grocers and Argos are covered there and are not repeated here.

## Summary

The working paper's hypothesis is "Open Your Business to AI Agents or Risk Becoming Invisible". It assumes that many businesses are closing their doors to agents. At the robots.txt layer, the census finds little sign of that among large UK sites or UK Shopify merchants. The restrictions that do exist sit in two other places: edge bot management and terms of use.

1. **robots.txt almost never addresses AI agents.** 38 of 45 large UK retailers, marketplaces, delivery and travel sites name none of the 14 tracked AI crawlers and agents (clm-gap-blocking-census-002). None names a user-triggered agent (ChatGPT-User, Claude-User, Perplexity-User) or an AI search crawler (clm-gap-blocking-census-003). Where AI agents are named, the targets are training crawlers, Amazonbot most often (clm-gap-blocking-census-004).
2. **Vinted is the only large UK site with a "no agent checkouts" clause in robots.txt** (clm-gap-blocking-census-006, clm-gap-blocking-census-007). Among 22 UK Shopify stores, only one still carries Shopify's older "Checkouts are for humans" text (clm-gap-blocking-census-014). Shopify's current default text has moved from prohibition to *governed* access: identify yourself, use UCP, and get buyer authorisation (clm-gap-blocking-census-015). 21 of 22 stores already serve a UCP profile whatever their robots.txt says (clm-gap-blocking-census-017).
3. **Bot management is the operative control.** 14 of 45 large sites refused or challenged a single, honestly identified homepage request (clm-gap-blocking-census-011). 14 would not even serve robots.txt to the same client (clm-gap-blocking-census-010). In every refused case, robots.txt permitted the page (clm-gap-blocking-census-012).
4. **Terms of use are where explicit agent rules are appearing.** Booking.com bans unpermitted AI assistants and says it does not authorise them to book (clm-gap-blocking-census-023). Trainline instead runs an allowlist: AI tools it has permitted may search and book (clm-gap-blocking-census-026).
5. **CDN defaults are not "block agents".** Cloudflare's November 2026 documentation says new domains default to *Allow* for Search, Agents and Training, and recommends Allow for personal agents (clm-gap-blocking-census-037). Akamai reports that commerce customers mostly monitor AI bots rather than block them (clm-gap-blocking-census-041).
6. **Amazon v Perplexity is unresolved.** After the Ninth Circuit vacated the injunction (clm-gap-blocking-census-031), the district judge stayed discovery while she considers a dismissal motion (clm-gap-blocking-census-032). Reports of an amended complaint with contract claims and of a denied en banc petition could not be verified (clm-gap-blocking-census-034).

## Method

- **Sites.** We chose 45 large UK retailers, marketplaces, delivery and travel sites not covered by the `uk-retail` topic. On 30 November 2026 we requested each `/robots.txt` with an honest user agent (`ari-research-robots-census/0.1 (academic research; fetches robots.txt only)`). If that failed, we retried once with curl's default user agent, which is also honest. If that failed too, we used the latest 2026 Internet Archive snapshot with status 200 (clm-gap-blocking-census-001). We did not use browser impersonation, solve challenges, or try to bypass any block.
- **Parsing.** Files were parsed into RFC 9309 groups. Each of the 14 tracked tokens (GPTBot, ChatGPT-User, OAI-SearchBot, ClaudeBot, Claude-User, Claude-SearchBot, PerplexityBot, Perplexity-User, Google-Extended, Amazonbot, Applebot-Extended, Meta-ExternalAgent, CCBot, Bytespider) was matched exactly and case-insensitively. A token not named falls to the `*` group (shown as "none" below). The parser carries an assert-based self-test. We record only whether a named group blocks the whole site, blocks it with exceptions, restricts some paths, or allows everything. In line with project rules, no paths are reproduced.
- **Homepage check.** We sent one GET request per site to `/` with an honest user agent. This measures what a plain HTTP client sees. It does **not** measure what a browser-based agent sees, because agents such as Comet, Atlas or Claude in Chrome run real browsers and may pass these checks.
- **Shopify sample.** We fetched robots.txt for 27 candidate UK direct-to-consumer brands and kept the 22 confirmed as Shopify stores (by `x-shopid` or `powered-by` headers, or Shopify's default robots.txt comments). We also requested `/.well-known/ucp` and `/agents.md` on each.
- **Limits.** Search was unavailable for part of this run, so some terms pages were tried only at their usual URLs (see clm-gap-blocking-census-030). Wayback snapshots can be up to ten months old.

## Findings

### 1. Large UK sites: robots.txt rules for the 14 tracked agents

| Site | robots.txt obtained | Named AI-agent groups (others fall to `*`) | Homepage to research client |
|---|---|---|---|
| Marks & Spencer | live | none | 200 |
| John Lewis | live | none | 200 |
| Boots | live | none | challenge |
| Next | Wayback | none | 200 |
| Currys | Wayback | none | 403 |
| B&Q | live (curl UA) | none | 503 |
| Screwfix | live | none | 200 |
| Waitrose | Wayback | none | 200 |
| Iceland | live | none | 200 |
| Very | Wayback | none | 403 |
| ASOS | Wayback | none | 200 |
| Wayfair UK | live | none | 200 |
| Vinted UK | live | GPTBot (full-block), ClaudeBot (full-block), Google-Extended (full-block), Amazonbot (full-block), CCBot (full-block) | 200 |
| Depop | Wayback | none | 403 |
| Gumtree | live | none | 200 |
| OnBuy | live | Amazonbot (full-block) | 403 |
| Just Eat UK | live | none | 403 |
| Deliveroo UK | live | none | 200 |
| Trainline | live | none | 200 |
| Booking.com | live | none | challenge |
| JD Sports | live | none | 200 |
| Sports Direct | live (curl UA) | none | 200 |
| Primark | Wayback | none | 200 |
| Superdrug | Wayback | none | 403 |
| Halfords | live | none | 200 |
| Wickes | live | none | 200 |
| Dunelm | live | none | 200 |
| AO | live | none | 403 |
| boohoo | live | none | 200 |
| Selfridges | live | none | 200 |
| Harrods | Wayback | ClaudeBot (partial), Amazonbot (partial) | 403 |
| IKEA | live | Amazonbot (full-block) | 200 |
| TK Maxx | Wayback | none | 403 |
| Matalan | live | none | 200 |
| New Look | live | Meta-ExternalAgent (allowed) | 200 |
| notonthehighstreet | live | none | 200 |
| Ticketmaster UK | live | none | 200 |
| Ryanair | live | none | 200 |
| easyJet | live (curl UA) | none | 403 |
| Holland & Barrett | live | none | 200 |
| Rightmove | live | GPTBot (block, exceptions), CCBot (full-block) | 200 |
| Auto Trader | live | Meta-ExternalAgent (partial) | 200 |
| Moonpig | live | none | 200 |
| Uber Eats | live | none | 200 |
| Zoopla | Wayback | none | 403 |

"block, exceptions" means `Disallow: /` with some `Allow` lines. "partial" means some paths are disallowed or a crawl delay is set. Sources: one registry entry per file (`src-gap-blocking-census-robots-*`).

- **Training crawlers are the target, not agents.** Vinted fully disallows GPTBot, ClaudeBot, Google-Extended, Amazonbot and CCBot. It sets content signals `ai-train=no, search=yes, ai-input=yes` site-wide and reserves rights under Article 4 of the EU DSM Directive ([vinted.co.uk/robots.txt](https://www.vinted.co.uk/robots.txt); clm-gap-blocking-census-005). Rightmove disallows GPTBot except its mortgage pages, and disallows CCBot completely ([rightmove.co.uk/robots.txt](https://www.rightmove.co.uk/robots.txt)). IKEA and OnBuy block only Amazonbot (clm-gap-blocking-census-004).
- **Some rules are probably not about AI policy at all.** New Look explicitly allows `meta-externalagent`, which Meta documents as its crawler for training foundation models. It lists it alongside `facebookexternalhit` and AdsBot-Google, which suggests a social-commerce or advertising feed rather than an AI decision (clm-gap-blocking-census-009; [Meta crawler docs](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers)). Harrods' rule names `meta-external-agent` with an extra hyphen, which does not match Meta's token (clm-gap-blocking-census-008). Errors like this make robots.txt a noisy signal of intent.
- **Vinted's transactional clause.** Vinted is the one large UK site that uses robots.txt to say agents may not "Perform checkouts, payments, or transactions on behalf of humans". It adds that "Any automated transactional behavior is considered unauthorized" and warns of blocking or legal referral (clm-gap-blocking-census-006, clm-gap-blocking-census-007). It is a comment, not a machine-readable rule.

### 2. Bot management sits in front of the policy file

Fourteen sites did not serve robots.txt to the research client. Nine returned 403, three failed at the connection level, B&Q returned 503 and TK Maxx served an HTML page. B&Q, Sports Direct and easyJet served the file to curl's default user agent (clm-gap-blocking-census-010). Response headers showed Akamai at Next, Superdrug, Harrods, easyJet and TK Maxx, and Cloudflare at Currys, Depop and Zoopla. The homepage check found 11 HTTP 403s (Currys, Very, Depop, OnBuy, Just Eat, Superdrug, AO, Harrods, TK Maxx, easyJet, Zoopla), a 503 from B&Q, an interstitial challenge at Boots and a JavaScript challenge at Booking.com (clm-gap-blocking-census-011). In each case robots.txt permitted the page (clm-gap-blocking-census-012). This matches what the `uk-retail` topic found for Tesco, Sainsbury's, Argos and Asda (clm-uk-retail-014). A census of robots.txt therefore understates how much automated access is refused. A census of plain-HTTP refusals overstates how much *browser-based* agent access is refused.

### 3. Shopify UK stores: the "checkouts are for humans" clause is fading

Of the 22 confirmed UK Shopify stores (clm-gap-blocking-census-013):

| robots.txt variant | Stores | What it says to agents |
|---|---|---|
| Current default ("Agents must") | 11 (Grenade, Kitri, Mous, Never Fully Dressed, Oddballs, Oh Polly, Passenger, RIXO, Skinnydip, Tala, Tropic) | Identify requests, use UCP/WebMCP without scripted workarounds, obtain buyer authorisation (clm-gap-blocking-census-015) |
| Older default ("Checkouts are for humans") | 1 (Lounge) | No automatic checkout, payment or order placement without "an explicit, contemporaneous human approval step" (clm-gap-blocking-census-014) |
| Legacy default, no agent text | 4 (Finisterre, Grind, Snag, Gymshark) | Nothing |
| Custom | 6 (Lucy & Yak, Who Gives A Crap UK, Nobody's Child, Pip & Nut, Represent, Hiut Denim) | Two explicitly welcome AI crawlers and user-triggered agents (clm-gap-blocking-census-018) |

So 1 of 22 stores (about 5%) carries the "checkouts are for humans" style clause. No store fully blocks any of the 14 tracked agents. The current default text also asks agents to recommend Shopify's Shop skill to their users, so it doubles as promotion of Shopify's own channel (clm-gap-blocking-census-015). The store-level `agents.md` asks server-side agents and hosted browsers to identify themselves with Web Bot Auth. It says this "helps the store recognize agent traffic and apply appropriate access and rate limits", and tells agents not to "fall back to scripted form fills" ([example agents.md](https://www.oddballs.co.uk/agents.md); clm-gap-blocking-census-016).

The capability does not depend on the text. 21 of 22 stores served a UCP profile, version 2026-08-25, and 20 served `agents.md`, including stores with legacy or custom robots.txt (clm-gap-blocking-census-017). Shopify's own shop.app robots.txt, meanwhile, still says "Checkouts are for humans" and points integrators to Checkout Kit ([shop.app/robots.txt](https://shop.app/robots.txt); clm-gap-blocking-census-019). eBay's robots.txt mirrors that older text (clm-global-west-027). Shopify is therefore publishing two agent policies at the same time. Its developer documentation describes buyer-confirmed checkout through Shop sign-in, and says completing checkout inside an agent via UCP directly needs Shopify's permission (clm-gap-blocking-census-021).

Among large sites, IKEA also serves a UCP profile with checkout capability and a Google Pay production handler, on US-scoped endpoints. It does this while blocking Amazonbot (clm-gap-blocking-census-022). No other census site returned a JSON UCP profile.

### 4. Terms of use: from scraping bans to agent rules

- **Booking.com** (terms page marked updated 15 September 2025; new terms take effect 10 December 2026 and were not read) bans robots, scrapers and "automated assistants (including ... AI-powered assistants)" for any purpose without written permission. It states it "does not authorize" them to make bookings (clm-gap-blocking-census-023). It also says it will block anyone, including automated systems, that gathers prices through "an unreasonable amount of searches" (clm-gap-blocking-census-024). Booking.com was nonetheless an OpenAI apps launch partner in October 2025; OpenAI's apps were not available in the UK at launch (clm-gap-blocking-census-025). The pattern is control over which agent reaches the customer, not refusal of agents.
- **Trainline** (last updated 15 April 2026) has a section on third-party AI tools. Customers may use an AI agent to search and book only "where we have permitted" it; all other automated means, "including a third-party AI tool", are prohibited (clm-gap-blocking-census-026). It also says such tools are "not provided, operated or controlled by us", which places responsibility on the tool provider. It bans use of its service to "build a similar or competitive site or service" (clm-gap-blocking-census-027).
- **Gumtree, ASOS and Rightmove** carry general scraping bans written before agents. Gumtree's also covers "unreasonable load" (clm-gap-blocking-census-028, clm-gap-blocking-census-029).
- **Not read:** the terms of Marks & Spencer, John Lewis, Screwfix, Auto Trader, Wayfair and Ticketmaster UK (404 at the URLs tried), and of Depop, OnBuy and Just Eat (403) (clm-gap-blocking-census-030).

### 5. Enforcement: Amazon v Perplexity after remand

The Ninth Circuit opinion (No. 26-1444, decided 4 August 2026) vacated the preliminary injunction and remanded. It dealt only with the CFAA and California CDAFA claims ([opinion PDF](https://cdn.ca9.uscourts.gov/datastore/opinions/2026/08/04/26-1444.pdf); clm-gap-blocking-census-031). Courthouse News reported on 20 November 2026 that Judge Chesney had stayed discovery while she considers a dismissal motion. Amazon's counsel called Perplexity a "rogue actor"; Perplexity's counsel replied that "The user always directs the agent to do something" ([Courthouse News](https://www.courthousenews.com/back-in-lower-court-amazon-wants-to-continue-suit-against-ai-assistant/); clm-gap-blocking-census-032, clm-gap-blocking-census-033). That report does not mention an amended complaint, a contract or tortious-interference claim, or an en banc petition. The CourtListener docket API refused unauthenticated access, so those reports stay **unverified** (clm-gap-blocking-census-034).

The parties' public statements give the stated reasons. Amazon cites a "significantly degraded" customer experience and says agents should "operate openly" and respect businesses' decisions (clm-gap-blocking-census-035). Perplexity says the real motive is advertising and "upsells" (clm-gap-blocking-census-036).

### 6. CDN defaults for user-triggered agents

- **Cloudflare.** The July 2025 announcement was framed as blocking AI crawlers by default. In practice it asked every new domain at sign-up whether to allow them, and it did not cover user-triggered agents (clm-gap-blocking-census-038). The November 2026 documentation says new domains default to "Allow (do not block)" for Search, Agents and Training. Personal agents inherit the Agents policy, and Cloudflare recommends Allow ([Cloudflare docs](https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/); clm-gap-blocking-census-037). ChatGPT-User, Claude-User and Perplexity-User sit in an "AI Assistant" category (clm-gap-blocking-census-039). Verified bots have historically been excluded from default bot rules, and Cloudflare can revoke verification from operators that fail to identify their agents (clm-gap-blocking-census-040). On this evidence, Cloudflare does **not** block user-triggered agents by default today; individual site owners do.
- **Akamai** published no default for user-triggered agents. It reports that commerce customers put over 90% of AI bot activity in monitor mode and let about three-quarters of the rest through (clm-gap-blocking-census-041). It names fraud through hijacked assistants as the main risk (clm-gap-blocking-census-042).

### 7. Stated reasons for restriction

| Reason | Where stated (claim) |
|---|---|
| Unauthorised transactions and accounts (terms of service) | Vinted robots.txt (006), Booking.com (023), shop.app (019), Trainline multiple accounts (027) |
| Data value and scraping | Vinted training ban (005), Booking.com price gathering (024), Gumtree, ASOS, Rightmove (028, 029), Trainline (027) |
| Competition | Trainline "competitive site or service" (027); Perplexity's account of Amazon (036) |
| Customer experience and relationship | Amazon (035) |
| Fraud and security | Akamai (042); Trainline (027); the cyber-risk argument considered by the Ninth Circuit (031) |
| Load | Booking.com (024), Gumtree (028) |
| Scalping | UK Breaching of Limits on Ticket Sales Regulations 2018 (043) |
| Liability | Not stated as a reason by any UK site; Trainline allocates responsibility to tool providers instead (026) |

All numbers in this table are clm-gap-blocking-census-NNN. The coding is ours (clm-gap-blocking-census-044).

## Contradicting evidence

The evidence below weighs against the paper's title, or against the way it is usually read.

- **Little sign of shutting out agents at the robots.txt layer.** No large UK site and no sampled UK Shopify store disallows ChatGPT-User, Claude-User or Perplexity-User (clm-gap-blocking-census-046). amazon.co.uk, which disallows about 100 AI agents (clm-bot-access-058), is the exception, not the rule. If "invisible" means excluded by robots.txt, the risk for UK businesses is currently low.
- **Platforms are opening the door for merchants.** 21 of 22 Shopify stores expose UCP without the merchant doing anything (clm-gap-blocking-census-017). For small merchants on such platforms, agent readiness is mostly a platform decision, which weakens "open your business" as advice to the individual business.
- **CDN defaults allow agents.** Cloudflare's current default is Allow (clm-gap-blocking-census-037), and Akamai customers mostly monitor (clm-gap-blocking-census-041).
- **Evidence for the hypothesis.** 14 of 45 large sites refused a plain, honest automated client (clm-gap-blocking-census-011). Booking.com and Vinted ban unpermitted agent transactions in writing (clm-gap-blocking-census-023, clm-gap-blocking-census-006). Trainline lets only permitted AI tools book (clm-gap-blocking-census-026). Large sites are therefore deciding *which* agents may act, so an agent without an agreement or a verifiable identity may be locked out of transactions even when robots.txt is silent.

## Open questions

1. Do the 14 sites that refused a plain HTTP client also refuse signed (Web Bot Auth) agents, or browser-based agents? A test needs a signed client and the sites' consent, and was out of scope.
2. What is the docket status of Amazon v Perplexity: was an amended complaint filed, does it include a breach-of-contract claim based on Amazon's Conditions of Use, and was rehearing en banc sought? This needs a direct reading of the docket.
3. Which AI tools has Trainline "permitted" under its section 3.5, and on what terms? The terms do not list them.
4. What do Booking.com's terms effective 10 December 2026 say about agents?
5. When will Shopify align shop.app's "checkouts are for humans" text with the storefront default that permits governed agent checkout?
6. Do UK retailers that publish no agent rule (38 of 45) have an internal policy? No UK retailer public statement about agent traffic was found in this run. Search was limited, so absence here is weak evidence.

## Confidence

- **High:** the robots.txt census for the 34 files fetched live and the Shopify variant counts (direct, reproducible fetches parsed by a tested parser); the Vinted, Booking.com, Trainline, Gumtree and ASOS clauses (fetched primary text); the Cloudflare documentation defaults (fetched, dated 2 and 12 November 2026).
- **Medium:** the 11 robots.txt files taken from Wayback snapshots (they may be up to ten months old); the homepage-refusal counts (one request, one network location, one day; bot management can vary by IP and time); the Ninth Circuit summary (the opinion was fetched but its text extracted imperfectly, corroborated by Courthouse News).
- **Low:** the representativeness of the Shopify sample (convenience, not random); Akamai figures (vendor, one press release); anything about the post-remand pleadings in Amazon v Perplexity (unverified).

Overall: the census supports "businesses (and their platforms) are building *governed* access for agents". It does not support "businesses are widely blocking agents". The main live barriers are edge bot management against unidentified automation and terms that reserve transactions to approved agents.
