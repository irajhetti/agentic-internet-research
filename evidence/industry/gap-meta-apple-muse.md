# Gap fill: Meta Muse and Apple Siri AI

*Topic `gap-meta-apple-muse`. Registry: `datasets/evidence/gap-meta-apple-muse.json` (42 sources, 56 claims). Company files updated: `datasets/companies/meta.json` (rewritten) and `datasets/companies/apple.json` (new). Accessed 30 November 2026.*

*Affiliation: this project is run by Codemind Ltd, which sells websites to UK small businesses. Nothing here is a recommendation to buy anything.*

## Summary

Earlier rounds of this project left two gaps. Meta's capability file had nine `unknown` keys and recorded no Meta shopping agent. The only launch evidence (clm-ai-platforms-044) was one uncorroborated outlet. Apple had not been researched at all. This note fills both gaps from primary sources: the Meta Newsroom, Meta's own Muse documentation and terms, Apple Newsroom, Apple developer documentation and news, and Apple Support.

The main findings:

1. **Muse is real, and Meta's own sources document it.** Meta announced Muse, "a personal AI agent", on 8 September 2026 for the US ([Meta](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/); clm-gap-meta-apple-muse-001). It then launched in Singapore (27 October), Australia (17 November) and the UK (23-24 November 2026, adults only), and added a Canadian grocery partner, Loblaw (clm-gap-meta-apple-muse-012 to -015). A Muse security document names its credential service `hatch-authd`, which fits the earlier "Hatch" codename reports (clm-gap-meta-apple-muse-002; clm-ai-platforms-043). The "1 November, four countries at once" report is **contradicted** by Meta's own dates (clm-gap-meta-apple-muse-003).
2. **UK partners are now confirmed by Meta itself.** Meta's UK post lists connectors for M&S, Debenhams Group, Currys, Ocado Retail, Trainline, Argos, Sainsbury's, ASOS, Jet2, LOOKFANTASTIC, MyProtein, Cult Beauty, JustPark, easyJet and JD Sports, with PayPal "coming soon" ([Meta UK](https://about.fb.com/news/2026/11/introducing-muse-in-the-uk-a-personal-ai-agent-you-control/); clm-gap-meta-apple-muse-016). This confirms clm-community-071 and resolves the Ocado and M&S doubt in clm-uk-retail-054.
3. **Muse reaches a retailer in two ways.** One is a reviewed **connector** using OAuth or API keys with scopes (clm-gap-meta-apple-muse-020, -021). The other is Muse's **own cloud browser** using the customer's stored credentials, with no agreement from the retailer (clm-gap-meta-apple-muse-017, -025). Meta says the browser route "will appear as your activity". Muse has no user-agent token, signature or published IP range (clm-gap-meta-apple-muse-009, -031). That is exactly what Amazon objected to when it blocked Muse on 20 September 2026 (clm-gap-meta-apple-muse-030).
4. **Apple's agent is app-mediated and still in beta.** Siri AI was announced on 8 June 2026 and has been a user **beta** since 14 September (clm-gap-meta-apple-muse-037, -038). It acts through App Intents that apps declare themselves (clm-gap-meta-apple-muse-042). Third-party custom actions remain a **developer preview**, and App Store submission opens "in the spring" (clm-gap-meta-apple-muse-044, -045). There is no shopping or payments schema domain (clm-gap-meta-apple-muse-043), no Apple Pay feature for agents (clm-gap-meta-apple-muse-048) and no browsing agent (clm-gap-meta-apple-muse-050). Siri AI is withheld from iOS in the EU but not, on Apple's wording, from the UK (clm-gap-meta-apple-muse-040, -041).
5. **The eBay–Muse block is unverified.** No primary source was found (clm-gap-meta-apple-muse-033). eBay's robots.txt has carried a general ban on "buy-for-me agents" in checkout since August 2026 (clm-gap-meta-apple-muse-034).

## Findings

### 1. Meta Muse: launch, regions and status

| Region | Date | Status | Evidence |
|---|---|---|---|
| US | 8 Sep 2026 | public-production (company claim) | clm-gap-meta-apple-muse-001 |
| US and Canada (small business) | 29 Sep 2026 | public-production (company claim) | clm-gap-meta-apple-muse-008 |
| Singapore | 27 Oct 2026 | public-production (company claim) | clm-gap-meta-apple-muse-012 |
| Australia | 17 Nov 2026 | public-production, connectors "roll out progressively" | clm-gap-meta-apple-muse-013 |
| Canada: Loblaw connector | 18 Nov 2026 | public-production (company claim) | clm-gap-meta-apple-muse-014 |
| UK | 23-24 Nov 2026, 18+ | public-production (company claim) | clm-gap-meta-apple-muse-015 |
| EU / Germany | none found | not-found | clm-gap-meta-apple-muse-003 |

All of these come from Meta's newsroom. They are launch claims; nobody in this project has tested Muse. Muse is available in the Muse app, on the web at muse.ai and inside WhatsApp. It runs in a dedicated cloud VM with its own browser (clm-gap-meta-apple-muse-004) and is free for most uses, with paid plans (clm-gap-meta-apple-muse-001, -015). Meta says Muse conversations are kept out of its advertising systems, but training on Muse interactions is on by default (clm-gap-meta-apple-muse-056). The Muse Terms of Service (effective 17 November 2026) set the minimum age at 18. UK and EU users are referred to separate terms, which we did not fetch (clm-gap-meta-apple-muse-026).

### 2. How Muse authenticates to retailers

The task asked whether Muse uses **stored credentials or a scoped integration**. Meta's documents say it uses both, depending on the retailer.

- **Scoped connectors.** The [Connector Platform docs](https://platform.muse.ai/docs) ask partners for "OAuth client credentials or an API key" plus requested scopes, and for API or MCP documentation. They also ask partners to offer a read-only option where possible (clm-gap-meta-apple-muse-021). Submissions are login-gated and reviewed for functional, security and legal requirements, with end-to-end tests (clm-gap-meta-apple-muse-020). The UK post says some connectors let a user link a personal account so Muse can "reorder your usual shop" (clm-gap-meta-apple-muse-017).
- **Browser with stored credentials.** For sites without a connector, Muse "navigates the website without a linked account" or signs in with credentials held in a per-user secure store. In Meta's [security blog](https://muse.ai/blog/security-and-safety-for-ai-agents-our-approach-with-muse), OAuth tokens sit in the user's VM and the agent sees only surrogate tokens. A separate Sentinel process swaps in real credentials at the network boundary, and passwords are injected into the browser at the point of need (clm-gap-meta-apple-muse-007). Meta says Muse has "no visibility into people's passwords or payment methods" (clm-gap-meta-apple-muse-007).

Sainsbury's is listed by Meta as a connector, yet its own release says Muse "shops the Sainsbury's website ... as a customer would" and does not say how Muse signs in (clm-gap-meta-apple-muse-019). Whether Sainsbury's is an API connector or a sanctioned browser flow is still unclear.

### 3. Checkout and payment

- Purchases need explicit approval every time (clm-gap-meta-apple-muse-023; [Meta UK control post](https://about.fb.com/news/2026/11/muse-now-available-in-the-uk-muse-does-the-work-you-stay-in-control/)).
- Connector guidelines say "Sending the user to finish the entire checkout does not meet the completion requirement" and encourage guest checkout (clm-gap-meta-apple-muse-022). Before commitment, a connector must show the seller, the full price, any recurring charges and the refund policy, and it must issue receipts. Payment writes are always "Allow once" or "Deny". New money-movement tools are not approved (clm-gap-meta-apple-muse-023).
- Payment runs through Stripe's Link. The UK post calls it "Onelink (built by Stripe)", and the discrepancy is unexplained. Link issues a single-use card tied to one merchant, one amount and a time window (clm-gap-meta-apple-muse-005, -006, -018). Shop Pay was "coming soon" in September and is listed as available in the UK post. PayPal is "coming soon" (clm-gap-meta-apple-muse-016, -018).
- Sainsbury's says orders still go through its own checkout, with its usual confirmation (clm-gap-meta-apple-muse-019).
- Connectors are expected to support order status, cancellations, returns and refunds "where the product offers them" (clm-gap-meta-apple-muse-024). That is a documentation requirement, so `order_tracking` and `returns_refunds_support` are recorded as **announced**, not production.

### 4. Meta's published agent and crawler policy

- [Meta's crawler page](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers) documents `meta-externalagent` (training and indexing) and `meta-externalfetcher`. The fetcher serves user requests, including "helping AI navigate websites to complete tasks", and "may bypass robots.txt rules". The page lists no IP ranges and does not mention Muse (clm-gap-meta-apple-muse-010).
- The Muse security blog gives website operators no way to recognise, allow, block or opt out of Muse (clm-gap-meta-apple-muse-011). Search Engine Journal confirmed Muse has no user-agent token (clm-gap-meta-apple-muse-031).
- Meta guards its own sites more tightly. muse.ai's robots.txt opens with a notice that automated collection needs written permission. It fully disallows GPTBot, ClaudeBot, Google-Extended, Amazonbot and Applebot-Extended, and gives user-triggered agents path-level rules (clm-gap-meta-apple-muse-027). facebook.com's robots.txt disallows the whole site to every agent it does not list (clm-gap-meta-apple-muse-028). Facebook's terms ban automated access without permission (clm-gap-meta-apple-muse-029).
- The Muse terms make the **user** responsible for Muse's actions and for any financial loss. They require users to comply with connected services' terms and forbid circumventing third-party terms or bypassing CAPTCHAs (clm-gap-meta-apple-muse-026).

Meta asks other agents to identify themselves and seek permission on its own sites. It sends Muse to other people's sites with no identifier, and the terms put the burden of compliance on the user.

### 5. Amazon and eBay

- **Amazon (verified-multiple, secondary).** From 20 September 2026 Muse users met a notice that "access by an unauthorized AI agent violates Amazon's Conditions of Use". Amazon cited no notice from Meta, no self-identification and concerns over credential handling (clm-gap-meta-apple-muse-030; [TechRepublic](https://www.techrepublic.com/article/news-amazon-blocks-meta-muse/), [SEJ](https://www.searchenginejournal.com/amazon-blocked-metas-muse-and-robots-txt-had-nothing-to-say/590494/)). Both outlets rely on GeekWire and The Verge reporting and on the notice text. We fetched no Amazon statement.
- **eBay (unverified).** We found no primary source for a November 2026 eBay block. eBay's robots.txt files do not name Muse, and they block `meta-externalagent` but not `meta-externalfetcher` (clm-gap-meta-apple-muse-035); the eBay Inc. news index has no Muse story, and the UK User Agreement names no AI agent (clm-gap-meta-apple-muse-033). The search budget for this session was used up, so we could not search news coverage; the report is neither confirmed nor refuted. eBay already prohibits, in robots.txt, "buy-for-me agents, LLM-driven bots, or any end-to-end flow" that places orders without human review, and it directs approved integrations to its API (clm-gap-meta-apple-muse-034). Its User Agreement bans sharing login credentials with third parties (clm-gap-meta-apple-muse-036). Muse's human-approval step may or may not count as "human review" under that wording.
- **Shopify (reported).** By contrast, Shopify was reported to be expanding support for Muse purchases through Shop Pay (clm-gap-meta-apple-muse-032).

### 6. Apple: Siri AI and App Intents

| Item | Date | Status | Evidence |
|---|---|---|---|
| Siri AI announced (WWDC) | 8 Jun 2026 | announced | clm-gap-meta-apple-muse-037 |
| Siri AI for users, English | 14 Sep 2026 | **pilot-beta** | clm-gap-meta-apple-muse-038 |
| Siri AI in five more languages | 26 Oct 2026 | pilot-beta | clm-gap-meta-apple-muse-039 |
| Third-party custom actions (Developer Preview) | opened to all developers 3 Nov 2026 | pilot-beta (developers only) | clm-gap-meta-apple-muse-044, -045 |
| App Store apps with Siri AI custom actions | "in the spring" | announced | clm-gap-meta-apple-muse-045 |
| App Intents (Siri, Shortcuts, Spotlight) | since iOS 16 | public-production | clm-gap-meta-apple-muse-042 |
| Shopping or payment schema domain | none | not-found | clm-gap-meta-apple-muse-043 |
| Apple Pay for agents | none | not-found | clm-gap-meta-apple-muse-047, -048 |

- Apple describes Siri AI as taking "systemwide app actions" and running multi-step tasks across apps. Named third-party integrations include WhatsApp and Audible, with Outlook, Notability and Tripsy "coming soon" ([Apple](https://www.apple.com/newsroom/2026/09/siri-ai-a-profoundly-more-capable-and-personal-assistant-is-here/); clm-gap-meta-apple-muse-038).
- The [Siri AI Developer Preview docs](https://developer.apple.com/documentation/appintents/siri-ai-developer-preview) use a retail example: asking whether sneakers liked in an app are on sale. They also say the preview is unavailable to external TestFlight testers and App Store builds (clm-gap-meta-apple-muse-044). In effect, a shop's own app cannot yet offer Siri AI custom actions to customers.
- The [app schema domains](https://developer.apple.com/documentation/appintents/app-schema-domains) cover mail, messages, photos, calendar, maps and similar, but nothing for shopping, ordering or payments (clm-gap-meta-apple-muse-043).
- **Apple Pay.** The iOS 27 additions are an enhanced payment sheet and Tap to Share; neither involves agents (clm-gap-meta-apple-muse-048). The only payment feature attached to Siri AI is splitting a bill with Apple Cash, in the US (clm-gap-meta-apple-muse-047).
- **Model and tooling.** Apple's Foundation Models were "built with Google's Gemini models". Xcode 27 adds MCP and Agent Client Protocol support for developer tooling (clm-gap-meta-apple-muse-046). This concerns coding agents, not commerce.
- **UK availability.** Apple withholds Siri AI from iOS, iPadOS and watchOS in the EU, blaming the DMA and the rejection of its proposed "Trusted System Agent" (clm-gap-meta-apple-muse-040), and from mainland China. None of its statements exclude the UK, and English is supported (clm-gap-meta-apple-muse-041), so the beta appears available to UK users. Apple's UK page does not say so outright.
- **Applebot policy.** [Applebot-Extended](https://support.apple.com/en-us/119829) only controls whether crawled data trains Apple's models. It does not crawl and does not affect search. Applebot can be verified by reverse DNS and published IP ranges (clm-gap-meta-apple-muse-050). No user-triggered Siri fetcher is documented.
- **Apple's own site.** apple.com's robots.txt gives ChatGPT-User, GPTBot and OAI-SearchBot an allow-only group. Other AI agents fall under the general rules (clm-gap-meta-apple-muse-051). Apple's 2009 website terms ban "robot", "spider" and "page-scrape" access (clm-gap-meta-apple-muse-052). Apple says Siri AI terms and usage policies will follow (clm-gap-meta-apple-muse-045). The October 2026 App Review update contained nothing on agents (clm-gap-meta-apple-muse-049).

### 7. Two models of agentic action

Meta and Apple take opposite routes (clm-gap-meta-apple-muse-053). Muse goes to the business: through a connector the business builds and Meta approves, or through Muse's own browser acting as the customer. The browser route needs no consent from the business and shows it no identifier. Siri AI acts only through actions an app declares, so a business is reachable only if it ships an app with App Intents, and custom commerce actions are not yet shippable. For a small business with a website and no app, Muse can reach it today without its involvement, while Siri AI cannot reach it at all.

## Contradicting evidence

Evidence against, or complicating, the hypothesis "open your business to AI agents or risk becoming invisible":

- **Retailers can be reached without opening anything.** Muse's browser route reaches any retailer website, with or without its cooperation (clm-gap-meta-apple-muse-017, -025). Invisibility is not the default risk for a website. The question is whether the agent is identifiable and allowed.
- **The largest marketplaces close the door.** Amazon blocked Muse (clm-gap-meta-apple-muse-030). eBay bans buy-for-me agents at checkout (clm-gap-meta-apple-muse-034) and bans credential sharing (clm-gap-meta-apple-muse-036). Closing to agents did not make these marketplaces invisible.
- **Opening means joining a gated, curated programme.** Muse's connector route is review-gated and editorially featured (clm-gap-meta-apple-muse-020). Apple's route requires an app and is not yet open for App Store release (clm-gap-meta-apple-muse-044, -045). The UK launch partners are large chains, not small businesses (clm-gap-meta-apple-muse-016).
- **Apple's agent has no commerce layer.** There is no shopping schema and no agent payments, and Siri AI is a beta (clm-gap-meta-apple-muse-038, -043, -048). On Apple devices, being "agent-ready" currently means having a good app, not a good website.
- **Meta's agent does not follow the norms it applies to others.** Muse is unidentified and Meta's fetcher may bypass robots.txt, while Meta's own robots.txt files block others (clm-gap-meta-apple-muse-009, -010, -027, -028). Robots.txt and published crawler policy are weak levers on user-triggered agents.

Evidence for the hypothesis:

- Large UK retailers chose to partner with Muse within days of the UK launch rather than leave it to browse unguided. Sainsbury's said it worked "directly with Meta to shape how Muse shops" (clm-uk-retail-042; clm-gap-meta-apple-muse-016). That suggests large firms see a cost in being reached only by an unguided agent.
- Connector guidelines reward businesses that complete checkout, order status and returns inside the agent (clm-gap-meta-apple-muse-022, -024). A business with those capabilities gets a better placement path, including editorial featuring.

## Open questions

1. Which UK connectors use APIs and which are sanctioned browser flows? Sainsbury's wording points to browsing (clm-gap-meta-apple-muse-019).
2. Does any UK retailer, or eBay, detect and block Muse's browser route? The eBay report needs a primary source (clm-gap-meta-apple-muse-033).
3. How do retailers tell Muse sessions apart, given no user-agent or signature? Amazon has not said (clm-gap-meta-apple-muse-030, -031).
4. What do Meta's separate EU/UK Muse terms say, and what did the CMA ask Meta to change (clm-gap-meta-apple-muse-055)? Neither the EU/UK terms nor any CMA statement was fetched.
5. Is "Onelink" a rename of Stripe's Link or a different product (clm-gap-meta-apple-muse-018)?
6. Meta's Help Centre article "How your Muse agent browses the web" sat behind a cookie wall and could not be read. It may answer questions 2 and 3.
7. Will Apple add commerce or payment schema domains, or an agent role for Apple Pay, when Siri AI custom actions open to the App Store in spring? What will the promised Siri AI usage policies say (clm-gap-meta-apple-muse-045)?
8. Is Siri AI officially supported in the UK, and in English (UK) specifically (clm-gap-meta-apple-muse-041)?

## Confidence

- **High**: the existence and dates of Muse's launches and Apple's Siri AI milestones, and the text of Meta's and Apple's documentation, terms and robots.txt files. All were fetched first-hand from primary sources on 30 November 2026.
- **Medium**: Muse's credential and payment safeguards. They are consistent across Meta documents but are company claims, not audited. The UK connector list is a company claim; no connector was tested.
- **Medium**: the Amazon block. Two secondary outlets report it, both relying on the same upstream reporting and the notice text.
- **Low**: the eBay block (no primary source; news search unavailable this session) and the Walmart partnership (The Grocer only, clm-gap-meta-apple-muse-054). Whether Siri AI is officially offered in the UK is an inference from Apple's exclusion lists.
- **Not verified**: anything about how Muse behaves on real UK retailer sites, which needs a controlled test under AGENTS.md section 2 rules.
