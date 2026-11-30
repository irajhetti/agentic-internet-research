# OATP Agent Acceptance Policy

**Status: Draft 0.1 — for discussion.** Not a standard, not implemented in production, not reviewed
by any standards body. Part of the Open Agent Trust Profiles (OATP) suite; see [README](README.md).
As of 30 November 2026.

## 1. Purpose

A business that receives requests from AI agents (a "relying party", here usually a merchant)
publishes one document that says, for each kind of action, which agent signals it requires before
it will act. A verifier, run by the business or by its CDN or platform, applies the same document
to every request. The policy invents no new signal. It only names which existing signals
(RFC 9421 request signatures, Web Bot Auth key directories, SD-JWT VC credentials, status lists)
are required, at what level, and what happens when they are missing.

Why this exists: no standard was found that lets a merchant state or check these requirements
(research-gap-analysis.md, gap 1; adjacent IETF work such as AIPREF was not fully reviewed,
clm-ati-standards-036), and Mastercard tells merchants not to block agents only because
they lack scheme credentials (clm-ati-payments-045), so each merchant decides alone. The design
copies the staged path that worked for email authentication: publish first, observe in a
report-only mode, then enforce, with stricter rules for higher volume (DMARC `p=none`, Gmail's
5,000-message threshold; clm-ati-history-025 to -027). That analogy is a hypothesis
(clm-ati-history-048), not evidence that agents will follow the same path.

## 2. Conventions

The key words MUST, MUST NOT, REQUIRED, SHALL, SHALL NOT, SHOULD, SHOULD NOT, RECOMMENDED, MAY and
OPTIONAL are to be interpreted as described in BCP 14 (RFC 2119, RFC 8174) when, and only when,
they appear in capitals.

Terms:

- **Action**: what a request would do. Core actions, from least to most consequential: `read`
  (fetch public information), `quote` (price or availability for a specific basket or date),
  `book` (reserve without payment), `order` (create a binding order), `pay` (authorise or capture
  payment). Extension actions start `x-`.
- **Operator**: the party that runs the agent and controls its signing keys. `operator_id` is
  defined in [credential-profiles.md](credential-profiles.md) section 2.3.
- **Principal** (owner): the person or organisation on whose behalf the agent acts.
- **OAL** (operator assurance level, 0 to 3), **IAL** (`ial1` to `ial3`, principal identity
  assurance, named after NIST SP 800-63-4) and **ASL** (assessment level, 0 to 3) are defined in
  [credential-profiles.md](credential-profiles.md) and [assessment-levels.md](assessment-levels.md).

## 3. Publication

### 3.1 Well-known document

The policy document MUST be served at

```
https://<host>/.well-known/agent-acceptance-policy
```

with media type `application/json`, over HTTPS only (RFC 8615 well-known URI; the suffix
`agent-acceptance-policy` would need IANA registration). It MUST validate against
[schemas/acceptance-policy.schema.json](schemas/acceptance-policy.schema.json). The `domain` member
MUST equal the host it is served from, or the registrable domain above it.

The server SHOULD send `Cache-Control: max-age` of at most 86,400 seconds. Consumers MUST NOT use a
copy older than 24 hours or past `expires_at`.

### 3.2 DNS record (optional)

A domain MAY publish a TXT record at `_agent-policy.<host>`:

```
_agent-policy.shop.example. 3600 IN TXT "v=OATP1; u=https://shop.example/.well-known/agent-acceptance-policy; h=3q2-7wQh0b1kq3w3V8YgYkE8Yb8lS8m0gXo5o2b4c0A"
```

Syntax (ABNF, RFC 5234; whitespace around `;` is ignored):

```
record   = version *( ";" tag ) [";"]
version  = "v=OATP1"
tag      = url-tag / hash-tag / ext-tag
url-tag  = "u=" https-uri          ; default: https://<host>/.well-known/agent-acceptance-policy
hash-tag = "h=" 43base64url        ; base64url SHA-256 of the exact policy document bytes
ext-tag  = ALPHA *(ALPHA / DIGIT) "=" *(%x21-3A / %x3C-7E)   ; unknown tags MUST be ignored
```

Rules:

1. `v=OATP1` MUST be the first tag. Records without it MUST be ignored. If more than one record
   starts `v=OATP1`, consumers MUST treat the DNS record as absent.
2. `u` MUST be an `https` URI. It MAY point to another host (for example a platform that hosts
   policies for many shops), but the fetched document's `domain` MUST still match the queried host
   or its registrable domain.
3. If `h` is present, a consumer MUST compute SHA-256 over the fetched document bytes and MUST treat
   the policy as absent on mismatch. `h` means a policy change needs control of both DNS and the web
   server, which protects agents from a policy planted by a web-only compromise that asks for more
   disclosure than the real business wants (threat-model T-07).
4. Lookup order for consumers other than the business itself (agents, third-party verifiers): the
   exact host, then the registrable domain (determined with the Public Suffix List), then the
   well-known URI on the exact host. The first that yields a valid document wins.
5. DNSSEC validation SHOULD be used when available. Without it the record is only as strong as the
   resolver path (threat-model T-11).

### 3.3 Who reads the policy

- **The business's own verifier** reads its local configuration, which SHOULD be the same document.
  It does not need discovery.
- **Agents** read it to learn what to present and, through `disclosure`, the most they may be asked
  to reveal. An agent MUST NOT treat a policy as permission to disclose anything to an origin other
  than the one the policy was fetched for.
- **Third-party verifiers** (CDN, hosting platform) read it to enforce on the business's behalf.

## 4. Document structure

| Member | Req. | Meaning |
|---|---|---|
| `oatp` | yes | `"0.1"`. Consumers MUST reject a document with a version they do not implement. |
| `policy_id` | yes | Opaque id, changed on every edit. Echoed in reports. |
| `domain` | yes | See 3.1. |
| `mode` | yes | `report` or `enforce` (section 5). |
| `issued_at`, `expires_at` | yes | RFC 3339 instants. `expires_at` SHOULD be at most one year after `issued_at`. |
| `signature` | no | Request-signature parameters (section 6.2). Defaults apply when absent. |
| `trust` | no | Trust lists, pinned issuers and deny lists ([federation-and-trust-lists.md](federation-and-trust-lists.md)). |
| `actions` | yes | Map from action to `{requirements, on_fail}` (section 6). |
| `tiers` | no | Stricter rules for high-volume operators (section 6.4). |
| `routes` | no | Informative hints mapping method and path prefix to action (section 6.5). |
| `status` | no | `max_cache_seconds` for status lists and key directories. Default 900. |
| `disclosure` | no | Ceiling on what the site will ask for (section 7). Default: nothing optional. |
| `reporting` | no | Aggregate report destinations (section 8). |
| `contact` | no | `mailto:` or `https:` contact for agent operators. |

Unknown members are not allowed in 0.1 (the schema sets `additionalProperties: false`). Extensions
need a new `oatp` version, so that a policy is never silently weakened by a field a verifier ignores.

## 5. Modes

- **`report`**: the verifier MUST run the full verification procedure and record the outcome, and
  MUST NOT reject, challenge or degrade any request because of an OATP result. Requests that would
  have failed are recorded as `would-reject`. This is the RECOMMENDED starting mode.
- **`enforce`**: each action's `on_fail` applies.

A verifier MUST NOT treat a missing or unreadable policy as `enforce`. A business whose own policy
is unreadable to its own verifier SHOULD keep using the last valid copy and raise an alert.

## 6. Requirements

### 6.1 Requirement fields

Each action rule has a `requirements` object. Every field is optional; an absent field takes the
baseline value from section 6.3 for that action.

| Field | Values (weakest to strictest) | Trust question |
|---|---|---|
| `signature` | `none`, `optional`, `required` | Q6 |
| `operator_assurance` | 0, 1, 2, 3 | Q2 |
| `owner_assurance` | `none`, `ial1`, `ial2`, `ial3` | Q3 |
| `delegation` | `none`, `required` | Q4 |
| `max_amount` | money; lower is stricter | Q4 |
| `assessment_level` | 0, 1, 2, 3 | Q5 |
| `accountability` | `false`, `true` | Q8 |
| `on_status_unavailable` | `accept-and-report`, `reject` | Q7 |

Q1 (who is the agent) and Q7 (credentials valid) are always evaluated for whatever is presented;
they have no separate switch. `signature: none` means the verifier ignores signatures for that
action. `optional` means a valid signature raises the operator assurance to at least 1 but its
absence is not a failure. An **invalid** signature is always a failure (`OATP-SIG-INVALID`), even
when the signature is optional, because a forged signature is evidence of an attack rather than of
an old client.

`owner_assurance` above `none` implies `delegation: required`, because the principal is proved only
through a Delegation Credential. `max_amount` caps the transaction regardless of what the delegation
allows; the verifier MUST compute the amount from the business's own order state, never from a
value the agent supplies.

`on_fail` is one of:

- `allow-and-report`: let the request through and record `would-reject`.
- `challenge`: respond as in [verification-procedure.md](verification-procedure.md) section 6 with
  HTTP 403 and the missing requirements, so a capable agent can retry with more credentials.
- `reject`: respond 403 and do not perform the action.

Default `on_fail`: `allow-and-report` for `read` and `quote`, `challenge` for `book`, `reject` for
`order` and `pay`.

### 6.2 Signature parameters

| Member | Default | Rule |
|---|---|---|
| `tags` | `["web-bot-auth"]` | Accepted RFC 9421 `tag` values. Payment-network tags MAY be added. |
| `algorithms` | `["ed25519"]` | Verifiers MUST support `ed25519`; `ecdsa-p256-sha256` MAY be added. A signature's `alg` parameter, if present, MUST name the algorithm of the key that verifies it. |
| `required_components` | `["@method", "@authority", "@path", "signature-agent"]` | A policy MAY add components but MUST NOT remove any of these four; a policy whose list lacks one is invalid. See below. |
| `max_age_seconds` | 300 | Maximum of `expires - created`, and of `now - created`. |
| `max_skew_seconds` | 30 | Clock tolerance. |

Whatever the policy says, `@method`, `@authority`, `@path` and `signature-agent` are always covered:
without `@authority` a signature made for one shop verifies at another (cross-site replay; the
prototype accepted exactly that before this rule, security review S-4). The verifier MUST
additionally require these components when they apply, and a policy cannot remove them: `@query`
when the request has a query string; `content-digest` (RFC 9530) when it has a body;
`agent-credential` when that header is present. A `nonce` parameter is REQUIRED for every request
whose method is not GET or HEAD, and for every action other than `read` and `quote` (including `x-`
extension actions) whatever the method. The reason: the Web Bot Auth draft adds no nonce rules (clm-ati-standards-004), Cloudflare
does not check nonces (clm-ati-standards-005), and Visa's public sample signs only authority and
path (clm-ati-payments-009). A merchant must not inherit those gaps by default.

### 6.3 Baseline profile

A verifier MUST apply these values for any field a policy leaves out. A conforming verifier SHOULD
ship them as its default policy, in `report` mode.

| Action | signature | operator_assurance | owner_assurance | delegation | assessment_level | accountability | on_status_unavailable |
|---|---|---|---|---|---|---|---|
| read | optional | 0 | none | none | 0 | false | accept-and-report |
| quote | optional | 0 | none | none | 0 | false | accept-and-report |
| book | required | 1 | ial1 | required | 0 | false | accept-and-report |
| order | required | 1 | ial1 | required | 1 | true | reject |
| pay | required | 1 | ial2 | required | 1 | true | reject |

The baseline deliberately needs nothing that costs money for the operator: operator assurance 1
comes from controlling a domain, assessment level 1 is a self-assessment, and a principal can
delegate with a wallet credential they already hold (section 6 of
[credential-profiles.md](credential-profiles.md)). This is the "free, automated path" that
research-gap-analysis.md gap 6 found missing. Businesses MAY raise any value.

Unsigned `read` and `quote` stay allowed, so agents and browsers that do not sign are not shut out.
`book` needs no Operator Credential because nothing is paid and the principal is already verified
through the delegation; `order` and `pay` need a named accountable party.

### 6.4 Volume tiers

`tiers` is a list of `{min_requests_per_day, actions}`. For a signed request, the verifier counts
requests per registrable domain of `operator_id` over a rolling 24 hours (counting per `operator_id`
string would let one host escape a tier by varying the path). Each tier whose threshold the count meets
applies. The effective requirement for each field is the **strictest** of the base rule and every
applying tier: tiers can only raise requirements. How unsigned traffic is counted is left to the
verifier's existing bot management and is out of scope.

### 6.5 Action classification

The verifier MUST classify each request into exactly one action from its own configuration (for
example routes in its web framework). It MUST NOT use any header, parameter or credential supplied by
the agent to decide the action, because an agent could otherwise claim `read` for a payment
(threat-model T-08). Classification MUST use the path as the merchant's router sees it after its own
normalisation (percent-decoding, removal of dot segments, duplicate slashes and `;` parameters, and
case folding where the router is case-insensitive), not the raw request string: a raw prefix match
misses `/checkout//pay`, `/checkout/%70ay` or `/Checkout/PAY` when a framework routes them to the
payment handler (security review S-9). A request the configuration does not classify MUST be treated
as `read` if its method is GET or HEAD and otherwise as the strictest action the policy configures
(`pay` under the baseline), so that a classification miss can only make requirements stricter.
`routes` in the published document only tells agents what to expect.

## 7. Disclosure ceiling

`disclosure` lists the optional claims the site may ask for: operator `legal_name` and
`registration`, and principal `pairwise_id`. Everything not listed is withheld. An agent MUST NOT
disclose selectively disclosable claims beyond this list to this site, even if a later challenge
asks for more. A site that genuinely needs more must change its published policy, which is visible
to everyone and, if `h` is used, needs DNS control. See [privacy.md](privacy.md).

## 8. Reporting

Reports are aggregate counts in the format of
[schemas/aggregate-report.schema.json](schemas/aggregate-report.schema.json), modelled on DMARC
aggregate reports (RFC 9990, per clm-ati-history-025).

- `reporting.rua`: HTTPS endpoints where verifiers acting for this business (a CDN, a hosting
  platform) send reports about this domain. Reports are sent by HTTPS POST, `application/json`,
  at most once per `interval_seconds` (default 86,400).
- `reporting.send_to_operators`: if `true`, the verifier SHOULD also send each operator a report of
  that operator's rows only, to the `report_uri` in the operator's Operator Credential. This is the
  feedback loop that made DMARC useful to senders: operators learn why their agents fail.
- Reports MUST contain only counts per (`operator_id`, `agent_id`, action, mode, result) plus error
  code counts and observed levels. They MUST NOT contain URLs, IP addresses, nonces, credential
  identifiers (`jti`, status index), pairwise ids, or timestamps finer than the period.
- Rows with a `count` below 5 MUST be folded into one row with `operator_id: "other"` before a
  report leaves the business's own systems.
- A report recipient MUST authenticate the sender before trusting it. In 0.1 the sender signs the
  POST with RFC 9421 using a key in its own key directory; recipients MAY ignore unsigned reports.

## 9. Example

A small shop starting in report mode. Full file:
[examples/acceptance-policy.small-shop.json](examples/acceptance-policy.small-shop.json).

```json
{
  "oatp": "0.1",
  "policy_id": "shop-2026-11-30-1",
  "domain": "shop.example",
  "mode": "report",
  "issued_at": "2026-11-30T00:00:00Z",
  "expires_at": "2027-02-28T00:00:00Z",
  "actions": {
    "read":  { "requirements": { "signature": "optional" }, "on_fail": "allow-and-report" },
    "order": { "requirements": { "signature": "required", "operator_assurance": 1, "owner_assurance": "ial1",
               "delegation": "required", "assessment_level": 1, "accountability": true,
               "max_amount": { "currency": "GBP", "value": "500" }, "on_status_unavailable": "reject" },
               "on_fail": "reject" },
    "pay":   { "requirements": { "signature": "required", "owner_assurance": "ial2", "delegation": "required",
               "assessment_level": 1, "max_amount": { "currency": "GBP", "value": "250" } },
               "on_fail": "reject" }
  },
  "tiers": [ { "min_requests_per_day": 5000,
               "actions": { "read": { "requirements": { "signature": "required", "operator_assurance": 1 },
                                      "on_fail": "challenge" } } } ],
  "reporting": { "rua": ["https://shop.example/oatp/reports"], "send_to_operators": true }
}
```

Reading of this example: anyone may browse; an operator sending more than 5,000 requests a day must
sign; an order needs a signed agent, a delegation from a principal verified at `ial1` or better, a
self-assessment at least, a named accountable party and live status checks; payments need `ial2`
and are capped at £250 per transaction even if the delegation allows more. In `report` mode none of
this blocks anything yet.

A larger merchant would typically raise `pay` to `operator_assurance: 2` and `assessment_level: 2`,
list two independent trust lists with `min_lists: 2`, and switch to `enforce` once reports show few
`would-reject` rows from operators it wants to keep.

## 10. Relationship to existing mechanisms

- **robots.txt** says which paths automated clients may fetch; this policy says what they must prove
  for which action. Both can coexist; neither overrides the other.
- **Cloudflare Verified Bots, card-network directories**: these already use RFC 9421 and key
  directories, so their signed requests pass OATP signature checks unchanged (operator assurance 1
  from the directory origin). A verifier MAY, by local configuration, map "key found in network X's
  directory" to operator assurance 2. That is a business decision, not a protocol equivalence:
  network certification criteria are not public (clm-ati-payments-015).
- **Payment-network rules** still apply to card payments. Nothing here replaces scheme
  authentication or liability rules.
