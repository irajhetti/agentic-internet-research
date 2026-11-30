# Publications

Drafts for channels outside this repository. **Every file here is a DRAFT — not published, needs owner
approval.** Nothing in this folder is posted, sent or submitted by an agent or a workflow (see
[AGENTS.md](../AGENTS.md), section 2: no unattended external publishing).

All drafts are based on the working paper v0.1 of 30 November 2026
([research/working-paper.md](../research/working-paper.md)) and link to the repository
(<https://github.com/irajhetti/agentic-internet-research>) and the site
(<https://irajhetti.github.io/agentic-internet-research/>).

## Index

| File | Channel | Audience | Status |
|---|---|---|---|
| [personal-website-announcement.md](personal-website-announcement.md) | Author's personal website | General, first person | Draft |
| [codemind-technical-article.md](codemind-technical-article.md) | Codemind Ltd blog or engineering notes | Developers | Draft |
| [instawebsite-small-business-guide.md](instawebsite-small-business-guide.md) | InstaWebsite blog or help pages | UK small business owners | Draft, blocked on checklist item 9 |
| [linkedin-announcement.md](linkedin-announcement.md) | LinkedIn, author's account | Professional network | Draft (1,233 characters) |
| [reddit-post.md](reddit-post.md) | Reddit, selected subreddits | Practitioners, sceptics | Draft; subreddit rules unverified |
| [hacker-news-post.md](hacker-news-post.md) | Hacker News | Developers, sceptics | Draft |
| [issues-to-create.json](issues-to-create.json) | GitHub issues for this repository | Contributors | 20 issues, not yet created |
| `working-paper.pdf` | Release asset | Readers | Built by `npm run pdf`; not yet built |

## Approval checklist

Tick every item before anything here is published. The owner signs off; an agent may prepare but
not tick these.

1. [ ] **Paper first.** The release is tagged and the paper page, PDF and site are live at the URLs
   the drafts use. Every number in a draft matches the published paper (re-check after any revision).
2. [ ] **Working-paper status.** Each draft says it is a working paper and not peer-reviewed.
3. [ ] **Conflict of interest.** Each draft discloses that Codemind Ltd sells websites to UK small
   businesses (InstaWebsite). The open disclosure items in the paper (author's role and shareholding,
   who paid for the work, intended commercial use of the reference implementation or the ARI) are
   either stated in the paper or acknowledged as open.
4. [ ] **No marketing.** No call to action, pricing, product link or promotion of Codemind or
   InstaWebsite products; affiliated ARI self-assessments are not quoted anywhere.
5. [ ] **No customers named.** No Codemind or InstaWebsite customer appears, directly or by
   description.
6. [ ] **Claims traceable.** Every factual statement is in the paper or cites a registry claim id;
   nothing new was introduced. Claim ids in square brackets resolve in the evidence library.
7. [ ] **Evidence against given equal weight.** The verdict (not supported as worded; descriptive half
   supported; causal half untested) is stated, not softened.
8. [ ] **AI disclosure.** Each draft that describes the work says AI agents did most of it under the
   author's direction.
9. [ ] **InstaWebsite's own page.** Before the small-business guide appears on InstaWebsite, the
   "Agent-Ready Websites" page's claim of machine-readable, API-ready booking endpoints is either made
   true and verifiable on instawebsite.co.uk or corrected [clm-uk-smb-054]. Publishing the guide next
   to an unverified claim would contradict it.
10. [ ] **Voice and language.** British English, GBP, plain human voice; no hype and no "it's not X,
    it's Y" constructions. Read each draft aloud once.
11. [ ] **Personal details.** The personal-website draft says nothing about the author beyond what the
    author confirms (founder of Codemind Ltd; builds a governed AI agent platform for the web business).
12. [ ] **Channel rules.** Reddit: each subreddit's current rules read by the owner (they could not be
    fetched automatically) and moderators asked where unclear. Hacker News: one submission only, the
    right type (ordinary for the paper, Show HN only for runnable tools), no vote requests.
13. [ ] **Issues.** `issues-to-create.json` reviewed; labels exist in the repository; issues created
    by the owner (for example with `gh issue create`), not by an unattended script.
14. [ ] **Availability to respond.** The author can answer comments for the first day after each post.

## Suggested order

1. Tag the release and enable Zenodo (see [ROADMAP.md](../ROADMAP.md)).
2. Create the GitHub issues, so readers arriving from posts can see what is open.
3. Personal website, then LinkedIn linking to it.
4. Hacker News and Reddit, a few days apart, when the author is free to reply.
5. Codemind technical article.
6. InstaWebsite guide, only after checklist item 9.
