# 0012 · "Your loan estimate" is not part of applying

- **Status:** changed 2026-12-25: archived draft, no switch any more (was: off by default)
- **Owner:** Sam
- **Date:** 2026-11-19, changed 2026-12-25
- **Source:** FIGMA-CHANGES "Applying: Your loan estimate is a switch, off by default"; app/index.html Tune `estimate`

## Context
The applying flow starts with an optional estimate screen (Figma 58:3453). The owner wants applying to go straight to the first step for now,
while keeping the estimate available.

## Decision
The estimate is behind a switch, **off by default**. Off: "Get started" on Home opens step 1 (Basic information). On: it opens the
estimate first. The Figma screen stays.

## Consequences
- Prototype: Tune → "Loan estimate before applying" (`?estimate=on`). Dev Mode still lists `kyc-estimate`.
- Production: a server flag, suggested `P1 features.loanEstimate` (API.md §3).

## Changed 2026-12-25
The owner: the estimate is not shown while applying; it is a draft, kept for the record only. So there is no switch any more, neither Tune →
"Loan estimate" nor `P1 features.loanEstimate`, and C2 is not needed. Nothing in the app opens `kyc-estimate`; the page stays in the code
and in Dev Mode → Pages, marked as archived (`?page=kyc-estimate`). The text above is how it was before.
