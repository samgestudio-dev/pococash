# CashSaya — product rules

What CashSaya is and how its loans work. Figma (CashSaya Core) and the demo follow these rules; when a screen disagrees with them, the
screen is wrong. Owner: Sam.

## Each loan on its own (单笔单批), one at a time

- **Each loan is applied for and approved on its own.** A person borrows one amount, it is reviewed and sent, and that is the loan.
- **One loan at a time** (owner, 2026-12-22; was up to 2 open, 2026-11-18): while a loan is in review or being paid (overdue or
  not), the person can't borrow. Home shows the amount borrowed with Borrow off: "Pay off this loan to borrow again."
  While the loan is in review there is no button at all, but the money's way to the person's account (owner, 2026-12-28).
- **"Loan in review"** (owner, 2026-12-28; from 2026-12-25 it said "Being sent to you"): from the order until the money has arrived, and again after a changed account. Never the words or the look of the first
  application's wait ("In review", "Application in progress", the progress steps): the loan shows its amount, its account and how long it usually takes.
- **No page about a loan in review** (owner, 2026-12-28): Home’s top says everything (amount, account, a transfer that failed). The Loan details page is gone; nothing links to it.
- **Borrowing is never frozen for a time** (owner, 2026-12-28): the "Frozen for 30 days" state is gone, and "limit paused" before it.
- **The black top is only about borrowing, one state at a time; the white sheet's card is only about paying** (owner, 2026-12-23). Top: how much can be borrowed, a loan in review, a transfer that failed
  ("We couldn’t send your money", "Change account" in Borrow's place), the amount borrowed. Card: always "Your payments", with the overdue or next payment, or "No payments due". Never the same thing in both.
- **Loans go up in steps of ₱100** (owner, 2026-12-23): ₱12,200 can be borrowed, ₱12,222 can't. The slider, Max and the typed amount all follow it.
- **An order is confirmed with a code by SMS, or with a face check after more than 30 days** (owner, 2026-12-28), never both. What the 30 days are counted from is not decided yet (API.md, Part 4).
- **Home is two fixed parts** (owner, 2026-12-22): borrowing on top, "Your payments" below, always in the same place. With nothing to pay
  the card says "No payments due". "Your payments" does not show when logged out, before the application is sent, while it is in review or when a first
  application isn't approved (nothing was ever borrowed).
- **Applying is five steps** (owner, 2026-12-22): email and marital status · ID · selfie · two trusted contacts · the account the loan is
  sent to. No work or income. Borrow still shows the account and can change it.
- **Each finished applying step adds ₱500, from ₱0** (owner, 2026-12-22), ₱2,500 after five. It is not a promise: always with "Final amount after review".
- **An account number for both** (owner, 2026-12-22): e-wallets and banks both ask for an "Account number"; an e-wallet's is its mobile number
  (9… or 09…), starting with the person's own; a bank's is 8–16 digits.
- **There is no credit line.** CashSaya has no credit limit that is used up and given back, no "available credit", no "on loan" amount taken
  out of a limit, no limit that grows. Words like *credit*, *credit limit*, *limit*, *bonus*
  and *available to borrow* are not used anywhere in the app (owner, 2026-12-23): Home says "You can borrow up to".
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

## Languages (owner, 2026-12-23)

English and Taglish (Tagalog with the English words people use for money: loan, payment, due date, fee). Chosen on the first opening, changed any time in Account → Language.
A text with no translation shows in English, never blank. The legal documents stay in English until Legal gives a translation. Never build a sentence from pieces: one string with
{variables}. Amounts, dates and the names of banks, e-wallets and IDs are the same in both. The Taglish must be checked by a person in the Philippines before it ships.

## Kept for now (owner, 2026-11-18)

- The expired home state stays for now, as "Approval expired" (owner, 2026-12-23). (Temporary credit is gone: owner, 2026-12-22; limit paused, later "Frozen for 30 days", too: 2026-12-28.)

## Changed (2026-11-18)

- Inbox: "Your credit limit is ready" → "Your loan is approved" (message: the loan is approved and on its way; button "View loan");
  the reminder no longer says the limit grows.
- KYC · estimate: "Estimated credit limit" → "Estimated amount you can borrow".

## Changed (2026-12-23)

- All credit limit wording is gone (change #32): Home "You can borrow up to ₱50,000 · Any amount from ₱500", new user "See how much you can borrow" · "Get started", "Approval expired";
  Help topic "Borrowing"; Cancel my loan "You can borrow again once we receive your payment."; delete "Your loan history and data are removed."
  In the code `D.LIMIT` is only the most a person can borrow; it never shows as a limit.
