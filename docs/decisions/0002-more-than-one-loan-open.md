# 0002 · More than one loan can be open (at most 2)

- **Status:** superseded by [0015](0015-one-loan-at-a-time.md) (2026-12-22)
- **Owner:** Sam
- **Date:** 2026-11-18 (Chinese term 共债, "concurrent loans")
- **Source:** PRODUCT.md → "Each loan on its own, more than one at a time"; FIGMA-CHANGES "Home A: up to 2 loans"

## Context
Before, a person had to pay a loan in full before borrowing again. The owner changed this so people can borrow again while a loan is open.

## Decision
- A person can apply for a new loan while an earlier one is not fully paid. Each keeps its own amount, schedule and payments.
- **At most 2 open loans.** With 2 open, Borrow is not offered ("Pay one off to borrow again").
- **Overdue has two cases:** *overdue · can borrow* (Borrow stays, the overdue payment is shown) and *overdue · can't borrow*
  ("Borrowing paused · Pay to borrow again").
- **Home shows one payment only:** the one due soonest across all open loans, or, if any is overdue, the one most days late.

## Consequences
- `app/data.js` holds a list of open loans; Home states "2 loans" and "2 loans · one overdue" exist (Tune → Loan, Overdue: borrowing).
- API C1 returns `canBorrow`, `blockReason: max_loans | overdue | state`, `maxLoans`, `openLoans`.
- Not decided yet (ask Sam): applying while a loan is in review or being sent; whether open loans lower the next offer; how the Pay tab
  lists two loans (the prototype lists one). See API.md §4.
