# AGENTS.md — instructions for AI agents working on this repository

This repository is an open research project. Humans and AI agents both contribute. Every agent
(Claude, Codex, Gemini, Copilot, open-source agents) must follow these rules. They exist so the
research stays credible over many years and many contributors.

## 1. Research integrity (non-negotiable)

1. **Never fabricate** a reference, quotation, statistic, date, URL, company capability or
   experimental result. If you cannot verify something, record it as `unverified` or leave it out.
2. **Fetch before you cite.** A source may be marked `"verified": true` only if you (or the tool
   you ran) retrieved the page in this session and it supports the claim. Search-result snippets
   alone are not verification.
3. **Prefer primary sources**: official documentation, specifications, company announcements,
   regulator publications, peer-reviewed or preprint papers. News and community posts are
   secondary and are labelled as such.
4. **Separate facts, company claims, opinions, hypotheses, predictions and anecdotes.** A company
   announcing a capability is a `company-claim`, not proof it works in production.
5. **Distinguish capability status**: public production / restricted partnership / pilot or beta /
   announced / not found / not applicable / unknown. "Not found" is not the same as "does not exist".
6. **Record contradicting evidence.** Evidence against the central hypothesis is as valuable as
   evidence for it.
7. **Quote sparingly.** Quotes of more than ~25 words from copyrighted sources are not allowed;
   paraphrase and cite.
8. **Privacy**: no personal data about private individuals (Reddit/HN usernames are not needed —
   cite the thread URL). No credentials, tokens, internal paths or confidential company information.
9. **British English**, GBP where money is discussed (state the conversion date if converting).
10. **Conflict of interest**: the project is affiliated with Codemind Ltd, which sells websites
    (InstaWebsite) to UK small businesses. Never turn research text into marketing. Never name
    Codemind or InstaWebsite customers.

## 2. Safety rules for experiments and software

- Do not bypass access controls, CAPTCHAs, bot protection, paywalls or rate limits.
- Respect `robots.txt` for every automated fetch. Identify the scanner honestly in its User-Agent.
- Do not create accounts on third-party services, submit real orders, or spend money.
- Transaction experiments run only against the reference implementation in this repo or official
  public sandboxes that need no account.
- No unattended paid API usage. No unattended external publishing (social posts, emails, packages).

## 3. Data formats (the contract between contributors)

All machine-readable data lives in `datasets/` and is validated by `npm run validate`
(`tests/validate-datasets.mjs`) against the schemas in `datasets/schema/`.

### 3.1 Evidence registry — `datasets/evidence/<topic-slug>.json`

One file per research topic:

```json
{
  "topic": "protocols",
  "title": "Agent protocols and standards",
  "as_of": "2026-11-30",
  "sources": [
    {
      "id": "src-mcp-spec-2025-11-25",
      "title": "Model Context Protocol Specification (2025-11-25)",
      "url": "https://modelcontextprotocol.io/specification/2025-11-25",
      "publisher": "Model Context Protocol project",
      "author": null,
      "published": "2025-11-25",
      "accessed": "2026-11-30",
      "source_type": "standard",
      "verified": true
    }
  ],
  "claims": [
    {
      "id": "clm-protocols-001",
      "statement": "One sentence, specific and checkable.",
      "classification": "fact",
      "status": "verified-single",
      "sources": ["src-mcp-spec-2025-11-25"],
      "notes": "Optional nuance, caveats, contradicting evidence.",
      "as_of": "2026-11-30"
    }
  ]
}
```

- `id` values are globally unique across all files. Source ids start `src-`, claim ids `clm-<topic>-NNN`.
- `published`: `YYYY-MM-DD`, `YYYY-MM`, `YYYY` or `"unknown"`. `accessed`: `YYYY-MM-DD`.
- `source_type`: `standard | primary-official | primary-docs | academic | regulatory | industry-report | news | community | legal-filing | dataset`.
- `classification`: `fact | company-claim | reported-claim | opinion | hypothesis | prediction | anecdote`.
- `status`: `verified-multiple` (two or more independent sources agree) | `verified-single` |
  `company-claim` (only the company itself says so) | `anecdotal` | `unverified` | `contradicted` | `disputed`.

### 3.2 Company capability dataset — `datasets/companies/<company-slug>.json`

```json
{
  "company": "Example Ltd",
  "slug": "example",
  "domain": "example.co.uk",
  "region": "UK",
  "sector": "grocery-retail",
  "profile": "retailer",
  "as_of": "2026-11-30",
  "capabilities": {
    "agent_product_discovery": { "status": "unknown", "summary": "", "sources": [] }
  },
  "notes": ""
}
```

`profile`: `retailer | marketplace | local-business | service-provider | platform | payments | ai-platform`.
Capability keys (all required; use status `unknown` when not researched):
`agent_product_discovery, authorised_browser_automation, public_api, partner_api,
realtime_price_stock, agent_identity_verification, delegated_authentication, automated_checkout,
agent_payments, listing_management, order_tracking, returns_refunds_support, published_agent_policy`.

Capability `status`: `public-production | restricted-partnership | pilot-beta | announced |
not-found | blocked | not-applicable | unknown`. `blocked` means the company publicly restricts
third-party agents (terms, robots.txt or enforcement), with a source.

### 3.3 Experiment logs — `benchmarks/<experiment-id>/`

Each experiment has a `README.md` (protocol, task definitions, reproduction steps), raw results
(`results.jsonl`, one JSON object per trial) and a `summary.json`. Every trial records: timestamp
(UTC ISO 8601), agent and model/version, target, access method, permissions, task id, outcome
(`success | partial | failure | not-attempted`), failure reason, duration, cost, evidence path.

### 3.4 Bibliography

`research/references.bib` is **generated** from the evidence registry by `npm run refs`. Do not
edit it by hand; edit the registry.

## 4. Repository map

| Path | Contents |
|---|---|
| `research/` | Working paper and its parts (Markdown is canonical) |
| `evidence/` | Narrative evidence notes by type; each links to registry ids |
| `datasets/` | Evidence registry, company capabilities, scan results, schemas |
| `agent-readiness-index/` | ARI methodology, scoring rules, profiles, version history |
| `protocols/` | Protocol and standards comparison |
| `diagrams/` | SVG figures used by the working paper (each with a title, long description and source) |
| `scanner/` | `ari-scan` CLI and local web UI (Node.js, no runtime dependencies) |
| `reference-implementation/` | Example agent-ready small business (Node.js, no runtime dependencies) |
| `benchmarks/` | Experiment protocols and results |
| `predictions/` | Adoption scenarios with stated assumptions |
| `publications/` | Drafts for other channels (not published without approval) |
| `docs/` | GitHub Pages website, **generated** by `npm run site`; do not hand-edit |
| `decisions/` | Architecture and methodology decision records (ADRs) |
| `agent-trust-infrastructure/` | Companion study on agent identity and trust; its registry files in `sources/` are canonical and copied to `datasets/evidence/ati-*.json` |
| `tests/` | Dataset validation and repository checks |

## 5. Workflow for agents

1. Read this file and `CONTRIBUTING.md`.
2. Make the smallest change that does the job; keep evidence and prose in sync.
3. Run `npm test` (scanner, reference implementation, dataset validation) before committing.
4. Update `CHANGELOG.md` under `Unreleased`.
5. Disclose AI assistance in the pull request description.
