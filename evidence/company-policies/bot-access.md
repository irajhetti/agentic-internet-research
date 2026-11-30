# Bot access: why sites restrict AI agents, and how to protect a business without shutting authorised agents out

Topic slug: `bot-access` · Registry: [`datasets/evidence/bot-access.json`](../../datasets/evidence/bot-access.json) · As of 30 November 2026

Disclosure: this project is affiliated with Codemind Ltd, which sells websites to UK small businesses through InstaWebsite. Nothing here recommends a product. Most traffic statistics below come from companies that sell bot management or content licensing. Each measures its own customer network, so the figures are not independent samples of the web and should not be compared directly.

## Summary

The working paper's title, "Open Your Business to AI Agents or Risk Becoming Invisible", assumes that businesses face a real choice about agent access, and that many are choosing to close. The evidence on bot access supports part of that and weakens the rest.

1. **Automated traffic is large and growing, and agents are now a separate category.** Vendors measuring different networks agree that automated traffic is growing faster than human traffic (clm-bot-access-066). Imperva puts automated traffic at 53% of web traffic in 2025, with bad bots at 40% (clm-bot-access-001). HUMAN reports agentic traffic up 7,851% from a very low base (clm-bot-access-006). Measured in HTML requests, AI bots are still a small share: 4.2% on Cloudflare in 2025, against 4.5% for Googlebot alone (clm-bot-access-031). User-directed agent traffic is the fastest-growing part of it (clm-bot-access-032).
2. **The reasons to restrict are real and documented.** They include fraud and account takeover, scraping and infrastructure cost, lost referrals and advertising revenue, data-protection duties, ticket and inventory abuse, and legal disputes over who may access a site. Agents now work in exactly the places businesses defend hardest: product, account, login and checkout pages (clm-bot-access-007, clm-bot-access-015).
3. **Restriction is concentrated, not universal.** Large publishers and large retailers block heavily. Amazon's UK site disallows about 100 named AI agents (clm-bot-access-058). Across the wider web, though, only about 4.5% of sites name GPTBot in robots.txt at all (clm-bot-access-049). Two-thirds of popular sites failed to detect any simulated bot (clm-bot-access-014). Large merchants mostly *monitor* AI bots rather than block them (clm-bot-access-019).
4. **robots.txt is a weak instrument for agents.** It is not access control (clm-bot-access-046). OpenAI, Google and Perplexity say user-initiated fetchers may ignore it (clm-bot-access-040, clm-bot-access-041, clm-bot-access-042). Anthropic says its three robots, including the user-directed Claude-User, honour it (clm-bot-access-043); its hosted browser agents are documented separately.
5. **Verifiable identity is the main alternative now being built.** Cryptographically signed requests (Web Bot Auth) are already used by OpenAI's agent and, experimentally, by Google's (clm-bot-access-039, clm-bot-access-044). CDNs verify them, and the IETF is standardising them, although the specification is behind its charter schedule (clm-bot-access-036, clm-bot-access-037). Delegated OAuth for scoped API access (MCP) and payment-network agent protocols (Visa's TAP) sit alongside (clm-bot-access-062, clm-bot-access-063). None of these yet answers the question businesses care most about: *which human is behind this agent, and are they allowed to do this?*

## Findings

### 1. How much automated and agent traffic there is

- **Overall automation.** Imperva reports that 53% of 2025 traffic was automated: 40% bad bots, 13% good bots and 47% humans ([imperva.com/bad-bot-report](https://www.imperva.com/bad-bot-report/); clm-bot-access-001). Cloudflare counts only HTML requests and gets a different mix: humans 47% and non-AI bots 44% (as of 2 December 2025), with AI bots at 4.2% and Googlebot at 4.5% over the year ([Radar 2025 Year in Review](https://blog.cloudflare.com/radar-2025-year-in-review/); clm-bot-access-031). The two methods differ, so neither number is "the" share.
- **AI traffic mix.** Training crawlers dominate. Imperva reports 85% crawlers against 15% fetchers, with ChatGPT-User making up 88% of fetcher traffic. Fastly reported about 80/20 in Q2 2025, with OpenAI generating 98% of fetcher requests (clm-bot-access-004; [Fastly](https://www.fastly.com/blog/ai-bots-q2-2025-trends-fastlys-threat-insights-report)). Cloudflare found training crawling peaking at 32 times "user action" crawling. User-action crawling still grew more than 15-fold in 2025 (clm-bot-access-032).
- **Agents in sensitive flows.** HUMAN reports that 77% of agentic activity was on product and search pages, 8.8% on account pages, about 5% on authentication and 2.3% on checkout ([HUMAN 2026 report, PDF](https://www.humansecurity.com/wp-content/uploads/HUMAN_Report_2026-State-of-AI-Traffic-and-Cyberthreat-Benchmark.pdf); clm-bot-access-007). DataDome data, as reported by Help Net Security, show AI bot traffic to login pages rising more than eightfold in H1 2026 (clm-bot-access-015). In Q3 2026 DataDome counted about 25 billion AI agent requests, half of them from Meta's bots. Nearly all of Meta's new Muse agent traffic came from cloud infrastructure (clm-bot-access-016; [Help Net Security](https://www.helpnetsecurity.com/2026/10/19/datadome-ai-agent-traffic-report/)).
- **Where it lands.** Commerce is the centre of gravity. Akamai attributes 47.9% of AI bot activity to commerce (clm-bot-access-018). HUMAN puts more than 95% of AI-driven traffic in retail, media and travel (clm-bot-access-011).

### 2. How agents identify themselves

| Operator | Training crawler | User-directed agent/fetcher | Does robots.txt apply to the user-directed one? | Cryptographic identity |
|---|---|---|---|---|
| OpenAI | GPTBot | ChatGPT-User; cloud browser agent | "may not apply" (clm-bot-access-040) | Agent signs with Web Bot Auth, `Signature-Agent: "https://chatgpt.com"` (clm-bot-access-039) |
| Google | Google-Extended (token) | Google-Agent and other user-triggered fetchers | "generally ignore robots.txt" (clm-bot-access-041) | Experimental: a subset of requests signed as `agent.bot.goog` (clm-bot-access-044) |
| Perplexity | PerplexityBot (search) | Perplexity-User | "generally ignores robots.txt" (clm-bot-access-042) | None documented on its bots page |
| Anthropic | ClaudeBot | Claude-User | Says its three robots honour robots.txt (clm-bot-access-043); hosted browser agents covered on a separate page | None stated; publishes IP list |

Sources: [OpenAI crawlers](https://developers.openai.com/api/docs/bots), [OpenAI agent allowlisting](https://help.openai.com/en/articles/11845367-chatgpt-agent-allowlisting), [Google user-triggered fetchers](https://developers.google.com/search/docs/crawling-indexing/google-user-triggered-fetchers), [Google Web Bot Auth](https://developers.google.com/crawling/docs/crawlers-fetchers/web-bot-auth), [Perplexity crawlers](https://docs.perplexity.ai/guides/bots), [Anthropic crawlers](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler).

Declared identity alone cannot be trusted. HUMAN found that much traffic claiming to be ChatGPT, Mistral or Perplexity crawlers came from other infrastructure (clm-bot-access-009). Cloudflare's case against Perplexity is that undeclared, Chrome-impersonating crawlers evaded blocks. Perplexity disputes it and attributes the traffic to a third-party browser service (clm-bot-access-029). Amazon's lawsuit makes a similar allegation: Comet presented as Chrome and worked around a block within 24 hours (clm-bot-access-056).

### 3. Cloudflare's moves: default blocking, pay per crawl, signed agents

- On **1 July 2025** Cloudflare made blocking AI crawlers the default for new domains. Over a million customers had already opted into its one-click block ([press release](https://cloudflare.com/press-releases/2025/cloudflare-just-changed-how-ai-crawlers-scrape-the-internet-at-large); clm-bot-access-022).
- **Pay per crawl** lets a site allow, charge (HTTP 402) or block each crawler, and requires paying crawlers to sign their requests. It is still a **closed beta** in Cloudflare's own docs at the end of November 2026 (clm-bot-access-024). That makes it pilot-beta, not public production.
- **Agents vs crawlers.** Cloudflare defines signed agents as directed by an end user, and crawlers as fetching repetitively for their operator (clm-bot-access-026). Since 1 July 2026 signed agents count as Verified bots, labelled "Direct" or "Intermediary". Behaviours now include "Agent" and "Transact", and Cloudflare is experimenting with forwarding end-user information in the `Forwarded` header ([docs](https://developers.cloudflare.com/bots/concepts/bot/verified-bots/policy/); clm-bot-access-027). Verification requires honest identification *and* good behaviour, including obeying robots.txt and reasonable rates. It can be revoked (clm-bot-access-028).
- Other tools: Content Signals in robots.txt, served on over 3.8 million domains through managed robots.txt (clm-bot-access-034), and AI Labyrinth decoys for bots that ignore directives (clm-bot-access-035).

### 4. Why businesses restrict, with the evidence for each reason

| Reason | Evidence | Strength |
|---|---|---|
| **Fraud and account takeover** | ATO up 70% (Jul 2024 to Jul 2025); financial services took 46% of ATO (clm-bot-access-005). Post-login compromise attempts quadrupled; carding up 250% since 2022 (clm-bot-access-010). Attackers hijack AI assistants to abuse stored cards (clm-bot-access-020). Benign and malicious automation look nearly identical (clm-bot-access-008) | Strong but vendor-sourced |
| **Scraping and infrastructure cost** | 65% of Wikimedia's most expensive traffic came from bots (clm-bot-access-052). One crawler pulled 73 TB from Read the Docs and cost over US$5,000 (clm-bot-access-053). Fetchers peak at 39,000 requests a minute (clm-bot-access-021). Scraping is 70.9% of bad bot traffic (clm-bot-access-013) | Strong; first-hand operator reports |
| **Advertising and referral revenue** | Crawl-to-refer ratios as high as 500,000:1 (clm-bot-access-033). Clicks fall from 15% to 8% of visits when an AI summary appears (clm-bot-access-054). Amazon cites the cost of filtering automated ad traffic (clm-bot-access-055) | Moderate; strongest for publishers |
| **Customer relationship and competition** | Amazon blocks rival shopping agents, including Google's, in robots.txt (clm-bot-access-058). Perplexity argues Amazon wants to eliminate a competitor (clm-bot-access-056) | Contested; motive is hard to separate from security |
| **Data protection** | ICO and 16 other authorities expect platforms to guard against unlawful scraping of personal data (clm-bot-access-061) | Regulatory expectation, not a ban |
| **Security** | 27% of bot attacks target APIs (clm-bot-access-005). AI agents send login-page traffic (clm-bot-access-015) and sensitive-endpoint traffic (clm-bot-access-016) | Moderate |
| **Legal liability and rights reservation** | NYT robots.txt reserves text and data mining rights under EU DSM Art. 4 (clm-bot-access-059). In Amazon v Perplexity, a district court said "user permission ≠ site authorisation", then the Ninth Circuit vacated the injunction, leaving tort and contract claims open (clm-bot-access-055, clm-bot-access-057) | Unsettled law |
| **Inventory abuse and scalping** | UK criminal offence to use purchasing software to exceed ticket limits for gain (clm-bot-access-060). DataDome reports scalping rising and carts manipulated to reserve inventory (clm-bot-access-013) | Strong legal basis in ticketing; little agent-specific data |

### 5. Robots.txt adoption studies

- About 14% of top-10,000 domains with a robots.txt file had AI-specific rules in mid-2025, and GPTBot was the most disallowed ([Cloudflare](https://blog.cloudflare.com/from-googlebot-to-gptbot-whos-crawling-your-site-in-2025/); clm-bot-access-030).
- Among news sites, 48% blocked OpenAI by the end of 2023 ([Reuters Institute](https://reutersinstitute.politics.ox.ac.uk/how-many-news-websites-block-ai-crawlers); clm-bot-access-050). Restrictions affected 28% or more of C4's most critical sources ([Consent in Crisis](https://arxiv.org/abs/2407.14933); clm-bot-access-051).
- Across the whole web, GPTBot is named on only 4.5% of desktop sites ([Web Almanac 2025](https://almanac.httparchive.org/en/2025/seo); clm-bot-access-049).
- Among TollBit's publishers, about 15% of AI scrapes ignored a disallow in H1 2026. Disallow rates for real-time user agents are far lower than for training crawlers, especially in Europe ([TollBit](https://tollbit.com/bots/); clm-bot-access-047, clm-bot-access-048).

### 6. Approaches that protect businesses without excluding authorised agents

1. **Signed agent identity (Web Bot Auth).** Agents sign requests under RFC 9421. Sites, or their CDN, check the signature against a published key directory (clm-bot-access-025). This beats user-agent strings and IP lists, which are spoofable or shared. OpenAI says Akamai, Cloudflare, HUMAN and Vercel verify its agent automatically (clm-bot-access-039). Limits: it identifies the *operator*, not the end user, and the IETF charter excludes end-user authentication (clm-bot-access-036). The core draft is still at -01 (clm-bot-access-037).
2. **Verified-bot programmes with behaviour conditions.** Allowlisting is tied to rate limits, robots.txt compliance and revocation (clm-bot-access-028). The "Intermediary" label recognises that trusting an operator does not mean trusting every user (clm-bot-access-027).
3. **Delegated OAuth and scoped APIs.** MCP's authorisation layer uses OAuth 2.1 with audience-bound tokens, so an agent acts with a user's delegated, scoped permission against an interface built for machines (clm-bot-access-062). That avoids driving the human checkout page.
4. **Payment-network agent credentials.** Visa's TAP binds an agent's signature to a merchant domain and a specific operation, and carries user and payment identifiers (clm-bot-access-063).
5. **Rate limits and capacity management.** Fastly recommends per-bot rate decisions (clm-bot-access-021). Anonymous Bot Authentication proposes rate limiting without identifying the sender (clm-bot-access-038). Note that Google asks sites to *exempt* its agents from per-IP limits because users share its egress IPs (clm-bot-access-045). Rate limits therefore need to key on verified identity, not IP.
6. **Explicit preference signals and paid access.** Content Signals (clm-bot-access-034), Anthropic's aipref-based training opt-out (clm-bot-access-043) and pay per crawl (clm-bot-access-024) separate "may read to answer a user" from "may train on".

This project does not advocate bypassing any of these protections. None of the sources reviewed suggests that legitimate agents need to.

## Contradicting evidence

- **Most of the web is not blocking.** Only about 4.5% of sites name GPTBot (clm-bot-access-049). About 65% of popular sites detect no bots at all (clm-bot-access-014). Large merchants monitor rather than block over 90% of AI bot activity (clm-bot-access-019). For most small businesses the barrier is not deliberate exclusion. Default CDN settings are a bigger factor, because they decide for the owner (clm-bot-access-022).
- **Blocking often does not stop user-directed agents.** Major platforms say user-initiated fetchers may ignore robots.txt (clm-bot-access-040 to clm-bot-access-042). Measured bypass is substantial (clm-bot-access-047). Agents that drive an ordinary browser escape named-bot controls entirely (clm-bot-access-017). "Invisibility" through robots.txt is therefore partial at best.
- **Large blockers are not invisible.** Amazon fully disallows about 100 AI agents (clm-bot-access-058) and remains the dominant retailer. For a business with strong direct demand, closing to agents is a defensible choice, not an obvious mistake.
- **The law currently leans towards users' agents in the US.** The Ninth Circuit treated the user, not the agent vendor, as the party accessing the site in one architecture (clm-bot-access-057). That cuts against the idea that sites can simply exclude agents, but the holding is limited to the CFAA and California's equivalent, the case was remanded, and claims in contract or tort remain open ([Cooley](https://www.cooley.com/news/insight/2026/2026-08-06-ninth-circuit-rules-on-ai-agent-access-to-third-party-websites-under-cfaa)).
- **Benefits are asserted more than measured.** The claim that agent-accessible businesses "capture demand that others miss" comes from a vendor, without conversion data (clm-bot-access-012).
- **Vendors have incentives.** Bot-management and licensing firms profit from both alarm and "agentic readiness" (clm-bot-access-065). DataDome's site also blocked this project's honestly identified fetcher; HUMAN's blocked it once and then allowed it (clm-bot-access-064).

## Open questions

1. What share of *small* UK businesses' traffic comes from user-directed agents, and how much is blocked by CDN defaults rather than by choice? No source measured UK SMEs specifically.
2. Will Web Bot Auth carry end-user or delegation information, or will that stay with OAuth and payment-network tokens? The charter excludes it (clm-bot-access-036). Cloudflare is experimenting with `Forwarded` (clm-bot-access-027).
3. How will Amazon v Perplexity end, and will UK courts take a similar view under the Computer Misuse Act 1990? No UK authority was found.
4. Do signed, verified agents actually show lower fraud rates than unsigned ones? No vendor has published that comparison.
5. Will pay per crawl leave closed beta, and will it apply to agents as well as crawlers?
6. Does the "AI-enabled attacks up 12.5-fold" figure (clm-bot-access-002) involve consumer AI agents, or traditional bots using AI tooling?

## Confidence

- **High:** platform documentation on user agents, robots.txt positions and signing (clm-bot-access-039 to clm-bot-access-046); Cloudflare's default block and pay-per-crawl status; IETF status; the UK ticket regulations; and the robots.txt adoption figures from Cloudflare, HTTP Archive and the Reuters Institute.
- **Medium:** the direction of traffic trends (several vendors agree), and the infrastructure-cost case studies (first-hand but few).
- **Low to medium:** exact vendor percentages, which come from non-comparable networks with commercial interests, and all DataDome figures, which come only through secondary reporting because DataDome's pages returned HTTP 403.
- **Medium:** the Ninth Circuit holding, corroborated by a law-firm alert (Cooley) and EFF, although the opinion itself was not fetched. **Low:** the later status of the case in district court, which was not verified.

Overall: the evidence supports "businesses should make a deliberate, verifiable access policy for agents". It does not support "businesses that restrict agents become invisible". It weakly supports "an increasing share of high-intent traffic comes through agents".
