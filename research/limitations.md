# Limitations

*Part of the working paper "Open Your Business to AI Agents or Risk Becoming Invisible". The title
is a hypothesis under test, not a conclusion. As of 30 November 2026.*

*Author: Iraj Hettiarachchige (Codemind Ltd, UK). Prepared with AI assistance. The method is
described in [`methodology.md`](methodology.md); component-level limitations are also in
[`agent-readiness-index/limitations.md`](../agent-readiness-index/limitations.md), each experiment's
README and [`predictions/scenarios.md`](../predictions/scenarios.md) section 9.*

Read this before quoting any finding. The limitations are grouped by where they arise, and the most
serious come first in each group. Where a limitation favours or weakens the hypothesis in a known
direction, that is stated.

## 1. The study cannot test its own title

1. **No outcome data.** Nothing in the registry links a business's agent capabilities to its traffic,
   orders or revenue. The causal claim in the title, that unready businesses "risk becoming
   invisible", is therefore not tested by any component of this study. The ARI measures public
   evidence of readiness, the experiments measure what particular clients could read or do, and the
   scenarios are projections. A low score or a failed trial is not evidence that a business has lost
   anything.
2. **Visibility is decided largely outside the business.** The strongest academic evidence finds that
   which pages an AI engine's own search retrieves, and which brands the model already knows, explain
   far more of AI citation than anything on the business's page [clm-academic-040]
   [clm-academic-041]. Agents' choices also shift between model versions [clm-academic-025]. A
   readiness measure built from what the business controls may therefore measure the smaller part of
   the effect.
3. **The evidence fits the narrow reading better than the broad one.** Discovery is moving to AI
   assistants now; agent checkout is not ([`predictions/README.md`](../predictions/README.md)). The
   study's own design choices (the ARI v0.1 weights, the scenario metrics) follow that reading, so a
   reader who rejects it should not rely on them.

## 2. AI-assisted collection and analysis

1. **AI agents did most of the work.** Claude Code agents ran the 20 research streams, verified the
   sources, filled the company files, wrote the software, ran the experiments and drafted the paper
   (see [`methodology.md`](methodology.md) section 10). Models can misread a page, overstate what it
   says, or attach a claim to the wrong source. The fetch-before-cite rule and the validator catch
   missing sources and unknown ids; they cannot catch a source that exists but does not say what the
   claim says.
2. **Verification by the same family of models.** The adversarial passes were run by separate agent
   sessions, but with models from the same developer. Errors that come from shared training or shared
   habits of reading may survive them.
3. **Uneven verification.** An adversarial pass is documented in the narrative notes of seven streams
   (`academic`, `ai-platforms`, `economics`, `global-west`, `protocols`, `regulation`, `uk-retail`)
   and in claim-level correction notes for some others. The eight gap streams do not record a
   separate adversarial pass. Their claims rest on the original collection check only.
4. **No full human check.** The evidence base (1,202 source records and 1,249 claims in the paper's own
   21 files) was assembled in
   one day. A person has not checked every claim against its source. No claim should be read as
   human-checked unless its notes say so.
5. **Self-grading in Experiment 3.** The agent that carried out the trials also decided success,
   partial or failure, and wrote the README. No second grader or human check of the excerpts has been
   done. The success counts could be wrong in either direction.
6. **Search not recorded.** The search strings and databases used to find candidate sources were not
   recorded, only the verification of what was found. The search cannot be repeated exactly, and
   there is no way to show which relevant work was missed.
7. **Search budget ran out.** A shared web-search quota was used up early. Several streams record
   that later sources were reached only by fetching known primary URLs, sitemaps or links on pages
   already read: for example `uk-retail`, `uk-smb`, `payments`, `ai-platforms`, `global-asia`,
   `gap-uk-demand-economics`, `gap-uk-agent-payments-law`, `gap-weak-west-companies` and
   `gap-weak-asia-companies`. Coverage is biased towards organisations with well-structured websites
   and press pages, and some topics were not covered at all (Apple Intelligence in `ai-platforms`;
   Mercado Libre, Shopee and Coupang in `global-asia`; the OpenAI and Anthropic community forums;
   UK consumer polling from YouGov, Which? and others).
8. **Concurrent agents on one repository.** Several agents wrote to the repository at the same time.
   One consequence is visible: claims added while writing the paper use the ids
   `clm-paper-additions-NNN`, not the `clm-paper-NNN` form first planned, because the validator ties
   claim ids to the topic name. Parallel writers to one file could collide on ids; the validator
   would catch a duplicate, but not a lost edit.

## 3. A single point in time

1. **One day.** Every one of the 1,202 source records was accessed on 30 November 2026, and all three
   experiments ran that morning. Agent products, platform policies, bot management and terms change
   weekly in this field. For example, checkout inside ChatGPT returned on 23 November 2026, a week
   before the access date, after OpenAI had ended its first version [clm-protocols-026]
   [clm-protocols-021]. Any statement here is a statement about that date.
2. **An unusual day.** 30 November 2026 was the Monday after Black Friday. Retail sites were running
   sales, which may have changed both content and bot defences.
3. **No archive of what was seen.** Live pages were not archived systematically, and Experiment 3's
   page bodies were not committed (copyright and size). A later reader re-fetching a URL may not see
   what the agent saw.
4. **No trend.** A cross-section cannot show whether blocking, readiness or adoption is rising or
   falling. The scenarios ([`predictions/`](../predictions/)) are built to be checked annually for
   that reason.

## 4. Language and geography

1. **English-language bias.** The streams searched and read almost entirely in English. Only 2 of the
   1,045 distinct source URLs are on `.cn` hosts; Chinese, Japanese and Indian developments are
   represented mostly through English-language company pages, filings and press. Non-English
   academic and regulatory work is largely absent.
2. **US-centric sources.** Most surveys, traffic studies, vendor data and agent products in the
   registry are American, and many agentic checkout features are US-only or partner-gated
   [clm-ai-platforms-065] [clm-gap-uk-smb-channels-001]. 176 of the 1,045 distinct URLs (17%) are
   on `.uk` hosts (a rough measure, since much UK material sits on `.com` domains). The UK figures in
   the scenarios borrow US-to-UK ratios from one Salesforce question, and "global" figures are a
   judgement band anchored on US data.
3. **No independent UK series.** No UK, independent, repeated measure of where shopping journeys start
   or of agent-placed orders exists as of 30 November 2026 [clm-gap-uk-demand-economics-005]
   [clm-gap-uk-demand-economics-011]. UK conclusions rest on single surveys and on proxies.
4. **Uneven company depth.** The registry's Asian-company evidence is thinner than its UK evidence,
   and several Asian companies' agent activity is known mainly from company claims about their own
   assistants, which earn no ARI credit under the first-party rule (see section 6).

## 5. Vendor claims and interested parties

1. **A fifth of the claims are company claims.** 257 of 1,249 claims have status `company-claim`
   (only the company itself says so), and 277 are classified as company claims. Launch announcements,
   adoption figures and performance numbers from agent, platform, payments and bot-management vendors
   are not independent evidence that a capability works or is used.
2. **Vendors sell the problem and the solution.** Much of the measurement of agent traffic, blocking
   and fraud comes from companies that sell bot management, verification, browsers or agent products
   (the community note lists Browser Use, Proof of Human, Cloudflare and Brave). Their numbers are
   recorded as company claims, but they still shape what is known.
3. **Self-reported benchmark scores.** The highest published web-agent scores were all reported by
   their developers, with differing judges, and none was an independent re-run [clm-academic-010].
4. **Vendor forecasts: one measurable overshoot, two unresolved.** Of the dated forecasts that can
   already be checked, Salesforce's Cyber Week 2025 figure measurably overshot (US$73bn predicted,
   US$67bn reported) [clm-economics-028]. For Gartner's 25% fall in search volume "by 2026" the year
   has not ended and the registry holds no measure of search volume [clm-economics-016]
   [clm-economics-041], and for the 2018 voice-shopping forecast no measured 2022 total was found
   [clm-paper-additions-006] [clm-paper-additions-008]. Published forecasts are not the central case,
   but they are not mere cross-checks: Forrester's forecast anchors metric (c) in 2027 and BCG and
   Morgan Stanley set caps, and the 2026 baselines lean on vendor surveys.
5. **Unverified primaries.** 43 of the 1,202 source records are not verified, typically because the
   primary page (for example McKinsey, Adobe and Gartner pages in the `economics` stream) timed out or
   refused the fetch, and the figure was recorded through news coverage instead.

## 6. Company classification and the Agent Readiness Index

The ARI's own limitations are set out in
[`agent-readiness-index/limitations.md`](../agent-readiness-index/limitations.md). The most important:

1. **Coding rules move scores more than weights.** Internal review found two rules applied
   inconsistently in the first draft: refused fetches had been coded `not-found` (counted as known,
   so Tesco, Argos and Asda showed 100% coverage on thin evidence), and first-party assistants earned
   credit at Rakuten, Alibaba, Taobao, JD.com and Tesco but not at Amazon or Carrefour. Both rules are
   now written down and applied to every company (refused fetches are `unknown`; first-party assistants
   earn nothing). The choice still matters: crediting first-party assistants everywhere would put
   Rakuten at 82.5 and Amazon at 66.3, against 42.5 and 36.3 under v0.1 as revised. Both versions are
   published in the sensitivity table.
2. **Coverage still flatters.** `not-found` counts as known evidence, and many `not-found` statuses
   rest on short searches; mean coverage across the 24 scored-profile companies is 80.4%.
3. **Weights are judgements, set after the affiliated scores were seen.** The v0.1 weights are
   informed by the registry, not estimated from outcome data, and scores under candidate weight sets
   were computed during drafting. They raise InstaWebsite from 25.9 (provisional weights) to 32.8 and
   Codemind from 39.5 to 45.2. Both affiliated scores rest entirely on llms.txt, sitemaps, JSON-LD,
   robots.txt or content signals and fall to 0 without them; the value of those signals is itself
   contested: 97% of published llms.txt files received no requests in one large measurement
   [clm-protocols-065], and Google says no special schema or AI text files are needed for its AI
   features [clm-uk-smb-017]. The affiliated scores are therefore not reported in the paper.
   Independent review is an open task.
4. **Unstable scores near the threshold.** Argos, Asda and Temu get no score; Flipkart (50%), JD.com
   (51%) and Tesco (57%) sit close to the threshold, and whether JD.com and Temu are scored depends
   only on the weight set. Differences of a few points between companies are within the effect of
   reasonable weight choices.
5. **No regional credit.** A capability live only in the US earns the same credit as one live in the
   UK.
6. **Documentation, not performance.** A company that does something quietly or through partners
   scores lower than one that documents it publicly. Partnership models cap at half credit by design.
7. **Small samples and missing profiles.** 24 companies are scored, all large, plus two affiliated
   self-assessments. No local business has been assessed, so the local-business weights (25, 20, 10,
   15, 10, 5, 5, 10) have never been applied to real data. Enablers are not scored at all.
8. **Researched by different agents with different budgets.** Company files vary in depth; some
   summaries record that a search budget ran out.
9. **One quarantined observation.** Ocado's and Morrisons' product-page JSON-LD had been read with a
   generic browser User-Agent; it is quarantined, and Ocado's discovery status now rests on reads by
   WebFetch, which identifies itself as Claude-User [clm-uk-retail-017].

## 7. The experiments

### 7.1 Inability to test real checkouts

The project's safety rules forbid creating accounts on third-party services, placing real orders or
spending money ([`AGENTS.md`](../AGENTS.md) section 2). No real checkout, payment, delivery, return or
refund was tested on any real business. Every transaction result comes from the project's own
fictional sandbox shop. What real agents achieve at real merchants is known only from the registry,
mostly from published hands-on tests (see section 8), which are anecdotal: across 54 coded tests,
testers reported 21 successes, 19 partial results and 14 failures, with a person stepping in during
39 [clm-gap-shopping-experiences-077].

### 7.2 Experiment 1: limits of a passive scan

1. **Declared signals are not working capabilities.** The scan sees files and markup, not whether
   anything behind them works.
2. **Homepage only.** Product and Offer markup normally sits on product pages, which the scan does not
   visit, so zero Product or Offer on homepages is expected and is not evidence of absence site-wide.
3. **Fixed paths and hosts.** Agent endpoints are checked at well-known paths on the final origin
   only; a groceries or developer subdomain is missed. Blocked or unknown is not "absent".
4. **No JavaScript.** Anything injected by script is invisible.
5. **One client configuration.** One User-Agent, one IP address on a UK home connection, one moment.
   Bot management decisions depend on IP reputation, region, time and request pattern; a browser or a
   signed agent could get through where this scanner did not, and the reverse.
6. **Stricter than RFC 9309.** A 403 or 503, a challenge or a timeout on robots.txt is treated as
   complete disallow, and the scanner then stops without requesting the homepage. This happened at 14
   of the 50 businesses, so the 48% "unreadable" total mixes the scanner's own rule and single-attempt
   timeouts with refusals by the sites. The paper reports the two parts separately: robots.txt stage
   14 of 50; homepage refused, challenged or timed out at 10 of the 36 requested (28%, 95% interval
   16-44%).
7. **Purposive sample of large brands.** The 50 businesses are well-known retailers, marketplaces and
   UK chains. They say nothing direct about small businesses, and the sample is not random.
8. **Exploratory www re-check.** The `www.` re-scan of 16 partial sites was added after the results
   were seen. It is reported but not counted.
9. **Overlapping runs.** Experiments 1 and 3 ran from the same machine and connection in overlapping
   windows (11:08:41 to 11:12:24 and 11:08:48 to 11:15:28 UTC) and both contacted several of the same
   retailers. Each experiment's requests may have affected how bot management treated the other's.

### 7.3 Experiment 2: scripted agents on a site built for agents

1. **No language model, and 24 cells, not 240 trials.** Both agents are deterministic scripts. The
   100% consistency across 10 repetitions is what scripts always produce and says nothing about how
   reliable a real agent would be; the informative unit is the 24 task-agent cells. Real web agents fail far more often: in one human-evaluated benchmark the best succeeded on
   61.3% and 56.3% of tasks [clm-academic-004], and even agents with a proper API succeeded on under
   half of tasks in another [clm-academic-012].
2. **The site favours the API path by design, and two things changed at once.** The reference
   implementation was written to demonstrate delegated authorisation, limits, approvals and
   revocation, and those site-side controls exist only on the API path. The access path (HTML or API)
   and the authorisation model (shared session or scoped OAuth) changed together, so the control
   results cannot be credited to the access path alone; a browser agent with delegated authorisation
   would be the fair comparison. The site also flatters the browser agent, which relied on clean
   server-rendered markup and JSON-LD that many real small-business sites lack.
3. **Several browser-path failures are gaps in this codebase.** The revoked-access (A2), price-change
   (A3) and returns (T8) failures come from the reference implementation, not from browser agents in
   general; a merchant could fix each without an API. Six such gaps are listed in the README and have
   not been fixed. A3 is a consumer-protection defect in the shop's own HTML checkout: the order form
   re-prices on submit without showing the new total, so human customers would be charged a total they
   never confirmed too. The reference implementation should not be presented as a model shop until it
   is fixed.
4. **Prompt injection was not tested against a model.** A script cannot be injected, so the A4
   "successes" are not informative and the paper's table says so. The test shows only that the API
   marks product text as untrusted and the HTML does not. Prompt injection against
   real browsing agents is unsolved by the vendors' own account [clm-academic-053]
   [clm-academic-060] [clm-academic-061].
5. **Loopback timings and body bytes only.** Durations come from agent and server sharing one event
   loop; bytes exclude headers and assume no caching. Neither says anything about real-world speed or
   cost.

### 7.4 Experiment 3: a pilot, not a measurement

1. **n = 50, one of everything.** One model, one run, one machine and IP address, one User-Agent, one
   HTTP client, ten businesses, one date. The results are not statistically generalisable.
2. **Counting choice.** Tasks never attempted because a business blocked the first request are logged
   as `failure`/`blocked`. Logged as `not-attempted` instead, the headline failure count would drop
   from 37 to 17 (the 30 trials the agent actually worked on: 9 success, 4 partial, 17 failure).
3. **Undiagnosed responses.** Response headers were not logged, so the two empty HTTP 202 responses
   (Ocado, Screwfix) are only probable challenges.
4. **Task design.** The fixed item (milk) and location (Leeds LS1) suit grocers better than Boots or
   Screwfix, and the availability task is hard by design without a postcode form or login.
5. **One client among many.** Real AI products use other clients, identities and IP ranges, search
   indices, licensed feeds and full browsers. Blocks are not uniform across clients: earlier in the
   same day, Morrisons and Ocado product pages refused curl with an honest research User-Agent but
   served a different fetch tool [clm-uk-retail-017], while in this run Morrisons' groceries pages
   answered with HTTP 200.
6. **Recording inconsistency.** The trial records' `access_method` field reads "HTTP GET via
   curl/WebFetch", while the `http_client` field and the README say WebFetch was not used. The
   `http_client` field is the accurate one.
7. **Duration mixes site and model.** `duration_s` includes the model's reasoning time; cost is
   unknown because the model ran on a subscription.

### 7.5 What the experiments cut both ways on

The experiments produce evidence for and against the hypothesis, and neither direction should be
quoted without the other. An honestly identified plain-HTTP client was turned away at robots.txt by
14 of 50 business sites and was refused, challenged or timed out at 10 of the 36 homepages it
requested, and only 9 of 50 information tasks succeeded on large UK retail sites. But the businesses
that refused are among the most visible in the UK, which shows that refusing unknown automated
clients is a deliberate choice compatible with commercial prominence; and on a site with clean HTML
and JSON-LD, a browser-style agent read products, prices and policies correctly every time.

## 8. Survivorship and sampling bias in community evidence

1. **Published tests are selected.** The 54 coded hands-on tests come from technology publications
   (July 2025 to November 2026) that choose what to test and what to publish. Novel features, striking
   failures and US products are over-represented; routine successes and quiet abandonment are not.
2. **Forums are self-selected.** Hacker News threads and GitHub issues over-represent developers and
   people with problems to report. Reddit returned HTTP 403 to the project's declared research client
   [clm-community-070], so Reddit experiences enter only where news outlets quoted them.
3. **Survivorship in companies and protocols.** The streams studied companies and protocols that are
   visible in November 2026. Agent products that were launched and withdrawn, or businesses that
   tried agent channels and stopped, are less likely to have left pages to fetch. The voice-commerce
   history [clm-paper-additions-007] [clm-paper-additions-008] is included partly to correct for this.
4. **Convenience samples elsewhere.** The blocking census used 45 large UK sites and a convenience
   sample of 22 well-known UK Shopify stores; the company files cover the businesses most often named
   in the evidence. None is a random sample of UK businesses, and small businesses, the group the
   affiliated company sells to, are the least studied.

## 9. Literature

1. **Mostly preprints.** 52 of the 54 academic sources are arXiv records; few have passed peer review.
2. **Young field.** 34 of the 54 were first published in 2025 or 2026. Findings may not hold as agents
   change.
3. **Benchmark problems.** Benchmarks go out of date, have scoring bugs and can be overfitted, and the
   registry has no direct study of benchmark tasks leaking into training data
   ([`literature-review.md`](literature-review.md) section 6).
4. **Little on the UK and small businesses.** The literature review found almost no academic work on
   UK businesses and agents; two papers on small-firm digital adoption were added to fill part of the
   gap.

## 10. Scenarios

1. **Projections, not forecasts.** The ranges are the project's own hypotheses. Confidence in every
   2030 and 2035 figure is low.
2. **Unsourced assumptions and judgement-based baselines.** Some inputs have no source and are
   marked as such in `scenarios.json`: the share of spend delegated by consumers who have used an agent
   to buy, the delegated shares (10-40% and 20-60%) used with Forrester's forecast for the 2027 anchors,
   mobile commerce starting near zero in 2007, and US-to-UK ratios taken from one survey question about
   brand introduction, not spending. The 5% low end of the 2026 base for metric (a) is a judgement,
   roughly 3 to 17 times the behavioural floor (orders arriving by a click from an AI assistant,
   0.3-1.7%). With a base of 1-15%, UK (a) in 2030 would be 5-25%, 10-35% and 25-50% across the three
   scenarios; starting metric (c) from the 2026 base instead of the Forrester anchor gives 4-9% in the
   moderate case.
3. **Analogues may not apply.** The yearly rates are borrowed from ecommerce, mobile and smartphone
   adoption. Agent adoption may follow none of them; voice commerce is the obvious counter-example.
4. **Moving definitions.** Vendors and platforms change what counts as "AI-influenced" or an "AI
   search". A default AI mode in a search engine would inflate metric (b) without any change in
   behaviour.

## 11. Conflict of interest

The project is affiliated with Codemind Ltd, whose InstaWebsite brand sells websites to UK small
businesses and markets "Agent-Ready Websites", with booking endpoints the project could not find
[clm-uk-smb-054]. A conclusion that businesses must become "agent-ready" would suit that business. The
author designed the method, set the ARI weights after the affiliated scores had been seen, assessed the
two affiliated companies himself, and directed the AI agents that did the work. The author's role and
any shareholding in Codemind, who paid for the work (including AI usage) and any intended commercial use
of the reference implementation or the ARI are not stated in this version; readers should assume a
direct financial interest. Mitigations are in place: disclosure on every output, the
affiliated sites kept out of experiment headline figures, a withdrawn weight set recorded rather than
hidden, evidence against the hypothesis given equal space, and no customers named. They reduce the
risk but do not remove it. The weights still raise both affiliated ARI scores, which are therefore
not reported in the paper, and no independent person has yet reviewed the weights, the
self-assessments or the paper's conclusions. Readers should
weigh the findings accordingly.

## 12. Not peer-reviewed

This is a working draft. It has not been peer-reviewed and no independent review of it is recorded.
Four internal AI-assisted reviewers checked the first draft; their findings and the responses are in
[`review-responses.md`](review-responses.md), but they are not independent of the models that did the
work. It has not been released with a version DOI ([decision
0005](../decisions/0005-zenodo-doi-plan.md) is still proposed). Corrections are welcome through the
repository's issues ([`CONTRIBUTING.md`](../CONTRIBUTING.md)).

## 13. Housekeeping limits at the time of writing

- The merged registry `datasets/evidence-registry.json` and `research/references.bib` are generated by
  `npm run refs`. The copies first published with this draft were stale (688 sources and 783 claims
  from 12 topic files) and have been regenerated from all 21 of the paper's own topic files (1,202 sources, 1,249
  claims) plus the companion agent-trust study's six files (1,317 unique sources, 1,485 claims in all);
  continuous integration fails if the committed copies differ from a fresh build.
- The ARI scorer's own tests (9) are not in the `npm test` file list and must be run separately
  (`node --test agent-readiness-index/score.test.mjs`).
