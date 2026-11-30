# Reference implementation: Harbour & Hearth Bakery (fictional)

> **Harbour & Hearth Bakery is fictional.** The business, town, customer, products and prices are
> invented. This is a sandbox: money is fake (integer pence, GBP), no payment is taken, nothing is
> delivered and nothing leaves your machine.

A small, dependency-free Node.js server showing what an "agent-ready" small business could look
like: the same shop serves people through accessible HTML pages and serves AI agents through
structured data, a documented API, delegated authorisation with spending limits, human approval
for risky orders, and an audit trail. It exists so the research in this repository can run
transaction experiments without touching real businesses (see `AGENTS.md`, section 2).

- Node.js 20 or later. ECMAScript modules. **No runtime or development dependencies.**
- Code: Apache-2.0 (repository `LICENSE`). Documentation: CC BY 4.0 (repository `LICENSE-CONTENT`).

## Run it

```bash
cd reference-implementation
npm start          # http://127.0.0.1:8080 (PORT, HOST, DATA_DIR, BASE_URL override)
npm test           # node:test suite, in-process servers on ephemeral loopback ports
npm run demo       # both scripted agents against a fresh sandbox, then audit verification
npm run audit:verify -- data/runtime/demo/audit.jsonl
```

On first run the server creates `data/runtime/<name>/` (gitignored) containing `secrets.json`
(mode 0600: the demo customer's random password and the demo agent's Ed25519 key), `state.json`
and `audit.jsonl`. Nothing secret is in the repository. To sign in as the synthetic customer, use
user name `demo` and the `human_password` from `secrets.json`.

## What it serves

| For | Where |
|---|---|
| People | `/` home, `/products`, `/products/{id}`, `/policies`, `/login`, `/order`, `/account/orders`, `/account/approvals`, `/account/agents` |
| Crawlers | `/robots.txt`, `/sitemap.xml`, schema.org JSON-LD in every catalogue page (`Bakery`, `OpeningHoursSpecification`, `Product`, `Offer` with live price and availability, `MerchantReturnPolicy`, `OfferShippingDetails`) |
| Agents reading | `/llms.txt`, `/catalog.json`, `/.well-known/api-catalog` (RFC 9727 linkset), `/openapi.json` (OpenAPI 3.1), `GET /api/products`, `/api/products/{id}`, `/stock`, `/price`, `/api/delivery/slots`, `/api/policies` |
| Agents acting | OAuth: `/.well-known/oauth-authorization-server`, `/.well-known/oauth-protected-resource`, `/oauth/authorize`, `/oauth/token`, `/oauth/revoke`. API: `/api/carts`, `/api/checkout-sessions` (+ `/confirm`, `/cancel`), `/api/orders` (+ `/cancel`, `/returns`), `/api/grant` |
| Agent identity | `/.well-known/http-message-signatures-directory` (the bakery's own demo agent key) |
| MCP clients | `POST /mcp`: a **minimal subset, not a full MCP implementation** (see `docs/protocol-mapping.md`) |

## Demo walkthrough

`npm run demo` starts a fresh sandbox on a free port and runs three tasks, printing each agent's
steps, request count and time:

1. **`agents/html-agent.mjs`** behaves like a browser agent. It reads the home page, follows the
   Products link, reads the product page and its JSON-LD, and uses the order form. The shop sends
   it to sign in, which it cannot do, so it **hands the browser to the person** (`human.signIn`),
   then asks the person to confirm before pressing "Place order". The order belongs to the
   person's own account; the shop cannot tell an agent was involved. Experiment caveat: after the
   hand-off the agent's browser holds the person's full session, so it could also approve its own
   waiting orders or disconnect agents. Results from this path measure a shared-session agent, not
   a delegated one.
2. **`agents/api-agent.mjs`** discovers the API from `/.well-known/api-catalog`, reads the OAuth
   metadata, sends the person to the consent page (authorization code + PKCE S256), where the
   scripted person (`agents/demo-human.mjs`) chooses scopes, a per-order limit, a 30-day limit and
   an expiry. With the token it builds a cart, opens a checkout session and confirms it with an
   `Idempotency-Key`. Because this is the agent's **first order**, the checkout waits in
   `pending_approval` until the person approves it on `/account/approvals`. Every request is
   signed with Ed25519 HTTP Message Signatures (Web Bot Auth profile).
3. The api agent again, **lookup only**, unsigned and anonymous: read-only access, the tightest
   rate limit.

Finally it verifies the audit log's hash chain.

To click through it yourself: `npm start`, open `http://127.0.0.1:8080`, sign in as `demo`,
order something, then try the agent flow from a script:

```js
import { run } from './agents/api-agent.mjs';
import { demoHuman } from './agents/demo-human.mjs';
const baseUrl = 'http://127.0.0.1:8080';
const human = demoHuman({ baseUrl, password: '<human_password from secrets.json>' });
console.log(await run({ baseUrl, product: 'rye', human }));
```

Both agents export `run(task)` returning `{ outcome, steps, requests, duration_ms, failure_reason }`
(plus `log`, and `order_id` or `data` where relevant), with `outcome` one of
`success | partial | failure | not-attempted`, matching the experiment log format in `AGENTS.md`.

## Rules the shop enforces

- **Scopes**: `catalog:read`, `orders:create`, `orders:read`, `returns:create`. Every API route
  names the one scope it needs; the person can untick scopes on the consent page.
- **Spending limits**, integer pence: per order (over it, the person must approve) and per 30
  days (over it, the order is refused). Checking and reserving is one synchronous step, so
  concurrent orders cannot overspend (tested with 8 parallel confirmations).
- **Human approval** for an agent's first order, any order over the per-order limit and any new
  delivery address.
- **Checkout state machine**: `open` → `pending_approval` | `completed` | `cancelled` | `expired`;
  `pending_approval` → `completed` | `cancelled` | `expired`. Stock, delivery capacity and spend
  are held while an order waits for approval and released if it is denied, cancelled by the
  agent, left unanswered for 24 hours or its agent is disconnected.
- **Orders**: tracking history (`confirmed` → `baking` → `out_for_delivery` → `delivered`, moved
  by a sandbox button), cancellation before baking, returns within the policy window with sandbox
  refunds (baked goods: 2 days, damaged or not as described only; non-food: 14 days).
- **Revocation** on the Connected agents page or via RFC 7009 takes effect on the next request
  and cancels the agent's orders waiting for approval.

## Layout

```
src/server.mjs      HTTP server, request pipeline (headers, host check, identity, rate limits, routing, scopes)
src/pages.mjs       HTML pages and JSON-LD
src/oauth.mjs       authorisation server and consent
src/api.mjs         discovery documents and REST API
src/commerce.mjs    catalogue, carts, checkout state machine, limits, approvals, orders, returns
src/signatures.mjs  RFC 9421 / Web Bot Auth signing and verification
src/mcp.mjs         minimal MCP endpoint
src/audit.mjs       hash-chained audit log + `verify` command
src/openapi.mjs     OpenAPI 3.1 document
src/store.mjs, src/data.mjs, src/util.mjs
agents/             html-agent, api-agent, scripted person, shared helpers
test/               node:test suites
docs/               architecture, security, protocol mapping, small-business adoption
```

## Further reading

- [docs/architecture.md](docs/architecture.md): components and flows (Mermaid diagrams)
- [docs/security.md](docs/security.md): threat model, controls and what is **not** production-ready
- [docs/protocol-mapping.md](docs/protocol-mapping.md): how ACP- and UCP-style checkout map onto this API (no conformance claimed), MCP and Web Bot Auth notes
- [docs/small-business-adoption.md](docs/small-business-adoption.md): low-cost adoption tiers for real small businesses
