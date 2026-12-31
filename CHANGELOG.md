# Changelog

Developer-facing changes to the CashSaya prototype, newest first. One line per change, naming the pages (Dev Mode ids) and components
(`CS.*`) affected. **Breaking** = a page, component, prop or rule that existed before was removed or changed in a way that breaks a build
that followed the earlier version.

The design is a **draft** (no page is `ready` yet; see the status legend in [README.md](README.md)), so breaking changes are still frequent.
Each entry links to the commit. Page specs are in Dev Mode (https://samge.studio/devmode/?app=cashsaya), not repeated here.

How to add an entry: one line under today's date, `area: what changed (pages · components)`, commit id at the end; mark **Breaking** when
it applies; when a `ready` page changes, also set it to `changed` in `devmode/data/status.js`.

## 2026-12-31 · PocoCash

- borrow, applying: Coins.ph has no smallest loan; the line "Supports loans of ₱50,000 and up" is gone, and `note` and `minAmount` with it from F1 (borrow-method, kyc-account) #87
- applying: the page after the last step says "We’ll let you know in a few minutes", as Home in review does; it said "within 2 hours" (step-reward · `CS.StepReward`) #86

## 2026-12-30 · PocoCash

- home, borrow: the most to borrow is ₱50,000, it was ₱40,000 (`home`, `borrow`, `amount`; `CSD.LIMIT`). Change #85

## 2026-12-29 · PocoCash

- website (new, not part of the app): one page in `site/`, with the app’s tokens, font, logos and `CS.LicenceCard` (`hover`), a film and a photo of its own and animations adapted from React Bits, some of them heavier than the app may have (owner, 2026-12-30); `node tools/site.mjs --check` holds its numbers against `app/data.js`. Nothing changes in the app. Change #83
- website only: the licence card has a new prop `hover`: the mouse turns the card and its light goes along (`CS.LicenceCard`, `CS.HoloGlow`, `MT.HOLO.HAND…`). Off by default, nothing changes in the app. Change #82
- home, pay, account: the tab bar has solid icons, black (white in Dark), and a green capsule (88 × 52, `--cs-tab-w`, `--cs-tab-h`) behind the open tab’s icon and label, black on it in both themes; Pay is a bill instead of a wallet; no motion any more (`CS.BottomNav`; `MT.TAB` and its CSS variables are gone). 64 high again (was 56), so pages are 8 shorter and Pay’s calendar shows the whole month from 788 high. Takes back #75. **Breaking**. Change #81
- account: the three social logos at its foot are hidden for now: `CS.AccountFoot` shows them only with the new prop `social` (Tune → Social accounts). Change #78
- account: no Permissions row any more. Its page is archived: the code stays, nothing opens it (`account`, `app-permissions`); Account no longer uses T3 and T4, Tune loses Notifications / Location on the phone. **Breaking**. Change #77
- log in: the permissions page has four rows, Location, SMS, App usage and Camera, all required, the app can’t be used without them: Calendar, every “Optional” and “Not now” are gone (`permission`); T4 is for this page. **Breaking**. Change #76
- home, pay, account: the tab bar is 56 high (was 64) and has no pill: the open tab is its own line icon turned solid, with one Lime piece (door, clasp, person) and a bold label; in Dark the icon is Lime and the piece cut out. The solid icon opens in a circle from that piece and closes into it (`CS.BottomNav`, `MT.TAB` new). Pages are 8 taller, so Pay’s calendar shows the whole month from 780 high (was 788). Change #75
- home, borrow, pay, account: the white sheet answers every drag, from words, buttons and the licence card alike, slanting too, with a mouse as with a finger, and a drag never ends in a tap; words on it can’t be selected any more (`CS.HomeStage`). Change #73
- home: the licence card answers only a tap; its light no longer comes to a finger or the mouse, it follows the phone's tilt or drifts by itself (`CS.HoloGlow`, `MT.HOLO` loses `FOLLOW`). Change #74

## 2026-12-28 · PocoCash

- home: a failed transfer says in proper sentences which amount didn’t get to which account (its whole name and last digits), why it may be and what to do. Change #72
- home: the licence card's light costs a third of the graphics time for a picture and looks the same; no pictures while it stands still, and neither pictures nor sensors while the card can't be seen; it starts when the page is idle (`CS.HoloGlow`, `MT.HOLO.STILL` new). Change #71
- home: the licence card's light rests in its place for the way the phone is held when the card comes into view, each time anew, and follows the phone from there; held quite another way for 3 seconds, that is the new default; phones without a gyroscope do it by gravity alone (`CS.HoloGlow`, `MT.HOLO`: `LEVEL` is another thing now, `STEADY`, `TRUST`, `HOLD`, `FAR` and `STAY` new). Change #70
- home, borrow, pay, account: in Dark the sheet, its bottom bar and the tab bar are #212121 (`--cs-sheet-dark`) instead of #121212, and the greys on them one step lighter. Light is unchanged. Change #69
- home, borrow, account: an ordered loan is “in review” until the money has arrived, no longer “being sent”, and in other words than the application's review. B2 `pendingLoan.state` is `review` or `failed`, F4 returns `review`. Takes back #50. **Breaking**. Change #68
- home: while the money is on its way there is no button but its way to the account, `CS.TransferRoute` (new; `CS.HomeHeader` takes `route`), with how long it usually takes. Every payout logo is fitted for it: `CS.LogoTile` (new). B2 `pendingLoan` gets `account` (in place of `toAccountMasked`) and `eta`; F1 `logoTile` and `logoDarkUrl`. **Breaking**. Change #67
- home: no “Sending again” state; after a failed transfer and a changed account the loan is `sending`. B2 `pendingLoan.state` is `sending` or `failed`, Tune → Loan loses `resending`. **Breaking**. Change #66
- borrow, home: the Loan details page (`loan`) is gone; the line under the amount on Home is only text. Gone with it: `CS.Tracker`, `CS.SkTracker`, the `review` state of `CS.LoanStatusCard` and `CS.SkLoanCard`, `onMeta` of `CS.HomeHeader`, G2 `tracker`, P2 placement `loan-waiting`. **Breaking**. Change #65
- home: “Why PocoCash” side by side, a small picture and one line each (`CS.Promises` items are `{ title, art }`; no `sub` any more). **Breaking**. Change #64
- borrow: the submitted page goes Home by itself after 5 seconds, counted down in its button. Change #63
- borrow: after more than 30 days an order is confirmed with a face check, not a code (`borrow-face`, API D1 `check`, E3). Change #62
- home: “Why PocoCash” no longer promises the full amount (it isn't paid out in full); “Pay in parts” instead. Change #61
- home: the sheet for new and logged-out people has “Why PocoCash” as three promises, “How it works”, “Safe with us” with the SEC licence, and the button once more (`CS.Promises`, `CS.LicenceCard`, `CS.HoloGlow` new; `CS.Steps` takes items with a title and a line; the licence card's light follows the phone's gyroscope). Change #60
- A double tap is one tap in the whole app: when the first tap put something else under the finger (a page, a sheet that opens or closes), a second touch on the same spot within 0.4 s presses nothing; what stays in place still takes quick taps. The shutter follows the same rule, `data-onetap` is gone (every page and sheet · `CS.press`, `CS.MT.PRESS.TWICE`, `NEAR`) (#59)
- **Breaking** Home has no "Frozen for 30 days" any more: `userState` `hold` and `blockReason` `frozen` with `blockedUntil` are gone, with its three texts and Tune → Account → Frozen for 30 days (`home`) (#58)
- A double tap on the shutter is one tap: the second one no longer presses what comes up in the shutter's place, Next on Your ID after the last photo, Next or Take again after a selfie (`kyc-camera`, `kyc-id`, `kyc-selfie`, `method-selfie`, `phone-face` · `CS.CameraView`, `data-onetap`, `CS.MT.PRESS.TWICE`) (#57)
- An ID with two sides takes one photo at a time: after the shutter the person is back on Your ID and taps the other tile; the camera no longer goes on to the back by itself (`kyc-id`, `kyc-camera`) (#56)
- Pay with nothing to pay while a loan is on its way (being sent, sent again, transfer failed): the line is the one on Home's payment card, "Your first payment will show here once you get your money." (`repay`) (#55)
- Home with nothing to pay keeps the payment card itself, instead of a picture on pale lime: "No payments due" where the amount is, a check on black where Pay now is, the same rows and height; a tap opens Pay (`home` · `CS.LoanStatusCard` state `none`) (#54)

## 2026-12-27 · PocoCash

- The splash no longer turns blank and stays there when its logo is in before the app has loaded: every time on a slow network or with reduced motion (`splash` · `CS.Splash`) (#53)

## 2026-12-25 · PocoCash

- **Breaking** No "Loan in review": an ordered loan is being sent at once; `pendingLoan.state` is `sending`, `resending` or `failed` (`home`, `loan`, `borrow-done`, `account`, `history`) (#50)
- **Breaking** The loan estimate is an archived draft, not part of applying: no Tune switch, no `features.loanEstimate`, no C2 (`kyc-estimate`, `home`, `otp`) (#49)
- **Breaking** Payment schedule: no intro line; the component loses its `intro` prop (`schedule` · `CS.PaymentSchedule`) (#48)
- Verification code: Resend under the ways to get the code, on the right, with the countdown in its label; no "Didn’t get it?" line, no "Use a different number"; on the change phone number page the back arrow goes from the code to the number (`otp`, `phone-new`) (#47)
- A button that turns off when tapped keeps its press layer in its own shape; it flashed an oval as big as the screen (`kyc-id`, `kyc-account`, `otp` · `CS.press`) (#46)

## 2026-12-23 · PocoCash

- The app in Taglish as well as English: a language choice on the first opening, Account → Language, every text a string in `shared/strings` (`language`, `app-language`) (#37)
- Borrow: no "First payment amount" (`borrow` · `CS.OrderDetails` `total: false`) (#36)
- Scenarios checked against the app; five outdated steps and notes fixed (#35)
- Home payment card: a lower Pay now button (`home` · `CS.LoanStatusCard`, `CS.SkLoanCard`) (#34)
- Basic information: no "Contact" title (`kyc-info`, `kyc-reapply`) (#33)
- No credit limit wording in the app (`home`, `faqs`, `cancel-loan`, `delete-account`, `account-deleted` · `CS.HomeHeader`, `CS.LoanStatusCard`) (#32)
- **Breaking** Pay: no confirming and no received page; `pay-result` is only a failed payment (`pay`, `pay-result`) (#31)
- Toggle: the knob shows when the switch is on in Light (`CS.Toggle`) (#30)
- Account: a Permissions page for notifications and location, locked when on (`account`, `app-permissions` · `CS.Toggle`, `CS.ListRow` `locked`) (#29)
- The FAQ changes (#21–#27) are all taken back; Help, borrowing, paying and applying are as they were (#28)
- Project rule: a status update gets a feedback page, never only a toast (#20)
- The first opening: splash → permissions → Log in → a new user goes straight into applying, a returning user to Home (#19)
- ID photos: the "Photo added." and "Camera allowed." toasts are gone; the page itself shows it (#18)
- Applying, last step: the closed ring turns into a lime check with "Your application is in" and stays until Done, instead of leaving for a toast (#17)
- Deleting the account ends on a page that says so instead of a toast (#16)
- Changing the phone number ends on a page with the new number instead of a toast (#15)
- Changing where the loan goes ends on a page with the new account (and the amount sent again after a failed transfer) instead of a toast (#14)
- Payment received: a details block with the amount, how many payments, how it was paid and the next payment (#13)
- Loan request submitted: the page shows the amount, the account and the first payment, and asks "Enjoying PocoCash?" in place; no rating sheet over Home any more. `CS.Result` takes `rows` (#12)
- Borrow · Send money to: 12 from the title to the account (was 24 + the row's own 12), like Order details.
- Borrow · Order details: no final payment row; the foot is "First payment amount" (the next payment due after borrowing) instead of "Loan amount".
- New icon `chevron-up` (chevron-down upside down): the Pay calendar's open month on short screens shows its fold arrow.
- Pay calendar: today's ring is Paper on the Ink top; it was Ink on Ink in Light.
- Pay calendar on short screens: the month title (a button there) is Paper on the Ink top; it was Ink on Ink.
- Pay with nothing overdue: the white sheet rests 16 under the logo (y 64; it was 92), as much as above the logo. `CS.BrandHeader` has a new prop `bare`; there `CS.HomeStage` lets the list scroll at rest, since the sheet has no room left to rise.
- Tokens: the purple ramp (`--color-purple50` … `950`) is removed; nothing used it.
- Every change now names its `scope`, the files it may touch. `tools/changes.mjs` refuses the merge when a commit goes outside it, names no change or names two. Dev Mode → AI setup and Changes show the rules to give to an AI.
- Dev Mode: Tokens has two groups, Primitive and Reference, by purpose, with Light / Dark / narrow-phone values and what points to what. `tools/devmode-index.py` counts how often the code names each token (`DM_INDEX.tokenUse`), so unused ones are marked. No token changed.
- Dev Mode: 36 more page states and two pages (`payout`, `step-reward`) are listed, and five new scenarios. `devmode/data/scenarios.parts/z-answers.js` says where an exception that looks the same everywhere is drawn; `node tools/check-scenarios.mjs --gaps` now lists only what has no design yet. The check also fails on a screen or sheet no page lists.
- Dev Mode: Changes takes the place of Iterations (`devmode/data/changes.js`). One entry per change, numbered, with a type and an area; Open until it is pushed, then Merged. A page's or component's Changes tab lists the entries that touched it.
- **Breaking**: messages are off, not built yet (`inbox`, `message`; `APP.hasMessages()`, Tune → Messages). `account`: Contact us is a row in the sheet, logged out too; `CS.AccountHead` lost `shortcuts`.
- `home`, not approved: the offers page follows CredFlux's embedding note V0.1 (API.md, "The offers page"). `CS.WebEmbed` now gives the page our colours (`diversion:hello` → `diversion:theme`, sent again when Light / Dark changes; `look` maps their names to our tokens), opens only links under the page's own `/go/`, and loads the page only once it listens. A page that takes our colours loses the grey ground. New bridge call T2 `browser.open`. The demo shows a sample page in the real one's layout and our text sizes (`shared/embed-sample.html`).
- Fixed: Home's sheet can be dragged and scrolled from the offers page's cards (`CS.WebEmbed`: a clear layer over the iframe; taps go in as `diversion:tap`, new, our proposal to CredFlux).
- Fixed: the company line at the foot of Home's sheet could lie over the content when that grew after the page had opened (`CS.HomeStage`; the offers page on short phones).
- **Breaking** · Press feedback: nothing shrinks any more. A pressed element gets a layer of its own text colour (8 %, 14 % on filled buttons and the brand top) that is there at once and fades out over 0.22 s (`CS.MT.PRESS`; `PRESS_SCALE`, `PRESS_SCALE_ICON` and `EASE_PRESS` are gone). `CS.press()` is used as before; the listener sets `data-pressed`, cs-ui.css draws the layer on `::after`.
- **Breaking** · Toasts are native in the app: the page only calls the bridge (`toast.show`, new T1 in API.md; decision 0016). `CS.Toast` / `CS.Toasts` are the look and place to copy, not code to ship; pages keep calling `APP.toast`.
- **Breaking** · `home`: the black top says every borrowing state, one at a time; the card in the sheet is always the payment card, titled "Your payments". A failed transfer is a status top ("We couldn’t send your money", "Change account") instead of a red card; in review / being sent, the line under the amount opens `loan` (`CS.HomeHeader` `onMeta`: a chevron after it).
- **Breaking** · `borrow`, `amount`: amounts go up in steps of ₱100 (`CSD.STEP`, C1 `step: 10000` centavos; it was ₱500). A typed amount off the step shows an error and Confirm is off. `CS.AmountSlider` steps by 100 unless told otherwise and never passes its max.
- `home`: "No payments due" (`CS.LoanStatusCard` state `none`) has a picture and a pale lime ground, as high as the payment card; `body` changes its line.
- Tabs and Home ↔ Borrow: a softer change (`CS.MT.SWAP`: `MOVE`, `MOVE_BACK`, `EASE`, `FADE` new, the others longer): the sheet moves slow in, slow out over 0.34 s and the two contents cross while both are faint.
- `repay`: with nothing to pay or logged out the sheet rests where it does with payments (it was 16 higher, and jumped when the skeleton went), and the empty state sits in the middle of the sheet.
- Skeletons: new on `borrow`, `help-topic`, `history`, `bir` (the picture); `home` brought up to date (section titles, banner, each state's own top); `CS.SkPaymentRow` has a square check. `CS.HomeHeader` `loading` follows `type`, `steps`, `cta`; `CS.Banner` and `CS.ImageSlot` take `loading`; `CS.OrderDetails` draws a bar for a row with no value.
- `sec`: one list, each label over its value (`CS.CopyRows` `plain`, new; `CS.CopyRow` without `onCopy` is plain words). `faq`: the related articles sit together under their title.
- `delete-account`, `cancel-loan`: "Tell us more" grows with its text and takes 500 characters (`CS.TextArea`; it was 200).
- `kyc-selfie-guide`, `method-selfie-guide`: the ring is in the middle of the free room and the tips sit on the bottom bar (`CS.SelfieViewfinder` `fill`, `.cs-fillrest`); short screens as before.
- Every page and sheet with a field: the phone's keyboard no longer covers the field or the bottom bar (`shared/cs-ui/keyboard.js`, new; `CS.MT.KEYBOARD`; viewport `interactive-widget=resizes-content`). Fields take the cursor without
  scrolling the page (`CS.TextField`, `CS.SearchField`, `CS.AmountField`). Native apps use the system's own (README of cs-ui).
- Every page: the browser's bars above and below the page have the colour of the page's top and foot (`CS.tintTop`, `.cs-edge`, new; `CS.Shell`, `CS.Page`, `CS.Sheet` call it), they were always white; they follow every page, sheet and theme change. In a native app: draw the page's ground under the status bar, with light icons on the black tops and dark icons on the light pages.
- **Breaking** · The top right of `home`, `repay` and `account` is a plain white icon with no circle (`CS.CircleButton` look `onbrand`, with `on`). Home's bell is gone: it is Contact us now (`CS.HomeHeader` / `CS.HomeOrderHeader`: `onBell` → `onContact`), and `inbox` opens from `account` only. On `repay` Contact us is at the edge, the calendar left of it.
- `account`: `CS.ThemeToggle` turns the moon into the sun and back instead of swapping icons (GSAP 3.15.0, new in `vendor/`; `CS.MT.THEME`). `icons/moon.svg` and `sun.svg` redrawn with a stroke of 2, like the headset.
- Light ↔ Dark fades over the whole page in 0.36 s instead of cutting (`CS.themeFade`, new; `CS.MT.THEME_FADE`). A native app: the same crossfade of a snapshot.
- The licensed company is real: Copperstone Lending Inc., SEC Registration No. 2021050012959-04, Certificate of Authority No. 3454, in one place (`CSD.COMPANY`) and used by the legal line (`home`, `borrow`), `sec`, `bir`, `about`, Terms of Service. 
- `bir`: the real BIR registration: "BIR Registered", the picture (`CS.ImageSlot` `src`, new: on white in Light and Dark), "Certificate of Registration · RSN 044RC20250000010797" under it, the company. "Open BIR website" opens the link in the picture's QR code (`CSD.COMPANY.birUrl`). The TIN row is gone.
- `sec`: "Check on the SEC website" opens the SEC's list of lending companies in a new tab (`CSD.COMPANY.secUrl`).
- `sec`: the real head office address (`CSD.COMPANY.address`), last in Company details, with its label on top and the address under it (`CS.KV` type `long`, new).
- `borrow`: the amount slider's lime knob has a white dot in it, 12 in 24 (`CS.HomeOrderHeader` · `CS.AmountSlider` on the brand top; `--cs-knob-dot`). The light slider on `kyc-estimate` is unchanged.
- Home: the "Questions about …" notice (Chat) is always first in the sheet, above "Your payments" (`home`, frozen; in its loading state too). In review and not approved already were.
- `borrow`: the sheet starts with Order details, then the promo box, then "Send money to" (it was the other way round).
- Small phones: under 390 wide the text styles from 24 up are one step smaller (new tokens `--type-*`, `--font-size-22`; `tokens.json` → `type.*` with `regular` / `compact`). No page or component changes; from 390 up nothing changes. 340 wide and under: page margin 12 (`--cs-page-x`), tighter `CS.ContactFields`, `CS.ProfileCard`, `CS.NoticeStrip`.
- `CS.NavBar`: the side slots are 48, not 64, so long titles have more room; `CS.AmountField`'s input is as high as its text style.
- Opening the app (`app/` with no page, tab or sheet in the address) starts on the `splash`, then Home; it leaves after 4 s at the latest once loaded.

## 2026-12-22 · PocoCash

- **Breaking** · Applying is five steps: work and income are gone from step 1 (`kyc-info`: email, marital status), step 4 takes two trusted contacts (`kyc-contact`, new `CS.ContactFields`), and the withdrawal account is the new step 5 (`kyc-account`). `CS.toFirstError` scrolls to the first wrong field. Both e-wallets and banks ask for an "Account number" (`borrow-method`, `kyc-account`; bank 8–16 digits).
- **Breaking** · One loan at a time, no temporary credit (`home`, `borrow`; the most to borrow is ₱40,000). Home has two fixed parts: borrowing on top, "Your payments" below, with "No payments due" (`CS.LoanStatusCard` state `none`) when empty; not shown logged out or before the application is sent. New states: the amount borrowed with Borrow off, and frozen for 30 days (replaces limit paused). Ratings, reviews and the partner card are hidden.
- Applying, step 4 (`kyc-contact`): each contact is one grey block (`CS.ContactFields`, new layout) with its two fields as lines in it (`CS.TextField` `row`); the page title is "Add two contacts". "From contacts" is a new `CS.PillButton` variant, `tertiary`.
- Applying, step 4 (`kyc-contact`): "From contacts" fills a contact from the phone's own list (`CS.ContactFields` `onChoose`, `CS.contactName`, `CS.contactPhone`; `APP.pickContact` opens the system contact picker, no list of our own: no contacts permission, only the chosen contact comes back; browsers without one get a sample contact). `CS.toFirstError(root, still)`: shows the field without the keyboard.
- Applying, step 3: a guide before the camera (new page `kyc-selfie-guide`: why, and four tips; `CS.SelfieViewfinder` `size: 'small'`; its ring is now grey, `--border-strong`, also on `phone-selfie`). **Breaking**: the sheet `selfie-tips` is gone, its tips are on the guide.
- Changing the account (`borrow-method`, also after a failed transfer): "Save" first opens a sheet, "Is this account correct?", with the account and its whole number (new `CS.AccountCheck`, sheet `account-check`); "Confirm" goes on to a selfie and liveness check (new pages `method-selfie-guide`, `method-selfie`, the same as step 3 of applying; new API F5), and only a passed check saves the account; "Edit" goes back. Applying's step 5 (`kyc-account`) submits at once, with no sheet; its button says "Submitting…" while it runs.
- Page stack (`CS.Pages`): when several pages leave together only the top one slides; the ones under it go at once, so nothing shows beside it.
- Home, not approved: a web page of other loan offers under For you (new `CS.WebEmbed`, address `CSD.OFFERS_URL`). It stays hidden until the page says it is ready; the page's server must allow the app's address first (`frame-ancestors`, and the address it posts messages to).
- Logos: Isla Bank, Philippine Business Bank, PBCOM and Quezon Capital are rounded tiles like the other square logos (corner = 25% of the side, in the SVG files); PBCOM's strip sits on a red square.
- Applying: each finished step shows a full-screen moment — a ring gains one of five pieces and the amount grows by ₱500 (`CSD.STEP_ADD`), about 1.7 s, a tap skips it; the last step closes the ring (~2.4 s) and lands on Home. New `CS.StepReward` in the new file `shared/cs-ui/reward.js` (load it after splash.js), `APP.reward`, `CS.MT.REWARD`. Once per step in an application.
- Home, first application not approved: no "Your payments", nor in its loading state; the sheet starts with the "Questions about this decision?" notice.
- Home, application in review: no "Your payments" (nor in its loading state, nor a new user's); the progress steps and "Checking your details" moved into the brand top (`CS.HomeHeader` `steps`).
- `CS.Button` `onbrand`, disabled: a faint white pill on the brand top.
- Log in takes 9… (10 digits) or 09… (11 digits). Permissions: Location and Calendar needed; SMS, App usage and Camera optional.
- Splash, redesigned: only the logo and the product name — the pattern band is gone. The symbol draws in alone in the middle, shrinks and slides left, and the name's letters fade in (horizontal logo, 15rem wide, centred; ~1.7 s with a short hold), then the splash fades out in place over Home. Still loading: the symbol's ring (cut into four equal quarters only then, so it stays balanced) makes a slow full turn now and then. **Breaking**: `CS.Splash` drops `legal`, and `onReady` is now `onDone` (called once the logo is in, loading has ended and the ring is at rest) (`CS.Splash`, page `splash`).
- Home → Borrow and back: no page turn. The brand top, the white sheet and the amount stay as one screen — the rest of the old content fades out (0.08 s), the new fades in from 0.048 s (`CS.MT.SWAP`), and the sheet moves to the other page's place in `MT.PAGE` / `PAGE_BACK`. Interrupting it, or dragging the sheet meanwhile, carries on from what is on screen. A screen opts in with `APP.screens.x.morph = true` (only `borrow`); its `CS.Rise` blocks don't rise then; pages pushed over it slide as usual (`CS.Pages`, `CS.HomeStage`).
- Home ↔ Pay tabs: no crossfade any more — the brand top, the logo and the white sheet stay, the sheet moves to its place, the rest fades (`CS.TabViews`, `MT.SWAP`; switching again mid-way carries on from where it is). To and from Account still crossfades.
- `CS.AmountSummary`: new `loading` (three bars). Pay's skeleton shows it, and the "Overdue" label and rows, when something is overdue, so the sheet no longer moves twice. Skeleton bars on the Ink top (Home, Pay) are the dark ones in Light too.
- `MT.PICK` uses `EASE`: a picked calendar day no longer overshoots; `--cs-ease-pick` is gone.
- Motion tokens: every time and curve is in `CS.MT`; core.js writes them to CSS as `--cs-*`, so nothing is typed twice. New: `CROSS`, `MORPH_COLOR`, `MORPH_ROWS`, `PICK`, `COLOR` (now `{ duration }`), `STEP`, `TICKER`, `PULSE`, `EASE_OUT`, `EASE_SOFT`, `EASE_PRESS`, `CS.bezier`. `--cs-ease-slide` is now `--cs-ease`; `MT.SCRIM` (unused) is gone; `MT.RISE` is an object, not a function. **Breaking** if you read those. Changed on screen: the Pay overdue summary rises on `RISE` (was 0.28 s), the camera fades in on `EASE`.
- Page stack (`CS.Pages`): a page that takes another's place (submitting → submitted, sending → code, code → permissions, pay → result / cancelled, new phone → manage / login) plays the normal push; the old one used to slide out to the right at the same time.
- Tabs: a tab that changes under a page (permissions → Home, application sent → Home, failed payment → Pay) doesn't crossfade beside the leaving page. Payment result: the cream background fades to white with its content. New phone → code: fades in instead of cutting.
- Home → Borrow: opened while another page is still sliding away, it still carries the sheet; Home's credit tip fades with the rest; the sheet no longer jumps after a pull on Home's top.
- `CS.HomeStage`: the white sheet hides with its page (`visibility: inherit`). Leaving Borrow from under another page (submitted, or Home from two deep) left its sheet drawn over Home while the pages slid.
- Page stack: an entry with `fade: true` (set on a screen as `APP.screens.x.fade`) fades out over the page below instead of sliding; only the splash uses it (`CS.Pages`).

## 2026-12-18 · PocoCash

- Borrow's top: the term chips that are off are faint white with white text (`--cs-brand-surface-ghost`), not solid white; the chosen one stays Lime.
- Borrow's top: the amount edit button is just a white pencil (no circle, `.cs-hhead__icon--plain`); the slider's rail and the knob's ring are faint white (`--cs-brand-surface-ghost`) instead of solid white.
- Brand top: the circle buttons on the Ink top (Home's bell, Borrow's back / edit) are a faint white (10%, `--cs-brand-surface-ghost`) with a white icon, not solid white with an Ink icon.
- Buttons: the Lime CTAs' labels (Button primary / brand / on brand, Pill brand) are Bold (700), not Medium — Ink on Lime read too thin; Ink and other buttons keep Medium.
- Splash, still loading (branch `splash-band-spin`): each beat turns 1, 2 or 3 random tiles (picked at random each time), not mostly one (`CS.Splash`).
- Splash, still loading (branch `splash-band-spin`): not the whole band — a tile here and there, picked at random, turns a quarter every ~0.45 s (sometimes two; a tile that just turned sits out a while), so it reads as busy without feeling crowded (`CS.Splash`).
- Splash, still loading (branch `splash-band-spin`): the floor is gone; the band stays where it is and keeps turning — waves of quarter turns sweep across it, left to right, one every 1.4 s, until loading ends; then each tile finishes its turn and stops (`CS.Splash`).
- Splash, still loading: the floor's fade sits on the band's original top line and never goes above it; it grows one tile downward as the floor tips (`CS.Splash`).
- Splash, still loading: the floor tips back inside the band's own area — its bright edge stays at the band's top, and only a short fade above it grows into the dark. No clipping window (the source of the white line), no edge that dips and then shoots up, no dark overlay fixed on the screen (`CS.Splash`).
- Splash: the floor's far edge has its dark fade all through the tilt (a gradient that rides the edge on the floor), not only once the floor has tipped (`CS.Splash`).
- Splash fix: when the band tipped into the floor it flashed and then suddenly got longer — the part above the band was a second piece fading in on its own, with a seam line where the two met. Now it is one floor whose far edge rises with the tilt, and its image is loaded before it takes over from the band (`CS.Splash`).
- Splash: the wordmark comes in with the p's stem (the third beat), not after it; the logo is done in ~1.6 s (`CS.Splash`).
- Splash: 16 more px between the symbol and the wordmark (`CS.Splash`, `WORD_GAP` in splash.js).
- Splash: the logo is three beats — the lime quarter, the rest of the ring in one clockwise sweep, then the p's stem — and the wordmark after (~2.1 s) (`CS.Splash`).
- Splash: the logo is four equal beats — the lime quarter, the next quarter, the half, then the p's stem — and the wordmark after (~2.3 s) (`CS.Splash`).
- Splash: the bowl now fills from 12 o'clock with the lime quarter first (it lands with the pop) and no grey track before; `--cs-splash-track` removed (`CS.Splash`).
- Splash, logo redesigned (owner: "分期间隔", a pie-chart progress): the p's bowl shows as a faint ring, then fills clockwise one quarter
  per beat from 3 o'clock with a pause between (the bowl's gaps are the intervals); the fourth, lime quarter lands with a small pop, then
  the stem drops and the wordmark rises (~2.4 s). The band now just turns into place (no full-screen pattern); the floor is cut before
  the horizon. Token-less colour `--cs-splash-track` (gray850) for the faint ring (`CS.Splash`, page `splash`).
- Splash: the pattern grows into the logo (the screen starts as the brand pattern, a wave turns every tile, four tiles close into the p's
  bowl, the rest clears to the band, the stem drops, the lime quarter locks in; ~2.6 s), then, if the app is still loading, the band tips
  back into a floor that runs until loading ends. New file `shared/cs-ui/splash.js` (load it after cards.js). **Breaking**: `CS.Splash`
  props are now `legal · loading · still · onReady` (`name` and `tagline` are gone; the splash shows no tagline and no small print — `legal` stays optional). Page `splash` gets the
  state "Still loading" (`params.loading`); Tune → Network → Slow / Stuck loading shows it in the flow. Studies in `explorations/splash-motion`.
- Dev Mode: PocoCash is its own app (`devmode/app.js` id `pococash`, `scenarios: true`) with **Scenarios and Insights** the PeraSure way:
  `devmode/data/scenarios.js` — 46 scenarios in 7 groups (new users, applying, borrowing, declined, paying, loan history, account &
  help), 382 steps with cost, exceptions and notes (dev / question / pain / opportunity); every page state is in a scenario or in
  `unreachable` (Dark states are not steps, owner). Edit `devmode/data/scenarios.parts/*.js`, then `node tools/build-scenarios.mjs`
  (builds the file and runs `tools/check-scenarios.mjs`, copied from PeraSure).
- Storage keys `cashsaya.*` → `pococash.*` (the two apps share samge.studio's storage); Contact us e-mail `help@pococash.ph` (placeholder).

- Brand: copied from CashSaya `theme/orange` (`cf99c53`) and re-skinned to the PocoCash VI v1.0. Primitives `color/orange*` → `color/lime*`
  (OKLCH ramp anchored on Lime #CDF131 at step 300), new `color/ink` #121212 and `color/paper` #F6F7F1, grays tinted toward Paper
  (`gray50` = Paper, `gray950` = Ink, `gray975` #0a0a0a). Semantic: `backgroundBrand` / `backgroundBrandSurfaceButton` Lime with
  `contentOnBrand*` Ink; `backgroundBrandSurface` Ink (near-black in Dark) with Paper text; `backgroundInversePrimary` Ink / Paper;
  `backgroundBrandStrong` Ink in Light (progress, toggle), Lime in Dark; page gradient Paper. **Breaking** for anything that read `color/orange*`.
- Buttons: `CS.Button` primary = Lime + Ink text; **secondary = Ink + Paper text** (was grey); onbrand = Lime + Ink on the Ink top.
  `CS.Toggle` on = `bgBrandStrong`. HomeHeader slider fill / knob and the selected term chip on the Ink top are Lime.
- Logo: `shared/cs-ui/assets/brand/` (logo kit v1.1 SVGs), new `CS.BrandLogo` and `CS.AppName` — the horizontal colour-on-Ink lockup in
  the HomeHeader / BrandHeader App bar, the stacked lockup on an Ink `CS.Splash`, the app icon on `CS.BrandHead` (About). Favicons in `app/icons/`.
- Copy: "CashSaya" → "PocoCash" in every on-screen string. The dev server serves `/pococash/`.
- Not done: the illustrations (`shared/cs-ui/assets/art/*.webp`) still use CashSaya's yellow; Figma, Dev Mode and the hosted links still point at CashSaya.

---

## Coming next (in Figma, not in the prototype yet)

- Applying · ID: no photo tiles until an ID type is picked; Passport needs one photo ("Photo page"), every other ID front + back; changing
  the ID type clears the photos (`kyc-id`, `CS.CameraView` side `passport`).
- Date picker: calendar with month / year steppers (`CS.Calendar`).
- ID camera and liveness camera redesign (`CS.CameraView`).
- Placeholder copy reworded across the app (no "xxxx" placeholders): `CS.TextField`, `CS.SelectField`, `CS.SearchField`, `CS.TextArea` defaults.

## 2026-11-23

- **Branch `theme/orange` only** — text on the brand top (owner: "橙色背景下文字颜色白色"): new `--content-on-brand-surface` (white in Light and
  Dark); `--content-on-brand-surface-secondary` is white in Light. `CS.HomeHeader` (brand), `CS.HomeOrderHeader`, `CS.BrandHeader` (title row,
  `CS.AmountSummary`, `CS.MonthCalendar` month, arrows and days; the selected day keeps black on its white circle) use them.
- **Branch `theme/orange` only** — buttons (owner: "orange背景的时候按钮是白色，白色背景时主按钮是橙色"): `CS.Button` Primary is now orange
  with white text (`--bg-brand` / `--content-on-brand`); new variant `onbrand` (`--bg-brand-surface-button` /
  `--content-on-brand-surface-button`: white with a black label in Light, orange with a white label in Dark) for the main button on a brand
  top — `CS.HomeHeader`'s CTA uses it (Home: Borrow, Pay now, Reapply, Log in…). Gallery: Button → On brand.
- **Branch `theme/orange` only** — colours: the yellow scale is now an orange scale (anchor `orange300` #FF7700; `color/yellow*` →
  `color/orange*`, the old unused Base Web orange is gone), the gray scale has a slight warm hue (same luminance as before), and
  `--content-on-brand` is white. The Brand button / pill / badge, the bottom-nav pill, term chips, the calendar dot and the splash are orange
  with white text; `--bg-inverse-primary` (the Primary button and every ink fill) is warm near-black `gray950` #1B1817 in Light;
  `--bg-brand-surface` is `gray975` #100D0C in Dark. New token `--content-on-brand-surface-secondary` (secondary text on the brand top:
  `CS.HomeHeader` brand, `CS.HomeOrderHeader`, `CS.BrandHeader` calendar weekdays and `CS.AmountSummary` text). Meta theme-color in Dark
  #1B1817. **Breaking** for anything that used `--color-yellow*` or the old `--color-orange*` values.
- Pay: the list sheet rises even when the list is short, and a drag on the bottom bar moves or scrolls the sheet like a drag on the list; switching to the calendar lowers a risen sheet (`CS.HomeStage` new props `riseShort`, `restKey`; bottom-bar drags). (0b919a5)
- Pay: the top's title row is "CashSaya" with Contact us (headset) and the calendar button, as on Home; no "Pay" title (`repay` · `CS.BrandHeader` new prop `appName`, `action` may be an array). (4c4ca09)
- Home and Borrow: on the brand top the bell / back / edit circles, the slider rail, the knob ring and the term chips (off) use `--bg-brand-surface-raised`, so they show in Dark as they do in Light (`CS.HomeHeader`, `CS.HomeOrderHeader` · `.cs-hhead--brand`). (1280e9d)
- Pay: the "Pay" button in the bottom bar is 128 wide; on the brand top the calendar button (off), Today and the selected day use the new `--bg-brand-surface-raised` (white / gray850), so a picked day shows the same in Light and Dark (`repay` · `CS.BottomBar` `total`, `CS.MonthCalendar` in `CS.BrandHeader`; token `backgroundBrandSurfaceRaised`). (422af56)
- Pay: the bottom bar is one row — "Total · n selected" and the amount on the left, "Pay" on the right (the button no longer repeats the amount); 36 px lower (`repay` · `CS.BottomBar` new prop `total { label, value }`). (dc3c688)

## 2026-11-21

- Pay: list ↔ calendar switch reworked for slow phones — both views kept mounted on GPU layers, memoized parts, the sheet uncovers a still calendar; 5 dropped frames → 0–1 at 6–12× CPU slowdown (`repay` · `CS.Morph` `panes` / `win` / `rise`, `CS.MonthCalendar` `intro`, `CS.MT.MORPH` `?slow=`). (c9fd7e2)
- Pay: the list ↔ calendar morph has no blur (opacity and rise only) (`CS.Morph`, `.cs-mcal--intro`). (702a336)
- Pay: the list ↔ calendar switch is one PeraSure-style morph — one spring for content and sheet, blur crossfade, reversible mid-way (`repay` · new `CS.Morph`, `CS.MT.MORPH`; `CS.HomeStage` `springRest` takes a spring). (dbd20ee)
- Borrow: the top is the brand top (yellow / black in Dark) with an ink slider and term chips (`borrow` · `CS.HomeOrderHeader` `.cs-hhead--brand`). **Breaking**: `CS.HomeOrderHeader` no longer forces the Light theme. (795dfce)
- Tokens: `color/black` and its alpha colours are pure black #000000 (was #030014, slightly blue) — every ink text, primary button and dark surface (`tokens/*`). (fb23e3c)
- Home: the top is brand yellow with black text (Dark: black with white text) and its button is the primary (black) one; the Pay top is black in Dark too. New token `backgroundBrandSurface` / `--bg-brand-surface` (`home`, `repay` · `CS.HomeHeader` `.cs-hhead--brand`, `CS.BrandHeader`, `.cs-page--brand`). **Breaking**: `CS.HomeHeader` and `CS.BrandHeader` no longer force the Light theme. (714d6fe)
- Pay calendar: on short screens it shrinks (compact month) or folds to one week so two payment rows of the day always fit; the title or a pull down opens the whole month (`repay` · `CS.MonthCalendar` `view` / `weekOf` / `onStep` / `onToggle`). (c52e534)
- Payment detail: breakdown is Loan date, Due date, Interest, Service fee, Coupon (when any), Late payment fee (struck through when waived), Overdue days — no Principal; "Cancel loan" link only within 24 hours of the order (`payment-detail`, `loan-record` · new `CS.TextLink`; data `coupon`, `lateFeeWas`, `canCancel` from H1 / G2; Tune `discount`, Loan `today`). (2a2669c)
- Pay calendar: swipe left / right on the days for the next / previous month (`repay` · `CS.MonthCalendar`, `.cs-xf` `--cs-xf-x0`). (199643f)
- Pay: the scam tip is a one-line strip above the Total in the bottom bar, always shown (list, calendar, loading), no longer on the yellow; the overdue summary's lines rise in turn (`repay` · new `CS.NoticeStrip`, `CS.AmountSummary` `rise`). (199643f)
- Payment detail: no "Payment x of 4" next to the status (the final payment still says "Final payment"). (`payment-detail`)
- Pay: rows say just the date (no "Payment x of 4") and have a chevron that opens the payment detail; payments can be ticked in the calendar too (same row, same selection); the calendar switch is calmer — everything moves together, marked days come with their row. (`repay`)
- Pay calendar: smoother, more detailed switch (cross-fade, week cascade, day pops, month and day slides). New `CS.CrossFade`. (`repay`)
- Pay tab: a payment calendar — the calendar button by "Pay" or a pull down on the sheet shows the month (due days black, overdue red, today a ring) with the chosen day's payments in the sheet; the button or a drag up goes back to the list, with a smooth switch. New `CS.CalendarDay`, `CS.MonthCalendar`, `CS.DayHeader`; `CS.HomeStage` gets `onPullDown`, `onPullUp`, `springRest`. (`repay`)
- Fonts: amounts, phone numbers and codes use Nunito Sans too (Geist Mono removed); one font for the whole app. (all screens)
- Shapes: rounder corners (8→12, 12→20, 16→28, 24→32) and pill-shaped buttons, as the reference. (all screens)
- Fonts: the text font is Nunito Sans (OFL; replaces Montserrat, which was too wide); amounts keep Geist Mono. (all screens)
- Fonts: the text font is now Montserrat (OFL, free for commercial use; ₱ and ñ); amounts keep Geist Mono. (all screens)
- Illustrations: Quick · Pay / History (Light and Dark) and Caught up (Dark) redrawn so skin never leaves the yellow blob. (gallery, inbox, submitted)
- Illustrations: all 18 used illustrations redrawn in the new line-art style (people on a yellow blob, skin unfilled), each with a Dark version that `CS.Art` swaps in by theme (`art/<name>-dark.webp`). (empty states, system pages, submitting, permissions, Home guest top)
- Tokens: new yellow scale with the brand yellow at #FEE67C (yellow300; was #FFF351); every yellow stop rebuilt around it. (all screens)
- Pay tab: the list sheet has Home's handle and drag (rises to just under "Pay"). New `CS.BrandHeader`; **Breaking**: `CS.Panel` (added today) removed. (`repay`)
- Pay tab: the scam tip always sits in the yellow top. `CS.Notice` now matches Figma: a grey box for every tone, only the icon coloured (**visual change everywhere a Notice is used**). (`repay`, all Notices)
- Pay tab: the Pay button is black again; the panel's corners are 16 like Home's sheet. (`repay`)
- Pay tab: no gradient — a solid yellow top with "Pay" and the overdue summary (label, amount, reason; no card) or the scam notice, and the list in a white rounded panel down to the bottom bar (no drag). New `CS.Panel`, `CS.AmountSummary`, `CS.Page({ bg: 'brand' })`. (`repay`)
- Pay tab: the Pay button is yellow with dark text (Brand), grey while nothing is ticked. (`repay`)
- Home: the partner card shows only when the person can't borrow from CashSaya now (review, declined, expired, hold, overdue with borrowing paused, 2 loans open). (`home`)
- Home: a "Questions about …" notice is always the first thing in the sheet (review, hold; declined already was). (`home`)
- Home: For you shows a partner offer card (logo, "Best match", Borrow up to ₱50,000, Term up to 180 days, Apply now) above the banner, and For you now also appears in review, expired and hold. New `CS.PartnerCard`, API P4. (`home`)
- Borrow: new state when the saved withdrawal account can no longer receive loans — a red notice and "Choose where we send your money" under Send money to; Get opens "Choose a new account first" (Change account / Not now) until a new account is saved. Tune → Withdrawal account (`payout=unsupported`). (`borrow`)
- Borrow promo box: no more notches at the corners mid-slide (the lines inside are square; only the box is rounded and clips). (`borrow`)
- Borrow: the two promo lines share one fixed-height box (48 px) and take turns: "Pay on time to borrow a bigger amount next time." first, then the waiver slides up every 3.5 s; nothing below moves. New `CS.PromoTicker` (**Breaking**: `CS.PromoList`, added the same day, is gone). (`borrow`)
- **Loans are 180 days** on every term (3, 6 or 8 payments every 15 days, then a small final payment on day 180; `D.TERM_DAYS`, `D.planFor`). (`borrow`, `schedule`, `kyc-estimate`, `loan`, `faq`)
- Borrow: order details show the same rows on every term — Loan term, First payment, Final payment and "Loan amount" (the amount applied for); no Daily fee or "Every 15 days". The waiver and "Pay on time and you can borrow a bigger amount next time." sit above them (new `CS.PromoList`). (`borrow`)
- Withdrawal method: the Account number field shows the placeholder "10–16 digits" (Figma `Borrow · method · bank · empty` 555:30665). (`borrow-method`)
- Choose your bank: the Security Bank and PSBank logos load again (a stray `<!DOCTYPE>` inside their SVGs made them invalid). (`banks`)
- Contact us: WhatsApp shows a black-and-white outline icon like the other rows (`icons/whatsapp.svg`, Figma Icon/whatsapp 191:349), not the green logo. (`contact`)
- Loading: content-shaped skeletons with a sweep (new `shared/cs-ui/skeleton.js`: `CS.Sk`, `CS.SkText`, `CS.SkLines`, `CS.SkCircle`,
  `CS.Placeholders` and one per place — `CS.SkPaymentRow`, `CS.SkMessageCard`, `CS.SkListRow`, `CS.SkKV`, `CS.SkAmountField`,
  `CS.SkSteps`, `CS.SkArticle`, `CS.SkChat`, `CS.SkMethodList`, `CS.SkLoanCard`, `CS.SkTracker`, `CS.SkSection`, `CS.SkAccountHeader`,
  `CS.SkStatCard`, `CS.SkQRCard`) on 14 places: `home`, `account`, `repay`, `inbox`, `message`, `loan`, `loan-record`, `faqs`, `faq`,
  `chat`, `legal`, `manage`, `pay-methods`, `pay`. `CS.HomeHeader` prop `loading`, `CS.ChatComposer` prop `disabled`. Tune → Network
  "Stuck loading (skeletons)" (`net=hold`) keeps them on screen; each page has a Loading state in Dev Mode. New token `--space-550` (14,
  Figma scale550). **Breaking**: `CS.SkeletonRow` and `.cs-skel` removed (use the new parts).

## 2026-11-20

- Account: Follow us is a white card; the three links are split by vertical lines and their circles are grey (Figma 538:31680). (`account`)
- Account: Follow us (new `CS.FollowUs`: Instagram, Facebook, YouTube logos, new files in `assets/logos`) above Log out; Log out is the
  new `CS.CardButton` (white block, as Figma 95:9734). About no longer has Follow us. (`account`, `about`)
- SEC registration: no shield icon in the page head. Contact us: WhatsApp shows its own logo (`CS.ListRow` new prop `logoSize: 24`). (`sec`, `contact`)
- Loan history parked: off by default, Tune → Loan history (`?history=on`) turns it on; `APP.hasHistory()`. With it off, Account → Active
  loan and inbox → View loan go to the Pay tab (or the pending loan). (`history`, `loan-record`, `cancel-loan`, `loan-cancelled`)
- Home: the loan card and the "Your loan" arrow open the Pay tab; "Pay now" (card and the overdue tops) opens `pay-methods` for the amount
  shown, then `pay` — new `APP.payNow()`. **Breaking**: "Pay now" no longer opens `pay` directly with GCash. (`home`, `pay-methods`)
- Transfer failed → Change method → Save: the loan becomes "sending again" to the new account (Home card badge "Sending again", meta
  "Method changed · sending to <account>"; Loan details uses the account, no fixed "Maya ••• 2201"); Tune → Loan is written as sending. (`borrow-method`, `loan`, `home`)
- Inbox: the Unread / Read tabs moved out of the scrolling list (into the page top), so a bounce moves only the messages. (`inbox`)
- Tokens: new `--size-wheel-column`, `--size-camera-bottom`, `--opacity-wheel-near`, `--opacity-wheel-far` (Figma Size / Opacity); the wheel
  and the face camera bottom use them. (5a8b4e0)
- Pager: the pages follow the finger and snap (native horizontal scroll snap) instead of crossfading; Next scrolls. Sheets ignore mostly
  sideways drags. **Breaking** for anyone copying the old crossfade (`scams`, `CS.Pager`). (dedcb99)
- Payment result, confirming: the Borrow sending look — promo page, Submitting art, `CS.SubmittingCard` with the amount and method, "Usually
  takes a few minutes", steps and a note; "Back to home" stays. New param `via` (method name) from `pay`. (`pay-result`, `pay`)
- Borrow sending / payment confirming: the art at the top, the card 12 above the bottom (`.cs-pinbottom`). (5b93f58)
- HomeStage: a pull down on the black top moves its Art and Content with the sheet; the App bar stays. Not from the slider, not sideways. A pull
  on the white sheet moves only the sheet. (95e623f + follow-up)
- Log in: "No longer have access to your number?" is underlined and opens the change-number flow (`phone-old` … `phone-new`, `from: 'login'`),
  which ends on Log in with the new number (`login` param `value`).
- Gestures: new `CS.gesture()` — a drag lets go of the pressed button and drops the mouse click that would end it (sheets, Home top, pager).
- `CS.Notice` icons follow Figma's Notice (neutral / info = info, negative / warning = triangle-alert); `CS.InfoCard` unchanged.

## 2026-11-19

Local commits, not pushed yet: 68ef114 (prototype), 6263c28 (API.md).

- Docs: **API.md** added, the draft API map (endpoints A–Q, screen by screen, static vs server, open questions). (6263c28)
- Docs: **DESIGN.md** added, the visual system as text from the Figma Foundations pages. (68ef114)
- Docs: perf audit `reviews/audit-as-perf-eng.md`; rule "motion must be cheap" ([decision 0009](docs/decisions/0009-motion-must-be-cheap.md)). (68ef114)
- Home: spacing matches Figma in all 13 states. Sheet handle 8 from the top, content at 20; section gaps; no CTA spacer when there is no
  CTA; copy from Figma (`home`, `borrow` · `CS.HomeStage`, `CS.HomeHeader`). (68ef114)
- Home "New, no application": the App bar is drawn on the dark hero (`home` · `CS.HomeHeader`). (68ef114)
- Applying: a field drops its error as soon as its value changes (`kyc-info`, `kyc-details`). (68ef114)
- Applying: the steps bar stays visible under the nav bar, outside the scroll. New `CS.StepBar` (all four step pages). (68ef114)
- Applying: "Your loan estimate" is behind a switch, **off by default**; "Check your limit" opens step 1 (Tune → Loan estimate)
  ([decision 0012](docs/decisions/0012-loan-estimate-off-by-default.md)). (68ef114)
- Choose how to pay: new side-rail layout (categories beside grouped methods; tap a method goes straight to its pay page) in CashSaya style
  (`pay-methods` · new `CS.SideRail`, `CS.RailList`, `CS.ListGroupHeader`). **Breaking**: the radio list and Continue button are gone;
  `CS.SheetSearch` was added and then removed. (68ef114)
- Choose how to pay: unavailable methods, greyed with "Not available right now"; a category with none available is greyed
  (`pay-methods` · `CS.ListRow disabled`, `CS.SideRail` item `disabled`; Tune → Payment methods). (68ef114)
- Sliding selections draw as a mask, so a label never changes colour early, and the rail's box can be dragged. New `CS.MaskTrack`, used by
  `CS.SideRail`, `CS.Segmented`, `CS.BottomNav`. (68ef114)
- Motion performance pass, same look and timings: transforms only, `will-change` only while moving, `CS.press()`, CSS `CS.Rise` and
  spinner, Borrow slider by transforms, scroll spy once per frame, reduced motion respected (`CS.Pages`, `CS.Sheet`, `CS.Toasts`,
  `CS.MaskTrack`, `CS.AmountSlider`, `CS.Tabs`). **Breaking** for ports: Motion loads `domAnimation`, so no `layout` / `layoutId` /
  Motion drag. (68ef114)
- Sheets: pulling a sheet up stops at 96 and no scrim shows below it (`CS.Sheet`). (68ef114)
- City picker: locate icon inside the search field; the list runs to the screen's bottom (full sheet) (`pick-city` · `CS.SearchField`
  `action`, `CS.PlacePicker` `onLocate`). (68ef114)
- Search under a sheet header: one spacing everywhere, header → search 8, search → content 12 (bank list, city picker, pay methods). (68ef114)
- List row hugs its content with a minimum of 56 (68 with a subtitle). Many pages' heights change; no prop change (`CS.ListRow`). (68ef114)
- List group header: title left, badge right (`CS.ListGroupHeader`). (68ef114)
- Tabs: labels wrap to two lines at most, then "…" (`CS.Tabs`; place picker). (68ef114)
- Tokens: new **Opacity** collection, `--opacity-disabled: 0.4` replaces the temporary `--cs-off` (`tokens/`, `cs-ui.css`). (68ef114)
- Logos: 7-Eleven and QR Ph added; every logo optically sized inside its 32 box, logos on a background clipped to radius 8 (`CS.Logo`,
  `CS.logoFor`). New icons `qr-code`, `store`, `locate-fixed`. (68ef114)
- Fix: the email suggestions dropdown used an invalid shadow; it now uses Elevation/floating (`CS.Suggestions`). (68ef114)

## 2026-11-18

- Bank list draws its first 12 rows first and the rest once the sheet is up; search still covers all 43 (`banks` sheet). (c68112a)
- Bank list opens smoothly: logo bitmaps resampled to 128 px at most (4.1 MB → 0.6 MB); bank logos decoded in idle time
  (`CS.preloadLogos`). (ea2df98)
- Logos: 11 more real vectors (28 vector, 21 still bitmaps). (ea2df98)
- Scrims fade in (0.3 s) and out (0.2 s) with their sheet, the busy scrim too (`CS.Sheet`, `MT.SCRIM_IN` / `SCRIM_OUT`). (ea2df98)
- Sheets: closing now plays its exit animation; scrolling a list inside a sheet never drags the sheet (`CS.Sheet`, `app.js`). (fa8d5b3)
- Searchable list sheets keep a fixed height (screen − 56) while searching. New `CS.Sheet size: 'full'` (bank list, pay methods, city picker). (fa8d5b3)
- Logos at 32 in rows (`.cs-logo`). (fa8d5b3)
- Logos without a background; complete lists: 6 e-wallets and 43 banks (`borrow-method`, `banks`, `pay-methods` · `CS.logoFor`). (6e94471)
- **Breaking** · Home B removed; ordering is its own **Borrow** page (`borrow` → `borrow-submitting` → `borrow-done`). The old `borrow`
  amount and `borrow-order` screens, Tune → Home and `HomeB` are gone; `CS.HomeOrderHeader` gets a back bar
  ([decision 0011](docs/decisions/0011-home-b-binned.md)). (cd909d8)
- **Breaking** · Up to 2 loans open at once: `app/data.js` holds a list of open loans; Home shows the payment due soonest or the one most
  days late; new Home states "2 loans", "2 loans · one overdue", "Overdue · can / can't borrow" (`home` · Tune → Loan, Overdue: borrowing)
  ([decision 0002](docs/decisions/0002-more-than-one-loan-open.md)). (cd909d8)
- **Breaking** · Every bottom sheet has the Handle row and the same drag; the `grab` option of `CS.Sheet` is gone
  ([decision 0010](docs/decisions/0010-sheets-always-have-the-handle-row.md)). (cd909d8)
- Sheets open and close in fixed times: `MT.SHEET_IN` 0.3 s, `SHEET_OUT` 0.2 s, `SHEET_BACK` 0.25 s; handle → title / × is 28 in every
  sheet (`CS.Sheet`, `CS.SheetHeader`). (cd909d8)
- Payment detail sheet: clear hierarchy, badge, Mono amount, breakdown, late-fee notice (`payment-detail`). (cd909d8)
- Scam tips: paged content swipes and crossfades. New `CS.Pager`, `CS.PageDots` (`scams`). (cd909d8)
- Failed-transfer Home card: `CS.InfoCard actionSize: 'large'`; the head icon takes the tone's colour. (cd909d8)
- Borrow page footer: consent footer spacing 12 / 12 / 12 (`borrow` · `CS.BottomBar confirm`). (cd909d8)
- Withdrawal-method logos (first 12). New `CS.Logo`, `CS.logoFor`, `CS.ListRow logo` (`borrow-method`, `banks`). (cd909d8)
- Home sheet: content scrolls the moment the sheet heads up (`CS.HomeStage`). (876c872)
- Order details gaps 12 / 16 as in Figma (`CS.OrderDetails`; Borrow, estimate). (876c872)
- Tooling: local dev server `tools/dev-server.py` with auto-reload. (876c872)
- Home sheet: tapping no longer moves it, only drags and swipes; smoother drags; the legal note no longer flashes; no jump on a fast
  swipe while the browser bars resize (`CS.HomeStage`). (bcd0bbe)
- Home: at rest, any vertical drag on the sheet moves the sheet; risen, the content scrolls (`CS.HomeStage`). (98f6884)
- Payment schedule sheet as in Figma: every payment open, timeline markers, row = principal, breakdown with struck-through old prices. New
  `CS.PaymentSchedule`, `CS.TimelineMarker`, `CS.KV type: 'detail'` + `old`, `CS.Sheet size: 'tall'`; `CSD.was()` (mock). (98f6884)
- **Breaking** · "repay" / "repayment" removed from everything the user sees: tab "Pay", "Pay now", "Total payment", help topic
  "Payments". Code ids (`repay`, `screens-repay.js`) stay ([decision 0004](docs/decisions/0004-pay-never-repay.md)). (08df137)
- **Breaking** · Loan status card rebuilt: label + badge, amount (optional old amount), divider, due date + "Pay now" pill; chevron and the
  meta line are gone (`home` · `CS.LoanStatusCard` props: label, badge, amount, old, dueLabel, dueDate, dueIcon, action). (08df137)
- **Breaking** · Home without the Pay / History quick actions (`home`; `CS.QuickActions` stays in the library, unused). (08df137)
- Home: the dark top stays put and the sheet rises over it. New `CS.HomeStage`; short content keeps the legal note at the sheet's bottom. (08df137)
- Review post: ⋯ replaced by thumbs up / down votes (`CS.ReviewPost`). (08df137)
- Inbox and estimate copy: "Your loan is approved", "View loan", "Estimated amount you can borrow" (`inbox`, `message`, `kyc-estimate`)
  ([decision 0003](docs/decisions/0003-no-credit-line.md)). (08df137)
- Borrow · submitting: normal dark page background in Dark (was brown) (`borrow-submitting`). (08df137)
- Springs from react-motion's presets: noWobble for sheets and indicators, stiff for toasts (`CS.MT.spring`; Tune → Springs). (08df137)
- Applying, change phone number, loans (history, record, cancel), help centre and chat, settings (about, SEC, BIR, legal, manage / delete
  account) and system pages added. New `CS.CameraView`, `CS.Calendar`, `CS.Suggestions`, `CS.PlacePicker`, `CS.Splash`, `CS.BrandHead`,
  `CS.CopyRow`, `CS.ImageSlot`, `CS.Feedback`, `CS.ChatComposer`. Dev Mode lists 70 pages, 132 states. (5d2c418)
- First prototype: component library (`shared/cs-ui` + gallery), Light / Dark tokens, Geist fonts, Tune, Home A / B, log in, borrowing,
  the Pay tab, Account, Dev Mode data. (6e7eff8)
