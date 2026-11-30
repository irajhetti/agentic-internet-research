# 0001. Zero-runtime-dependency Node.js

- Status: accepted
- Date: 2026-11-30

## Context

The project ships software that other people will run to check claims: a scanner, a reference
implementation and dataset tooling. Research software tends to rot when its dependency tree breaks, and
every third-party package is supply-chain risk for something that fetches other people's websites and
handles mock payments. Reviewers should be able to read all of the code that runs.

## Decision

- Node.js 20 or later, ES modules.
- **No runtime dependencies.** Use the standard library: `node:http`, `node:crypto`, global `fetch`,
  `node:test`.
- Development-only dependencies are allowed when they replace a large amount of code that does not run
  in the shipped tools, are pinned to an exact version, and are recorded here. Currently: `marked`
  (Markdown to HTML for the website build).
- Tests use `node:test` and never touch the network; they start local fixture servers on `127.0.0.1`
  with ephemeral ports.

## Consequences

- Some things take more code than with a library (a JSON Schema subset in the validator, a robots.txt
  parser in the link checker). That code is small and tested.
- `npm ci` installs one package; the tools run on a fresh Node.js install.
- Adding a runtime dependency needs a new decision record.
