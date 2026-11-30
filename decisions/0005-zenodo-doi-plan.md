# 0005. Zenodo DOIs for releases

- Status: proposed (needs the repository owner to act)
- Date: 2026-11-30

## Context

Researchers cite stable identifiers, not Git branches. Zenodo (operated by CERN) archives GitHub
releases and gives each one a DOI, free of charge. This was checked against Zenodo's documentation on
2026-11-30:

- [Enable a repository](https://help.zenodo.org/docs/github/enable-repository/): with a GitHub account
  linked to Zenodo, open the profile menu, choose *GitHub*, click *Sync now*, and toggle the repository
  on. After that, new releases are ingested and archived automatically.
- [Archive a release from GitHub](https://help.zenodo.org/docs/github/archive-software/github-upload/):
  create a release on GitHub, wait for Zenodo to process it, then follow the record DOI.
- [Zenodo JSON file](https://help.zenodo.org/docs/github/describe-software/zenodo-json/) and
  [CITATION.cff file](https://help.zenodo.org/docs/github/describe-software/citation-file/): if both
  files exist, Zenodo uses only `.zenodo.json` and ignores `CITATION.cff` for archiving. GitHub still
  uses `CITATION.cff` for its "Cite this repository" button.
- [Versioning FAQ](https://zenodo.org/help/versioning): each release gets a **version
  DOI**; all versions share one **concept DOI**, which resolves to the latest version. Zenodo recommends
  citing the version DOI for reproducibility and the concept DOI when citing the evolving work in
  general.

## Decision

1. Keep `.zenodo.json` (authoritative metadata for Zenodo: working paper, CC BY 4.0, creator and
   affiliation) and `CITATION.cff` (for GitHub) in step. Both list the same title, author, version and
   date.
2. The **repository owner** logs in to Zenodo with GitHub and toggles this repository on. This is
   deliberately manual: it needs the owner's own account and consent, and no agent or workflow does it.
3. From then on, each GitHub release (tag `vX.Y.Z`, see GOVERNANCE.md) is archived with a version DOI.
4. After the first archived release, add the concept DOI to `CITATION.cff` (`doi:`), `README.md`, the
   website's citation block and the changelog, and cite version DOIs in errata.

## Consequences

- Until the owner enables the integration, releases have no DOI and the site cites the URL and version.
- Zenodo records are permanent: a release cannot be deleted once archived, so releases are cut
  deliberately, after `npm test` and `npm run site` pass.
- Bump `version` and `date-released` / `publication_date` in both metadata files before each release.
