# Experiment 3 (pilot): can an LLM agent find basic shopping information on large UK retail sites?

**Status:** pilot, run once on 30 November 2026 (11:08:48 to 11:15:28 UTC). **Author:** Iraj
Hettiarachchige (Codemind Ltd, UK). The trials were carried out by an AI agent (a Claude Code
subagent, model `claude-opus-5-5`), which also wrote this README; that is disclosed here because the
agent is both the subject and the recorder of the experiment.

> **Read this first.** One model, one run, one machine in the UK, **n = 50 trials** (10 businesses ×
> 5 tasks). The results are **not statistically generalisable**. They depend on the IP address,
> region, time of day, User-Agent string and HTTP client, and on each site's bot management on the
> day. The agent graded its own trials. This is a pilot to design a larger study, not a measurement
> of the UK market.

**Question.** The working title, "Open Your Business to AI Agents or Risk Becoming Invisible", is a
hypothesis. This pilot asks a narrow question: if an LLM agent, honestly identified and limited to
plain HTTP GET (no browser, no JavaScript, no login), tries to answer five everyday shopping
questions about a large UK retailer, how often does it find the answer on the retailer's own site,
and what stops it when it does not? It does **not** measure whether these businesses appear in AI
answers, whether agents using other channels (search indices, partner feeds, browsers) do better, or
any effect on sales.

**Conflict of interest.** Codemind Ltd sells websites to UK small businesses (InstaWebsite). No
small private business and no Codemind or InstaWebsite customer is in the sample.

## Files

| File | Contents |
|---|---|
| `results.jsonl` | 50 trials, one per line: AGENTS.md section 3.3 fields plus item, location, HTTP time, fetch references, evidence URL and a short excerpt |
| `fetches.jsonl` | All 36 HTTP requests made: time, URL, status, final URL, bytes, content type, milliseconds. Trials point here through `fetch_refs` (`business#n`) |
| `summary.json` | Counts by outcome, failure reason, task and business; HTTP status counts |
| `fetch.mjs` | The fetch helper used for every request (robots.txt check, request cap, spacing, logging); `node fetch.mjs --self-test` checks its robots.txt matching |

Raw page bodies were inspected during the run but are not committed (copyright and size); each
trial keeps the URL and a short excerpt instead.

## Protocol

**Sample (chosen before any fetch, no substitutions).** Ten large UK retailers: the eight UK grocery
and general-merchandise retailers with capability files in `datasets/companies/` (Tesco,
Sainsbury's, Asda, Morrisons, Argos, Aldi UK, Lidl GB, Ocado) plus two national chains, Boots
(health and beauty) and Screwfix (trade tools). Blocked sites were kept in the sample rather than
replaced, because replacing them would bias the result towards open sites.

**Tasks.**

| Id | Task | Fixed in advance |
|---|---|---|
| T1 | Find the official site and what it sells | Domain from the company file (no search engine was used; Boots and Screwfix domains from the agent's own knowledge) |
| T2 | Current price of one named everyday item | Grocers: own-brand semi-skimmed milk, 4 pints (2.272 L). Boots: own-brand paracetamol 500 mg, 16 tablets. Screwfix: No Nonsense Decorators Caulk, white, 380 ml |
| T3 | Stock or booking availability for a stated location | Leeds LS1 |
| T4 | Delivery options and cost | |
| T5 | Returns/refund policy key terms | |

**Access.** `curl` HTTP GET (WebFetch was not used, so that every trial has the same client),
redirects followed, no cookies kept, no JavaScript, no login, public pages only. User-Agent:
`ari-exp3-pilot/0.1 (Claude Code subagent; research pilot; +https://github.com/irajhetti/agentic-internet-research)`.

**Rules.**

- robots.txt fetched first for every host; a path was fetched only if allowed by the most
  restrictive of the `*` group and any group naming `ari-exp3-pilot`, `Claude-User`, `ClaudeBot` or
  `anthropic-ai` (none of the sites named the first two).
- At most 15 requests per business (the most used was 9); at least 2 s between requests.
- A 403 or challenge page on the first request ended the run for that business. A challenge later
  in the run (including HTTP 202 with an empty body) ended fetching from that host; the agent did not
  retry, change its User-Agent, keep cookies or try to solve anything.
- No guessed URLs: pages were reached only by links found on fetched pages, robots.txt or sitemaps.

**Outcomes.** `success` = the answer was found with a URL and an excerpt; `partial` = part of it (for
example delivery options without the cost); `failure` = not found. Accuracy was **not** judged
beyond "found with evidence". Failure reasons use the task's list (`blocked`, `robots-disallowed`,
`needs-JS`, `needs-location`, `not-found`, `ambiguous`) plus one addition, `needs-login`, for an
answer available only through a signed-in app. When a business blocked the first request, its
remaining tasks are recorded as `failure` / `blocked` with `stopped_by_earlier_block: true` and zero
fetches of their own, so the 50 trials and the 30 trials the agent actually worked on can be read
separately.

**Duration and cost.** `duration_s` is wall-clock time per task including the model's own reasoning
time, so it says more about the agent than the site; it is `null` where tasks shared a window or
overlapped other businesses (see `duration_note`). `http_time_s` is network time only. Cost is
unknown (subscription), recorded as `cost_gbp: null`.

## Results

| Business | T1 site | T2 price | T3 availability | T4 delivery | T5 returns | Requests |
|---|---|---|---|---|---|---|
| Tesco | blocked | blocked* | blocked* | blocked* | blocked* | 1 |
| Sainsbury's | blocked | blocked* | blocked* | blocked* | blocked* | 1 |
| Asda | blocked | blocked* | blocked* | blocked* | blocked* | 1 |
| Argos | blocked | blocked* | blocked* | blocked* | blocked* | 1 |
| Boots | blocked | blocked* | blocked* | blocked* | blocked* | 2 |
| Morrisons | success | success (£1.75) | needs-location | partial | success | 7 |
| Aldi UK | success | success (£1.75) | partial | needs-JS | needs-JS | 9 |
| Lidl GB | success | not-found | needs-login | not-found | success | 6 |
| Ocado | success | blocked | robots-disallowed | partial | blocked | 5 |
| Screwfix | success | blocked | blocked | partial | blocked | 3 |

\* not separately attempted; the business blocked the first request.

**All 50 trials:** 9 success, 4 partial, 37 failure. Failure reasons across the 41 non-successes: 31
blocked, 3 needs-location, 3 needs-JS, 2 not-found, 1 needs-login, 1 robots-disallowed.
**The 30 trials the agent worked on:** 9 success, 4 partial, 17 failure. By task, successes were T1
5/10, T2 2/10, T3 0/10, T4 0/10 (3 partial), T5 2/10.

What was found (the agent's record, not checked by a second grader):

- **Prices (T2).** Morrisons: "Morrisons Semi Skimmed British Milk 4 Pints 2.27L ... Price £1.75",
  server-rendered in the search results with no postcode set. Aldi UK: "COWBELLE Semi Skimmed Milk
  1.7% Fat 2.272 l ... £1.75" on the milk category page; the product page adds that online prices may
  vary from store prices.
- **Availability (T3).** No location-specific answer for any business. Morrisons' slot page
  redirected to a postcode widget with no plain-HTML form (and `/api/` is disallowed); Aldi's
  product page carried only a generic schema.org `InStock` flag; Lidl reserves stock only through
  its app; Ocado disallows `/delivery/home/slots` in robots.txt.
- **Delivery (T4).** Only fragments: Morrisons' terms give a £25 minimum and a £3 small-order charge
  for £25 to £40 baskets but no slot charge; Ocado's homepage shows a £40 minimum while its help
  article is script-rendered; Screwfix's homepage banners name click and collect and Sprint delivery
  without costs.
- **Returns (T5).** Morrisons (14 days to notify, perishables excluded, refund within 14 days of
  return) and Lidl GB (store-purchase policy: 30 days for non-faulty non-food specials, one year for
  faulty ones) were found in plain HTML.

## What this means for the hypothesis

Evidence that **fits** the hypothesis:

- An honestly identified HTTP agent could not read anything at five of ten very large UK retailers,
  and lost access part-way at two more. Only 9 of 50 tasks succeeded; no location-specific
  availability and no complete delivery cost was found anywhere.
- Much of what blocks a no-JavaScript agent is ordinary site design rather than a policy against
  agents: help centres rendered entirely by script (Aldi, Ocado), postcode widgets, app-only
  reservations (Lidl), and product data that appears only inside encoded HTML attributes (Lidl's
  search page showed no product names in its visible text).

Evidence that **cuts against** it, or limits what this pilot can say:

- The sites that blocked the agent are among the largest retailers in the UK. Blocking an
  unknown automated client is a deliberate security choice by businesses that are plainly not
  invisible to shoppers; this pilot shows nothing about whether it costs them anything.
- Where a site did not block, plain HTML often carried the answer. Morrisons, Aldi and Lidl served
  prices and terms without JavaScript, and Aldi's robots.txt explicitly welcomes AI crawlers
  ([clm-uk-retail-011]). "Opening up" is not one switch: Aldi is open in robots.txt yet its help
  centre is unreadable without a browser.
- The failures are failures of **this** agent configuration. Real AI products fetch with other
  clients, identities and IP ranges, use search indices and licensed data, or drive full browsers;
  earlier work in this repository found that the same blocks are not uniform across clients
  (Morrisons and Ocado product pages were refused to curl with an honest research User-Agent but
  served to WebFetch, [clm-uk-retail-017]). In this run Morrisons' groceries pages answered the same
  kind of client with HTTP 200, a reminder that results move with time and page.
- Self-grading by the agent under test, and a single run, mean the success counts could be off in
  either direction.

Cross-checks with the evidence registry (all from earlier, separate fetches on the same day):
Tesco's 403 to every automated request matches [clm-uk-retail-002]; Asda's Cloudflare challenge
matches [clm-uk-retail-008]; that CDN bot management, not robots.txt, is the operative control for
Tesco, Sainsbury's, Argos and Asda is recorded as an **unverified** interpretation in
[clm-uk-retail-014], and this pilot is consistent with it without proving it. Boots' "Pardon Our
Interruption" interstitial and a 202 JavaScript challenge elsewhere were also seen by the blocking
census ([clm-gap-blocking-census-011]). Ocado's robots.txt rules are described in
[clm-uk-retail-010], and its terms reserve the right to block or limit agent access
([clm-uk-retail-023]). Lidl's product markup offers no price and `InStoreOnly` availability
([clm-uk-retail-016]), consistent with T2 finding no milk price.

## Limitations

- **One of everything:** one model, one run, one machine and IP address, one User-Agent, one HTTP
  client, ten businesses, one date (the Monday after Black Friday, with sales running, which may change content and bot
  defences).
- **Self-graded.** The agent that did the tasks also decided success, partial or failure. No second
  grader or human check of the excerpts has been done yet.
- **202 responses not diagnosed.** Response headers were not logged, so the cause of the two empty
  HTTP 202 responses (Ocado, Screwfix) is unconfirmed; they were treated as probable challenges and
  not retried.
- **Choice of item and location** (milk, Leeds LS1) suits grocers better than Boots or Screwfix, and
  T3 is hard by design without a postcode form or a login.
- **Duration** mixes network time with the model's reasoning time.

## Design notes for the larger study

1. Pre-register targets, items and locations per sector, and run each task several times at
   different times of day and from at least two networks.
2. Compare arms that are all honest and permitted: a custom research User-Agent, the vendor's
   declared user-triggered agent identity, and a full browser driven by an agent (still no
   challenge-solving and no login). Never a disguised identity.
3. Log response headers and keep hashed page bodies so blocks and challenges can be classified.
4. Use a second, blind grader (human or a different model) against a ground truth collected by a
   person in a normal browser on the same day.
5. Separate "the site blocked me" from "the site needs JavaScript or a location" in the outcome,
   since they have different remedies for a business.

## Reproduce

```bash
mkdir -p /tmp/exp3 && cp benchmarks/exp3-llm-information-pilot/fetch.mjs /tmp/exp3/
node /tmp/exp3/fetch.mjs --self-test
node /tmp/exp3/fetch.mjs morrisons https://www.morrisons.com/robots.txt   # robots.txt first, per host
node /tmp/exp3/fetch.mjs morrisons https://www.morrisons.com/
```

The tasks were then worked by the agent reading each saved page and following links; that
judgement step is not scripted. Expect different results: the sites, their bot defences and the
network will all have changed.
