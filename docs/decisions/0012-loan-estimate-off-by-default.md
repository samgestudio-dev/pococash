# 0012 · "Your loan estimate" is off by default

- **Status:** accepted (prototype switch; production flag proposed)
- **Owner:** Sam
- **Date:** 2026-11-19
- **Source:** FIGMA-CHANGES "Applying: Your loan estimate is a switch, off by default"; app/index.html Tune `estimate`

## Context
The applying flow starts with an optional estimate screen (Figma 58:3453). The owner wants applying to go straight to the first step for now,
while keeping the estimate available.

## Decision
The estimate is behind a switch, **off by default**. Off: "Check your limit" on Home opens step 1 (Basic information). On: it opens the
estimate first. The Figma screen stays.

## Consequences
- Prototype: Tune → "Loan estimate before applying" (`?estimate=on`). Dev Mode still lists `kyc-estimate`.
- Production: a server flag, suggested `P1 features.loanEstimate` (API.md §3).
