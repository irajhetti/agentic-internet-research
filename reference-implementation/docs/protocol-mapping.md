# Protocol mapping

This implementation **does not claim conformance** with the Agentic Commerce Protocol (ACP), the
Universal Commerce Protocol (UCP), the Model Context Protocol (MCP) or Web Bot Auth. It was not
built or tested against their schemas or conformance suites. The tables below show how the
*concepts* line up, so that a future implementation could add a real adapter. Specification
details were read on 2026-11-30 from the sources listed at the end; they change often.

## ACP-style checkout sessions

The ACP agentic checkout RFC (document version 2026-01-16) defines `POST /checkout_sessions`
(create), `POST /checkout_sessions/{id}` (update), `GET /checkout_sessions/{id}`,
`POST /checkout_sessions/{id}/complete` and `POST /checkout_sessions/{id}/cancel`, requires an
`Idempotency-Key` on every POST, and requires amounts as integers in minor units.

| ACP concept | Here | Gap |
|---|---|---|
| `POST /checkout_sessions` | `POST /api/carts` then `POST /api/checkout-sessions` | two calls here; ACP takes items directly |
| `POST /checkout_sessions/{id}` (update) | `PUT /api/carts/{id}` then a new checkout session | no in-place update of a session |
| `GET /checkout_sessions/{id}` | `GET /api/checkout-sessions/{id}` | different field names |
| `.../complete` | `POST /api/checkout-sessions/{id}/confirm` | no payment data: the sandbox has no payment handler |
| `.../cancel` | `POST /api/checkout-sessions/{id}/cancel` | |
| `Idempotency-Key` on every POST | required on `confirm` only | other POSTs are not idempotent |
| amounts in minor units | integer pence everywhere | same idea |
| status `not_ready_for_payment`, `ready_for_payment`, `in_progress`, `completed`, `canceled` | `open`, `pending_approval`, `completed`, `cancelled`, `expired` | `pending_approval` (person must approve) has no direct ACP equivalent; ACP's text also mentions `authentication_required` |
| payment delegation (e.g. delegated payment tokens) | none; spending limits on the OAuth grant instead | the sandbox never handles payment credentials |

## UCP-style checkout

UCP's public site (no version or date shown on its home page when read) describes a "Checkout"
capability, REST and JSON-RPC transports, and built-in support for MCP, A2A and AP2, and shows a
`ready_for_complete` status in its examples. We did not read the full specification, so the
mapping is coarse:

| UCP idea | Here |
|---|---|
| Business-side discovery of capabilities | `/.well-known/api-catalog`, `/openapi.json`, OAuth metadata |
| Checkout capability | carts + checkout sessions + confirm |
| `ready_for_complete` | a session in `open` state with a valid slot and address |
| MCP transport | the minimal `/mcp` endpoint exposes `create_checkout` (creation only) |

## MCP: minimal subset

`POST /mcp` accepts single JSON-RPC 2.0 messages and answers with `application/json` (no SSE
stream, `GET /mcp` returns 405, no `Mcp-Session-Id`, no batching). Supported: `initialize`
(negotiates `2025-11-25`, `2025-06-18` or `2025-03-26`), `notifications/initialized` (202),
`ping`, `tools/list`, `tools/call`. Tools: `search_products`, `get_product`,
`check_delivery_slots` (public) and `create_checkout` (needs a bearer token with `orders:create`;
missing or wrong tokens get HTTP 401/403 with `WWW-Authenticate` pointing at the protected
resource metadata). Results carry `content` (text) and `structuredContent`. A foreign `Origin` is
refused. It is **a minimal subset, not a full MCP implementation**.

## Web Bot Auth / HTTP Message Signatures

Follows RFC 9421 with Ed25519 as profiled by `draft-meunier-web-bot-auth-architecture-05`
(which, per the IETF datatracker on 2026-11-30, has been replaced by
`draft-meunier-webbotauth-httpsig-protocol`; we have not re-checked against the successor):

- `Signature-Agent` sent as a structured-field dictionary (`sig1="https://..."`), with the legacy
  string form also accepted; the member is covered as `"signature-agent";key="sig1"`.
- `tag="web-bot-auth"`, `keyid` = JWK SHA-256 thumbprint, `created` and `expires` required, nonce
  required here (the draft says SHOULD), maximum validity 1 hour (the draft recommends at most 24 h).
- Key directory at `/.well-known/http-message-signatures-directory` with media type
  `application/http-message-signatures-directory+json` (taken from the companion directory draft;
  not re-verified), unsigned.

## Sources (accessed 2026-11-30)

- ACP agentic checkout RFC: https://github.com/agentic-commerce-protocol/agentic-commerce-protocol/blob/main/rfcs/rfc.agentic_checkout.md
- UCP: https://ucp.dev/
- Web Bot Auth architecture draft: https://www.ietf.org/archive/id/draft-meunier-web-bot-auth-architecture-05.html and https://datatracker.ietf.org/doc/draft-meunier-web-bot-auth-architecture/
- RFC 9727 (api-catalog): https://www.rfc-editor.org/rfc/rfc9727.html
- Other RFCs used but not re-read in this session: RFC 9421 (HTTP Message Signatures), RFC 7636 (PKCE), RFC 7009 (revocation), RFC 8414 (AS metadata), RFC 9728 (protected resource metadata), RFC 9457 (problem details), OAuth 2.1 draft.
