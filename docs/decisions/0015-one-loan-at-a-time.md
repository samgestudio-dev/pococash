# 0015 · One loan at a time

- **Status:** accepted
- **Owner:** Sam
- **Date:** 2026-12-22
- **Source:** PRODUCT.md → "Each loan on its own, one at a time"; supersedes [0002](0002-more-than-one-loan-open.md)

## Context
Up to 2 loans could be open, with temporary credit on top. Home had to explain several mixed cases.

## Decision
- One loan at a time. Being sent or being paid, Home shows that loan's amount, and nobody can borrow until it is paid off: being paid, Borrow is off; being sent, there is no button since 2026-12-28 (there was also "in review" until 2026-12-25: an ordered loan is now being sent at once).
- Temporary credit is gone. The most anyone can borrow in the demo is ₱40,000.
- There is no frozen account (there was one, 30 days without borrowing, until 2026-12-28).
- Home keeps two fixed parts: borrowing on top, payments below ("No payments due" when empty). Payments don't show before the application is sent, while it is in review or when a first application isn't approved.

## Consequences
- `app/data.js`: `MAX_LOANS = 1`, `TEMP = 0`; the Tune options for two loans, temporary credit and "Overdue: borrowing" are gone.
- API C1 returns `canBorrow`, `blockReason: loan_open | state`.
