# Layout review: every page vs Figma (2026-11-19)

The demo, measured at 360 × 800 (also 390 / 430, Light and Dark), compared with the Figma frames on "Full flow" (3:4). Report only: nothing
was changed for this review. 126 issues: **24 high · 69 med · 33 low**. Not flagged on purpose: the nav bar title stays centred (owner).

## Shared causes (fix once, many pages change)

| # | Cause | Pages | Where |
|---|---|---|---|
| A | `.cs-center` can't fill the page (`.cs-body` has no full height), so centred content sits at the top | sending code, system error / offline / page missing, payment result (3), loan cancelled, borrow done | cs-ui.css (`.cs-body`, `.cs-center`) |
| B | The second button in a sheet / page is Tertiary; Figma uses Secondary | rating, log out, delete account, selfie / ID sheets, pay "Save to gallery" | screens-*.js button `variant` |
| C | Empty states and result art: art too big (200 vs 96 / 120 / 160), gaps 16 vs 24, placed too high | help no results, pay empty, results, system pages | cs-ui.css (`.cs-empty`, `.cs-result`, art sizes) |
| D | `CS.Section`: `gap: 0` becomes 8; `title: null` falls back to a default title | help topics, loan estimate ("Order details") | loan.js:11, :22 |
| E | Page titles 28/36 (Heading/Medium) where Figma has Heading/Large 32/40 | help, FAQ, delete account, cancel loan, phone change | screens-more.js, screens-apply.js |
| F | Form field gap 16 vs Figma 20; step bar label / height / gap under the nav | the four applying forms | screens-apply.js (`gap: 600`), form.js StepBar |

## Per area


### Layout review 1: start · system · account (Figma "Full flow" 3:4 vs demo at 360×800)

How this was measured: Figma frames from "Light · all screens" (dark twins in "Dark · all screens"), dumped with use_figma (read-only). Demo DOM rects from `tools/dev-server.py --port 8811` at 360×800, URLs built the same way as `DM_PAGES.url` (BASE + q + page/params, or the `js` for sheets). Figma y has 32 subtracted for the status bar. Bottom-anchored items are compared from the bar's top, because the demo has no 24 px gesture bar. Not flagged, as agreed: the centred nav title and copy differences.

Count: **8 high · 12 med · 5 low** (25 total).

| # | page | state | element | Figma | demo | sev | likely file:line |
|---|---|---|---|---|---|---|---|
| 1 | start / otp | Wrong code, Too many tries | whole state | 43:1377: red "Incorrect code" line, empty cells. 187:1613: disabled cells, pills and chips, plus "Too many tries… 10:00" | Both states look exactly like Typing. Dev Mode passes `params:{state:'error'|'locked'}`, but the screen only reads `p.params.locked`, and nothing starts the error state | high | app/screens-auth.js:39 (`p.params.locked`); devmode/data/pages.js:15-16 |
| 2 | start / sending | – | vertical placement | Body centres the content (pa=CENTER): art at rel 260, title at 380 | Content sits at the top: art at y=56, title at 272. `.cs-center {flex:1}` never grows because `.cs-body` has no min-height/flex:1 inside `.cs-scroll` | high | shared/cs-ui/cs-ui.css:272 (.cs-body) and :531 (.cs-center) |
| 3 | start / sending | – | art size | Art/Sending code 96×96, then an 8 spacer | 200×200 | high | shared/cs-ui/cs-ui.css:528 (.cs-result__art 12.5rem) |
| 4 | system / error, offline, missing | – | Empty state art | 120×120 (Art/Error, Offline, Page missing) | 200×200 (`big: true` → .cs-empty__art--lg) | high | app/screens-more.js:196 (`big: true`); cs-ui.css:410 |
| 5 | system / error, offline, missing | – | Empty state placement | 134 spacer, so art at rel 230, title 374, body 410 | At the top: art at 56, title 272, body 308 (174 px higher). Same cause as #2 | high | shared/cs-ui/cs-ui.css:272 / :531 |
| 6 | account / account | Logged out | "Log in" button | Pill Primary Large, **Fill width 328**×48 | Hugs its label: 77×48 | high | app/screens-account.js:36 |
| 7 | system / rating (Ask, Good, Bad) + account / logout | – | 2nd button ("Not really", "Not now", "Cancel") | Bottom bar `Buttons=Two` → **Secondary** button | `variant: 'tertiary'` (text-only look) | high | app/screens-more.js:204; app/screens-account.js:55 |
| 8 | account / message | Overdue · borrowing paused | overdue note | Plain Paragraph/Medium text (328×48), the 6th line of Body | A negative Notice box (tinted, icon, Paragraph/Small, 84 tall) | high | shared/cs-ui/cards.js:325 (Article `note` → Notice); app/screens-account.js:81 |
| 9 | start / login | Default, Error | title → subtitle gap | 16 (title and sub sit straight in Body, gap 16) | 8 (PageHead gap). Sub, field and link are all 8 px high | med | app/screens-auth.js:24 (PageHead); cs-ui.css:516. Contact (61:6065) uses 8, so check which one Figma means |
| 10 | start / login, permission | – | consent row → buttons | Above bar pad-top 12; consent → first button 16 (consent ends where the Bottom bar starts, plus 16 pad) | Bottom bar pad-top 16; consent → button 8 (bar gap). Footer 136 vs 140 | med | shared/cs-ui/layout.js:86-88; cs-ui.css:236 |
| 11 | start / permission | – | hero + everything below | Header spacer is 16, so the solid nav bar (32-88) covers the top 72 px of the 200 hero. Intro at rel 184 | Full hero sits below the nav bar; intro at 256 (72 px lower), and every row too | med | app/screens-auth.js:69. Probably a Figma slip (spacer should be 88); confirm with owner |
| 12 | start / contact | – | gap between list rows | Rows are Body children, gap 16 (rel 160, 244, 328, 412) | Rows touch (160, 228, 296, 364) | med | app/screens-auth.js:79-84. Possibly a Figma slip (rows with dividers usually touch) |
| 13 | system / splash | – | wordmark block | Body pad 16 under the status bar: "CashSaya" at y=342, tag 398 | padding-top status + 64 = 96: name at 386, tag 442 (44 px lower) | med | shared/cs-ui/cs-ui.css:567 (.cs-splash padding) |
| 14 | system / rating (all 3) + account / logout | – | sheet body bottom padding | Body pad 8,16,**16**,16 (72 tall for 2 lines; 48 for "Sorry to hear that") | 8,16,**8**,16 (64 / 40): text 8 px closer to the buttons, sheet 8 px shorter | med | app/screens-more.js:205; app/screens-account.js:56 |
| 15 | account / account | Logged out | header + section spacing | Header at rel 16; Body gap 16 → Help card rel 216, Follow us rel 464 | AccountHeader pad-top 8 (title and avatar +8); Stack gap 24 → card at 232 (+16), Follow us 488 (+24) | med | shared/cs-ui/cs-ui.css:548 (.cs-accthead padding-top); app/screens-account.js:34 (gap 800) |
| 16 | account / account | Logged in, Dark | phone number | Heading/Small (24/32), 32 tall | Heading/Medium (28/36) | med | shared/cs-ui/cards.js:330 (`heading-medium` when not big) |
| 17 | account / account | Logged in, Dark | vertical rhythm | Header rel 16-52 → Stats rel 68 → Groups gap **12** → Help card rel 392 → Log out rel 640 (52 tall) | Header +8 (pad-top 8 + 36 line) → Stat card 76 (+8), Account card 216 (+8), Help card 404 (+12, gap 16), Log out 652 (+12) | med | cs-ui.css:548; app/screens-account.js:42-49 (separate `cs-pad` blocks in a gap-600 stack) |
| 18 | account / message | all 3 | title style | Heading/Large (32/40, wraps to 80 tall) | Heading/Medium (28/36, one line) | med | app/screens-account.js:81 (no `titleSize`); cards.js:322 |
| 19 | account / message | all 3 | line gaps | Body gap 8: meta → title 8; title → para 24 (8 + 8 spacer + 8); para → para 8 | Article gap 12 everywhere (meta → title 12, title → para 12, para → para 12) | med | shared/cs-ui/cs-ui.css:544 (.cs-article gap 500); cards.js:320 |
| 20 | account / inbox | All read (caught up), No messages | empty state placement | Tabs + 16, spacer 106, gap 8 → art at rel 230 | paddingTop 64 → art at 164 (66 px higher) | med | app/screens-account.js:69 |
| 21 | account / inbox | Unread, Read | list top | Messages start 16 below the tabs (rel 116) | Stack pad-top 12 → 112 (4 px higher) | low | app/screens-account.js:70 |
| 22 | account / inbox | Unread, Read | "You've reached the end." | 8 below the last card | 8 gap + 12 padding-top = 20 | low | app/screens-account.js:73 |
| 23 | account / inbox | Unread, Read | message card height | 126 (1 px stroke counted in layout) → 2nd card at rel 250 | 124 (inset box-shadow) → 2nd card at 244 | low | shared/cs-ui/cs-ui.css:348 (.cs-msg) |
| 24 | account / account | Logged in | "Log out" | Full-width 328×52 frame, Label/Medium centred | Text pill 88×48 | low | app/screens-account.js:50 |
| 25 | start / contact | – | value → chevron in value rows | Row gap 24 (value ends at 304, chevron at 328) | `.cs-row__trail` gap 8 (value is 15 px further right) | low | shared/cs-ui/cs-ui.css:201 |

#### Pages and states that match

- **otp · Typing**: every element matches to the pixel (title 72, cells 160, resend line 224, pills 260 with a 12 gap, "another way" 312, chips 340, Heading/Medium, Label/Medium, chip and pill sizes).
- **login · Error**: the error field is 104 tall and the helper sits 8 below the field, as in Figma (it only carries the −8 from #9).
- **contact**: page head (title / sub gap 8), the row internals (68 tall, 24 icon, 20 to the text, Label/Medium + Paragraph/Small) and the trailing types (chevron / value) all match. Only #12 and #25 differ.
- **rating sheets**: handle 20, header 64 with a hairline, centred Label/Large title, close icon at 16, Paragraph/Medium body and Bottom bar Two (16 pad, 56 buttons, gap 8) all match. Only #7 and #14 differ.
- **account Logged in**: Stat card (84 stats row, 40 footer, divider 1×32, Heading/XSmall + Paragraph/XSmall) and Group cards (title row 32, Account rows 56) match inside.
- **Light vs Dark**: in Figma all 25 dark frames have the same geometry as their light twins (the only change is the theme toggle's Moon → Sun glyph). The demo uses the same layout in both themes. The dark splash stays yellow in both.
- **390 / 430**: no horizontal overflow or clipped text on any page (login, otp, permission, contact, splash, system, account, inbox, message) at 390×844 or 430×932. No text overflow at 360 either.

#### Notes

- #2 and #5 share one root cause: `.cs-center` is meant to fill the page height, but `.cs-body` only hugs its content. Fixing it once (for example `.cs-body { min-height: 100% }` or `flex: 1`) fixes sending, error, offline and page missing, and probably the other `cs-center` users in screens-repay.js and screens-borrow.js.
- #11 and #12 look like Figma construction slips rather than demo bugs. Worth a quick check with the owner before changing the demo.
- In the hidden browser pane, the inbox cards' `cs-rise` animation stayed at opacity 0. That is background-tab throttling, not a bug: in the foreground it finished at 360.

### Layout review 2: Home + Borrow vs Figma (report only)

How it was checked: Figma read with use_figma (page "Full flow" 3:4: Light 209:16170, Dark 209:16171, Home A 125:8301 / Dark 209:19089).
The demo ran on the local server at 360x800 (and 390x844, 430x932), with every state from devmode/data/pages.js loaded in an iframe and its DOM rects dumped.
Figma y values have the 32 px status bar taken off, so they line up with the demo's y = 0. Ignored: the centred nav-bar title, copy and data differences, drag and bounce.

Totals: **high 3 · med 14 · low 4** (21 issues).

#### Findings

| # | page | state | element | Figma | demo | sev | likely file:line |
|---|------|-------|---------|-------|------|-----|------------------|
| 1 | borrow | all 5 (temp, no temp, paying, nudge, dark) | Header: extra meta line "Up to ₱X · …" under the term chips | The `Home header · dark` (Bar=Back) instance has only App bar, Amount, Slider and Terms. Header is 324, sheet top 308→**276** | A Paragraph/Small meta line at y 300, so the header is **364** and the sheet top is at **348**. Everything in the sheet sits 40 px lower | high | app/screens-borrow.js:60 (passed as children; shared/cs-ui/home.js:93 draws `p.children`) |
| 2 | borrow-done | – | Result block position | Body p16/16/24/16. Content is centred in the body: art y 188, title 372, body text 444 | Content is top-aligned: art 56, title 272, text 344, so the title is **100 px higher**. `.cs-center` doesn't fill the page because `.cs-body` is only 456 tall | high | shared/cs-ui/cs-ui.css:531 (.cs-center) / :272 (.cs-body); app/screens-borrow.js:82 |
| 3 | amount (sheet) | – | Amount input | `Amount field` component: label, then a 44 row with **Mono/DisplayMedium "₱10,000"** and no box, then the range text. 100 tall. Chips at +208 from the sheet top | `CS.TextField`: a 48 box with Paragraph/Medium input and a clear (x) button. 104 tall, chips at +212, body 4 px taller | high | app/screens-home.js:140 |
| 4 | borrow | all | "Send money to" header → list row gap | Section header and List row are siblings in Sheet with g24, so the row is at header+36+**24** | `CS.Section` default gap 8, so the row is at header+36+**8** (16 px tighter) | med | app/screens-borrow.js:62 (Section gap) |
| 5 | borrow | with temporary credit | Slider max label | "₱50,000 incl. ₱10,000 …" in the slider's right label (P/XSmall) | Shows "₱50,000" only; the temporary credit goes in the extra meta line (#1) | med | shared/cs-ui/home.js:45 (AmountSlider ends) / app/screens-borrow.js:57 |
| 6 | borrow | agreement nudge | Nudge text | Frame 318:28522 matches the default: no error line, Consent State=Off, bottom bar 133 | Adds a red P/XSmall line "Please tick the box to agree first." Bottom bar is 164 (+32) and the consent moves up 32 | med (or Figma needs the nudge drawn) | app/screens-borrow.js:56 |
| 7 | schedule (sheet) | 8 payments | Promo tag | Shown (318:29368: Promo tag at +128 from the sheet top), schedule at +208 | Promo is dropped when `term` is set, so the schedule starts 80 px higher | med | app/screens-home.js:105 |
| 8 | verify (sheet) | SMS failed | "Use a different number" link | Shown under the Notice (318:29891: body 184, link at +236) | Hidden when failed: notice OR link (body 152) | med | app/screens-home.js:114 |
| 9 | loan | in review, failed, sending again | "Details" title | `Section header` (36 tall, title at +4), KV list at +44. Rows 406 / 442 …, "While you wait" 562 | Bare heading-xsmall (28), list at +36. Rows 396 / 432 …, "While you wait" 552 (**−10 px**, with #17) | med | app/screens-borrow.js:99 |
| 10 | borrow-method | e-wallet, online bank | Intro gaps | Intro g16: title 72, sub **168**, segmented **208**, rows 272, field 644 | PageHead g8: sub **160**, segmented **200**, rows 264, field 636 (8 px higher) | med | shared/cs-ui/cs-ui.css:516 (.cs-pagehead gap; shared, so add a prop) / app/screens-borrow.js:128 |
| 11 | borrow-method | e-wallet | Wallet row dividers | Each List row has a Divider (x 60, w 300) at its bottom | None. ListRow supports `divider`, but the page doesn't pass it | med | app/screens-borrow.js:129 |
| 12 | banks (sheet) | list | Row and letter spacing | Body g8: letter "A" (16 tall, no padding) 8 above the first row; rows **64** apart (56 + 8) | Letter has 8 top padding and 0 gap below; rows **56** apart (no gap) | med | shared/cs-ui/cs-ui.css:530 (.cs-letter) / app/screens-borrow.js:147 |
| 13 | banks (sheet) | list | Full-sheet top | Sheet top at y 56 in the frame | Sheet top at **64** (736 tall). `.cs-sheet` max-height calc(100% − 64) (line 281) overrides `.cs-sheet--full { max-height: none }` (line 136) because it comes later in the file | med | shared/cs-ui/cs-ui.css:136 vs :281 |
| 14 | home | 2 loans, 2 loans · one overdue | Section header with subtitle | Header fixed 36; its Text is 48 (title 28 + subtitle 20, **gap 0**) and overflows; card at header+44. (Figma bug: the title sits 6 px above the sheet content) | Header grows to 52 (title→sub **gap 4**), arrow centred on 52, card at header+60, so the card is **16 px lower** | med | shared/cs-ui/cs-ui.css:231-232 (.cs-secthead / __text gap) / layout.js:79. Fix the Figma header too |
| 15 | home | limit expired, limit paused | "Your loan" + loan card | Both frames show the Your loan section with an Active loan card (expired: card at 356; hold: card then Notice) | States use `user=expired` / `user=hold` with loan=none, so no loan card (expired sheet is empty). Data setup doesn't match | med | devmode/data/pages.js:36-37 (add `&loan=active`) |
| 16 | home (every state), borrow | – | Legal note box | Legal text block 60 tall, 24 after the last section | `CS.Legal` puts an inline span in a block div, so the box is **66** tall and the text starts 4 px down. Text is **4 px lower** after content (guest 1584 vs 1580, active 741 vs 739+2) and 2 px further from the sheet bottom when short | med | shared/cs-ui/loan.js:16 |
| 17 | home, loan, borrow-submitting | Loan status card, Info card, Submitting card | Card border in layout | Stroke 1 inside, included in layout: content inset 17, card 183 / 142 / 238 / 266 | Inset box-shadow, not in layout: inset 16, card 181 / 140 / 236 / 264. Everything below is 2 px higher | low | shared/cs-ui/cs-ui.css:304-305 (.cs-card; submit card similar) |
| 18 | schedule (sheet) | 3 and 8 payments | Payment rows | Item 96 (marker line fixed 68), detail rows 20 | Item 94 (line stretches to 66), detail rows 21 (inline value spans), so each row is 2 px shorter | low | shared/cs-ui/core.js:276 (KV value span) / cs-ui.css:117, 128 |
| 19 | borrow-submitting | – | Nav bar back arrow | Native nav bar shows Back (arrow-left) | `onBack: false`, no arrow | low (may be intended) | app/screens-borrow.js:73 |
| 20 | borrow-done | – | Result art size and gap | Art **160×160**; art → title 24 (8 spacer + 2×8 gap) | Art **200×200**; art → title 16 | med | shared/cs-ui/cs-ui.css:528 (.cs-result__art) |
| 21 | code (sheet) | at 390 / 430 | OTP row | 6 × 48 + 5 × 8 = 328, fills the 360 frame | Cells stay 48 and left-aligned: at 430 the row ends at 344, leaving 70 px empty on the right (left-heavy) | low | shared/cs-ui/cs-ui.css:166-167 |

### Figma-side problems seen (not demo bugs)
- `A · Home · approved · active` (125:8528), overdue · can't borrow (125:8558) and overdue · can borrow (322:23824): Handle row is 392 wide, so the handle sits at x 178, not 162. It is off-centre by 16.
- 2 loans (322:23961 / 322:24086): Section header is fixed at 36 but holds a 48 Text (see #14).
- Agreement nudge (318:28522): nothing marks the nudge (see #6).
- approved · failed (125:8498): Body is at y −12 (the header goes under the status bar). guest / new: Body is at −31 (1 px).

### Re-check of today's Home sheet alignment: OK
Sheet top = header − 16 (276 / 316 / 212 / 236 / 268 / 292 / 536, matching every frame). Handle is 8 from the sheet top (284). Content is at +20. Section gaps are 24. "Your loan" header → card is 8, "For you" header → banner is 12 (8 when declined). Status-header gaps (8 / 8 / 24 to the button) match. Guest / new: art 72, content 292, button 452, reviews 608, posts 740, bands 1252 / 1548, all matching.

#### Pages / states that match (within 1 px, apart from the shared #16 legal and #17 card border)
- **home**: credit ready (temp), no temporary credit, paying, overdue (both), loan in review, sending again, transfer failed, logged out, new user, application in review, not approved, dark.
- **borrow sheets**: verify (default), code. Schedule 3 payments matches apart from #18.
- **loan**: failed and sending again have the same structure as in review (only #9 / #17).
- **Light vs Dark**: Figma Light and Dark frames are identical in layout for every home and borrow frame (0 differences). In the demo, Home dark and Borrow dark rects are identical to light.
- **Overflow**: no horizontal overflow, clipped text or out-of-bounds text in any checked page or sheet at 360, 390 or 430 (home ×5 states, borrow, schedule, amount, verify failed, code, submitting, done, loan failed, method, banks).

### Layout review 3: Pay (repay) and Loans vs Figma

Figma file 24j0AprGCJZunZCCnZtRfD, page "Full flow" (3:4), sections "Light · all screens" (209:16170) and "Dark · all screens" (209:16171).
Demo served with tools/dev-server.py on :8813, measured at 360×800 (plus 390 and 430), BASE + the page's q / params from devmode/data/pages.js, &fast=1&tune=0.
All y values below are in **demo coordinates**, which means Figma y − 32 (Figma's status bar). Sizes are in px.

Severity counts: **high 3 · med 19 · low 14**

#### Findings

| # | page | state | element | Figma | demo | sev | likely file:line |
|---|---|---|---|---|---|---|---|
| 1 | repay | all states (Overdue, Paying, Nothing to pay, Logged out, Dark) and the Pay tab behind every sheet | "Pay" h1 title | title 16–56; next block 16 below it (card at 72) | the browser's default h1 margin of 21.44 above and below is kept: title at 37, and everything under it moves down 43 (card at 111) | high | app/screens-repay.js:32 (h1 has no `margin: 0`; compare screens-auth.js:51) |
| 2 | pay-result + loan-cancelled | Received / Confirming / Failed / Cancelled | Result block, vertical position | art + text centred in the body (art top ≈216 for Received / Cancelled, 188 for Confirming, 200 for Failed) | art top at 56, right under the nav bar. `.cs-center` has flex 1, but `.cs-body` has no min-height of 100%, so the block never centres (and the 12vh bottom pad has no effect) | high | shared/cs-ui/cs-ui.css:272 and :531 (used at screens-repay.js:171 and screens-more.js:69) |
| 3 | repay | Overdue, at 360 | overdue payment row | row 72; text column 206; subtitle "Overdue 3 days · late fee added" on one line; amount is plain text | an extra chevron button is added to the amount (96 wide), so the text column is 184, the subtitle wraps to 2 lines and the row is 88. At 390 and 430 it fits on one line | high | shared/cs-ui/cards.js:119-120 (amount + chevron) · cs-ui.css:552 |
| 4 | repay | all list states | Payment row height | 72 (component minHeight 72, p12) | 68 | med | shared/cs-ui/cs-ui.css:404 (no min-height) |
| 5 | repay | all list states | vertical rhythm of the list | Body gap 16 between every item: label text→row 16, row→row 16, last row→scam note 24 | row→row 8, label text→row 12, last row→note 20 | med | app/screens-repay.js:40 (Stack gap 300 = 8) · cs-ui.css:534 (label pad 8/4) |
| 6 | repay | Paying (loan=active), nearest Figma frame 81:7340 | scam Notice position | with nothing overdue the Notice sits at the top, 16 under "Pay", then UPCOMING | the Notice stays at the bottom of the list | med | app/screens-repay.js:44 |
| 7 | repay | all list states | footer: Total KV + Pay button | "Above bar" p12 then KV; KV→button 16; footer 124 | bar p16 then KV; KV→button 8 (bar gap); footer 120 | med | app/screens-repay.js:45-46 · shared/cs-ui/layout.js:86-89 · cs-ui.css:236 |
| 8 | repay + history | Nothing to pay / Logged out / history Empty | EmptyState vertical position | centred in the body: art top 230 (Nothing to pay, history empty) and 220 (Logged out) | 163 (Pay tab, with the h1 margin) and 120 (history): fixed 64 top padding | med | app/screens-repay.js:34,36 · app/screens-more.js:23 |
| 9 | repay, history, scams | every EmptyState | internal spacing | art→title 24 and body→pill 24 (gap 8 + 8 spacer + gap 8); trailing spacer 8 | art→title 16, body→pill 16, no trailing spacer | med | shared/cs-ui/cs-ui.css:409, :412 |
| 10 | scams | pages 1–3 | sheet body, page dots | body pad top 8, bottom 16; body text→dots 32; dots→bottom bar 16; sheet 464 (488 for page 2) | pad top 16, bottom 8; text→dots 16; dots→bar 8; sheet 440 (464) | med | app/screens-repay.js:78 · cs-ui.css:556 |
| 11 | payment-detail | Overdue | body bottom padding | 16 (bottom bar 562 below sheet top; sheet 650 without the gesture area) | 8 (bar at 554; sheet 642). Everything above it matches to the px | med | app/screens-repay.js:58 (`var(--space-300)` bottom) |
| 12 | pay-methods | All available / Some unavailable / Dark | list group header | 40 high, title 16 from the top (with or without a badge) | 36 with the badge, 32 without it (title at +14 / +12) | med | shared/cs-ui/cs-ui.css:712 (no min-height 40) |
| 13 | pay | App, Return a loan | "Pay with" block spacing | header, row and Notice are separate Body items: header→row 24, row→Notice 24 | they sit in one Section with gap 8: header→row 8, row→Notice 8 (Notice 32 too high) | med | app/screens-repay.js:148-149 |
| 14 | pay | App, QR-less, Transfer, Return (all with steps) + cancel-loan uses the same component | How-to Steps | number disc 24×24, 12/Medium; text x52, 292 wide, no top pad; header→first step 16 | disc 32×32, 14/500; text x60, 284 wide, 4 top pad (steps 32/52 high instead of 24/48); header→first step 8 | med | shared/cs-ui/cards.js:303 · cs-ui.css:536-539 · Section gap at screens-repay.js:142,151 |
| 15 | pay | QR code | "Save to gallery" button | Button Variant=Secondary | primary | med | app/screens-repay.js:134 (no `variant: 'secondary'`) |
| 16 | pay-result + loan-cancelled | all | Result art | 160×160; art→title 24 (8 spacer) | 200×200; art→title 16 | med | shared/cs-ui/cs-ui.css:528 |
| 17 | history | With loans / In review | month group label | 36 high (p16 top, 4 bottom): label text 16 below the previous row | 28 high (p8 top): 8 short for each group | med | app/screens-more.js:25 (ListLabel) · cs-ui.css:534 |
| 18 | loan-record | Active / Overdue / Paid off / Cancelled / Not approved | section header→KV list (Details, Payment plan) | 12 | 8 (everything below Payment plan ends up 8 too high) | med | app/screens-more.js:48-49 (`gap: 300` → 500) |
| 19 | cancel-loan | — | page title "Want to cancel this loan?" | 32/Bold/40 (heading-large), 2 lines = 80 | 28/700/36 (heading-medium), 72 | med | app/screens-more.js:62 (`size: 'medium'`) |
| 20 | cancel-loan | — | "What you need to know" points | bullet list: 8px dot, text x36, 308 wide, rows 48 apart by 16; header→first point 16 | numbered Steps (32 discs), text x60, 284 wide, 52-high rows; header→first point 8 | med | app/screens-more.js:63 (CS.Steps instead of bullets) |
| 21 | cancel-loan | — | block spacing | Body gap 20; title→section header 16; "Why are you cancelling?"→options 20; options→text area 20 | Stack gap 24 everywhere; title→header 24; header→options 8; options→text area 24 | med | app/screens-more.js:61, :64 |
| 22 | cancel-loan | — | Text area box | 96 high | 120 (`rows: 4` beats `min-height: 96`) | med | shared/cs-ui/form.js:43 · cs-ui.css:157 |
| 23 | repay | list | last row → scam note | 24 | 20 | low | app/screens-repay.js:44 (pad 12 + gap 8) |
| 24 | pay-methods | all | full-height sheet height | 720 of content, 24 below the status bar | 736, 64 from the top: `.cs-sheet--full {max-height:none}` (line 136) is overridden by the later `.cs-sheet {max-height: calc(100% - 64px)}` (line 281), so the intended 744 is clamped | low | shared/cs-ui/cs-ui.css:136 vs :281 |
| 25 | pay-methods | all | side-rail item height | fixed 64 (Figma's 2-line labels spill 8 out of the item: a Figma bug) | hugs: 68 for 1-line labels, 84 for 2-line labels | low | Figma 48:2960 / 449:30705 · cs-ui.css:718 |
| 26 | pay | Transfer | "Transfer details" spacing | header→KVs 12, KVs→hint 12 | 8 / 8 (band and everything below 8 too high) | low | app/screens-repay.js:138 (`gap: 300`) |
| 27 | pay | QR code | QR card | p24 on all sides, gap 16, 286 high | p24/16, gap 12, 282 | low | shared/cs-ui/cs-ui.css:540 |
| 28 | pay | App, Return a loan | amount block top | 4 below the nav bar (Body y76), while QR and Transfer use 16 | 16 (demo is consistent; Figma isn't) | low | Figma 48:3202 / 81:7430 header spacer 76 → 88 |
| 29 | pay | App, Return a loan | warning Notice icon | Icon/triangle-alert | clock | low | app/screens-repay.js:149 |
| 30 | pay-result + loan-cancelled | all | nav bar | Native nav bar with a Back arrow | no back (`onBack: false`) | low | app/screens-repay.js:170 · app/screens-more.js:68 |
| 31 | history | With loans | row dividers | divider under every row, including each group's last row | none under a group's last row | low | app/screens-more.js:26 (`divider: i < len-1`) |
| 32 | history | With loans | row leading icon | Icon/receipt | banknote | low | app/screens-more.js:26 |
| 33 | cancel-loan | — | reason dividers | inset at x60 (300 wide), under every row including "Other reason" | x16 (344 wide), none under the last row | low | app/screens-more.js:14 (radioList) |
| 34 | scams / repay | scams 1–3; Logged out | art | Art/Scams on all 3 pages; Logged out uses Art/Payments locked | scams / shield-chat / lock-clock; Logged out uses nothing-to-repay (payments-locked.webp exists) | low | app/screens-repay.js:72-74, :34 |
| 35 | payment-detail / pay-methods | — | Figma-side inconsistencies | Light 48:2829 sheet at y90 leaves 36 under it (Dark 209:16760 is at 126, bottom-anchored); 48:2960 search field is 88 high (449:30705: 48) | demo is bottom-anchored with a 48 field (correct) | low | Figma only |
| 36 | repay | Overdue | Info card height | 122 (border included) | 120 | low | cs-ui.css card border (inside vs outside) |

#### Matches (no layout problem found)

- **Light vs Dark:** the demo's Pay tab (Overdue) has the same DOM layout in Dark as in Light, line for line. In Figma, all 27 Light/Dark frame pairs in these pages have identical trees, positions and text styles, except the Payment-detail sheet offset (#35).
- **Widths:** nothing overflows or clips horizontally at 360, 390 or 430 on any of the 17 page states tested. The only width-dependent change is the overdue row wrapping at 360 (#3).
- **payment-detail:** handle, header, summary (label + badge, 36/44 amount, due line), dividers, breakdown KVs, loan date and late-fee Notice all match to the px. Only the bottom pad differs (#11).
- **pay-methods:** sheet header, search field (48, icon x32, placeholder x64 16/24), rail width 81 and padding, list rows (56, logo 32 at x105, title x157, chevron 16 at x320), disabled rows (68, "Not available right now") and badges all match. Only the group headers (#12), rail item heights (#25) and sheet height (#24) differ.
- **pay (all 4):** nav bar, AmountField (label / 36/44 value / range spacing), section headers (36), Section band (8, 24 around it), method ListRow (68), Notice (64 / 84) and bottom bar (88) match.
- **loan-record (5 states):** AmountField, bands, Documents header→rows (8) and rows (56), Cancel / Pay button + note (8 apart, centred 12/20), and which sections each state shows (cancelled: no plan; not approved: Details only) all match Figma.
- **history:** rows (68, icon x16, text x60, value + chevron), 16/20 title and 14/20 sub match.
- **cancel-loan:** reason rows (56, radio 20 at x324) and the two-button bottom bar (152) match.
- **Shared:** bottom nav (64, three 120-wide items) and the sheet header (64, 18/24 centred title) match on every screen.

### Layout review 4 — Apply + Phone change vs Figma (2026-11-19)

Demo at 360×800 (also 390×844 and 430×932), local server on port 8814, `&fast=1&tune=0`. Figma file 24j0AprGCJZunZCCnZtRfD, page "Full flow" (Light 209:16170 / Dark 209:16171) and "Components".
Figma y values below have the 32 status bar removed (Figma y − 32), so they line up with demo y. Spacing tokens: space-300 = 8, space-500 = 12, space-600 = 16, space-700 = 20, space-800 = 24.
Report only: no repo file was changed.

#### Findings

| # | page | state | element | Figma | demo | severity | likely file:line |
|---|------|-------|---------|-------|------|----------|------------------|
| 1 | kyc-info, kyc-id, kyc-details, kyc-contact | all | Body gap between fields / sections | Body auto-layout gap **20** (scale700): Contact 124 → Email 172 → Marital 268 …, Income field at 1228 | Stack gap **16** (`gap: 600`): Email 168, Marital 260 … Income field at 1192 (36 px short by the end of basic info); details 6 fields 600 tall vs 624; contact 16 vs 20 | high | app/screens-apply.js:120 (and :167, :207, :251) `gap: 600` → 700 |
| 2 | kyc-info | Empty / Errors / Reapply | Section heading (`sec()`) spacing | field → heading 20, heading → field 20 | 16 + 8 top margin = **24** above, 16 below (Work at 360 vs 364; reapply Notice → Contact 24 vs 20) | med | app/screens-apply.js:18 (`margin: var(--space-300) 0 0`) |
| 3 | kyc-info, kyc-id, kyc-details, kyc-contact (+ list / date / city sheets behind) | all | Step bar | 4 px gap under the nav bar (Header spacer 92), bar **60** tall, label **Paragraph/XSmall 12/20** | no gap (bar at 56), bar **56** tall, label **Label/Small 14/16** — everything below starts 8 px higher | high | shared/cs-ui/form.js:121 (`t: 'label-small'`), shared/cs-ui/cs-ui.css:750 |
| 4 | kyc-estimate | Default | Slider | Slider 328×24 at 284, between the amount (range ends 260) and "91-day loan…" (332), gaps 24 / 24 | missing: AmountField `edit: false`, no slider; "91-day loan" at 268 (gap 8) | high | app/screens-apply.js:98-99 (`edit: false`, `gap: 300`) |
| 5 | kyc-estimate | Default | "Order details" heading | none: the KV rows start right after "91-day loan…" (24 below) | extra Heading/XSmall "Order details" row (36 tall) — `title: null` falls back to the default title | high | shared/cs-ui/loan.js:22 (`p.title \|\| 'Order details'`), app/screens-apply.js:100 |
| 6 | kyc-estimate | Default | Total row / schedule link / footnote | Total row 12 below the last KV row; link 24 below; footnote plain **Paragraph/XSmall 12/20** text 24 below | Total 20 below (extra `paddingTop: 8`); link 12 below; footnote is a FooterStrip box (8/12 padding, background) in **Label/Small 14/16** | med | shared/cs-ui/loan.js:24-27, shared/cs-ui/cards.js:153 |
| 7 | phone-old, phone-new, phone-selfie | Default / Enter | Page title + sub + field | Title **Heading/Large 32/40** (2 lines on old / new), title → sub **16** (selfie 20), sub → field **16** (selfie 20); phone-new field at 208 | PageHead size medium: **Heading/Medium 28/36** (1 line), title → sub **8**, sub → field **24**; phone-new field at 164 (44 px higher), phone-old field 224 vs 232 | high | app/screens-apply.js:267, :272, :298 (`size: 'medium'`, Stack `gap: 800`), shared/cs-ui/cs-ui.css:516 |
| 8 | phone-new | Code | Heading structure | one Heading/Medium text "Enter the 6-digit code sent to your new number …" (3 lines, 108 tall), OTP 16 below at 196 | keeps the "Your new phone number" title + Paragraph/Medium sub; OTP at 188 | med | app/screens-apply.js:298 |
| 9 | phone-new | Code | Resend line, pills, "another way" | resend **Paragraph/XSmall**; pills gap **12**; "Get the code another way" **Label/Medium 16/20**, 8 above the chips (grouped) | resend **Paragraph/Small**; pills gap **8**; label **Label/Small 14/16**, 16 above the chips | med | app/screens-apply.js:300-303 |
| 10 | phone-selfie | Default | Selfie viewfinder | component 328×**300**, ring 232 centred (18 down), status at 466 | 232×**264** (hugs), ring at 188 (30 higher), status at 436 | med | shared/cs-ui/form.js:104, shared/cs-ui/cs-ui.css:387 |
| 11 | kyc-id | ID in use (sheet) | Body | p8/16/**16**/16, text → "Use a different ID" gap **16**; body 168 tall | padding 8 bottom, gap **8**; body 152 tall | med | app/screens-apply.js:185 (`gap: 300`, `padding: var(--space-300) …`) |
| 12 | kyc-id | ID failed, Camera access (sheets) | Body bottom padding | p8/16/**16**/16 (bodies 72 / 96) | 8 bottom (64 / 88) | med | app/screens-apply.js:193, :144 |
| 13 | kyc-id · pick-date | ID failed, Camera access, Select date | 2nd bottom-bar button | Button **Variant=Secondary** (grey fill) for "Enter details myself", "Not now", "Cancel" | `variant: 'tertiary'` (transparent) | med | app/screens-apply.js:192, :143, :56 |
| 14 | pick-city | Regions / Cities | Tabs → list | Body gap 12: list starts 12 below the tabs (sheet +208) | list right under the tabs (+196) | med | shared/cs-ui/apply.js:211 / shared/cs-ui/cs-ui.css:704-705 |
| 15 | kyc-selfie | Tips (sheet) | Tip rows | rows inside body p8/16/16/16, 328 wide, gap 16 between rows (body 384) | rows full width 360, no gap, no body padding (body 292) | med | app/screens-apply.js:238 |
| 16 | pick-date | Days | Weekday row position | weekdays 16 below the stepper (Calendar starts with Weekdays) | grid `align-content: center` moves the weekday header too: 36 below the stepper in 5-week months (Nov 2026), 16 in 6-week months — the header jumps 20 px when paging months. (6-week height itself is intended.) | med | shared/cs-ui/cs-ui.css:643-644 |
| 17 | pick (job, marital, jobTime, payroll, idType) | all | Row divider inset | Divider x 60, 300 wide | x 16, 344 wide (`.cs-row--plain`) | low | shared/cs-ui/cs-ui.css:204 |
| 18 | pick-date | Month / Year wheel | Rows ±1 from the selection | Above 1 / Below 1 **contentSecondary**, ±2 contentTertiary | every unselected row contentTertiary (#5e5e5e) | low | shared/cs-ui/cs-ui.css:662 |
| 19 | kyc-selfie, phone-face | Take / Review / Checking / Failed | Oval vertical position | Body top-aligned, padding-top 64 → oval 64 below the top bar | view centres its content → oval 89 below the top bar at 800 (25 px lower; grows on taller phones) | low | shared/cs-ui/cs-ui.css:595-596 |
| 20 | pick-city | long region (BARMM) | Tab label | single line Label/Small | wraps to 2 lines (line-clamp 2, ellipsis) inside the 44 tab; no overflow | low | shared/cs-ui/cs-ui.css (cs-tab__label) |

### Figma-side problems (the frames disagree with themselves; no demo change needed, flag to the owner)

| # | frame | problem | severity |
|---|-------|---------|----------|
| F1 | KYC · ID 59:4081, ID · chosen 476:30521, passport 476:30600, passport · added 476:30668, added 59:4161, trusted contact 59:4985 | Header spacer is **28** (basic info / details use 92): the Step bar sits at 28–88, under the nav bar, so it is hidden and the body starts at 88 | low |
| F2 | KYC · sheet · date · month 87:9026, · year 461:30765 | Sheet 296 + 556 = 852: bottom bar and gesture bar run past the 800 frame | low |
| F3 | KYC · sheet · date 58:4173 | Sheet ends at 772 (28 px empty under the gesture bar) | low |
| F4 | KYC · sheet · selfie tips 84:8047 | Sheet 308 + 580 = 888: "Got it" button outside the frame | low |
| F5 | Phone · selfie 60:4757 vs old / new number | Body gap 20 on selfie, 16 on old / new number | low |

#### Checked and matching

- **kyc-camera** Front / Back / Passport vs ID camera 461:30436: top bar 56 with the 48 close button at 296,8; viewfinder (rotated 90°) 344×469, ID frame 296×469 r12 stroke 2; title (id-card icon + Label/Medium, content brand) and note (Paragraph/XSmall, content secondary) at the same offsets (front 145 / 54, passport 114 / 37); shutter 78×78 (56 dot) in a 118 row. Scales correctly at 390 (326×517) and 430 (366×580), no overflow.
- **kyc-selfie / phone-face** Take / Review / Checking / Failed vs Face camera 463:30950: top bar (48 back, Label/Large title 216 wide, 48 spacer); oval 320×384, stroke 2, review / checking fill background tertiary; hint Label/Medium 40 tall, 328 max; Actions p28/16/36/16, gap 16, two 156×48 Large pills (191 at 430); disabled pills in Checking; the oval does not move between Take and Review. Only #19.
- **pick-date stepper and grid** vs Date stepper 461:30267 and Calendar day 461:30266: stepper 328×36, halves 156, chevrons 24, Label/Large values; day cells 46.9×40, dot 36, Label/Medium, selected background brand / content on brand; weekdays Label/XSmall content tertiary. Wheel vs Wheel picker 459:30178: rows 44, selection band 44 r8 background secondary, selected row Heading/XSmall, others Paragraph/Medium (5 rows + half rows intended). Only #16 and #18.
- **pick** Job type / Marital status / Time in job / Payroll / ID type: sheet heights match Figma minus the 24 gesture bar (492 / 324 / 380 / 324 / 604), rows 56, radio 20 at x 324, handle 20 + header 64. Only #17.
- **kyc-id** tiles: Chosen (two 160×112, gap 8), Passport (one 328×112), Added / Passport added (photo 96×60 14 below the tile top, label 82 below) all match inside the tile. Only #1 / #3 around them.
- **kyc-info Errors**: helper Paragraph/XSmall under the field, field grows to 104; toast at status + 8 (40 in Figma) matches.
- **kyc-details** Read from ID / Manual: field order, sizes and styles match; only #1 / #3.
- **Light vs Dark**: Figma Light and Dark frames use the same variables (frame / step bar background primary, label content secondary, steps inverse primary / tertiary); the demo uses the same tokens in Dark. The cameras stay dark in both themes. No Dark-only difference found.
- **Overflow / widths**: no horizontal overflow at 360, 390 or 430 on any checked page (estimate, basic info, ID, cameras, selfie, date sheet, city sheet, phone pages). Only long input values scroll inside their fields, which is normal.

#### Not checked / caveats

- The background tab does not run animation frames, so sheets stayed at their start transform; sheet positions were compared relative to the sheet top, and toast motion was not judged.
- Email suggestions (84:8169), city search (87:9407), gender sheet (186:489) and the error states 84:7891 / 84:7987 / 84:8470 / 60:4712 are not listed as states in devmode/data/pages.js, so they were not compared.

### Layout review 5 — Help + Settings (manage, delete account)

Figma file 24j0AprGCJZunZCCnZtRfD, page "Full flow" (3:4). Light frames: FAQs 61:5769, search 61:5877, no results 84:8908, topic 61:5945, article 61:5993, chat 187:15104, manage 63:5877, delete 63:5971, can't delete 63:6128, confirm 63:6169, verify 63:6222. The dark twins (209:17794 … 209:20891) have the same geometry, node for node (diffed).
Demo: tools/dev-server.py :8815, 360×800, BASE + &fast=1&tune=0. Figma y = demo y + 32 (status bar). Sheets were measured from the sheet's own top, because the sheet's slide-in does not finish in a background tab.

Severity counts: **high 5 · med 13 · low 6**

| page | state | element | Figma | demo | sev | likely file:line |
|---|---|---|---|---|---|---|
| faq | article | "Was this article helpful?" block | Own frame 24 below the article. Label on top, pills under it, left-aligned (x16), 12 between the pills. No stroke | Inside the article, one row with `space-between`: label on the left, pills on the right (x247), 8 between the pills, plus an extra border-top line | high | shared/cs-ui/cs-ui.css:579-580, shared/cs-ui/cards.js:362, app/screens-more.js:97 |
| faq | article | Band → "Related articles" header | 24 (band 512–520, header 544) | 0: the header sits right on the band | high | app/screens-more.js:99 (Section in a gap-less fragment) |
| faqs | Topics | "Explore all topics" list spacing | header→row 16, rows 16 apart (pitch 84), Notice at y612 | header→row 8, pitch 76, Notice at y576 (−36 by the end) | high | app/screens-more.js:85 (`gap: 0`) + shared/cs-ui/loan.js:11 (`p.gap \|\| 300` turns 0 into 8) |
| faqs | No results | Empty-state vertical position | art at y252 (84 spacer + gaps, 100 below the field) | art at y216 (48 padding + 16 gap = 64 below the field), −36 | high | app/screens-more.js:84 (`paddingTop: space-1200`) |
| delete-account | Confirm | Second button | Button Variant=Secondary "Cancel" | `variant: 'tertiary'` | high | app/screens-more.js:172 |
| faqs | Topics | Page title "Hi, how can we help?" | Heading/Large 32/40 (h40) | heading-medium 28/36 (h36). Everything below sits 4 higher | med | app/screens-more.js:81 (`size: 'medium'`) |
| faqs | Search | Field → first result | 8 (Body gap 8) | 16 (Stack gap-600) | med | app/screens-more.js:80 (gap must be 300 when `hits`) |
| faqs | No results | Empty-state inner gaps | art→title 24, body→pill 24 (8 spacers + 8 gaps) | art→title 16, body→pill 16 | med | shared/cs-ui/cs-ui.css:409, 412 |
| faq | article | Article top padding | 8 (meta at y96) | 16 (meta at y104) | med | shared/cs-ui/cs-ui.css:544 (or pass padding at app/screens-more.js:97) |
| faq | article | Title "Can I pay early?" | Heading/Large 32/40 | heading-medium 28/36 | med | shared/cs-ui/cards.js:322 (default `titleSize` medium), app/screens-more.js:97 |
| faq | article | Related rows spacing | header→row 24, pitch 80 (24 between) | header→row 8, pitch 64 | med | app/screens-more.js:99 (`gap: 0` → 8, see loan.js:11) |
| chat | thread | "Today · Usually replies…" style | Label/XSmall 12/16 w500 (h16) | paragraph-xsmall 12/20 w400 (h20) | med | app/screens-more.js:113 |
| chat | thread | Body padding / bubble gaps | pad-top 16, 12 between all items. Bubbles at y132/208/284/408 | pad-top 12, 8 between (16 after the header). Bubbles at y136/208/280/400 | med | app/screens-more.js:112 (`gap: 300`, `space-500` top) |
| chat | composer | Composer box and field | 73 tall, pad 12/16. Field radius 8 | 65 tall, pad 8/16. Input radius full (pill) | med | shared/cs-ui/cs-ui.css:581-582 |
| delete-account | Reasons (+ all sheet states behind) | Title "Why are you deleting your account?" | Heading/Large 32/40, 2 lines = 80. Options at y232 | heading-medium 28/36 = 72. Options at y224 (−8) | med | app/screens-more.js:163 (`size: 'medium'`) |
| delete-account | Reasons | Text area box height | Box 96 (fixed), Text area 152 | textarea 120 (`rows: 4` beats min-height 96), field 176 | med | shared/cs-ui/form.js:43 (and cs-ui.css:157) |
| delete-account | Can't delete | Sheet body padding | 8 / 16 / 16 / 16 → body 96, sheet 268 (without the gesture bar) | 8 / 16 / 8 / 16 → body 88, sheet 260 | med | app/screens-more.js:168 |
| delete-account | Confirm | Sheet body padding | 8 / 16 / 16 / 16 → body 96, sheet 332 | 8 / 16 / 8 / 16 → body 88, sheet 324 | med | app/screens-more.js:173 |
| delete-account | Verify | "Resend code in 0:59" | Paragraph/XSmall (12/20) | paragraph-small (14/20) | low | app/screens-more.js:184 |
| help-topic / faqs Search / faq Related / delete Reasons | — | Divider inset on rows without an icon | Divider x60, w300 (the List row component's inset) | x16, w344 (`.cs-row--plain`) | low | shared/cs-ui/cs-ui.css:204 (check with the owner: Figma may simply be the component default) |
| delete-account | Reasons | Divider under the last reason "Other reason" | present (y567) | missing (`divider: i < len-1`) | low | app/screens-more.js:14 (radioList) |
| manage | — | First row icon | Icon/phone | smartphone | low | app/screens-more.js:151 |
| faqs | Search | Result count for "pay early" | 3 results with dividers (Can I pay early? / How do I pay my loan? / What happens if I miss…) | 1 result (the mock substring search) | low | app/screens-more.js:78 (mock L3) |
| faqs | No results | Body text width | 360 with no side padding, 1 line | 328 (16 padding), 2 lines (h48) | low | shared/cs-ui/cs-ui.css:408. The demo looks better. Figma is likely the one to fix |

#### Pages / states that match
- **manage**: rows at y96 / y164, 68 / 88 tall, text styles, chevrons and the 60-inset divider all match. Only the icon name differs (low).
- **help-topic**: 8 top padding, 56 rows, Label/Medium titles all match. Only the plain-row divider inset differs (low).
- **delete-account · Verify sheet**: grab 20, header 64, body 8/16/24/16 with gap 16, OTP 6×48 with gap 8 (r8), sheet 240 all match. Only the Resend text style differs (low).
- **Sheet chrome (all 3 sheets)**: handle row, header (Close, centred Label/Large title, 248 wide) and bottom bar (pad 16, gap 8, 56 buttons) match.
- **delete-account · Reasons bottom bar**: 152, Primary + Tertiary as in Figma.
- **Light vs Dark**: Figma light and dark frames have identical geometry. The demo rendered with theme=dark gives the same rects as light on every page at 360, 390 and 430.
- **Widths 360 / 390 / 430**: no horizontal overflow or clipped text on any page or state. Rows, notice and empty state reflow cleanly. Chat bubbles keep their 264 max width.
