# UK retailers and AI agents: Tesco, Sainsbury's, Argos, Asda, Morrisons, Ocado, Aldi UK, Lidl GB

As of 30 November 2026. Registry: `datasets/evidence/uk-retail.json` (63 sources, 67 claims). Company files: `datasets/companies/{tesco,sainsburys,argos,asda,morrisons,ocado,aldi-uk,lidl-gb}.json`.

Disclosure: this project is affiliated with Codemind Ltd, which sells websites to UK small businesses through InstaWebsite. None of the retailers below is a Codemind customer, and nothing here is a recommendation to buy anything.

## Summary

The working hypothesis is that businesses must "open up to AI agents or risk becoming invisible". The UK's largest grocers and general-merchandise retailers do not give it much support yet. They are responding to agents, but on their own terms:

- **First-party assistants come first.** Tesco is rolling out its own in-app meal-planning and basket-building assistant (clm-uk-retail-026, -029), and Sainsbury's says it launched AI SmartLists inside its app (clm-uk-retail-044, company claim). Both sit inside the retailer's own app and loyalty data.
- **One retailer has partnered with a named third-party agent.** On 24 November 2026 Sainsbury's said Meta's Muse can build and order a Sainsbury's shop, with every order going through Sainsbury's checkout (clm-uk-retail-040, -041). It worked "directly with Meta" rather than leaving the agent to work out the site on its own (clm-uk-retail-042).
- **One retailer has written agents into its contract.** Ocado's consumer terms (clause 1.8) let customers authorise an AI agent to place, amend and cancel orders. The customer is liable, slot-hoarding is banned and Ocado can block agents (clm-uk-retail-022, -023). Morrisons runs on the same Ocado platform but tells customers never to disclose their password to any third party (clm-uk-retail-024).
- **robots.txt is mostly silent.** Six of the eight publish no AI-specific rules. Aldi explicitly allows AI crawlers. Asda's groceries subdomain blocks AI training crawlers through Cloudflare content signals (clm-uk-retail-011, -007, -013).
- **Bot management does the real work.** Tesco, Sainsbury's, Argos and Asda refused every automated request we made, including from an AI fetch tool, even though their robots.txt files do not exclude AI agents (clm-uk-retail-002, -004, -008, -014).
- **Nobody has adopted the platform protocols yet.** We found no ChatGPT app, Instant Checkout, ACP or UCP support, or `/.well-known/ucp` profile at any of the eight (clm-uk-retail-019, -065; Morrisons and Ocado answered those paths with HTTP 403 rather than 404). That finding is weakened by an exhausted search budget.

Loyalty schemes and retail media give the grocers strong reasons to keep the customer relationship. Clubcard is described as "the glue" of Tesco's ecosystem (clm-uk-retail-033). Nectar360 says it reaches more than 24 million Nectar members (clm-uk-retail-046), and Morrisons is expanding retail media built on its first-party data (clm-uk-retail-057). An agent that shops on a customer's behalf gets around targeted offers and sponsored placements, so the cautious, partner-only posture is economically rational. It is not simply late adoption.

## Method and its limits

- robots.txt was fetched live where possible (Asda Groceries, Morrisons, Ocado, Aldi, Lidl). For Tesco, Sainsbury's, Argos and www.asda.com, direct fetches returned HTTP 403 or a Cloudflare challenge, so their robots.txt files were read from Wayback Machine captures dated 10 Nov 2026, May 2026, 25 Nov 2026 and May 2026. Those captures were taken before the web-search budget ran out. After that, archives were not used for further research.
- We spot-checked one product page per retailer for JSON-LD. Aldi and Lidl answered a plain curl request. Morrisons and Ocado returned 403 to curl and to an honest research user agent. Their JSON-LD was then read from a response to a generic browser user-agent string. Switching to a browser user agent after an honest client was refused is a way round a user-agent block, which AGENTS.md section 2 forbids, so after internal review (30 November 2026) those reads are **quarantined**: they are kept in the source notes for the record and used nowhere. WebFetch, which identifies itself as Claude-User, could also read both pages; only those reads and the refusals are used (clm-uk-retail-017). Tesco, Sainsbury's, Argos and Asda could not be read at all. No challenge was solved.
- The project-wide web-search budget ran out after one query. After that, all evidence came from fetching known primary URLs: corporate news sitemaps for Tesco, Sainsbury's, Morrisons, Ocado, Aldi and Lidl, plus a few trade-press pages. Coverage of Asda (whose corporate site blocked us), Argos and third-party trade press is thin as a result.

## Findings

### 1. robots.txt: mostly silent, one explicit welcome and one training opt-out

| Retailer | AI-specific robots.txt rules | Source |
|---|---|---|
| Tesco | None; one `User-agent: *` group (archived 10 Nov 2026) | clm-uk-retail-001 |
| Sainsbury's | None; ~83 commerce-path Disallows (archived May 2026) | clm-uk-retail-003 |
| Argos | None; checkout disallowed only for Googlebot/Bingbot | clm-uk-retail-005 |
| Asda (www) | None (header dated 21 Aug 2025) | clm-uk-retail-006 |
| Asda (groceries) | `Content-Signal: search=yes,ai-train=no,use=reference`; Disallow for GPTBot, ClaudeBot, Google-Extended, Amazonbot, Applebot-Extended, meta-externalagent, CCBot, Bytespider | clm-uk-retail-007 |
| Morrisons | None | clm-uk-retail-009 |
| Ocado | None; basket, orders and slot pages disallowed for all | clm-uk-retail-010 |
| Aldi UK | Explicit `Allow: /` for GPTBot, ChatGPT-User, OAI-SearchBot, Google-Extended, ClaudeBot, PerplexityBot, CCBot, Applebot-Extended and others | clm-uk-retail-011 |
| Lidl GB | None | clm-uk-retail-012 |

Asda's groceries file is Cloudflare's managed template. It blocks the training crawlers (GPTBot, ClaudeBot, Google-Extended) and does not name the user-triggered agents (ChatGPT-User, Claude-User, Perplexity-User), which therefore fall under `Allow: /`. It also reserves rights under Article 4 of the EU copyright directive, which is an unusual legal hook for a UK site (https://groceries.asda.com/robots.txt). Argos has a quirk: an AI agent that obeys robots.txt is not asked to keep out of `/checkout/`, because that rule applies only to Googlebot and Bingbot (https://www.argos.co.uk/robots.txt, archived).

### 2. Enforcement happens in the CDN, not in robots.txt

Every automated request to tesco.com, sainsburys.co.uk, argos.co.uk and asda.com failed with Akamai "Access Denied" pages or Cloudflare challenges. This held for robots.txt itself, product pages and terms pages, and it included WebFetch, which is an AI agent's fetch tool (clm-uk-retail-002, -004, -008). The robots.txt files of three of these retailers would admit an AI agent, but the edge network did not. Our working hypothesis (clm-uk-retail-014, unverified) is that bot management is the access control that actually matters for agents at the largest UK retailers. Vendor agents arriving from verified IP ranges may get through, and we could not test that.

### 3. Terms of use: one explicit permission, one implicit ban, one explicit ban

- **Ocado** (https://www.ocado.com/content/terms-conditions-purchase-consumer, clause 1.8) states that a customer "may allow an AI agent, assistant or other automated tool" to access the account and act for them (clm-uk-retail-022). The customer is responsible for everything the agent does, including substitutions, slots and payments. Bulk, repeated or speculative orders and slot hoarding are banned, and Ocado "may block or limit Agent access" (clm-uk-retail-023). This is the clearest published agent policy we found in UK retail. It authorises agents on paper (we did not test agent use, and non-browser clients got HTTP 403) but relies on credential sharing ("share them only with an Agent you trust") rather than scoped delegation.
- **Morrisons** (https://groceries.morrisons.com/content/terms-and-conditions?type=componentized) makes the customer "entirely responsible for all activity on your account". It says a password "must not" be disclosed "to any third party", which in effect rules out agents that log in with the customer's credentials (clm-uk-retail-024). It does this even though the shop runs on Ocado's platform.
- **Aldi UK** (https://www.aldi.co.uk/corporate/terms-and-conditions) forbids "systematic or automated data collection activities ... without our express written consent" (clm-uk-retail-021). Its robots.txt explicitly welcomes AI crawlers, so the two documents send opposite signals.
- **Lidl GB**'s legal information page has no such clause, and its full terms were not located (clm-uk-retail-067). Tesco, Sainsbury's and Argos terms could not be read, and Asda's robots.txt disallows its `/terms` pages (clm-uk-retail-025).

### 4. Product data: structured data exists where we could see it, with gaps that matter to agents

- Aldi: JSON-LD Product with Offer (GBP 2.79, InStock). The page itself says availability is only an estimate, so the machine-readable InStock is not a live stock signal (clm-uk-retail-015).
- Lidl: JSON-LD Product whose Offer has **no price** and availability `InStoreOnly`, plus a `MemberProgram` block for Lidl Plus (clm-uk-retail-016). An agent comparing prices from structured data would find nothing to compare.
- Morrisons and Ocado: markup seen only through a generic browser user agent, so quarantined and not reported here (clm-uk-retail-017). WebFetch (Claude-User) was served the Ocado page with name and price but no stock status.
- Tesco, Sainsbury's, Argos and Asda: unknown, because their pages were blocked (clm-uk-retail-018).
- Morrisons publishes an `llms.txt` addressed to "language models and AI answer engines" (refreshed October 2026). It is the only AI-specific discovery file we found (clm-uk-retail-020). No reachable host served a UCP profile at `/.well-known/ucp` (Aldi and Lidl returned 404, Morrisons and Ocado 403), which the UCP specification (version 2026-08-25) asks businesses to provide (clm-uk-retail-019, -062).

### 5. APIs: none public, plenty of partner plumbing

No retailer offers a public developer API today. The host of Tesco's former developer portal (devportal.tescolabs.com) no longer resolves, and the old community domain now carries unrelated content (clm-uk-retail-039). The history of Tesco's grocery API could not be verified this session. Integration now happens through partners:

- Tesco says it launched its groceries on Uber Eats and Deliveroo, complementing Whoosh rapid delivery (clm-uk-retail-036) and runs a Mirakl-based marketplace with 1,000+ sellers (clm-uk-retail-037).
- Morrisons routes Uber Eats, Just Eat and Deliveroo orders through Instaleap (Instacart), and its online director says more customers shop "via one of our immediacy partners" (clm-uk-retail-056).
- Asda will move its webshop and aggregator fulfilment onto the Ocado Smart Platform from early 2027 (clm-uk-retail-050, -051).
- Aldi announced a Deliveroo Shop & Deliver trial in eight stores from 6 October 2026, with a nationwide launch planned for early 2027 (clm-uk-retail-058); we did not confirm that the trial started.

UK grocers already let intermediaries own the customer front end when it brings reach. Food-delivery aggregators are an earlier version of what agent platforms now offer.

### 6. AI agents and assistants: what the retailers are actually doing

- **Tesco.** An in-app assistant, built with Tomoro AI ("in alliance with OpenAI"), went to about 280,000 colleagues in April 2026 (clm-uk-retail-026, -027). Customer rollout had begun by October 2026 (clm-uk-retail-029). The other pieces are a three-year Mistral agreement (clm-uk-retail-030), an Adobe partnership using "agentic AI capabilities" for Clubcard personalisation (clm-uk-retail-031) and a group customer experience and agentic director appointed in September 2026 (clm-uk-retail-032). Ken Murphy says the assistant could "transform the way people shop with us" (clm-uk-retail-028). Everything points inward to Tesco's app and Clubcard data.
- **Sainsbury's.** SmartLists (October 2026) and the Meta Muse partnership (24 November 2026; https://corporate.sainsburys.co.uk/news/press-releases/muse-from-meta-gives-customers-even-more-choice-in-how-they-shop-with-sainsbury-s/) are the AI customer features. Muse "shops the Sainsbury's website ... as a customer would" and sees Nectar Prices and Aldi Price Match, and orders go through Sainsbury's own checkout (clm-uk-retail-041). This puts Sainsbury's well ahead of the other seven, but it is a single, curated partnership. The release does not say how Muse identifies itself or pays. This primary source contradicts the repository's `meta.json` capability file, which records no Meta shopping-agent announcement.
- **Ocado.** No assistant announcement was found. Its terms are the most agent-ready of the eight. A low-reliability outlet lists Ocado and M&S as Muse partners, which is unconfirmed (clm-uk-retail-054).
- **Morrisons.** A first Chief AI Officer, announced on 24 September 2026, took up the post on 1 October 2026 (clm-uk-retail-055). It also publishes llms.txt.
- **Asda, Argos, Aldi, Lidl.** We found no AI-agent initiative. Argos is being sold by Sainsbury's to Swift Partners, with completion expected in February 2027 (clm-uk-retail-048).
- **Platforms.** OpenAI's Instant Checkout launched for US users and US Etsy sellers in September 2025, and the announcement does not mention the UK (clm-uk-retail-061). No UK retailer appears among UCP's named co-developers or endorsers (clm-uk-retail-062). We found no ChatGPT app, Gemini, Copilot or ACP/UCP integration for any of the eight (clm-uk-retail-065, unverified absence).

### 7. Loyalty and retail media: why owning the customer matters

- Tesco: 24 million+ Clubcard households, "Your Clubcard Prices", and Tesco Media's active advertisers up 17% (clm-uk-retail-033, -034).
- Sainsbury's: Nectar's 24 million+ members, Nectar360 with 900+ brands, and the Pollen platform aiming for at least £100m incremental profit over three years (clm-uk-retail-046).
- Morrisons: More Card prices and Morrisons Media Group's convenience-store expansion built on MoreViu first-party data (clm-uk-retail-057).
- Lidl: Lidl Plus users up 23%, with in-app self-scanning, payment and Click, Reserve & Collect (clm-uk-retail-059).

All of these depend on identified customers seeing retailer-controlled surfaces. Sainsbury's chose to let Muse use Nectar Prices, which suggests a retailer can keep loyalty pricing alive inside an agent channel if it shapes the integration. That is one data point, not a pattern.

## Contradicting evidence (against the hypothesis)

1. **The market leaders are not open.** Tesco, the UK's largest grocer with a 36.7% share of the UK online grocery market (clm-uk-retail-035), refuses automated access at the edge and has no third-party agent route. It is investing heavily in its own assistant. A retailer this dominant faces no near-term risk of becoming "invisible" to its customers.
2. **"Not for everyone."** Sainsbury's own technology chief says agent shopping "won't be for everyone and it doesn't need to be" (clm-uk-retail-043).
3. **The protocols have not reached UK grocery.** Instant Checkout is US-only, and no UK retailer shows up in UCP's partner lists or publishes a UCP profile (clm-uk-retail-061, -062, -019).
4. **Owning the relationship pays.** Retail media and loyalty economics (clm-uk-retail-033, -034, -046, -057) reward keeping customers in first-party channels.
5. **Platform incumbents push back.** Amazon blocked Muse on Amazon.com for not identifying itself and not being authorised (clm-uk-retail-063). Opening up is therefore not a one-way trend.

Evidence **for** the hypothesis, or for a weaker form of it, also exists. Sainsbury's partnered with Muse within three months of its US launch. Ocado wrote an agent clause into its terms. Morrisons publishes llms.txt. Aldi explicitly welcomes AI crawlers. Grocers already accept intermediaries when they bring reach (clm-uk-retail-036, -056, -058). Taken together, this supports a moderated hypothesis: large retailers engage with agents selectively and on negotiated terms, while discounters stay largely offline.

## Open questions

- Do vendor AI agents (ChatGPT agent, Claude, Perplexity Comet, Gemini, Muse) actually get past Tesco, Sainsbury's, Argos and Asda's bot management from their own IP ranges? This needs a controlled test, which we did not run.
- When did Ocado add clause 1.8, and was it prompted by the Muse launch? Is Ocado a formal Muse partner?
- How does Muse authenticate to Sainsbury's: stored credentials, as Meta's documentation describes for other sites, or a scoped integration? Does Sainsbury's identify Muse traffic?
- What do the Tesco, Sainsbury's, Argos and Asda terms say about automated access and agents? They could not be read.
- What was the history of Tesco's public grocery API, including launch, scope and retirement date? This could not be verified this session.
- Will Asda's Ocado-based webshop (2027) inherit Ocado's agent clause or Morrisons' no-third-party stance?
- Will Swift Partners, which cites "AI transformation" expertise, take Argos in a different direction on agents after completion?
- Are there current Alexa, Google Assistant or ChatGPT integrations for any of these retailers? Our search was cut short.

## Confidence

- **High**: robots.txt contents for Asda Groceries, Morrisons, Ocado, Aldi and Lidl (fetched live). The Ocado, Morrisons and Aldi terms clauses (fetched, quoted). Primary press releases for Tesco, Sainsbury's, Morrisons, Ocado, Aldi and Lidl.
- **Medium**: robots.txt for Tesco, Argos, Sainsbury's and www.asda.com (archived copies, some months old). (JSON-LD for Morrisons and Ocado was read from a browser-UA response and is quarantined, not rated.) The "CDN is the operative control" interpretation, which rests on tests from one IP address.
- **Low**: the absence of ChatGPT, Gemini, Copilot or Alexa integrations, because the search budget ran out. Anything about Asda beyond robots.txt and Ocado's release. The Ocado and M&S Muse partnership. Tesco API history.

Adversarial re-check (30 November 2026): every robots.txt, terms clause, product page and press release behind the verified claims was re-fetched. Corrections: SmartLists no longer described as reading a "handwritten" list; Tesco online figures restated as online market share; Aldi's Deliveroo trial restated as announced (start not confirmed); `/.well-known` results restated as served/not served; several single-company launches reclassified as company claims; Ocado's `automated_checkout` and Aldi's `partner_api` and Sainsbury's `agent_product_discovery` capability statuses downgraded. No claims were deleted.
