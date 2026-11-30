# Academic literature: web agents, agentic commerce, security, identity and crawler blocking

Registry: `datasets/evidence/academic.json` (64 sources, 70 claims). As of 2026-11-30.
Disclosure: this project is affiliated with Codemind Ltd, which sells websites to UK small
businesses. That gives us an interest in the hypothesis being true, so this note puts as much
weight on the evidence against it as on the evidence for it.

## Summary

The working paper's title, "Open your business to AI agents or risk becoming invisible", is
treated here as a hypothesis. The academic literature to November 2026 supports three narrower
statements and does not yet support the strong version.

1. **Agents are getting much better at using ordinary websites, but the evidence is uneven.**
   Human-evaluated success on live websites was around 30-61% in early 2025
   (clm-academic-004). By 2026, developers report 89-97% on the same benchmark, but each of the
   top five scores was reported by the team that built the agent, with differing judges, and none
   is an independent re-run; two of them did publish all task results (clm-academic-010). Shopping-specific benchmarks published in 2025-26 still show
   frontier models below 50-65% success on harder intents (clm-academic-014, clm-academic-015).
2. **When agents choose, they do not choose like humans, and presentation matters.** Controlled
   studies find first-proposal bias (clm-academic-022), position and "lost in the middle" biases
   (clm-academic-026, clm-academic-028), heavy concentration on a few products that shifts when
   models are updated (clm-academic-025), and measurable gains from seller-side description
   changes (clm-academic-027, clm-academic-030). This supports a weak version of the hypothesis:
   how a business presents itself to an agent affects its chance of being chosen.
3. **The infrastructure that would make "opening up" safe is still mostly proposals.**
   Prompt injection against browsing agents is unsolved by the vendors' own account (clm-academic-060, clm-academic-061) and repeatedly demonstrated by researchers
   (clm-academic-052 to clm-academic-058). Agent identity and delegated authorisation exist in
   the academic literature as frameworks (clm-academic-062 to clm-academic-067), not as measured
   deployments.

The strongest evidence *against* the strong hypothesis comes from 2026 studies of AI search
citation: which pages an engine's own search retrieves, and which brands the model already
knows, explain far more than page properties a business controls (clm-academic-040,
clm-academic-041). "Invisible" may depend more on existing reputation and search position than
on agent-readiness.

## Findings

### 1. Web-agent capability benchmarks

The benchmark line runs from simulated shops to live websites and full computers:

- **WebShop** (Yao et al., NeurIPS 2022, arXiv 2207.01206): a simulated shop with 1.18 million
  real products; the best 2022 agent reached 29% versus 59% for human experts
  (clm-academic-001). https://arxiv.org/abs/2207.01206
- **Mind2Web** (Deng et al., NeurIPS 2023, arXiv 2306.06070): over 2,000 tasks on 137 real
  sites; raw HTML was usually too large to give to an LLM directly, so a small model filtered it
  first (clm-academic-002). That is an early sign that page bloat costs agents something, which
  structured interfaces would avoid. https://arxiv.org/abs/2306.06070
- **WebArena** (Zhou et al., arXiv 2307.13854): GPT-4 agent 14.41% against human 78.24% on
  self-hosted e-commerce, forum, code and CMS sites (clm-academic-005).
  **VisualWebArena** (Koh et al., ACL 2024) found text-only agents limited on visual tasks
  (clm-academic-006).
- **WebVoyager** (He et al., ACL 2024, arXiv 2401.13919) reported 59.1% on 15 popular live
  sites (clm-academic-007).
- **Online-Mind2Web** (Xue et al., COLM 2025, arXiv 2504.01382) is the most important
  correction. Re-checking 650 Mind2Web tasks, the authors found 47% were invalid or outdated, and
  they had to exclude CAPTCHA-protected sites (clm-academic-003). Under human evaluation, Operator
  reached 61.3%, Claude Computer Use 3.7 56.3%, and the other agents about 30%. Most agents did not
  beat a simple early-2024 baseline (clm-academic-004). https://arxiv.org/abs/2504.01382
- **OSWorld** (Xie et al., arXiv 2404.07972): 369 real computer tasks, humans 72.36%, best
  model 12.24% at release (clm-academic-008). The maintainers now run an OSWorld-Verified
  leaderboard, where only results they run themselves count as verified, and announced
  OSWorld 2.0 in June 2026 (clm-academic-009). https://osworld-v1.xlang.ai/
- **2026 leaderboards.** An aggregator updated 2026-10-11 lists Online-Mind2Web scores of
  89.4-97% for the top five. All are reported by the developers, the judges differ, and Browser Use's own post says
  its optimisation loop tended to overfit (clm-academic-010).
  https://leaderboard.steel.dev/leaderboards/online-mind2web/ ,
  https://browser-use.com/posts/online-mind2web-benchmark
- **BrowseComp** (Wei et al., OpenAI, arXiv 2504.12516) tests persistent information-finding on
  1,266 questions. It is not a transaction benchmark (clm-academic-011).
- **tau-bench / tau2-bench** (arXiv 2406.12045, 2506.07982) test agents that use APIs and follow
  policies. Even with a structured interface, GPT-4o-class agents succeeded on under 50% of
  tasks, with pass^8 below 25% in retail (clm-academic-012). Performance also drops when the user
  shares control (clm-academic-013). This matters because "give agents an API" is not
  sufficient for reliability.
- **Shopping-specific, 2025-26:** ShoppingBench (AAAI 2026) found GPT-4.1 below 50% on intents
  such as vouchers and budgets (clm-academic-014). WebMall (SIGIR 2026) found the best agents
  below 65% on cross-shop cheapest-product and vague-product searches (clm-academic-015).
- **Longer horizon:** METR's time-horizon metric doubled roughly every seven months on software
  tasks (clm-academic-017). That is a trend argument for capability growth, but it does not
  measure commerce.

**Validity of the benchmarks themselves.** Several papers warn against taking leaderboard
numbers at face value. Benchmarks often ignore cost and lack holdouts (clm-academic-018).
tau-bench counted empty responses as successes, and flaws of this kind can mis-estimate
performance by up to 100% in relative terms (clm-academic-019). HAL's 21,730 rollouts found
agents looking up benchmark answers online and misusing credit cards in flight-booking tasks
(clm-academic-020; https://arxiv.org/abs/2510.11977). Evaluation is also fragmented across
harnesses (clm-academic-021).

### 2. Agents as consumers: purchasing behaviour and bias

- **Magentic Marketplace** (Bansal et al., Microsoft Research, arXiv 2510.25779; blog
  2025-11-05) simulated 100 customer agents and 300 business agents. Every model showed severe
  first-proposal bias, which gave response speed a 10-30x advantage over quality
  (clm-academic-022). Welfare approached optimal only under ideal search and fell as the number of
  options grew (clm-academic-023). Susceptibility to manipulation varied by model
  (clm-academic-024). https://arxiv.org/abs/2510.25779
- **ACES, "What Is Your AI Agent Buying?"** (Allouah, Besbes, Figueroa, Kanoria et al.,
  arXiv 2508.02630): agents concentrate demand on a few "modal" products, and model updates
  reshuffle market shares (clm-academic-025). Position biases persist even in headless text
  interfaces (clm-academic-026). Agents penalise "sponsored" tags and reward platform
  endorsements, and simple seller-side description tweaks won market share (clm-academic-027).
  https://arxiv.org/abs/2508.02630
- **Position and search, 2026.** Across 7,000 sessions, agents searched more than humans and
  paid a smaller ranking penalty, with a lost-in-the-middle pattern (clm-academic-028,
  https://arxiv.org/abs/2608.22697). A process-tracing study found that pricing cues mislead
  agents mainly when information is costly to acquire and the goal is vague. Its authors
  conclude that storefront information architecture, rather than fixed LLM flaws, governs this
  (clm-academic-029). A price-equivalent audit of 113,472 trials found that seller cues differ
  widely in how much they move agent choices (clm-academic-030).
- **Market structure.** A simulation argues that platforms and sellers exploiting the same
  biases can more than double consumer harm without any agreement between them
  (clm-academic-031, a hypothesis). A retail assortment model finds that ignoring the AI
  shortlist costs 2.5-11.4% of revenue in the configurations it tested (clm-academic-032).
- **Chatbot recommendations.** An audit of 1,536 responses found ChatGPT expressed a
  first-person product preference in 79% of product answers, and ChatGPT and Gemini shared only
  5.4% of cited domains. Recommendations also changed between repeated requests
  (clm-academic-033).
- **Manipulability.** Recommender agents yield to injected biases (clm-academic-034). LLMs
  prefer LLM-written descriptions (clm-academic-035, PNAS 2025). Strategic text can push a
  product to the top recommendation (clm-academic-036). GEO-style edits raised visibility by up
  to 40% (clm-academic-037).

### 3. Merchant-side readiness and AI-search visibility

- **"Get In, Decide, Prove"** (arXiv 2610.17378, October 2026) is the closest academic analogue
  to this project's Agent Readiness Index. In a 555-site census, 18.9% of merchant home pages were
  unreadable to both a declared bot and a declared headless browser (clm-academic-038). In the
  full assessment, three of four large merchants refused declared agent profiles at their offer
  pages. Across 330 merchants, the all-in total price could be determined for only 18
  (clm-academic-039). The authors call this a pilot that does not validate its own measures.
  https://arxiv.org/abs/2610.17378
- **What drives AI citations** (Chen and Koudas, arXiv 2610.15033): across 468,037 citations,
  what ChatGPT's own search retrieved explained 32% of the variation, against 2.8% for page
  properties. Structured data and FAQ blocks helped only in comparisons across websites
  (clm-academic-040). Brand names alone reordered rankings of otherwise identical products
  (clm-academic-041). https://arxiv.org/abs/2610.15033
- A 2026 observational study found brand mention rates of 2.8-3.8% when a brand's own domain was
  absent from retrieval, and 49-58% when it was cited (clm-academic-042). Its data comes from a
  commercial monitoring product. ChatGPT's citations are hard to predict from outside: Google and
  the API together recovered only about a quarter of cited URLs (clm-academic-043).
- GEO-16 (observational, B2B SaaS) associated structured data and semantic HTML with citation
  (clm-academic-044). A controlled experiment found JSON-LD alone gave modest gains, while
  enhanced entity pages with llms.txt-style instructions gave about 30% (clm-academic-045). No
  independent replication was found. A position paper at ICML 2026 warns that GEO concentrates
  influence (clm-academic-046).

### 4. Crawler blocking and consent

- **Consent in Crisis** (Longpre et al., Data Provenance Initiative, arXiv 2407.14933): across
  14,000 domains, robots.txt restrictions in 2023-24 fully covered about 5% of C4 tokens and
  28%+ of its most critical sources. Terms of service restricted 45%, and terms and robots.txt
  were often inconsistent (clm-academic-047, clm-academic-048). These figures concern
  *training* crawlers. https://arxiv.org/abs/2407.14933
- Among the top million sites, about a quarter of the top 1,000 restricted AI crawlers but only
  about a tenth of the top million did (clm-academic-049). The study's main concern is bias in
  training data.
- On enforcement, artists lacked the awareness and agency to use robots.txt, and it worked poorly
  against crawlers that ignore it (clm-academic-050, IMC 2025). Bots complied less as directives
  got stricter, and AI *search* crawlers rarely checked robots.txt at all (clm-academic-051).

I found no academic follow-up to Consent in Crisis from the Data Provenance Initiative after
2024 (their site returned no readable content), and no academic study that measures blocking
of *user-initiated* agents such as ChatGPT-User or Claude-User separately from training bots.

### 5. Security of browsing agents

- Benchmarks: AgentDojo (97 tasks, 629 security cases; agents fail many tasks even without
  attack, clm-academic-052), InjecAgent (24% vulnerability for ReAct GPT-4, clm-academic-053),
  WASP (partial attack success up to 86%; "security by incompetence", clm-academic-054), EIA (up
  to 70% theft of specific personal data, clm-academic-055).
- Agentic browsers: Brave showed a hidden Reddit comment making Comet leak an email address and
  one-time password, and said the fix was incomplete (clm-academic-056). Brave later called the
  problem systemic across AI browsers (clm-academic-057). LayerX's CometJacking used URL
  parameters to exfiltrate connected mail and calendar data, and Perplexity marked the report
  "not applicable" (clm-academic-058). Both are vendor research, and Brave makes a competing
  browser.
- Vendors' own figures: Anthropic reported 23.6% attack success without mitigations and 11.2%
  with them (August 2025, clm-academic-059). It later reported 1.4-2.4% against an adaptive
  attacker and said no browser agent is immune (clm-academic-060). OpenAI called prompt
  injection an open challenge and published no metrics (clm-academic-061).

### 6. Identity, delegation and governance

South et al. propose extending OAuth 2.0/OIDC with agent credentials (clm-academic-062).
Chan et al. propose agent identifiers, monitoring and logging, with privacy trade-offs
(clm-academic-063). "IDs for AI Systems" argues IDs matter most for financial transactions
(clm-academic-064). "Infrastructure for AI Agents" argues for an HTTPS-like layer for
attribution and remedy (clm-academic-065). Huang et al. propose DIDs and verifiable credentials
(clm-academic-066). Kolt applies agency law (clm-academic-067). All of these are frameworks or
position papers, and none measures adoption.

### 7. Economics

"The Coasean Singularity?" (Shahidi, Rusak, Manning, Fradkin, Horton; NBER w34468, 2025,
doi:10.3386/w34468) argues agents lower search and contracting costs but may add congestion and
price obfuscation, and leaves the net welfare effect as an open empirical question
(clm-academic-068). https://www.nber.org/papers/w34468 . "The Agentic Economy" (Microsoft
Research) frames a tension between agentic walled gardens and an open web of agents
(clm-academic-069).

## Contradicting evidence

- **Visibility may be decided upstream of the business.** Engine retrieval and the model's
  brand memory dominate page properties (clm-academic-040, clm-academic-041). A small business
  that is "agent-ready" but absent from the engine's search results, or unknown to the model, may
  stay invisible. Conversely, well-known brands get named without any supporting page.
- **Large merchants are not opening up, and it is not obvious they lose for it.** Three of four
  large merchants refused declared agents (clm-academic-039), and a quarter of the top 1,000 sites
  restrict AI crawlers (clm-academic-049). No study shows these sites losing traffic or sales
  because of it.
- **Agents increasingly cope with sites as they are.** If vendor-reported Online-Mind2Web scores
  near 90-97% are even partly right (clm-academic-010), agents need less site cooperation over
  time. On this reading, "unreadable to agents" is a temporary problem the agents solve, not the
  sites.
- **Structured interfaces do not guarantee success.** tau-bench agents with APIs still failed
  half the time and were inconsistent (clm-academic-012, clm-academic-013).
- **Agent choice is unstable and manipulable.** Even a fully open seller faces market-share swings
  between model versions (clm-academic-025) and speed-over-quality effects (clm-academic-022). The
  payoff from "opening up" is volatile and partly captured by whoever controls ranking
  (clm-academic-031).
- **Opening up carries security risk.** Agents acting with user privileges can be hijacked by
  page content (clm-academic-056, clm-academic-060). Anthropic's own pilot has Claude ask
  before purchasing or sharing personal data (clm-academic-059). That limits fully automated checkout, which is the scenario in which
  invisibility would bite hardest.
- **robots.txt is weak in both directions.** Blocking does not reliably keep AI search crawlers out
  (clm-academic-051), so a business that "opens up" via robots.txt may change little.

## Open questions

1. No academic study measures sales or enquiries that small businesses lose, or gain, through
   agent mediation. All the commerce evidence here comes from simulations, audits or observational
   citation data.
2. Since early 2025, human-evaluated results on live sites have come mainly from teams reporting
   on their own agents; the 2026 headline scores are developer-reported and none is an independent
   re-run (clm-academic-010).
3. No study separates blocking of user-initiated agents (ChatGPT-User, Claude-User,
   Perplexity-User) from blocking of training crawlers in a large sample.
4. Does the merchant-readiness pilot (clm-academic-038, clm-academic-039) predict agent
   outcomes? Its authors say the weights still need validation against outcomes.
5. Is there a causal effect of structured data or llms.txt on agent choice, as opposed to
   citation? The evidence so far is observational, or comes from authors who publish their own
   templates (clm-academic-044, clm-academic-045). The SSRN study that reportedly found no benefit
   from generic schema could not be fetched (clm-academic-070).
6. None of the identity and delegation frameworks has deployment measurements.
7. These studies cover US/English, B2B SaaS, hotels and generic products. None covers UK local
   service businesses specifically.

## Confidence

- **High:** web agents were far from human reliability on live websites through early 2025, and
  benchmark numbers are fragile (multiple independent papers). Prompt injection against
  browsing agents is unsolved (independent research plus the vendors' own statements). Crawler
  restrictions rose sharply in 2023-25 and robots.txt is only partly respected.
- **Medium:** agents' purchasing choices show systematic, model-dependent biases that sellers can
  influence. Several independent 2025-26 studies agree on this, but mostly in simulations.
- **Low:** that 2026 agents complete about 90%+ of live web tasks (self-reported only). That
  agent-readiness measures predict commercial outcomes (pilot only).
- **Overall, on the hypothesis:** the literature supports "how you present yourself affects
  whether an agent picks you" (medium). It does not yet support "businesses that do not open up
  will become invisible" (low). The strongest observational evidence points instead to search
  retrieval and existing brand knowledge as the main gatekeepers.

Note on verification: every arXiv paper was confirmed through the arXiv API on 2026-11-30, and
venues are recorded only where arXiv metadata states them. Blogs from Brave, LayerX/Akamai,
Anthropic, OpenAI, Microsoft and Browser Use were fetched directly. The SSRN page returned
HTTP 403 and is marked unverified. An adversarial re-check on 2026-11-30 re-fetched every
numeric, dated or vendor claim; the corrections are recorded in the registry notes.
