# 0003 · There is no credit line

- **Status:** accepted, with exceptions kept for now
- **Owner:** Sam
- **Date:** 2026-11-18
- **Source:** PRODUCT.md → "There is no credit line", "Kept for now", "Still to look at"

## Context
Earlier screens spoke of a credit limit that is used up and given back. That does not match how CashSaya lends ([0001](0001-each-loan-applied-for-on-its-own.md)).

## Decision
- No credit limit, no "available credit", no "on loan" amount taken out of a limit, no limit that grows.
- Words not used for this: *credit*, *credit limit*, *limit*, *bonus*, *available to borrow*.
- What a person can borrow next is shown as **how much you can borrow** (the amount offered after review).
- Kept for now: **temporary credit** (Home state, tooltip, Tune → Temporary credit), and the **limit expired** / **limit paused** Home states.

## Consequences
- Several screens still use credit-line words; PRODUCT.md "Still to look at" lists them. Do not copy that wording into new screens.
- API uses "offer" (C1), not "limit". Whether the backend keeps a limit with an expiry behind temporary credit is open (API.md §4 q4).
