# Hacker News post

> **DRAFT — not published, needs owner approval.** Submit once, from the author's own account. Do not
> ask anyone to upvote or comment; Hacker News forbids it. Be in the thread for the first few hours to
> answer questions and take criticism.

## Which kind of submission

Checked against Hacker News's own pages on 30 November 2026
(<https://news.ycombinator.com/showhn.html>, <https://news.ycombinator.com/newsguidelines.html>):

- **Show HN is for things people can run or try**, without signing up. Blog posts and other reading
  material do not qualify and should be ordinary submissions. So the paper itself should be a normal
  submission, and a Show HN, if used, should point at the scanner or the sandbox, which run locally
  with no account.
- Show HN also excludes "quickly generated one-off projects". This project was largely built by AI
  agents in a short time. Say so plainly in the first comment and let readers judge; do not use Show
  HN at all if that feels like a stretch.
- Titles: no uppercase for emphasis, no exclamation marks, no editorialising, and use the original
  title unless it is misleading or linkbait. The paper's title is a hypothesis the paper does not
  support, so using it bare would mislead. The options below describe what the work found instead.
- Self-promotion is acceptable in moderation; the site should not be used primarily for promotion.

Submit **one** of these, not both.

## Title options

**Ordinary submission (link to the paper page):**

1. Testing "open your business to AI agents or become invisible"
2. Do businesses that block AI agents become invisible? An open working paper
3. Working paper: AI agents, business readiness and a claim that did not hold up

**Show HN (link to the repository, pointing at the scanner):**

4. Show HN: ari-scan, a passive scanner that shows what an honest AI agent sees on a site
5. Show HN: An open sandbox shop for testing AI shopping agents with delegated OAuth
6. Show HN: Open data and tools for testing whether businesses need to be "agent-ready"

URL for 1-3: https://irajhetti.github.io/agentic-internet-research/paper/
URL for 4-6: https://github.com/irajhetti/agentic-internet-research

## First comment (post straight after submitting)

Author here. I run a small UK company (Codemind Ltd) that sells websites to small businesses, so I
have an interest in the claim that businesses must "open up to AI agents or become invisible". I tried
to test it rather than repeat it. This is a working paper, v0.1, not peer-reviewed.

Short version: as worded, the evidence does not support it. People are clearly using assistants to
find businesses, and AI summaries cut clicks to websites (Pew: 8% of visits with a summary led to a
click on a result, against 15% without). But I found no data linking a business's agent capabilities
to its traffic or sales, in either direction, so the causal half is untested rather than refuted.

Some numbers from the experiments, all from one day (30 November 2026):

- A plain-HTTP scanner that identified itself honestly and obeyed robots.txt was turned away at
  robots.txt by 14 of 50 well-known business sites; 10 of the 36 homepages it then requested refused,
  challenged or timed out. None of 63 non-affiliated sites served a UCP profile, A2A agent card, MCP
  descriptor or openapi.json at the paths checked.
- A language-model agent limited to honest GETs completed 9 of 50 basic shopping tasks on ten large UK
  retailers, mostly failing at blocks. It is a pilot, and the agent graded itself.
- In a sandbox, scripted agents read products equally well through HTML and an API. Delegated OAuth
  with server-side checks enforced spending limits and revocation; a shared-session agent did not. That
  comparison changed two variables at once, and two of the failures are bugs in my sandbox's HTML
  path, which the paper says.

Things I would most like criticised: the readiness index weights (set after I had seen my own
companies' scores, which is why those are kept out of the rankings), the scenario growth rates (they
are judgements), and the coding of company capabilities. Also, most of the collection, code and
drafting was done by Claude agents under my direction. Every claim has a source and a status, there
is a validator, and the internal review is published, but no person has checked every claim yet.

If anyone has outcome data on sales or bookings that arrive through agents, that is the missing piece.
