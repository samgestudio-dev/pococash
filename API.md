# CashSaya — API map (draft for backend integration)

What the app needs from a server, worked out from the demo code (`app/screens-*.js`, `app/data.js`, `app/app.js`, Tune in `app/index.html`).
Part 1 suggests endpoints, grouped by domain, each with an id (A1, B2 …). Part 2 goes screen by screen and points back to those ids.
Part 3 lists text that looks fixed in the demo but should come from a server, and Part 4 lists the questions still open.
Paths and fields are suggestions; the backend team owns the final names. The design is a draft, so expect this to change with Figma.

**Conventions (suggested)**
- Base `/api/v1`, JSON, `Authorization: Bearer <token>`. A guest (logged out) calls only the public endpoints marked *public*.
- Money as integer centavos (`1120000` = ₱11,200.00); the app formats it. Dates ISO 8601, Asia/Manila time.
- Errors: `{ code, message, fields: { email: "…" } }`. `message` is short user-facing copy the app can show as is.
- `Idempotency-Key` header on every POST that moves money or creates a loan (E1, F4, G3, H3).
- **The server does the maths.** `data.js` works out plans, fees and late fees on the phone (`D.plan`, `D.planFor`, `lateFee`); in production
  every amount, date and breakdown comes from the API and the app only shows it.
- Product rules (PRODUCT.md): each loan is applied for on its own; one loan at a time; there is no credit line; copy says
  "pay", never "repay". The code ids `repay` / `screens-repay.js` are only file names.
- "When" below: **Open** = when the screen opens · **Action** = on a tap · **Poll** = repeated while waiting · **Cache** = at app start, kept.

---

## 1. Endpoints

### A · Auth and session

| Id | Method + path | Accepts → returns (key fields) | Screens | When |
|---|---|---|---|---|
| A1 | `POST /auth/otp/send` *public* | `{ phone, channel: sms\|call\|viber\|whatsapp, purpose: login\|borrow\|delete_account\|phone_change }` → `{ otpId, resendIn: 59, expiresIn }`. Errors `SEND_FAILED`, `LOCKED { retryIn }` | login → sending, otp (Resend, "Get the code another way" chips), sheets verify, code (Resend), delete-verify, phone-new | Action |
| A2 | `POST /auth/otp/verify` *public* | `{ otpId, code }` (purpose login) → `{ accessToken, refreshToken, isNewUser, me }` (B1 shape). Errors `WRONG_CODE { triesLeft }`, `LOCKED { retryIn: 600 }` (demo: 5 tries, "try again in 10:00"). `isNewUser` decides what opens next: true → applying, step 1 (`kyc-info`), false → Home | otp | Action (6th digit typed) |
| A3 | `POST /auth/token/refresh` *public* | `{ refreshToken }` → new tokens | all | When a call returns 401 |
| A4 | `POST /auth/logout` | — → 204 | logout sheet | Action |
| A5 | `POST /me/consents` | `{ items: [{ doc: terms\|privacy\|permissions, version }] }` | login (consent box), permission ("Agree and continue") | Action. The permissions come before log in (first opening): keep the answer on the phone, send it once A2 has succeeded |
| A6 | `POST /me/device` | Device info and which permissions were granted (camera, location, notifications, SMS …) and the push token | permission | After A2 succeeds (the page comes before log in). **What is collected is an open question (Part 4)** |

For borrow, account deletion and phone change, the code goes with the action itself (E1, O2, N4), not through A2.

### B · Account and user state

| Id | Method + path | Accepts → returns (key fields) | Screens | When |
|---|---|---|---|---|
| B1 | `GET /me` | `{ phoneMasked: "0917 ••• 6789", userState: new\|review\|approved\|declined\|expired, application: { step: 3, of: 4, label } (review), declined: { reapplyAt }, expired: { expiredAt }, counts: { activeLoans, unreadMessages } }`. Guest = no token. | account, manage, history, delete-account; drives every tab | Open of each tab, after login / borrow / pay |
| B2 | `GET /home` | One call for Home on slow phones: `{ me (B1), offer (C1, short), nextPayment: { loanId, n, amount, dueDate, overdue, daysLate, lateFee, daysLeft } \| null, openLoan: { id, principal } \| null (one at a time), pendingLoan: { id, state: review\|failed, amount, account: { type, name, numberMasked, logoUrl, logoTile, logoDarkUrl } (as in F1 and F2), eta: "within 2 hours" } \| null, banners (P2) }` | home | Open, pull-to-refresh, app back in front |

`nextPayment` follows PRODUCT.md: the payment due soonest across all open loans, or, if any is overdue, the one most days late. The server picks it.

### C · How much you can borrow

PRODUCT.md: no credit line. The API should speak of an **offer for the next loan**, not a limit that is used up. The expired
state is kept for now; temporary credit is gone (owner, 2026-12-22) and so is the 30-day freeze (owner, 2026-12-28).

| Id | Method + path | Accepts → returns (key fields) | Screens | When |
|---|---|---|---|---|
| C1 | `GET /offer` | `{ canBorrow, blockReason: loan_open\|state \| null, amount: { min: 50000, max, step: 10000, default: 1000000, chips: [500000, 1000000, 2000000] }, terms: [{ id, label: "3 payments", payments, days }] }` | home (header), borrow, amount sheet | Open (borrow); inside B2 for home |
| C2 | `GET /offer/estimate` | `{ estimate: 1250000, range: { min, max }, sampleQuote (D1 shape) }` | **Not needed**: `kyc-estimate` is an archived draft (owner, 2026-12-25) | — |

`blockReason` `loan_open` is the Home state "Amount borrowed ₱5,000 · Pay off this loan to borrow again." (in review or being
paid, overdue or not). One loan at a time (owner, 2026-12-22).

### D · Loan quote and schedule

| Id | Method + path | Accepts → returns (key fields) | Screens | When |
|---|---|---|---|---|
| D1 | `POST /quotes` | `{ amount, termId }` → `{ quoteId, expiresAt, principal, total, fee, dailyFee, termDays: 180, every: 15, firstPayment, finalPayment, payments: [{ n, final, date, amount, principal, interest, serviceFee, interestWas, serviceFeeWas }], notes: { earlySettle }, check: code\|face }` | borrow (Loan term, First payment, Final payment, Loan amount = principal), schedule sheet, borrow-submitting | Action: slider released, amount sheet confirmed, term chip changed (debounce ~300 ms) |

`interestWas` / `serviceFeeWas` are the struck-through "price before the discount" in the schedule sheet (demo: +25 %).

`check` says what confirms the order (owner, 2026-12-28): `code`, a code by SMS (A1, then E1), or `face`, a face check after more than 30 days (E3, then E1). The server counts the days; from when is open (Part 4).

### E · Borrow / order

| Id | Method + path | Accepts → returns (key fields) | Screens | When |
|---|---|---|---|---|
| E1 | `POST /loans` | `{ quoteId, withdrawalAccountId, agreementVersion, disclosureVersion, otpId, code }`, or `faceToken` (from E3) in place of `otpId, code` when D1 said `check: face` → `{ loanId, state: review, eta: "within 2 hours" }`. Errors `WRONG_CODE`, `FACE_REQUIRED`, `QUOTE_EXPIRED`, `CANNOT_BORROW` | code sheet or borrow-face → borrow-submitting → borrow-done | Action (6th digit of the code, or the face check passed) |
| E2 | `GET /quotes/{quoteId}/documents/{agreement\|disclosure}` | The Loan Agreement / Disclosure Statement filled with this quote's numbers: `{ title, version, updatedAt, sections: [[heading, text]] }` | legal (doc=agreement / disclosure, opened from the Borrow consent box) | Open |
| E3 | `POST /loans/face` (multipart) | Selfie + liveness → `{ result: pass\|fail, faceToken }`; E1 needs the token when D1 said `check: face` (more than 30 days) | borrow-face (checking → failed / Submitting) | Action, right before E1 |

Flow: verify sheet → A1 (purpose borrow) → code sheet → E1. The "submitting" steps should follow the real E1 call, not a timer.

### F · Withdrawal methods and the bank list

| Id | Method + path | Accepts → returns (key fields) | Screens | When |
|---|---|---|---|---|
| F1 | `GET /withdrawal/channels` *public* | `{ wallets: [{ code, name, logoUrl, logoTile, logoDarkUrl, note: "Supports loans of ₱50,000 and up", minAmount }], banks: [{ code, name, logoUrl, logoTile, logoDarkUrl }] }` (demo: 6 wallets, 43 banks). `logoTile`: `own` = the logo brings its own ground, `plain` = it needs a tile; `logoDarkUrl` only when the logo is black or navy. Every new wallet or bank is fitted this way first (`LOGO_TILE` in shared/cs-ui/core.js) | borrow-method, banks sheet | Cache (with version) |
| F2 | `GET /withdrawal/accounts` | `[{ id, type: wallet\|bank, channelCode, name, numberMasked: "0917 ••• 4057", isDefault }]` | borrow ("Send money to"), borrow-method (prefill), borrow-submitting, borrow-done | Open |
| F3 | `POST /withdrawal/accounts` | `{ type, channelCode, number }` → account. Errors per field (mobile 10 digits starting with 9; account 10–16 digits) | kyc-account (Submit application), borrow-method (Save → Confirm → face check passed) | Action |
| F4 | `POST /loans/{id}/disbursement/retry` | `{ withdrawalAccountId }` → `{ state: review }` | borrow-method opened with `fix` (from the failed transfer on home and the account row; loan history when it is on) | Action, right after F3 |
| F5 | `POST /withdrawal/accounts/face` (multipart) | Selfie + liveness → `{ result: pass\|fail, token }`; F3 needs the token when an account is changed (not while applying) | method-selfie (checking → failed / saved) | Action, right before F3 |

### G · Loans, history and records

| Id | Method + path | Accepts → returns (key fields) | Screens | When |
|---|---|---|---|---|
| G1 | `GET /loans?cursor=` | `[{ id, amount, state: review\|failed\|active\|overdue\|paid\|cancelled\|declined, appliedAt, closedAt }]`, newest first | history (grouped by month on the phone) | Open, paged |
| G2 | `GET /loans/{id}` | `{ id, state, amount, total, termDays, loanDate, closedAt, withdrawal: { name, numberMasked }, payments: [{ n, final, date, amount, paid }], overdue: { dueNow, lateFee, daysLate, since } \| null, cancel: { allowed, until } }` | loan-record (in review, active, overdue, paid, cancelled, declined), message ("View loan") | Open |
| G3 | `POST /loans/{id}/cancel` | `{ reasonCode, note (≤500) }` → `{ returnAmount, payBy (24 h after the money arrived) }` then the app opens H3 with `purpose: return` | cancel-loan → pay (return) → loan-cancelled | Action |
| G4 | `GET /loans/{id}/documents/{agreement\|disclosure}` | The signed documents of this loan (same shape as E2, or a PDF URL) | loan-record → legal | Open |

### H · Payment (paying a loan)

| Id | Method + path | Accepts → returns (key fields) | Screens | When |
|---|---|---|---|---|
| H1 | `GET /payments/due` | Every payment of every open loan: `[{ loanId, n, of, final, dueDate, amount, principal, interest, serviceFee, lateFee, overdue, daysLate, loanDate }]` + `rule: in_order` | Pay tab, payment-detail sheet, pay (amount / due line) | Open of the Pay tab |
| H2 | `GET /payment-methods?amount=` | `{ categories: [{ id, label, icon }], groups: [{ title, categoryId, badge: "Recommended", methods: [{ code, name, logoUrl, kind: app\|qr\|bill\|transfer, available, unavailableText }] }] }` | pay-methods sheet (rail + groups, greyed "Not available right now") | Open of the sheet |
| H3 | `POST /payments` | `{ items: [{ loanId, n }] \| purpose: return + loanId, methodCode }` → `{ paymentId, amount, holdUntil (demo 15:00), kind, app: { deepLink }, qr: { payload, merchant: "Payso · CashSaya", expiresAt }, transfer: { biller, referenceNo, steps: [..] } }` | pay (all three kinds and "Return your loan") | Open of pay (after a method is picked) |
| H4 | `GET /payments/{id}` | `{ status: pending\|succeeded\|failed, amount, paidCount, nextPayment: { amount, date } \| null, loanCancelled }` | pay (back from the e-wallet: failed → pay-result, else the Pay list), loan-cancelled | Once when the app comes back from the e-wallet, with H1. No confirming and no received page (owner, 2026-12-23): a push message tells the end state |

The server should check the "pay in order" rule too (the Pay tab ticks earlier payments first), and recompute the total from `items`.

### I · KYC (applying)

| Id | Method + path | Accepts → returns (key fields) | Screens | When |
|---|---|---|---|---|
| I1 | `GET /lists?keys=marital,gender,idType,cancelReasons,deleteReasons` *public* | `{ marital: [{ code, label }], … }` | pick sheet, kyc-info, kyc-id, kyc-details, cancel-loan, delete-account | Cache |
| I2 | `GET /kyc/application` | `{ step, stepAmounts: [50000 × 5], earned, identity: {..}, previous: {..} }`: what each finished step adds and the total so far (centavos; the demo uses ₱500 a step, `CSD.STEP_ADD`), `previous` = last application's answers for **Reapply** | kyc-info, kyc-reapply (prefill + notice "We kept your details from last time") | Open |
| I3 | `PUT /kyc/application/basic` | `{ email, marital }` → field errors (work and income removed, owner 2026-12-22) | kyc-info / kyc-reapply (Next) | Action |
| I4 | `POST /kyc/id/photos` (multipart) | `{ side: front\|back, idType, image }` → `{ photoId }` | kyc-camera ("Use photo") | Action |
| I5 | `POST /kyc/id/check` | `{ idType, frontPhotoId, backPhotoId }` → `{ result: pass\|in_use\|failed, fields: { idNo, gender, dob, address, city } }` (OCR) | kyc-id (Next) → kyc-details, or the id-inuse / id-failed sheets | Action |
| I6 | `PUT /kyc/application/identity` | `{ idType, idNo, gender, dob, address, city, source: ocr\|manual }` → field errors (server checks 18+) | kyc-details (Next) | Action |
| I7 | `POST /kyc/selfie` (multipart) | Selfie + liveness data → `{ result: pass\|fail, reason }` | kyc-selfie (uploading → failed / next) | Action |
| I8 | `POST /kyc/application/submit` | `{ trustedContacts: [{ name, mobile }, { name, mobile }], accountId (F3) }` → `{ userState: review }`; the two numbers must differ | kyc-account ("Submit application") | Action |

### J · Places

| Id | Method + path | Accepts → returns (key fields) | Screens | When |
|---|---|---|---|---|
| J1 | Static file `places.json` (or `GET /places?version=`) *public* | Regions → provinces → cities (PSA PSGC; today bundled as `app/ph-places.js`, 1,642 cities). P1 carries `placesVersion` so the app re-downloads only when it changes | pick-city sheet | Cache |
| J2 | `GET /places/reverse?lat=&lng=` | `{ region, province, city }` for "Use my current location" | pick-city | Action. Optional: could be done on the phone |

### K · Inbox / messages

**Not built yet (owner, 2026-12-23):** off in the app, nothing opens these screens (`APP.hasMessages()`, Tune → Messages). Skip K1–K4 and `unreadMessages` for the first release.

| Id | Method + path | Accepts → returns (key fields) | Screens | When |
|---|---|---|---|---|
| K1 | `GET /messages?status=unread\|read&cursor=` | `[{ id, kind: system\|reminder, title, preview, sentAt, unread }]` | inbox (Unread / Read tabs, empty states) | Open |
| K2 | `GET /messages/{id}` | `{ title, kind, sentAt, paragraphs: [..], note, action: { label: "View loan" \| "Pay now", target: loan\|pay\|home, params } }` | message | Open |
| K3 | `POST /messages/{id}/read` | — | message (opening one marks it read) | Open |
| K4 | `POST /messages/read-all` | — | inbox ("Mark all read") | Action |

The unread count is in B1 (the Messages row on Account, when on). The message note "borrowing is paused · Pay ₱X to borrow again" must come from the server.

### L · Help

| Id | Method + path | Accepts → returns (key fields) | Screens | When |
|---|---|---|---|---|
| L1 | `GET /help/topics` *public* | `[{ id, title, icon, articles: [{ id, title }] }]` | faqs ("Explore all topics", "N articles"), help-topic | Cache (short) |
| L2 | `GET /help/articles/{id}` *public* | `{ title, topic, paragraphs, sections: [[heading, text]], related: [{ id, title }] }` | faq; also Account stat footer → faq (`id: limit`) | Open |
| L3 | `GET /help/search?q=` *public* | `[{ id, title, topic }]` | faqs (search, no results) | Action (typing, debounced) |
| L4 | `POST /help/articles/{id}/feedback` | `{ helpful: true\|false }` | faq ("Was this helpful?") | Action |
| L5 | `GET /chat/messages?after=` | `[{ id, side: in\|out, text, sentAt, agentName }]` + `{ open: true, hours: "8 AM – 8 PM" }` | chat | Open, then Poll every 3–5 s while open (or a socket) |
| L6 | `POST /chat/messages` | `{ text }` → message | chat (composer) | Action |

### M · Settings / legal

| Id | Method + path | Accepts → returns (key fields) | Screens | When |
|---|---|---|---|---|
| M1 | `GET /legal/documents/{terms\|privacy\|agreement\|disclosure}` *public* | `{ title, version, updatedAt, sections: [[heading, text]] }` (general versions; loan-specific ones are E2 / G4) | legal, about, login and permission links | Open |
| M2 | `GET /company` *public* | `{ name, headOffice, product, secRegNo, certificateNo, licensedUnder: "RA 9474", tin, birSealNo, birSealImageUrl, secCheckUrl, birUrl, legalLine, support: { hours, hotline, email, whatsapp }, social: [{ icon, url }] }`; `social` isn't used for now: the logos are hidden (owner, 2026-12-29) | sec, bir, about, splash, contact, home (legal note, "Why CashSaya"), borrow (legal note) | Cache |

### N · Phone change

| Id | Method + path | Accepts → returns (key fields) | Screens | When |
|---|---|---|---|---|
| N1 | `POST /phone-change` | `{ oldPhone }` → `{ changeId }`. Error `NO_MATCH` (phone-old error state) | phone-old (Next) | Action |
| N2 | `POST /phone-change/{id}/face` (multipart) | Selfie + liveness → `{ result: pass\|fail }` | phone-face (taken / failed) | Action |
| N3 | `POST /phone-change/{id}/new-number` | `{ newPhone, channel }` → `{ otpId, resendIn }`. Errors `SAME_AS_OLD`, `IN_USE` | phone-new ("Send code", channel chips, Resend) | Action |
| N4 | `POST /phone-change/{id}/confirm` | `{ otpId, code }` → `{ phoneMasked }` | phone-new (code) → manage | Action |

### O · Account deletion

| Id | Method + path | Accepts → returns (key fields) | Screens | When |
|---|---|---|---|---|
| O1 | `GET /account/deletion/check` | `{ allowed, reason: open_loan\|application_in_progress \| null }` | delete-account (Continue) → cant-delete or delete-confirm | Action |
| O2 | `POST /account/deletion` | `{ reasonCode, note, otpId, code }` → 204; session ends | delete-verify (after A1 purpose delete_account) | Action |

### P · App config

| Id | Method + path | Accepts → returns (key fields) | Screens | When |
|---|---|---|---|---|
| P1 | `GET /config` *public* | `{ minVersion, latestVersion, forceUpdate, storeUrl, maintenance: { on, message }, offersUrl (the web page under Home when not approved), features: { messages }, rating: { askAfterBorrow, storeUrl }, otp: { resendSeconds, channels }, placesVersion, listsVersion, channelsVersion, rules: { maxLoans, graceDays: 3, cancelHours: 24 } }` | splash (and every app start), system-missing ("Update CashSaya") | Cache, refresh on app start |
| P2 | `GET /banners?placement=home\|declined` *public* | `[{ id, imageUrl (656×240 @2x), alt, link }]` | home ("For you") | Open (inside B2 for home) |
| P3 | `POST /feedback/app-rating` | `{ answer: like\|dislike, source: after_borrow }` | rating, rating-good, rating-bad sheets | Action. Optional |
| P4 | `GET /partner-offers?placement=home` | Not used now: the partner card on Home is hidden (owner, 2026-12-22) | — | — |

Which payment methods are unavailable is not in P1: it is per method in H2 (`available`). The Tune switch "Payment methods" maps to that.

### Q · Reviews shown on Home

Not used now: ratings and reviews on Home are hidden (owner, 2026-12-22). Q1 `GET /reviews/summary` and Q2 `POST /reviews/{id}/vote` stay reserved.

**Total: 59 endpoints** (plus the static places file).

### T · Native bridge (the app around the web pages)

The pages are web pages inside the native app. What is below is drawn or done by the native side; the page only asks for it.

| Id | Call | Accepts → returns | Used by | When |
|---|---|---|---|---|
| T1 | `toast.show` | `{ id, message, icon (default circle-check), action: { label }\|null, durationMs: 2600 }` → nothing; when the action is tapped the app calls back `toast.action { id }` | every page and sheet (`APP.toast`) | Action |

| T2 | `browser.open` | `{ url }` → nothing; opens the phone's own browser, once, with the url unchanged (no preloading: opening it is what counts as the click) | home, not approved (a tap on an offer) | Action |
| T3 | `permissions.status` | — → `{ location, sms, appUsage, camera }`, each `{ allowed, asked }`: the phone's own permissions | No page shows it: the native side asks again later for what isn't allowed yet (owner, 2026-12-29) | — |
| T4 | `permissions.open` | `{ permission: location\|sms\|appUsage\|camera }` → nothing; never asked: the system prompt; else the app's page in the phone's settings | permission ("Agree and continue") | Action |
| T5 | `device.languages` | — → `["fil-PH", "en-PH"]`, the phone's preferred languages in order | language (Tagalog or Filipino first: Taglish is ticked) | First opening |

**Languages** (owner, 2026-12-23; [decision 0017](docs/decisions/0017-languages.md)). The app's texts are string resources (`shared/strings`). Every call carries `Accept-Language: en` or `fil-PH`; what the server writes itself (help articles, legal documents, cancel and delete reasons, notices, errors, SMS, push) comes back in it, in English when there is no translation. iOS and Android can also set the language per app in the phone's settings: declare both languages and follow a change made there.

**The gyroscope** (owner, 2026-12-28). The light on Home's licence card follows the phone as it is turned (`CS.HoloGlow`), from the way it is held when the card comes into view, each time anew, and from a new one when it is held more than 15° away from that for 3 seconds. No bridge call: the page listens to `devicemotion` itself (`rotationRate` and `accelerationIncludingGravity`), only while the card is on screen, over https, and keeps or sends nothing. iOS asks the app first: answer `.grant` in `webView(_:requestDeviceOrientationAndMotionPermissionFor:initiatedByFrame:decisionHandler:)` (iOS 15), so the person never sees a question. WebKit only asks during a tap: in the app, call `DeviceMotionEvent.requestPermission()` at the first tap anywhere on Home, not only on the card. Without a gyroscope (many low-cost Android phones have none) gravity alone moves the light; without either it drifts by itself.

**Toasts are native** (owner, 2026-12-23; [decision 0016](docs/decisions/0016-toasts-are-native.md)). The demo draws them in the page only because it has no app around it.

- **Where:** at the top, 8 under the status bar (the safe area), 16 from both sides (12 on phones 340 wide and under), above everything: pages, sheets and their dark cover, the keyboard. The same place as the demo.
- **Look:** `CS.Toast` (Figma 30:214): at least 56 high, radius 20, padding 8 / 16, gap 12, `backgroundInverseSecondary` with `contentInversePrimary`, the icon left, the message in Paragraph/Medium, the action underlined in Label/Small at the right; Light and Dark follow the app's theme.
- **Motion:** drops in from above on the `TOAST` spring (210 / 20), leaves by fading (DESIGN.md → Motion). Reduced motion: a fade.
- **Time:** 2.6 s unless `durationMs` says otherwise. A new toast covers the one before; they never stack or queue.
- **It outlives the page:** a toast sent just before a page closes stays up over the next page.
- **Accessibility:** announced by the screen reader without moving the focus.
- In the page: keep one function, `APP.toast(message, { icon, action, onAction, ms })`, and send T1 from it. Don't ship `CS.Toasts` / `CS.Toast`. Outside the app (a browser), the page's own toast may stay as the fallback.

### The offers page (CredFlux, an iframe on Home when not approved)

From CredFlux's embedding note, **V0.1 draft, 2026-12-23**. `CS.WebEmbed` does all of this. The two colour messages are marked "to be developed" in the note, so their names can still change: go by CredFlux's own notice at integration.

**To get from CredFlux first:** a link for PocoCash, one for test and one for production (`https://{their domain}/p/{page_id}`; another app's link can't be used), and our addresses allowed as the parent page. We give them every address the app's pages are served from; with iframes inside iframes, every layer.

| Message (`postMessage`, an object) | Direction | Fields | What we do |
|---|---|---|---|
| `diversion:ready` | page → app | `height` (CSS px) | Open the frame to that height; 0: stay folded away. Comes again after a reload |
| `diversion:resize` | page → app | `height` | New height; 0 folds it away |
| `diversion:product-click` | page → app | `url` (https, valid 30 minutes) | Check it starts with the page's own address + `/go/`, then T2 |
| `diversion:hello` *to be developed* | page → app | `taps`: true when the page understands `diversion:tap` *(our proposal)* | Answer at once with `diversion:theme` (after 300 ms it uses its own colours) |
| `diversion:theme` *to be developed* | app → page | `vars` | Sent after hello and each time Light / Dark changes, always the whole set |
| `diversion:tap` *our proposal, 2026-12-23* | app → page | `x`, `y` (CSS px in the frame) | Sent for a tap on the cards; the page clicks what is there: `document.elementFromPoint(x, y)?.click()` |

| `vars` | Our token | Light | Dark |
|---|---|---|---|
| `--cf-card` | `backgroundSecondary` | #F5F5F5 | #272727 |
| `--cf-text` | `contentPrimary` | #121212 | #F5F5F5 |
| `--cf-text-2` | `contentSecondary` | #3E3E3E | #C5C5C5 |
| `--cf-btn` / `--cf-btn-text` | `backgroundInversePrimary` / `contentInversePrimary` | #121212 / #F5F5F5 | #F5F5F5 / #121212 |
| `--cf-radius` | `radius400` | 20px | 20px |

- The link as it is: no parameters (`phone` or `user_id` gives a 400). Never send the page a phone number, a user id or a login token.
- **Drags belong to the app.** A finger on an iframe never reaches the page around it, so Home's sheet could not be dragged from the cards. A clear layer over the frame keeps drags and scrolling with the sheet and passes taps on with `diversion:tap`. Without that message on their side the layer is there only while the sheet rests: the sheet can be pulled up from the cards and an offer tapped once it is up, but not pulled down again from the cards.
- Listen first, then set the iframe's `src`. Fold away with height 0, never `display: none` or `loading="lazy"`. No message (offline, page switched off): stay folded, no timeout that opens it.
- The WebView must allow third-party cookies or the list stays empty: Android `CookieManager.setAcceptThirdPartyCookies(webView, true)`; iOS to be checked on the oldest version we support.
- Done when: the height is right and nothing is cut; no products, offline or switched off leaves no gap; a tap opens the browser once and the person can come back; an address that isn't allowed can't embed it; checked on real phones, the oldest Android and iOS we support.
- The demo always shows `shared/embed-sample.html`: the real page's layout and the same messages, with sample offers (owner, 2026-12-23).
- **To raise with CredFlux:** embedded, their page has its own ground (`body`, #F5F5F5) and no name for it in `vars`. In Dark that shows as light gaps between the cards, so it must be see-through.
- **Also to raise: text size.** Their sizes (name 18, amount 20, labels 14) grow with the frame's width and are too big next to ours; `vars` has none for them. We need 16 / 16 / 12, the button 14, and no growing with the width (owner, 2026-12-23). The sample already shows it.

---

## 2. Screen by screen

69 ids in the code: 3 tabs, 44 screens (`APP.screens`), 22 sheets (`APP.sheets`). "Yes" = cannot work without the server; "Partly" = mostly
static, with some server data or one call; "No" = nothing from the server.

### Tabs

| Screen (id + title) | Needs API? | Data from the server | Actions sent to the server | Stays in the app |
|---|---|---|---|---|
| `home` Home | Yes | B2: user state and the top for each (how much can be borrowed; the open or pending loan's amount; declined reapply date; expired date); the one payment card, or "No payments due"; the pending loan with its account (name, logo) and how long it usually takes (`review` / `failed`; `review` from the order until the money has arrived, with no state of its own for the sending, and again after a changed account: "Loan in review", in other words than the application's review, owner 2026-12-28); banners (P2); legal line (M2) | — | Two fixed parts: borrowing on top, "Your payments" in the sheet, under a "Questions about …" notice when there is one (not before the application is sent, while it is in review, nor when a first application is declined), for new and logged-out people "Why PocoCash", "How it works" and "Safe with us" (only the numbers of payments, C1 terms, and the licence numbers, M2, are data), bell → inbox |
| `repay` Pay | Yes | H1: overdue and upcoming payments of the open loans, late fees, due dates; guest state from B1; with nothing to pay, B2's pendingLoan decides the line | — (opens pay-methods with the ticked items) | Ticking in order, the running total (shown only), skeleton, scam notice |
| `account` Account | Partly | B1: masked number (unread count only when messages are on); the payout account (F1 / F2) and whether the last transfer failed (B2) | — | Theme switch (saved on the phone), Help, app version (from the build); the social logos (links from M2) are hidden for now |

### Start, log in, system

| Screen (id + title) | Needs API? | Data from the server | Actions sent to the server | Stays in the app |
|---|---|---|---|---|
| `login` Log in | Yes | Document versions for the consent links (M1) | A1 (purpose login), A5 consent | Number format (10 digits, starts with 9), consent tick, "No longer have access" → contact |
| `sending` Sending your code | Yes | Result of A1 | (waits for A1) | Animation; show the error if A1 fails |
| `otp` Verification code | Yes | `resendIn`, tries left, lock time | A2 verify; A1 Resend / other channel | 6 boxes, countdown display |
| `language` Choose a language | No | — | The choice goes with A6 after A2, and in `Accept-Language` from the first call | First opening only, right after the splash, then Permissions: remember it on the device. The phone's own language (T5) is ticked to begin with |
| `permission` Permissions | Partly | — | A5 (permissions consent), A6 device snapshot — both sent after A2 | First opening only, right after the language, then Log in: remember on the device that it was asked. The system's prompts (T4) for location, SMS, app usage and camera, all four required: the app can't be used without them (owner, 2026-12-29), so there is no "Not now". One that isn't allowed yet is asked for again later by the system's prompt, with nothing to do in the UI. No calendar. The list of reasons |
| `contact` Contact us | Partly | Hours, hotline, email, WhatsApp (M2) | — | Call, copy, open WhatsApp |
| `splash` Splash | Partly | P1 (force update, maintenance) | — | Logo. Then: no language chosen → `language`; permissions never asked → `permission`; no session → `login`; else Home |
| `system-error` Something went wrong | No | — | "Try again" repeats the call that failed | Static |
| `system-offline` You're offline | No | — | — | Phone's connection state |
| `system-missing` Page isn't in the app yet | Partly | P1 `storeUrl` / `minVersion` for "Update CashSaya" | — | Static |

### Borrow

| Screen (id + title) | Needs API? | Data from the server | Actions sent to the server | Stays in the app |
|---|---|---|---|---|
| `borrow` Borrow | Yes | C1 (min, max, step, default, terms), D1 quote, F2 default account, M2 legal line | D1 on every amount / term change | Slider, agreement tick and nudge, term chips UI |
| `borrow-submitting` Submitting | Yes | E1 progress | E1 (if not already sent from the code sheet or the face check) | Progress animation, "keep the app open" |
| `borrow-done` Submitted | Partly | Amount, account, first payment and ETA from the E1 response; P1 `rating.askAfterBorrow` (whether "Enjoying PocoCash?" shows) | P3 (optional) | Done → home |
| `borrow-method` Withdrawal method | Yes | F1 wallets (with notes) and banks, F2 current account | F3 save; F4 retry when opened from a failed transfer | E-wallet / bank switch, number checks (10 digits; 10–16 digits) |
| `method-selfie-guide` Change account · selfie guide | No | — | — | Static |
| `method-selfie` Change account · face check | Yes | — | F5 selfie + liveness, then F3 (and F4) | Camera |
| `method-done` Your account is changed | Partly | The account F3 returns; after a failed transfer the amount and ETA from F4 | — | Static |
| `schedule` Payment schedule (sheet) | Yes | D1 payments: date, principal, interest, service fee, prices before discount, early-settle note | — (reuses the quote) | — |
| `amount` Enter amount (sheet) | Partly | C1 min / max / step / chips | — (Borrow then calls D1) | Range and step check, chips, Max |
| `verify` Verify it's you (sheet) | Yes | D1 `check` (a code or a face check); masked phone (B1) | A1 purpose borrow; "SMS failed" state = `SEND_FAILED`. Face check: none, "Open camera" → borrow-face | "Use a different number" → phone-old |
| `borrow-face` Verify · face check | Yes | — | E3 selfie + liveness, then E1 | Camera |
| `code` Enter code (sheet) | Yes | `resendIn` | E1 with the code; A1 Resend | 6 boxes, countdown |
| `banks` Choose your bank (sheet) | Yes | F1 banks + logos | — | Search filter, letter headers, first 12 rows then the rest |

### Pay

| Screen (id + title) | Needs API? | Data from the server | Actions sent to the server | Stays in the app |
|---|---|---|---|---|
| `payment-detail` Payment detail (sheet) | Yes | H1 item: principal, interest, service fee, late fee, due date, loan date, days late | — | — |
| `scams` Protect yourself from scams (sheet) | No | — | — | 3 static pages |
| `pay-methods` Choose how to pay (sheet) | Yes | H2 categories, groups, methods, availability, badges | — | Search filter, side rail |
| `pay` Payment | Yes | H3: amount, hold time, deep link / QR payload and expiry / biller, payment number and steps; for a return: amount and 24 h deadline | H3 on open | Countdown display, copy number, save QR to gallery, open GCash |
| `pay-result` Payment failed | Yes | H4 status `failed` | — | Static; "Try again" goes to the Pay tab |

### Loans

| Screen (id + title) | Needs API? | Data from the server | Actions sent to the server | Stays in the app |
|---|---|---|---|---|
| `history` Loan history | Yes | G1 list with statuses | — | Month groups, status words (`D.STATUS`) |
| `loan-record` (title = loan date) | Yes | G2: amount, status line, total, term, account, plan with paid marks, overdue amount, cancel window; G4 documents | — (Pay → Pay tab, Cancel → cancel-loan) | — |
| `cancel-loan` Cancel my loan | Yes | Amount to return and deadline (G2 / G3), reasons (I1) | G3 cancel, then H3 purpose return | Reason required, note ≤500 |
| `loan-cancelled` Your loan is cancelled | Partly | Amount received (H4) | — | Static |

### Applying (KYC)

| Screen (id + title) | Needs API? | Data from the server | Actions sent to the server | Stays in the app |
|---|---|---|---|---|
| `kyc-estimate` Your loan estimate | No | — | — | Archived draft (owner, 2026-12-25): not part of applying, don't build it |
| `kyc-info` Basic information · step 1 of 5 | Yes | I1 lists, I2 draft | I3 save | Email format and domain suggestions |
| `kyc-reapply` Reapply | Yes | I2 `previous` answers | I3 save | Same as kyc-info |
| `kyc-id` Verify your identity · step 2 | Yes | I1 ID types | I5 check (Next) | Both sides needed, one photo at a time (owner, 2026-12-28), camera-access once |
| `kyc-camera` Front / Back side of your ID | Partly | — | I4 upload on "Use photo" | Camera, frame, preview / retake, image compression |
| `kyc-details` Check the details | Yes | I5 OCR fields (or empty when manual), I1 gender list | I6 save | ID number format, 18+ (server checks too) |
| `kyc-selfie-guide` Take a selfie, the guide · step 3 | No | — | — | Static |
| `kyc-selfie` Selfie camera · step 3 | Yes | — | I7 selfie + liveness | Camera |
| `kyc-contact` Two trusted contacts · step 4 | No | I2 draft | — (sent with I8) | System contact picker (no permission); 10–12 digits, 11 when it starts with 0, the two numbers differ |
| `kyc-account` Your account · step 5 | Yes | F1 channels | F3 account, then I8 submit → user state review | Same form and checks as `borrow-method` |
| `pick` Option list (sheet) | Partly | I1 options | — | Selection |
| `pick-date` Select date (sheet) | No | — | — | Calendar; limits (birth 1940 – today) could move to P1 |
| `pick-city` Select city and province (sheet) | Partly | J1 places file | J2 (optional) | Location permission, browse and search |
| `camera-access` Allow camera access (sheet) | No | — | — | OS permission |
| `id-inuse` This ID is already in use (sheet) | Yes | Outcome of I5 | — | Log in / Contact us / Use a different ID |
| `id-failed` We couldn't verify your ID (sheet) | Yes | Outcome of I5 | — | Retake / Enter details myself |

### Account, inbox, help, settings

| Screen (id + title) | Needs API? | Data from the server | Actions sent to the server | Stays in the app |
|---|---|---|---|---|
| `logout` Log out? (sheet) | Yes | — | A4 | Clear tokens and cached data |
| `inbox` Inbox (off for now) | Yes | K1 messages, unread count | K4 mark all read | Tabs, empty states |
| `message` Message (off for now) | Yes | K2 text, note, action | K3 mark read | Action routing (loan / pay / home) |
| `faqs` Help | Yes | L1 topics; L3 results | L3 search | No-results state |
| `help-topic` (title = topic) | Yes | L1 articles of the topic | — | — |
| `faq` Help article | Yes | L2 article, related | L4 feedback | "Not helpful" toast → contact |
| `chat` Chat with us | Yes | L5 thread, agent replies, hours | L6 send; L5 Poll | Composer, scrolling |
| `about` About PocoCash | Partly | Company name (M2) | — | Version from the build, links to legal / sec / bir |
| `sec` SEC registration | Yes | M2: SEC no., Certificate of Authority no., company, head office, SEC check URL | — | Copy, open browser |
| `bir` BIR registration | Yes | M2: company name, RSN (`birSealNo`), its picture (`birSealImageUrl`), BIR URL (the link in the picture's QR code); the TIN isn't shown | — | Open browser |
| `legal` (title = document) | Yes | M1, or E2 / G4 for a loan's own documents | — | — |
| `app-permissions` Permissions in Account | No | — | — | Archived (owner, 2026-12-29): Account has no row for it and nothing opens it, don't build it |
| `app-language` Language | No | — | A6 with the new language | Changes the app at once, kept on the device |
| `manage` Manage account | Partly | Masked phone (B1) | — | Links |
| `delete-account` Delete my account | Partly | Reasons (I1) | O1 check (Continue) | Reason pick, note ≤500 |
| `cant-delete` Unable to delete account (sheet) | Yes | O1 reason | — | — |
| `delete-confirm` Delete your account? (sheet) | No | — | — (next step sends A1 purpose delete_account) | Static copy |
| `delete-verify` Verify it's you (sheet) | Yes | `resendIn` | A1 on open, O2 with the code | 6 boxes |
| `account-deleted` Your account is deleted | No | — | — | Static, after O2 |
| `phone-old` Change phone number · previous number | Yes | — | N1 | Number format |
| `phone-selfie` Change phone number · selfie intro | No | — | — | Static |
| `phone-face` Confirm your identity | Yes | — | N2 | Camera, oval |
| `phone-new` Change phone number · new number | Yes | — | N3 send code, N4 confirm | Format, "same as old" (server too) |
| `phone-done` Your number is updated | Partly | `phoneMasked` from N4 | — | Static |
| `rating` Rate us on Google Play? / Sorry to hear that (sheets over `borrow-done`) | Partly | P1 `rating.storeUrl` | P3 (optional) | — |
| `rating-good` Rate us on Google Play? (sheet) | Partly | P1 store URL | P3 (optional) | Opens the store |
| `rating-bad` Sorry to hear that (sheet) | No | — | P3 (optional) | → contact |

**Count:** Yes 44 · Partly 16 · No 9 → **60 of 69 ids need the server** (all or in part).

---

## 3. Static or config — decide with the backend

Typed into the demo today, but likely to change without an app release. Suggested source in brackets.

| What | Where in the demo | Suggest |
|---|---|---|
| Legal entity: Copperstone Lending Inc., SEC Registration No. 2021050012959-04, Certificate of Authority No. 3454, head office in Taguig, BIR RSN 044RC20250000010797 and its picture (`D.COMPANY`); "© 2026 …" | `D.legal`, sec, bir, about, home "Why CashSaya" | M2 |
| Support: hotline (02) 8000 0000, help@cashsaya.ph, WhatsApp, hours "8 AM – 8 PM", "Usually replies in a few minutes", agent name in chat | contact, account, faqs, home notices, chat | M2 / L5 |
| Social links | account | M2 |
| FAQ topics and articles | `D.help` | L1 / L2 (a CMS) |
| Terms, Privacy, Loan Agreement, Disclosure Statement, "Last updated" | `D.docs` | M1, E2, G4 with versions (consents store the version) |
| Fees: total = principal × 1.12, final payment 1.6 %, payment split (33 % principal, 3 % interest, rest service fee), "price before discount" +25 %, late fee 2.5 % | `data.js` (`RATE`, `FINAL`, `was`, `lateFee`) | Server only (D1, H1). Never on the phone |
| Late payment rule: no fee for 3 days, a fee each day from day 4 | FAQ, loan-record, payment-detail notices | P1 `rules.graceDays`, copy from the server |
| Withdrawal account no longer supported (`payout=unsupported`) | `D.payoutUnsupported`, Borrow notice + `payout` sheet | F2 default account `supported: false` (or C1) |
| Loan model: 180 days, every 15 days, 3 / 6 / 8 payments + final; term chips "3 / 6 / 8 payments" | `TERM_DAYS`, `EVERY`, `D.TERMS`, submitting / loan copy | C1 `terms` + D1 (see Part 4) |
| Amount rules: min ₱500, step ₱100 (₱12,200 yes, ₱12,222 no; owner, 2026-12-23), the server checks it too and rounds max down to a step, default ₱10,000, chips ₱5,000 / ₱10,000 / ₱20,000, one loan at a time | `MIN`, `STEP`, `defaultAmount`, amount sheet, `MAX_LOANS` | C1 |
| Temporary credit ₱10,000 until Nov 20; base amount ₱50,000 | `TEMP`, `TEMP_END`, `LIMIT` | C1 `tempCredit` |
| Dates in state copy: reapply Dec 12, expired Nov 10 | home header | B1 |
| Timing promises: "a few minutes" (the answer to an application), "within 2 hours" (the money of a loan), "8 AM – 8 PM", cancel within 24 hours, 15:00 payment hold, QR expiry, OTP resend 0:59, lock 10:00 after 5 tries | home, borrow, cancel-loan, pay, otp | Server values (B2, G2, H3, A1, P1) |
| E-wallets (6, Coins.ph note) and banks (43) with logos | `WALLETS`, `BANKS`, `CS.logoFor` + bundled logos | F1 with `logoUrl` (keep bundled logos as a fallback) |
| Payment methods, categories, "Recommended" badges, which are unavailable, "How to pay" steps, biller, merchant "Payso · CashSaya", payment number | `RAIL`, `METHODS`, `UNAVAILABLE`, pay screen | H2 / H3 |
| Promo banner (placeholder 656×240 @2x) | home "For you" | P2 |
| Option lists: marital status, gender, ID types; cancel and delete reasons | `LISTS`, `CANCEL`, `DELETE` | I1 (codes stored, labels shown) |
| Inbox messages ("Your loan is approved", "Payment due in 3 days") | `messages()` in screens-account.js | K1 / K2, written by the server |
| Places (PSGC 2025-2Q) | `app/ph-places.js` | J1 static file with version |
| Rating question: when to ask, Google Play link | borrow-done | P1 `rating` |
| Messages on / off | Tune `messages` | P1 `features.messages` |
| Fine to keep in the app | scam tips, selfie tips, permission reasons, email domain suggestions, empty states, app version | — |

Tune settings that are server states: Account, Loan, Overdue: borrowing, Temporary credit, Verification code, ID check, Selfie check,
Payment methods, Payment result, Inbox. Device or demo only: Theme, Location, Network, Springs.

---

## 4. Open questions for Sam / backend

1. **Terms:** answered in part (owner, 2026-11-21): every term (3 / 6 / 8 payments, `D.TERMS`) is 180 days and ends with a small final
   payment on day 180, so D1 takes a `termId`; the term list itself is still open.
2. **Two loans on the Pay tab:** the demo lists only one loan's payments (`D.loan`). H1 returns all; how should the tab group them?
3. **From PRODUCT.md, not decided:** can someone apply while a loan is in review? What does Home show when a loan is declined after its review? Do open loans lower the next offer (C1 `max`)?
4. **An approval that expires:** the app says "Approval expired", never "limit" (owner, 2026-12-23). Does the backend have an expiry date
   for it, and what should the field be called?
5. **Device data:** the permission screen lists location, SMS, app usage and camera, all of them required: the app can't be used without them (owner,
   2026-12-29). What is collected, when (A6), and is it allowed by Google Play and the NPC?
6. **Phone change:** only when logged in (Account), or also for people who lost their number? Today "No longer have access to your
   number?" on log in goes to Contact us, while phone-old asks for the "previous number".
7. **Withdrawal accounts:** one saved account, or a list to pick from? Can each loan go to a different account?
8. **Payments:** which gateway (QR Ph merchant "Payso")? Does "Open GCash" use a checkout link? Is the 15-minute hold real?
9. **Chat:** built in-house or a third-party support tool? Polling or a socket?
10. **Reviews on Home** (hidden since 2026-12-22): real Google Play reviews or picked ones? Should the thumbs votes be saved (Q2)? iOS: App Store as well as Google Play?
11. **Notifications:** inbox messages and payment results by push as well? (Needs the push token in A6.) With notifications off, overdue
    reminders go out by SMS from the system (owner, 2026-12-29). Nothing in the app asks for the phone's notification permission: who does, and when?
12. **Face check when ordering** (owner, 2026-12-28: after more than 30 days, in place of the code): are the 30 days counted from the last face check, the last loan or the last log in? Does a face check just
    passed to change the account count? What happens after several failed tries?
