# SPEC: CompareFundFees.com

**Purpose:** A buyer-side, agent-first reference site that decodes private fund fees, promotes, and waterfall clauses into plain English, hard dollar math on a fixed $100,000 check, and primary-document citations. Sister site to EveryTaxBreak, mirroring its link volume, footer taxonomy, agent endpoints, and trust layer.

**Core problem:** Sponsors hide the real cost of a fund behind two mechanisms:

1. **Base switching.** "1.5% on gross asset value" instead of equity quietly becomes about 4.5% a year at 65% leverage.
2. **Waterfall order.** A 100% GP catch-up, or deal-by-deal carry without an escrow clawback.

**Positioning:** Information, not legal or investment advice.

---

## 1. Global Rules

- Every page has a clean URL and a `.md` twin at the same path plus `.md` (e.g. `/fees/acquisition-fee-on-gross-price.md`).
- Every fee is expressed as dollars of drag on a **$100,000 check over 5 years**, not only as a percentage.
- Every benchmark carries a citation and a `Last verified: [date]` stamp.
- No sponsor money, ever (see Section 6).
- Data is published as `fees.md` and `fees.json` (CC BY 4.0), plus `llms.txt`.

---

## 2. Site Architecture & Sitemap

### 2.1 Top Navigation (5 links)

| Label | Path | Description |
|---|---|---|
| All fees | `/all` | Master A-Z directory of every fund fee, waterfall tier, expense pass-through, and promote trap |
| A to Z | `/a-to-z` | Alphabetical index by fee name, LPA clause, or SEC/ILPA benchmark |
| Decode a PPM | `/decode` | Interactive fee and waterfall calculator plus AI agent prompt. User enters deal numbers (or uploads a PPM) and sees total 5-year fee drag on a $100,000 check |
| For your agent | `/agent` | Prompt templates plus `fees.md`, `fees.json`, and `llms.txt` |
| My deal sheet | `/my-deal` | Saved fee and waterfall audit for the offering being evaluated. Exports as a comparison brief for a CPA, RIA, or attorney |

### 2.2 Core Directories & Hubs

| Path | Description |
|---|---|
| `/` | Hero, "What each fee actually costs on a $100,000 check over 5 years" visual scale, and a live filterable database |
| `/benchmarks` | Median, 25th, and 75th percentile fee tables by asset class: Multifamily Syndications, Private Credit, Venture Capital, Buyout PE, Search Funds, Non-Traded REITs, Reg A Offerings |
| `/fees/[slug]` | Individual Fee and Waterfall Clause Playbook (see 2.3) |
| `/special-cases/[slug]` | Deep-dive guides for hidden fee structures and waterfall traps |
| `/vehicles/[slug]` | Vehicle-by-vehicle fee structure comparisons: 506(b)/506(c) Syndication, Closed-End Fund, Open-End Evergreen Fund, Interval/Tender-Offer Fund, Non-Traded REIT, DST, SPV |

### 2.3 Fee Page Template (`/fees/[slug]`)

Each fee page contains:

1. Typical range
2. What base it is charged on
3. 5-year dollar drag on $100,000
4. Exact LPA language to look for
5. **Who executes the audit/negotiation** (the "Done by" block, see Section 5.1)

---

## 3. Footer Architecture (4 columns, ~46 links)

### Column 1: Topics (14 links)

| # | Topic | Path | Covers |
|---|---|---|---|
| 1 | Upfront & acquisition fees | `/topics/upfront-acquisition` | Acquisition fees, sourcing fees, organizational & offering (O&O) expenses, setup loads |
| 2 | Annual management fees | `/topics/management-fees` | Committed vs. invested capital, gross asset value (GAV) vs. NAV, step-downs after investment period |
| 3 | Carried interest & promotes | `/topics/carried-interest` | 20% standard split, tiered hurdles (80/20 to 70/30), deal-by-deal vs. whole-fund carry |
| 4 | Preferred returns & hurdles | `/topics/preferred-return` | Simple vs. compounding pref, cumulative vs. non-cumulative, IRR vs. equity multiple hurdles |
| 5 | GP catch-up mechanics | `/topics/gp-catch-up` | 100% vs. 50/50 catch-up, phantom profit acceleration, full catch-up math |
| 6 | Clawbacks & givebacks | `/topics/clawbacks` | GP excess carry clawbacks, net-of-tax carve-outs, escrow holdbacks, LP recallable distributions |
| 7 | Transaction & financing fees | `/topics/transaction-fees` | Debt placement/financing fees, loan guarantee fees, refinance fees, monitoring fees |
| 8 | Property & construction fees | `/topics/operating-fees` | Property management (% of EGI), construction management overrides, leasing commissions |
| 9 | Disposition & exit fees | `/topics/disposition-fees` | Sale fees, liquidation fees, broken-deal fees, continuation vehicle rollovers |
| 10 | Fund expenses & pass-throughs | `/topics/fund-expenses` | Fund admin, audit, tax prep/K-1 billing, compliance, GP overhead shifting |
| 11 | Fee bases & leverage multipliers | `/topics/fee-bases` | How 1% on purchase price equals 3%+ on LP equity at 65-70% LTV |
| 12 | Fee offsets & rebates | `/topics/fee-offsets` | 80-100% management fee offsets for portfolio company/monitoring fees |
| 13 | Side letters & MFN rights | `/topics/side-letters` | Fee discounts for anchor LPs, Most Favored Nation clauses, co-invest zero-fee rights |
| 14 | Special cases | `/topics/special-cases` | Gateway to the 18 special cases (Section 4) |

### Column 2: Who It's For (15 links)

1. Individual accredited LP
2. Real estate syndication investor
3. Private credit / debt fund LP
4. Venture capital / angel LP
5. Private equity buyout LP
6. Search fund / SMB investor
7. 1031 exchange / DST buyer
8. Non-traded REIT / Reg A retail investor
9. Family office / multi-family office
10. Registered Investment Advisor (RIA)
11. Angel syndicate / SPV backer
12. Endowment / institutional LP
13. Co-investor (side-by-side)
14. Secondary market buyer
15. Emerging GP benchmarking terms

### Column 3: Deadlines & Lifecycle Triggers (7 links)

Fees do not expire on a calendar date. They lock in at irreversible commitment and capital-event gates. These replace tax deadlines as the urgency hook ("fee traps you can only catch *before* you sign the LPA").

| # | Trigger | Path | Covers |
|---|---|---|---|
| 1 | Before signing the LPA / Subscription | `/when/before-signing` | Last moment to negotiate fees, request an MFN, or walk away |
| 2 | At initial capital call (Day 1) | `/when/first-capital-call` | O&O expense caps, upfront loads, committed-capital fee start dates |
| 3 | During the investment period (Years 1-3) | `/when/investment-period` | Acquisition fees, debt placement fees, uninvested capital drag |
| 4 | Post-investment step-down (Year 4+) | `/when/step-down` | When management fees should drop from committed to invested cost basis |
| 5 | At refinance or recapitalization | `/when/refinance` | Refi fee triggers, return-of-capital vs. return-*on*-capital rules |
| 6 | During fund extension years (Years 7-10+) | `/when/extensions` | "Zombie fund" fee extensions on stagnant assets |
| 7 | At final exit & liquidation | `/when/liquidation` | Disposition fees, final waterfall true-up, GP clawback enforcement |

### Column 4: Every Page & Trust Docs (10 links)

1. All fees, A to Z (`/all`)
2. The list, with filters (`/`)
3. Decode a PPM (`/decode`)
4. My deal sheet (`/my-deal`)
5. For your agent (`/agent`)
6. How we verify & benchmark (`/how-we-list`)
7. SEC & EDGAR data methodology (`/methodology`)
8. Fee benchmarks by asset class (`/benchmarks`)
9. The data, JSON (`/fees.json`)
10. `llms.txt` (`/llms.txt`)

---

## 4. Special Cases (18 pages)

Structural fee traps where headline "2 and 20" numbers look normal on a pitch deck while the LPA quietly extracts 35-50% of total deal profits. Each lives at `/special-cases/[slug]`.

| # | Trap | Slug | Summary |
|---|---|---|---|
| 1 | Gross Asset Value (GAV) leverage trap | `gav-leverage-trap` | 1.5% on total property value instead of LP equity becomes 4.3-5.0% annually at 65-70% leverage |
| 2 | American (deal-by-deal) waterfall without escrow | `american-waterfall-no-escrow` | GP takes 20% carry on the first early winner; later deals lose money and the GP has no cash left to repay the clawback |
| 3 | 100% GP catch-up cliff | `100-percent-catch-up` | After LPs hit an 8% pref, 100% of each next dollar goes to the GP until they own 20% of all profits from dollar one, turning the hurdle into a soft threshold |
| 4 | Non-cumulative preferred return | `non-cumulative-pref` | If a deal pays 2% in Year 1 instead of an 8% pref, the missing 6% evaporates instead of rolling forward |
| 5 | Double-layered Fund-of-Funds / Co-GP SPV fees | `double-layer-spv-fees` | 1% + 10% to a syndicate lead on top of the underlying sponsor's 2% + 20% |
| 6 | Unrealized NAV performance fees in evergreen funds | `unrealized-nav-carry` | Incentive fees paid on sponsor-appraised paper markups before any asset is sold |
| 7 | Net-of-tax clawback haircuts | `net-of-tax-clawback` | LPA lets the GP keep ~40% of unearned carry in a clawback to cover taxes, leaving LPs permanently short |
| 8 | Management fees on committed capital during slow deployment | `committed-capital-drag` | 2% a year on $100M when only $20M is invested is an effective 10% annual fee on deployed cash |
| 9 | Vertical integration / captive affiliate markups | `captive-affiliate-fees` | Sponsor waives acquisition fees, then bills 8% construction management, 6% property management, and 2% loan guarantee fees through owned subsidiaries |
| 10 | Non-traded REIT / Reg A upfront load stack | `non-traded-reit-loads` | 8-10% combined selling commissions, dealer-manager fees, and O&O loads deducted before day one |
| 11 | "Zombie fund" extension fee harvesting | `zombie-fund-extensions` | GP exercises two 1-year extensions on underwater assets solely to keep collecting the annual asset management fee |
| 12 | Zero-pref platform fractional offerings | `zero-pref-fractional-deals` | Retail fractional platforms where the sponsor collects upfront sourcing and annual AUM fees with no investor hurdle |
| 13 | Refinance proceeds treated as profit | `refi-proceeds-waterfall` | GP triggers promote payments off a cash-out refinance while LP principal is still at risk |
| 14 | Recycled capital fee compounding | `recycled-capital-fees` | Reinvesting early exit proceeds lets the GP charge a second acquisition fee and reset the management fee base on the same LP dollar |
| 15 | Continuation fund / GP-led secondary rollover fees | `continuation-fund-rollover` | GP sells an asset from Fund I to its own Fund II, crystallizing Fund I carry while resetting fees on rolling LPs |
| 16 | Uncapped O&O pass-throughs | `uncapped-oo-expenses` | $250k+ in legal, marketing, and software setup costs charged to LPs with no hard dollar cap |
| 17 | Monitoring & transaction fees without 100% offset | `unoffset-monitoring-fees` | PE sponsor charges portfolio companies advisory fees and keeps 50-100% instead of crediting them against LP management fees |
| 18 | In-house K-1 and fund accounting bill-backs | `in-house-admin-billbacks` | Fund billed $3,000-$5,000 per LP annually for internal accounting staff the management fee was meant to cover |

---

## 5. Agent Interface & Execution Layer

### 5.1 "Done by" Block (on every fee page)

Three execution speeds, shown on every fee page:

1. **Done by: Your Agent (60 seconds).** One-click "Copy PPM Audit Prompt" tailored to that fee. Example: *"Extract every fee base, catch-up percentage, and clawback tax carve-out from Section 5 and Section 7 of this LPA and compare against comparefundfees.com/fees.json."*
2. **Done by: Interactive Simulator (2 minutes).** Inline "5-Year Fee Drag Calculator." Inputs: check size ($100k default), leverage (65%), pref (8%), catch-up (100% vs. 50%), carry (20%). Output: net LP IRR vs. gross deal IRR.
3. **Done by: Human Specialist (fixed fee).** Direct booking with vetted flat-fee fund formation / LP-side attorneys (side-letter redlines) and independent waterfall modelers / CPAs (Excel waterfall verification).

### 5.2 The LP's Three Execution Problems

The site must solve, for an LP facing a 110-page LPA:

1. **Extracting** buried fee clauses from legalese.
2. **Modeling** how the clauses interact over a 5-7 year hold, especially catch-ups and leverage bases.
3. **Negotiating** a side letter, or walking away before wiring.

### 5.3 `llms.txt` (`https://comparefundfees.com/llms.txt`)

Same structure as EveryTaxBreak's, so an investor can upload a PPM to Claude or ChatGPT and point the agent at the site to benchmark every fee clause.

```markdown
# Compare Fund Fees

> Every private fund fee, promote, and waterfall clause decoded (2026): all fee mechanics, market medians from SEC filings, and what each costs on a $100,000 investment over 5 years. Information, not legal or investment advice.

Every page has a Markdown twin at the same address plus .md. The whole list is https://comparefundfees.com/fees.md and the data is https://comparefundfees.com/fees.json (CC BY 4.0).

## The list
- [Every fee & waterfall clause, A to Z](https://comparefundfees.com/all)
- [Every fee as Markdown](https://comparefundfees.com/fees.md)
- [The data as JSON](https://comparefundfees.com/fees.json)
- [For your agent: PPM decoding prompt and files](https://comparefundfees.com/agent)
- [Benchmarks by asset class](https://comparefundfees.com/benchmarks)

## Upfront & acquisition fees
- [Acquisition fee on purchase price vs. equity](https://comparefundfees.com/fees/acquisition-fee.md): Median 2.0% to 3.0% of purchase price in SEC-filed syndications, which equals 5.0% to 8.5% of your actual LP equity at 65% leverage.
- [Organizational & offering (O&O) expense cap](https://comparefundfees.com/fees/organizational-offering-expenses.md): Upfront legal and formation pass-throughs; institutional standard caps at 0.5% to 1.0% of commitments.
... (continue for all 14 Topics and 18 Special Cases)
```

**Open item:** The original draft stated "118 fee mechanics" in the `llms.txt` summary. The sitemap above defines 14 topics and 18 special cases. Reconcile the real fee count before publishing.

---

## 6. Trust Layer (the moat)

### 6.1 Verification Principle

Mirror EveryTaxBreak's `/how-we-list` rule: every fact comes from primary documents. No guessing, no copying review sites.

### 6.2 Three Pillars

**1. SEC EDGAR and ILPA citation receipts on every benchmark**
- No vague "industry rule of thumb" numbers.
- Every median and percentile range is anchored to SEC Form D, Reg A, and Form ADV filings and to ILPA Principles.
- Each links directly to the filing or standard and carries a `Last verified: [date]` stamp.

**2. Crowd-sourced anonymous term sheet and side-letter database (verified by upload)**
- LPs and RIAs upload redacted fee schedules and side-letter concessions.
- Fund and LP names may be stripped; PDF metadata and file hash are verified so fake numbers cannot be submitted.
- Produces a living benchmark, e.g. "In 2026, 62% of LPs writing $250k+ checks into $50M+ multifamily funds negotiated a 50% acquisition fee waiver or MFN clause." (Illustrative; real figures come only from verified uploads.)
- This is proprietary data a language model cannot hallucinate or scrape.

**3. Strict buyer-side independence (zero sponsor money)**
- Permanent, public rule on `/how-we-list`: **CompareFundFees never accepts money, placement fees, or sponsorships from fund managers or syndicators.**

### 6.3 Monetization (LP side only)

| Product | Price | Contents |
|---|---|---|
| Decode & Benchmark My PPM Pack | $149 | Instant AI prompt suite, Excel waterfall stress-tester, custom side-letter negotiation script |
| Flat-fee provider listings / qualified bookings | Flat fee | LP-side attorneys and waterfall CPAs, verified via state bar / CPA board lookups, ranked strictly by verified LP reviews |

---

## 7. Build Checklist

- [ ] Page templates: fee, special case, vehicle, topic, lifecycle trigger, persona
- [ ] `.md` twin generation for every page
- [ ] `fees.md`, `fees.json`, `llms.txt` generated from one source of truth
- [ ] Home page: filterable database and $100k / 5-year cost scale
- [ ] `/decode`: fee and waterfall calculator plus PPM upload / agent prompt
- [ ] `/my-deal`: saved audit with export to a comparison brief
- [ ] `/benchmarks`: percentile tables per asset class, each with citations and verified date
- [ ] "Done by" block (agent prompt, simulator, specialist booking) on every fee page
- [ ] `/how-we-list` and `/methodology` published, including the no-sponsor-money rule
- [ ] Upload pipeline: redaction, metadata and hash verification, anonymized aggregation
- [ ] $149 PPM Pack checkout
- [ ] Provider verification flow (state bar / CPA board) and ranking by verified reviews
- [ ] Footer: 4 columns as specified in Section 3
