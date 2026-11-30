# Responses to internal review of working paper v0.1

*30 November 2026. Part of the open process for the working paper "The Agentic Internet: Open Your
Business to AI Agents or Risk Becoming Invisible". The title is a hypothesis under test.*

## What this review was

Four **internal AI-assisted reviewers** (Claude agents, not peer reviewers) read the first draft of
the working paper on 30 November 2026, each through one lens: citations and facts, methodology and
statistics, security, and bias. They are from the same family of models that collected the evidence
and drafted the paper, so they are not independent of it, and no person has yet reviewed the paper.
This file records every finding and what was done about it: accepted, partly accepted (with the
reason for the part not done) or rejected (with the reason).

The review texts reached the revision partly truncated: citations finding 14 stops mid-sentence,
the methodology review stops inside finding 8 (any later findings were not received), and bias
finding 8 stops inside its location line. Those findings are answered as far as their visible text
allows.

| Reviewer | Findings | Accepted | Partly accepted | Rejected |
|---|---:|---:|---:|---:|
| Citations and facts | 14 | 13 | 1 | 0 |
| Methodology and statistics | 8 | 8 | 0 | 0 |
| Security | 8 | 8 | 0 | 0 |
| Bias | 8 | 4 | 4 | 0 |
| **Total** | **38** | **33** | **5** | **0** |

The parts not done are: a registry count check as specified (it would fail by design), retitling the
project, removing the affiliated self-assessments from the ARI documentation, stating conflict-of-interest
facts that are not on record, and calling the whole null reading untested. Reasons are given below.

## Effect on the paper's conclusions

The verdict on the title is unchanged in direction but stated more carefully. Under one standard of
evidence for all three readings, the title as worded is not supported; its descriptive half (agents
are becoming a channel, and large retailers treat access as worth controlling) is supported; its
causal half (businesses that do not open up become invisible) is untested, because no outcome data
exist either way. The earlier claim that large brands "contradict" the broad reading and "remain
dominant" was withdrawn. The case for the hypothesis (section 13.2) was expanded from four points to
ten. Several headline numbers changed: the scanner's "48% unreadable" is now reported as two separate
results; the BCC/VistaPrint figure is given as about 16% of all firms with its sponsor and selection
caveats; Experiment 2 is reported as 24 cells, not 240 trials; and the ARI scores changed after two
coding rules were written down and applied to every company.

## Citations and facts

| # | Finding | Decision | What was done |
|---|---|---|---|
| 1 | The merged registry and BibTeX file served by the site were stale (688 sources, 783 claims from 12 topic files), so 67 cited claim ids could not be traced through them | Partly accepted | Regenerated with `npm run refs` (now all 21 topic files: 1,249 claims; 1,202 source records merged by normalised URL into 1,041 entries) and rebuilt the site. The proposed check that merged counts equal the sum of the topic files was not added: the merge de-duplicates sources by URL, so the source counts differ by design, and continuous integration already fails when the committed registry, bibliography or site differ from a fresh build (`.github/workflows/ci.yml`). Paper: Data and code availability; limitations section 13. |
| 2 | "The three dated forecasts that can already be checked overshot" overstates two citations | Accepted | Now: one forecast (Salesforce) measurably overshot; Gartner's horizon has not ended and the registry holds referral traffic, not search volume; no measured 2022 voice total exists. Paper section 9; scenarios section 6; predictions README and tracking; methodology section 8; limitations section 5; literature review; economics evidence note. |
| 3 | "UK online retail has hovered at 27-29% since 2022" is wrong | Accepted | Now: annual 26.6-27.5% in 2022-25, monthly 27.5-29.3% in January-October 2026, citing clm-gap-uk-demand-economics-025 and -026. Paper section 13.1; scenarios section 1; tracking; literature review. |
| 4 | The 47% figure is stated without the registry's caveats | Accepted | Abstract, sections 12, 13.2 and 16 now name the BCC/VistaPrint survey and VistaPrint's commercial interest, give the base (47% of the 35% who checked, about 16% of all firms) and note that fieldwork dates are not given. The registry note on clm-gap-uk-demand-economics-038 was extended after re-reading the release. |
| 5 | The 68% conversion figure's comparison base is disputed | Accepted | "Reports differ on the comparison base" added in sections 9 and 13.2 and in the scenarios. |
| 6 | An absence finding about UK in-assistant checkout is stated as fact | Accepted | Section 6.1 now says none "was found" and that Shopify's 23 November checkout states no regional scope. |
| 7 | "Vendors keep a human approval step" is too general | Accepted | Section 10 now says most do, but Claude in Chrome can act without per-step approval under a classifier (clm-ai-platforms-023). |
| 8 | The ticket-limit offence does not extend to Northern Ireland | Accepted | "An offence in Great Britain" (section 6.7). |
| 9 | The website figures need survey periods and a sampling caveat | Accepted | The DSIT page was re-fetched: fieldwork October 2025 to January 2026, 78% in 2025-26 against 68% in 2023-24, rise linked to micro businesses and sole traders. Added as clm-paper-additions-009 and used in section 2, the literature review and the scenarios. |
| 10 | The Ofcom 54% against 31% comparison omits the methodology caveat | Accepted | Added in section 13.2 and the literature review. |
| 11 | "Law does not create the invisibility risk" rests on an unverified absence finding | Accepted | Section 11 now reads "We found no law that creates..." and calls it an absence finding. |
| 12 | The Microsoft Copilot row misdescribes a single secondary report | Accepted | Separate row marked "(reported)", with partners and Shopify's automatic enrolment after an opt-out window. |
| 13 | Akamai's and Tesco's company claims are written as facts | Accepted | "Akamai reports..." (section 6.6 and scenarios) and "Tesco says it is beginning..." (section 6.4). |
| 14 | (Truncated.) The robots.txt counts are presented as current, but several files are... | Accepted as far as visible | Read as: several files were archived copies. Section 6.4 now says three of the six retailers' files behind the count (Tesco, Sainsbury's, Argos) were archived copies, Sainsbury's from May 2026; section 6.6 says 11 of the 45 census files were Internet Archive snapshots from January to October 2026. |

## Methodology and statistics

| # | Finding | Decision | What was done |
|---|---|---|---|
| 1 | The "48% unreadable" mixes the scanner's own robots.txt rule and timeouts with refusals by sites; 14 of 24 homepages were never requested | Accepted | Reproduced from `results.jsonl`. Section 7.1 now reports robots.txt stage (14 of 50, 28%, 95% Wilson interval 17-42%; scanner then stopped) and homepage stage (10 of 36 requested, 28%, interval 16-44%) separately, with the 48% total flagged as not to be quoted alone. Abstract, sections 7.3 and 13.2, methodology 7.1, limitations 7.2 and 7.5 and the Exp1 README updated. |
| 2 | Capabilities that could not be examined were coded `not-found`, counted as known | Accepted | Rule written into the ARI scoring rules (section 1a): unreadable is `unknown`. 26 statuses recoded (Argos 8, Asda 10, Tesco 6, Sainsbury's 1, Rakuten 1). Argos and Asda now have insufficient evidence; Tesco 3.3 at 57% coverage. Both versions are published (ARI sensitivity table; paper section 8). |
| 3 | First-party agents are coded inconsistently (credited at Rakuten, Alibaba, Taobao, JD.com, not at Amazon) | Accepted | Rule written (ARI scoring rules section 1a): a business's or its group's own assistants earn no credit, because the ARI asks what agents acting for customers can do. 14 statuses recoded. Scores with first-party assistants credited at every company are reported beside it (Rakuten 42.5 or 82.5; Amazon 36.3 or 66.3). The rule moves scores more than any weight change, and the paper now says so. |
| 4 | Experiment 2 confounds access path with authorisation model, and 240 trials are pseudo-replication | Accepted | Abstract, sections 7.2 and 10 now state the narrow finding (on this sandbox, delegated OAuth with server-side checks enforced limits; a shared-session agent did not), report 24 cells, and propose a browser agent with delegated authorisation as a further arm. Methodology 7.2 and limitations 7.3 updated. |
| 5 | Verdicts use different standards; "contradicted for large brands" and "remain dominant" lack outcome or market-share data | Accepted | Section 13.4 states one standard for all readings. Broad reading: "not supported; untested", with "no evidence of loss in a one-date cross-section". "Remain dominant" removed from the abstract, section 16 and the community note. |
| 6 | The 47% statistic's weaknesses are not stated where it is used | Accepted | As citations finding 4. The release gives no breakdown, so "competitors recommended" cannot be separated from wrong or missing information; the text now says the category lumps them together, and "misrepresentation is common" was removed. |
| 7 | Forecasts are inputs to metric (c), not only cross-checks | Accepted | Section 9, scenarios sections 5 and 6, methodology section 8 and the predictions README now say Forrester anchors (c) and BCG and Morgan Stanley set caps; the 10-60% shares are marked as unsourced assumptions; a variant from the 2026 base with the moderate rate gives UK (c) of 4-9% in 2030 after the method's outward rounding (the reviewer's "about 4-8%" is before rounding). The headline does not depend on the anchor but does depend on unsourced rates. |
| 8 | (Severity truncated.) The 2026 base for (a) is far above the behavioural floor, uses a survey ratio about brand introduction, and is justified as "tool adoption" | Accepted | Abstract and section 9 show the floor (0.3-1.7% of orders) and label the 5% low end a judgement, roughly 3 to 17 times the floor (the review's "3 to 15" corrected). Sensitivity with a 1-15% base: UK (a) 2030 of 5-25%, 10-35% and 25-50%; with spending-channel rates, 2-30%. The scenarios' "tool adoption" reasoning for (a) was corrected. |

## Security

| # | Finding | Decision | What was done |
|---|---|---|---|
| 1 | Ocado is the wrong model for agent access on customer accounts; the advice could push password sharing | Accepted | Section 14 now recommends delegated, revocable access, cites Walmart's token revocation (clm-gap-weak-west-companies-038), cites Ocado only for publishing a clause, and adds that terms must be fair under the Consumer Rights Act (clm-regulation-039). |
| 2 | Section 11 omits the UK statutory baseline and misreads the scope of Stripe's clause | Accepted | Added payer protection under regulation 77(4)(d), cancellation rights, unfair terms, the untested question of out-of-mandate purchases and the Section 75 and chargeback uncertainty; Stripe's clause now tied to its US protection section. |
| 3 | Reads made with a browser User-Agent after an honest client was refused still feed results | Accepted | Both reads are quarantined: kept in the source notes for the record, used nowhere, and the claim that reported them (clm-uk-retail-017) was corrected. WebFetch was checked against an echo service on 30 November 2026 and identifies itself as Claude-User, so Ocado's discovery status now rests on its WebFetch read only (re-checked the same day: page served with name and price); Morrisons' rests on its llms.txt. Neither score changed. "No bot protection was bypassed" was deleted from the UK retail note, and the ethics sections of the paper and methodology now name the departure as a way round a User-Agent block and say which results it touched. |
| 4 | A4 "Success" implies resistance to prompt injection that was never tested | Accepted | Table now reads "Not informative: a scripted agent cannot be injected", with a caveat in the reading and the limitations. |
| 5 | Section 10 treats gaps in the reference code as properties of browser agents; A3 is a checkout defect affecting people too | Accepted | Sections 7.2 and 10 now say A2 and A3 come from fixable gaps in the reference code, describe A3 as a consumer-protection defect that would charge human customers too, and say the reference implementation should not be presented as a model until it is fixed. The gaps were already logged for maintainers in the Exp2 README; the code was not changed in this revision. |
| 6 | "Verify agents by signature rather than User-Agent" is not actionable for small businesses and would shut out unsigned agents | Accepted | Section 14 now advises using signed-agent verification where the host or CDN offers it, alongside published IP and reverse-DNS checks, and notes that some agents do not identify themselves and that a signature identifies the operator, not the customer's authorisation. |
| 7 | Credential delegation is described from the merchant's side only | Accepted | Section 10 adds that sharing a password may breach retailer terms (Morrisons, eBay UK), that one vendor reports hijacked assistants abusing stored payment credentials, and that delegated, revocable tokens avoid this; section 14 asks AI companies to use such tokens. |
| 8 | Article 22C's scope is not stated, and the ICO source is a horizon-scanning report | Accepted | Section 10 now says Article 22C's duties fall on controllers (for example a business automatically refusing an agent's order), not on a consumer's choice to use an agent, and calls the ICO source a horizon-scanning report, not guidance. |

## Bias

| # | Finding | Decision | What was done |
|---|---|---|---|
| 1 | The imperative title reads as a slogan, and the subtitle promises "digital accessibility", which the paper does not cover | Partly accepted | The subtitle was replaced: it now says the title is a hypothesis under test and that, as worded, the evidence does not support it; "digital accessibility" and "reshape global commerce" are gone. The title itself was kept for now: it is the hypothesis set in the project brief and the registered title in `CITATION.cff`, `.zenodo.json` and `scripts/build-site.mjs`, which this revision does not change. Retitling (for example as a question) is referred to the lead maintainer as a decision for v0.2. |
| 2 | Affiliated ARI scores sit in the comparison table, the InstaWebsite self-assessment is generous, and refused fetches inflate coverage for UK grocers | Partly accepted | Affiliated scores were removed from the paper; InstaWebsite's `public_api` was downgraded to not found (43.1 to 32.8); Tesco, Argos and Asda no longer show 100% coverage. The self-assessments are kept, unranked and under both weight sets, in the ARI assessments for transparency rather than deleted, because they are part of the published dataset and hiding them would be worse. An independent assessment could not be obtained in this revision and remains open; until then no affiliated number appears in the paper. |
| 3 | The weights favour file-presence signals the paper itself calls weak | Accepted | Section 8 states the contradiction, a sensitivity run without file-presence credit is reported for every company (Aldi UK, Lidl GB and both affiliated companies fall to 0), and the paper and ARI documents now say the weights were not fixed before the affiliated scores were seen. The weights were not changed again in this revision: a further post-hoc change would need the governance process. |
| 4 | The conflict-of-interest disclosure is incomplete | Partly accepted | Added: InstaWebsite's "Agent-Ready Websites" product and its unverified booking-endpoint claim (clm-uk-smb-054), and that the weights were set after the affiliated scores were seen. The author's role and shareholding, the funding of the work (including AI usage) and any intended commercial use of the reference implementation or the ARI are not on record in the project, so they could not be stated without inventing them; they are listed in the disclosure as open items for the author, and readers are told to assume a direct financial interest meanwhile. |
| 5 | The 47% statistic carries the narrow reading without its caveats | Accepted | As citations finding 4 and methodology finding 6; taken out of the abstract's lead sentence and caveated wherever it appears. |
| 6 | Different standards of evidence for and against; selective opening by large retailers ignored | Partly accepted | One standard is now stated and applied. The broad reading is "not supported; untested"; "remain dominant" was removed; selective opening was added to section 13.2 as evidence for the descriptive half. The null reading is marked "first part supported; second part untested", not wholly untested: under the same standard, its first part (platforms and brands decide visibility) has mechanism evidence from retrieval and brand studies. |
| 7 | Section 13.2 gives the case for the hypothesis far less space than the case against | Accepted | Expanded to ten points (as many as section 13.1): Shopify defaults, live UK agent bookings, user-action fetching growth, Muse partners at launch, selective opening by large retailers, and one anecdote of a sale going past a business that refused an agent. The verdict was re-derived: the descriptive half is supported, the causal half untested. |
| 8 | (Truncated.) Experiment 2, carried into section 10 | Accepted as far as visible | Read as the same concern as methodology finding 4 and security finding 5 (the sandbox favours the API path, and section 10 generalised from it); answered there. |

## Open items after this revision

- Independent (non-affiliated, human) review of the paper, the ARI weights and the two
  self-assessments.
- The author to state their role and any shareholding in Codemind Ltd, who paid for the work and any
  intended commercial use of the reference implementation or the ARI.
- A decision by the lead maintainer on retitling the project (`CITATION.cff`, `.zenodo.json`,
  `scripts/build-site.mjs`).
- Fixes in the reference implementation for the A2 sign-out and A3 re-pricing gaps before it is
  offered as a model; a browser agent with delegated authorisation as a further Experiment 2 arm.
- The coding rules added to the ARI (unreadable is unknown; no first-party credit) are open for
  comment under the governance process like any other method change.
