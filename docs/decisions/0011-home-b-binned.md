# 0011 · Home B binned; Borrow is its own page

- **Status:** accepted
- **Owner:** Sam
- **Date:** 2026-11-18
- **Source:** FIGMA-CHANGES "Home B binned; ordering is a page of its own"; CLAUDE.md → Layout

## Context
There were two Home designs: A (a dashboard) and B (ordering on the Home page with the "Your loan" card). With more than one loan open
([0002](0002-more-than-one-loan-open.md)), ordering no longer fits on Home next to an open loan.

## Decision
Home B goes to the Figma Archive. Home is the dashboard only (Home A). Ordering becomes a second-level **Borrow** page with Home B's
interaction: a fixed dark top with the amount slider and a white sheet rising over it, then submitting → submitted.

## Consequences
- Pages: `borrow` → `borrow-submitting` → `borrow-done`; the old amount / "Review your loan" pair is gone.
- `CS.HomeOrderHeader` has a back bar (`bar: 'back'`). Tune → Home and the `HomeB` code are removed.
- Breaking for anyone who built Home B (CHANGELOG 2026-11-18).
