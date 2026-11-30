# Small-business adoption: low-cost tiers

How a real small UK business could take the ideas in this reference implementation without
building it. Three tiers, cheapest first. Most small businesses should stop at tier 0 or tier 1.

**About the numbers.** No price below has been checked against a vendor's current price list in
this research session. Cash figures are ranges marked **unverified estimate**, with the
assumptions stated, and must be checked before anyone relies on them. Time is given in hours so
that each business can apply its own value of time. (Conflict of interest: this project is
affiliated with a company that sells websites to UK small businesses. Nothing here recommends a
supplier.)

## Tier 0: be readable and accurate (cash cost: often nil)

What: make sure agents and search engines that read the web get correct facts.

- **Accurate listings** on the places agents and people already look: map and business
  profiles, marketplaces and delivery platforms the business already uses. Same name, address,
  phone, opening hours, prices and policies everywhere.
- **Structured data** on the existing site: schema.org JSON-LD for the business type
  (`LocalBusiness` or a subtype such as `Bakery`), `OpeningHoursSpecification`, and for any product
  sold online `Product` + `Offer` with price and availability, `MerchantReturnPolicy` and
  `OfferShippingDetails` (see `src/pages.mjs` for a working example).
- **Plain policies page** for delivery, returns and cancellations, in words a person and a parser
  can both follow.
- **robots.txt and a sitemap** that let the crawlers the business wants in.
- **llms.txt** (an informal proposal, not a standard): a short Markdown summary with links. Cheap to
  add; we have no evidence yet about how much agents use it.

Effort assumptions: someone comfortable editing their own website or listing; a small catalogue
(under 50 items). Rough effort: 2 to 8 hours to set up, about 1 hour a month to keep prices,
stock and hours correct (unverified estimate, from building this sandbox rather than from field data).
Cash: usually nothing beyond the existing website, if the site builder lets you add JSON-LD.
Risk: stale data is worse than none, because an agent will quote it confidently.

## Tier 1: use the platform's features (cash cost: within or near an existing subscription)

What: if the business already sells through a hosted commerce or booking platform (for example
Shopify, Wix, Square or Squarespace), use the structured data, catalogue feeds, product APIs and
any agent or AI-shopping channels the platform itself offers, rather than building anything.

- Check whether the platform already outputs `Product`/`Offer` JSON-LD and keeps price and
  availability current.
- Check whether it exposes a catalogue feed or API, and whether it offers an opt-in to agent or
  AI-assistant shopping channels. Record the status as the research registry does: public
  production, beta, announced, or not found.
- Prefer the platform's own checkout, payments, refunds and fraud tools; do not hand-build
  approval or spending-limit logic on top.
- Read the platform's terms for anything about automated or agent orders.

Cash: unverified estimate, £0 to roughly £50 a month extra on top of an existing plan, assuming
any agent features are bundled or sold as an app; some may need a higher plan. Check each
platform's current pricing page. Effort: 2 to 10 hours to review and switch on, assuming the
catalogue is already on the platform (unverified estimate).

## Tier 2: hosted API + OAuth (cash cost: real, ongoing)

What: the pattern in this repository: an API, delegated authorisation with scopes and spending
limits, human approval for risky orders, idempotent checkout, an audit trail, optionally agent
signatures and an MCP endpoint.

When it makes sense: many repeat orders that agents could place (for example regular wholesale
or office orders), or a business whose platform cannot express its rules (custom delivery slots,
made-to-order items, deposits).

What it really involves:

- Hosting with TLS, monitoring, backups and security updates.
- An identity provider or a well-reviewed OAuth server library rather than hand-written code.
- A payment provider's own APIs for payments and refunds, never card data on your own server.
- A security review, a privacy notice covering agent access, and someone on call.

Cash: unverified estimate, assuming managed hosting and an outsourced developer: hosting and
services roughly £20 to £200 a month; build cost from about £2,000 to well over £20,000 depending
on scope and who builds it; ongoing maintenance on top. These ranges are wide because we have no
field data; treat them as placeholders for a costed study.

## A sensible order

1. Tier 0 everywhere: accurate listings and structured data. Cheapest, helps people too.
2. Tier 1 if you already sell online: switch on what your platform provides.
3. Tier 2 only with a clear volume of agent-driven orders, and preferably on a platform or
   provider that implements the protocols for you rather than in-house code.

## What this sandbox can and cannot tell a business

It shows that the controls are implementable and testable in a few thousand lines without
dependencies. It does not show that agents will come, that any protocol will win, or what it
costs to run safely at scale.
