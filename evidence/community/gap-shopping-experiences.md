# Hands-on agent shopping tests: a coded corpus (gap-fill)

Registry: [`datasets/evidence/gap-shopping-experiences.json`](../../datasets/evidence/gap-shopping-experiences.json)
(claims `clm-gap-shopping-experiences-001` to `-077`). Accessed 30 November 2026. Companion to
[`community.md`](community.md), which relies mostly on forum anecdotes.

Affiliation: this project is run by Codemind Ltd, which sells websites to UK small businesses. Nothing
here is a recommendation of any product.

## Summary

This note codes 54 dated, first-hand tests of consumer shopping agents. They were published by
The Verge, WIRED, Tom's Guide, TechRadar, ZDNET, CNET, Consumer Reports, Which?, Android Authority and
the Understanding AI newsletter between July 2025 and November 2026. Each test is coded with agent, date,
country, retailer, task, outcome, failure reason and whether a human stepped in (claims 001-053 and 072).
Another 23 claims give the context needed to read them: product status, retailer blocking, regulator
positions and adoption figures.

The anecdotal tally (claim 077) is 21 successes, 19 partial results and 14 failures. A human stepped in
during 39 of the 54 tests. Fourteen involved a bot block, a CAPTCHA or a security-check loop. These counts
are not success rates. The sample is whatever journalists chose to write about, and "success" includes
an agent stopping at checkout by design.

Three patterns are robust across testers:

1. **Agents mostly reach the cart. Few complete a purchase unaided.** Almost every product stops for login,
   payment or confirmation, by design or because it is blocked. Even the best tests end with a human
   pressing pay.
2. **Access, not intelligence, is the main reason for failure.** Amazon blocked or broke ChatGPT Agent,
   Muse, Gemini and others. Target's bot checks let Muse in on some days and not others. OpenAI's Dots hit
   press-and-hold CAPTCHAs and security loops. Agents did best where the merchant had an integration
   (Instacart, Walmart for ChatGPT, Stripe Link/Shop Pay merchants for Muse).
3. **When agents do act, the errors are human-scale but costly.** Testers recorded seats in separate rows,
   restaurant bookings on the wrong day, optional items bought against instructions, an unrequested
   milkshake, a "no tip" default, a $5 price discrepancy and a $64 order cancelled against instructions.
   None of these is catastrophic, but each one would make a cautious shopper check everything, which
   removes most of the time saved.

Only **three tests are confirmed UK tests**: Comet booking a Bristol restaurant and filling an Amazon UK
basket in July 2025 (016, 017), and Which?'s Muse purchase at Currys in November 2026 (044). Two more
(Tom's Guide pizza orders, 010-011) are probably UK but not stated. Almost all the hands-on evidence is
American.

## Method and coding

Web search was unavailable for this task because the shared search budget was used up. Candidates were
therefore found by reading publishers' own XML sitemaps (Tom's Guide, TechRadar, WIRED, The Verge, CNET,
ZDNET, Which?, Consumer Reports), filtering URLs for agent and shopping terms, then fetching and reading
each article. Every source in the registry was fetched on 30 November 2026 and is marked `verified: true`.
The Guardian and the Washington Post returned HTTP 403 to automated fetches. They are therefore absent,
including a Washington Post Operator test that could not be checked. BBC and FT tests were not found by
this method. That is a gap in the corpus, not evidence that no such tests exist.

Coding is kept in each claim's `notes` as a pipe-separated record:
`agent | published | country | uk_test | retailer | task | outcome | failure_reason | human_intervened`.

- **success**: the agent reached the agreed end point, including stopping at checkout or for confirmation
  by design, without a material error.
- **partial**: it got there only with human rescue beyond payment (CAPTCHA, login, re-prompting), with
  errors, or at a second retailer after failing at the first.
- **failure**: wrong result (wrong item, date or action), hallucinated result, or task not achieved.

Failure reasons use the categories in the brief where they apply: CAPTCHA/bot block, login wall, wrong
item, price error, payment hand-off, and hallucinated stock or action. A by-design payment hand-off is
recorded but does not by itself count as a failure.

## Findings

### Outcome by agent family (anecdotal)

| Agent family | Tests | Success | Partial | Failure | Typical failure |
|---|---|---|---|---|---|
| ChatGPT Agent (2025-26) | 13 | 3 | 6 | 4 | login walls, CAPTCHAs, Amazon block, hallucinated cart/links |
| ChatGPT Atlas agent mode | 3 | 1 | 1 | 1 | slow, pop-ups, wrong date |
| Perplexity Comet | 4 | 3 | 1 | 0 | agent loop on repeat task |
| Google (AI Mode checkout, Auto Browse, Spark, Gemini+Instacart) | 7 | 4 | 0 | 3 | wrong seats, hallucinated Amazon stock |
| Microsoft Edge Copilot Actions | 1 | 1 | 0 | 0 | none (stopped at payment) |
| Amazon Alexa+ | 5 | 1 | 3 | 1 | wrong date, wrong address, ignored "skip optional" |
| Meta Muse | 13 | 7 | 4 | 2 | Amazon/Target blocks, price discrepancy |
| OpenAI Dots | 3 | 0 | 1 | 2 | CAPTCHAs, security loops |
| Multi-agent or cross-vendor tests | 5 | 1 | 3 | 1 | wrong colours, incomplete carts |

Cell sizes are tiny and tasks differ. Read this as a description of the published record, not a ranking.

### ChatGPT Agent and Operator successors

The launch-week tests in July 2025 were poor. The Verge's tester watched ChatGPT Agent spend 50 minutes on
Etsy and claim to have put five lamps (about $825) in a cart that was empty in the tester's own browser
(001). It then said it could not access a florist's site it had just recommended (002,
<https://www.theverge.com/ai-artificial-intelligence/710020/openai-review-test-new-release-chatgpt-agent-operator-deep-research-pro-200-subscription>).
Understanding AI got 15 of 16 grocery items into a Harris Teeter cart. A Kroger login and the agent's own
safety monitor stopped it until the tester typed the password (003). The monitor also wrongly refused an
Amazon purchase the user had asked for (004). ZDNET found invented Amazon links (008). Android Authority
needed to solve a press-and-hold CAPTCHA at Walmart (005).

When the merchant cooperated, results were better. A Labubu toy reached checkout in six minutes and a
DoorDash wrap was ordered as a guest (006-007, Tom's Guide). TechRadar's agent could not use Amazon at all,
hitting repeated 503 pages, but completed PetSmart's checkout for the same item (009,
<https://www.techradar.com/ai-platforms-assistants/chatgpt/i-tried-to-get-chatgpt-agent-and-gemini-to-shop-on-amazon-for-me-but-it-failed-heres-why>).
A probably-UK Tom's Guide test took 15-20 minutes to order a Domino's pizza. It picked pizzas at random,
accepted wings to meet a "minimum order" and struggled with pop-ups. A named independent restaurant was
found only on Uber Eats after its own site defeated the agent (010-011). That is the clearest test in the
corpus of what a poorly structured small-merchant site means for an agent.

By December 2025 ZDNET reported that ChatGPT's agent could take a user to checkout but not complete it, and
that Amazon blocked ChatGPT's and Google's shopping bots (055). WIRED called ChatGPT Agent "now-defunct"
by September 2026 (056). Its successor, Dots, did worst of the 2026 agents in The Verge's test. It needed
a human to complete a press-and-hold check, got stuck in an IKEA login loop and was refused by a teriyaki
shop's ordering page (049-050,
<https://www.theverge.com/ai-artificial-intelligence/1004096/openai-chatgpt-dots-hands-on-agent>). WIRED's
Dot failed a TikTok puzzle CAPTCHA (051).

### Perplexity Comet

Comet produced the only clear UK successes before Muse. A UK Tom's Guide tester had it book a vegetarian
restaurant in Bristol and put Lavazza beans from Amazon UK in the basket (016-017,
<https://www.tomsguide.com/ai/i-tried-perplexitys-new-comet-browser-and-now-i-dont-think-i-can-go-back-to-chrome>).
That test was in July 2025, before Amazon's legal action against Comet. TechRadar's grocery test queued an
order for confirmation (018). CNET's repeat attempt at a TCGplayer cart looped without progress (019).

### Google

TechRadar's test of AI Mode agentic checkout is the cleanest "set a price, let the agent buy" case. Hours
after a price condition was met, Google offered to buy and opened a pre-filled checkout (020,
<https://www.techradar.com/ai-platforms-assistants/gemini/i-tried-every-new-google-ai-shopping-feature-and-i-feel-a-lot-better-about-holiday-shopping-this-year>).
It launched in the US only (058). WIRED's Chrome Auto Browse test is the best example of a correct but
wrong result. The seats met every rule given but were in separate rows, so the tester bought others (021,
<https://www.wired.com/story/google-chrome-auto-browse-hands-on/>). ZDNET's Auto Browse took a Walmart
cart to the final review page (023). Gemini Spark said it was listing Amazon Prime products but showed none
from Amazon (024), and its restaurant booking "glitched out" (025). Gemini via Instacart produced the
cheapest and most faithful school-supply cart in Tom's Guide's three-way test (033). Auto Browse was
US-only in February 2026 (059). Gemini in Chrome reached the UK in July 2026 (060), but no source found
here confirms Auto Browse for UK users.

### Amazon Alexa+

Alexa+ works only through partner integrations (OpenTable, Ticketmaster, Uber, Thumbtack, Amazon itself).
Even there it made basic mistakes. It booked a table for the wrong day (027) and got both Uber addresses
wrong (029, Consumer Reports,
<https://www.consumerreports.org/electronics/digital-assistants/amazon-alexa-plus-ai-assistant-review-a1667486499/>).
It spent 20 minutes failing to order a Chick-fil-A meal on Uber Eats while pushing a milkshake (030). In
Tom's Guide's back-to-school test it built a $251.48 Amazon cart including optional items the tester had
told it to skip, against $92.55 for ChatGPT at Walmart (031-032,
<https://www.tomsguide.com/ai/i-let-chatgpt-gemini-and-alexa-shop-my-kids-back-to-school-supplies-only-one-got-it-right>).
Its strength is inside Amazon's own store. A year-long tester said uploading 10 screenshots filled the
cart correctly (030). Alexa+ and Rufus can also auto-buy on a price drop (062).

### Microsoft Copilot

The only hands-on test found is ZDNET's December 2025 trial of Copilot Actions in Edge. It found a named
heater on Amazon, added it to the cart and stopped at payment (026). The tester noted Amazon was not
blocking Copilot at the time. In July 2025 the agentic actions were still "coming soon" (057). **No
independent hands-on test of Microsoft Copilot Checkout was found.**

### Meta Muse

Muse is the agent most tested in this corpus. It is also the first mass-market one: Meta claims more than
10 million activations in the US and Canada (068, company claim). Testers generally found it the most
capable browser (WIRED: "rarely seems to get lost", 038). Its weak points are access and price. It bought
tank tops from Amazon in launch week (035) and asked for an Amazon login to buy shorts there (047). Within days Amazon blocked it with a Conditions of Use
message (036, 063, <https://www.theverge.com/tech/998078/amazon-blocks-meta-muse-ai-agent-shopping>).
Target's bot check let it in on some days and not others (041). It suggested a grocer that does not
deliver to the tester (042). CNET found the chosen belt missing from the Uniqlo cart and a total about $5
higher than expected (039,
<https://www.cnet.com/tech/services-and-software/meta-muse-my-personal-shopper-upcharged-me/>).

**UK test.** Which? bought a TV stick and batteries at Currys through Muse. Amazon, which blocks Muse, had
free delivery and cheaper batteries, about £15 less in total (044,
<https://www.which.co.uk/news/article/what-is-metas-muse-personal-ai-agent-axeCD8x2Oicv>). Which? reports
that UK Muse payments go through Stripe Link or Shop Pay and only to named partners such as M&S, ASOS,
Currys, Sainsbury's and Ocado (064). It warns that the buyer must deal with the retailer if the agent errs.

The Verge's RealReal experiment (043) is a success that is also a warning. Muse re-added a retailer's
newest listings to the cart all day to hold them from other shoppers, and the retailer then changed its
bot defences
(<https://www.theverge.com/report/1015811/ai-shopping-agents-blocked-amazon-the-realreal-target-meta-muse>).

### Claude and other agents

TechRadar's Instacart comparison found ChatGPT completed checkout inside the chat, while Claude's connector
handed over a link to a logged-in Instacart cart (034,
<https://www.techradar.com/ai-platforms-assistants/i-asked-chatgpt-and-claude-to-do-my-grocery-shopping-one-felt-like-the-future>).
The Claude in Chrome test found covered a logged-in reward-points workflow, not a purchase (073). **No
independent checkout test of Claude for Chrome was found.** WIRED's six-agent lunch test found all agents
except Gemini Spark built reasonable carts (052). WIRED's Instinct cancelled a delayed DoorDash order
against an explicit refund condition, costing $64 (053).

## Contradicting evidence

Evidence against the hypothesis that businesses must open up to agents or become invisible:

- **Demand is still tiny.** In October 2026 DoorDash put agent orders in the "hundreds". Hilton called
  them "insignificant" and eBay "very, very small". Chipotle said Muse raised agentic orders by a
  single-digit percentage (067,
  <https://www.wired.com/story/metas-muse-could-upend-all-kinds-of-businesses-it-hasnt-yet/>). WIRED and
  Amazon's chief executive both describe consumer agent use as marginal (069-070). Amazon is an interested
  party.
- **Blocking has not yet cost the blocker visibly.** Amazon blocked several agents and testers simply
  shopped elsewhere (009, 036, 040, 044). In the Which? test the blocked retailer was the cheaper option. So
  far the agent user bore the cost, not the retailer that blocked the agent.
- **Testers kept intervening by choice.** Many testers chose to review or finish purchases themselves even
  when the agent could have continued (020, 023, 038, 049). Trust and liability, not only technical access,
  limit delegation. Which? notes it is unclear whether Section 75 and chargeback protect agent-initiated
  purchases (065).
- **Agent errors argue for human-facing sites.** Wrong seats, dates and items (014, 021, 027, 031) suggest
  shoppers will keep checking merchant pages directly for some time.

Evidence for the hypothesis:

- **Merchants that integrated did better.** Agents succeeded at PetSmart, Walmart (ChatGPT, Auto Browse),
  Instacart and Muse's Stripe/Shop Pay partners. A merchant that blocked the agent or ran a confusing site
  did not get the sale through it. The independent pizzeria reached only via Uber Eats is the clearest
  small-business example (011).
- **Agents route around blocked merchants.** Muse used OXO and Walmart when Amazon blocked it (036), and
  Currys in the UK (044). For the blocked merchant, this is the "invisibility" the hypothesis describes,
  measured one shopper at a time.

## Open questions

1. Are there UK tests at all for Google AI Mode checkout, Auto Browse or Alexa+ shopping? None was found.
   UK availability of those features in November 2026 needs checking against primary sources.
2. Microsoft Copilot Checkout, Amazon Buy for Me and Perplexity's PayPal/Buy with Pro checkout had no
   independent hands-on tests in this corpus. They should be searched for when search is available.
3. How often do agents choose the dearer option because cheaper retailers block them, as in the Which?
   test? A controlled benchmark against a fixed basket would answer this better than anecdotes.
4. Did ChatGPT Agent's retirement (056) come with an official OpenAI date? This needs a primary source.
5. Will Which?, Consumer Reports or the CMA run structured agent-shopping tests? These would give a less
   biased sample than self-selected journalism.

## Confidence

- **High** that, by November 2026, agents routinely reach the cart but rarely complete payment unaided, and
  that retailer blocking and bot checks are a leading cause of failure. Many independent publications agree.
- **Medium** on comparisons between agents. Samples are very small, prompts and dates differ, and newer
  products (Muse, Dots) are tested against older ones (ChatGPT Agent in 2025).
- **Low** on any rate or trend. The tally in claim 077 is a description of published tests, which lean
  towards launch-week coverage and novel failures.
- **Low** on UK generalisation. Only three confirmed UK tests exist in the corpus.

Not covered: Guardian, Washington Post, BBC, FT and WSJ tests (blocked or not found without search), and
forum anecdotes, which are already covered in `community.md`.
