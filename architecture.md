# CompareFundFees architecture and design

## Product shape

CompareFundFees is a static-first React/Vite web application. The canonical dataset lives in `data/fees.json`. A content-generation script turns that dataset into agent-readable `/fees.json`, `/fees.md`, `/llms.txt`, and Markdown twins for fee, special-case, and topic routes. The interactive calculator and deal sheet run entirely in the browser and persist only to localStorage.

## Design options considered

1. **Windowed research observatory** — 0.54 probability: a calm light canvas with oversized type, rounded dark audit windows, and small source receipts.
2. **Editorial ledger** — 0.08 probability: a paper-like research desk with ink typography, ruled dividers, and annotated figures.
3. **Institutional terminal** — 0.06 probability: dense black-and-green market monitor with compact panels.

Chosen direction: **Windowed research observatory**.

### Design movement

Modern financial editorial with the calm of an observatory and the clarity of a well-edited buyer-side research memo. Light pages open onto dark, focused windows where the math becomes legible.

### Core principles

- Put the dollar consequence before the jargon.
- Use large quiet surfaces and dark rounded windows to focus attention on the next decision.
- Keep every view scannable at a glance, then reward deeper reading.
- Make provenance visible without making the product feel bureaucratic.

### Color philosophy

A pale mineral background creates breathing room. Deep evergreen-black windows signal the moment where a clause becomes a model. Terracotta is the ownable action color for calculations and warnings; muted sage and a restrained blue are reserved for verified/source-backed or agent-execution signals.

### Layout paradigm

A sequence of open light sections and focused dark windows: a compact pill-like masthead, a two-part hero, a rounded audit canvas, then evidence rails for filters, cards, and result panels. Long pages use generous whitespace and inset callouts instead of uniform dashboard tiles.

### Signature elements

- Rounded dark “reference windows” that make the fee base and waterfall feel inspectable.
- Terracotta “drag” bars that show dollars, not abstract scores.
- Small status dots, audit chips, and source receipts that make verification legible at a glance.

### Interaction philosophy

Every control returns a concrete dollar or checklist result. Filters are immediate and forgiving. Calculator outputs state their assumptions beside the number. Saved deal checks are local-only and export as a clean brief.

### Animation

Use short 160–220ms opacity and translate transitions for route changes, filter results, and calculator outputs. Avoid looping motion. Focus states should be obvious and never depend on animation.

### Typography system

Use `Georgia` for display headlines and `Inter, ui-sans-serif, system-ui` for interface text. Use tabular numerals for money and percentages. Body copy stays between 15px and 18px with a 1.55–1.7 line height. Rounded controls and windows should feel calm rather than app-like.

### Brand essence

A buyer-side reference desk for private-fund economics: plain English, hard dollar math, primary-document receipts. Personality: exact, calm, independent.

### Brand voice

Headlines are direct: “Read the deal. See the drag.” CTAs are practical: “Run the $100K math” and “Copy the PPM audit prompt.”

### Wordmark and logo

The wordmark is a compact `Compare / Fund Fees` lockup with a small terracotta `.com`; the rest of the system uses pill navigation and rounded audit windows to distinguish the buyer-side reference desk from sponsor software.

### Signature brand color

Terracotta ink: `#DC5B35`.
