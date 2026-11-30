# Architecture

One Node.js process, `node:http` only, no dependencies. State is an in-memory object written to
`state.json` after each change; the audit log is a separate append-only file. The sandbox is
deliberately small so that every control can be read in one sitting.

## Components

```mermaid
flowchart LR
  person([Person in a browser])
  html[html-agent<br/>reads pages]
  api[api-agent<br/>OAuth + signatures]
  mcpc[MCP client]
  subgraph server [server.mjs request pipeline]
    direction TB
    hdr[security headers + Host check] --> id[identity: session cookie,<br/>HTTP signature, bearer token]
    id --> rl[rate limits: per IP and<br/>per client / agent / person / anonymous]
    rl --> rt[router + scope check]
  end
  person --> server
  html --> server
  api --> server
  mcpc --> server
  rt --> pages[pages.mjs<br/>HTML + JSON-LD]
  rt --> oauth[oauth.mjs<br/>consent, tokens, revocation]
  rt --> rest[api.mjs<br/>discovery + REST]
  rt --> mcp[mcp.mjs<br/>minimal MCP]
  pages --> shop[commerce.mjs]
  rest --> shop
  mcp --> shop
  oauth --> store[(state.json<br/>hashed tokens)]
  shop --> store
  shop --> audit[(audit.jsonl<br/>hash chain)]
  oauth --> audit
```

The same `commerce.mjs` functions back the HTML order form, the REST API and the MCP tools, so
limits and approvals cannot differ between channels.

## Delegated authorisation (OAuth 2.1-style, code + PKCE)

```mermaid
sequenceDiagram
  participant A as Agent
  participant P as Person (browser)
  participant S as Bakery
  A->>S: GET /.well-known/api-catalog, /oauth-protected-resource, /oauth-authorization-server
  A->>A: make code_verifier, S256 code_challenge, state
  A->>P: open /oauth/authorize?client_id&redirect_uri&scope&state&code_challenge
  P->>S: GET /oauth/authorize (signs in first if needed)
  S-->>P: consent page: scopes, per-order limit, 30-day limit, expiry
  P->>S: POST /oauth/consent (CSRF token) Allow
  S->>S: create grant, one-time code (hash stored, 60 s)
  S-->>P: 302 redirect_uri?code&state&iss
  P->>A: redirect URL
  A->>S: POST /oauth/token code + code_verifier
  S-->>A: opaque access token (1 h) + refresh token (rotating)
  A->>S: API calls with Authorization: Bearer
```

Rules: S256 only; exact redirect URI match (a bad one gets an error page, never a redirect);
codes are single use and reuse revokes the grant; refresh token reuse revokes the grant;
tokens never outlive the grant's expiry; revoking the grant ends every token at once because
each request re-reads the grant.

## Checkout state machine

```mermaid
stateDiagram-v2
  [*] --> open: POST /api/checkout-sessions (from a cart)
  open --> completed: confirm, no approval needed
  open --> pending_approval: confirm, needs the person
  open --> cancelled: cancel
  open --> expired: 30 minutes pass
  pending_approval --> completed: person approves
  pending_approval --> cancelled: person denies, agent cancels or grant revoked (stock, slot and spend released)
  pending_approval --> expired: 24 hours unanswered (stock, slot and spend released)
  completed --> [*]
```

`confirm` (with `Idempotency-Key`) runs as one synchronous block: re-price, check the 30-day
limit, decide whether approval is needed, hold stock and the delivery slot, reserve the spend.
Node.js executes one JavaScript turn at a time, so two concurrent confirmations cannot both pass
the limit check. A multi-process deployment would need a database transaction instead.

## Approval

```mermaid
sequenceDiagram
  participant A as Agent
  participant S as Bakery
  participant P as Person
  A->>S: POST /api/checkout-sessions/{id}/confirm (Idempotency-Key)
  S->>S: reasons = first order? over per-order limit? new address?
  S-->>A: 200 {status: pending_approval, approval: {reasons}}
  P->>S: GET /account/approvals
  P->>S: POST /account/approvals/{id} decision=approve (CSRF)
  S->>S: create order, mark spend as spent, remember the address
  A->>S: GET /api/checkout-sessions/{id}
  S-->>A: {status: completed, order_id}
```

## Identity tiers

| Caller | How recognised | Can do | Rate bucket (per minute, default) |
|---|---|---|---|
| Anonymous | nothing | read public pages and API | 60 per IP |
| Signed agent | valid Web Bot Auth signature from a trusted key directory | read | 300 per key |
| Authorised agent | bearer token for an active grant | what its scopes and limits allow | 300 per client and person |
| Person | session cookie | everything on their account | 300 per person |
| Everyone | IP address | | 600 per IP, on top of the above |

An invalid signature or token is refused with 401 rather than silently downgraded.

## Data

`state.json` keys: `products`, `users`, `clients`, `slot_bookings`, `sessions`, `auth_requests`,
`codes`, `tokens`, `grants` (scopes, limits, expiry, spend ledger), `carts`, `checkouts`,
`orders`, `approvals`, `idempotency`. Session ids, codes and tokens appear only as SHA-256
hashes. Each audit entry is `{seq, ts, type, actor, data, prev, hash}` where `hash` is SHA-256
over the entry and `prev`.
