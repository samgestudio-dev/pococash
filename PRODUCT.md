# CashSaya — product rules

What CashSaya is and how its loans work. Figma (CashSaya Core) and the demo follow these rules; when a screen disagrees with them, the
screen is wrong. Owner: Sam.

## Each loan on its own (单笔单批), one at a time

- **Each loan is applied for and approved on its own.** A person borrows one amount, it is reviewed and sent, and that is the loan.
- **One loan at a time** (owner, 2026-12-22; was up to 2 open, 2026-11-18): while a loan is in review, being sent or being paid (overdue or
  not), the person can't borrow. Home shows the amount borrowed with Borrow off: "Pay off this loan to borrow again."
- **Frozen for 30 days** (owner, 2026-12-22; replaces "limit paused"): "Borrowing paused for 30 days", Borrow off; paying works as usual.
- **The black top is only about borrowing, one state at a time; the white sheet's card is only about paying** (owner, 2026-12-23). Top: how much can be borrowed, a loan in review, on its way, a transfer that failed
  ("We couldn’t send your money", "Change account" in Borrow's place), the amount borrowed, frozen. Card: always "Your payments", with the overdue or next payment, or "No payments due". Never the same thing in both.
- **Loans go up in steps of ₱100** (owner, 2026-12-23): ₱12,200 can be borrowed, ₱12,222 can't. The slider, Max and the typed amount all follow it.
- **Home is two fixed parts** (owner, 2026-12-22): borrowing on top, "Your payments" below, always in the same place. With nothing to pay
  the card says "No payments due". "Your payments" does not show when logged out, before the application is sent, while it is in review or when a first
  application isn't approved (nothing was ever borrowed).
- **Applying is five steps** (owner, 2026-12-22): email and marital status · ID · selfie · two trusted contacts · the account the loan is
  sent to. No work or income. Borrow still shows the account and can change it.
- **Each finished applying step adds ₱500, from ₱0** (owner, 2026-12-22), ₱2,500 after five. It is not a promise: always with "Final amount after review".
- **An account number for both** (owner, 2026-12-22): e-wallets and banks both ask for an "Account number"; an e-wallet's is its mobile number
  (9… or 09…), starting with the person's own; a bank's is 8–16 digits.
- **There is no credit line.** CashSaya has no credit limit that is used up and given back, no "available credit", no "on loan" amount taken
  out of a limit, no limit that grows (exception kept for now: the expired state — see below). Words like *credit*, *credit limit*, *limit*, *bonus*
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

- The **limit expired** home state stays for now. (Temporary credit is gone and limit paused became frozen: owner, 2026-12-22.)

## Changed (2026-11-18)

- Inbox: "Your credit limit is ready" → "Your loan is approved" (message: the loan is approved and on its way; button "View loan");
  the reminder no longer says the limit grows.
- KYC · estimate: "Estimated credit limit" → "Estimated amount you can borrow".

## Still to look at

These screens still speak of a credit line; not decided yet.

| Where | Says now |
|---|---|
| Home header (no loan) | "AVAILABLE TO BORROW ₱40,000" · "₱40,000 limit" |
| Home A / B, new user | "See your limit in 5 minutes" · "Check your limit" · "Checking won’t affect your credit." · "Get your limit in about 5 minutes" |
| Account | (gone 2026-12-23: the logged-out line and "Grow your limit"; the article is "How to borrow more", inside Help) |
| Loans · cancel | "Your credit limit returns once we receive your payment." |
| Help · FAQs | topic "Credit limit & borrowing" |
| ~~Help · FAQ "Can I borrow again before my loan is paid off?"~~ | solved: `app/data.js` says one loan at a time |
| ~~Home B with a loan~~ | solved (2026-11-18): Home B is binned, Home is the dashboard only, ordering is its own Borrow page (Figma + local demo) |
| Settings · delete confirm | "Your credit limit resets, and your credit history and data are removed." |

The demo (`app/data.js` `CSD.credit` and the screens above) has the same credit-line model and follows once Figma
is changed.
