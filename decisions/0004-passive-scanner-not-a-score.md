# 0004. The scanner is passive and reports observations, not a score

- Status: accepted
- Date: 2026-11-30

## Context

A tool that crawls businesses' websites and prints a number invites misuse: league tables of named
companies, "your site scored 23" sales pitches, and pressure to scan aggressively. It would also present
inference from public pages as if it measured what a business can actually do with agents. The project
is affiliated with a company that sells websites, which makes a scoring tool a particular
conflict-of-interest risk.

## Decision

- The scanner is **passive**: it reads only public pages and machine-readable files that a normal visitor
  could, identifies itself honestly in its User-Agent, respects `robots.txt`, rate-limits itself per host,
  and never logs in, submits forms, bypasses bot protection or transacts.
- It reports **observations with evidence** (what was found, where, when). Any summary figure is a
  passive indicator (the weighted share of passive signals observed), labelled in the output as not an
  Agent Readiness Index score, and the scanner never ranks companies. "Not found" is reported as not
  observed, never as absent.
- Agent Readiness Index scores are produced separately, by people, from evidence-backed capability
  assessments under a published, versioned method, with unknowns shown as unknown.

## Consequences

- The scanner is less eye-catching than a score, and some capabilities (partner APIs, pilots) can never be
  observed passively. That is stated in its output.
- Scores remain reviewable: every point traces to a cited source in the registry.
