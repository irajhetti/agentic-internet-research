# What an honest robot sees: notes from building an agent-readiness scanner and sandbox

> **DRAFT — not published, needs owner approval.** For the Codemind Ltd blog or engineering notes.
> Technical audience. Must not be edited into marketing; see the approval checklist in
> [README.md](README.md).

*Iraj Hettiarachchige, Codemind Ltd. 30 November 2026.*

This article describes the software side of an open research project on AI agents and business
readiness: a passive scanner, a sandbox shop with an agent API, and three small experiments. The
research question was whether businesses that do not open themselves to AI agents risk becoming
invisible. As worded, the evidence did not support that; the full reasoning is in the working paper.

- Working paper (v0.1, not peer-reviewed): <https://irajhetti.github.io/agentic-internet-research/paper/>
- Code and data: <https://github.com/irajhetti/agentic-internet-research>

**Disclosure.** Codemind sells websites to UK small businesses through InstaWebsite, so a finding
that every business needs agent features would suit us. The project keeps our own sites out of every
experiment headline and ranking. Code is Apache-2.0 and text and data are CC BY 4.0.

## 1. The scanner: `ari-scan`

`ari-scan` is a Node.js command-line tool with no runtime dependencies. It looks at a public website
the way a polite robot would and records what it can and cannot observe, with evidence for each
finding (URL, status, a short excerpt) and a confidence level.

Design rules we kept to:

- **Honest identity.** It always sends `ARI-Scanner/0.1 (+https://github.com/irajhetti/agentic-internet-research)`
  and never retries with another User-Agent.
- **robots.txt first, and strictly.** It checks robots.txt for its own token before every request. If
  robots.txt cannot be read (a 403, 429, 503, a challenge page or a timeout) it treats the site as
  fully disallowed and stops. That is stricter than RFC 9309 requires for some of those cases, and the
  experiment write-up reports the effect separately.
- **Small and slow.** At most 20 requests per site, at least one second apart, a 10 second timeout and
  body caps. It stops contacting a host after any 429, 503 or challenge.
- **No workarounds.** It never runs JavaScript, sends cookies, solves a challenge or guesses URLs.
  A block is a finding to report, not an obstacle.
- **Safe to run locally.** A private-address guard checks DNS results before the scan and again at
  connection time, which closes the obvious server-side request forgery routes, and the local web UI
  listens on 127.0.0.1 and checks `Host` and `Origin` against DNS rebinding.
- **No single score.** Findings are grouped under the eight categories of the Agent Readiness Index,
  but the indicators are deliberately not combined. A passive scan cannot see checkout, sign-in,
  payment or after-sales behaviour, and every report says so.

What it looks for: robots.txt rules for named AI agents, homepage metadata and JSON-LD, `llms.txt`,
a sitemap, `openapi.json`, and well-known endpoints such as an RFC 9727 API catalogue, OAuth metadata,
a UCP profile, an A2A agent card and an MCP descriptor.

## 2. What it saw on 65 websites

We ran it once on 30 November 2026 against 50 businesses (22 retailers and marketplaces with company
files and 28 well-known UK chains), 13 enablers and our two affiliated sites: 837 requests in all.

- 14 of the 50 businesses turned the scanner away at robots.txt (refused, challenged or timed out),
  so it never asked for their homepage.
- Of the 36 homepages it did request, 10 refused, challenged or timed out. The challenges were six
  Cloudflare and three Imperva.
- On the 26 homepages read, 16 carried JSON-LD and 12 an `Organization`.
- None of the 63 non-affiliated sites served a UCP profile, A2A agent card, MCP descriptor or
  `openapi.json` at the paths checked. The only agent endpoint found was one RFC 9727 API catalogue.
- Of 36 readable business robots.txt files, 29 blocked no AI agent at all.

The practical reading for engineers: on large consumer sites the operative control is bot management
at the edge, not robots.txt. A plain-HTTP client that tells the truth about itself is often refused
before it reads anything. Agents that run in a real browser may get through where this client did not.

## 3. The sandbox: a fictional bakery with two front doors

The reference implementation is a small, dependency-free Node.js server for a fictional bakery. People
get accessible HTML with schema.org JSON-LD. Agents get `llms.txt`, a catalogue file, an OpenAPI 3.1
description, an RFC 9727 API catalogue, OAuth authorisation with per-order and 30-day spending limits,
signed agent requests, human approval for risky orders and a hash-chained audit trail. Money is fake
and nothing leaves the machine.

It does **not** claim conformance with ACP, UCP, MCP or Web Bot Auth. Its checkout sessions are
modelled on ACP and UCP ideas and its `/mcp` endpoint is a minimal subset; the gaps are listed in
`reference-implementation/docs/protocol-mapping.md`.

## 4. Experiment 2: browser-style agent against API agent

Two scripted, deterministic agents (no language model) ran twelve tasks each: eight ordinary tasks and
four adversarial ones. Results are reported per task-agent cell (24 cells), because ten repetitions of
a deterministic script add no information.

- Both agents read products, prices, comparisons and policies correctly. On a site with clean HTML and
  JSON-LD, the HTML path did not hide anything that mattered for reading.
- The API agent enforced the things the person had set: the shop held an over-limit order, refused a
  revoked token with `401 invalid_token`, and returned `409 price_changed` when the price moved before
  checkout.
- The browser-style agent shared the person's session. Its spending limit existed only in its own
  code, it could still order after the person "disconnected agents" (sign-out ended only the session
  it was pressed in), and the HTML order form re-priced on submit, charging 1,450p after the person
  confirmed 1,150p.

Two honest caveats. First, the experiment changed two things at once: the access path and the
authorisation model. A fair comparison needs a third arm, a browser agent with delegated
authorisation. Second, the sign-out and re-pricing failures are bugs in our sandbox's HTML path that a
merchant could fix without any API. The re-pricing one would charge human customers too, so the
sandbox should not be presented as a model until it is fixed. That fix is on the roadmap.

The engineering lesson we take from it is narrow: if agents act on customer accounts, delegated,
revocable, scoped tokens with checks on the server give the business and the customer controls that a
shared session does not.

## 5. Experiment 3: a language-model agent on ten UK retailers

A Claude agent using plain HTTP GET, with an honest User-Agent and robots.txt checked before every
path, tried five everyday tasks (find the site, a price, local availability, delivery and returns) at
ten large UK retailers. It completed 9 of 50, with 4 partial results and 37 failures, 31 of them
blocks. Beyond blocks it was stopped by postcode widgets, an app-only reservation and help centres
rendered by script. It was a pilot: one model, one run, one network, and the agent graded its own
trials.

## 6. Scoring readiness without fooling yourself

The draft Agent Readiness Index taught us more about coding rules than about weights. Two rules moved
scores more than any weight choice:

- A capability we could not examine because the site refused us is **unknown**, not "not found".
- A business's own shopping assistant earns **no credit**, because the index asks what agents acting
  for customers can do.

Applied consistently, the second rule dropped Alibaba, Taobao and JD.com by 38 to 59 points. Both
rules were written down only after internal review found them applied unevenly, and the first-draft
scores are kept in a sensitivity table. The index measures public evidence of readiness. It does not
measure visibility or sales, and a low score is not evidence of invisibility.

## 7. What we would build differently

- Record a replayable copy of every response, so results can be checked later without re-fetching.
- Pre-register samples and use blind second graders for any agent experiment.
- Fix the weights before looking at any score, including our own.
- Treat platform defaults (Shopify, booking marketplaces, CDN bot settings) as the main thing to
  measure, because they decide more than individual sites do.

## Help wanted

Replications, scanner improvements and reviews of the method are welcome, particularly from people
with no connection to Codemind. The roadmap lists open work:
<https://github.com/irajhetti/agentic-internet-research/blob/main/ROADMAP.md>.

*Prepared with AI assistance: Claude agents wrote most of the code and drafted this article under the
author's direction.*
