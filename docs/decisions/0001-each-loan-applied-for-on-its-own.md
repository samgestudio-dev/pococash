# 0001 · Each loan is applied for on its own

- **Status:** accepted
- **Owner:** Sam (product owner)
- **Date:** 2026-11-18 (recorded in PRODUCT.md and CLAUDE.md; Chinese term 单笔单批, "one application, one approval")
- **Source:** PRODUCT.md → "Each loan on its own"

## Context
Many lending apps give a credit line: a limit you draw on and pay back. CashSaya does not work that way.

## Decision
A person borrows one amount, that application is reviewed and sent, and that is the loan. Each loan has its own amount, schedule and
payments. The next loan is a new application.

## Consequences
- The Borrow flow always ends in a new loan with its own review (`borrow` → `borrow-submitting` → `borrow-done`).
- Screens never show a balance that is drawn down; see [0003](0003-no-credit-line.md).
- API: one `POST /loans` (E1) per loan, with its own quote (D1); there is no "draw" endpoint.
