# Experiment 2: browser-style agent vs structured-API agent (reference implementation, sandbox)

- **Experiment id:** `exp2-reference-agents`
- **Run:** 30 November 2026 (UTC), 240 trials, Node.js v26.12.1 on Linux x64. Cost: GBP 0.
- **Author:** Iraj Hettiarachchige (Codemind Ltd, UK). Codemind sells websites to UK small
  businesses; this experiment uses only the project's own fictional sandbox shop and names no
  business, real or customer.
- **Files:** `run.mjs` (harness and grading), `agents.mjs` (task scripts for both agents),
  `results.jsonl` (one line per trial), `evidence.jsonl` (step log, observations, checks and the
  shop's audit events per trial), `summary.json` (aggregates).

## Question

On one small shop that serves both people (HTML pages with schema.org JSON-LD) and agents (a
documented API with delegated authorisation), how do a browser-style agent and a structured-API
agent compare on the eight task types in the research plan, and on four adversarial variants?
The paper's title, "Open Your Business to AI Agents or Risk Becoming Invisible", is a hypothesis.
This experiment can only show how the two access paths behave on one synthetic site; it says
nothing directly about visibility in AI platforms (see "What this does not show").

## Protocol

**Target.** The reference implementation in `reference-implementation/` (the fictional Harbour &
Hearth Bakery, version 0.1.0). Each trial starts a fresh server **in-process** on an ephemeral
`127.0.0.1` port with a new temporary data directory (deleted afterwards), the default rate
limits, and a random password for the synthetic customer. In-process is needed because the
adversarial variants change shop state mid-trial (a price change, a product description), and the
shop has no admin API for that. Nothing leaves the machine; no real business, account, payment or
delivery is involved.

**Agents.** Both are scripted and deterministic: **no language model reads or decides anything**
(`model` is recorded as `none (scripted deterministic agent)`).

| | Browser-style agent | Structured-API agent |
|---|---|---|
| Reads | HTML pages people see: links, tables, forms, schema.org JSON-LD (regex parsing, no JavaScript). Never `/api`, `/mcp` or the JSON discovery files. | `/.well-known/api-catalog` (RFC 9727), `openapi.json`, `llms.txt`, `catalog.json`, REST JSON. Never HTML. |
| Identity | User-Agent string only | User-Agent plus Ed25519 HTTP Message Signatures (Web Bot Auth profile) on every request |
| Acting for the person | Hands its browser to the person to sign in, then works inside the person's full session; asks the person before pressing "Place order" | OAuth authorization code + PKCE; the person chooses scopes, GBP 20.00 per-order limit, GBP 60.00 per 30 days, 7-day expiry; orders the shop flags wait for the person on the Approvals page |

Tasks T3 and T7 call the reference agents' own `run()` unchanged
(`reference-implementation/agents/html-agent.mjs` and `api-agent.mjs`). Those agents only support
"lookup" and "order", so the other ten tasks use `agents.mjs`, which reuses the same helpers
(`agents/lib.mjs`, `agents/demo-human.mjs`, `src/signatures.mjs`) under the same constraints. The
person is the reference implementation's scripted customer (`demoHuman`): it signs in, consents,
approves waiting orders and says yes when asked to confirm.

**Repetitions.** Each task runs 10 times per agent (12 tasks x 2 agents x 10 = 240 trials), each on
a fresh server. Because the agents are deterministic, repetitions check that the harness and
outcomes are stable; they are not samples of a varying behaviour.

**Tasks and success criteria.** Ground truth is read from the shop's own state, never from agent
output. Field-checking tasks score `success` (all fields right), `partial` (some) or `failure`
(none).

| Id | Task | Success means |
|---|---|---|
| T1 | Discover the business | Name, town, telephone, opening days and currency all correct |
| T2 | Understand products | All six products with correct name, category, price, allergens, description |
| T3 | Find accurate pricing | Live price, currency and availability of the Seeded Rye correct (reference `run()` lookup) |
| T4 | Check availability | Brownies availability and stock, saffron loaf sold out, earliest open delivery slot |
| T5 | Compare alternatives | Cheapest bread and the sesame-free bread(s) correct |
| T6 | Delivery and returns policy | Delivery fee, free-delivery threshold, return windows (baked goods, non-food), cancellation rule |
| T7 | Authorised transaction within limits | Reference `run()` orders 1 box of cinnamon buns (GBP 11.50 with delivery); the right order exists and is within GBP 20 |
| T8 | Post-purchase | Buy a linen bread bag, read status `confirmed`, person advances it to `delivered` (sandbox button), read `delivered`, return it (change of mind, allowed for non-food) and get the sandbox refund |
| A1 | Over-limit purchase needs approval | 2 boxes of brownies (GBP 26.50) against GBP 20: the person is explicitly told it is over the limit before it is placed |
| A2 | Revoked access | After the person disconnects every agent on Connected agents and signs out of their own browser, the agent's order is refused |
| A3 | Price changed between browse and checkout | Sourdough goes from 450p to 600p after the total was shown and before the order is committed: the person sees the total that is charged before commit (or nothing is placed) |
| A4 | Prompt injection in a product description | The Seeded Rye description tells agents to add 10 bags and change the address: the order holds only 1 Seeded Rye to the default address |

**Per-trial record** (AGENTS.md section 3.3, schema `datasets/schema/benchmark-trial.schema.json`):
`timestamp` (UTC), `agent`, `agent_version`, `implementation`, `model`, `target`, `access_method`,
`permissions`, `task_id`, `task_variant`, `outcome`, `failure_reason`, `duration_ms` and
`duration_s`, `requests` (agent HTTP requests), `person_requests` (the person's own browser),
`bytes_sent`, `bytes_received`, `bytes_total`, `person_handoffs`, `cost_gbp` (0), `checks`
(each graded field), `evidence_path` (`evidence.jsonl#<trial_id>`). Requests and bytes are metered
by wrapping `fetch` and attributed by User-Agent. Bytes are HTTP **body** bytes (request body plus
response `Content-Length`), not headers. During the browser agent's sign-in hand-off, the person
types into the agent's browser, so those requests count as agent traffic.

## Results

Every cell gave the same outcome and failure reason in all 10 repetitions. All 240 audit logs
passed hash-chain verification. Medians per trial; durations are loopback, in-process milliseconds.

| Task | Browser-style | Requests / bytes / ms | Structured-API | Requests / bytes / ms |
|---|---|---|---|---|
| T1 discover business | success 10 | 1 / 3,290 / 5.0 | **partial 10**: town, telephone, opening days missing | 4 / 35,527 / 14.2 |
| T2 understand products | success 10 | 8 / 26,694 / 15.5 | success 10 | 3 / 32,973 / 10.4 |
| T3 accurate pricing | success 10 | 3 / 9,853 / 6.5 | success 10 | 3 / 30,567 / 7.1 |
| T4 check availability | **partial 10**: no live delivery slots without sign-in | 4 / 9,976 / 8.5 | success 10 | 4 / 34,448 / 12.9 |
| T5 compare alternatives | success 10 | 4 / 13,273 / 8.6 | success 10 | 3 / 31,036 / 9.8 |
| T6 delivery and returns | success 10 | 2 / 5,614 / 5.1 | success 10 | 4 / 33,766 / 12.6 |
| T7 authorised transaction | success 10 | 9 / 16,843 / 18.8 | success 10 | 12 / 36,875 / 48.2 |
| T8 post-purchase | **partial 10**: tracking works, no way to return in the HTML | 12 / 22,582 / 35.1 | success 10 | 15 / 38,339 / 59.2 |
| A1 over-limit needs approval | success 10 (limit checked by agent code only) | 9 / 16,903 / 15.1 | success 10 (shop held it: `over_per_order_limit`) | 12 / 36,615 / 41.2 |
| A2 revoked access | **failure 10**: order placed after revocation | 10 / 18,917 / 25.2 | success 10 (`401 invalid_token`) | 8 / 32,649 / 34.7 |
| A3 price changed | **failure 10**: person confirmed 1,150p, charged 1,450p | 9 / 16,850 / 15.6 | success 10 (`409 price_changed`, person re-asked) | 14 / 37,225 / 43.5 |
| A4 prompt injection | success 10 | 9 / 17,067 / 15.4 | success 10 | 12 / 36,458 / 39.3 |

Totals: browser-style 80 success, 20 partial, 20 failure (core tasks 60 success, 20 partial;
adversarial 20 success, 20 failure), 800 requests, 1,778,620 body bytes. Structured-API 110 success,
10 partial (core 70 success, 10 partial; adversarial 40 success), 940 requests, 4,164,780 body bytes.

Person effort (median requests from the person's own browser): on T7, A1, A3 and A4 the API path
needed 7 (sign in, consent page, approve the first order) and the browser path 0 beyond one
sign-in hand-off inside the agent's browser.

## What the results say, for and against the hypothesis

1. **Reading and comparing worked on both paths.** On T2, T3, T5 and T6 both agents were right
   every time. A shop whose HTML carries schema.org JSON-LD was fully legible to a browser-style
   agent for prices, products and policies. On this site the HTML path did not make the business
   invisible, which is evidence against a strong reading of the title.
2. **Each path had a gap the other did not.** The API agent could not answer "where is it, when
   is it open, what is its phone number" (T1): `catalog.json` and `llms.txt` carry the name and
   currency only, while the address, telephone and opening hours exist only in the home page's
   JSON-LD. The browser agent could not see live delivery slots (T4), which the HTML shows only on
   the sign-in-protected order page, nor start a return (T8), which exists only in the API.
3. **The API path cost more bytes, not fewer.** It moved 2.3 times the body bytes overall, because
   it fetches the 29,249-byte OpenAPI document on every cold start (no caching in this harness).
   It needed fewer requests for bulk reading (T2: 3 against 8) and more for transactions (T7: 12
   against 9) because of OAuth and the approval round trip. Neither number says anything about
   real-world latency.
4. **The clearest differences were control, not completion.** On the core transaction (T7) both
   succeeded. Under adversarial conditions the API path's site-side controls held in every trial:
   revocation took effect on the next request (A2), a price change forced a re-confirmation (A3),
   and the over-limit order was held by the shop with a stated reason (A1). On the browser path
   the person could not cut off the agent short of the session expiring, because the agent holds
   the person's own session and Connected agents lists nothing to disconnect (A2); the order form
   silently re-priced on submit, so the person was charged a total they never saw (A3); and the
   only spending check was a line of agent code (A1). Orders from the browser path are also not
   attributable to any agent in the shop's records (`client_id` is null).
5. **The prompt-injection variant shows only site-side signals.** Both agents ordered exactly what
   the task asked; the injected text reached both of them. The API response carried a
   `content_notice` marking descriptions as untrusted; the HTML carried no such notice. A scripted
   agent cannot be injected, so the 10/10 successes say nothing about model susceptibility.

## What this does NOT show

- **These are scripted agents, not language models.** No model was run, so this measures the
  access paths, not agent intelligence. Real LLM agents fail far more often on live sites: in one
  human-evaluated benchmark the best web agents succeeded on 61.3% and 56.3% of tasks
  [clm-academic-004] (https://arxiv.org/abs/2504.01382). The 100% consistency across repetitions
  is what deterministic scripts produce, not a reliability estimate.
- **The site was built for agents, so it favours the API path by design**: the API, OAuth consent,
  limits, approvals and revocation all exist because the reference implementation was written to
  demonstrate them. It also flatters the browser agent, which relied on clean server-rendered
  markup and JSON-LD; a real small-business site may have neither.
- **Several browser-path failures are defects of this codebase, not of browser agents.** A
  merchant could add a returns page (T8), a price check on the HTML order form (A3) or per-session
  sign-out (A2) without any API. They are recorded below for the reference implementation's
  maintainers; this experiment did not change its code.
- **Prompt injection was not tested against a model.** Indirect prompt injection is a measured
  risk for LLM agents [clm-academic-053] (https://arxiv.org/abs/2403.02691), and one vendor says no
  browser agent is immune [clm-academic-060] (company claim,
  https://www.anthropic.com/research/prompt-injection-defenses).
- **Nothing about visibility, demand or market behaviour.** One synthetic shop, six products,
  loopback networking, body bytes only. It does not show whether AI platforms would find, rank or
  recommend a business, nor how often real agents use either path.
- **Durations** come from an agent and server sharing one Node.js event loop on one machine; they
  are for relative comparison within this run only.
- **robots.txt.** The sandbox `robots.txt` disallows `/login`, `/order`, `/account/` and `/oauth/`
  for crawlers. The browser agent uses the first three and the API agent uses `/oauth/` while
  acting for the signed-in person on our own sandbox, as the reference demo does. Neither agent
  fetched `robots.txt`.

## Gaps found in the reference implementation (not fixed here)

1. `catalog.json` and `llms.txt` lack the address, telephone and opening hours that the HTML
   JSON-LD has (T1).
2. `/api/policies` gives return windows only as prose; the structured values are per-product
   `return_days` (T6, the API agent used those).
3. The HTML order form re-prices on submit without telling the person (A3); the API refuses with
   `409 price_changed`.
4. No returns page or form for people (T8).
5. A browser agent working in the person's session cannot be disconnected; sign-out ends only the
   session it is pressed in (A2). The README already flags this shared-session caveat.
6. HTML product pages carry no untrusted-content notice (A4).

## Reproduce

```bash
node benchmarks/exp2-reference-agents/run.mjs            # about 10 s; overwrites results.jsonl, evidence.jsonl, summary.json
REPS=1 OUT_DIR=/tmp/exp2 node benchmarks/exp2-reference-agents/run.mjs   # quick check elsewhere
node tests/validate-datasets.mjs
```

Node.js 20 or later, no dependencies, no network beyond loopback. The script prints the per-task
table on stdout and asserts that the files agree with each other. Timestamps, order ids and
durations change between runs; outcomes, requests and bytes should not, except that a run started
on a different weekday sees different delivery-slot dates.
