# 0002. `docs/` is generated GitHub Pages output

- Status: accepted
- Date: 2026-11-30

## Context

The website must show the same content as the repository: the paper, the evidence registry and the
company assessments. Hand-edited HTML drifts from the Markdown and JSON it is meant to present.
GitHub Pages can publish from the `docs/` folder of a branch without any build service.

## Decision

- `docs/` is the GitHub Pages source and is **generated** by `npm run site`
  (`scripts/build-site.mjs`), which deletes and rewrites the whole folder. Nobody edits it by hand.
- Templates, styles and browser scripts live in `site-src/`; content comes from the repository's
  Markdown and `datasets/`.
- Every page renders even when its source file does not exist yet, showing "In preparation".
- The site makes no external requests: no CDNs, web fonts or analytics. Raw HTML in Markdown is shown
  as text, not injected.
- For agents, the build also writes JSON-LD on every page, `llms.txt`, `llms-full.txt`, `sitemap.xml`,
  `robots.txt`, copies of every dataset under `data/` with an index, and an RFC 9727 API catalogue at
  `.well-known/api-catalog`.
- CI checks that the site builds. Regenerated `docs/` is committed with the change that caused it.

## Consequences

- Diffs to `docs/` are noise in reviews; reviewers read the source change and trust the generator.
- A future move to a Pages deployment workflow (building in Actions instead of committing `docs/`)
  would remove that noise. It is not done yet because publishing from `docs/` needs no extra
  permissions.
