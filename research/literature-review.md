# Literature review: AI agents, the web and the businesses on it

*Part of the working paper "Open Your Business to AI Agents or Risk Becoming Invisible". The title
is a hypothesis under test, not a conclusion. As of 30 November 2026.*

*Author: Iraj Hettiarachchige (Codemind Ltd, UK). Prepared with AI assistance; every work cited here
is recorded in the project's evidence registry (`datasets/evidence/`) and cited by claim id.*

> **Conflict of interest.** Codemind Ltd sells websites to UK small businesses through
> InstaWebsite. A literature that said "businesses must become agent-ready" would suit that
> business. This review therefore gives the evidence against the hypothesis the same space as the
> evidence for it, and says where a finding comes from a party with a commercial interest.

## 1. Purpose

The working paper asks whether businesses that do not make themselves usable by AI agents risk
becoming invisible to the customers those agents serve. This review sets out what the research
literature, read as of November 2026, says about the parts of that question: how capable web
agents are, how agents choose between sellers, what agents do to markets, who controls the
channels, how agents are identified and held to account, whether browsing agents are safe to let
in, how websites already grant or refuse automated access, and how small businesses adopt digital
tools. It ends with the points on which the literature agrees and disagrees, the gaps this project
tries to fill, and the weaknesses of the literature itself.

## 2. Scope and search method

### 2.1 Sources searched

The review draws on the project's evidence registry, which on 30 November 2026 held 1,202
sources and 1,249 claims across 21 topic files. The core is the academic topic file
(`datasets/evidence/academic.json`, narrative note `evidence/academic/academic.md`): 64 sources and
70 claims. Of those 64 sources, 54 are classed as academic, 5 as primary official publications,
1 as primary documentation and 4 as industry reports (security research blogs and a leaderboard
aggregator). Of the 54 academic sources, 52 are arXiv records, 1 is an NBER working paper and 1 is
an SSRN paper that could not be retrieved.

Every arXiv paper was confirmed through the arXiv API on 30 November 2026, and venues are recorded
only where the arXiv metadata states them. Vendor and security-research blogs (Anthropic, OpenAI,
Microsoft, Brave, LayerX/Akamai, Browser Use) were fetched directly. An adversarial re-check on the
same date re-fetched every numeric, dated or vendor claim and recorded corrections in the claim
notes. The search strings and databases used to find candidate papers in the first place were not
recorded in the registry; only the verification step was. That is a weakness of method, and it is
named again in section 6.

For three themes the academic file is thin, so the review also uses research-grade sources held in
other topic files and labels them as such:

- **Crawler blocking:** the Reuters Institute study of news sites (Fletcher, 2024) and the HTTP
  Archive Web Almanac (`bot-access`), plus this project's own robots.txt census (`gap-blocking-census`).
- **Economics and clicks:** Pew Research Center's browsing-panel study (Chapekis and Lieb, 2025),
  official UK statistics from ONS and Ofcom (`economics`, `gap-uk-demand-economics`).
- **Small business adoption and platform power:** DSIT's UK Business Data Survey, ONS Business
  Insights and Conditions Survey (BICS), and regulators' papers from the CMA, the European
  Commission and the DRCF (`uk-smb`, `regulation`).

Because the registry held no academic study of small-business digital or AI adoption, a
supplementary search was run for this review on 30 November 2026 through the arXiv API, with
queries combining "SMEs" or "small businesses" or "small firms" with "AI", "adoption", "barriers"
and "digitalisation". Two relevant papers were retrieved and added to
`datasets/evidence/paper-additions.json` (Caldarola and Fontanelli; Proietti and Magnani). An OECD
report on SME digital transformation was sought but its page returned HTTP 403, so it is not cited.

### 2.2 Inclusion criteria

A work was included if it (a) was in the evidence registry, or was fetched and added during this
review; (b) addressed one of the eight themes below; (c) reported empirical results, a benchmark, a
formal model or a substantive framework (position papers are included but marked as opinion);
and (d) was published between July 2022 and October 2026. Vendor blogs are included only where a
vendor reports its own security figures or its own benchmark results, and they are marked as
company claims. Search-result snippets alone were not accepted as evidence. One unretrievable
paper is mentioned once, as unverified, so that readers know it exists.

### 2.3 Dates and coverage

The 54 academic sources in the academic file break down by first publication year as follows:
2022: 1; 2023: 3; 2024: 16; 2025: 20; 2026: 14. More than half are from 2025-26, which reflects
how recent the field is and also how much of it has not yet passed peer review. Most of the work is
in English and centred on the US; very little is about the UK (section 6).

## 3. Thematic review

### 3.1 Web-agent capability benchmarks and their trajectory

**From simulated shops to live websites.** The benchmark line starts with WebShop (Yao et al.,
2022), a simulated shop of 1.18 million real products in which the best agent of the time reached
29% task success against 59% for human experts [clm-academic-001]. Mind2Web (Deng et al., 2023)
collected over 2,000 tasks on 137 real websites and found raw page HTML usually too large to give
to a language model directly, so a smaller model had to filter it first [clm-academic-002]. That
early finding matters for this project: page bloat is a cost to agents, and structured interfaces
would avoid it. WebArena (Zhou et al., 2023) gave a GPT-4 agent 14.41% end-to-end success against
78.24% for humans on self-hosted shop, forum, code and CMS sites [clm-academic-005], and
VisualWebArena (Koh et al., 2024) showed text-only agents limited on visually grounded tasks
[clm-academic-006]. WebVoyager (He et al., 2024) reported 59.1% on 15 popular live sites with an
automatic judge [clm-academic-007]. On full computers, OSWorld (Xie et al., 2024) measured
72.36% for humans and 12.24% for the best model at release [clm-academic-008], and TheAgentCompany
(Xu et al., 2024) found the best agent completing 30% of simulated workplace tasks
[clm-academic-016].

**The correction.** Online-Mind2Web (Xue et al., 2025) is the most important single paper for this
review. Re-checking 650 Mind2Web tasks, the authors found 47% invalid or outdated and had to exclude
CAPTCHA-protected sites [clm-academic-003]. Under human evaluation on 300 tasks across 136 live
sites, OpenAI's Operator succeeded on 61.3% and Claude Computer Use 3.7 on 56.3%, while other agents
managed around 30%; most did not beat a simple early-2024 baseline [clm-academic-004]. The paper
argues that automatic-judge results such as WebVoyager's overstate competence
[clm-academic-007]. Two lessons follow. Live websites change fast enough to break benchmarks within
two years, and bot protection already limits what browsing agents can do.

**The 2026 numbers.** By late 2026 a leaderboard aggregator listed top Online-Mind2Web scores of
89.4-97%. All five were reported by the teams that built the agents, using differing judges, and
none was an independent re-run; two of them published all task results, and Browser Use's own post
says its optimisation loop tended to overfit [clm-academic-010]. The OSWorld maintainers now list
only results they run themselves as "verified" and announced OSWorld 2.0 in June 2026
[clm-academic-009]. The registry records no maintainer-run current top score.

**Structured interfaces are not a cure.** tau-bench (Yao et al., 2024) gave agents APIs and
written policies in a retail domain, which is the "agent-ready" case. Even so, GPT-4o-class agents
succeeded on under half the tasks and were inconsistent, with pass^8 below 25% in retail
[clm-academic-012]. tau2-bench (Barres et al., 2025) found performance fell further when a user
shared control of the environment [clm-academic-013]. Shopping-specific benchmarks from 2025 tell
the same story: ShoppingBench (Wang et al., 2025; AAAI 2026) found GPT-4.1 under 50% on intents
involving vouchers and budgets [clm-academic-014], and WebMall (Peeters et al., 2025; SIGIR 2026)
found the best agents below 65% on cross-shop cheapest-product and vague-product searches
[clm-academic-015]. BrowseComp (Wei et al., 2025, OpenAI) measures persistent information-finding
over 1,266 hard questions, not transactions [clm-academic-011].

**Trajectory.** METR (Kwa et al., 2025) estimated that the length of software task frontier models
can complete with 50% reliability doubled about every seven months from 2019 [clm-academic-017].
This is the strongest published trend argument for fast capability growth, but it measures
software work, and its authors flag external validity. No comparable trend series exists for
commerce tasks on live sites.

**Reading.** Capability is rising, and if the self-reported 2026 scores are even partly right,
agents increasingly cope with websites as they are. That cuts in two directions for the
hypothesis. It makes agent-mediated buying more plausible. It also weakens the case that a
business must rebuild its site for agents, since agents may simply get better at ordinary pages.

### 3.2 Agentic commerce: how agents buy, and their biases

This is the fastest-growing part of the literature and the one most directly relevant to the
hypothesis.

**Simulated markets.** Magentic Marketplace (Bansal et al., 2025, Microsoft Research) ran 100
customer agents against 300 business agents. Every model tested showed severe first-proposal bias,
which gave response speed a 10-30x advantage over quality [clm-academic-022]. Welfare approached
the optimum only under ideal search and fell as the number of options grew [clm-academic-023], and
Microsoft reports that vulnerability to manipulation by business agents varied by model
[clm-academic-024].

**Product choice.** The ACES study (Allouah et al., 2025) found shopping agents concentrate demand
on a few "modal" products, and that model updates can reshuffle market shares sharply
[clm-academic-025]. Position biases differ between providers and model versions and persist even
in text-only interfaces [clm-academic-026]. Agents penalised "sponsored" tags, rewarded platform
endorsements, and a seller-side agent making simple description changes won significant market
share [clm-academic-027].

**Search and heuristics.** Across 7,000 sessions with five models on hotel listings, agents searched
more than humans and paid a smaller ranking penalty, but showed a lost-in-the-middle pattern (Wadi
and Ma, 2026a) [clm-academic-028]. A process-tracing study by the same authors found pricing cues
rarely misled agents when information was free, but did when information was costly and goals were
vague; the authors conclude that storefront information architecture governs the effect (Wadi and
Ma, 2026b) [clm-academic-029]. A price-equivalent audit of 113,472 forced-choice trials found seller
cues differ widely in how much they move choices (Buecheler, Berbeglia and Guo, 2026)
[clm-academic-030].

**Recommendations and manipulability.** An audit of 1,536 chatbot answers found ChatGPT stated a
first-person product preference in 79% of product-recommending answers, ChatGPT and Gemini shared
only 5.4% of cited domains, and recommendations changed on repetition (Uberti-Bona Marin et al.,
2026) [clm-academic-033]. Recommender agents yield to injected contextual biases (Tang et al., 2026)
[clm-academic-034]. Language models prefer goods described by language models over those described
by people (Laurito et al., 2024; PNAS 2025) [clm-academic-035]. A strategic text sequence on a
product page can make a model rank that product first more often (Kumar and Lakkaraju, 2024)
[clm-academic-036], and generative-engine optimisation edits raised visibility in generated answers
by up to 40% in the original GEO study (Aggarwal et al., 2023) [clm-academic-037].

**AI search visibility.** A closely related strand asks what makes AI answers cite or name a
business. Chen and Koudas (2026) analysed 468,037 citations and found that which pages ChatGPT's
own search retrieved explained 32% of the variation, against 2.8% for page properties; structured
data and FAQ blocks helped only in comparisons across websites [clm-academic-040]. In controlled
tests, brand names alone reordered rankings of otherwise identical products [clm-academic-041].
Tannenbaum (2026), using data from a commercial monitoring product, found brand mention rates of
2.8-3.8% when a brand's own domain was absent from retrieval, against 49.0-58.4% when it was cited
[clm-academic-042]. Jiang et al. (2026) found that Google Search and the Responses API together
recovered only about a quarter of the URLs ChatGPT Web cited [clm-academic-043]. On the
"make your site readable" side, GEO-16 (Kumar and Palkhouski, 2025) associated semantic HTML,
structured data and metadata freshness with citation in an observational study of B2B SaaS pages
[clm-academic-044], and Volpini et al. (2026) found JSON-LD alone gave modest gains while enhanced
entity pages with llms.txt-style instructions improved accuracy by about 30%, using templates they
publish themselves [clm-academic-045]. An SSRN study (Fischman, 2026) is reported to find Google
rank the dominant predictor of AI citation and generic schema of no benefit, but it could not be
retrieved [clm-academic-070].

**Merchant readiness.** The closest academic analogue to this project's Agent Readiness Index is
"Get In, Decide, Prove" (de Valois-Franklin et al., 2026). In a 555-site census, 18.9% of merchant
home pages were unreadable to both a declared bot and a declared headless browser
[clm-academic-038]. Three of four large merchants refused declared agent profiles at offer pages,
and the all-in total price could be determined for only 18 of 330 merchants [clm-academic-039].
The authors call it a pilot that does not yet validate its own measures.

**Reading.** These studies support a weak form of the hypothesis: how a seller presents itself to
an agent changes its chance of being chosen [clm-academic-027, clm-academic-029,
clm-academic-030]. They do not support the strong form. Choice is volatile across model versions
[clm-academic-025], tilted towards speed [clm-academic-022] and towards brands the model already
knows [clm-academic-041], and is decided upstream by the engine's own retrieval more than by
anything on the page [clm-academic-040]. Nearly all of this evidence comes from simulations,
audits or observational citation data; none measures real sales.

### 3.3 Economics of AI agents and markets

**Theory and framing.** "The Coasean Singularity?" (Shahidi et al., 2025, NBER) argues agents cut
the costs of search, communication and contracting but may add congestion and price obfuscation,
and leaves the net effect on welfare as an open empirical question [clm-academic-068]. "The Agentic
Economy" (Rothschild et al., 2025, Microsoft Research) frames a tension between agentic walled
gardens and an open web of agents, with consequences for advertising and discovery
[clm-academic-069].

**Models of harm and revenue.** Affonso (2026) uses a calibrated simulation to argue that platforms
(through rankings) and sellers (through descriptions) exploiting the same model biases can more than
double consumer harm without any agreement between them, a form of vertical tacit collusion
[clm-academic-031]. El Housni and Ibn Brahim (2026) model AI-mediated retail and find that ignoring
the AI shortlist cost 2.52-11.37% of revenue in the configurations tested, using synthetic
preferences [clm-academic-032]. This is the only model in the registry that puts a number on the
cost to a seller of not adapting to agents, and it is a model, not a measurement.

**Measured behaviour.** The empirical economics so far concerns AI answers in search, not agent
purchasing. Pew's browsing panel of 900 US adults found people clicked a traditional result on 8%
of visits where an AI summary appeared against 15% without one, and clicked a link inside the
summary on 1% (Chapekis and Lieb, 2025) [clm-economics-034]. Google disputes the method
[clm-economics-035]. Similarweb data reported by Digiday show search referrals to 1,000 domains
down about 6.7% in a year [clm-economics-041]. On the demand side, the internet share of Great
Britain retail sales was 26.6-27.5% a year in 2022-25 after the pandemic peak, with monthly values of
27.5-29.3% in January-October 2026 [clm-economics-045, clm-gap-uk-demand-economics-025,
clm-gap-uk-demand-economics-026], while reported adult use of AI tools in the UK rose from 31% to 54%
in a year, a comparison Ofcom says may be affected by a change of method [clm-economics-044].

**Forecasts.** Most forward numbers come from consultancies, banks and vendors, not from academic
work [clm-economics-001, clm-economics-003, clm-economics-010]. Of the dated forecasts that can
already be checked, Salesforce's Cyber Week 2025 forecast measurably overshot [clm-economics-028];
for Gartner's predicted 25% fall in search volume by 2026 [clm-economics-016] the year has not ended
and no measure of search volume was found, only referral traffic [clm-economics-041]. The academic
literature has not yet produced an independent forecast of agent-completed commerce, in the UK or
elsewhere.

### 3.4 Platform power and interoperability

Academic work on who controls agent channels is mostly conceptual. Rothschild et al. (2025) set out
the walled-garden versus open-web tension [clm-academic-069]. Chan et al. (2024) note that agent
visibility measures carry power-concentration risks [clm-academic-063]. Wen et al. (2026), in an
ICML position paper, argue that generative-engine optimisation concentrates influence and invites
undisclosed commercial influence [clm-academic-046]. Affonso's collusion model makes the platform's
ranking power an explicit source of harm [clm-academic-031], and ACES finds platform endorsements
move agent choices [clm-academic-027].

The empirical and legal material on platform power comes from regulators rather than journals. The
CMA's research paper warns that closed ecosystems could lock in consumers' data and agent "memory",
and names open standards and shared protocols as the remedy [clm-regulation-005]; it describes
current deployments as "relatively bounded and cautious" [clm-regulation-006]. The CMA designated
Google with strategic market status in general search in October 2025, covering AI Overviews and AI
Mode [clm-economics-047]. In the EU, the Commission required Google to give competing AI assistants
equal access to Android features for delegated tasks [clm-regulation-052] and fined Google
€890 million under the DMA, including for self-preferencing [clm-regulation-053]. These are
gatekeeper duties. Our reading of the regulatory material found no rule requiring an ordinary
business to be reachable by consumers' agents [clm-regulation-060], and the EU's Digital Fairness
Act proposal would stop traders forcing consumers to use agents [clm-regulation-049].

Industry evidence collected by this project points the same way. When OpenAI launched an open
checkout protocol, CNBC reported that it was wound down within six months in favour of retailer apps
that send buyers to the retailer's own site, with Walmart seeing conversion three times lower
inside ChatGPT [clm-protocols-019, clm-protocols-021, clm-protocols-022]. In-chat checkout returned
through Shopify switching it on by default for eligible stores [clm-protocols-026]. In the UK, the
agent channels that reach local businesses run through intermediaries such as OpenTable, Fresha and
Checkatrade [clm-uk-smb-024, clm-uk-smb-030, clm-uk-smb-032], which this project records as a
hypothesis about where agent visibility is decided [clm-uk-smb-056]. There is no academic study yet
of how that intermediation divides value between platforms and small sellers.

### 3.5 Agent identity, delegation and accountability

Six papers frame this area, and all are proposals or arguments. South et al. (2025) propose
authenticated delegation by extending OAuth 2.0 and OpenID Connect with agent-specific credentials
and metadata [clm-academic-062]. Chan et al. (2024a) propose agent identifiers, real-time monitoring
and activity logs, noting privacy and power risks [clm-academic-063]. "IDs for AI Systems" (Chan et
al., 2024b) argues identifiers matter most where agents make financial transactions or contact
people [clm-academic-064]. "Infrastructure for AI Agents" (Chan et al., 2025) argues that external
protocols for attribution, interaction shaping and remedy will be as necessary for agents as HTTPS
is for the web [clm-academic-065]. Huang et al. (2025) argue OAuth, OIDC and SAML are inadequate for
multi-agent systems and propose decentralised identifiers and verifiable credentials
[clm-academic-066]. Kolt (2025) applies agency law and identifies problems of information
asymmetry, discretionary authority and loyalty [clm-academic-067].

None of these papers measures deployment. Standards work has moved faster than the academic
evaluation of it: the IETF formed a Web Bot Auth working group in October 2025, with end-user
authentication explicitly out of scope [clm-bot-access-036], and its core draft had not become an
RFC by November 2026 [clm-bot-access-037]. Respondents to the DRCF's call for views supported "Know
Your Agent" protocols for commercial settings [clm-regulation-021]. The gap the academic papers
leave is the one businesses care about most: which human stands behind an agent, and what that
person has authorised.

### 3.6 Security of browsing agents, including prompt injection

This is the most consistent body of evidence in the review, and it weighs against simple
"open up" advice.

**Benchmarks.** AgentDojo (Debenedetti et al., 2024) built 97 realistic tasks and 629 security
cases and found agents fail many tasks even without attack [clm-academic-052]. InjecAgent (Zhan et
al., 2024) found ReAct-prompted GPT-4 vulnerable to indirect prompt injection 24% of the time,
nearly doubling with a reinforced attack [clm-academic-053]. WASP (Evtimov et al., 2025, Meta)
found simple human-written injections partly succeeded in up to 86% of cases, though agents often
failed to finish the attacker's goal, which the authors call "security by incompetence"
[clm-academic-054]. The EIA attack (Liao et al., 2024) stole specific personal data from a
generalist web agent in up to 70% of cases [clm-academic-055].

**Deployed agentic browsers.** Brave showed instructions hidden in a Reddit comment making
Perplexity's Comet leak a user's email address and one-time password (Chaikin and Sahib, 2025)
[clm-academic-056], then described indirect prompt injection as systemic across AI browsers (Sahib
and Chaikin, 2025) [clm-academic-057]. LayerX's CometJacking used URL parameters to exfiltrate
connected mail and calendar data (Gispan, 2025) [clm-academic-058]. Both are vendor security
research, and Brave makes a competing browser.

**Vendors' own figures.** Anthropic reported 23.6% attack success without mitigations and 11.2%
with them across 123 test cases in August 2025, and said Claude asks before purchasing or sharing
personal data [clm-academic-059]. It later reported 1.4-2.4% against an adaptive attacker and said
no browser agent is immune [clm-academic-060]. OpenAI called prompt injection an open challenge for
Atlas and published no metrics [clm-academic-061]. The Holistic Agent Leaderboard (Kapoor et al.,
2025) observed agents misusing credit cards in flight-booking tasks [clm-academic-020].

**Reading.** Researchers and vendors agree that prompt injection is unsolved. For a business, this
means agents that act with a customer's privileges can be turned by content on someone else's page,
and that the vendors themselves keep a human approval step for purchases [clm-academic-059]. Fully
automated agent checkout, the scenario in which "invisibility" would bite hardest, is the scenario
the security literature most advises against.

### 3.7 Web access consent and crawler blocking

**Training crawlers.** Consent in Crisis (Longpre et al., 2024) audited 14,000 domains and found that
robots.txt restrictions introduced in 2023-24 fully covered about 5% of C4 tokens and 28% or more
of its most critical sources, that terms of service restricted 45%, and that terms and robots.txt
often disagreed [clm-academic-047, clm-academic-048]. Fletcher (2024) found that by the end of 2023,
48% of the most widely used news sites in ten countries blocked OpenAI's crawlers
[clm-bot-access-050]. Bouchaud and Ramaciotti (2025) found about a quarter of the top 1,000 sites
restricting AI crawlers but only about a tenth of the top million [clm-academic-049]. Across the
whole web, the 2025 Web Almanac found GPTBot named on 4.5% of desktop sites [clm-bot-access-049].

**Enforcement.** Liu et al. (2024; IMC 2025) found artists want robots.txt-style control but face
hurdles of awareness and agency, and that robots.txt works poorly against crawlers that ignore it
[clm-academic-050]. Kim et al. (2025) observed 130 self-declared bots for 40 days and found
compliance fell as directives grew stricter, with AI search crawlers rarely checking robots.txt
[clm-academic-051]. The operators themselves now say their user-initiated fetchers may not apply
robots.txt [clm-bot-access-040, clm-bot-access-041, clm-bot-access-042], while Anthropic says its
three robots, including Claude-User, honour it [clm-bot-access-043]. The standard itself says
robots.txt is not access authorisation [clm-protocols-057].

**User-initiated agents.** No academic study in the registry measures blocking of user-initiated
agents (ChatGPT-User, Claude-User, Perplexity-User) separately from training crawlers in a large
sample. This project's own census of 45 large UK sites found 38 named none of 14 tracked AI agents
and none named a user-triggered agent [clm-gap-blocking-census-002, clm-gap-blocking-census-003],
while 14 refused or challenged a single honestly identified homepage request whose path robots.txt
permitted [clm-gap-blocking-census-011, clm-gap-blocking-census-012]. The operative control is bot
management, not the consent file, and the academic literature has not yet studied that layer.

### 3.8 Small business digital adoption

The registry held no academic study of small-business digital adoption before this review, and
none on small businesses and AI agents specifically. What exists is official statistics plus two
papers added for this review.

**UK baseline.** At the start of 2025 the UK had about 5.69 million private sector businesses, 75%
with no employees and about 95% with fewer than ten people [clm-uk-smb-001, clm-uk-smb-004]. DSIT's
UK Business Data Survey found 68% of businesses had a website in its 2023 to 2024 survey and 78% in
its 2025 to 2026 survey (fieldwork October 2025 to January 2026), including 76% of sole traders; the
samples differ, and DSIT links the rise to micro businesses and sole traders being more likely to
report having a website [clm-uk-smb-007, clm-uk-smb-008, clm-paper-additions-009]. Among those with a website, 24% had it run
entirely by an external developer or platform and 29% used a mix [clm-uk-smb-010]. On AI, DSIT's
2026 survey found 41% of businesses handling digitised data used AI but very few micro users had a
written policy [clm-uk-smb-011]; ONS BICS put use at about 25% in late 2025 [clm-uk-smb-012] and
30% in autumn 2026, up from 9% in 2023 [clm-gap-uk-demand-economics-028]; DSIT's 2025 telephone
survey found 16%, with agentic AI the least adopted technology [clm-gap-uk-demand-economics-031,
clm-gap-uk-demand-economics-032]; and the BCC's online surveys found far higher figures
[clm-gap-uk-demand-economics-035]. The estimates disagree by a factor of three or more, mostly
because of differing definitions and survey modes.

**Academic evidence.** Caldarola and Fontanelli (2024; Research Policy) used French firm data to
show cloud use associated with faster growth, more strongly for smaller firms, with the effect
driven entirely by software-as-a-service [clm-paper-additions-001]. The small-firm advantage
appeared only among firms that already had ICT capabilities [clm-paper-additions-002]. Proietti
and Magnani (2025) report a significant gap between Italian SMEs and large firms in AI use, with
SMEs facing many barriers [clm-paper-additions-003]. Neither is about agents or the UK.

**Discovery behaviour.** A BCC/VistaPrint survey found 35% of firms had checked how they appear in
AI search and 47% of those (about 16% of all firms) reported problems, a category that lumps wrong or
missing information together with competitors being recommended ahead of them; fieldwork dates are not
given, and VistaPrint sells small-business marketing [clm-gap-uk-demand-economics-038]. BrightLocal's 2026 US survey reported use of generative AI for
local recommendations rising from 6% to 45% [clm-uk-smb-014]. Both are commercially run surveys.

**Reading.** The adoption evidence suggests that agent features will reach most micro businesses
as platform defaults rather than as their own projects [clm-uk-smb-010], and the one causal-style
study finds platform-delivered software helps small firms most when they already have some
capability [clm-paper-additions-002]. Google's own guidance says no special AI files or markup are
needed to appear in its AI features [clm-uk-smb-017].

## 4. Synthesis

### 4.1 Where the literature agrees

1. **Benchmarks overstate reliability on live websites.** Independent papers agree that early
   results were inflated, that tasks go stale and that evaluation is fragmented [clm-academic-003,
   clm-academic-004, clm-academic-018, clm-academic-019, clm-academic-021].
2. **Agents choose differently from people, and their choices can be moved.** First-proposal,
   position and brand biases, preference for machine-written text and sensitivity to seller cues
   appear across independent groups and methods [clm-academic-022, clm-academic-026,
   clm-academic-028, clm-academic-030, clm-academic-035, clm-academic-041].
3. **Prompt injection against browsing agents is unsolved.** Academic benchmarks, independent
   security research and the vendors' own statements agree [clm-academic-053, clm-academic-054,
   clm-academic-056, clm-academic-060, clm-academic-061].
4. **robots.txt is a weak instrument.** Restrictions on training crawlers rose sharply in 2023-24,
   but compliance is partial and user-initiated fetchers may ignore the file [clm-academic-047,
   clm-academic-051, clm-bot-access-040].
5. **Identity and delegation infrastructure is unfinished.** Every academic framework is a
   proposal [clm-academic-062 to clm-academic-067], and the IETF draft is not yet an RFC
   [clm-bot-access-037].

### 4.2 Where it disagrees, or is unresolved

1. **How capable agents are now.** Human-evaluated early-2025 results put live-site success at
   30-61% [clm-academic-004]; developer-reported 2026 results put it at 89-97%
   [clm-academic-010]. Shopping-specific benchmarks sit below 50-65% [clm-academic-014,
   clm-academic-015]. These numbers measure different things under different judges and cannot be
   reconciled from the published data.
2. **Whether page properties matter.** Controlled GEO-style experiments find content changes raise
   visibility [clm-academic-036, clm-academic-037, clm-academic-045]; large observational work finds
   retrieval and brand knowledge dominate and page properties explain little [clm-academic-040,
   clm-academic-042]. The two are compatible only if page changes help mainly once a page has
   already been retrieved.
3. **Whether storefront design or model flaws drive bias.** Wadi and Ma conclude that information
   architecture governs when agents are misled [clm-academic-029]; ACES and Magentic Marketplace
   find biases that vary by model and persist across interfaces [clm-academic-022,
   clm-academic-026]. If the first is right, sellers can do something; if the second, the model
   provider decides.
4. **Whether agents help or harm markets.** The Coasean framing leaves the sign open
   [clm-academic-068]; Magentic Marketplace finds welfare falls as options grow [clm-academic-023];
   the collusion model predicts harm [clm-academic-031]; the assortment model predicts revenue loss
   for sellers who ignore AI shortlists [clm-academic-032]. None of these is measured in the field.
5. **Whether "opening up" is wise.** The commerce literature implies presence and presentation
   matter; the security literature implies that letting agents act with users' privileges carries
   real risk [clm-academic-055, clm-academic-059]. The literature does not weigh the two against
   each other.

### 4.3 What this means for the hypothesis

The literature supports a narrow claim: **how a business presents itself to an agent affects
whether it is chosen**, and agents read some sites badly [clm-academic-027, clm-academic-038]. It
does not support the strong claim that **businesses which do not open up will become invisible**.
The evidence against the strong claim is substantial:

- Visibility in AI answers is decided upstream, by the engine's retrieval and the model's brand
  memory, more than by page properties a business controls [clm-academic-040, clm-academic-041].
- Large merchants refuse declared agents and restrict crawlers [clm-academic-039,
  clm-academic-049], and no study shows them losing sales for it.
- Agents are getting better at ordinary pages, which reduces the need for sites to adapt
  [clm-academic-010].
- Structured interfaces still leave agents failing half the time [clm-academic-012].
- Agent choice is volatile between model versions, so even a fully open seller's position is
  unstable [clm-academic-025].
- Security research argues for human approval at the point of purchase [clm-academic-059,
  clm-academic-060], which slows the shift to fully delegated buying.
- Measured evidence on purchasing is about AI answers reducing clicks [clm-economics-034], not
  about agents buying, and the UK online share of retail is nearly flat [clm-economics-045].

On the other side, the click studies show discovery moving to AI now [clm-economics-034], AI tool
use is spreading quickly in the UK [clm-economics-044], and in one vendor-backed survey about one
firm in six reported problems in AI answers, a figure that mixes wrong or missing information with
competitors being recommended [clm-gap-uk-demand-economics-038]. A business absent from the places agents look is at risk; the
literature does not show that the business's own website is the main place they look.

## 5. Gaps this project addresses

The literature leaves several gaps that this project's components are designed to address. The
components are described here; their results are reported in other parts of the working paper.

1. **No validated, outcome-linked readiness measure.** The only academic merchant-readiness
   benchmark is a pilot that does not validate its own measures [clm-academic-038,
   clm-academic-039]. The Agent Readiness Index and the `ari-scan` passive scanner provide an open,
   evidence-carrying indicator that others can run and challenge; the scanner states plainly that
   its output is a passive indicator, not a full score.
2. **No measurement of user-initiated agent blocking.** The academic studies concern training
   crawlers [clm-academic-047, clm-academic-049]. The project's census separates user-triggered
   agents, AI search crawlers and training crawlers, and records bot-management refusals alongside
   robots.txt [clm-gap-blocking-census-003, clm-gap-blocking-census-012].
3. **No transaction experiments that do not touch real businesses.** Most commerce studies are
   simulations [clm-academic-022, clm-academic-025]. The reference implementation (a fictional
   bakery with structured data, a documented API, delegated authorisation with spending limits,
   human approval for risky orders and an audit trail) lets agents be tested end to end without
   real orders or real money.
4. **No UK and no small-business focus.** The literature is US- and English-centred and covers
   generic products, hotels and B2B SaaS [clm-academic-028, clm-academic-044]. The project's UK
   topic files document UK channels, UK statistics and UK regulation [clm-uk-smb-056,
   clm-regulation-060].
5. **Weak separation of fact from forecast.** Forecasts and company claims are often cited side by
   side with measurements. The registry labels every claim by classification and status, so the
   difference stays visible [clm-economics-016, clm-economics-028].
6. **Evidence against the hypothesis is rarely collected systematically.** Each evidence note in
   this project carries a contradicting-evidence section, and this review gives it equal weight.

Gaps the project does **not** yet close: measured sales or enquiries lost or gained by small
businesses through agents; a causal test of structured data or llms.txt on agent *choice* rather
than citation; and deployment measurements of identity and delegation schemes.

## 6. Limitations of the literature

**Preprints.** Of the 54 academic sources in the academic file, 52 are arXiv records. A venue is
recorded for only about a dozen of the works cited here, because venues were recorded only where
arXiv metadata gave one; the absence of a venue does not prove a paper is unreviewed, but most of
the 2026 commerce and AI-search studies are recent preprints [for example clm-academic-028,
clm-academic-030, clm-academic-040]. Several of the most relevant findings for this project rest
on a single preprint each.

**Vendor-authored and commercially interested work.** Important studies come from organisations
with a stake in the answer: Microsoft Research's Magentic Marketplace and Agentic Economy
[clm-academic-022, clm-academic-069], OpenAI's BrowseComp [clm-academic-011], Meta's WASP
[clm-academic-054], Alibaba researchers' ShoppingBench [clm-academic-014], a brand-visibility study
built on a commercial monitoring product [clm-academic-042], and an entity-page experiment whose
authors publish the templates they test [clm-academic-045]. Vendors' security figures are internal
and not replicated [clm-academic-059, clm-academic-060], OpenAI publishes none
[clm-academic-061], and the browser-security research comes from a competitor [clm-academic-056].
This does not make the findings wrong, but it means few have been independently reproduced.

**Benchmark contamination, leakage and staleness.** The registry contains no direct study of
training-data contamination for web-agent benchmarks, so that specific risk is unmeasured here.
What it does contain is close evidence of related problems: agents found benchmark answers online
during evaluation [clm-academic-020]; a developer said its optimisation loop tended to overfit the
benchmark [clm-academic-010]; benchmarks lack holdouts and ignore cost [clm-academic-018]; scoring
bugs counted empty responses as successes and can mis-estimate performance by up to 100% in
relative terms [clm-academic-019]; and almost half of a popular live-site benchmark's tasks went
stale within two years [clm-academic-003]. One response is for maintainers to count only results they run themselves, as OSWorld-Verified
now does [clm-academic-009].

**Simulation rather than field evidence.** The commerce findings come from simulated markets,
forced-choice audits and synthetic preferences [clm-academic-022, clm-academic-030,
clm-academic-032]. No study observes agents buying from real small businesses at scale.

**Instability over time.** Model updates reshuffle agent choices [clm-academic-025], ChatGPT's
citations vary between runs [clm-academic-043], and recommendations change on repetition
[clm-academic-033]. Findings may not survive the next model release, which shortens the shelf life
of every result in this review.

**Geography and sector.** The work is overwhelmingly US- and English-centred. None of it covers UK
local service businesses, and the only UK small-business evidence is official statistics and
commercial surveys [clm-uk-smb-008, clm-gap-uk-demand-economics-038].

**Definitions.** "Agent", "AI use", "influenced" and "autonomous" are defined differently from study
to study, which is why UK business AI adoption estimates differ by a factor of three or more
[clm-gap-uk-demand-economics-028, clm-gap-uk-demand-economics-031,
clm-gap-uk-demand-economics-035].

**This review's own method.** The original search strings and databases behind the registry were
not recorded, so the search cannot be reproduced exactly. One relevant paper could not be retrieved
[clm-academic-070], and the OECD SME report could not be fetched. The registry was compiled and
verified within a single day by AI-assisted research under human direction; claims were re-fetched
adversarially, but a systematic review with a pre-registered protocol and two independent screeners
would be stronger.

## 7. Conclusion

The literature to November 2026 describes agents that are improving quickly but unreliably, that
choose between sellers in systematic and manipulable ways, and that are not yet safe to trust with
unsupervised purchases. It supports the claim that presentation to agents matters. It does not
show that businesses which do not open themselves to agents are becoming invisible, and its
strongest observational studies point instead to search retrieval, brand familiarity and platform
intermediaries as the main gatekeepers. The most useful next step for the field, and for this
project, is field evidence: what happens to real small businesses' enquiries and sales when the
customer arrives through an agent.

## Appendix: works cited

Sorted by first author. Claim ids lead to the registry entry, which holds the URL, access date and
verification notes.

| Work | Claim ids | URL |
|---|---|---|
| Affonso (2026), Vertical tacit collusion in AI-mediated markets | clm-academic-031 | https://arxiv.org/abs/2601.03061 |
| Aggarwal et al. (2023), GEO: Generative Engine Optimization | clm-academic-037 | https://arxiv.org/abs/2311.09735 |
| Allouah et al. (2025), What Is Your AI Agent Buying? (ACES) | clm-academic-025 to -027 | https://arxiv.org/abs/2508.02630 |
| Anthropic (2025a), Piloting Claude in Chrome | clm-academic-059 | https://claude.com/resources/articles/claude-for-chrome |
| Anthropic (2025b), Mitigating the risk of prompt injections in browser use | clm-academic-060 | https://www.anthropic.com/research/prompt-injection-defenses |
| Bansal et al. (2025), Magentic Marketplace | clm-academic-022 to -024 | https://arxiv.org/abs/2510.25779 |
| Barres et al. (2025), tau2-Bench | clm-academic-013 | https://arxiv.org/abs/2506.07982 |
| Bouchaud and Ramaciotti (2025), Web Crawler Restrictions, AI Training Datasets & Political Biases | clm-academic-049 | https://arxiv.org/abs/2510.09031 |
| Browser Use (2026), Online-Mind2Web: How We Hit 97% (Self-Reported) | clm-academic-010 | https://browser-use.com/posts/online-mind2web-benchmark |
| Buecheler, Berbeglia and Guo (2026), A Cue's Hidden Price | clm-academic-030 | https://arxiv.org/abs/2610.25843 |
| Caldarola and Fontanelli (2024), Scaling up to the cloud | clm-paper-additions-001, -002 | https://arxiv.org/abs/2409.17035 |
| Chaikin and Sahib (2025), Indirect Prompt Injection in Perplexity Comet | clm-academic-056 | https://brave.com/blog/comet-prompt-injection/ |
| Chan et al. (2024a), Visibility into AI Agents | clm-academic-063 | https://arxiv.org/abs/2401.13138 |
| Chan et al. (2024b), IDs for AI Systems | clm-academic-064 | https://arxiv.org/abs/2406.12137 |
| Chan et al. (2025), Infrastructure for AI Agents | clm-academic-065 | https://arxiv.org/abs/2501.10114 |
| Chapekis and Lieb (2025), Pew Research Center, AI summaries and clicks | clm-economics-034 | https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/ |
| Chen and Koudas (2026), What Drives AI Citations? | clm-academic-040, -041 | https://arxiv.org/abs/2610.15033 |
| de Valois-Franklin et al. (2026), Get In, Decide, Prove | clm-academic-038, -039 | https://arxiv.org/abs/2610.17378 |
| Debenedetti et al. (2024), AgentDojo | clm-academic-052 | https://arxiv.org/abs/2406.13352 |
| Deng et al. (2023), Mind2Web | clm-academic-002 | https://arxiv.org/abs/2306.06070 |
| El Housni and Ibn Brahim (2026), AI-Mediation in Retail Markets | clm-academic-032 | https://arxiv.org/abs/2610.12917 |
| Evtimov et al. (2025), WASP | clm-academic-054 | https://arxiv.org/abs/2504.18575 |
| Fischman (2026), Does Schema Markup Predict AI Citation? (unverified) | clm-academic-070 | https://papers.ssrn.com/sol3/papers.cfm?abstract_id=6284518 |
| Fletcher (2024), Reuters Institute, How many news websites block AI crawlers? | clm-bot-access-050 | see registry `src-bot-access-reuters-2024` |
| Gispan (2025), CometJacking | clm-academic-058 | https://www.akamai.com/blog/security/cometjacking-how-one-click-can-turn-perplexitys-comet-ai-browser-against-you |
| He et al. (2024), WebVoyager | clm-academic-007 | https://arxiv.org/abs/2401.13919 |
| Huang et al. (2025), A Novel Zero-Trust Identity Framework for Agentic AI | clm-academic-066 | https://arxiv.org/abs/2505.19301 |
| Jiang et al. (2026), Understanding ChatGPT Citations | clm-academic-043 | https://arxiv.org/abs/2610.15382 |
| Kapoor et al. (2024), AI Agents That Matter | clm-academic-018 | https://arxiv.org/abs/2407.01502 |
| Kapoor et al. (2025), Holistic Agent Leaderboard | clm-academic-020 | https://arxiv.org/abs/2510.11977 |
| Kim et al. (2025), Scrapers selectively respect robots.txt directives | clm-academic-051 | https://arxiv.org/abs/2505.21733 |
| Koh et al. (2024), VisualWebArena | clm-academic-006 | https://arxiv.org/abs/2401.13649 |
| Kolt (2025), Governing AI Agents | clm-academic-067 | https://arxiv.org/abs/2501.07913 |
| Kumar and Lakkaraju (2024), Manipulating LLMs to Increase Product Visibility | clm-academic-036 | https://arxiv.org/abs/2404.07981 |
| Kumar and Palkhouski (2025), GEO-16 | clm-academic-044 | https://arxiv.org/abs/2509.10762 |
| Kwa et al. (2025), Measuring AI Ability to Complete Long Software Tasks (METR) | clm-academic-017 | https://arxiv.org/abs/2503.14499 |
| Laurito et al. (2024), AI-AI Bias | clm-academic-035 | https://arxiv.org/abs/2407.12856 |
| Le Sellier De Chezelles et al. (2024), The BrowserGym Ecosystem | clm-academic-021 | https://arxiv.org/abs/2412.05467 |
| Liao et al. (2024), EIA | clm-academic-055 | https://arxiv.org/abs/2409.11295 |
| Liu et al. (2024), Somesite I Used To Crawl | clm-academic-050 | https://arxiv.org/abs/2411.15091 |
| Longpre et al. (2024), Consent in Crisis | clm-academic-047, -048 | https://arxiv.org/abs/2407.14933 |
| OpenAI (2025), Continuously hardening ChatGPT Atlas against prompt injection | clm-academic-061 | https://openai.com/index/hardening-atlas-against-prompt-injection |
| OSWorld maintainers, OSWorld-Verified leaderboard rules | clm-academic-009 | https://osworld-v1.xlang.ai/ |
| Peeters et al. (2025), WebMall | clm-academic-015 | https://arxiv.org/abs/2508.13024 |
| Proietti and Magnani (2025), Assessing AI Adoption and Digitalization in SMEs | clm-paper-additions-003 | https://arxiv.org/abs/2501.08184 |
| Rothschild et al. (2025), The Agentic Economy | clm-academic-069 | https://arxiv.org/abs/2505.15799 |
| Sahib and Chaikin (2025), Unseeable prompt injections in screenshots | clm-academic-057 | https://brave.com/blog/unseeable-prompt-injections/ |
| Shahidi et al. (2025), The Coasean Singularity? (NBER w34468) | clm-academic-068 | https://www.nber.org/papers/w34468 |
| South et al. (2025), Authenticated Delegation and Authorized AI Agents | clm-academic-062 | https://arxiv.org/abs/2501.09674 |
| Steel.dev (2026), Online-Mind2Web leaderboard (aggregator) | clm-academic-010 | https://leaderboard.steel.dev/leaderboards/online-mind2web/ |
| Tang et al. (2026), Is Your LLM-as-a-Recommender Agent Trustable? (BiasRecBench) | clm-academic-034 | https://arxiv.org/abs/2603.17417 |
| Tannenbaum (2026), From Prompt to Recommendation | clm-academic-042 | https://arxiv.org/abs/2609.23162 |
| Uberti-Bona Marin et al. (2026), "If I Had to Buy Just ONE" | clm-academic-033 | https://arxiv.org/abs/2609.18729 |
| Volpini et al. (2026), Structured Linked Data as a Memory Layer | clm-academic-045 | https://arxiv.org/abs/2603.10700 |
| Wadi and Ma (2026a), Does Rank Still Matter? | clm-academic-028 | https://arxiv.org/abs/2608.22697 |
| Wadi and Ma (2026b), Shopping by algorithm | clm-academic-029 | https://arxiv.org/abs/2609.28372 |
| Wang et al. (2025), ShoppingBench | clm-academic-014 | https://arxiv.org/abs/2508.04266 |
| Wei et al. (2025), BrowseComp | clm-academic-011 | https://arxiv.org/abs/2504.12516 |
| Wen et al. (2026), Position: Generative Engine Optimization Creates Underexamined Risks | clm-academic-046 | https://arxiv.org/abs/2606.12439 |
| Xie et al. (2024), OSWorld | clm-academic-008 | https://arxiv.org/abs/2404.07972 |
| Xu et al. (2024), TheAgentCompany | clm-academic-016 | https://arxiv.org/abs/2412.14161 |
| Xue et al. (2025), An Illusion of Progress? (Online-Mind2Web) | clm-academic-003, -004 | https://arxiv.org/abs/2504.01382 |
| Yao et al. (2022), WebShop | clm-academic-001 | https://arxiv.org/abs/2207.01206 |
| Yao et al. (2024), tau-bench | clm-academic-012 | https://arxiv.org/abs/2406.12045 |
| Zhan et al. (2024), InjecAgent | clm-academic-053 | https://arxiv.org/abs/2403.02691 |
| Zhou et al. (2023), WebArena | clm-academic-005 | https://arxiv.org/abs/2307.13854 |
| Zhu et al. (2025), Establishing Best Practices for Building Rigorous Agentic Benchmarks | clm-academic-019 | https://arxiv.org/abs/2507.02825 |

Official statistics, regulatory documents and industry sources cited by claim id in sections 3.3,
3.4, 3.5, 3.7 and 3.8 (DSIT, ONS, Ofcom, CMA, European Commission, DRCF, IETF, HTTP Archive,
company documentation and this project's own census) are grey literature, not academic works; their
URLs are in the registry under the cited claim ids.
