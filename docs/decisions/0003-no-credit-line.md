# 0003 · There is no credit line

- **Status:** accepted
- **Owner:** Sam
- **Date:** 2026-11-18
- **Source:** PRODUCT.md → "There is no credit line"

## Context
Earlier screens spoke of a credit limit that is used up and given back. That does not match how CashSaya lends ([0001](0001-each-loan-applied-for-on-its-own.md)).

## Decision
- No credit limit, no "available credit", no "on loan" amount taken out of a limit, no limit that grows.
- Words not used for this: *credit*, *credit limit*, *limit*, *bonus*, *available to borrow*.
- What a person can borrow next is shown as **how much you can borrow** (the amount offered after review).
- No exceptions since 2026-12-23 (change #32): temporary credit is gone, "limit paused" is "Borrowing paused", "limit expired" is "Approval expired".

## Consequences
- No screen uses credit-line words; keep it that way.
- API uses "offer" (C1), not "limit". Whether the backend keeps a limit with an expiry is open (API.md §4 q4).
