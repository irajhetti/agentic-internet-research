# Outreach drafts

> **DRAFTS ONLY. NOT SENT. Each message needs the project owner's explicit approval before it is sent,
> posted or filed anywhere.** No agent may send these. Approval of one draft is not approval of the
> others.

As of 30 November 2026. Targets and reasons are in [collaborators.md](collaborators.md). Each draft lists
what must be true before it is sent. Messages are addressed to public venues (mailing lists, issue
trackers, community groups), not to named individuals. Replace `<link>` with the public URL of the
document once the branch is published.

Before sending any of them:

- the working paper and specification are on a public branch, so links work;
- the request for comments is open on GitHub Discussions;
- the sender has checked the venue's own rules (IETF Note Well, DIF and OpenID participation
  agreements, project contribution guidelines);
- AI assistance is disclosed, as below.

---

## Draft 1: IETF Web Bot Auth working group mailing list

**Status: DRAFT, NOT SENT, needs owner approval.**
**Prerequisite:** read draft-meunier-webbotauth-capacity-management, draft-suresh-webbotauth-verification-outcome
and the AIPREF documents, and remove any point they already cover.

**Subject:** Small-origin use case: signed components and nonces for agent payments

> Hello all,
>
> We are a small research project looking at how websites without a CDN could verify agent requests.
> Two things came out of a prototype that might be useful input:
>
> 1. Verifiers we read differ on which components must be signed. A sample from one payment programme
>    signs only @authority and @path, which leaves method and body unprotected. For payment actions,
>    requiring @method, @authority, @path and content-digest seemed necessary.
> 2. The protocol draft leaves nonces to RFC 9421. In our tests, a nonce plus a replay cache was needed
>    for every action other than reads and quotes, whatever the HTTP method.
>
> Notes and test results: <link>. This is a draft from a project affiliated with a UK website company;
> it was prepared with AI assistance under human direction. Corrections very welcome.

---

## Draft 2: GitHub issue on cloudflare/web-bot-auth

**Status: DRAFT, NOT SENT, needs owner approval.**
**Prerequisite:** check open issues and the contribution guidelines; do not open if a replay helper
already exists.

**Title:** Example replay cache for the `validate` hook?

> The TypeScript verifier leaves replay detection to an optional caller-supplied hook. Would a small,
> dependency-free example of a nonce cache for that hook (keyed by key id and nonce, kept for the
> signature's validity window, filled only after the signature verifies) be welcome as a docs example
> or a helper? We wrote one for a research prototype and can adapt it to your style. Happy to drop
> this if it is out of scope.
>
> (Prepared with AI assistance under human direction.)

---

## Draft 3: OpenID Foundation AI Identity Management Community Group

**Status: DRAFT, NOT SENT, needs owner approval.**
**Prerequisite:** sign the participation agreement if required.

**Subject:** Gap analysis from an open-web / small-business angle

> Hello,
>
> We reviewed 75 agent identity projects, standards and programmes against eight questions a merchant
> might ask about an unknown agent. Two results might interest the group: none of the 75 answers
> "has this agent been security-assessed?", and we found no way for a merchant to state which agent
> signals it requires for which action. The review, sources and a draft profile are at <link>.
>
> We would welcome corrections, especially anything we missed. The project is affiliated with a UK
> website company and the work was prepared with AI assistance under human direction.

---

## Draft 4: DIF Trusted AI Agents Working Group

**Status: DRAFT, NOT SENT, needs owner approval.**
**Prerequisite:** confirm membership terms; compare with the current KYA-OS specification first.

**Subject:** Accountability and assessment claims: compare notes with KYA-OS?

> Hello,
>
> KYA-OS roots each delegation chain at an accountable Responsible Party. We drafted a similar
> "accountable party" claim (contacts, terms, dispute route) and a short-lived security-assessment
> attestation scoped to an operator's controls rather than model behaviour. Would the group be
> interested in comparing them, so that if either is useful it lives in one place? Draft and
> evidence: <link>.
>
> (Affiliation: Codemind Ltd, UK. Prepared with AI assistance under human direction.)

---

## Draft 5: GitHub issue on AP2 (and the same text, adapted, for Verifiable Intent)

**Status: DRAFT, NOT SENT, needs owner approval.**
**Prerequisite:** check the repository is still accepting issues; both were inactive when measured.

**Title:** Optional revocation for open mandates via Token Status List?

> v0.2 mandates rely on expiry and define no revocation. In a prototype, a status list with a
> 15-minute cache limited a revoked mandate's use to at most 15 minutes at one verifier, for about
> 96 small fetches a day per verifier and issuer, while a 24-hour mandate without status stayed usable
> for a median of about 12.6 hours after "revocation". Would an optional `status` claim using the
> Token Status List draft be welcome? We can share test vectors. Results: <link>.
>
> (Prepared with AI assistance under human direction.)

---

## Draft 6: Agent Name Service project (GitHub discussion or issue)

**Status: DRAFT, NOT SENT, needs owner approval.**

**Title:** Delegation profile and an assessment signal for trust discovery

> ANS-6 leaves delegation out of scope, and the trust-discovery safety dimension scores 0 until a
> signal is plugged in. We have a draft delegation credential (RFC 9396 authorisation details, bound
> to the agent key) and a short-lived assessment attestation that could serve as such a signal. Would
> either be useful as an optional profile? Draft: <link>.
>
> (Prepared with AI assistance under human direction.)

---

## Draft 7: Public announcement of the request for comments (repository Discussion)

**Status: DRAFT, NOT SENT, needs owner approval.**

**Title:** Request for comments: open trust infrastructure for human-authorised AI agents

> We have published a working paper, a draft profile suite (OATP 0.1) and a synthetic prototype on
> how a website could decide whether to serve an AI agent it has never seen. The main conclusion is
> that no new identity protocol is needed, but three pieces are missing: a merchant acceptance policy,
> an open security-assessment method, and an accountability claim. We would like to be told where we
> are wrong. Questions for researchers, developers, merchants, banks and identity providers are in
> `community/request-for-comments.md`.
