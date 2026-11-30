# Changelog

All notable changes to this project are recorded here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Software follows
[Semantic Versioning](https://semver.org/spec/v2.0.0.html); research outputs use vMAJOR.MINOR
(see [GOVERNANCE.md](GOVERNANCE.md)).

## Unreleased

### Added

- Dataset schemas (`datasets/schema/`) and a zero-dependency validator with cross-file checks
  (`npm run validate`).
- Generated bibliography and merged evidence registry (`npm run refs`).
- Static website generator for GitHub Pages, with JSON-LD, `llms.txt`, a data index and an API
  catalogue (`npm run site`); PDF build of the working paper (`npm run pdf`); link checker
  (`npm run links`).
- Continuous integration, issue forms, pull request template and Dependabot configuration.
- Contributing guide, Code of Conduct, security policy, governance, citation metadata and decision
  records 0001 to 0005.

### Security

- The site build validates the datasets before writing anything, puts only `http:`/`https:` dataset
  URLs into links, rejects unsafe company slugs, and wipes only `docs/` or an empty (or previously
  built) folder outside the repository.
- CI checks on Node 20 and 22 that the committed `docs/`, evidence registry and bibliography match a
  fresh build; actions are pinned to commit SHAs.

### Changed

- The validator requires verified claims to cite enough verified sources (one, or two distinct URLs
  for `verified-multiple`), and a source for every capability status except `unknown`, `not-found`
  and `not-applicable`.

## 0.1.0 - not yet released

### Added

- First public working draft. Placeholder: this entry gets its date and release links when 0.1.0 is
  tagged.
