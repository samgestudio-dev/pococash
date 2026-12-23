# 0015 · One loan at a time

- **Status:** accepted; "one loan at a time" superseded by [0017](0017-second-loan-after-a-reassessment.md)
- **Owner:** Sam
- **Date:** 2026-12-22
- **Source:** PRODUCT.md → "Each loan on its own, one at a time"; supersedes [0002](0002-more-than-one-loan-open.md)

## Context
Up to 2 loans could be open, with temporary credit on top. Home had to explain several mixed cases.

## Decision
- One loan at a time. In review, being sent or being paid, Home shows that loan's amount and Borrow is off until it is paid off.
- Temporary credit is gone. The most anyone can borrow in the demo is ₱40,000.
- A frozen account can't borrow for 30 days; it can still pay.
- Home keeps two fixed parts: borrowing on top, payments below ("No payments due" when empty). Payments don't show before the application is sent, while it is in review or when a first application isn't approved.

## Consequences
- `app/data.js`: `MAX_LOANS = 1`, `TEMP = 0`, `FREEZE_DAYS = 30`; the Tune options for two loans, temporary credit and "Overdue: borrowing" are gone.
- API C1 returns `canBorrow`, `blockReason: loan_open | frozen | state`, `blockedUntil`.
