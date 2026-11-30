# Request for comments: open trust infrastructure for human-authorised AI agents

**Status: Draft 0.1 — for discussion.** Opened 30 November 2026 (draft, not yet announced). Comments
are welcome at any time; the first round will be summarised at the end of February 2027.

## What we are asking about

AI agents now browse, book and pay for people and businesses. A website or merchant that receives a
request from an agent it has never seen has to decide whether to serve it. We have tried to break that
decision into eight questions:

1. Who is this agent?
2. Who operates it?
3. Is the owner (the person or business it acts for) verified?
4. What authority was delegated to it?
5. Has it been security-assessed?
6. Is the request cryptographically genuine?
7. Are its credentials still valid?
8. Who is accountable if it goes wrong?

We reviewed 75 projects, standards and programmes, studied how the Web PKI, email authentication and
card payments answered similar questions, and built a synthetic prototype. Our tentative conclusions
are in the working paper, [research-paper.md](../research-paper.md):

- Request signing has largely converged on RFC 9421 HTTP Message Signatures, through IETF Web Bot Auth
  and the card-network programmes. A new signing or identity protocol is not needed.
- Every live verifier of agent identity we found relies on one operator's registry or review.
- None of the 75 entries answers "has this agent been security-assessed?", and none publishes
  accountability terms a merchant could rely on across parties.
- We found no standard that lets a merchant say which agent signals it requires for which action.
- In a synthetic test, composing existing standards with a merchant acceptance policy, four small
  credential profiles and competing trust lists answered all eight questions for an unknown platform
  agent. A self-hosted agent on the free path stopped one requirement short of payment.

The draft profiles are called Open Agent Trust Profiles (OATP) 0.1
([specification](../specification/README.md)). They are provisional, unregistered and meant to be
contributed to existing standards venues, not to become a new standard of their own.

**We may be wrong about any of this.** The review is a one-day snapshot, some vendors could not be
researched, both reviews so far were internal, and the prototype is synthetic. Evidence that a gap is
already filled, or that the whole approach is unnecessary, is as useful to us as support.

## Who we would like to hear from

### Independent researchers

1. Which projects, standards or papers did we miss? The list of what we could not reach is in
   [competitive-landscape.md](../competitive-landscape.md) ("Not found or not verified").
2. Are any claims in [sources/registry.json](../sources/registry.json) wrong or out of date? Please cite
   the claim id.
3. Do the historical analogies (Web PKI, DMARC, network tokens) hold for agents, or mislead?
4. Can the privacy design be improved without new cryptography, or is unlinkable presentation (for
   example BBS-style signatures) necessary from the start?

### Developers and open-source agent builders

5. Could your agent sign requests with RFC 9421 and present short-lived credentials? What would stop
   you?
6. Should a self-hosted agent be able to place an order or pay with no issuer at all (open issue OI-3)?
   If so, who answers when it goes wrong?
7. Is a level 1 self-assessment of ten operator controls ([assessment-levels.md](../specification/assessment-levels.md))
   something you would publish? Which controls are unrealistic for a small project?
8. Would you rather see these rules in an existing open verifier you already use? Which one?

### Merchants and e-commerce platforms

9. Would you publish an acceptance policy, or would you only use a setting in your CDN, platform or
   payment provider?
10. Is the baseline (unsigned reads allowed; signed, delegated bookings; accountable operators for
    orders and payments) roughly what you would want? What would you change first?
11. What do you need to know about an agent before accepting an order: the owner, the operator, the
    spending limit, or only that the payment is authorised?
12. Would aggregate reports (counts by operator and failure reason, no request data) be useful to you?

### Banks, card issuers, payment networks and payment providers

13. How should a spending limit across several merchants be enforced (open issue OI-8), given that no
    single merchant can see the total?
14. Could network certification criteria for agents be published, so open verifiers can map them to
    assurance levels (open issue OI-10)?
15. Is there a role for mandate revocation through status lists in AP2- or Verifiable Intent-style
    mandates?

### Identity providers, wallet providers and trust-framework operators

16. Can a holder key in your wallet sign an arbitrary delegation credential for an agent (open issue
    OI-4)?
17. Would a certified identity provider act as a dispute escrow, releasing a principal's identity only
    under published terms ([privacy.md](../specification/privacy.md) section 5)?
18. Would any existing trust-framework register publish its list of providers in a machine-readable,
    signed, hash-chained form that agent verifiers could pin?

### Security assessors and standards participants

19. Is "assess the operator's controls, not the model" the right scope for question 5?
20. Which existing venue should own each element: the acceptance policy, the assessment method, the
    accountability claim and the trust-list format?

## How to respond

- **Discussion:** open a thread in GitHub Discussions on the repository
  [irajhetti/agentic-internet-research](https://github.com/irajhetti/agentic-internet-research/discussions).
  Please put the question number in the title (for example "RFC Q6: free path to pay").
- **Specific errors:** open a GitHub Issue on the same repository with the file, the claim or source id,
  and the evidence. Corrections with a source are applied first.
- **Changes:** pull requests are welcome; please read `AGENTS.md` first and disclose any AI assistance.
- **Privately:** if you cannot comment in public (for example because of an employer's policy), say so
  in a short public Discussion and we will arrange another route. Please do not send confidential
  company information.

## How responses will be used

- Every substantive response will be summarised in a public digest, with attribution only if you ask
  for it. We will not quote private messages.
- Evidence will be added to the registry with the same verification rules as everything else.
- Responding does not mean you support or endorse this work, and we will not say that it does.

## Disclosures

This project is affiliated with Codemind Ltd, a UK company that sells websites to UK small businesses.
The research does not promote any product, and the roadmap commits the project not to operate a trust
list, registry or assessor, or to sell assessments or listings. The work was prepared with Claude
agents under human direction; sources were fetched and verified as recorded in
[sources/](../sources/README.md).
