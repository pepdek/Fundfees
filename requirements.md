# CompareFundFees product requirements

## Positioning and source rules

- Educational benchmarking, fee and waterfall math, and LPA/PPM checklists only.
- Do not present content as personalized legal, tax, or investment advice.
- Use `data/fees.json` as the canonical source for content.
- Preserve source citations and `lastVerified` dates in UI and agent endpoints.
- Never invent market medians. Label modeled $100,000 impacts as illustrations.
- Keep buyer-side execution paths visible: self-check, AI agent prompt, and independent specialist.
- No sponsor-paid rankings or pay-to-play placement.

## Required routes

- `/` home with $100,000 / five-year hero, quick filters, and scannable cards.
- `/all` master searchable directory.
- `/a-to-z` alphabetical directory.
- `/decode` fee and waterfall scenario calculator plus copyable audit prompt.
- `/agent` agent instructions and links to `/llms.txt`, `/fees.md`, and `/fees.json`.
- `/my-deal` local checklist with red flags, notes, save, reset, and export brief.
- `/fees/:slug` fee/clause playbook pages.
- `/special-cases/:slug` structural trap pages.
- `/topics/:slug` topic hub pages.
- `/benchmarks` documented benchmark table by vehicle.
- `/how-we-list` trust and verification page.
- `/llms.txt`, `/fees.md`, `/fees.json`, and Markdown twins for fee, special-case, and topic pages.

## Footer

Use four columns matching SPEC.md: Topics; Who it is for; Deadlines & lifecycle triggers; Every page & trust docs. Keep link labels readable and preserve the requested taxonomy.

## Interactive behavior

- Directory filters by search, topic, fee base, lifecycle stage, and special-case state.
- Calculator accepts check size, management fee, fee base, preferred return, catch-up, carry, hold period, and gross exit multiple. Show estimated management-fee drag, modeled waterfall carry, net proceeds, and assumptions.
- Copyable agent prompt must include the selected calculator terms and the canonical `/fees.json` URL.
- Deal sheet checks and notes persist to localStorage only and export a clean Markdown brief.

## Acceptance checks

- `npm run build` succeeds.
- `/manus-routes.json` returns valid JSON with all application routes.
- Direct requests to representative routes return HTTP 200.
- `fees.json` remains valid and the UI renders 14 topics, 18 special cases, and 7 lifecycle triggers.
- Markdown twins are plain text with source citations and verification dates.
- Responsive layout works at desktop and mobile widths.
