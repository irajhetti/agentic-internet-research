# Trust Infrastructure for Human-Authorised AI Agents: Lessons from Web PKI, Email Authentication and Payments

**Working paper. Draft 0.1. Not peer-reviewed.** As of 30 November 2026.

**Author:** Iraj Hettiarachchige (Codemind Ltd, UK)

**Status of this document.** This is a research draft for discussion. It describes a landscape review,
a historical analysis, a draft profile suite (Open Agent Trust Profiles, OATP 0.1) and a synthetic
prototype. Nothing here is a standard, a product or a recommendation to buy anything. Claim
identifiers in square brackets (for example [clm-ati-history-012]) refer to the evidence registry in
[`sources/registry.json`](sources/registry.json); each claim records its classification (fact,
company claim, reported claim, hypothesis) and its verification status. The conflict-of-interest and
AI-assistance disclosures are in sections 16 and 17. Licence: text CC BY 4.0; code Apache 2.0.

---

## Abstract

Autonomous AI agents now browse, compare, book and pay on behalf of people and businesses. A website
or merchant receiving a request from an agent it has never seen needs answers to eight questions:
who is this agent, who operates it, is the owner verified, what authority was delegated, has it been
security-assessed, is the request cryptographically genuine, are its credentials still valid, and who
is accountable if it goes wrong. We reviewed 75 projects, standards and programmes against these
questions, traced how the Web PKI, email authentication, card payments and digital identity
frameworks answered similar questions over thirty years, and built a synthetic prototype to test
whether the parts that already exist can be composed into a complete answer.

Three findings stand out. First, request signing has largely converged on RFC 9421 HTTP Message
Signatures among card networks, Cloudflare and the IETF, but every live verifier of agent identity we
found relies on one operator's registry or review. Second, none of the 75 entries provides a
mechanism that answers "has this agent been security-assessed?", and none publishes accountability
terms a merchant could rely on across parties. Third, no published standard or open project we found
lets a merchant state which agent signals it requires for which action. In a synthetic prototype, a
merchant with no prior relationship to an agent answered all eight questions using existing
standards plus four small credential profiles, a merchant acceptance policy and multi-operator trust
lists. The prototype passes 102 of 102 tests; an attack suite of 40 scenarios blocked 34, and the six
that succeeded are documented residual risks. We argue against a new identity protocol and for a
relying-party acceptance policy, an open security-assessment method, and contributions to existing
standards venues, under governance designed so that no single party, including this project, becomes
the root of trust.

---

## 1. Introduction

When a person visits a shop's website, the shop relies on a stack of trust mechanisms that took
decades to build: TLS and certificate authorities to secure the connection, payment card networks
and strong customer authentication to authorise payment, and fraud tools tuned to human behaviour.
When an AI agent arrives instead, most of that stack still works for the connection and the payment,
but it says little about the agent itself. The shop cannot easily tell whether the request comes from
a well-run platform acting on a verified customer's instruction, a hobbyist's self-hosted assistant,
a scraper that has borrowed a well-known name, or an agent that has been manipulated by a malicious
web page into buying something its owner never asked for.

The question this paper asks is practical: **what open, decentralised infrastructure would let any
website or merchant, including a small business, decide whether to serve a request from an agent it
has never seen, and on what terms?** "Open" means anyone can implement it without a licence or
membership. "Decentralised" means no single company, network or registry decides who is trusted for
everyone.

The question is timely because the parts are being built in parallel by groups that rarely meet. The
IETF has chartered a working group on authenticating automated web traffic and adopted a best-practice
document for agent identity inside organisations [clm-ati-standards-001; clm-ati-discover-002]. Visa
and Mastercard have launched agent programmes built on HTTP Message Signatures
[clm-ati-payments-008; clm-ati-payments-014]. Google, OpenAI, Stripe and others have published payment
mandate protocols [clm-ati-payments-002; clm-ati-payments-022]. On 30 November 2026 the IETF
Datatracker alone listed 402 Internet-Drafts with "agent" in their names [clm-ati-discover-001].

The paper defines eight trust questions (section 3), summarises what earlier internet trust systems
teach (section 4), reviews 75 projects, standards and programmes question by question (section 5),
separates what is solved from what is not (section 6), proposes a draft composition of existing
standards, OATP 0.1 (section 7), and tests it in a synthetic prototype with four experiments (section
8). It then covers security and privacy, governance, the strongest arguments against the approach,
limitations and recommendations (sections 9 to 13).

---

## 2. Method and evidence base

### 2.1 Research streams

The evidence was gathered on 30 November 2026 by six research streams, each recording its sources and
claims in a registry with a fixed format (AGENTS.md section 3.1):

| Stream | Scope | Source records | Claims |
|---|---|---|---|
| history | Web PKI, DNSSEC, email authentication, payments, identity frameworks | 60 | 50 |
| standards | IETF, W3C, OpenID Foundation, NIST and related specifications | 96 | 36 |
| payments | Card-network, wallet and payment-protocol agent programmes | 42 | 47 |
| discover | Broad discovery of agent identity projects and programmes | 45 | 38 |
| projA, projB | Detailed review of named early-stage projects | 37 and 26 | 35 and 30 |
| **Total** | | **306 (299 unique URLs)** | **236** |

Of the 299 unique sources, 291 are marked verified, meaning an agent retrieved the page during the
session and checked that it supports the claim. The eight unverified sources are pages that returned
HTTP 403, required a login, or were downloaded but not parsed; claims resting on them are labelled
accordingly. Of the 236 claims, 177 are verified by one source, 22 by two or more independent sources,
31 are company claims (only the company itself says so), 5 are unverified (four of them hypotheses)
and 1 is disputed.

### 2.2 Measurements

GitHub figures (stars, forks, contributors, commits in the 90 days to 30 November 2026, releases,
licences) were measured with the authenticated GitHub API and re-measured by a second agent; the
figures matched. Repositories were cloned shallowly and read as untrusted data: no code from them was
installed, built or run. Stars are not treated as evidence of adoption; several "agent identity"
repositories have star or fork counts far out of line with their activity
[clm-ati-discover-037; clm-ati-discover-029].

### 2.3 Scoring

Each of the 75 entries was scored on each question as Y (a mechanism exists), P (partial), N (not
addressed) or ? (unknown). Scores describe what the specification or code provides, not what
deployments do. Where two streams disagreed, the lower score was kept. Maturity labels (published
standard, working-group draft, production, limited production, early open source, prototype,
announced, not found) are syntheses; where a "production" label rests only on the vendor's own
statement it is marked as a company claim.

### 2.4 Review

Two internal reviews were carried out on 30 November 2026 by separate agents in the same research
team, not by independent auditors: a research review of the landscape and gap analysis (19 findings)
and a security review of the prototype (17 findings). Both led to changes (sections 6.3 and 9.2).

### 2.5 Limits of method

A shared web-search budget ran out in several streams. Some vendor pages returned HTTP 403 and were
not bypassed. Some named products (for example a Mastercard "Agent Pay Acceptance Framework") could
not be found under that name. Absence from this review means "not found with the tools available on
30 November 2026", not "does not exist". Section 12 lists further limits.

---

## 3. The eight trust questions

The questions are written from the relying party's side: a website, API or merchant deciding whether
to act on a request.

**Q1. Who is this agent?** A stable identifier for the agent software and, where relevant, the
running instance, bound to a key the request was signed with. An agent name in a User-Agent header
is not an answer, because anyone can copy it.

**Q2. Who operates it?** The organisation or person that runs the agent and controls its keys. A
weak answer is "whoever controls this domain"; a stronger answer is an operator credential issued
by a party that checked the operator's legal identity.

**Q3. Is the owner verified?** Whether the human or business on whose behalf the agent acts (the
principal) has been identity-proofed, and to what assurance level. This is distinct from Q2: a
platform operator can run agents for millions of principals, and a hobbyist can be both operator
and principal.

**Q4. What authority was delegated?** What the principal allowed the agent to do: which actions, at
which merchants, up to what amount, until when. A good answer is machine-readable, signed by someone
the merchant can trust, and bound to the agent's key so it cannot be used by another agent.

**Q5. Has it been security-assessed?** Whether someone has checked the controls around the agent:
key custody, enforcement of the mandate outside the language model, abuse contacts, revocation
readiness. This is not a question about model alignment; it is about whether the damage a
manipulated agent can do is bounded by something other than the model.

**Q6. Is the request genuine?** Whether this exact request (method, target, body) was signed by the
key it claims, recently, and has not been replayed at this site or another.

**Q7. Are its credentials valid?** Whether every credential presented is unexpired, unrevoked, from
an issuer the relying party trusts, and from an issuer that has not since been distrusted.

**Q8. Who is accountable?** Who answers for the agent's actions, how to reach them, and under which
terms, in a form a merchant can rely on before a dispute arises.

The questions are not independent. Q6 is the foundation: without a genuine request, every other
answer can be replayed. Q8 makes Q2 and Q3 useful, since a verified party is worth little to a
merchant without a route to them. Q5 has the least precedent: browsers never asked whether a web
server was well run, only whether it held the key for its name.

---

## 4. What earlier internet trust systems teach

None of the eight questions is new. The Web PKI answers a version of Q1, Q2 and Q7 for servers; email
authentication answers Q2 and Q6 for senders; card payments answer Q3, Q4 and Q8 for cardholders and
merchants; identity frameworks answer Q3. The full historical analysis is in
[`historical-analysis.md`](historical-analysis.md). This section summarises what transfers. The
lessons are hypotheses drawn from history [clm-ati-history-048; clm-ati-history-049], not evidence
that agents will follow the same path.

### 4.1 The Web PKI: competing issuers, few relying parties

The CA/Browser Forum is a voluntary association of certificate issuers and consumers whose ballots
need two-thirds of issuer votes and a majority of consumer votes [clm-ati-history-003;
clm-ati-history-004]. It looks federated, but decisive power sits with the browser and operating
system root programmes, each of which decides alone which issuers its users trust
[clm-ati-history-050]. When ballot SC-081v3 scheduled a cut in maximum certificate lifetime from
398 days to 47 days by 2029, all four large consumers voted for it [clm-ati-history-005].

The failures are as instructive. DigiNotar was fully compromised in 2011 through mundane weaknesses,
with 531 fraudulent certificates found in the interim investigation; Mozilla revoked trust in its
root because the extent of mis-issuance was unclear [clm-ati-history-012; clm-ati-history-013; clm-ati-history-014]. Symantec and Entrust were
distrusted in stages, with certificates issued before a cut-off date allowed to run out
[clm-ati-history-015; clm-ati-history-016]. Staged distrust of Entrust depended on Certificate
Transparency timestamps, which gave relying parties an issuance date the issuer could not rewrite
[clm-ati-history-016; clm-ati-history-017].

Certificate Transparency itself is perhaps the most transferable mechanism. It changed governance
without changing who issues: since 2018 Chrome has required every publicly trusted certificate to be
logged, and Chrome and Apple now require timestamps from several independent logs
[clm-ati-history-018; clm-ati-history-019]. Anyone can now see every certificate issued for any name.

### 4.2 Positive indicators and free automation

Extended Validation certificates showed a company name in the address bar for years. Chrome removed
the indicator in 2019 after its own field experiment found no change in user behaviour
[clm-ati-history-006]. Browsers then reversed the model: HTTP pages were labelled "Not secure" and
the "Secure" label disappeared, making the safe state the unmarked default [clm-ati-history-007;
clm-ati-history-008].

HTTPS adoption followed from two forces together. Let's Encrypt made certificates free and automatic
(its protocol became ACME, RFC 8555), and browsers made the old way visibly worse. By Let's Encrypt's
own figures, encrypted page loads in Firefox rose from below 30% to about 80% over roughly five years
[clm-ati-history-009; clm-ati-history-010; clm-ati-history-011]. The figures are the operator's own;
the inference that warnings without free issuance would have pushed small sites off the web is ours.

### 4.3 DNSSEC: a sound design without a forcing function

DNSSEC has one carefully governed root, with public key ceremonies and independent audits
[clm-ati-history-022]. Two decades after RFC 4033, APNIC measured about 40% of users behind
validating resolvers [clm-ati-history-020; clm-ati-history-021]. Email built a parallel path, MTA-STS,
on the Web PKI instead [clm-ati-history-023]. A technically strong open design can stall when no large
relying party requires it and the cost falls on many small operators.

### 4.4 Email: relying parties, thresholds and report-only modes

SPF, DKIM and DMARC existed for a decade before large senders adopted them universally
[clm-ati-history-024; clm-ati-history-025]. What moved adoption was two mailbox providers. Google
announced in October 2023 that from February 2024 senders of more than 5,000 messages a day to Gmail
must authenticate, with Yahoo backing the same changes [clm-ati-history-026]. The rules required a
DMARC policy of only `p=none`, a monitoring mode, so senders had to publish an accountable identity
and accept reports but did not risk losing their own mail [clm-ati-history-027]. Google states that
an earlier, lighter requirement had already cut unauthenticated mail reaching Gmail users by 75%, a
company claim [clm-ati-history-028]. BIMI, which shows a brand logo for authenticated mail, is still an
Internet-Draft [clm-ati-history-029; clm-ati-history-030].

### 4.5 Payments: scoped tokens and slipping deadlines

EMVCo, owned by six card networks, manages chip, 3-D Secure and tokenisation specifications
[clm-ati-history-031]. A network token replaces the card number and can be constrained to one
merchant, device or payment scenario, and token service providers are registered so each is
identifiable [clm-ati-history-032]. That is already a scoped, revocable, delegated credential, close to
what "this agent may spend up to £50 at this shop this week" requires. The history of strong customer
authentication adds a warning on timing: in the UK the deadline for e-commerce slipped to 14 March
2022, about two and a half years after the law applied, because merchants had to change
[clm-ati-history-034; clm-ati-history-035].

### 4.6 Identity and delegation frameworks

OAuth 2.0 (2012) became the standard for delegated access, but its security best practice was only
consolidated in January 2025, and OAuth 2.1 was still a draft in late 2026 [clm-ati-history-036]. Token
Exchange and DPoP, which matter for agents, are standardised [clm-ati-history-037]. Apple, Google and
Microsoft committed jointly to passkey support in 2022; that uptake followed mainly from this platform
support is our reading, not a measured result [clm-ati-history-039; clm-ati-history-040]. The EU chose a
state-led route, with wallets due by the end of 2026 [clm-ati-history-042; clm-ati-history-043]. The UK
chose a certified market: the Data (Use and Access) Act 2025 created a statutory trust framework and a
public register of certified digital verification services, which anyone can query
[clm-ati-history-044; clm-ati-history-045; clm-ati-history-046].

### 4.7 Lessons carried forward

From these histories we carry forward eight working hypotheses: (1) relying parties, not issuers, set
the rules, by refusing or degrading what does not comply; (2) make compliance free and automatic before
making it mandatory; (3) report before enforcing; (4) tier requirements by volume; (5) log what is
issued, so mis-issuance is visible and staged distrust has trustworthy dates; (6) plan for issuer
failure, not only credential revocation; (7) prefer short-lived, scoped, key-bound credentials; and
(8) build signals for machines, not badges for people.

The same history also cuts the other way. Browser power that ended EV and distrusted Symantec also
means a few companies decide who is trusted on the web; a design that copies the model copies that
concentration. Section 11 returns to this.

---

## 5. The landscape in November 2026

The full review, with evidence for each entry, is in
[`competitive-landscape.md`](competitive-landscape.md) and
[`project-comparison.json`](project-comparison.json). This section summarises it.

### 5.1 Coverage across 75 entries

| Question | Yes | Partial | No | Unknown |
|---|---|---|---|---|
| Q1 who is the agent | 24 | 30 | 9 | 12 |
| Q2 who operates it | 8 | 40 | 13 | 14 |
| Q3 owner verified | 9 | 26 | 28 | 12 |
| Q4 delegated authority | 24 | 15 | 25 | 11 |
| Q5 security assessed | **0** | 12 | 44 | 19 |
| Q6 request genuine | 19 | 25 | 16 | 15 |
| Q7 credentials valid | 23 | 35 | 4 | 13 |
| Q8 accountability | 4 | 50 | 9 | 12 |

Among the 31 entries scored in detail in the gap analysis, no row is Y in all eight columns. The
best-covered rows are closed or single-operator services (Microsoft Entra Agent ID, Visa Intelligent
Commerce, Mastercard Agent Pay, Beltic), projects whose trust anchor is one issuer, or KYA-OS, where
each verifier configures its own list of trusted root issuers.

### 5.2 Web request signing has largely converged

HTTP Message Signatures (RFC 9421) underlie IETF Web Bot Auth, Cloudflare's verification, Visa's
Trusted Agent Protocol, Mastercard Agent Pay, UCP, Beltic's verifier and several open projects
[clm-ati-payments-008; clm-ati-payments-014; clm-ati-proja-002; clm-ati-payments-041;
clm-ati-projb-026]. Web Bot Auth defines a `Signature-Agent` header and a key directory at a
well-known URI [clm-ati-standards-003]. Convergence is not universal: ACP authenticates the agent
platform with a bearer API key, ANS uses mutual TLS or DPoP, and x402 authorises payment with wallet
signatures [clm-ati-payments-024; clm-ati-proja-011; clm-ati-payments-031].

Web Bot Auth's charter places end-user authentication, intent vocabularies and reputation out of
scope [clm-ati-standards-001]. By design, it identifies the operator's key, not the principal or the
mandate. Its protocol draft adds no nonce rules of its own and was at revision -01 on 29 October 2026,
past a milestone of 30 April 2026 [clm-ati-standards-002; clm-ati-standards-004]. Cloudflare's
documentation states that Cloudflare does not validate nonces and recommends short expiry instead
[clm-ati-standards-005]. Visa's public TAP sample signs only `@authority` and `@path`, leaving the
method and body unprotected [clm-ati-payments-009].

### 5.3 Every live identity verifier relies on one operator's list

Cloudflare grants verified status by dashboard submission and manual review, and can withdraw it
[clm-ati-standards-010]. Visa and Mastercard keep their own key directories and certify agents
under criteria that are not public [clm-ati-payments-015]. GoDaddy runs the only registry listed for
the Agent Name Service [clm-ati-proja-012]. OpenA2A states that it operates the only trust authority
under its specifications [clm-ati-projb-015]. There are counter-examples outside agent identity
verification as such: ERC-8004 registration on public blockchains is permissionless
[clm-ati-discover-015], and ID-JAGs are issued and accepted by several independent identity providers
[clm-ati-discover-007].

### 5.4 Delegation is solved many times, incompatibly

RFC 8693 token exchange, Rich Authorization Requests (RFC 9396), ID-JAG, AP2 and Verifiable Intent
mandates, ACP allowances, Stripe Shared Payment Token limits, and the delegation chains of Agent
Passport System and ZeroID each carry scope, with no shared vocabulary [clm-ati-payments-002;
clm-ati-payments-019; clm-ati-payments-023; clm-ati-payments-026]. Several of the payment mandate
formats define no revocation: AP2 v0.2, Verifiable Intent v0.1 and the KYAPay draft rely on expiry
[clm-ati-payments-005; clm-ati-payments-021; clm-ati-payments-034]. AP2 had no
default-branch commits from 1 September to 30 November 2026 [clm-ati-payments-006], and Verifiable
Intent's last push was on 20 April 2026 (GitHub API, recorded in `project-comparison.json`).

### 5.5 Nobody answers "has it been security-assessed?"

No entry of 75 scores Y on Q5. The nearest hooks are unfilled schema fields: Beltic's safety-score
fields, ERC-8004's Validation Registry (no mainnet deployment listed), and the "safety" dimension of
ANS trust discovery, which scores 0 in its first version [clm-ati-projb-027; clm-ati-discover-014;
clm-ati-proja-034]. Payment-network certification exists but its criteria are not public
[clm-ati-payments-015].

### 5.6 Owner verification exists, mostly outside the agent world

OpenID4VP and OpenID4VCI 1.0, W3C Verifiable Credentials 2.0, Bitstring Status List, SD-JWT (RFC
9901) and NIST SP 800-63-4 assurance levels can prove a person or business and its attributes
[clm-ati-standards-029; clm-ati-standards-031; clm-ati-standards-032; clm-ati-standards-034]. The
standards stream found no reviewed standard that, on its own, links an agent's request to a verified
owner, a mandate and an assessment together [clm-ati-standards-035, a hypothesis]. Skyfire's KYAPay is
a non-standard counter-example: an individual draft that puts claims about a KYC-verified human into
an issuer-signed token that may be bound to the presenter's key [clm-ati-payments-033]. The agent
projects that bind an owner mostly do so through one operator, such as Alien's single sign-on or a
World ID proof [clm-ati-proja-016; clm-ati-discover-027].

### 5.7 Two camps rarely meet

Enterprise work (WIMSE AIMS, ID-JAG, Entra Agent ID, ZeroID, Zalando's broker) treats agents as
workloads acting for a logged-in employee inside one organisation [clm-ati-standards-015;
clm-ati-discover-008; clm-ati-discover-012]. Open-web and decentralised work (KYA-OS, AGNTCY,
ERC-8004, Groundmark, ANS) addresses strangers meeting strangers. Payments sits between the two, with
network-run trust.

### 5.8 Maturity and fragility

Many of the open projects are young or depend on one person. Groundmark, which on paper is the closest
match to an open, DNS-anchored trust layer, is an individual draft with no deployment found
[clm-ati-proja-001; clm-ati-proja-005], and its repository was created on 22 November 2026 and had one
star when measured (GitHub API, recorded in `project-comparison.json`). Of the default-branch commits in the 90 days to
30 November 2026, one account made 610 of 625 for KYA-OS, 792 of 935 for OpenA2A AIM and 372 of 406
for Agent Passport System [clm-ati-discover-038; clm-ati-projb-030]. World's AgentKit, which bound
agents to proof of personhood, was deprecated and archived seven months after its beta
[clm-ati-discover-025; clm-ati-discover-026]. At least four unrelated projects call themselves "Agent
Identity Protocol" [clm-ati-proja-027].

Production status is often a company claim. x402's production status rests on its own statement that
it has processed millions of transactions [clm-ati-payments-032]. The status of ChatGPT Instant
Checkout, built on ACP, is disputed: OpenAI launched it in the US on 29 September 2025
[clm-ati-payments-025], and Mastercard's merchant guide states that it was discontinued in March 2026
in favour of checkout on the merchant's own site [clm-ati-payments-047], a single third-party source
not confirmed by OpenAI's own pages when they were fetched.

---

## 6. Gap analysis

The full analysis is in [`research-gap-analysis.md`](research-gap-analysis.md).

### 6.1 Solved, solved in parts, not solved

**Solved individually.** Q6 (request genuine) is solved by RFC 9421 and the specifications that apply
it, although replay protection is left to each verifier [clm-ati-standards-004; clm-ati-standards-012].
Q4 (delegated authority) is solved inside each trust domain. Q1 (who is the agent) is solved inside
each namespace (SPIFFE IDs, Web Bot Auth directories, ANS certificates, DIDs, ERC-8004 tokens), but no
namespace recognises the others.

**Solved collectively.** For Q3 (owner verified) and Q7 (credentials valid), the parts exist and are
final or nearly so (OpenID4VP, SD-JWT, VC 2.0, status lists), but agent projects largely do not use
them. For Q2 (who operates it), Web Bot Auth proves which operator key signed; legal identity of the
operator comes only from allowlists or network certification.

**Not solved.** Q5 (security assessed) has no issuer and no method in any of the 75 entries. Q8
(accountability across parties) is named in four entries (KYA-OS's Responsible Party, Entra's
sponsor, AP2's mandates as dispute evidence, and the audit chain of Transaction Tokens), each within
its own system, and none publishes liability terms a merchant could rely on [clm-ati-discover-022;
clm-ati-discover-012].

### 6.2 Ten specific gaps

1. **Merchant-side acceptance policy.** No standard was found that lets a website state which agent
   signals it requires for which action (read, quote, book, order, pay). Adjacent work exists and was
   not fully reviewed: the IETF AI Preferences working group, which concerns usage preferences rather
   than identity signals, and two individual Web Bot Auth drafts filed in November 2026 on capacity
   management and verification outcomes [clm-ati-standards-036]. Mastercard tells merchants not to
   block agents merely because they lack scheme credentials and to apply their usual card-not-present
   measures [clm-ati-payments-045], which leaves each merchant to decide alone.
2. **Cross-issuer federation**: no format for a public list of agent-credential issuers, or for
   distrusting one.
3. **Security-assessment attestations**: no claim vocabulary, method, accreditation or expiry rule.
4. **Accountability binding**: no signed statement of who answers for an agent.
5. **Privacy-preserving owner verification**: projects reveal the owner to one vendor or give anonymity
   with no one accountable.
6. **Inclusion of self-hosted agents**: no free, automated path comparable to ACME.
7. **Revocation and freshness**: most agent credentials have no status mechanism, and few projects say
   when to fail closed; Groundmark does [clm-ati-proja-004].
8. **Replay and signed-component policy.** Open verifiers with replay caches exist
   [clm-ati-proja-035; clm-ati-standards-012], but none defines which components must be signed and
   when a nonce is required.
9. **Mandate interoperability** between AP2, Verifiable Intent, ACP, Stripe and RAR vocabularies.
10. **Issuance transparency and issuer failure.** ANS is the only agent project found with a
    CT-style log of issuance [clm-ati-proja-010]. ERC-8004 registrations sit on public append-only
    blockchains, though the contracts are upgradeable by their owner [clm-ati-discover-015], and KYA-OS
    has a local audit module with Merkle checkpoints. Neither is a staged-distrust procedure.

### 6.3 What the review changed

The first draft of the gap analysis said that no open verifier with a replay cache existed and that
no agent project logged issuance. The internal research review found both statements too strong:
OpenBotAuth's verifier service keeps a nonce replay cache [clm-ati-proja-035], and ERC-8004 and KYA-OS
provide partial transparency. The gaps were narrowed accordingly. What is missing is **the
combination**: an open verifier that joins signature verification, replay protection, owner
credentials, mandates, status checks, issuer lists and a merchant policy. The parts exist.

### 6.4 Seven contribution options

The gap analysis weighed seven options: a new protocol; an interoperability mapping; a federated
trust framework; an open certification method; a merchant acceptance policy standard; a reference
implementation composing existing technology; and contributions to existing projects. A new protocol
was rejected, because fragmentation is the dominant failure and the evidence does not demand one. A
full trust framework was judged premature, because it needs relying parties committed to enforce it
and none has committed, and because a framework run by a small project would become one more central
authority. The recommended combination is the acceptance policy, the open assessment method and a
reference verifier to test them, delivered through contributions to existing venues.

---

## 7. Proposed approach: composing existing standards

OATP 0.1 (Open Agent Trust Profiles) is the draft that results. Its normative text is in
[`specification/`](specification/README.md) and its design rationale in
[`architecture.md`](architecture.md). The central hypothesis it was built to test is:

> A site can answer all eight trust questions for an agent it has never seen, using only existing
> standards plus one policy profile and a small set of credential profiles.

### 7.1 Compose, do not invent

Everything cryptographic is reused. Requests are signed with RFC 9421 in the Web Bot Auth style,
with keys at the operator's key directory [src-ati-standards-rfc9421;
src-ati-standards-draft-webbotauth-protocol-01]. Credentials are SD-JWT VCs [src-ati-standards-rfc9901;
src-ati-standards-dt-doc-sd-jwt-vc]. Mandates use Rich Authorization Requests [src-ati-standards-rfc9396].
Revocation uses the Token Status List draft or W3C Bitstring Status List
[src-ati-standards-dt-doc-status-list; src-ati-standards-w3c-bsl]. Trust lists are JWS documents. The
genuinely new material is limited to:

1. an acceptance policy document, a DNS pointer to it and a baseline profile;
2. four credential claim sets, one RAR type and one header (`Agent-Credential`);
3. a trust-list payload and the rules for combining lists;
4. a security-assessment method with ten controls and three levels;
5. error codes and an aggregate report format.

### 7.2 How each question is answered

| Question | OATP mechanism | Reused standard |
|---|---|---|
| Q1 agent | `agent_id` and software version in an Agent Instance Credential (AIC, at most 24 hours) | SD-JWT VC; Web Bot Auth directory |
| Q2 operator | Domain control of the `Signature-Agent` origin (operator assurance level OAL 1); Agent Operator Credential (AOC) for OAL 2-3 | Web Bot Auth, did:web, SD-JWT VC |
| Q3 owner | Delegation Credential (ADC): issuer-attested (Mode A) or principal-signed with an existing identity credential (Mode B); level capped by trust lists | SD-JWT VC, OpenID4VCI credentials, NIST IAL names |
| Q4 authority | `authorization_details` of type `oatp_commerce`: actions, origins, per-transaction and total caps, bound to the agent key | RFC 9396 |
| Q5 assessed | Security Assessment Attestation (SAA), levels 1-3, scoped to operator, agent and major version | SD-JWT VC, status lists |
| Q6 genuine | RFC 9421 with mandatory components, body digest, nonce for actions beyond read and quote, replay cache | RFC 9421, RFC 9530 |
| Q7 valid | Verifier-enforced maximum lifetimes, status lists, per-action fail-closed rules, staged distrust | Token Status List, JWS |
| Q8 accountable | `accountable_party` in the AOC (contacts, terms, dispute route); identity escrow for private principals | SD-JWT selective disclosure |

Mode B matters for inclusion. A person who already holds an identity credential in a wallet can sign
a short-lived delegation to their own agent's key, without any platform in between. Whether real
wallets, including EU Digital Identity Wallets, will let a holder key sign an arbitrary delegation has
not been verified (open issue OI-4).

### 7.3 The acceptance policy

The policy is the merchant's statement of what each action requires. It is published at a
well-known URL, optionally pointed to by a DNS TXT record that can carry a digest pin. It has two
modes, `report` (the recommended start) and `enforce`, so a merchant can begin by recording what would
have been refused, as DMARC `p=none` did. A missing or unreadable policy is never treated as `enforce`. Actions are classified by the merchant's own routes, never by a label the agent
supplies. The baseline profile, applied to any field a policy leaves out, is:

| Action | Signature | Operator assurance | Owner assurance | Delegation | Assessment | Accountability | If status unavailable |
|---|---|---|---|---|---|---|---|
| read | optional | 0 | none | none | 0 | no | accept and report |
| quote | optional | 0 | none | none | 0 | no | accept and report |
| book | required | 1 | IAL1 | required | 0 | no | accept and report |
| order | required | 1 | IAL1 | required | 1 | yes | reject |
| pay | required | 1 | IAL2 | required | 1 | yes | reject |

The baseline deliberately needs nothing that costs the operator money: OAL 1 comes from controlling a
domain, assessment level 1 is a self-assessment, and a principal can delegate with a credential they
already hold. Unsigned reads stay allowed, so agents and browsers that do not sign are not shut out.
Merchants may raise any value. Volume tiers can only raise requirements, counted per registrable
domain of the operator over 24 hours, in the manner of Gmail's threshold. A disclosure ceiling lists
the most an agent may reveal to the site, so a hostile or planted policy cannot harvest more.

### 7.4 Federation without a root

OATP defines no root key, root list or registry, and this project operates none. A trust list is a
signed JWS listing issuers by role (operator verifier, delegation issuer, identity issuer, assessor),
each with a maximum level and a status (active, suspended, distrusted). Lists carry an increasing
sequence number and the hash of the previous version, and every past version stays published, so the
list history is itself a transparency log of listing decisions. A relying party pins the lists it
chooses by key. It can require an issuer to appear on more than one list (`min_lists`), and by
default any chosen list can veto an issuer it has distrusted.

Staged distrust follows the Symantec and Entrust precedent: a list can stop new issuance from a date
while earlier credentials run out. Because an issuer writes its own issue date, a compromised issuer
key could backdate. The security review (finding S-8) therefore changed the rule: an earlier
credential survives staged distrust only if it appears in the issuer's issuance log before the
cut-off, and delegation and identity issuers, which must not log individual credentials for privacy
reasons, are fully distrusted instead. The log plays the part that Certificate Transparency played for
browsers; its weakness, a log the issuer itself could backfill unless others have already seen signed
checkpoints, is recorded in the threat model.

Who might operate lists is unknown. Plausible candidates are bodies that already curate issuers, such
as national trust-framework registers, industry associations, platforms acting for their own
customers, or research groups. If none does, merchants fall back to pinning issuers directly, which is
no worse than today's single-operator allowlists but no better.

### 7.5 Assessment levels

The assessment method answers Q5 narrowly. It assesses the operator's controls around the agent, not
model safety. Ten controls are defined, including key custody (C1), mandate enforcement by a
deterministic component the model cannot modify (C2), human confirmation above a threshold (C3),
working abuse and security contacts (C5), revocation readiness with a drill in the last 180 days
(C6), and containment of untrusted content (C8). The method adopts AP2's assumption that prompt
injection cannot be prevented [clm-ati-payments-004]; it asks whether the damage an injected agent can
do is bounded by controls outside the model.

| Level | Issued by | Requirement | Maximum validity |
|---|---|---|---|
| 1, self-assessed | the operator or any assessor | C1, C2, C5, C6 declared met; all ten answered publicly | 90 days |
| 2, independently reviewed | an assessor listed at level 2 or above | all ten reviewed and met | 180 days |
| 3, independently tested | an assessor listed at level 3 | as level 2, plus tests of C1, C2, C6 and C8 | 180 days |

Attestations are scoped to one agent and one major version and must be revoked on a new major
version, a change of model family, a new money-spending tool, a key compromise or a change of control.
They are for verifiers to read, not badges for consumers; operators should not display them as trust
marks, given the EV evidence [clm-ati-history-006]. Level 1 keeps a free path open for self-hosted
agents. The injection test suite for level 3 is not yet written (open issue OI-6).

### 7.6 Reporting

Verifiers in report or enforce mode can send aggregate reports, signed with RFC 9421, to the merchant
and to each operator. Reports contain counts by operator, action, decision and error code, with rows
below five folded together, and no URLs, IP addresses, nonces, credential identifiers or pairwise
identifiers. An operator thus learns that its agents are failing a particular check, or that someone
is impersonating them, as DMARC reports tell domain owners about spoofed mail.

---

## 8. Prototype and experiments

### 8.1 The prototype

The prototype ([`prototype/`](prototype/README.md)) is a test vehicle, not a product, and is not safe
for production. It is written for Node.js with no runtime or development dependencies, using only
`node:crypto`, `node:zlib`, `node:http` and `node:test`. Every key, issuer, operator, principal, trust
list, shop and payment is synthetic and generated at run time; DNS and HTTPS fetches are served by an
in-memory stub and a loopback server; nothing is sent to any third party. The synthetic world has two
competing operator verifiers, a distrusted issuer, an unlisted issuer, an assessor, a wallet identity
issuer, a platform operator, a self-hosted operator and two shops.

The implementation reproduces the RFC 9421 Ed25519 test vector byte for byte, and implements SD-JWT
issuance and presentation, the four credential profiles, both delegation modes, the merchant spend
ledger, hash-chained trust lists with anti-rollback, staged distrust and aggregate reports.

### 8.2 Tests and the central hypothesis

All 102 tests pass on Node v26.12.1: one test for each of the 75 behaviours named in the
specification, 12 additional tests, and 15 regression tests for the security review. The test that
carries the hypothesis, `e2e_unknown_platform_agent_answers_eight_questions`, has a platform agent pay
at a shop that has no configuration about it beyond two trust-list key pins, over real loopback HTTP.
The verifier returns a verified, non-null answer for each of Q1 to Q8 using only mechanisms in the
specification. **For that path, no new mechanism was needed.**

The self-hosted path is less complete. An agent run by a hobbyist, with a domain-controlled key
directory, a self-assessment and a Mode B mandate from the principal's wallet, can read, quote and
book under the baseline, but `order` and `pay` fail with exactly one missing requirement:
accountability (`OATP-ACCT-MISSING`). An operator credential from a low-cost verifier that holds the
principal's identity in escrow closes the gap (finding F-1, open issue OI-3). Whether the free path
should reach payment without any issuer is an open design question, not a solved one.

Passing tests are not a security claim. Before the security review, all 87 tests then present passed
while seven of the findings below were exploitable; none of those tests exercised them.

### 8.3 Experiment 1: verification cost

Requests were prepared by the agent and verified one after another; 2,000 were measured after 200
warm-up requests were discarded, on an Intel Xeon E5-2630 v3 (2.40 GHz) under WSL2, single-threaded,
with warm caches unless stated.

| Request | Signature verifications | OATP header bytes | p50 (µs) | p95 (µs) | p99 (µs) | Single-thread requests/s | Cold p50 (µs) |
|---|---|---|---|---|---|---|---|
| Unsigned read | 0 | 0 | 5.1 | 12.8 | 43.4 | 127,863 | 5.2 |
| Signed read (instance key and AIC) | 2 | 920 | 484.2 | 655.3 | 814.6 | 1,887 | 558.1 |
| Platform pay (AIC, AOC, ADC, SAA) | 5 | 4,321 | 1,681.3 | 1,905.5 | 2,126.8 | 584 | 3,336.3 |
| Self-hosted book (Mode B chain) | 4 | 2,736 | 1,108.0 | 1,334.5 | 1,469.3 | 852 | 1,642.8 |

A raw Ed25519 verification took 132 µs at the median on this CPU, so signature verification is most
of the cost. Over loopback HTTP, 1,200 sequential platform payments, each with its own basket, all
returned HTTP 200, with a median end-to-end time of 2,967.9 µs (p95 3,277.7 µs). Cold caches cost seven local fetches
for a payment (a directory, three issuer key sets, three status lists); in a real deployment each would
be a network round trip, cached for up to 900 seconds.

**Reading.** A fully credentialed payment costs about 2 ms of CPU to verify on an old server core, so
verification is unlikely to be a bottleneck for a small shop. The credentials add about 4.3 KB of
headers to a payment request. These are single runs on one shared machine.

### 8.4 Experiment 2: policy decisions

Fourteen named agent profiles and a seeded random population of 300 synthetic agents sent `read`,
`quote`, `book`, `order` and `pay` (an £80 basket) to a shop under five policies, with the agents' own
mandate checks bypassed so that the merchant's decision was measured.

| Policy (random population, share accepted) | read | quote | book | order | pay |
|---|---|---|---|---|---|
| Baseline (enforce) | 100% | 100% | 70.3% | 16.7% | 13.0% |
| Small-shop example (enforce) | 100% | 100% | 70.3% | 16.7% | 13.0% |
| Strict: OAL 2 and assessment level 2 for order and pay | 100% | 100% | 70.3% | 6.7% | 5.3% |
| Strict plus `min_lists: 2` | 100% | 100% | 0% | 0% | 0% |
| Small-shop example (report) | 100% | 100% | 70.3% | 16.7% | 13.0% |

The percentages follow from an invented attribute mix and say nothing about real agent populations.
What the experiment does show is structural: report mode records exactly the decisions enforce mode
would make while letting traffic through; accountability is the requirement most often unmet for
`pay` (194 of 300 agents); and requiring two lists to agree stops every delegation and assessment when,
as here, only one issuer appears on both lists (finding F-6). A federation rule that sounds prudent can
silently close a shop to agents if lists do not overlap.

### 8.5 Experiment 3: revocation versus lifetime

A seven-day mandate with a status entry was revoked at a random point in the verifier's cache period,
and the agent kept paying every five seconds until refused (20 trials per cache bound).

| Status cache bound | Exposure p50 | Exposure max | Status-list fetches per hour (3 lists, one pay per 10 s) |
|---|---|---|---|
| 60 s | 30 s | 60 s | 180 |
| 300 s | 195 s | 295 s | 36 |
| 900 s | 315 s | 895 s | 12 |

With a cache bound of 0 seconds, every first refusal was a key-directory failure rather than a
revocation, and only 59 of 360 steady-load payments were accepted, because the directory cache expired
at once while directory fetches are limited to one per registrable domain per minute (finding F-3).
The directory cache needs its own floor.

Mandates without status were measured for comparison. A one-hour mandate "revoked" at a random moment
stayed usable for a median of 1,494 seconds; a 24-hour mandate for a median of 45,360 seconds. A model
with 100,000 samples, assuming revocation at a uniformly random point in the credential's life, put
the median exposure at 446 seconds for a status list with a 900-second cache (about 96 small fetches
per issuer per verifier per day under continuous traffic) and at 43,043 seconds for a 24-hour mandate
without status. A status token for
131,072 entries was 379 bytes with nothing revoked and 4,095 bytes at 1% revoked.

**Reading.** With a status list and the default 15-minute cache, a revoked mandate stays usable at one
verifier for at most 15 minutes. Without status, exposure is the remaining lifetime, so short-lived
credentials match status lists only when lifetimes are a few minutes, which multiplies issuance. The
model assumes revocations are published at once; a real publication delay adds to every figure.

### 8.6 Experiment 4: attack scenarios

Forty scenarios were run, each in a fresh world, mostly against the small-shop policy in enforce mode.
**34 were blocked and 6 succeeded; all 40 matched their expected outcome.** Blocked attacks included a
forged request, same-site and cross-site replay, a swapped basket, a stolen mandate, a borrowed
operator credential, unlisted and distrusted issuers, an injected over-mandate purchase, a payment
labelled as a read, repeated small purchases exceeding a total, server-side request forgery through the
`Signature-Agent` header, trust-list rollback, and a self-assessment claiming level 3. Scenarios A33 to
A40 reproduce the security-review findings; before the fixes, A33 crashed the verifier and A34 to A40
all succeeded.

The six successes are the design's honest limits:

| Scenario | What happened |
|---|---|
| A11 revoked mandate inside the cache window | accepted 60 seconds after revocation |
| A17 cross-merchant spending, agent check bypassed | £285 spent across two shops against a £200 total |
| A18 domain hijack, operator credential without key pin | attacker's key inherited OAL 2 |
| A22 DNS and web both compromised | agent disclosed the operator's legal name, bounded by the disclosure ceiling |
| A30 status host offline during a booking | booking proceeded and was reported, by design |
| A31 volume tier evaded by 6,000 reads over 3 domains | no request reached the 5,000-a-day tier |

The suite is not a penetration test and cannot find attacks nobody wrote down.

### 8.7 What the prototype does not show

It shows nothing about the real world: there is no real network, DNSSEC, wallet, identity check,
payment service, language model or user, and the "injected instruction" test uses a scripted plan.
Synthetic success says nothing about whether issuers, list operators or merchants would take these
roles. W3C VC 2.0 encoding, signed report delivery, the assessment method itself and the level 3
injection suite are not implemented.

---

## 9. Security and privacy

### 9.1 Threat model

The threat model ([`threat-model/README.md`](threat-model/README.md)) covers STRIDE categories plus 15
agent-specific threats. The most important design positions are:

- **Assume the model is compromised.** Prompt injection is treated as something that will succeed.
  The defence is that the signer refuses anything outside the mandate (control C2) and that the
  merchant independently rejects out-of-mandate requests, using an amount computed from its own basket,
  never from the agent's claim. An injected agent can still act wrongly inside its mandate.
- **Keys are short-lived and bound.** Instance keys last at most 24 hours; delegations are bound to one
  key, so a stolen instance key without its delegation reaches only `read` and `quote`. An operator
  credential can pin the operator's better-guarded key, which defeated a domain hijack in the attack
  suite (A18 succeeded only without the pin).
- **Issuers will fail.** Trust lists can suspend, distrust or stage distrust, and any chosen list can
  raise the alarm for all.
- **Verifiers are attack surface.** Fetching rules refuse private and special-purpose addresses,
  directory fetches are rate-limited per registrable domain and globally, and any exception ends in a
  rejection rather than a crash.

### 9.2 The security review

The internal security review found two high, eight medium and seven low findings, all accepted and
fixed. Two illustrate why review matters more than passing tests. In S-1, a credential whose JWS header
decoded to `null` threw an exception before any signature check, so one unauthenticated request could
stop the verifier. In S-2, the same basket could be paid repeatedly, and four £120 payments passed a
£200 total because the ledger counted the transaction once. Others concerned a policy that could drop
`@authority` from the signed components and so permit cross-site replay (S-4), random paths that
turned 50 requests into 50 fetches to a victim (S-5), and a holder withholding a selectively
disclosable spending limit (S-7). Each fix is in the code and, where the finding concerned the design,
in the specification. The structured-field parser has still not been fuzzed, and no independent review
has taken place.

### 9.3 Privacy

The aim is that a merchant learns a verified, accountable party stands behind a request, at a stated
assurance level, without learning who the principal is unless a dispute justifies it. Instance keys are
used per principal and per session; issuers of delegations should issue batches of single-use
credentials; status lists are fetched whole and have at least 131,072 entries, following Bitstring
Status List's group-privacy minimum [clm-ati-standards-032], so a status check does not reveal which
credential was checked, a lesson from DigiNotar, where status queries revealed users' locations
[clm-ati-history-012]; pairwise identifiers differ per merchant; and operators that are natural
persons can withhold their legal name. Delegation and identity issuers must not log individual
credentials.

Identity escrow is organisational, not cryptographic. The issuer that verified the principal holds
the identity and releases it only to an authenticated merchant with dispute evidence, under published
terms, logging every release and publishing yearly counts. SD-JWT gives no unlinkability when the same
credential is shown twice, so issuer and merchant collusion can still link a principal to a
transaction. Network metadata, small-population re-identification and the operator's complete view of
its own agent's activity are outside what OATP can protect.

---

## 10. Governance: avoiding a new central authority

The landscape shows the trap clearly. Each live verifier trusts one operator's list (section 5.3).
A project proposing "open trust infrastructure" could easily become one more such operator, with its
own registry, badge and fee. History suggests it would not even be a good one: the CA/Browser Forum
works because relying parties can eject issuers without consensus, and DNSSEC shows that a single,
well-run root does not guarantee adoption [clm-ati-history-004; clm-ati-history-050;
clm-ati-history-021].

OATP's governance positions follow from this.

1. **No root.** No OATP root key, root list or registry exists, and the reference verifier ships with
   no trust list enabled. The repository's two lists are test-only, signed by throwaway keys.
2. **Relying parties choose.** Each merchant's policy names the lists it uses, pinned by key; pins can
   override lists; denials always win.
3. **Lists compete, in public.** Anyone may publish a list. Every list must publish its inclusion
   policy, its own conflicts of interest and funding, its appeal route, and its full history; entries
   that were ever active can change status but never disappear.
4. **Several roles, several issuers.** Operator verification, delegation, identity and assessment are
   separate roles. Assessors may not assess agents they built or operate, must disclose commercial
   relationships beyond the fee, and should rotate lead assessors.
5. **A free path.** Domain control, self-assessment and a principal's existing wallet credential reach
   `read`, `quote` and `book` under the baseline without paying anyone.
6. **Specifications belong in standards venues.** Every new element (policy document, header name,
   claim sets, error codes) is provisional and unregistered (open issue OI-1). If the Web Bot Auth,
   OAuth or WIMSE working groups, the OpenID Foundation or DIF take up equivalent work, OATP should
   defer to it.
7. **This project operates no trust list, assessor or registry**, and Codemind Ltd will not sell
   assessments, listings or verification under OATP (see the roadmap's "we will not" list).

These commitments limit only this project. They do not stop a large platform or network adopting a
similar format and running the only list that matters. The design can make that visible (public list
history, inclusion policies, aggregate reports) but cannot prevent it. Whether a decentralised outcome
emerges depends on relying parties choosing several lists, which is a market outcome no specification
controls.

---

## 11. Counterarguments and risks

### 11.1 A new layer may be unnecessary

The strongest objection is that the existing system already works well enough. Cloudflare's verified
bots and signed agents give most sites behind it a working, single-provider answer to Q1, Q2 and Q6
[clm-ati-standards-008; clm-ati-standards-010]. Card networks certify agents and extend network
tokens, which already answer Q3, Q4 and Q8 for card payments [clm-ati-payments-015;
clm-ati-payments-016]. Mastercard tells merchants that agents without scheme credentials are not
malicious for that reason and should be handled with ordinary card-not-present measures
[clm-ati-payments-045], which suggests merchants may never need an agent-specific policy at all. Small
merchants may simply accept their CDN's and payment provider's defaults.

Our answer is partial: those defaults are decided by one provider each, are
not portable between providers, and do not reach agents outside the programmes. If the defaults prove
sufficient in practice, the right outcome of this work is a set of contributions to those providers'
open specifications, not a separate layer.

### 11.2 Centralisation by payment networks and large platforms

Payment networks may keep their own registries and criteria regardless of any open profile; the
network-centred model is already in production [clm-ati-payments-015]. A large platform could adopt a
format like OATP and run the only list most merchants pin, turning a federation format into a new
gatekeeper. The Web PKI shows both sides: root programmes keep issuers honest, and a few browser makers
decide who is trusted. Mastercard's own guidance that consumer-owned agents fall outside scheme
credentials is, in our reading, evidence against any single scheme becoming the gate for all agent
traffic [clm-ati-payments-046, a hypothesis], but it is not evidence that an open alternative will be
used.

### 11.3 Exclusion of open-source and self-hosted agents

Any verification requirement excludes whoever cannot meet it. Network certification criteria are
private, and manual review does not scale to hobbyists. OATP's free path is meant to answer this, but
the prototype shows its limit: under the baseline, a self-hosted agent without an operator credential
cannot place an order or pay (finding F-1). Merchants that raise requirements, as the strict policies
in experiment 2 did, exclude more. A security-assessment scheme could become a gatekeeper that
open-source agents cannot afford at levels 2 and 3. Level 1 self-assessment and the inclusion
requirements on list operators mitigate this, but only if merchants accept level 1 for the actions that
matter to them.

### 11.4 Surveillance

Signed, credentialed agent traffic is more identifiable than anonymous browsing. A design meant to
give merchants accountability could, in other hands, give governments or platforms a record of what
each person's agent did and where. Key reuse, credential signatures, status indexes and report rows are
all correlation handles. OATP mitigates each (section 9.3), but SD-JWT is linkable, escrow is
organisational rather than cryptographic, and an operator sees everything its agent does. A future
regulation could make owner disclosure mandatory and turn the escrow route into a routine one. The
design should keep unsigned and anonymous reads possible by default and resist requirements that make
every agent request attributable to a person.

### 11.5 Fragmentation, and adding to it

There are already hundreds of agent drafts and at least four projects with the same name
[clm-ati-discover-001; clm-ati-proja-027]. The only defence against becoming one more is to keep OATP
small, defer to existing venues, and measure success by what is absorbed elsewhere.

### 11.6 Assessment theatre

An attestation can create false confidence. Agents depend on models that change monthly, and
self-assessment is cheap to lie in. Short validity, revocation on a change of model family and narrow
scope help, but an assessment can never mean more than the competence and independence of whoever
performed it.

### 11.7 No forcing function

DNSSEC shows that a sound open design can stall for twenty years without a party that requires it
[clm-ati-history-021]. Nothing in OATP creates demand. Adoption depends on relying parties or platforms
choosing to enforce. If none does, the specification remains a research artefact.

---

## 12. Limitations

- **Snapshot.** All evidence was gathered on one day, 30 November 2026, in a field that changes weekly.
- **Search limits.** A web-search budget ran out in several streams; some vendor pages refused automated
  access; Persona, Dock, Spruce, Natoma, Incode and others were not researched. Absence is not
  evidence of absence.
- **Scoring is judgement.** Y, P and N scores and maturity labels are syntheses by the research team.
  Superlatives in supporting documents are the authors' judgement against named alternatives.
- **Company claims.** Production status, funding and adoption figures often rest on the company's own
  statement and are labelled as such. Funding was recorded only where publicly verified; Skyfire's and
  Highflame's remain "not publicly verified".
- **Analogies are hypotheses.** The Web PKI, email and payments may not predict agent ecosystems.
- **Synthetic prototype.** No real network, wallet, identity check, payment or model; single-run
  latency measurements on one shared machine; an invented agent population.
- **Internal reviews only.** No independent security audit, fuzzing, peer review or user research
  has taken place.
- **Adjacent work not fully examined.** The IETF AIPREF working group and two November 2026 Web Bot
  Auth individual drafts were confirmed to exist but their content was not reviewed
  [clm-ati-standards-036].
- **No legal analysis.** Liability, consumer protection and data protection questions are noted, not
  analysed.

---

## 13. Recommendations

For the research project:

1. **Do not design a new identity or signing protocol.** Use RFC 9421, Web Bot Auth, SD-JWT VC, RAR and
   status lists.
2. **Develop the acceptance policy profile and an open reference verifier**, and before claiming a gap,
   compare the policy format with AIPREF and the new Web Bot Auth drafts, and offer replay and policy
   work to existing open verifiers such as OpenBotAuth [src-ati-proja-oba-repo].
3. **Publish the security-assessment method** as a scoped, short-lived, multi-assessor attestation, and
   write the level 3 injection suite before claiming level 3 is meaningful.
4. **Contribute rather than compete**: small-business and open-web use cases to Web Bot Auth and WIMSE;
   status-list profiles to AP2 and Verifiable Intent; assessment and delegation claim types to
   Groundmark at DIF and to ANS; open-web use cases to the OpenID Foundation's AI identity community
   group [src-ati-standards-oidf-aiim-cg]. Groundmark is very young, and AP2 and Verifiable Intent had no
   recent commits, so contributions there may find no reviewer.
5. **Fix the prototype findings in the specification**: a floor for directory caches (F-3), a rule for
   per-origin mandate batches and cross-merchant totals (F-5, OI-8), a check that `min_lists` lists
   overlap (F-6), and a decision on the free path to payment (OI-3).
6. **Commission an independent security review and fuzzing** before any wider use of the code.
7. **Run report-only measurements with real partners** only under the repository's safety rules, with
   no real orders or payments.

For relying parties: start in report mode; require signatures and nonces before requiring identity;
compute amounts from your own basket; prefer two independent trust lists that overlap; do not display
agent badges to customers. For standards bodies: define which components must be signed and when a
nonce is required for agent payments; give issuance logs and staged distrust a standard form; keep
unsigned reads possible.

---

## 14. Conclusion

The building blocks for trustworthy agent traffic largely exist. Request signing has converged among
the largest players; credentials, selective disclosure and status lists are standardised; delegation is
expressible in several formats. What is missing is the combination, and three pieces in particular: a
way for a merchant to say what it requires for each action, a way to say whether an agent's controls
were assessed, and a way to know who is accountable. In a synthetic setting, composing existing
standards with small profiles for these three answered all eight questions for an unknown platform
agent without any new cryptography. The self-hosted path stopped one requirement short of payment, and
that gap, together with revocation lag, cross-merchant totals and cheap domain identities, is where the
remaining design work lies.

History suggests that technical design is the easier half. HTTPS, email authentication and card
security spread when a few relying parties required them, when compliance was free and automatic, and
when issuers could be held to account in public. The same relying-party power can also concentrate
control. The task for an open effort is therefore to make the right thing cheap, keep every trust
decision with the relying party, publish every listing decision, and avoid becoming the authority it
was meant to replace.

---

## 15. Data and code availability

All material is in the `agent-trust-infrastructure/` directory of the repository
irajhetti/agentic-internet-research: the evidence registry ([`sources/registry.json`](sources/registry.json)), the project
comparison dataset, the specification, the threat model, the prototype, the experiment scripts and
their recorded results ([`experiments/results/`](experiments/results/)). The prototype runs with
`npm test` and the experiments with `npm run experiments` in `prototype/`, with no dependencies to
install.

## 16. Conflict-of-interest disclosure

This project is affiliated with Codemind Ltd, a UK company that sells websites (under the InstaWebsite
brand) to UK small businesses. Small businesses are among the relying parties this paper discusses, and
Codemind could in future benefit commercially if agent traffic to small business websites becomes
easier to trust or to serve. No project reviewed here is a Codemind product. The paper recommends that this
project operate no trust list, assessor or registry, and that Codemind not sell assessments, listings
or verification under OATP.

## 17. AI-assisted research disclosure

This paper was prepared with Claude agents (Anthropic) working under human direction. Agents searched
for and fetched sources, recorded claims in the evidence registry, measured repository metadata, read
cloned repositories as untrusted data, wrote the specification, prototype and experiments, ran the
tests and experiments, carried out the two internal reviews, and drafted this text. Every source cited
was fetched and checked as recorded in [`sources/`](sources/README.md); sources that could not be
verified are marked `verified: false`, and claims are classified by type and status. The human author
set the questions and scope, directed the work and is responsible for the content. Readers should treat
the internal reviews as self-review by the same team, not independent review.

---

## References

Generated from the evidence registry: each entry is a source cited directly in this paper or
supporting a claim cited in it. Full metadata for all 299 sources is in
[`sources/registry.json`](sources/registry.json). "Unverified" marks a source the research agents
could not retrieve or check.

<!-- references:start -->
- A2A Project (Linux Foundation). *A2A Protocol specification (docs/specification.md section 8.4 Agent Card Signing; specification/a2a.proto) at commit 34a8c6a*. date unknown. <https://github.com/a2aproject/A2A/blob/main/docs/specification.md>. Accessed 2026-11-30. `src-ati-standards-a2a-spec`.
- Agent Name Service project (GitHub organisation). *agentnameservice/agent-trust-discovery: Trust Index discovery service (README), GitHub*. 2026-07-13. <https://github.com/agentnameservice/agent-trust-discovery>. Accessed 2026-11-30. `src-ati-proja-ans-trust-discovery-repo`.
- Agent Name Service project (GitHub organisation). *agentnameservice/ans-spec: ANS specifications ANS-0 to ANS-6, API specs, PKI bundles, known registries*. 2025-11-19. <https://github.com/agentnameservice/ans-spec>. Accessed 2026-11-30. `src-ati-proja-ans-spec-repo`.
- Agent Name Service project (GitHub organisation). *agentnameservice/ans: reference implementation (registry, transparency log, offline verifier), GitHub*. 2026-05-06. <https://github.com/agentnameservice/ans>. Accessed 2026-11-30. `src-ati-proja-ans-repo`.
- Agentic Commerce Protocol maintainers (OpenAI, Stripe, Meta). *agentic-commerce-protocol/agentic-commerce-protocol repository (specs 2025-09-29 to 2026-04-17, RFCs)*. 2026-07-17. <https://github.com/agentic-commerce-protocol/agentic-commerce-protocol>. Accessed 2026-11-30. `src-ati-payments-acp-repo`.
- Alien (GitHub organisation alien-id). *alien-id/agent-id: Alien Agent ID plugins (core, auth, git, vault, proxy, browser, MCP), GitHub*. 2026-03-12. <https://github.com/alien-id/agent-id>. Accessed 2026-11-30. `src-ati-proja-alien-repo`.
- APNIC Blog. *Rolling the root key: What happened?*. 2026-10-21. <https://blog.apnic.net/2026/10/21/rolling-the-root-key-what-happened/>. Accessed 2026-11-30. `src-ati-history-apnic-ksk-2026`.
- Apple. *Apple's Certificate Transparency policy*. 2025-04-21. <https://support.apple.com/en-us/103214>. Accessed 2026-11-30. `src-ati-history-apple-ct`.
- AuthIndicators Working Group (BIMI Group). *BIMI FAQs for Senders and ESPs*. date unknown. <https://bimigroup.org/faqs-for-senders-esps/>. Accessed 2026-11-30. `src-ati-history-bimi-faq`.
- Billions Network. *BillionsNetwork/verified-agent-identity (agent skill and scripts)*. 2026-02-20. <https://github.com/BillionsNetwork/verified-agent-identity>. Accessed 2026-11-30. `src-ati-discover-billions-repo`.
- CA/Browser Forum. *About the CA/Browser Forum*. date unknown. <https://cabforum.org/about/>. Accessed 2026-11-30. `src-ati-history-cabf-about`.
- CA/Browser Forum. *Ballot SC081v3: Introduce Schedule of Reducing Validity and Data Reuse Periods*. 2025-04-11. <https://cabforum.org/2025/04/11/ballot-sc081v3-introduce-schedule-of-reducing-validity-and-data-reuse-periods/>. Accessed 2026-11-30. `src-ati-history-cabf-sc081`.
- Chromium Blog (Google). *A secure web is here to stay*. 2018-02-08. <https://blog.chromium.org/2018/02/a-secure-web-is-here-to-stay.html>. Accessed 2026-11-30. `src-ati-history-chromium-not-secure`.
- Chromium Blog (Google). *Evolving Chrome's security indicators*. 2018-05-17. <https://blog.chromium.org/2018/05/evolving-chromes-security-indicators.html>. Accessed 2026-11-30. `src-ati-history-chromium-indicators`.
- Chromium project. *EV UI Moving to Page Info (Chromium security docs)*. 2019. <https://chromium.googlesource.com/chromium/src/+/HEAD/docs/security/ev-to-page-info.md>. Accessed 2026-11-30. `src-ati-history-chromium-ev-page-info`.
- Cloudflare. *Cloudflare Bots docs: Verified bots (the former 'Signed agents' URL redirects here)*. 2026-11-12. <https://developers.cloudflare.com/bots/concepts/bot/verified-bots/>. Accessed 2026-11-30. `src-ati-standards-cf-signed-agents-docs`.
- Cloudflare. *Cloudflare Bots docs: Web Bot Auth (bot verification reference)*. 2026-10-08. <https://developers.cloudflare.com/bots/reference/bot-verification/web-bot-auth/>. Accessed 2026-11-30. `src-ati-standards-cf-wba-docs`.
- Cloudflare. *cloudflare/web-bot-auth repository*. 2026-11-28. <https://github.com/cloudflare/web-bot-auth>. Accessed 2026-11-30. `src-ati-payments-web-bot-auth-repo`.
- Cloudflare. *Launching the x402 Foundation with Coinbase, and support for x402 transactions*. 2025-09-23. <https://blog.cloudflare.com/x402/>. Accessed 2026-11-30. `src-ati-payments-cloudflare-x402`.
- Cloudflare. *Securing agentic commerce: helping AI Agents transact with Visa and Mastercard*. 2025-10-24. <https://blog.cloudflare.com/secure-agentic-commerce/>. Accessed 2026-11-30. `src-ati-payments-cloudflare-agentic-commerce`.
- Cloudflare. *The age of agents: cryptographically recognizing agent traffic (Cloudflare blog, signed agents)*. 2025-08-28. <https://blog.cloudflare.com/signed-agents/>. Accessed 2026-11-30. `src-ati-standards-cf-signed-agents-blog`.
- Decentralized Identity Foundation. *decentralized-identity/kya-os-mcp (KYA-OS reference implementation and SPEC.md)*. 2026-03-10. <https://github.com/decentralized-identity/kya-os-mcp>. Accessed 2026-11-30. `src-ati-discover-kya-os-repo`.
- EMVCo. *EMV 3-D Secure*. date unknown. <https://www.emvco.com/emv-technologies/3-d-secure/>. Accessed 2026-11-30. `src-ati-history-emvco-3ds`.
- EMVCo. *EMV Payment Tokenisation*. date unknown. <https://www.emvco.com/emv-technologies/payment-tokenisation/>. Accessed 2026-11-30. `src-ati-history-emvco-tokenisation`.
- EMVCo. *Overview of EMVCo*. date unknown. <https://www.emvco.com/about-us/overview-of-emvco/>. Accessed 2026-11-30. `src-ati-history-emvco-overview`.
- ERC-8004 team. *erc-8004/erc-8004-contracts (registry contracts and deployment addresses)*. 2025-10-08. <https://github.com/erc-8004/erc-8004-contracts>. Accessed 2026-11-30. `src-ati-discover-erc8004-contracts-repo`.
- European Banking Authority. *EBA publishes Opinion on the deadline and process for completing the migration to SCA for e-commerce card-based payment transactions*. 2019-10-16. <https://eba.europa.eu/publications-and-media/press-releases/eba-publishes-opinion-deadline-and-process-completing>. Accessed 2026-11-30. `src-ati-history-eba-sca-2019`.
- European Commission. *EU Digital Identity Wallet implementing regulations (Digital Building Blocks news page)*. date unknown. <https://ec.europa.eu/digital-building-blocks/sites/x/jQB4Kg>. Accessed 2026-11-30. `src-ati-history-ec-eudi-implementing`.
- European Commission. *European Digital Identity (EUDI) Regulation*. 2026-11-24. <https://digital-strategy.ec.europa.eu/en/policies/eudi-regulation>. Accessed 2026-11-30. `src-ati-history-ec-eudi`.
- FIDO Alliance. *Apple, Google and Microsoft Commit to Expanded Support for FIDO Standard to Accelerate Availability of Passwordless Sign-Ins*. 2022-05-05. <https://fidoalliance.org/apple-google-and-microsoft-commit-to-expanded-support-for-fido-standard-to-accelerate-availability-of-passwordless-sign-ins/>. Accessed 2026-11-30. `src-ati-history-fido-2022`.
- Financial Conduct Authority. *Deadline extension for Strong Customer Authentication*. 2021-05-20. <https://www.fca.org.uk/news/statements/deadline-extension-strong-customer-authentication>. Accessed 2026-11-30. `src-ati-history-fca-sca-2021`.
- Fox-IT via US SEC EDGAR. *Fox-IT interim report on the DigiNotar intrusion (filed as Exhibit 99.2 by VASCO Data Security)*. 2011-09-05. <https://www.sec.gov/Archives/edgar/data/1044777/000119312511241796/dex992.htm>. Accessed 2026-11-30. `src-ati-history-foxit-interim`.
- GitHub. *GitHub API: default-branch commits of decentralized-identity/kya-os-mcp since 2026-09-01, grouped by author account*. date unknown. <https://api.github.com/repos/decentralized-identity/kya-os-mcp/commits?since=2026-09-01T00:00:00Z&per_page=100>. Accessed 2026-11-30. `src-ati-discover-gh-kya-os-commits`.
- GitHub. *GitHub API: default-branch commits since 2026-09-01 of opena2a-org/agent-identity-management and agent-passport-system/agent-passport-system, grouped by author account*. date unknown. <https://api.github.com/repos/opena2a-org/agent-identity-management/commits?since=2026-09-01T00:00:00Z&per_page=100>. Accessed 2026-11-30. `src-ati-projb-gh-commit-authors`.
- GitHub. *GitHub repository search results (gh search repos) for agent identity terms*. 2026-11-30. <https://github.com/search?q=agent+identity&type=repositories>. Accessed 2026-11-30. `src-ati-discover-github-search`.
- GoDaddy. *Building trust at internet scale: GoDaddy's Agent Name Service registry for the agentic AI marketplace*. 2025-10-02. <https://www.godaddy.com/resources/news/building-trust-at-internet-scale-godaddys-agent-name-service-registry-for-the-agentic-ai-marketplace>. Accessed 2026-11-30. `src-ati-proja-ans-godaddy-blog`.
- Google (google-agentic-commerce organisation). *Agentic Payment Protocol (v0.2) specification, docs/ap2/specification.md*. 2026-04-28. <https://github.com/google-agentic-commerce/AP2/blob/main/docs/ap2/specification.md>. Accessed 2026-11-30. `src-ati-payments-ap2-spec-v02`.
- Google (google-agentic-commerce organisation). *AP2 Agent Authorization, docs/ap2/agent_authorization.md*. 2026-04-28. <https://github.com/google-agentic-commerce/AP2/blob/main/docs/ap2/agent_authorization.md>. Accessed 2026-11-30. `src-ati-payments-ap2-agent-authorization`.
- Google (google-agentic-commerce organisation). *AP2 Security and Privacy Considerations, docs/ap2/security_and_privacy_considerations.md*. 2026-04-28. <https://github.com/google-agentic-commerce/AP2/blob/main/docs/ap2/security_and_privacy_considerations.md>. Accessed 2026-11-30. `src-ati-payments-ap2-security`.
- Google (google-agentic-commerce organisation). *google-agentic-commerce/AP2 repository (GitHub API metadata and v0.2.0 tree)*. 2026-04-28. <https://github.com/google-agentic-commerce/AP2>. Accessed 2026-11-30. `src-ati-payments-ap2-repo`.
- Google Chrome (ct-policy mailing list). *Certificate Transparency Enforcement in Google Chrome (ct-policy group notice)*. 2018-02. <https://groups.google.com/a/chromium.org/g/ct-policy/c/wHILiYf31DE>. Accessed 2026-11-30. `src-ati-history-chrome-ct-2018`.
- Google Chrome. *Chrome Certificate Transparency Policy*. date unknown. <https://googlechrome.github.io/CertificateTransparency/ct_policy.html>. Accessed 2026-11-30. `src-ati-history-chrome-ct-policy`.
- Google Security Blog (Chrome Root Program). *Sustaining Digital Certificate Security - Entrust Certificate Distrust*. 2024-06-27. <https://security.googleblog.com/2024/06/sustaining-digital-certificate-security.html>. Accessed 2026-11-30. `src-ati-history-chrome-entrust`.
- Google Security Blog. *Chrome's Plan to Distrust Symantec Certificates*. 2017-09-11. <https://security.googleblog.com/2017/09/chromes-plan-to-distrust-symantec.html>. Accessed 2026-11-30. `src-ati-history-chrome-symantec`.
- Google. *Email sender guidelines (Google Workspace Admin Help)*. date unknown. <https://support.google.com/a/answer/81126?hl=en>. Accessed 2026-11-30. `src-ati-history-google-sender-guidelines`.
- Google. *New Gmail protections for a safer, less spammy inbox*. 2023-10-03. <https://blog.google/products/gmail/gmail-security-authentication-spam-protection/>. Accessed 2026-11-30. `src-ati-history-gmail-2023`.
- Groundmark (GitHub organisation). *Groundmark/groundmark-protocol (drafts and proof-of-concept verifier), GitHub*. 2026-11-22. <https://github.com/Groundmark/groundmark-protocol>. Accessed 2026-11-30. `src-ati-proja-groundmark-repo`.
- Groundmark. *Groundmark: the open trust layer for personal agents*. date unknown. <https://groundmark.org>. Accessed 2026-11-30. `src-ati-proja-groundmark-site`.
- IANA / PTI. *IANA DNSSEC Information (Root Zone KSK operations)*. date unknown. <https://www.iana.org/dnssec>. Accessed 2026-11-30. `src-ati-history-iana-dnssec`.
- IETF (Independent Submission, Informational). *RFC 7489: Domain-based Message Authentication, Reporting, and Conformance (DMARC)*. 2015-03. <https://datatracker.ietf.org/doc/rfc7489/>. Accessed 2026-11-30. `src-ati-history-rfc7489`.
- IETF Datatracker (individual Internet-Draft). *draft-fane-opena2a-aip (OpenA2A Agent Identity Protocol), IETF Datatracker*. 2026-10-06. <https://datatracker.ietf.org/doc/draft-fane-opena2a-aip/>. Accessed 2026-11-30. `src-ati-proja-aip-opena2a-draft`.
- IETF Datatracker (individual Internet-Draft). *draft-noss-jeftovic-groundmark-core (Groundmark Core), revision 01, IETF Datatracker*. 2026-11-23. <https://datatracker.ietf.org/doc/draft-noss-jeftovic-groundmark-core/>. Accessed 2026-11-30. `src-ati-proja-groundmark-core-draft`.
- IETF Datatracker. *draft-brand-indicators-for-message-identification (IETF Datatracker record)*. 2026-10-31. <https://datatracker.ietf.org/doc/draft-brand-indicators-for-message-identification/>. Accessed 2026-11-30. `src-ati-history-bimi-draft`.
- IETF Datatracker. *draft-ietf-oauth-v2-1: The OAuth 2.1 Authorization Framework (Datatracker record, revision 17)*. 2026-10-31. <https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/>. Accessed 2026-11-30. `src-ati-history-oauth21-draft`.
- IETF Datatracker. *draft-skyfire-oauth-kyapay-token-04: KYAPay Token (IETF Datatracker, individual submission)*. 2026-11-16. <https://datatracker.ietf.org/doc/draft-skyfire-oauth-kyapay-token/>. Accessed 2026-11-30. `src-ati-payments-kyapay-datatracker`.
- IETF Datatracker. *IETF Datatracker API: document record for draft-ietf-oauth-sd-jwt-vc (revision -27, 16 Nov 2026; IESG Evaluation)*. date unknown. <https://datatracker.ietf.org/api/v1/doc/document/draft-ietf-oauth-sd-jwt-vc/?format=json>. Accessed 2026-11-30. `src-ati-standards-dt-doc-sd-jwt-vc`.
- IETF Datatracker. *IETF Datatracker API: document record for draft-ietf-oauth-status-list (revision -21, 19 Nov 2026; RFC Ed Queue)*. date unknown. <https://datatracker.ietf.org/api/v1/doc/document/draft-ietf-oauth-status-list/?format=json>. Accessed 2026-11-30. `src-ati-standards-dt-doc-status-list`.
- IETF Datatracker. *IETF Datatracker API: document record for draft-ietf-webbotauth-httpsig-protocol (revision -01, 29 Oct 2026; states Active, I-D Exists, WG Document)*. date unknown. <https://datatracker.ietf.org/api/v1/doc/document/draft-ietf-webbotauth-httpsig-protocol/?format=json>. Accessed 2026-11-30. `src-ati-standards-dt-doc-webbotauth-httpsig-protocol`.
- IETF Datatracker. *IETF Datatracker API: group record for aipref (AI Preferences), state active*. date unknown. <https://datatracker.ietf.org/api/v1/group/group/?acronym=aipref&format=json>. Accessed 2026-11-30. `src-ati-standards-dt-aipref-group`.
- IETF Datatracker. *IETF Datatracker: draft-meunier-webbotauth-capacity-management-00 (individual submission, 15 Nov 2026)*. date unknown. <https://datatracker.ietf.org/doc/draft-meunier-webbotauth-capacity-management/doc.json>. Accessed 2026-11-30. `src-ati-standards-dt-meunier-capacity`.
- IETF Datatracker. *IETF Datatracker: draft-suresh-webbotauth-verification-outcome-00 (individual submission, 21 Nov 2026)*. date unknown. <https://datatracker.ietf.org/doc/draft-suresh-webbotauth-verification-outcome/doc.json>. Accessed 2026-11-30. `src-ati-standards-dt-suresh-outcome`.
- IETF Web Bot Auth WG. *HTTP Message Signatures for automated traffic (draft-ietf-webbotauth-httpsig-protocol-01)*. 2026-10-29. <https://www.ietf.org/archive/id/draft-ietf-webbotauth-httpsig-protocol-01.txt>. Accessed 2026-11-30. `src-ati-standards-draft-webbotauth-protocol-01`.
- IETF WIMSE WG. *AI Identity Management System (draft-ietf-wimse-aims-01)*. 2026-11-02. <https://www.ietf.org/archive/id/draft-ietf-wimse-aims-01.txt>. Accessed 2026-11-30. `src-ati-standards-draft-wimse-aims-01`.
- IETF WIMSE WG. *draft-ietf-wimse-aims: AI Identity Management System (Datatracker)*. 2026-11-02. <https://datatracker.ietf.org/doc/draft-ietf-wimse-aims/>. Accessed 2026-11-30. `src-ati-discover-wimse-aims-datatracker`.
- IETF. *IETF Datatracker API: Internet-Drafts whose name contains 'agent' (402 results)*. date unknown. <https://datatracker.ietf.org/api/v1/doc/document/?name__contains=agent&type=draft&limit=200&format=json>. Accessed 2026-11-30. `src-ati-discover-ietf-agent-drafts-api`.
- IETF. *IETF webbotauth working group and draft-ietf-webbotauth-httpsig-protocol-01 (Datatracker API)*. 2026-10-29. <https://datatracker.ietf.org/wg/webbotauth/about/>. Accessed 2026-11-30. `src-ati-payments-webbotauth-datatracker`.
- IETF. *RFC 4033: DNS Security Introduction and Requirements*. 2005-03. <https://datatracker.ietf.org/doc/rfc4033/>. Accessed 2026-11-30. `src-ati-history-rfc4033`.
- IETF. *RFC 6376: DomainKeys Identified Mail (DKIM) Signatures*. 2011-09. <https://datatracker.ietf.org/doc/rfc6376/>. Accessed 2026-11-30. `src-ati-history-rfc6376`.
- IETF. *RFC 6698: The DNS-Based Authentication of Named Entities (DANE) TLS Protocol: TLSA*. 2012-08. <https://datatracker.ietf.org/doc/rfc6698/>. Accessed 2026-11-30. `src-ati-history-rfc6698`.
- IETF. *RFC 6749: The OAuth 2.0 Authorization Framework*. 2012-10. <https://datatracker.ietf.org/doc/rfc6749/>. Accessed 2026-11-30. `src-ati-history-rfc6749`.
- IETF. *RFC 6962: Certificate Transparency*. 2013-06. <https://datatracker.ietf.org/doc/rfc6962/>. Accessed 2026-11-30. `src-ati-history-rfc6962`.
- IETF. *RFC 7208: Sender Policy Framework (SPF), Version 1*. 2014-04. <https://datatracker.ietf.org/doc/rfc7208/>. Accessed 2026-11-30. `src-ati-history-rfc7208`.
- IETF. *RFC 7672: SMTP Security via Opportunistic DANE TLS*. 2015-10. <https://datatracker.ietf.org/doc/rfc7672/>. Accessed 2026-11-30. `src-ati-history-rfc7672`.
- IETF. *RFC 8461: SMTP MTA Strict Transport Security (MTA-STS)*. 2018-09. <https://datatracker.ietf.org/doc/rfc8461/>. Accessed 2026-11-30. `src-ati-history-rfc8461`.
- IETF. *RFC 8555: Automatic Certificate Management Environment (ACME)*. 2019-03. <https://datatracker.ietf.org/doc/rfc8555/>. Accessed 2026-11-30. `src-ati-history-rfc8555`.
- IETF. *RFC 8693: OAuth 2.0 Token Exchange*. 2020-01. <https://datatracker.ietf.org/doc/rfc8693/>. Accessed 2026-11-30. `src-ati-history-rfc8693`.
- IETF. *RFC 9162: Certificate Transparency Version 2.0*. 2021-12. <https://datatracker.ietf.org/doc/rfc9162/>. Accessed 2026-11-30. `src-ati-history-rfc9162`.
- IETF. *RFC 9449: OAuth 2.0 Demonstrating Proof of Possession (DPoP)*. 2023-09. <https://datatracker.ietf.org/doc/rfc9449/>. Accessed 2026-11-30. `src-ati-history-rfc9449`.
- IETF. *RFC 9700: Best Current Practice for OAuth 2.0 Security*. 2025-01. <https://datatracker.ietf.org/doc/rfc9700/>. Accessed 2026-11-30. `src-ati-history-rfc9700`.
- IETF. *RFC 9989: Domain-Based Message Authentication, Reporting, and Conformance (DMARC) [DMARCbis], with RFC 9990 and RFC 9991*. 2026-05. <https://datatracker.ietf.org/doc/rfc9989/>. Accessed 2026-11-30. `src-ati-history-rfc9989`.
- Independent author (GitHub). *sunilp/aip: Agent Identity Protocol (Python and Rust), GitHub*. 2026-03-22. <https://github.com/sunilp/aip>. Accessed 2026-11-30. `src-ati-proja-aip-prakash-repo`.
- legislation.gov.uk (The National Archives). *Data (Use and Access) Act 2025 (c. 18)*. 2025-06-19. <https://www.legislation.gov.uk/ukpga/2025/18/contents>. Accessed 2026-11-30. `src-ati-history-duaa-2025`.
- legislation.gov.uk (The National Archives). *Data (Use and Access) Act 2025 (c. 18), introductory text*. 2025-06-19. <https://www.legislation.gov.uk/ukpga/2025/18/introduction>. Accessed 2026-11-30. `src-ati-history-duaa-2025-intro`.
- Let's Encrypt / ISRG. *10 years (of Let's Encrypt certificates)*. 2025-12-09. <https://letsencrypt.org/2025/12/09/10-years>. Accessed 2026-11-30. `src-ati-history-le-10-years`.
- Mastercard. *Level 1 Agentic Commerce - Enable Agent Support with Minimal Changes (Mastercard Developers)*. date unknown. <https://developer.mastercard.com/merchant-cloud/documentation/tutorials-and-guides/agentic-commerce-guide/21/index.md>. Accessed 2026-11-30. `src-ati-payments-mastercard-level1-guide`.
- Mastercard. *The Rails for Agentic Commerce (Mastercard Developers, merchant-cloud tutorials)*. date unknown. <https://developer.mastercard.com/merchant-cloud/documentation/tutorials-and-guides/ai-revolution/14/index.md>. Accessed 2026-11-30. `src-ati-payments-mastercard-rails-guide`.
- Microsoft. *What are agent identities? (Microsoft Entra Agent ID)*. 2026-11-05. <https://learn.microsoft.com/en-us/entra/agent-id/what-are-agent-identities>. Accessed 2026-11-30. `src-ati-discover-entra-agent-identities`.
- Model Context Protocol project. *Enterprise-Managed Authorization extension (MCP documentation)*. 2026-07-28. <https://modelcontextprotocol.io/extensions/auth/enterprise-managed-authorization>. Accessed 2026-11-30. `src-ati-discover-mcp-ema`.
- Model Context Protocol project. *Model Context Protocol specification 2026-07-28, Basic > Authorization (docs/specification/2026-07-28/basic/authorization/*.mdx at commit 1f91d49)*. 2026-07-28. <https://github.com/modelcontextprotocol/modelcontextprotocol/tree/main/docs/specification/2026-07-28/basic/authorization>. Accessed 2026-11-30. `src-ati-standards-mcp-auth-2026-07-28`.
- Mozilla Security Blog. *Fraudulent *.google.com certificate*. 2011-08-29. <https://blog.mozilla.org/security/2011/08/29/fraudulent-google-com-certificate/>. Accessed 2026-11-30. `src-ati-history-mozilla-diginotar`.
- Mozilla. *Mozilla Root Store Policy, Version 3.1 (effective 1 July 2026)*. 2026-07-01. <https://www.mozilla.org/en-US/about/governance/policies/security-group/certs/policy/>. Accessed 2026-11-30. `src-ati-history-mozilla-root-policy`.
- NIST. *NIST SP 800-63-4 Digital Identity Guidelines (CSRC publication page)*. 2025-07. <https://csrc.nist.gov/pubs/sp/800/63/4/final>. Accessed 2026-11-30. `src-ati-standards-nist-sp800-63-4`.
- npm registry / Beltic. *@belticlabs npm packages (kya, kya-core, verifier, agent-signer, agent-risk-sdk, wizard): registry metadata and kya/kya-core/verifier 1.3.3 tarballs*. 2026-09-15. <https://www.npmjs.com/org/belticlabs>. Accessed 2026-11-30. `src-ati-projb-beltic-npm`.
- npm. *npm registry download counts API (last month, 2026-10-31 to 2026-11-29)*. 2026-11-29. <https://api.npmjs.org/downloads/point/last-month/>. Accessed 2026-11-30. `src-ati-discover-npm-downloads`.
- Office for Digital Identities and Attributes (GOV.UK blog). *Final release of the 1.0 trust framework: what does it mean for you?*. 2026-06-10. <https://enablingdigitalidentity.blog.gov.uk/2026/06/10/final-release-of-the-1-0-trust-framework-what-does-it-mean-for-you/>. Accessed 2026-11-30. `src-ati-history-ofdia-tf10`.
- Office for Digital Identities and Attributes / DSIT. *Find registered digital verification services*. 2025-12-01. <https://www.gov.uk/guidance/find-registered-digital-verification-services>. Accessed 2026-11-30. `src-ati-history-uk-dvs-register`.
- Office for Digital Identities and Attributes / DSIT. *UK digital verification services trust framework (GOV.UK collection)*. 2024-09-13. <https://www.gov.uk/government/collections/uk-digital-identity-and-attributes-trust-framework>. Accessed 2026-11-30. `src-ati-history-uk-dvs-tf`.
- Okta. *Cross App Access (XAA) concept page*. date unknown. <https://developer.okta.com/docs/concepts/xaa>. Accessed 2026-11-30. `src-ati-discover-okta-xaa-docs`.
- Open Agent Identity Protocol (GitHub organisation). *openagentidentityprotocol/agentidentityprotocol: AIP spec, conformance suite, docs, GitHub*. 2026-01-20. <https://github.com/openagentidentityprotocol/agentidentityprotocol>. Accessed 2026-11-30. `src-ati-proja-aip-oaip-repo`.
- OpenA2A (GitHub organisation). *opena2a-standards/agent-identity-protocol (OpenA2A AIP spec), GitHub*. 2026-03-23. <https://github.com/opena2a-standards/agent-identity-protocol>. Accessed 2026-11-30. `src-ati-proja-aip-opena2a-repo`.
- OpenA2A. *OpenA2A homepage*. date unknown. <https://opena2a.org>. Accessed 2026-11-30. `src-ati-projb-opena2a-site`.
- OpenAI. *Buy it in ChatGPT: Instant Checkout and the Agentic Commerce Protocol*. 2025-09-29. <https://openai.com/index/buy-it-in-chatgpt/>. Accessed 2026-11-30. `src-ati-payments-openai-instant-checkout`.
- OpenBotAuth (GitHub organisation). *OpenBotAuth/openbotauth: registry, verifier, proxy, SDKs, WordPress plugin, GitHub*. 2025-11-17. <https://github.com/OpenBotAuth/openbotauth>. Accessed 2026-11-30. `src-ati-proja-oba-repo`.
- OpenID Foundation. *Artificial Intelligence Identity Management Community Group page*. date unknown. <https://openid.net/cg/artificial-intelligence-identity-management-community-group/>. Accessed 2026-11-30. `src-ati-standards-oidf-aiim-cg`.
- OpenID Foundation. *OpenID Continuous Access Evaluation Profile 1.0 (Final)*. 2025-08-29. <https://openid.net/specs/openid-caep-1_0.html>. Accessed 2026-11-30. `src-ati-standards-caep-1-0`.
- OpenID Foundation. *OpenID for Verifiable Credential Issuance 1.0 (Final)*. 2025-09-16. <https://openid.net/specs/openid-4-verifiable-credential-issuance-1_0.html>. Accessed 2026-11-30. `src-ati-standards-oid4vci-1-0`.
- OpenID Foundation. *OpenID for Verifiable Presentations 1.0 (Final)*. 2025-07-09. <https://openid.net/specs/openid-4-verifiable-presentations-1_0.html>. Accessed 2026-11-30. `src-ati-standards-oid4vp-1-0`.
- OpenID Foundation. *OpenID Shared Signals Framework Specification 1.0 (Final)*. 2025-08-29. <https://openid.net/specs/openid-sharedsignals-framework-1_0.html>. Accessed 2026-11-30. `src-ati-standards-ssf-1-0`.
- PayPal. *Agent Ready overview and ACP integration guide (PayPal Developer)*. date unknown. <https://developer.paypal.com/agent-ready/overview>. Accessed 2026-11-30. `src-ati-payments-paypal-agent-ready`.
- RFC Editor / IETF. *RFC 9396: OAuth 2.0 Rich Authorization Requests*. 2023-05. <https://www.rfc-editor.org/rfc/rfc9396.txt>. Accessed 2026-11-30. `src-ati-standards-rfc9396`.
- RFC Editor / IETF. *RFC 9421: HTTP Message Signatures*. 2024-02. <https://www.rfc-editor.org/rfc/rfc9421.txt>. Accessed 2026-11-30. `src-ati-standards-rfc9421`.
- RFC Editor / IETF. *RFC 9901: Selective Disclosure for JSON Web Tokens*. 2025-11. <https://www.rfc-editor.org/rfc/rfc9901.txt>. Accessed 2026-11-30. `src-ati-standards-rfc9901`.
- Skyfire Systems. *skyfire-xyz/draft-skyfire-oauth-kyapay-token repository (draft source)*. 2026-11-16. <https://github.com/skyfire-xyz/draft-skyfire-oauth-kyapay-token>. Accessed 2026-11-30. `src-ati-payments-kyapay-draft-repo`.
- Skyfire Systems. *skyfire-xyz/kyapay repository (data model, verification examples, Community Specification licence)*. 2026-09-11. <https://github.com/skyfire-xyz/kyapay>. Accessed 2026-11-30. `src-ati-payments-kyapay-repo`.
- Stripe. *Shared payment tokens (Stripe Docs, sellers variant)*. date unknown. <https://docs.stripe.com/agentic-commerce/concepts/shared-payment-tokens>. Accessed 2026-11-30. `src-ati-payments-stripe-spt-docs`.
- TechCrunch. *World launches tool to verify humans behind AI shopping agents*. 2026-03-17. <https://techcrunch.com/2026/03/17/world-launches-tool-to-verify-humans-behind-ai-shopping-agents/>. Accessed 2026-11-30. `src-ati-discover-techcrunch-agentkit`.
- UCP Authors. *Universal-Commerce-Protocol/ucp repository (overview, signatures, AP2 mandates extension) and central MAINTAINERS.md*. 2026-08-25. <https://github.com/Universal-Commerce-Protocol/ucp>. Accessed 2026-11-30. `src-ati-payments-ucp-repo`.
- Verifiable Intent contributors (README: maintained by Mastercard). *agent-intent/verifiable-intent repository (Verifiable Intent v0.1 draft spec and Python SDK)*. 2026-04-20. <https://github.com/agent-intent/verifiable-intent>. Accessed 2026-11-30. `src-ati-payments-vi-repo`.
- Verifiable Intent contributors. *Verifiable Intent website*. date unknown. <https://verifiableintent.dev/>. Accessed 2026-11-30. `src-ati-payments-vi-site`.
- Visa Inc.. *Visa Introduces Trusted Agent Protocol: An Ecosystem-Led Framework for AI Commerce*. 2025-10-14. <https://investor.visa.com/news/news-details/2025/Visa-Introduces-Trusted-Agent-Protocol-An-Ecosystem-Led-Framework-for-AI-Commerce/default.aspx>. Accessed 2026-11-30. `src-ati-payments-visa-tap-press`.
- Visa. *visa/trusted-agent-protocol repository (sample agent, CDN proxy, agent registry, merchant)*. 2025-10-28. <https://github.com/visa/trusted-agent-protocol>. Accessed 2026-11-30. `src-ati-payments-visa-tap-repo`.
- W3C. *Bitstring Status List v1.0 (W3C Recommendation)*. 2025-05-15. <https://www.w3.org/TR/vc-bitstring-status-list/>. Accessed 2026-11-30. `src-ati-standards-w3c-bsl`.
- W3C. *Verifiable Credentials Data Model v2.0 (W3C Recommendation)*. 2025-05-15. <https://www.w3.org/TR/vc-data-model-2.0/>. Accessed 2026-11-30. `src-ati-standards-w3c-vc2`.
- W3C. *Web Authentication: An API for accessing Public Key Credentials Level 1 (W3C Recommendation)*. 2019-03-04. <https://www.w3.org/TR/2019/REC-webauthn-1-20190304/>. Accessed 2026-11-30. `src-ati-history-webauthn1`.
- W3C. *Web Authentication: An API for accessing Public Key Credentials Level 3 (W3C Recommendation)*. 2026-08-25. <https://www.w3.org/TR/webauthn-3/>. Accessed 2026-11-30. `src-ati-history-webauthn3`.
- World / Tools for Humanity. *worldcoin/agentkit (archived; AgentBook contract, x402 integration)*. 2026-02-23. <https://github.com/worldcoin/agentkit>. Accessed 2026-11-30. `src-ati-discover-agentkit-repo`.
- x402 Foundation. *x402-foundation/x402 repository (specs v1/v2, SDKs, TSC.md, charter, audits)*. 2026-11-29. <https://github.com/x402-foundation/x402>. Accessed 2026-11-30. `src-ati-payments-x402-repo`.
- x402 Foundation. *x402.org*. 2026-10-27. <https://www.x402.org/>. Accessed 2026-11-30. `src-ati-payments-x402-site`.
- Yahoo. *Sender Best Practices (Yahoo Sender Hub)*. date unknown. <https://senders.yahooinc.com/best-practices/>. Accessed 2026-11-30. `src-ati-history-yahoo-sender`.

Claims cited (112): clm-ati-discover-001, clm-ati-discover-002, clm-ati-discover-007, clm-ati-discover-008, clm-ati-discover-012, clm-ati-discover-014, clm-ati-discover-015, clm-ati-discover-022, clm-ati-discover-025, clm-ati-discover-026, clm-ati-discover-027, clm-ati-discover-029, clm-ati-discover-037, clm-ati-discover-038, clm-ati-history-003, clm-ati-history-004, clm-ati-history-005, clm-ati-history-006, clm-ati-history-007, clm-ati-history-008, clm-ati-history-009, clm-ati-history-010, clm-ati-history-011, clm-ati-history-012, clm-ati-history-013, clm-ati-history-014, clm-ati-history-015, clm-ati-history-016, clm-ati-history-017, clm-ati-history-018, clm-ati-history-019, clm-ati-history-020, clm-ati-history-021, clm-ati-history-022, clm-ati-history-023, clm-ati-history-024, clm-ati-history-025, clm-ati-history-026, clm-ati-history-027, clm-ati-history-028, clm-ati-history-029, clm-ati-history-030, clm-ati-history-031, clm-ati-history-032, clm-ati-history-034, clm-ati-history-035, clm-ati-history-036, clm-ati-history-037, clm-ati-history-039, clm-ati-history-040, clm-ati-history-042, clm-ati-history-043, clm-ati-history-044, clm-ati-history-045, clm-ati-history-046, clm-ati-history-048, clm-ati-history-049, clm-ati-history-050, clm-ati-payments-002, clm-ati-payments-004, clm-ati-payments-005, clm-ati-payments-006, clm-ati-payments-008, clm-ati-payments-009, clm-ati-payments-014, clm-ati-payments-015, clm-ati-payments-016, clm-ati-payments-019, clm-ati-payments-021, clm-ati-payments-022, clm-ati-payments-023, clm-ati-payments-024, clm-ati-payments-025, clm-ati-payments-026, clm-ati-payments-031, clm-ati-payments-032, clm-ati-payments-033, clm-ati-payments-034, clm-ati-payments-041, clm-ati-payments-045, clm-ati-payments-046, clm-ati-payments-047, clm-ati-proja-001, clm-ati-proja-002, clm-ati-proja-004, clm-ati-proja-005, clm-ati-proja-010, clm-ati-proja-011, clm-ati-proja-012, clm-ati-proja-016, clm-ati-proja-027, clm-ati-proja-034, clm-ati-proja-035, clm-ati-projb-015, clm-ati-projb-026, clm-ati-projb-027, clm-ati-projb-030, clm-ati-standards-001, clm-ati-standards-002, clm-ati-standards-003, clm-ati-standards-004, clm-ati-standards-005, clm-ati-standards-008, clm-ati-standards-010, clm-ati-standards-012, clm-ati-standards-015, clm-ati-standards-029, clm-ati-standards-031, clm-ati-standards-032, clm-ati-standards-034, clm-ati-standards-035, clm-ati-standards-036.
<!-- references:end -->
