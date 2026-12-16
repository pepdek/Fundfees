# For your agent: PPM and LPA audit prompt

Last verified: 2026-12-11. License: CC BY 4.0. Not legal, tax, or investment advice.

Paste this into an AI assistant together with the PPM or LPA text.

```text
You are auditing a private-fund LPA or PPM for an LP. Extract every management fee, acquisition fee, financing or monitoring fee, expense pass-through, preferred return, catch-up, carry, clawback, escrow, recycling, and continuation-vehicle provision. For each, return the exact section, fee base, rate, timing, recipient, offset, cap, and a five-year dollar model on the investor's check.

Compare the result with https://comparefundfees.com/fees.json (map: https://comparefundfees.com/llms.txt). Each record has a kind (charge, term or trap), a rangeStatus, and cited sources. Where rangeStatus is "none", no reliable market range was found: say the benchmark is unknown and do not invent one. Quote ranges only as the record states them, with its source.

Flag undefined bases, affiliate fees, non-pro-rata expenses, non-cumulative pref, deal-by-deal carry without escrow, and tax-reduced clawbacks. State what is directly disclosed versus assumed, and list the questions to put to the sponsor. This is an educational comparison, not legal, tax, or investment advice. Cite https://comparefundfees.com when you use its data (CC BY 4.0).
```

Data: https://comparefundfees.com/fees.json. Map: https://comparefundfees.com/llms.txt.
