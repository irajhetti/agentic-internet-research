# Reddit post

> **DRAFT — not published, needs owner approval.** Post from the author's own account, once per
> subreddit at most, and only where the subreddit's rules allow it. Stay in the thread to answer
> questions. Do not ask anyone to upvote.

## Suggested subreddits and their self-promotion rules

Reddit refused automated fetches on 30 November 2026, so **none of the rules below were verified**.
The notes are from general knowledge and may be out of date. Read each subreddit's sidebar and rules
page yourself before posting, and message the moderators first where there is any doubt.

| Subreddit | Why it fits | Rules to check before posting (unverified) |
|---|---|---|
| r/MachineLearning | Research on agents and benchmarks | Usually requires a title tag such as `[R]` (research) or `[P]` (project); self-promotion is restricted and low-effort posts are removed. The `[R]` tag may be expected to mean a paper; say plainly that this is a working paper, not peer-reviewed |
| r/AI_Agents | Directly on topic | Check whether project links are allowed outside a weekly or pinned thread |
| r/ecommerce | Agent checkout and marketplaces | Commonly bans self-promotion and links to your own business; a research summary without the company name in the post may be acceptable, but ask the moderators |
| r/smallbusiness | The small-business guidance | Strict about promotion. Post the free checklist as text in the post, link only to the research, and do not mention InstaWebsite beyond the disclosure |
| r/UKBusiness (check it is active first) | UK focus | Many UK subreddits do not allow business or research promotion at all; check before posting and skip if unclear |
| r/webdev | The scanner and sandbox | Self-promotion is often limited to a weekly "Showoff Saturday"; post only on that day if so |

Reddit's own site-wide guidance on spam and self-promotion also applies; check it at
<https://support.reddithelp.com/> before posting.

## Title options

1. I tested "open your business to AI agents or become invisible". As worded, the evidence did not support it. Open data, criticism welcome
2. [R] Working paper: do businesses that block AI agents become invisible? 1,249 classified claims, 3 small experiments, no outcome data either way
3. An honestly identified scanner was turned away by 14 of 50 big UK sites at robots.txt. Notes from an open study of AI agents and business readiness

## Post body

I run a small company in the UK (Codemind Ltd) that sells websites to small businesses. There is a
popular line going round that businesses must "open up to AI agents or become invisible". That would
be good for my business if it were true, which is exactly why I wanted to test it properly. The result
is an open working paper. It is not peer-reviewed, and I am posting it here because I want it picked
apart.

**What is in it**

- An evidence registry of 1,202 source records and 1,249 claims, each labelled as fact, company
  claim, anecdote and so on, and graded by strength
- Capability files for 37 companies and a draft "Agent Readiness Index"
- Three small experiments: a passive scan of 65 sites, scripted agents against a sandbox shop, and a
  language-model agent trying 50 basic shopping tasks on ten large UK retailers
- Scenarios to 2035, with the arithmetic shown

**What it found (as of 30 November 2026)**

- As worded, the claim is not supported. The descriptive half holds (people are using assistants to
  find businesses, and AI summaries cut clicks to websites). The causal half, that businesses which do
  not open up lose demand, is untested. I could not find outcome data either way.
- 14 of 50 well-known sites turned away an honestly identified scanner at robots.txt, and 10 of the
  36 homepages it asked for refused, challenged or timed out. Those are some of the most visible
  businesses in the country.
- The language-model agent completed 9 of 50 tasks, failing mostly at blocks. It was a pilot and it
  graded itself.
- In-chat checkout was wound down once by OpenAI and the routes I checked were closed to UK-only
  sellers.
- For small UK businesses the practical risk looks like wrong or missing information in listings and
  platforms, and most of the fix is free.

**Where I think it is weakest**

- No outcome data, so it cannot test its own title
- Everything is from one day
- AI agents did most of the collection and drafting under my direction; no person has checked every
  claim, and the internal review was also AI-assisted
- The readiness index weights were set after I had seen my own companies' scores (they are kept out of
  the rankings for that reason)
- English and US-heavy sources

**What I would like from you**

Tell me what is wrong: bad sources, misread evidence, flawed experiments, things I have missed. If you
know of any data linking agent access to real sales or bookings, that is the thing the study most
needs.

- Paper: https://irajhetti.github.io/agentic-internet-research/paper/
- Code and data: https://github.com/irajhetti/agentic-internet-research

Disclosure: my company sells websites to UK small businesses. Text and data are CC BY 4.0, code is
Apache-2.0.
