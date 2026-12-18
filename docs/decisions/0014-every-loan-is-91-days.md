# 0014 · Every loan is 91 days (no term choice): open conflict

- **Status:** accepted in PRODUCT.md / CLAUDE.md / app/data.js, **contradicted** by the Borrow page; needs the owner's answer
- **Owner:** Sam
- **Date:** not dated (in force since the first prototype, 2026-11-18)
- **Source:** PRODUCT.md → "Every loan"; CLAUDE.md → "One set of numbers"; app/data.js header; API.md §4 q1

## Context
The loan model decides the quote API and the Borrow page.

## Decision (as written)
Every loan is 91 days: three payments every 15 days, then a small final payment on day 91 (₱10,000 → 3 × ₱3,680 + ₱160 = ₱11,200). The daily
fee and the total are shown before confirming. Settling early waives the final payment's interest and fees. Late payment: no late fee for
the first 3 days, then a fee each day.

## Conflict
The Borrow page and Figma still offer **term chips** (3 / 6 / 8 payments: `CS.TermChips`, `D.TERMS`, Figma "Borrow · order · 6 payments /
8 payments"), and API.md D1 is called "on every amount / term change". Until the owner decides, build Borrow without relying on the term
choice and keep D1's `termId` optional.

## Consequences
- If 91 days stays: remove the term chips from Figma and the prototype; D1 takes only `amount`.
- If terms stay: PRODUCT.md, CLAUDE.md and data.js change; C1 returns `terms`.
