# CashSaya — product rules

What CashSaya is and how its loans work. Figma (CashSaya Core) and the demo follow these rules; when a screen disagrees with them, the
screen is wrong. Owner: Sam.

## Each loan on its own (单笔单批), more than one at a time (共债)

- **Each loan is applied for and approved on its own.** A person borrows one amount, it is reviewed and sent, and that is the loan.
- **More than one loan at a time** (owner, 2026-11-18): a person can apply for a new loan while an earlier one is not fully paid yet. Each
  loan keeps its own amount, schedule and payments. (Was: one loan at a time — pay it all, then borrow the next one.)
- **At most 2 loans open at once** in the demo (owner, 2026-11-18). With 2 open, Borrow is not offered.
- **Overdue has two cases** (owner, 2026-11-18): *overdue · can borrow* (Borrow stays, the overdue payment is shown) and *overdue ·
  can't borrow* (as now: "Borrowing paused · Pay to borrow again"). Both are demo states (a Tune switch).
- **Home shows one payment only** (owner, 2026-11-18): the payment due soonest from today, across all open loans. If any payment is
  overdue, it shows the overdue payment that is the most days late instead.
- Not decided yet (ask Sam): whether a new loan can be applied for while one is still in review or being sent; whether the open loans
  lower the amount offered for the next one; how the Pay tab lists two loans.
- **There is no credit line.** CashSaya has no credit limit that is used up and given back, no "available credit", no "on loan" amount taken
  out of a limit, no limit that grows (exceptions kept for now: temporary credit, and the expired / paused states — see below). Words like *credit*, *credit limit*, *limit*, *bonus*
  and *available to borrow* are not used for this.
- What a person can borrow next is shown as **how much you can borrow** for the next loan (the amount offered after review), not as a
  balance of a limit.

## Every loan

- 180 days (owner, 2026-11-21; was 91): 3, 6 or 8 payments every 15 days, then a small final payment on day 180 (₱10,000, 3 payments → 3 × ₱3,680 + ₱160 = ₱11,200).
- The daily fee and the total are shown before the person confirms. Settling early waives the final payment's interest and fees.
- Late payment: no late fee for the first 3 days; from day 4 a late fee is added each day.

## Words

- **Pay / payment, never repay / repayment** (owner, 2026-11-18): the tab is "Pay", buttons say "Pay now", "Total payment".
- Never show the person's name; the account shows the masked number (0917 ••• 6789).
- Plain, short, friendly English for the Philippines; amounts as ₱1,234.00.

## Kept for now (owner, 2026-11-18)

- **Temporary credit** stays (the home state with "₱10,000 temporary credit until Nov 20", its tooltip, Tune → Temporary credit).
- The **limit expired** and **limit paused** home states stay for now.

## Changed (2026-11-18)

- Inbox: "Your credit limit is ready" → "Your loan is approved" (message: the loan is approved and on its way; button "View loan");
  the reminder no longer says the limit grows.
- KYC · estimate: "Estimated credit limit" → "Estimated amount you can borrow".

## Still to look at

These screens still speak of a credit line; not decided yet.

| Where | Says now |
|---|---|
| Home A header (credit ready, with a loan) | "AVAILABLE TO BORROW ₱50,000" · "₱5,000 on loan · ₱5,000 bonus until Nov 20" — and a Borrow button while a loan is open |
| Home A header (no loan) | "₱50,000 limit + ₱10,000 bonus until Nov 20" |
| Home A in review / sending | "₱10,000 in review · bonus used up" · "₱10,000 being sent · bonus used up" (also the rating sheets' home) |
| Borrow page header (was Home B) | "Up to ₱50,000 · includes ₱10,000 temporary credit" |
| Home A / B, new user | "See your limit in 5 minutes" · "Check your limit" · "Checking won’t affect your credit." · "Get your limit in about 5 minutes" |
| Account | "Log in to see your limit and loans." · stat card footer "Pay on time to grow your limit" |
| Loans · cancel | "Your credit limit returns once we receive your payment." |
| Help · FAQs | topic "Credit limit & borrowing" |
| ~~Help · FAQ "Can I borrow again before my loan is paid off?"~~ | solved: `app/data.js` now says up to 2 loans at a time |
| ~~Home B with a loan~~ | solved (2026-11-18): Home B is binned, Home is the dashboard only, ordering is its own Borrow page (Figma + local demo) |
| Settings · delete confirm | "Your credit limit resets, and your credit history and data are removed." |

The demo (`app/data.js` `CSD.credit`, Tune → Temporary credit, and the screens above) has the same credit-line model and follows once Figma
is changed.
