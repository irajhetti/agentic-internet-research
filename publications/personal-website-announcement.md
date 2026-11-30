# I tested a claim my own industry likes to make, and the evidence did not back it

> **DRAFT — not published, needs owner approval.** For the author's personal website. Written in the
> author's voice; check every sentence is something you are happy to say as yourself before posting.

*Iraj Hettiarachchige, 30 November 2026*

Over the past year I have heard the same warning many times: open your business to AI agents, or
become invisible. Agents will search, compare and buy for people, and businesses they cannot use will
be passed over. I run Codemind Ltd, which sells websites to UK small businesses through InstaWebsite,
and I build a governed AI agent platform for that business. So I have a stake in the warning being
true. That is the reason I wanted to test it properly rather than repeat it.

The result is a working paper, published openly with all its data and code:

- Paper: <https://irajhetti.github.io/agentic-internet-research/paper/>
- Repository: <https://github.com/irajhetti/agentic-internet-research>

It is a working paper, version 0.1. It has not been peer-reviewed.

## What I did

I treated the title, "Open Your Business to AI Agents or Risk Becoming Invisible", as a hypothesis
and split it in two. The descriptive half says agents are becoming a channel through which people
find and buy. The causal half says businesses that agents cannot use lose visibility.

The project collected 1,202 source records and 1,249 classified claims on one day, 30 November 2026.
Every claim is labelled as a fact, a company claim, an anecdote and so on, and graded by how well it
is supported. On top of that there are capability files for 37 companies, a draft Agent Readiness
Index, three small experiments and some adoption scenarios to 2035.

## What I found

As worded, the title is not supported.

The descriptive half holds up. AI is already taking clicks from websites: in Pew's US panel, people
clicked a normal search result on 8% of Google visits with an AI summary, against 15% without
[clm-economics-034]. Platforms are connecting businesses to agents by default, and large retailers
clearly think agent access is worth controlling.

The causal half is untested. I could not find any data, anywhere, linking a business's agent
capabilities to its traffic or sales. Some of the most visible businesses in the UK turned away my
honestly identified scanner: 14 of 50 well-known sites refused it at robots.txt, and 10 of the 36
homepages it asked for refused, challenged or timed out. Those businesses are plainly not invisible.

Agent buying is still small. About 0.3-1.7% of orders arrive by a click from an AI assistant
[clm-economics-013] [clm-gap-uk-demand-economics-018], OpenAI wound down its first in-chat checkout in
March 2026 [clm-protocols-021], and none of the in-chat checkout routes for ChatGPT, Copilot or Google
that we checked was open to a seller that sells only in the UK [clm-gap-uk-smb-channels-059].

What the evidence does support is narrower. If your information is missing, wrong or hard to read in
the places assistants look (search results, Google Business Profile, marketplaces, booking platforms
and your own pages), you are at a disadvantage when people ask an assistant. For a small UK business
most of the fix is free.

## Why I am saying this when it does not help my business

I would rather know. If I tell small business owners they need to buy "agent-ready" features, I want
evidence that those features bring them customers. Right now that evidence does not exist. The paper
says so, and it also points out that InstaWebsite's own "Agent-Ready Websites" page makes a claim the
project could not verify on our own site [clm-uk-smb-054].

I have tried to limit the effect of my interest. The two affiliated companies are kept out of the
paper's rankings and experiment headlines, evidence against the hypothesis gets the same space as
evidence for it, and no customer is named. That reduces the risk but does not remove it.

## How it was made

Most of the work was done by Claude agents that I directed: fetching and recording sources, writing
the scanner and the sandbox, running the experiments and drafting the paper. Four AI-assisted reviewers
then checked the draft and every finding is published with the response. No person has checked every
claim against its source yet, and no independent person has reviewed the paper. I would like both to
happen.

## What I would like from you

Tell me where it is wrong. Corrections, missing evidence, replications and reviews are all welcome,
especially from people with no connection to my company. The repository has issue forms for each, and
the roadmap lists what is unfinished:
<https://github.com/irajhetti/agentic-internet-research/blob/main/ROADMAP.md>.
