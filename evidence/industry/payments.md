# Agent payments: card networks, payment providers and the UK angle

*Evidence note, topic `payments`. As of 30 November 2026. Registry: `datasets/evidence/payments.json` (62 sources, 61 claims). Company files: `datasets/companies/visa.json`, `mastercard.json`, `stripe.json`, `paypal.json`.*

*Disclosure: this project is affiliated with Codemind Ltd, which sells websites to UK small businesses (InstaWebsite). Nothing here is a product recommendation.*

## Summary

The working paper's hypothesis is that businesses must open themselves to AI agents or risk becoming invisible. For the **payment** layer specifically, the evidence from late 2026 points to three conclusions:

1. **The rails are being built fast, but they are still in pilots.** Visa, Mastercard, American Express, Stripe, PayPal, Adyen, Worldpay, Checkout.com and Klarna all launched agent-payment programmes between April 2025 and November 2026. In Europe, though, every live agent payment we found was a controlled pilot, and no company disclosed transaction volumes (clm-payments-011).
2. **Merchants mostly do not need new payment plumbing to be paid by an agent.** Network tokens, passkeys and processor-side integrations are designed so a merchant can accept an agent's payment through its existing card acceptance (clm-payments-051, clm-payments-023). This argues *against* a strong version of the hypothesis: payment is not where a small business becomes invisible. The gate sits upstream, in discovery, bot policy and checkout structure.
3. **The flagship consumer surface pulled back.** OpenAI launched in-chat Instant Checkout in September 2025. In March 2026 it said the first version "did not offer the level of flexibility" it wanted and moved ChatGPT towards product discovery, with checkout handled by the merchant (clm-payments-030, clm-payments-031). Liability for agent mistakes is still unresolved (clm-payments-049), and the UK regulators we checked have published no agent-specific rules (clm-payments-056, clm-payments-058).

Overall, the payment rails are ready for small merchants sooner than consumers, regulators and dispute rules are ready for agents.

## Findings

### 1. Card networks: tokens, agent identity and passkeys

**Visa.** Visa Intelligent Commerce was announced on 30 April 2025. It offers tokenised "AI-ready" credentials, spending limits set by the consumer, and commerce signals sent back to Visa, with named collaborators including Anthropic, OpenAI, Microsoft, Mistral AI and Perplexity. The release gave no timeline (clm-payments-001; https://corporate.visa.com/en/sites/visa-perspectives/newsroom/product-drop-intelligent-commerce.html).

On 14 October 2025 Visa published the Trusted Agent Protocol (TAP), built with Cloudflare on HTTP Message Signatures and aligned with Web Bot Auth. It lets an approved agent sign its intent, the consumer's identity and optional payment data, so a merchant can tell it apart from a bot (clm-payments-002, clm-payments-003; https://github.com/visa/trusted-agent-protocol). Cloudflare says Mastercard's Agent Pay uses the same Web Bot Auth layer (clm-payments-004; https://blog.cloudflare.com/secure-agentic-commerce/). For small merchants, agent recognition is therefore likely to come from their CDN or bot-management vendor, not from code they write themselves.

Visa's European rollout went in three stages:
- **Agentic Ready**, launched on 17 March 2026 in Europe including the UK. It is an issuer-readiness programme that Visa describes as controlled, production-grade testing (clm-payments-006). Barclays, HSBC UK, Nationwide and Revolut were among the early issuers (clm-payments-007).
- **Intelligent Commerce Connect**, launched on 9 April 2026 and still in pilot with six named partners (clm-payments-008). Worldpay independently confirms the pilot status.
- **Live purchases** announced on 2 July 2026. AI agents bought from four named merchants (lastminute.com, Frasers, Cleverbridge, BrickDepot) through 31 issuers, including Barclays, HSBC UK, Lloyds Banking Group, NatWest, Nationwide and Revolut (clm-payments-009; https://www.visa.co.uk/about-visa/newsroom/press-releases.3457328.html).

Every transaction in the programme used Visa Payment Passkeys, which Visa says support European Strong Customer Authentication (clm-payments-010). In this design the cardholder authenticates when they delegate to the agent. SCA is not waived for agents. lastminute.com described the work as "Early days".

**Mastercard.** Agent Pay and Mastercard Agentic Tokens launched on 29 April 2025, with Microsoft as the first AI platform partner and Braintree and Checkout.com among the acceptance partners (clm-payments-012). On 2 March 2026 Santander and Mastercard announced "Europe's first live end-to-end payment executed by an AI agent". It ran in a controlled environment, and the release says it "does not constitute a commercial rollout at this stage" (clm-payments-014; https://www.santander.com/en/press-room/press-releases/2026/03/santander-and-mastercard-complete-europes-first-live-end-to-end-payment-executed-by-an-ai-agent).

By 2 June 2026 Mastercard said all its European issuers were enabled at network level. Banks had completed controlled live transactions with passkeys on Priceless.com, which is Mastercard's own experiences platform (clm-payments-015). None of the 36 banks on that list is headquartered in the UK (clm-payments-016). Instead, in a UK post, Mastercard announced "Proto", a sandbox for testing agent discoverability, payment experience and dispute handling, due to be live in the UK in August 2026 (clm-payments-017; https://newsroom.mastercard.com/news/europe/en-uk/perspectives/en-gb/helping-the-uk-get-ai-ready/). In June 2026 Mastercard added Agent Pay for Machines, for low-value payments between machines across cards, accounts and stablecoins (clm-payments-018). Mastercard's September 2025 target of enabling every US cardholder by the 2025 holiday season could not be verified (clm-payments-013).

**American Express.** In 2026 Amex introduced an ACE Developer Kit and announced "Amex Agent Purchase Protection", through which it *intends* to protect eligible card members and merchants from charges caused by errors of registered agents. Amex describes this as a future intention, with terms to apply (clm-payments-040; https://www.americanexpress.com/en-us/newsroom/amex-for-business/agentic-commerce-business-playbook/). It is the only announced consumer-side protection against agent error that we found, and we found no evidence it is yet in force.

### 2. Payment providers and wallets

**Stripe.** Stripe co-developed OpenAI's Agentic Commerce Protocol (ACP) and launched the Agentic Commerce Suite on 11 December 2025. Named platforms include Wix, Squarespace, WooCommerce, Etsy and BigCommerce, so small businesses are likely to reach agents through their website platform (clm-payments-020; https://stripe.com/newsroom/news/agentic-commerce-suite).

Stripe's documentation lists Shared Payment Tokens (SPTs) as available in GB and most EEA countries. An SPT is a scoped grant of the customer's card, limited by currency, maximum amount and expiry. The documentation also says Stripe may use network agentic tokens from Mastercard, Visa and the Amex ACE Kit (clm-payments-022, clm-payments-023; https://docs.stripe.com/agentic-commerce/concepts/shared-payment-tokens). The SPT documentation is labelled "Public preview" and its examples use a ".preview" API version; Stripe's agentic seller terms are labelled Preview, and some features are in private preview (clm-payments-021, clm-payments-024).

Stripe also documents "machine payments" for pay-per-call APIs over its Machine Payments Protocol and Coinbase's x402. Stablecoin acceptance is open to US businesses except those in New York; elsewhere it is available on request (clm-payments-027). Stripe supports Google's Universal Commerce Protocol (UCP) as well (clm-payments-028), so it backs several protocols rather than one.

**PayPal.** On 28 October 2025 PayPal announced "Agent Ready" for payments and "Store Sync" for catalogue discovery (clm-payments-033; https://newsroom.paypal-corp.com/2025-10-28-PayPal-Launches-Agentic-Commerce-Services-to-Power-AI-Driven-Shopping). The same day it agreed with OpenAI to bring PayPal checkout to ChatGPT in 2026 (clm-payments-034). In January 2026 PayPal said these services were live on Microsoft Copilot and Perplexity, with ChatGPT and Gemini "coming soon" (clm-payments-035). Its current documentation covers checkout through ACP in ChatGPT Apps and through UCP in Google AI Mode and Gemini (clm-payments-036). Merchants have to request access with a form (clm-payments-037).

The most concrete UK consumer example we found is Hey Savi, a fashion search app. On 2 June 2026 it launched in-app checkout through PayPal, with Debenhams Group as the first retailer. The companies call it the UK's first platform of this kind (clm-payments-038).

**Others.**
- **Adyen** markets "Adyen Agentic" (feed, cart and payments) for ACP and UCP. Its UK page shows a US availability badge (clm-payments-042).
- **Klarna** became the first non-card method in Adyen Agentic on 19 November 2026 (clm-payments-043). It also launched an Agentic Product Protocol for discovery (clm-payments-044) and backs both AP2 and UCP (clm-payments-045).
- **Checkout.com** adopted ACP in November 2025 (clm-payments-046).
- **Worldpay** says it works across ACP and UCP and detects agent transactions using Ravelin (clm-payments-061).

### 3. Protocols for machine and agent payments

- **Google's AP2** was announced on 16 September 2025 with more than 60 organisations (clm-payments-052).
- **x402** came from Coinbase. On 14 July 2026 it moved to a Linux Foundation body with 40 members, including Visa, Mastercard, American Express, Stripe, Adyen and Google (clm-payments-053; https://x402.org/linux-foundation-announces-operational-launch-of-x402-foundation-to-standardize-internet-native-payments-for-ai-agents-and-applications/).
- **Skyfire** offers a "Know Your Agent" identity token. It claims the token is accepted by "the majority of the commercial internet", which we could not corroborate (clm-payments-054).

The card networks have joined the stablecoin-oriented protocols rather than competing with them. This lowers the risk of a format war for merchants, but it is not evidence that any of these protocols is being used.

### 4. UK regulation: SCA, VRPs and policy

- **SCA.** Regulation 100 of the Payment Services Regulations 2017 requires strong customer authentication whenever a payer initiates an electronic payment. For remote payments it must be dynamically linked to the amount and the payee (clm-payments-055; https://www.legislation.gov.uk/uksi/2017/752/regulation/100). Card schemes deal with this through passkeys at the moment of delegation.
- **FCA guidance.** The FCA's SCA page was last updated in February 2023 and says nothing about agents (clm-payments-056). We found no FCA primary statement on agentic payments.
- **VRPs.** HM Treasury's National Payments Vision (November 2024) limited the first Variable Recurring Payments pilot to lower-risk uses such as paying bills. It asked the FCA to work separately on an e-commerce model (clm-payments-057). Open Banking Ltd describes VRPs as ongoing permission within agreed limits, mandated only for sweeping between a customer's own accounts (clm-payments-059). That structure resembles an agent spending mandate, but we found no agent product built on UK VRPs.
- **Policy direction.** An HM Treasury committee update dated 2 July 2026 names agentic payments among the functions future retail payments infrastructure should support. It notes that agentic AI payments may need new rules (clm-payments-058; https://www.gov.uk/government/publications/national-payments-vision/payments-vision-delivery-committee-update-roles-and-responsibilities-in-the-future-retail-payments-ecosystem).

### 5. Company agent policies (robots and terms)

**Visa.** The robots.txt files for www.visa.co.uk and usa.visa.com contain no rules naming AI crawlers. Visa's UK legal page has no clause on automated access that we found (clm-payments-060).

**Stripe** is the most explicit of the four:
- docs.stripe.com declares `Content-Signal: ai-train=yes, search=yes, ai-input=yes` (clm-payments-029).
- Clause 1.7 of its Services Agreement makes a business that uses an AI agent responsible for that agent's actions (clm-payments-025).
- Its consumer Onelink terms treat agent purchases as authorised by the consumer, even when "caused by bugs, hallucinations and/or misinterpretations" (clm-payments-026; https://stripe.com/gb/legal/consumer).
- Its seller terms make the merchant the merchant of record. The merchant is responsible for fraud, refunds and disputes (clm-payments-024).

**PayPal** publishes an llms.txt with "Notes for agents". Its user agreement returned HTTP 403 to our client (clm-payments-039).

**Mastercard.** www.mastercard.com refused all of our automated requests, robots.txt included (clm-payments-019), so we could not read its AI-crawler rules.

## Contradicting evidence

- **Instant Checkout retreat.** OpenAI's March 2026 statement (clm-payments-031) is the strongest evidence against "agents will check out for you". The most visible native agent checkout was scaled back within six months. One secondary source claims only around 30 Shopify merchants completed onboarding before the feature was discontinued; no primary source confirms this (clm-payments-032).
- **Pilots and no volumes.** Santander states plainly that its payment was not a commercial rollout (clm-payments-014). Mastercard's European transactions ran on its own platform (clm-payments-015). Neither network has published volumes (clm-payments-011).
- **Unresolved liability.** Worldpay says no liability shift exists. Disputes short of outright fraud, such as an agent buying the wrong item, remain largely unresolved, and EMVCo has only just set up a task force (clm-payments-049). Stripe's consumer terms put the risk of agent error on the consumer (clm-payments-026), while Amex has only announced an intention to offer protection (clm-payments-040). This inconsistency is itself a barrier to adoption.
- **Consumer reluctance.**
  - Checkout.com: 24% of consumers will never delegate purchases to AI, and 27% trust no organisation to run a shopping agent (clm-payments-048).
  - Amex: only 15% of US consumers are comfortable with an agent buying high-value items (clm-payments-041).
  - Worldpay: 95% of consumers report at least one concern (clm-payments-050).
- **Little merchant work needed for payment.** Agent payments mostly flow through existing card acceptance (clm-payments-051). On this topic, then, a small merchant risks little invisibility by doing nothing about payments. Any effect on visibility would come from discovery and bot blocking, which are covered in other topic notes.
- **UK gap.** Mastercard's list of banks contains no UK bank (clm-payments-016). The UK's Mastercard initiative is a sandbox (clm-payments-017), and UK regulators have issued no agent rules (clm-payments-056, clm-payments-058).

## Evidence that supports the hypothesis

- **Coverage.** The big UK card issuers (Barclays, HSBC UK, Lloyds, NatWest, Nationwide) are named in Visa's live European programme (clm-payments-009). If it scales, agent payment could reach most UK cardholders quickly.
- **Investment.** Every major network and PSP has shipped or announced agent payment products, and competitors share the same protocols (clm-payments-052, clm-payments-053).
- **Consumer demand.** Some UK consumers are open to delegating purchases: 40% would let an agent handle routine buying, up to about £200 (clm-payments-047).
- **Infrastructure assumes agents.** Merchant-side identity schemes such as TAP and Web Bot Auth assume that agent traffic will be authenticated and admitted rather than blocked. Merchants whose bot defences cannot recognise signed agents may lose those sales (clm-payments-003, clm-payments-004).

## Open questions

1. What volume and value of agent-initiated card payments ran in the UK in 2026? No network or issuer has disclosed figures.
2. Did Mastercard's US cardholder enablement (target: holiday 2025) and the UK Proto sandbox (due August 2026) actually happen? (clm-payments-013, clm-payments-017)
3. Is the PayPal wallet live in ChatGPT after OpenAI's March 2026 change? PayPal's documentation describes ACP inside ChatGPT Apps, but we did not verify consumer availability.
4. Will the FCA or the Payment Systems Regulator treat agent-initiated payments as payer-initiated or merchant-initiated for SCA purposes? Will e-commerce VRPs become a way to fund agent mandates?
5. How will card schemes allocate liability for agent errors short of fraud (EMVCo task force)? Will other issuers match Amex's Agent Purchase Protection?
6. Can UK small merchants on Wix, Squarespace or WooCommerce receive agent orders through Stripe's suite or PayPal Store Sync, and are those services offered to UK sellers yet? The documentation says "select European countries" (clm-payments-021). Adyen's agentic page signals US availability only.
7. What are Mastercard's and PayPal's terms on automated access? Both blocked our client.

## Confidence

- **High** that the products and programmes exist, with their announcement dates. These come from primary releases and documentation fetched on 30 November 2026; 59 of 62 sources are verified.
- **High** that European agent payments were controlled pilots with no disclosed volumes as of late 2026. Visa, Mastercard and Santander say so in their own words.
- **Medium** on the UK position. Visa's UK issuer list is a company claim. We found no UK primary regulatory statement on agents, which may be a gap in our search: the web-search budget ran out partway through, so later checks used direct fetches of known primary URLs only.
- **Medium** that small merchants need little payment-side work to accept agent payments. This rests on processor statements and Stripe's documentation, not on observed merchant experience.
- **Low** on adoption and scale. Survey figures come from companies that sell agentic products. Instant Checkout adoption numbers are unverified. Skyfire's acceptance claim is unverified.

**Not verified:**
- the content of Mastercard's September 2025 release (mastercard.com returned 403);
- PayPal's user agreement (403);
- whether Mastercard's Proto went live;
- Stripe's reported October 2026 expansion of SPTs to Klarna and Affirm, and its Sessions 2026 Google/Gemini partnership (seen only in search snippets, so excluded from the registry);
- the FCA's agentic-AI priorities reported by trade newsletters (no primary source found).
