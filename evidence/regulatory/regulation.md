# Regulation relevant to AI agents acting for consumers (UK, EU, US)

- Topic slug: `regulation`. Registry: `datasets/evidence/regulation.json` (59 sources, 60 claims; adversarially re-verified 2026-11-30)
- As of: 2026-11-30 (all sources accessed on that date)
- Disclosure: this project is affiliated with Codemind Ltd, which sells websites to UK small businesses. Nothing in this note should be read as advice to buy any product.
- This is a research summary, not legal advice.

## Summary

The working paper's title says businesses must "open to AI agents or risk becoming invisible". The regulatory evidence does not support the claim that **law** requires or rewards this opening. It does show regulators getting ready, fast, for consumer agents that will transact with businesses.

1. **No duty to be agent-accessible.** In our reading (a researcher synthesis, not a statement any source makes), none of the UK, EU or US documents reviewed requires a business to make its website or service reachable by consumers' AI agents (clm-regulation-060). The nearest provisions deal with gatekeepers, through the EU DMA's Android AI-assistant interoperability measures (clm-regulation-052), and with machine-readable disclosure that would be optional under the EU Digital Fairness Act (DFA) proposal (clm-regulation-050). The DFA proposal goes the other way on one point: traders could not *require* consumers to use agents (clm-regulation-049).
2. **UK regulators chose "existing law applies" over new rules.** The CMA, FCA, ICO and Ofcom all say that current consumer, competition, data protection, financial services and payments law already covers personal AI agents (clm-regulation-007, -015, -023). The UK's most concrete signal is the FCA's 24 November 2026 page. It tells regulated firms to plan how they will recognise and handle customers' agents, and to decide whether to accept agent-instructed payments at all (clm-regulation-024, -025).
3. **Payments are the live reform front.** HM Treasury's July 2026 consultation says the Payment Services Regulations 2017 "may not fully facilitate" agentic payments. It asks whether the rules on authentication, consent and unauthorised-transaction liability need to change (clm-regulation-030, -031). The FCA's AI Live Testing includes agentic payments, and GoCardless claims a first live pilot (clm-regulation-027, -028). Liability is unresolved (clm-regulation-029, -032).
4. **The EU is the only jurisdiction with draft law written for consumer agents.** The DFA proposal of 11 November 2026 (COM(2026) 1100) sets out rules for "automated systems for contracting on behalf of a consumer". These cover confirmation choices, disclosure of paid placement, identity through EU wallets, and machine-readable pre-contract information for agent-to-agent contracts (clm-regulation-047 to -051). It is a proposal only.

## Status of the main instruments

| Instrument | Jurisdiction | Status (30 Nov 2026) | Claims |
|---|---|---|---|
| DMCC Act 2024 (CMA direct consumer enforcement, banned practices incl. fake reviews) | UK | Law, in force since April 2025 | 009-013 |
| Consumer Contracts Regulations 2013; Consumer Rights Act 2015 | UK | Law | 038, 039 |
| Computer Misuse Act 1990 | UK | Law | 037 |
| Data (Use and Access) Act 2025; UK GDPR Art 22A-D | UK | Law; main Part 5 changes in force 5 Feb 2026 | 035, 036 |
| CMA "Using AI agents: complying with consumer law" | UK | Non-statutory guidance (9 Mar 2026, updated 30 Oct 2026) | 001-003 |
| CMA "Agentic AI and consumers" | UK | Research paper | 004-007 |
| DRCF joint statement (30 Oct 2026) and joint letter to ministers (16 Nov 2026) | UK | Regulatory statements, not guidance or law | 015-019 |
| DRCF "The Future of Agentic AI" | UK | Foresight paper, explicitly not policy | 020-022 |
| FCA "Our approach to Agentic AI" | UK | Regulator expectations under existing rules | 023-026 |
| FCA AI Live Testing (cohort 2) | UK | Pilot programme; evaluation due Q1 2027 | 027 |
| HMT "Modernising Payment Services Regulation" | UK | Consultation (closed 6 Oct 2026); no response found | 030, 031 |
| Financial Services AI Adoption Plan | UK | Independent report; government accepted its recommendations | 032 |
| ICO Tech Futures: agentic AI | UK | Horizon-scanning report | 034 |
| Law Commission AI discussion paper; product liability consultation | E&W | Discussion paper; consultation | 040, 041 |
| BoE FPC / speech | UK | Financial stability publication; speech | 043 |
| EU AI Act (as amended by the AI Omnibus) | EU | Law; generally applicable 2 Aug 2026; high-risk rules delayed | 044 |
| PSD3 / Payment Services Regulation | EU | Political agreement 27 Nov 2025; formal adoption not verified | 045, 046 |
| Digital Fairness Act | EU | Commission proposal (11 Nov 2026) | 047-051 |
| DMA specification decisions and fines (Google) | EU | Binding decisions under law | 052, 053 |
| DSA | EU | Law | 054 |
| FTC fake reviews rule; fees rule | US | Law (trade regulation rules) | 056, 057 |
| CFPB section 1033 rule | US | Final rule (2024) under reconsideration | 058 |

## Findings

### UK: consumer protection (CMA)

The CMA's two publications of 9 March 2026 set the UK baseline (clm-regulation-001). The guidance ([GOV.UK](https://www.gov.uk/government/publications/complying-with-consumer-law-when-using-ai-agents/complying-with-consumer-law-when-using-ai-agents)) says a business is "responsible for what an AI agent does in the same way you are responsible for what an employee does" (clm-regulation-002). That includes agents supplied by third parties. It asks for labelling, testing, monitoring and quick correction, and reminds firms that fines can reach 10% of worldwide turnover (clm-regulation-003). Its scope matters for this project: it covers **business-deployed** agents (customer service, refunds, marketing). It does not cover the case the working paper is about, where a consumer's own agent buys from a business.

The research paper ([GOV.UK](https://www.gov.uk/government/publications/agentic-ai-and-consumers/agentic-ai-and-consumers)) names the main risks. An agent may not be a "faithful servant" and may steer people with personalised dark patterns (clm-regulation-004). Closed ecosystems could lock in a consumer's data and agent "memory" (clm-regulation-005). The paper's competition remedy is open standards and shared protocols, not duties on merchants. It describes current deployments as "relatively bounded and cautious" (clm-regulation-006) and rules out "heavy-handed, sweeping regulation" (clm-regulation-007). By November 2026 the CMA chief executive said the CMA expected "the first wave" of consumer agentic services and was "closely scrutinising" the rollout ([speech](https://www.gov.uk/government/speeches/power-agency-and-good-growth); clm-regulation-008).

The DMCC Act regime is now being enforced. The CMA opened its first cases on 18 November 2025, about drip pricing, fake countdowns and default opt-ins (clm-regulation-009). It has since fined Automobile Association Developments Ltd (AA Driving School and BSM) £4.2 million over mandatory booking fees (clm-regulation-010) and Wayfair, Appliances Direct and Gold's Gym £6 million between them, and reports more than £12 million in fines over 18 months (clm-regulation-011). On 19 November 2026 it provisionally found that viagogo had used drip pricing, and on 2 November it wrote an open letter to online retailers about delivery fees (clm-regulation-012). Fake reviews are a banned practice under Schedule 20 (clm-regulation-013). None of these actions mentions agents. We record as an **untested hypothesis** that up-front total pricing makes offers easier for software to compare (clm-regulation-014).

### UK: cross-regulator position (DRCF)

The DRCF members' [joint statement of 30 October 2026](https://www.drcf.org.uk/siteassets/drcf/pdf-files/drcf-joint-statement-protecting-people-and-businesses-in-and-agentic-economy2.pdf?v=427414) says existing frameworks, including "payments and cyber security requirements", apply to personal AI agents. It adds that an agent's autonomy does not reduce the deployer's responsibility (clm-regulation-015). It lists the questions firms must answer: authority to act, data use, disclosure of commercial interests, accountability and redress (clm-regulation-016). The [16 November letter to ministers](https://www.drcf.org.uk/publications/joint-statements/drcf-joint-letter-personal-ai-agents) ([PDF](https://www.drcf.org.uk/siteassets/drcf/pdf-files/agentic-ai/drcf-joint-letter-on-personal-ai-agents-sent-to-the-chancellor-secretary-of-state-for-digital-culture-media-and-sport-secretary-of-state-for-business-innovation-science-and-trade-and-the-minister-for-ai.pdf?v=428032)) shows the regulators are uneasy. Launches are imminent, and engagement "has not been consistently early or open" (clm-regulation-017).

For businesses on the receiving end of agents, two lines in the letter matter. First, firms considering commercial relationships with agent providers "should also engage with us early", because their own obligations "continue to apply when customers use personal AI agents" (clm-regulation-018). Second, agents must not compromise "the operational resilience of the wider systems with which they interact" (clm-regulation-019). Both lines give regulatory weight to the interests of the businesses agents connect to, not only to the agent's user.

The [foresight paper](https://www.drcf.org.uk/siteassets/drcf/pdf-files/drcf-the-future-of-agentic-ai-foresight-paper.pdf?v=415479) says it is not policy. It describes deployments as mostly closely supervised (clm-regulation-020). It records respondents' support for "Know Your Agent" protocols (clm-regulation-021). It also floats the idea that a price-comparing agent searching several retail sites could be a regulated search service under the Online Safety Act (clm-regulation-022).

### UK: financial services and payments

The FCA's [agentic AI page](https://www.fca.org.uk/firms/innovation/ai-approach/agentic-ai) (24 November 2026) is the clearest UK text on businesses receiving agents. Firms remain accountable, and senior managers own the AI models in their areas (clm-regulation-023). Firms should plan "how you establish that you are dealing with an agent, what consents are in place, what an AI agent is allowed to do" (clm-regulation-024). They should also consider "whether it is appropriate to accept payments instructed by an AI agent" (clm-regulation-025). Technology providers are told that calling themselves a tech company does not take them outside the authorisation perimeter (clm-regulation-026). The FCA's AI Live Testing cohort 2 includes agentic payments, with an evaluation due in Q1 2027 (clm-regulation-027). GoCardless says it ran the UK's first live agentic account-to-account payment within that programme. This is a company claim from a pilot (clm-regulation-028), and the company itself says liability rules assume a human gives the instruction (clm-regulation-029).

HM Treasury's [consultation](https://www.gov.uk/government/consultations/modernising-payment-services-regulation/modernising-payment-services-regulation-consultation) (Question 15) asks whether the PSRs' consent, authentication and liability provisions need to change for agentic payments (clm-regulation-030). It also confirms plans to revoke the SCA regulations in favour of outcomes-based FCA rules, and to merge the PSR into the FCA (clm-regulation-031). The independent [AI Adoption Plan](https://www.gov.uk/government/publications/ai-adoption-plan-financial-services/financial-services-ai-adoption-plan) recommends an agentic-payments trust framework with KYA protocols, and notes that firms are uncertain about liability and consent (clm-regulation-032). Legal commentary suggests stopgaps under the current SCA rules, such as tokenised credentials, authentication at onboarding and trusted beneficiaries (clm-regulation-033).

A Bank of England FPC member reported that 80% of surveyed financial firms used some agentic AI, but only 2% of those agents had broad autonomy ([speech](https://www.bankofengland.co.uk/speech/2026/november/jon-hall-speech-at-cf-imperial-workshop); clm-regulation-043).

### UK: data, computer misuse, contract and liability law

The ICO's [Tech Futures report](https://ico.org.uk/about-the-ico/research-reports-impact-and-evaluation/research-and-reports/technology-and-innovation/tech-horizons-and-ico-tech-futures/ico-tech-futures-agentic-ai/) says organisations stay responsible for agentic AI they "develop, deploy or integrate". It flags unclear controller and processor roles along agent supply chains (clm-regulation-034). The Data (Use and Access) Act 2025 is mostly in force. The digital identity trust framework started on 1 December 2025 and the main data protection changes on 5 February 2026 (clm-regulation-035). These include the new UK GDPR Article 22C safeguards for significant solely-automated decisions (clm-regulation-036). The Act also contains smart-data powers, which the CMA names as an enabler for agents.

Under the Computer Misuse Act 1990, access is "unauthorised" when the person entitled to control it has not consented (clm-regulation-037). We found no source that settles whether an agent that breaches a site's terms or robots.txt commits unauthorised access. The Consumer Contracts Regulations' "order with obligation to pay" button rule and cancellation rights (clm-regulation-038) assume a human interface. How they apply to agent-placed orders is untested. The Consumer Rights Act's reasonable care and fairness rules would apply to agent services sold to consumers (clm-regulation-039). The Law Commission's 2025 [discussion paper](https://cdn.websitebuilder.service.justice.gov.uk/uploads/sites/54/2025/07/AI-paper-PDF.pdf) describes possible "liability gaps" from highly autonomous agents, such as one that negotiates and books with little human input, but proposes no reforms (clm-regulation-040). Its October 2026 consultation would bring AI systems and online marketplaces within product liability law (clm-regulation-041). Its 2021 advice found that existing contract law could absorb smart legal contracts (clm-regulation-042).

### EU

The AI Act became generally applicable on 2 August 2026. Its transparency rules (for example, disclosing chatbots) apply from then, while the high-risk rules were pushed back by the AI Omnibus to December 2027 and August 2028 ([Commission](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai); clm-regulation-044). Consumer shopping agents are not a listed high-risk use as such. PSD3 and the PSR reached political agreement in November 2025. The Parliament's summary does not mention AI agents, and we could not verify formal adoption (clm-regulation-045, -046).

The [DFA proposal](https://commission.europa.eu/law/law-topic/consumer-protection-law/digital-fairness-act_en) is the most important new text for this project. Article 26 would require providers of consumer-side contracting agents to give consumers parameter controls and a choice of confirmation mode on first use (clm-regulation-047). It would require disclosure of paid placement and conflicts of interest, with forced confirmation in those cases (clm-regulation-048). It would bar traders from *requiring* agent use (clm-regulation-049). It would allow identification through European Business or Digital Identity Wallets (clm-regulation-051). Article 27 would let traders give pre-contract information only in machine-readable form where both sides contract through automated systems (clm-regulation-050). Under the DMA, the Commission ordered Google to give competing AI assistants equal access to Android features so that users can delegate in-app tasks (clm-regulation-052). It also fined Google €890 million, partly for self-preferencing its shopping and hotel services (clm-regulation-053). The DSA bans dark patterns and requires marketplaces to identify their traders (clm-regulation-054).

### US

The FTC applies existing law ("no AI exemption", clm-regulation-055) and has rules on fake reviews (clm-regulation-056) and hidden fees (clm-regulation-057). The fees rule covers only tickets and short-term lodging. We found no FTC publication specifically on consumer shopping agents. The CFPB's open-banking rule gives authorised third parties access to consumer data, but it is under reconsideration, including the question of who can act as a consumer's "representative" (clm-regulation-058).

## Contradicting evidence (against the working-paper hypothesis)

- **No legal compulsion or reward.** We found no reviewed instrument that obliges businesses to open to agents (clm-regulation-060, an unverified absence finding). The EU DFA proposal protects consumers' right *not* to use agents (clm-regulation-049), and its machine-readable route is optional (clm-regulation-050).
- **Regulators treat accepting agents as a risk decision.** The FCA asks firms to consider whether accepting agent-instructed payments is appropriate at all (clm-regulation-025). The DRCF stresses that the operational resilience of the systems agents touch must be protected (clm-regulation-019), and that firms' own obligations do not move to the agent provider (clm-regulation-018). Opening up carries compliance cost and liability exposure that is not yet clear (clm-regulation-029, -032).
- **Adoption is early.** The CMA calls current deployments bounded and cautious (clm-regulation-006). The DRCF says they need close supervision (clm-regulation-020). BoE survey data puts broad autonomy at 2% of financial-firm agents (clm-regulation-043).
- **The law supports restricting automated access.** The Computer Misuse Act frames authorisation as the controller's consent (clm-regulation-037). Perplexity says Amazon threatened legal action over its shopping agent (company claim; clm-regulation-059). Both point to a world where large merchants may control or license agent access rather than face "invisibility".
- **Existing law may be enough.** The Law Commission's 2021 conclusion on smart contracts (clm-regulation-042), and the shared regulator position that existing law applies (clm-regulation-007, -015), cut against claims that a new legal regime is needed or imminent in the UK.

**Evidence that partly supports the hypothesis.** UK regulators and HM Treasury openly expect consumer agents to transact with businesses, and the government says it wants the UK to lead in agentic payments (clm-regulation-024, -030). The DMA forces one gatekeeper's platform open to third-party assistants (clm-regulation-052). The DFA proposal would make machine-readable disclosure a lawful substitute in agent-to-agent contracts (clm-regulation-050). These developments make agent-mediated commerce more feasible. They do not penalise businesses that stay closed.

## Open questions

1. Does an agent that ignores a site's terms or robots.txt commit "unauthorised" access under the Computer Misuse Act? No UK authority on this was found.
2. How do the CCR's "order with obligation to pay" rule (reg 14) and cancellation rights apply when an agent places the order? Is the consumer bound?
3. What will HM Treasury do after the PSR consultation? Will SCA be revoked, and when? Who is liable when an agent exceeds its mandate? No government response was found.
4. Will the DFA's Article 26 survive Parliament and Council, and will the UK adopt anything similar? Do European Business Wallets become a de facto "Know Your Agent" standard?
5. Was PSD3/PSR formally adopted in 2026? EUR-Lex blocked automated retrieval and the Commission timeline was not updated.
6. Does the Online Safety Act's search-service definition catch comparison agents (clm-regulation-022)? Ofcom has not decided.
7. US: what is the current status of the Amazon and Perplexity dispute, and of the CFPB "representative" reconsideration?

## Confidence

- **Verification pass (2026-11-30).** An adversarial re-fetch of all 55 original sources found the cited text for every checked claim. Corrections: four publication dates, the AA case wording, the Computer Misuse Act wording, primary PDFs added for the DRCF letter, the HMT consultation and the Law Commission paper, six claims downgraded from verified-multiple to verified-single (sources not independent), and clm-regulation-060 set to unverified because it is an absence finding.
- **High** for the UK regulator positions (CMA, DRCF, FCA, HMT, ICO) and statutory text. Each was retrieved from the primary page or PDF on 30 November 2026.
- **High** for the content of the EU DFA proposal (primary PDF read), but it is a proposal and may change substantially.
- **Medium** for EU AI Act and PSD3 status, which rest on Commission and Parliament summary pages because EUR-Lex returned a bot challenge. Formal PSD3 adoption is unverified.
- **Medium-low** for US coverage. ftc.gov blocks automated fetching (two pages were read through a fetch tool), and no FTC or CFPB publication on consumer agents was found. Absence here may reflect search limits; the shared web-search budget was used up partway through this review.
- **Low** for company claims (GoCardless, Perplexity). Neither was independently confirmed. News coverage of a large platform's UK personal-agent launch (cited only as context in clm-regulation-026) is secondary.
