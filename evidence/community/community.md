# Community evidence: what happens when personal AI agents meet real websites

Topic slug: `community` · Registry: [`datasets/evidence/community.json`](../../datasets/evidence/community.json) · As of 30 November 2026

Affiliation note: this project is run by Codemind Ltd, which sells websites to UK small businesses (InstaWebsite). Nothing below is a recommendation to buy anything. The working-paper title ("open your business to AI agents or risk becoming invisible") is treated here as a hypothesis to test.

## Summary

Public discussion between January 2025 and November 2026 shows that personal agents (OpenAI Operator, ChatGPT Agent and dots, Perplexity Comet, Claude for Chrome, Meta Muse, open-source browser-use) can and do complete real shopping and booking tasks. They also fail often, and the failures fall into three groups that matter for the hypothesis:

1. **Deliberate exclusion by large platforms.** Amazon and eBay have moved from robots.txt entries to terms of use, detection and litigation to keep third-party agents out of browsing and checkout (clm-community-017, -018, -024, -034, -035). The largest marketplaces are the clearest case of businesses choosing *not* to open to agents. So far it has not made them invisible.
2. **Generic bot defences.** CAPTCHAs, Cloudflare and Akamai challenges and data-centre IP blocks stop agents that nobody meant to target, and they also catch humans (clm-community-040 to -051).
3. **The agents' own guardrails.** Safety monitors, confirmation loops and refusals to handle 2FA or payment account for as many documented failures as website blocking does (clm-community-057, -059, -061).

The legal picture changed in August 2026. The Ninth Circuit held, at the preliminary-injunction stage, that a user directing Comet on Amazon is the one who "accesses" Amazon for CFAA purposes (clm-community-013). That weakens computer-misuse law as a way to stop user-directed agents in the US. It leaves terms of use and technical blocking in place.

Community evidence partly supports the hypothesis and partly cuts against it. People do reroute purchases to sites where their agent works (clm-community-021, -020). Merchants who cannot control agents complain loudly about unwanted orders and lost control (clm-community-032). The companies most hostile to agents are still among the largest retailers, however (no data show whether they have lost anything), and most agent purchases that worked smoothly went through sanctioned rails (Instacart, Etsy via Instant Checkout, Walmart partnerships), not through ordinary small-business websites.

## Method and sampling bias

- **Sources searched:** Hacker News (via the Algolia API, reading specific threads and comments), GitHub issues and pull requests on browser-use, hands-on articles by journalists, company statements, the Ninth Circuit opinion, and robots.txt files fetched on 30 November 2026.
- **Reddit could not be read.** Reddit returned HTTP 403 to a declared research client (clm-community-070). Reddit experiences appear only where a news outlet quoted them (clm-community-040, -041). The OpenAI and Anthropic community forums were not covered because the session's web-search budget ran out before they could be sampled.
- **Hacker News skew.** HN commenters are developers, mostly in the US, more sceptical of large platforms and more likely to run their own tools. Stories reach the front page because they are contentious. Blocking and conflict are therefore over-represented, and quiet success is under-represented.
- **Journalist tests** are single runs, often in the first week after launch, and favour US retailers (Walmart, Kroger, PetSmart). No UK grocery or high-street test was found first-hand.
- **Vendor research** (Browser Use, Proof of Human, Cloudflare, Brave) comes from parties that sell evasion, verification, bot management or competing browsers. Their numbers are recorded as `company-claim`.
- **Blocked fetches:** Amazon's Conditions of Use (503/403), Forbes, Justia (403) and Reddit refused this project's honest client. Nothing was bypassed. Where possible a primary copy was found elsewhere (the opinion PDF from the court's own CDN).

Classification rule used in the registry: first-hand accounts by individuals or single journalist tests are `anecdote` / `anecdotal`; public records we fetched (robots.txt, court opinion, terms) are `fact`; numbers published by a party with an interest are `company-claim`.

## Findings

### 1. Cloudflare vs Perplexity: "stealth crawling" (August 2025)

Cloudflare alleged on 4 August 2025 that, when customers blocked `PerplexityBot` and `Perplexity-User`, Perplexity fetched the same pages with an undeclared crawler that impersonated Chrome on macOS and rotated IPs and ASNs. It said this happened on tens of thousands of domains, using unlinked test domains as controls (clm-community-001, -002; [Cloudflare](https://blog.cloudflare.com/perplexity-is-using-stealth-undeclared-crawlers-to-evade-website-no-crawl-directives/)). Cloudflare de-listed Perplexity as a verified bot and shipped a block rule to all customers (clm-community-004). It contrasted this with `ChatGPT-User`, which it said obeyed robots.txt (clm-community-003).

Perplexity answered the same day that the 3-6 million daily "stealth" requests were BrowserBase traffic, that it uses BrowserBase for fewer than 45,000 requests a day, and that user-triggered assistants are not crawlers (clm-community-005, -006; [Perplexity](https://www.perplexity.ai/hub/blog/agents-or-bots-making-sense-of-ai-on-the-open-web)). The attribution is **disputed** and was not independently resolved in anything found.

The 1,315-point HN thread ([item 44785636](https://news.ycombinator.com/item?id=44785636)) shows how site owners split. Some want control over every automated fetch. Some welcome agents that behave and identify themselves. One explicitly wants AI agents to learn their site (clm-community-007). One small operator suspected that agent traffic was taking a lyrics site offline (clm-community-008). That is a reminder that "opening to agents" has real hosting costs for small publishers.

### 2. Amazon v. Perplexity (November 2025 onwards)

- Amazon sent a cease-and-desist around the start of November 2025 (the exact date is not in the sources fetched) and said agentic apps "should operate openly" (clm-community-009). Perplexity called this a "bully tactic" (clm-community-010).
- Amazon sued in November 2025, alleging that Comet was configured not to identify itself and reached password-protected accounts (clm-community-011; [Guardian](https://www.theguardian.com/technology/2025/nov/05/amazon-perplexity-ai-lawsuit)).
- Judge Chesney granted a preliminary injunction on 9 March 2026. Her finding: Comet likely accessed accounts with the user's permission but without Amazon's, and Amazon had spent over USD 5,000 building tools to block Comet (clm-community-012; [CNBC](https://www.cnbc.com/2026/03/10/amazon-wins-court-order-to-block-perplexitys-ai-shopping-agent.html)).
- On 4 August 2026 the Ninth Circuit **vacated** it. The panel held that the user, not Perplexity, accessed Amazon, because Perplexity's servers only received screenshots and returned instructions (clm-community-013, -014; [opinion PDF](https://cdn.ca9.uscourts.gov/datastore/opinions/2026/08/04/26-1444.pdf)). The parties dispute whether Perplexity knowingly changed its user-agent after Amazon first blocked it (clm-community-011 notes).
- Retail, airline and publisher trade bodies filed amicus briefs, as did EFF, Mozilla and civil-liberties groups (clm-community-015). Agent access is clearly a cross-sector fight.
- Later steps (rehearing denial, an amended complaint aimed at Comet for iOS, a pending motion to dismiss) were seen only in secondary summaries and are **unverified** (clm-community-016).

### 3. Amazon's wider wall, and Meta Muse (2025-2026)

Amazon's robots.txt grew from a handful of AI entries to 100 full-site disallows by 30 November 2026. They cover every AI user agent this project tracks except `Amazonbot` and `Applebot-Extended`, on both amazon.com and amazon.co.uk (clm-community-017, -018). In August 2025 a TechRadar reviewer's ChatGPT Agent got only 503 pages on Amazon but completed the same purchase at PetSmart (clm-community-020). That is a useful natural control: the agent worked and the destination refused it.

On 20 September 2026 Amazon blocked Meta's Muse with a notice that unauthorised agent access breaches its Conditions of Use (clm-community-024). Amazon gave three reasons: no notice, no self-identification and credential handling (clm-community-025). Muse is not named in robots.txt, so enforcement was by detection and contract (clm-community-026; [SEJ](https://www.searchenginejournal.com/amazon-blocked-metas-muse-and-robots-txt-had-nothing-to-say/590494/)). Commentators pointed out that Amazon's own Buy for Me agent enrolled outside merchants by default (clm-community-028). A report that Muse added Walmart through a partner "Agent Gateway" comes from a weak source and is **unverified** (clm-community-029). The UK side is better sourced: The Grocer reported that Muse launched in the UK on 24 November 2026 with Sainsbury's, Ocado and M&S working with Meta, plus partners such as Argos, Currys and Trainline (clm-community-071; [The Grocer](https://www.thegrocer.co.uk/news/sainsburys-mands-and-ocado-partner-with-meta-on-uk-launch-of-ai-agent-muse/726255.article)). Sainsbury's said it preferred working directly with Meta to leaving an agent to find its own way around its site (clm-community-072). Large UK retailers are opening to agents through sanctioned partnerships, not open browsing. The same goes for a CNBC-sourced list of retailers that limit or welcome agents (clm-community-030).

Amazon also stopped naming items in order-confirmation emails in summer 2026. Amazon cited privacy. The Verge linked the change to AI agents that read inboxes (clm-community-067). This is a defensive move one step away from the website itself.

### 4. eBay: checkout is for humans

eBay's user agreement (posted 20 January 2026, effective 20 February 2026, kept in the 28 June 2026 version) bans "buy-for-me agents, LLM-driven bots" and order flows without human review unless eBay approves them (clm-community-034). Its robots.txt on both .com and .co.uk now states that checkouts are for human users and points integrators to its API (clm-community-035). The file blocks training crawlers outright but gives user-triggered fetchers (`ChatGPT-User`, `Claude-User`) path-level rules (clm-community-036). Discovery stays open while transaction is reserved, a middle position. HN reaction ranged from "unenforceable" to "like banning mobile browsers" (clm-community-037).

By contrast, Walmart's and Etsy's robots.txt name none of the tracked AI agents, and Etsy advertises an llms.txt (clm-community-038). Vinted UK blocks training crawlers and allows search indexing (clm-community-039). **No first-hand community evidence was found of people using agents to manage eBay or Vinted seller listings.** This is a gap, not a negative finding.

### 5. Merchants on the receiving end: Amazon Buy for Me

The clearest merchant voices concern an agent *sending* orders to them. Small brands found their catalogues on Amazon via Buy for Me without consent. They received orders for out-of-stock or discontinued items, and one artist said a product from her password-protected wholesale page could still be bought through Buy for Me (clm-community-032; [Modern Retail](https://www.modernretail.co/technology/brands-are-upset-that-buy-for-me-is-featuring-their-products-on-amazon-without-permission/)). Amazon calls it a test with email opt-out (clm-community-033). For small businesses, then, the risk is not only being invisible to agents. Unmanaged agent traffic can also bring in bad orders.

### 6. CAPTCHAs and bot defences

- ChatGPT Agent clicked through Cloudflare's checkbox in July 2025, as shown in a Reddit post reported by Ars Technica (clm-community-040). SPLX later got it to solve several CAPTCHA types after manipulating its consent (clm-community-042).
- A vendor benchmark put reCAPTCHA v2 success at 28-60% depending on model, with near-zero success on cross-tile puzzles (clm-community-043). The same vendor says behavioural signals still separate agents from humans (clm-community-044).
- Browser Use, which sells evasion, reports meeting 1.39 million CAPTCHAs in a week and auto-solving 79.2%. Akamai (24.6%) and DataDome (41.7%) were far harder than Cloudflare (98.4%) (clm-community-046). In its public bounty, 7 of 82 submitted sites blocked it every time (clm-community-045). It predicts defences will tighten (clm-community-047).
- browser-use GitHub issues record "stealth" modes still blocked by Cloudflare, and agents stuck on Google and Amazon CAPTCHAs (clm-community-048). A YC startup launched a stealth Chromium for blocked agents and got pushback on HN for bypassing site owners' wishes (clm-community-049).
- Humans hit the same walls: endless Cloudflare loops and CAPTCHA blocks on ordinary browsers (clm-community-050). Claude for Chrome's debugger permission reportedly triggered more CAPTCHAs during normal browsing (clm-community-051).

**What made agents fail here:** unsupported CAPTCHA types, IP reputation (data-centre and US-only geo-blocks), TLS/HTTP2 and automation fingerprints, and latency (timeouts while the model reasons).

### 7. Identity as the alternative to evasion

Cloudflare's Web Bot Auth lets an agent sign its requests. It is still built on IETF drafts (clm-community-052). By November 2026 even browser-use had an open, unmerged pull request to add signing (clm-community-053). Critics call Cloudflare's signed-agents programme a vendor allowlist and propose DNS-published keys and delegated tokens instead (clm-community-054). Some HN users want robots.txt to carry legal force. The Ninth Circuit's reasoning points the other way (clm-community-055).

### 8. Hands-on successes and failures with mainstream agents

| Item | Outcome | What decided it | Claim |
|---|---|---|---|
| ChatGPT Agent, Walmart pizza cart (Aug 2025) | Partial | Anti-bot check; human did CAPTCHA, login, payment | clm-community-056 |
| ChatGPT Agent, Facebook Marketplace car list | Success with loops | 2FA handoff; repeated back-navigation | clm-community-056 |
| ChatGPT Agent, Kroger groceries (Jul 2025) | Partial | Agent's own safety monitor blocked login | clm-community-057 |
| ChatGPT Agent, Amazon bulb | Refused | Agent's monitor misread the request | clm-community-057 |
| ChatGPT Agent, Amazon dental chews | Failure | Amazon 503 block | clm-community-020 |
| Same task, PetSmart | Success | Site allowed it | clm-community-020 |
| ChatGPT Atlas, airline booking (Oct 2025) | Failure | Agent changed the date | clm-community-059 |
| Operator, early tasks (Jan 2025) | Partial | Confusion, slow scrolling, data-centre IP blocks | clm-community-060, -022 |
| OpenAI dots, flight + hotel (Sep 2026) | Success with friction | Re-confirmation loops, no 2FA entry, strict rules | clm-community-061 |
| Meta Muse, parking reservation (Sep 2026) | Success | — | clm-community-031 |
| ChatGPT Instant Checkout, Etsy item (Sep 2025) | Success after retry | Stored-card error; Google Pay worked | clm-community-064 |
| Reddit-reported grocery pickup order (Jul 2025) | Success (second-hand) | — | clm-community-041 |
| AI-shortlisted used car (Jan 2026) | Success (research only) | Person made the purchase | clm-community-066 |
| Comet "summarise" on a booby-trapped Reddit comment | Security failure | Indirect prompt injection | clm-community-069 |

Sanctioned rails launched alongside these: Instant Checkout (US, single item, Etsy first) and Instacart checkout inside ChatGPT (clm-community-062, -063). Their current scale was not verified. HN users worry that merchant fees will bias recommendations (clm-community-065).

## Contradicting evidence (against "open up or become invisible")

- **The most closed businesses are not invisible.** Amazon blocks almost every AI agent, sues and detects. Yet it is the platform people most want their agents to reach (clm-community-017, -021, -024). Market power lets it wait and push its own agents (Rufus, Buy for Me, Alexa for Shopping).
- **Many failures are the agent's fault, not the website's.** Safety monitors, refusals, date errors and loops (clm-community-057, -059, -061) mean an open website does not guarantee a completed task.
- **"Opening up" can hurt small merchants.** Unconsented agent orders (clm-community-032) and agent-driven load on a small site (clm-community-008) are real costs.
- **Humans are still the checkout.** Even successful tests hand CAPTCHA, login and payment back to the person (clm-community-056), and eBay makes that a rule (clm-community-035). For now agents mostly influence *discovery*. The robots.txt evidence shows discovery is often still open on sites that ban agent checkout (clm-community-036).
- **Legal risk for agent makers fell.** The Ninth Circuit ruling (clm-community-013) means users may keep sending agents to sites that object, so a site's "openness" may matter less than the agent's capability.

## Evidence for the hypothesis

- Users say they move purchases to sites where their agent works (clm-community-021) and reach for agents for search-heavy tasks (clm-community-056, -066).
- Large rivals are making visible bets on agent access: Walmart (reported), Etsy (Instant Checkout, llms.txt), Instacart, and UK grocers via Muse (clm-community-029, -038, -062, -063, -071). If those channels grow, merchants missing from them lose a path to customers.
- Platform owners treat agents as a threat to their own position: ads, data and the customer relationship (clm-community-067, -068). That only makes sense if agents redirect demand.

## Open questions

1. How large is agent-mediated purchasing in practice? No independent volume data was found; all figures are vendor or company claims.
2. Does robots.txt or self-identification matter to user-triggered agents? Muse and Comet show detection and terms, not robots.txt, doing the work (clm-community-026).
3. Do UK retailers (Tesco, Sainsbury's, Ocado, Argos) admit or block agents outside partner deals? Sainsbury's, Ocado, M&S and Argos are reported Muse launch partners (clm-community-071), but how they treat other agents is untested. This needs first-hand robots.txt and terms checks plus a controlled test.
4. Are there real cases of agents managing marketplace listings (eBay, Vinted, Etsy) for small sellers? None found.
5. How will the Amazon v. Perplexity merits phase, and terms-of-use claims in particular, resolve? Docket status needs checking (clm-community-016).
6. What happens to Reddit's large body of first-hand reports? A future pass needs a permitted access route (the official API, used within its terms).

## Confidence

- **High:** robots.txt and eBay terms content (fetched first-hand); the Ninth Circuit's holding; the existence and dates of the Cloudflare-Perplexity dispute and the Amazon-Muse block.
- **Medium:** journalist hands-on tests (single runs, but documented and consistent with each other); merchant complaints about Buy for Me (one outlet, many brands).
- **Low:** vendor CAPTCHA and blocking statistics (interested parties); individual HN anecdotes (unverifiable, skewed sample); Muse-Walmart and UK partner reports; post-August 2026 litigation steps.
- **Overall:** community evidence firmly supports the claim that *access is contested and often fails*. It only weakly supports the claim that businesses which do not open up *become invisible*: the strongest counter-example, Amazon, is closed and still dominant.
