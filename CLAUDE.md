# CompareFundFees.com — Claude Code Handoff

## What this project is

CompareFundFees.com is a sister site to EveryTaxBreak.com. It explains private fund fees, carried interest, waterfalls, and LP terms in plain English with concrete dollar math on a $100,000 investment.

The product is educational benchmarking and checklist material—not personalized legal, tax, or investment advice.

## Current state

The application is complete and running as a React 18 / Vite 5 / TypeScript 5.6 site.

The latest visual direction is a reference-inspired “windowed research observatory”:

- Pale mineral/light canvas.
- Oversized editorial serif typography.
- Rounded dark green-black “reference windows” for fee and waterfall math.
- Pill navigation and rounded controls.
- Terracotta action and warning color.
- Sage/blue status accents for verification and agent execution.
- Homepage hero: “Read the deal. See the drag.”
- Homepage audit canvas: find the base, run the waterfall, close the execution gap.

The current managed checkpoint was saved on `main` after the redesign. This archive is intended to be continued locally with Claude Code.

The original supplied inspiration package is included beside the project in the handoff archive at `reference/ai-voice-agent-landing-page-v1.zip`. It is reference material only; do not copy its product content into CompareFundFees.

## Non-negotiable product rules

1. Ground fee ranges, waterfall mechanics, and market benchmarks in real public or industry sources.
2. Show assumptions, ranges, source notes, and verification dates. Never invent citations or market medians.
3. Keep the canonical database, comparisons, and agent endpoints free and readable.
4. Every content page needs a Markdown twin at the same route, backed by canonical JSON data and `/llms.txt`.
5. Every clause needs three execution paths: self-check, AI-agent prompt, and independent buyer-side specialist.
6. Never use sponsor-paid rankings or pay-to-play placement.
7. Use direct, plain-English prose with concrete numbers and no hype.
8. Keep disclaimers clear: information, not legal, tax, or investment advice.

## Stack and commands

```bash
pnpm install
pnpm dev
pnpm build
pnpm generate:content
pnpm preview
```

The development server uses port 3000.

`pnpm build` runs:

1. `pnpm generate:content`
2. TypeScript checking with `tsc --noEmit`
3. Vite production build into `dist/`

## Important files

- `src/App.tsx` — route-aware React application, layout, homepage, directory, calculator, agent page, deal sheet, detail pages, trust pages.
- `src/styles.css` — full responsive visual system and current redesign.
- `src/calculatorLogic.ts` — reusable fee and waterfall scenario math.
- `src/data.ts` — typed dataset import, formatting, filters, and slug helpers.
- `data/fees.json` — canonical validated dataset.
- `data/research-sources.md` — source notes, assumptions, and caveats.
- `scripts/generate-content.mjs` — generates public JSON, Markdown, `llms.txt`, and Markdown twins.
- `SPEC.md` — original site taxonomy and product specification.
- `requirements.md` — persistent product requirements.
- `architecture.md` — current design and architecture record.
- `public/fees.json` — generated public agent dataset.
- `public/fees.md` — generated Markdown dataset index.
- `public/llms.txt` — generated agent map.
- `public/fees/*.md` — fee-page Markdown twins.
- `public/special-cases/*.md` — special-case Markdown twins.
- `public/topics/*.md` — topic Markdown twins.
- `public/data/research-sources.md` — public research-source notes.
- `public/manus-routes.json` — route manifest.
- `app.config.ts` — managed project logo metadata.

## Routes

Core navigation:

- `/`
- `/all`
- `/a-to-z`
- `/decode`
- `/agent`
- `/my-deal`

Trust and benchmark pages:

- `/benchmarks`
- `/how-we-list`

Dataset-driven pages:

- `/fees/:slug`
- `/special-cases/:slug`
- `/topics/:slug`
- `/when/:slug`

Agent endpoints:

- `/fees.json`
- `/fees.md`
- `/llms.txt`
- `/fees/:slug.md`
- `/special-cases/:slug.md`
- `/topics/:slug.md`
- `/data/research-sources.md`

## Dataset coverage

The canonical dataset currently contains:

- 60 total records (branch `fee-grid`): 37 charges, 10 terms, 12 traps, 1 index page. `kind` and `rangeStatus` are required on every record.
- `data/sources.json` registers every cited URL with a type (filing, rule, template, guidance, price list) and vehicles. `/grid` is built from it: a filled cell means a cited source from that vehicle, empty means not checked. The build fails on an unregistered source.
- Never create a record without a retrieved source. List it under `open` in `data/sources.json` instead.
- 7 lifecycle triggers.
- Verification date: `2026-12-11`.
- Required record fields include fee base, modeled five-year impact on $100,000, plain-English summary, mechanics, LPA red flags, source notes, verification date, and all three execution paths.

## Interaction behavior

- `/decode` recalculates fee drag and modeled LP proceeds as inputs change.
- `/all` and the homepage support search, topic, fee-base, lifecycle-stage, and special-case filters.
- `/agent` has a copyable PPM/LPA audit prompt and links to canonical endpoints.
- `/my-deal` stores checklist state and notes in browser `localStorage` under `comparefundfees-deal-sheet` and exports a Markdown brief locally.
- No account, database, or server API is required.

## Design guidance for future edits

Follow `UNVIBE.md`, with the owner's brief on top of it: match the sister site everytaxbreak.com. Barlow with Barlow Condensed figures (self-hosted in `public/fonts`), cool grey page, black ink, one vermilion accent, a clickable dollar scale, a deal-stage rail, key-style filters and ledger rows with an accent edge on hover (the owner asked for this, so it overrides rule 4 there). Colour tokens are at the top of `src/styles.css`. The explorer is `src/Explorer.tsx`. A record with `cardFigure.direction: "toYou"` is money to the investor and is drawn hollow. Keep the dataset, source date and assumptions visible near claims.

## Handoff caveats

- This is a static frontend. There is no managed database or server feature enabled.
- The current preview is a managed development preview, not a public production URL.
- Do not publish or connect a GitHub repository without explicit owner direction.
- Regenerate public content after changes to `data/fees.json` or the content-generation script.
- Run `pnpm build` before delivery.
