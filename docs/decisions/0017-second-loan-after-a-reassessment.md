# 0017 · A second loan only after a reassessment

- **Status:** accepted
- **Owner:** Sam
- **Date:** 2026-12-23
- **Source:** the owner's official FAQs ("Can I apply for another loan before my current loan is fully repaid?"); supersedes "one loan at a time" in [0015](0015-one-loan-at-a-time.md)

## Context
The FAQs say a person may become eligible for another loan before the first is paid off. The app only allowed one loan at a time. The owner chose the FAQs.

## Decision
- Each time a payment is posted the server reassesses; the person may then borrow again with a loan still open.
- Never while a loan is in review, being sent, or its transfer failed.
- Until it is allowed, Home shows the amount borrowed with Borrow off and says when we check again. It never promises a yes.
- Home's rule stays: the top is about borrowing, the card is about paying. With both, the top shows the new loan and the card the first loan's next payment.

## Consequences
- `app/data.js`: `MAX_LOANS` is gone; `D.canBorrow` and Tune → Borrow again.
- API C1 `canBorrow` can be true with a loan open; B2 can return `openLoan` and `pendingLoan` together.
- Not designed yet: the Pay tab with two loans being paid.
