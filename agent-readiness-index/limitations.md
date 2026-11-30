# ARI limitations

Read these before quoting any score.

## What the score is not

- **Not a ranking of quality.** The ARI counts public evidence of capabilities. A company that
  documents more publicly scores higher than one that does the same thing quietly or through partners.
  Scores depend on what evidence could be found and read, and differences of a few points are within
  the effect of reasonable weight choices ([`methodology.md`](methodology.md), Sensitivity).
- **Not a measure of visibility or sales.** Which pages an AI engine retrieves and which brands a model
  already knows explain more of AI citation than page properties a business controls
  [clm-academic-040] [clm-academic-041]. UK shoppers mostly buy from companies they recognise
  [clm-gap-uk-demand-economics-006]. A low-scoring household name may be far more visible to agents than
  a high-scoring small firm.
- **Not evidence for the hypothesis by itself.** A business scoring 0 has not been shown to lose
  anything. The registry's measured evidence so far fits a narrow form of the hypothesis (wrong or
  missing information in AI answers and listings) better than the broad one
  (see `evidence/industry/gap-uk-demand-economics.md`).
- **Not a recommendation to open up.** Restricting agents has documented reasons, including fraud,
  account takeover and scraping [clm-bot-access-015], and prompt injection against browsing agents is
  unsolved by the vendors' own account [clm-academic-060] [clm-academic-061]. The ARI scores openness;
  it does not say openness is the right choice for a given business.

## Measurement limits

1. **"Not found" scores zero but is not "does not exist".** Where a site refused every automated
   fetch, the capabilities we could not examine are now `unknown` rather than `not-found`
   ([`scoring-rules.md`](scoring-rules.md), section 1a), so Argos and Asda get no score and Tesco shows
   57% coverage. The first draft coded those refusals as `not-found`, which counted them as known and
   showed 100% coverage on thin evidence; that version is kept in the sensitivity table.
2. **Unknowns are excluded, not guessed.** This keeps unresearched capabilities from counting against
   a company, but it means two companies with the same score can rest on very different amounts of
   evidence. Always read the score with its coverage and range. Below 50% coverage no score is given;
   near 50% the score is unstable (Flipkart sits at 50%, JD.com at 51% and Tesco at 57%).
3. **Different from the website calculator.** The calculator on the site uses the same category
   weights but leads with the figure that treats unknowns as absent and shows a range, and it does not
   apply criterion points or partial credit. `datasets/ari-scores.json` is the reference output.
4. **Coarse statuses.** One status per capability hides region, eligibility and quality. Most agentic
   checkout is US-only or partner-gated [clm-ai-platforms-065]; v0.1 does not score by region, so a
   capability live only in the US earns the same credit as one live in the UK.
5. **Capability set gaps.** The 13 capabilities do not separately record structured data quality,
   accuracy of published prices, or presence on third-party listing platforms for retailers.
   First-party assistants are handled by a coding rule, not by separate capabilities: they earn no
   credit (section 1a of the scoring rules). That rule moves scores more than any weight choice, so the
   sensitivity table also reports scores with first-party assistants credited at every company.
6. **File-presence signals.** Discovery and published-policy credit can rest on llms.txt, a sitemap,
   JSON-LD or robots.txt alone, signals whose value for AI visibility the registry finds weak
   [clm-academic-040] [clm-protocols-065] [clm-uk-smb-017]. Without them, Aldi UK, Lidl GB and both
   affiliated companies score 0 ([`methodology.md`](methodology.md), Sensitivity).
7. **Partnership models cap at half.** Allowlist approaches (Walmart, Target) earn partial credit by
   design; see [`scoring-rules.md`](scoring-rules.md).
8. **Weights are judgements.** They are informed by the registry but not estimated from outcome data;
   no dataset yet links capabilities to agent-originated demand.
9. **Uneven research depth.** Company files were researched by different contributors with different
   search budgets; some summaries record that a budget ran out. The registry's Asian-company evidence
   is thinner than its UK evidence.

## Conflict of interest

The project is affiliated with Codemind Ltd, whose InstaWebsite brand sells websites to UK small
businesses and markets "Agent-Ready Websites". Both are assessed here from their own public pages, by
the affiliated author. A readiness index could be used to sell "agent-ready" websites; that is not its
purpose. The v0.1 weight change raised both affiliated scores, and the weights were not fixed before
those scores were seen ([`methodology.md`](methodology.md)). Both scores rest entirely on file-presence
signals. The working paper reports no affiliated score; the self-assessments are kept, unranked, in
[`assessments.md`](assessments.md) for transparency. Independent review of the weights and of the two
self-assessments is an open task, and neither score should be quoted in marketing.
