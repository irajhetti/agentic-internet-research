# How internet trust was built, and what it teaches agent trust

Stream: history. As of 30 November 2026. Evidence registry: [`sources/history.json`](sources/history.json)
(source ids `src-ati-history-*`, claim ids `clm-ati-history-NNN`, cited below in square brackets).

## Scope and method

Autonomous AI agents now browse, buy, book and send messages for people and businesses. A site,
API or merchant receiving a request from one needs answers to eight questions: who is this agent,
who operates it, is that owner verified, what authority was delegated, has it been security-assessed,
is the request cryptographically genuine, are its credentials still valid, and who is accountable if
it goes wrong.

None of these questions is new. The web, the DNS, email, card payments and online identity each
answered some of them over thirty years, under different governance models and with very different
results. This note traces those histories and draws out what transfers.

Method: every date and figure was checked against a primary source fetched on 30 November 2026.
rfc-editor.org and EUR-Lex refused automated fetches, so RFC dates come from the IETF Datatracker
and the eIDAS 2 deadline from the European Commission's summary; the Google Transparency Report
HTTPS dashboard renders only in JavaScript, so live Chrome figures were not captured. Operator
figures (Let's Encrypt, Google, FIDO Alliance) are company claims; the lessons are hypotheses. The
final section lists what was not verified.

## 1. Transport security and the Web PKI

### SSL to TLS 1.3

SSL began at Netscape. The last SSL version, 3.0, dated 18 November 1996, was only written down as
an IETF document in 2011, as a Historic record [clm-ati-history-001]. The IETF took the protocol over
as TLS 1.0 (RFC 2246, January 1999), deprecated SSL 3.0 in June 2015, published TLS 1.3 as RFC 8446
in August 2018, and formally deprecated TLS 1.0 and 1.1 in March 2021 [clm-ati-history-002].

The lesson is migration speed: about 25 years passed between SSL 3.0 and the deprecation of the
TLS versions that followed it. Protocol design was not the bottleneck; retiring old versions was,
because browsers could only drop one once enough of the web had moved.

### Certificate authorities, the CA/Browser Forum and root programmes

TLS tells you that you are talking to the holder of a key. Certificate authorities (CAs) tell you
which domain that key belongs to. The governance that grew around CAs is the closest historical
analogue to an agent-identity ecosystem, and it is not what most people assume.

The CA/Browser Forum is a voluntary, unincorporated association of certificate issuers and
certificate consumers (browser and application makers); its Bylaws and IPR Policy date from 2012
[clm-ati-history-003]. Its rules need both camps: a ballot passes only with at least two-thirds of
issuer votes and a majority of consumer votes [clm-ati-history-004]. That looks federated. In
practice the decisive power sits elsewhere: each browser or operating system runs its own root
programme and decides alone which CAs its users trust. Mozilla publishes a Root Store Policy (version
3.1, effective 1 July 2026), and Chrome's Root Program Policy requires that an included CA provide
value to users exceeding the risk of keeping it [clm-ati-history-050].

So the Web PKI is a set of competing issuers held to account by a handful of relying parties, each
able to expel any issuer unilaterally. The CA/Browser Forum writes the common rulebook; the root
programmes enforce it. Recent ballots show the balance of power: SC-081v3 (April 2025) schedules a
cut in maximum certificate lifetime from 398 days to 47 days, and in validation-data reuse to
10 days, between March 2026 and March 2029. All four big consumers (Apple, Google, Microsoft,
Mozilla) voted for it; no issuer voted against, though five abstained [clm-ati-history-005].

**Agent analogy.** An agent-identity system will have many issuers (model providers, platforms,
enterprises, identity verifiers) and comparatively few large relying parties (marketplaces, payment
networks, big retailers, browsers that host agents). History suggests the relying parties, not the
issuers, will end up setting the rules, and that a joint forum works only if relying parties can
eject an issuer without consensus.

### Extended Validation: a positive indicator that did not work

Extended Validation (EV) certificates added stricter checks on the legal entity behind a site and,
for years, a company name in the address bar. Chrome 77 (2019) moved that indicator into the Page Info
panel. Chrome's stated grounds were academic studies and its own field experiment, which removed EV UI
for a random set of users and found no change in behaviour metrics; its documentation concludes that
"the EV UI does not protect users as intended" [clm-ati-history-006]. In the same period Chrome
reversed its whole indicator model: from Chrome 68 (July 2018) it labelled every HTTP page "Not
secure", and from Chrome 69 it dropped the "Secure" label from HTTPS pages so that the unmarked
default is the safe one [clm-ati-history-007, clm-ati-history-008].

**Agent analogy.** "Verified agent" badges shown to people are the EV of agent trust. The evidence from
browsers is that people do not act on positive identity cues. Trust signals for agents will do work
when software consumes them (a merchant's checkout refusing an unverified agent, a payment network
declining an unscoped token), and much less when they are shown to a human.

### Let's Encrypt and ACME: making the right thing free and automatic

Let's Encrypt (run by ISRG) issued its first publicly trusted certificate on
14 September 2015. It first issued a million certificates in a day in September 2018 and more than
ten million in a day in late September 2025 [clm-ati-history-009]. Its issuance protocol became IETF
standard ACME (RFC 8555, March 2019), which replaced what the RFC itself called "a collection of ad
hoc mechanisms" for proving domain control [clm-ati-history-011].

The adoption curve is the most striking in this whole study. By Firefox telemetry, encrypted page
loads rose from below 30% to about 80% globally over roughly five years, and the US has been near 95%
for some time (Let's Encrypt's own figures) [clm-ati-history-010]. Google reported in February 2018
that over 68% of Chrome traffic on Android and Windows and over 78% on Chrome OS and Mac was already
protected, and 81 of the top 100 sites used HTTPS by default [clm-ati-history-007].

Two forces combined: Let's Encrypt removed cost and manual effort, and browsers made the old way
visibly worse with "Not secure" labels. Warnings without free, automated issuance would probably
have pushed small sites off the web rather than onto HTTPS (our interpretation).

**Agent analogy.** If binding an agent to a verified operator costs money or paperwork, only large
operators will do it, and relying parties cannot require it without shutting out small ones. A free,
automated issuer with an open protocol (an "ACME for agents") is probably a precondition for
enforcement. The move to 47-day certificates shows where a mature ecosystem ends up: short-lived
credentials renewed automatically, which suits agents created and retired in minutes.

### PKI failures: DigiNotar, Symantec, Entrust

The Web PKI's failures are as instructive as its successes.

**DigiNotar (2011).** A Dutch CA was fully compromised. Fox-IT's interim report found 531 fraudulent
certificates, including one for `*.google.com`, and about 300,000 unique IP addresses querying the
status of that certificate, over 99% of them in Iran [clm-ati-history-012]. The causes were mundane:
all CA servers in one Windows domain reachable with a single weak password, unpatched public web
servers, no secure central logging [clm-ati-history-013]. On 29 August 2011 Mozilla announced it
would revoke trust in the DigiNotar root because "the extent of the mis-issuance is not clear", even
though the rogue certificate itself had already been revoked; the updates shipped the next day
[clm-ati-history-014]. The rogue Google certificate came to light, and was revoked, only after a Chrome
user in Iran was warned about it [clm-ati-history-012].

**Symantec (2017-2018).** Symantec's PKI, which included Thawte, VeriSign, GeoTrust and RapidSSL,
had let other organisations issue certificates without adequate oversight. Chrome withdrew trust in
stages: Chrome 66 for certificates issued before 1 June 2016, Chrome 70 (October 2018) for the whole
old infrastructure. Symantec announced it intended to sell the business to DigiCert [clm-ati-history-015]. This was not a
breach but a pattern of governance failure, and the response was a planned, staged distrust of one of
the largest CAs on the web.

**Entrust (2024).** Chrome announced in June 2024 that Chrome 131 and later would distrust new
certificates from Entrust roots with an earliest Certificate Transparency timestamp after
11 November 2024, citing a pattern of behaviour in public incident reports [clm-ati-history-016].
Certificates issued before the cut-off kept working.

**Agent analogy.** Three things carry over. First, an issuer of agent credentials is a high-value
target, and its operational security will fail in ordinary ways. Second, relying parties need a
mechanism to distrust an issuer quickly and in stages, not only revoke individual credentials. Third,
the Entrust case shows that the ability to distrust "everything issued after date X" depends on
having trustworthy issuance timestamps, which is what Certificate Transparency provided.

### Certificate Transparency: making issuance auditable

Certificate Transparency (CT) was published as experimental RFC 6962 in June 2013, with the stated
aim that clients would eventually refuse certificates not recorded in public logs; version 2.0
followed as RFC 9162 in 2021 [clm-ati-history-017]. Chrome required CT for a certificate to receive EV
status from January 2015, and for every publicly trusted certificate issued after 30 April 2018
[clm-ati-history-018]. Chrome and Apple now both require certificates to carry signed timestamps from
several independent logs, and non-compliant certificates simply fail [clm-ati-history-019].

CT changed governance without changing who issues: anyone can now see every certificate issued for
any name, so mis-issuance is detectable after the fact by anyone.

**Agent analogy.** This is probably the most transferable mechanism of all. An append-only public log
of agent credentials issued (which agent, which operator, which scopes, which issuer) would let
operators spot credentials issued in their name, let researchers audit issuers, and let relying
parties require proof of logging. It also answers "who is accountable": the log fixes which issuer
vouched for which agent, and when.

## 2. DNSSEC and DANE: a single root and slow uptake

DNSSEC, which signs DNS answers, was specified in RFC 4033 in March 2005. DANE, which lets a domain
publish its own TLS keys in signed DNS and so bypass CAs, followed in RFC 6698 (2012), with a mail
variant in RFC 7672 (2015) [clm-ati-history-020]. The governance is the most centralised in this
study: one root key, operated by IANA through public key ceremonies with Trusted Community
Representatives and independent SOC 3 audits [clm-ati-history-022].

Adoption has been slow. APNIC's measurements put the share of users behind validating resolvers at
39.7% just before, and 40.6% just after, the root key roll of 11 October 2026 [clm-ati-history-021].
The share of signed domains was not found in a fetchable primary source. Email chose a parallel path:
MTA-STS (RFC 8461, 2018) lets mail servers require authenticated TLS using ordinary Web PKI
certificates instead of DNSSEC [clm-ati-history-023]. That MTA-STS was designed partly because
DNSSEC deployment lagged is this report's interpretation.

**Agent analogy.** A cryptographically elegant, centrally rooted design did not achieve adoption on
its own merits after two decades, because no dominant relying party made validation mandatory and
the operational cost fell on many small operators. An agent-trust design that depends on every
domain or every operator doing something hard, without a forcing function, should expect the same
curve. DANE's idea (a domain vouches for its own keys) remains attractive for agents tied to a
business domain, but it inherits DNSSEC's deployment problem.

## 3. Email: SPF, DKIM, DMARC and the 2024 bulk-sender rules

Email is the closest analogue to agent messaging: anyone can send, the protocol has no built-in
sender identity, and abuse is cheap. The industry answered with three layered standards: SPF
(published as RFC 7208 in 2014), DKIM (Internet Standard RFC 6376, 2011) and DMARC (Informational
RFC 7489, 2015) [clm-ati-history-024]. DMARC ties a visible From: domain to authenticated mail and
lets the domain owner request reports. After years as an Informational document, DMARCbis was
published in May 2026 as Proposed Standard RFC 9989, with reporting split into RFC 9990 and 9991
[clm-ati-history-025].

The standards existed for a decade before adoption became universal among large senders. What moved
it was two mailbox providers. Google announced in October 2023 that from February 2024 anyone
sending more than 5,000 messages a day to Gmail must authenticate, offer one-click unsubscribe and
stay under a spam threshold; Yahoo backed the same changes [clm-ati-history-026]. The detailed rules
require SPF, DKIM and a DMARC record of at least `p=none` with From: alignment for bulk senders, SPF
or DKIM for everyone, and reported spam below 0.3% [clm-ati-history-027]. Google says that its
earlier, lighter requirement had already cut unauthenticated mail reaching Gmail users by 75%
[clm-ati-history-028].

Note the design of the mandate: `p=none` is a monitoring policy. The providers required senders to
publish identity and accept reporting, not to block their own failing mail. That lowered the cost of
compliance and still gave receivers what they needed: an accountable domain for every bulk stream.

BIMI sits on top. It shows a brand's logo only for mail that passes DMARC at enforcement, and Gmail
and Apple also require a Verified Mark Certificate proving rights to the trademark
[clm-ati-history-029]. BIMI is still an Internet-Draft, not an RFC [clm-ati-history-030]. It is, in
effect, EV for email: a positive indicator tied to legal-entity checks, used partly as an incentive to
push DMARC enforcement. Whether it changes recipient behaviour was not measured by any source found.

**Agent analogy.** This is the likeliest adoption path for agent trust. A few large receivers
(marketplaces, payment networks, large retailers, platforms that serve agent traffic) could announce
that unauthenticated agent traffic above a volume threshold will be throttled or refused, with a few
months' notice: light requirements for everyone, stronger ones above the threshold, monitoring before
enforcement, and reports back to the operator, which would learn which of "its" agents are being
impersonated.

## 4. Payments: EMV, 3-D Secure, tokenisation and SCA

Card payments solved delegated authority earlier and more completely than the web did, under a very
different governance model: a consortium of networks plus regulators.

EMVCo, formed in 1999, is owned by American Express, Discover, JCB, Mastercard, UnionPay and Visa,
and manages the EMV chip, 3-D Secure and payment tokenisation specifications [clm-ati-history-031].
EMV 3-D Secure authenticates the cardholder for card-not-present payments. Network tokenisation replaces the card number with a token that "is constrained in how it
can be used", for example to a specific merchant, device or payment scenario, and EMVCo registers token
service providers so each is uniquely identifiable [clm-ati-history-032]. EMVCo has already published
guidance on using the EU Digital Identity Wallet inside 3-D Secure, and had version 2.4.0.0 drafts
out for comment in November 2026 [clm-ati-history-033].

Regulation forced strong authentication into e-commerce. PSD2 strong customer authentication applied
in law from 14 September 2019, but the European Banking Authority set 31 December 2020 as the
migration deadline for e-commerce card payments [clm-ati-history-034]. In the UK the FCA extended its
own deadline several times, finally to 14 March 2022, citing industry readiness
[clm-ati-history-035].

**Agent analogy.** A network token is already a scoped, revocable, delegated credential: it can be
issued for one merchant or one device without exposing the underlying account. That is very close to
what "the agent may spend up to £50 at this shop this week" requires, and payment networks are
extending it to agents (covered by other streams of this project). The SCA history adds a warning on
timing: even with legal force, the deadline slipped by about two and a half years in the UK because
merchants, not the regulated firms, had to change. Mandates for agent authentication that depend on
every merchant integrating something will slip in the same way.

## 5. Identity and delegation: OAuth, OpenID Connect, passkeys and state frameworks

### OAuth and OpenID Connect

OAuth 2.0 (RFC 6749, October 2012) became the standard way to delegate limited access to a third
party without sharing a password. Its security guidance was consolidated only in January 2025 as
RFC 9700, and OAuth 2.1 was still an active draft in October 2026 [clm-ati-history-036]. The pieces
most relevant to agents already exist: Token Exchange (RFC 8693, 2020) defines how to obtain tokens
for impersonation and delegation, and DPoP (RFC 9449, 2023) sender-constrains tokens with proof of
possession so replayed tokens can be detected [clm-ati-history-037]. OpenID Connect Core 1.0 (final February 2014) added a standard
identity layer [clm-ati-history-038].

Governance is open standards plus competing identity providers, each relying party choosing which
to accept, with no root programme and no public log. Adoption came from developer convenience, not a
mandate (our reading).

**Agent analogy.** OAuth is the default substrate for "what authority was delegated", but it took over
twelve years to write down how to deploy it safely. Agents acting at machine speed make bearer tokens,
broad scopes and long-lived refresh tokens costlier; sender-constrained, short-lived tokens are the
parts to insist on from the start.

### WebAuthn and passkeys

WebAuthn became a W3C Recommendation on 4 March 2019 (Level 1) and reached Level 3 on 25 August 2026
[clm-ati-history-039]. On 5 May 2022 Apple, Google and Microsoft jointly committed to let users reach
their FIDO sign-in credentials ("passkeys") across their devices [clm-ati-history-040]; that consumer
uptake followed mainly from this platform support is our interpretation, not a measured result. The FIDO
Alliance reports a 2024 survey in which 53% of respondents had enabled passkeys on at least one
account (an industry-commissioned figure) [clm-ati-history-041].

**Agent analogy.** Passkeys bind a credential to an origin cryptographically, which is what agent
request signing needs, and their adoption waited for platform owners to ship them. The platforms that
host agents (model providers, agent runtimes, browsers) will probably decide whether agent keys are
hardware-backed and bound.

### eIDAS 2 and the EU Digital Identity Wallet

The EU chose a regulatory route. Regulation (EU) 2024/1183 has entered into force and requires
Member States to provide EU Digital Identity Wallets by the end of 2026 [clm-ati-history-042]. The
Commission adopted implementing regulations on core wallet functions and certification on
4 December 2024, on wallet and relying-party registration on 7 May 2025, and on trust services on
30 July 2025 [clm-ati-history-043]. The model is state-issued identity, certified wallets and
registered relying parties: the most top-down approach in this study.

### The UK: trust framework, Data (Use and Access) Act 2025 and a statutory register

The UK chose a certified-market model. The Data (Use and Access) Act 2025 received Royal Assent on
19 June 2025; its Part 2 creates a statutory trust framework for digital verification services,
supplementary codes and a register [clm-ati-history-044]. The register became statutory on
1 December 2025, and anyone can use it to check whether a provider holds a valid certificate
[clm-ati-history-045]. The first statutory revision, renamed the "UK digital verification services
trust framework" (version 1.0), was published on 9 June 2026 [clm-ati-history-046]. The Office for
Digital Identities and Attributes estimates 275 UK firms in the sector, with about £2 billion of
annual revenue in 2024 to 2025 [clm-ati-history-047].

**Agent analogy.** The UK model (government rules, independent certification, competing private
providers, a public register anyone can query) is a workable template for "has this agent operator
been verified and assessed". The EU model shows a state can mandate issuance, but on a multi-year
timetable that agent deployment will not wait for.

## Comparison

| System | First spec / milestone | Governance model | Who forced adoption | Adoption signal (source) | Notable failure | Agent-trust analogue |
|---|---|---|---|---|---|---|
| SSL/TLS | SSL 3.0 1996; TLS 1.0 1999; TLS 1.3 2018 | Open IETF standard | Browsers dropping old versions | Old versions deprecated 2015 and 2021 [002] | Slow retirement of weak versions | Request signing and channel security for agent calls |
| Web PKI (CAs, CA/B Forum, root programmes) | CA/B Forum bylaws 2012 | Competing issuers; few relying parties each run a root programme | Browser root programmes | 47-day certificates scheduled by 2029 [005] | DigiNotar 2011, Symantec 2017-18, Entrust 2024 [012-016] | Issuers of agent credentials held to account by large relying parties |
| Extended Validation | EV indicator removed Chrome 77, 2019 | CA/B Forum guidelines | None in the end | No measured user effect [006] | Indicator ignored by users | "Verified agent" badges shown to humans |
| Let's Encrypt and ACME | First cert 2015; RFC 8555 2019 | Non-profit issuer; open protocol | Free and automated issuance plus browser "Not secure" | Under 30% to about 80% encrypted loads (Firefox) [010] | (none major found) | Free, automated agent-credential issuance |
| Certificate Transparency | RFC 6962 2013; Chrome enforced 2018 | Independent logs; browser log policies | Chrome and Apple refusing unlogged certs | All public certs must be logged [018, 019] | Depends on log operators | Public append-only log of agent credentials |
| DNSSEC and DANE | RFC 4033 2005; DANE 2012 | Single root key (IANA) with ceremonies | No dominant enforcer | About 40% of users validate (2026) [021] | Low uptake; parallel MTA-STS | Domain-anchored agent keys |
| SPF, DKIM, DMARC | DKIM 2011; SPF 2014; DMARC 2015; DMARCbis 2026 | Open standards; receivers decide | Gmail and Yahoo 2024 bulk-sender rules | Unauthenticated mail to Gmail down 75% (Google) [028] | p=none allowed at first | Volume-tiered authentication of agent traffic with reporting |
| BIMI | Draft only | Industry working group plus mark verifiers | Logo display incentive | Not measured | Not an RFC | Brand-verified agent display |
| EMV, 3-D Secure, tokenisation | EMVCo 1999 | Network consortium | Networks and liability rules | Tokens scoped to merchant/device [032] | (not studied) | Scoped, revocable spending credentials for agents |
| PSD2 / UK SCA | Applied 2019; UK e-commerce 2022 | Regulator | Law | Deadline slipped about 2.5 years in UK [034, 035] | Merchant readiness | Regulated step-up authentication for agent payments |
| OAuth 2.0, OIDC | 2012; 2014 | Open standards; competing identity providers | Developer convenience | Security BCP only in 2025 [036] | Bearer-token misuse (implied by BCP) | Delegated authority, token exchange, DPoP |
| WebAuthn, passkeys | W3C Rec 2019; L3 2026 | W3C/FIDO; platform vendors | Apple, Google, Microsoft shipping it | 53% enabled at least one (FIDO survey) [041] | Slow until platform support | Hardware-backed, origin-bound agent keys |
| eIDAS 2 / EUDI wallet | Regulation 2024; wallets by end 2026 | State-issued, certified wallets, registered relying parties | Regulation | Implementing acts 2024-25 [043] | Timetable risk | State-backed verification of agent owners |
| UK DVS framework, DUAA 2025 | Act 2025; register statutory Dec 2025 | Government rules, certified private providers, public register | Statute plus market | 275 firms, about £2bn revenue (OfDIA) [047] | Too early to judge | Certified agent-operator verification with public register |

Numbers in square brackets are claim ids `clm-ati-history-NNN`.

## Lessons for agent trust

These are hypotheses drawn from the history above, not established facts [clm-ati-history-048,
clm-ati-history-049].

1. **Relying parties set the rules.** In every successful case a small number of receivers (browsers,
   mailbox providers, card networks) made adoption happen by refusing or degrading what did not
   comply: "Not secure" labels, CT enforcement, the 2024 bulk-sender rules. Issuers and senders did not
   adopt voluntarily at scale. An agent-trust standard needs commitments from large receivers of agent
   traffic, not only from agent builders.

2. **Make compliance free and automatic before you make it mandatory.** HTTPS adoption needed both
   Let's Encrypt and browser pressure. Agent credentials should be obtainable through an open,
   automated protocol at no cost, or enforcement will exclude small operators and small businesses.

3. **Start with publish-and-report, then enforce.** DMARC `p=none` let receivers demand an accountable
   identity without forcing senders to risk losing mail. An agent-trust rollout can begin by requiring
   agents to identify their operator and accept abuse reports, before requiring verified credentials.

4. **Tier by volume.** Gmail's 5,000-messages-a-day threshold puts the burden where the risk is. A
   hobbyist agent making ten requests should not need the verification of a fleet placing thousands
   of orders.

5. **Log everything that is issued.** Certificate Transparency turned trust in issuers into something
   anyone can audit, and gave relying parties the timestamps they needed to distrust a failing issuer
   without breaking everyone. A public log of agent credentials is the single most transferable
   mechanism found.

6. **Plan for issuer failure, not just credential revocation.** DigiNotar, Symantec and Entrust show
   that issuers fail through ordinary security lapses and governance drift. Relying parties need a
   documented, staged way to distrust an issuer, and the ecosystem needs more than one issuer.

7. **Prefer short-lived, scoped, bound credentials.** The Web PKI is moving to 47-day certificates;
   payment tokens are constrained to a merchant or device; DPoP binds tokens to keys. Agents should get
   narrow, short-lived credentials renewed automatically, so that a leak has limited reach.

8. **Do not rely on indicators shown to people.** EV failed as a user signal. Agent-trust signals will
   mostly be read by machines: checkout systems, payment risk engines, API gateways.

9. **Central roots are fragile in adoption, not only in security.** DNSSEC's single, carefully run root
   has not produced majority validation in twenty years. A design whose security depends on every
   participant doing something hard needs a forcing function or it will stall.

10. **Accountability needs a public register.** The UK statutory register, EMVCo's token-service-provider
    registry and the CA/B Forum's public ballots all make it possible to ask who vouched for whom, under
    which rules. An agent ecosystem needs an equivalent for operators and issuers, queryable by anyone.

11. **Expect deadlines to slip when the burden falls on the many.** UK SCA slipped about two and a half
    years because merchants had to integrate. Mandates needing every small business to change will slip
    too; those a few platforms can meet will not.

12. **State and market frameworks will coexist.** EMVCo's guidance on using the EU wallet inside
    3-D Secure suggests the practical path: existing transaction protocols consuming state-backed
    identity, rather than one system replacing another.

## Evidence against, and limits

- The relying-party-enforcement pattern has a counter-case in DNSSEC and DANE, where a technically
  strong design with a single root did not need issuers to cooperate but still stalled. Enforcement
  alone does not explain outcomes; cost of deployment and who bears it matter as much.
- Concentration is a risk, not only a lever. The same browser power that ended EV and distrusted
  Symantec means a few companies decide who is trusted on the web. An agent-trust system that copies
  the model copies that concentration.
- Let's Encrypt's own retrospective attributes its present (late 2025) growth in issuance volume to
  growth of the web as a whole, so recent issuance growth should not be read as new HTTPS adoption.
- BIMI uses a positive indicator as an incentive to adopt DMARC enforcement, so lesson 8 may be too
  strong.
- Several adoption figures are operator or industry-body claims (Let's Encrypt, Google, FIDO Alliance).

## What was not verified

- Live Google Transparency Report HTTPS percentages (JavaScript-only page); the Let's Encrypt stats
  page values were also not extractable. Figures above are from dated primary statements instead.
- Netscape SSL 1.0/2.0 dates, Firefox 70's EV change, Safari's EV treatment, the date the CA/B Forum
  first adopted the EV Guidelines and Baseline Requirements, the DNS root signing date (2010) and the
  date Gmail made BIMI generally available: not confirmed from a primary source in this session.
- Exact Article 5a/5f wording of Regulation (EU) 2024/1183 and the date relying parties must accept
  wallets: EUR-Lex blocked automated access.
- The Fox-IT final DigiNotar report (2012): only the September 2011 interim report was read.
- Share of DNSSEC-signed domains, DANE and MTA-STS deployment, DMARC enforcement rates, 3-D Secure 2
  and network-token volumes, UK chip-and-PIN rollout dates: no fetchable primary figure was found.
- No named projects were specified for this stream, so no "not found" entries apply.
