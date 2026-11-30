# Gap fill: UK agent payments and the law

*Evidence note, as of 30 November 2026. Registry: `datasets/evidence/gap-uk-agent-payments-law.json` (55 sources, 55 claims). This note answers the UK-specific open questions left in `evidence/industry/payments.md` and `evidence/regulatory/regulation.md`. Affiliation: the project is run by Codemind Ltd, which sells websites to UK small businesses; nothing here is a product recommendation.*

**Method limit.** The shared web-search budget was used up before this task started, so no search engine was used. Every source here was fetched directly from a known primary URL, or reached by browsing an official listing, feed or link on such a page. Findings that something does not exist ("absence findings") are therefore weaker than usual and are marked `unverified` where the gap could be a search gap.

## Summary

- **SCA has not changed, and will not change for agents before 2027 at the earliest.** Regulation 100 of the Payment Services Regulations 2017 (PSRs) was still in force on 29 November 2026 (clm-gap-uk-agent-payments-law-001). HM Treasury's response to its July 2026 consultation, which asks directly whether authentication, consent and liability rules need changing for agentic payments, had not been published by 30 November (004, 005). The Payments Forward Plan puts that response in Q4 2026 and the FCA rules and statutory instrument in 2027-2028 (003).
- **No UK authority has said whether an agent-triggered payment is payer-initiated or merchant-initiated.** The FCA's general test is whether any action of the payer is needed to trigger the payment. Its May 2026 Approach Document applies that test but does not mention agents (006, 007). In practice the card networks are sidestepping the question: Visa says every agent transaction in its European programme was authenticated with a passkey to support SCA compliance (010).
- **Commercial VRP exists, but not yet for e-commerce, and not for agents.** UK Payments Initiative (UKPI) went live in June 2026 for charities, government, utilities and financial services, and says it is now designing retail and e-commerce protections (017, 018). None of its pages mention AI agents (019).
- **UK banks are in the Visa pilots but not, publicly, in Mastercard's.** Visa names Barclays, HSBC UK, Lloyds Banking Group, Nationwide, NatWest, Revolut and Vanquis Bank as issuers that completed live agent transactions (025). We found no announcement that Mastercard's UK Proto sandbox went live in August 2026, or that UK issuers were enabled for Agent Pay (031).
- **Agent-error protection is US-only.** Amex Agent Purchase Protection's published terms cover only certain US credit cards and describe a future product (034, 035). EMVCo's draft agentic framework deals with consumer intent, not liability (036-038).
- **Legal questions remain open, though the statute text points one way.** No UK authority addresses agents under the Computer Misuse Act (043). On the text of the Consumer Contracts Regulations, cancellation rights attach to distance contracts whoever presses the button, but the "order with obligation to pay" rule assumes a human (046, 047). PSD3 and the EU Payment Services Regulation were not adopted at 30 November 2026; Parliament's second reading is forecast for 14 December 2026 (051).

## Findings

### 1. Strong Customer Authentication and the payer- versus merchant-initiated question

The UK rule is unchanged. PSRs regulation 100 requires SCA when a payer "initiates an electronic payment transaction". legislation.gov.uk shows it up to date to 29 November 2026, with only a power to amend outstanding (clm-gap-uk-agent-payments-law-001; https://www.legislation.gov.uk/uksi/2017/752/regulation/100). The government's commitment to "commence revocation" of the SCA regulations, so the FCA can write outcomes-based rules, is restated in the July 2026 consultation (002; https://www.gov.uk/government/consultations/modernising-payment-services-regulation/modernising-payment-services-regulation-consultation).

The timetable is set by the Payments Forward Plan (26 February 2026): the Treasury response to the assimilated-law consultation in Q4 2026, then FCA consultations and a Treasury statutory instrument in 2027-2028. The plan says this work will deliver "updates to the Strong Customer Authentication regime" and consider whether regulation needs to change "to support agentic AI payments" (003; https://www.gov.uk/government/publications/payments-forward-plan/payments-forward-plan-accessible-version). As at 30 November the consultation page, which closed on 6 October, carried no outcome (004). Question 15 is the agent question: do authentication, consent and liability for unauthorised transactions "need updating" (005)?

On payer- versus merchant-initiated payments, the only primary UK text we found is the FCA's general test. Paragraph 20.9 of the Payment Services Approach Document (version 8, May 2026) says payee-initiated transactions, including "merchant initiated transactions" under a mandate, are outside SCA only if no action of the payer is needed to trigger them. Setting up a mandate remotely needs SCA (006; https://www.fca.org.uk/publication/finalised-guidance/fca-approach-payment-services-electronic-money-2017.pdf). An agent acting on a live instruction from its user looks more like a payer-initiated payment under this test. An agent acting under a standing mandate may fit the MIT model, but only if it does not count as "an action of the payer". No regulator has said which applies (007). The FCA's SCA page has not been updated since February 2023 (008). Its new agentic AI page asks firms to consider "whether it is appropriate to accept payments instructed by an AI agent" but gives no classification (009; https://www.fca.org.uk/firms/innovation/ai-approach/agentic-ai).

Industry has settled the practical question for now by authenticating every agent payment. Visa says all Agentic Ready transactions used Visa Payment Passkeys "in support of issuer's compliance with Strong Customer Authentication" (010; https://www.visa.co.uk/about-visa/newsroom/press-releases.3457328.html). This is a company claim. It also suggests the pilots are not testing MIT-style exemptions.

### 2. Liability for agent payments under the existing PSRs

Three PSRs provisions frame the liability question until HM Treasury acts:

- Regulation 67: a payment is authorised only if the payer consented in the form agreed with its payment service provider. Consent may be given "via the payee or a payment initiation service provider". Software agents are not mentioned (011).
- Regulation 77(4)(d): except for fraud, a payer is not liable for unauthorised transactions where the instrument was used for a distance contract. So if an agent's purchase is held unauthorised, an online consumer is well protected (012).
- Regulation 79: a refund right for payee-initiated payments where the amount was not specified and exceeded what the payer could reasonably expect. This would cover open-amount mandates structured as payee-initiated (013).

The open issue is whether a purchase outside the user's instructions, made by an agent the user did authorise, is "unauthorised" under regulation 67. That is exactly what Question 15 asks. The PSR has said nothing on agents: its 2026/27 plan and its news to 30 November cover card fees, APP fraud, infrastructure, open banking and its own merger into the FCA (014, 015; https://www.psr.org.uk/news-and-updates/latest-news/).

### 3. Commercial and e-commerce VRP as a funding route for agent mandates

Variable recurring payments have the features an agent spending mandate needs: limits set by the customer, authentication at the bank, and mandates that can be revoked at once. UKPI describes cVRP in exactly these terms (020; https://www.ukpaymentsinitiative.co.uk/about-cvrp/). The status is:

- The FCA said in December 2025 that UKPI, formed by 31 firms, would run a commercial VRP scheme, with first payments expected in Q1 2026. VRPs were then about 16% of open banking payments (016; https://www.fca.org.uk/news/news-stories/open-banking-2025-progress; https://www.openbanking.org.uk/news/an-industry-first-the-uks-new-commercial-open-banking-scheme/).
- UKPI said on 4 June 2026 that it had launched with live consumer payments and a published rulebook. Wave 1 covers charities, government, utilities and financial services only (017; https://www.ukpaymentsinitiative.co.uk/ukpi-is-ready-for-business/).
- By September 2026 UKPI had 25 shareholders (the nine largest banks and 16 PISPs). It said it was moving into "retail, ecommerce, subscriptions" while still defining purchase protection, dispute resolution and pricing (018; https://www.ukpaymentsinitiative.co.uk/building-the-next-chapter-of-uk-payments/).
- HM Treasury proposes a statutory right of access for VRP, not required to be free (except sweeping), and will not let the FCA force banks into commercial schemes (021). The plan's Data (Use and Access) Act statutory instrument, to give the FCA powers over schemes, is scheduled for Q4 2026 (022).

So e-commerce VRP, let alone an agent mandate, was not live at 30 November 2026. None of the UKPI pages we read mention AI agents (019). The JROC page, last updated in October 2024, is silent on agents too (024). Open Banking Limited's milestone of one billion payments (023) shows the rails work at scale. It does not show they are ready for agents.

### 4. Card networks and banks in the UK

**Visa.** Agentic Ready launched in March 2026 "first in Europe, including the UK" (026). By 2 July Visa named seven UK issuers among those completing live agent-executed transactions (025). On 18 November it opened the programme to more than 85 acquirers and PSPs, including Barclaycard Payments, Lloyds Cardnet, Revolut, PayPal and Stripe (027; https://www.visa.co.uk/about-visa/newsroom/press-releases.3478924.html). These are company claims with no volumes. Visa calls the programme testing, and expects more participants "throughout 2027".

**Mastercard.** The September 2025 release, which earlier returned 403, was read on Mastercard's investor site. It promised that all US cardholders would be enabled "by the holiday season", with global rollout "shortly thereafter" (029). Mastercard said on 14 July 2026 that Proto "will be live in the UK in August" (030; https://newsroom.mastercard.com/news/europe/en-uk/perspectives/en-gb/helping-the-uk-get-ai-ready/). Its 2026 investor press list and UK newsroom contain no later announcement of Proto going live or of UK issuer enablement (031). Its September 2026 trust services, an agent-probability score, are in testing in the US only (032). Mastercard's Virtual CFO for small businesses is "expected" in the UK in 2027 (033).

**UK banks.** Beyond the Visa lists, the clearest public UK bank activity is the FCA's AI Live Testing. Barclays, Lloyds (Scottish Widows) and GoCardless are in cohort 2; NatWest, Monzo and Santander were in cohort 1 (039). Not all of these are payments use cases. Monzo's was a narrow savings-goal assistant (040). The FCA's Mills Review on agentic AI in retail finance was due to report to its Board in summer 2026; we did not find its published output (041). We could not read Revolut's newsroom (403). The Barclays and NatWest newsrooms render by script, so we found no bank-originated agent payment announcement. This is a gap in our method, not evidence that none exist.

### 5. Liability standards beyond the law: Amex and EMVCo

Amex Agent Purchase Protection is still an intention, not a product. Its terms cover only US credit cards issued by American Express National Bank and TRS. They require the agent to be registered and integrated with the ACE kit. They exclude subjective intents such as "best", and full terms are promised later (034, 035; https://www.americanexpress.com/en-us/company/agentic-commerce/). We found no UK version. EMVCo set up an Agentic Payments Task Force (November 2025). On 1 September 2026 it published a draft framework built on shared "Intent Services" that record what the consumer authorised, open for comment until 30 September (036, 037; https://www.emvco.com/news-publications/emvco-requests-feedback-on-framework-for-secure-interoperable-and-scalable-card-based-agentic-payments/). Intent records would make disputes easier to resolve. Neither publication allocates liability (038).

### 6. Legal questions: Computer Misuse Act, consumer contracts, DMCC Act

**Computer Misuse Act 1990.** The last government statement we found is the Home Office's November 2023 review response. It calls the Act technology-neutral and notes that respondents raised whether AI is covered, but proposes no AI or automation change (042; https://www.gov.uk/government/consultations/review-of-the-computer-misuse-act-1990/outcome/analysis-of-responses-accessible). The Law Commission's July 2025 AI paper discusses AI agents and legal personality, but not computer misuse or contract formation (044). The UK Jurisdiction Taskforce has a Legal Statement on liability for non-deliberate AI harms; we read only its landing page (045). We found no authority on whether an agent that ignores a site's terms or robots.txt commits "unauthorised access" (043).

**Consumer Contracts Regulations.** Regulation 14 requires the consumer, when ordering, to "explicitly acknowledge" the obligation to pay; otherwise the consumer "is not bound" (046). If a consumer's own agent clicks the button, it is unclear whether that is the consumer's acknowledgement. One reading of the text would let a consumer escape an agent-placed order where the trader relied on the button alone. The cancellation right in regulation 29, and the regulation 5 definition of a distance contract, do not depend on who placed the order, so on the text cancellation rights survive agent ordering (047). The CMA's agent guidance tells businesses that deploy agents to respect cancellation rights. Its research paper calls for clear liability "if agent acts outside customer instructions". Neither addresses consumer-side agents (048; https://www.gov.uk/government/publications/complying-with-consumer-law-when-using-ai-agents/complying-with-consumer-law-when-using-ai-agents).

**DMCC Act 2024.** A "trader" includes anyone acting "in the name of, or on behalf of" a business. So a merchant's own selling agent is inside the CMA's directly enforced unfair-practices regime (049). The unfairness test turns on the "average consumer" taking a transactional decision. How that works when the consumer's agent takes the decision is unresolved. The EU's Digital Fairness Act proposal tackles this explicitly (see clm-regulation-047 to -051). The DMCC subscription contracts regime, relevant to agents that sign up to or cancel subscriptions, was still shown as prospective on 30 November 2026 (050).

### 7. EU PSD3/PSR status

The Legislative Observatory shows both files "Awaiting Parliament 2nd reading". The Council's first-reading positions were published on 5 November 2026, and the plenary is forecast for 14 December 2026 (051; https://oeil.secure.europarl.europa.eu/oeil/en/procedure-file?reference=2023/0210(COD)). They were therefore not formally adopted in 2026 as at our access date. Council pages returned 403 (055).

### 8. Terms on automated access

Mastercard's Newsroom Terms of Use say users "may not use automated systems (e.g., robots, spiders, etc.) to access the Site" (052; https://newsroom.mastercard.com/news/europe/en-uk/terms-of-use/). The developer portal takes the opposite stance. Its robots.txt has no AI-specific rules, and its llms.txt points agents to the Agent Suite and an MCP-based Agent Toolkit (053). www.mastercard.com and every PayPal legal-hub URL we tried, including the UK, GB and US user agreements, acceptable use and developer agreement, returned 403 to curl and to a fetch tool. PayPal's terms therefore remain unread (054). We did not use Wayback.

## Contradicting evidence

- **Against "agents need the payments law to change first".** Existing rules already give a workable path. Visa ran live agent payments with SCA passkeys under current law (010, 025). PSRs regulation 77(4)(d) already protects consumers against unauthorised distance purchases (012). The law may be adequate for supervised, authenticated agent payments. Change is needed mainly for unattended or mandate-based agents.
- **Against fast UK adoption.** Every UK network programme is described as controlled testing with no volumes (025-027). Mastercard's UK sandbox is unconfirmed (031). E-commerce VRP is not live (018). Amex protection is US-only (034). A Visa-commissioned survey found only 10% of UK adults comfortable sharing financial information with AI assistants (028).
- **Against "small merchants must act now".** None of these rails is yet something a small UK merchant can switch on directly. Acceptance pilots run through large acquirers and PSPs (027). VRP for e-commerce has no protections defined yet (018).
- **For the hypothesis.** The government's stated aim is for the UK "to lead the world" in agentic payments (005). Seven UK issuers and major UK acquirers are already in Visa's programme (025, 027). Once rules and rails mature, merchants outside these channels could be at a disadvantage.

## Open questions

1. What will HM Treasury's Q4 2026 response say on Question 15, and will the FCA's outcomes-based authentication rules address agent mandates or delegated authentication?
2. Will an agent acting under a standing instruction be treated as "an action of the payer" (SCA applies) or as a payee-initiated mandate (MIT)?
3. Is a purchase that exceeds an agent's instructions "unauthorised" under PSRs regulation 67? If so, who bears it between issuer, agent provider and merchant?
4. Will UKPI's e-commerce wave include agent-initiated cVRP, and on what dispute terms?
5. Did Mastercard Proto go live in the UK in August 2026, and are UK Mastercard issuers enabled for Agent Pay?
6. Is a consumer bound under CCR regulation 14 when their own agent clicks "order with obligation to pay"? Has any court or the CMA addressed consumer-side agents under the DMCC "average consumer" test?
7. Is an agent that breaches a site's terms or robots.txt committing unauthorised access under the Computer Misuse Act? Is any reform planned?
8. What do PayPal's and Mastercard's main-site terms say about automated access?
9. What did the FCA's Mills Review recommend, and what does the UKJT Legal Statement say about agent-made contracts?

## Confidence

- **High** for the statutory text (PSRs regulations 67, 77, 79 and 100; CCR regulations 5, 14 and 29; DMCC sections 225 and 254), the FCA Approach Document test, the HM Treasury consultation and Payments Forward Plan, and the EU procedure status. All were read from primary pages on 30 November 2026.
- **Medium** for the absence findings: no UK statement on payer- versus merchant-initiated agent payments, nothing on the Computer Misuse Act, no PSR statement, no Proto launch. They rest on reading known pages without a search engine, so claims 007, 031 and 043 are marked `unverified`.
- **Medium-low** for network and scheme status (Visa, Mastercard, UKPI, Amex). These are company claims with no volumes.
- **Not verified:** PayPal's terms (403); Mastercard's main-site terms and robots.txt (403); Council of the EU pages (403); the content of the UKJT Legal Statement; the Mills Review output; bank-originated agent payment announcements from Barclays, NatWest, Lloyds, Monzo and Revolut (newsrooms rendered by script or blocked).
