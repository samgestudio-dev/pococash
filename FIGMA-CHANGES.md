> **Internal working file** (the designer's working log), not part of the developer contract. Developers and QA: start at [README.md](README.md).

# Figma changes not yet in the demo

Every change made in the Figma file **CashSaya Core** (`24j0AprGCJZunZCCnZtRfD`) is written here when it is made (owner, 2026-11-18), so that
when the owner says "sync the demo" the local demo is updated from this list — no need to compare the whole canvas — and the entries move
to "Demo changes already made". "Push" means push to GitHub (a separate step); after it, move the entries to "Done" with the commit. These changes are **not** Dev Mode iterations: the iteration record stays at
the current "Draft" baseline (owner).

Each entry: date · Figma frame(s) or component (node ids) · what changed · what the demo needs.

## Branch theme/orange — Figma copy "CashSaya Core · Orange"

- **2026-11-23 · Orange variant** (owner: "增加一个分支，所有内容都一样，但是黄色改成橙色，锚点色FF7700…"). The plan can't branch, so the owner
  chose a duplicate: **CashSaya Core · Orange** (`D7nkGbnCp7G8ShqjtLW5qu`, https://www.figma.com/design/D7nkGbnCp7G8ShqjtLW5qu). The main file
  `24j0AprGCJZunZCCnZtRfD` is unchanged (still yellow). In the copy:
  - Primitives: the old Base Web `color/orange50–950` deleted (no semantic token used them); `color/yellow*` renamed `color/orange*` (same
    ids, so every alias and binding follows) with 50 #FFFBF9 · 100 #FEF4ED · 200 #FABB92 · **300 #FF7700** · 400 #E06811 · 500 #C4570D ·
    600 #A84809 · 700 #8C3A06 · 800 #712D04 · 900 #552105 · 950 #3B1604 (alphas follow 100 / 950); gray warmed (OKLCH hue 55, chroma ≈ 0.005,
    same luminance): 50 #F6F3F1 · 100 #EBE8E5 · 200 #E0DDDA · 300 #C9C6C3 · 400 #AAA5A3 · 500 #8A8682 · 600 #77716E · 700 #625D5B ·
    800 #4E4A48 · 850 #3B3735 · 900 #2A2726 · 950 #1B1817 · 975 #100D0C (gray950Alpha55 / Alpha0 follow). `color/black` stays #000000 (text).
  - Color (Light / Dark): contentOnBrand white / white · backgroundInversePrimary gray950 / white · borderSelected gray950 / white ·
    backgroundBrandSurface orange300 / gray975 · new **content/contentOnBrandSurfaceSecondary** (VariableID:2004:35096) gray950 / gray300,
    scopes shape / text / stroke, code `var(--content-on-brand-surface-secondary)`.
  - Rebound contentSecondary → contentOnBrandSurfaceSecondary where the layer sits on the brand surface: components Home header
    (161:570 Offer, 161:588 Status, 161:602 Welcome: Label, Meta + its icon, Body), Home header · dark bars (130:564, 317:639: Label, slider
    ends ₱500 / ₱50,000); on Full flow 271 layers on brand tops (Pay tops' calendar weekdays, the amount summary line, header overrides).
    Text on the white sheets keeps contentSecondary.
  - Not recoloured (not variables): the illustrations' yellow blob (27 raw fills on Illustrations, plus the art in screens); the swatch
    labels on the 02 Colors docs page still name the yellow values.
  · Demo: done on the branch (tokens rebuilt, `cs-ui.css` brand-top secondary text, theme-color) — 4f82fe7.
- **2026-11-23 · Orange copy: the main button** (owner: "orange背景的时候按钮是白色，白色背景时主按钮是橙色"). In CashSaya Core · Orange
  only: new variables **background/backgroundBrandSurfaceButton** (VariableID:2008:35533; white / orange300) and
  **content/contentOnBrandSurfaceButton** (VariableID:2008:35534; black / white). Button (10:42): Variant=Primary, State=Default (10:2) now
  backgroundBrand + contentOnBrand (orange, white label); new variants **Variant=On brand** State=Default (2008:35535) / Disabled (2008:35538),
  in a new row of the set (set 728 × 424); the Home header CTAs (161:585, 161:599, 161:615) use On brand, so all 45 brand-top buttons on Full
  flow follow; the 258 Primary buttons on white pages turn orange. · Demo: `.cs-btn--primary` orange, new `.cs-btn--onbrand`,
  `CS.HomeHeader` CTA `variant: 'onbrand'`.
- **2026-11-23 · Orange copy: white text on the orange top** (owner: "橙色背景下文字颜色白色"). New **content/contentOnBrandSurface**
  (VariableID:2010:35533; white / white); contentOnBrandSurfaceSecondary Light → white. Rebound contentPrimary → contentOnBrandSurface where
  a layer sits on the brand surface: Home header components (App name, Amount, Title), Home header bars (130:564, 317:639), Account top
  (685:35301 / 685:35600: number, Manage account + icon), and 185 layers on Full flow (calendar days and month, App name, the overdue
  summary); the status bars on brand tops (100): Time and system icons → contentOnBrandSurface. Layers on white circles / chips keep black.
  Fixed on the way: the new On brand Button variants weren't linked to the Label / icon properties (labels read "Continue"); re-linked,
  labels back to Borrow ×25, Log in or sign up ×9, Reapply now ×11 (same as the main file). · Demo: tokens, `cs-ui.css` brand-top rules.

## To do in the demo

(none)

## Demo changes already made (waiting for the push)

- **2026-12-31 · Coins.ph takes a loan of any amount** (owner: "coinsph没有必须50000以上的规则", change #87). Already in the demo. **Figma to change** (Withdrawal method, e-wallet, Light and Dark; 4 texts on “Full flow”): delete the line "Supports loans of ₱50,000 and up" under Coins.ph; its row is then as high as the others.

- **2026-12-31 · The answer to an application comes in a few minutes** (owner: "审核时间是几分钟", change #86). Already in the demo. **Figma to change** (Light and Dark), if a frame says it: the page after the last step of applying, "We’ll let you know within 2 hours" → "We’ll let you know in a few minutes". "Within 2 hours" stays for the money of a loan.

- **2026-12-30 · The most to borrow is ₱50,000** (owner: "最高额度50000，把40000的改掉", change #85; it was ₱40,000 from 2026-12-22 on). Already in the demo. **Nothing to change in Figma** (looked through “Full flow” and “Components” on 2026-12-30): its maximum was never changed to ₱40,000 and is ₱50,000 everywhere. The ₱40,000 still there are ₱50,000 less an open loan of ₱10,000, in old frames.

- **2026-12-28 · Home, "Frozen for 30 days" is gone** (owner: "主页冷冻30天这个状态删掉", change #58). Already in the demo. **Figma to change** (Light and Dark): delete Home’s frozen frames (first drawn as Limit paused), with nothing to pay and while paying.

- **2026-12-28 · Your ID, one photo at a time** (owner: "需要上传一张后回到页面然后手动点下一个上传第二个", change #56). Already in the demo. **Figma to change** (KYC · ID, Light and Dark): a frame with the front in and the back still empty, Next off, between chosen (476:30521) and added (59:4161); the ID camera's front (59:4437) leads back to it, and the back (461:31242) opens from its "Back side" tile. The tiles and the camera look the same. Pushed 2026-12-28 in 991aa11.

- **2026-12-28 · Pay, nothing to pay while a loan is on its way** (owner, change #55). Already in the demo. **Figma to change** (Pay · empty, Light and Dark): a second text for being sent, sent again and transfer failed: "Nothing to pay right now" · "Your first payment will show here once you get your money." The look stays. Pushed 2026-12-28 in 680f1b0.

- **2026-12-28 · Home with nothing to pay: the payment card itself** (owner, change #54; replaces the picture on lime of 2026-12-23). Already in the demo. **Figma to change** (Loan status card, state None 34:263, and every Home frame with it, Light and Dark): the layout of state Active: fill `background/backgroundPrimary`, stroke `border/borderOpaque` hairline, radius400, padding scale600, gap scale500. Rows: "Next payment" (Label/Medium, no badge) · "No payments due" (Heading/Medium, in the amount's row) · divider · the line (Paragraph/Small, `content/contentSecondary`, Fill) and on the right, where Pay now is, a circle scale950, radiusFull, `background/backgroundInversePrimary`, with the check icon 20 in `content/contentInversePrimary`; gap scale500. As tall as with a payment: the row of the words scale1100 (40 in Compact), centred; the bottom row at least scale1100. Pushed 2026-12-28 in 8d05a0c.

- **2026-12-25 · No "Loan in review"** (owner, change #50). Already in the demo. **Figma to change** (Light and Dark): Home reviewing (125:8468 / 209:19223) becomes "Being sent to you" · the amount · "Sending to GCash ••• 4057", Borrow disabled; Loan details (46:2215): badge Sending, meta "To GCash ••• 4057", tracker "Sending your money" · "To GCash ••• 4057 · usually within 2 hours" · "Submitted · Sending · Done" (2 of 3). Pushed 2026-12-25 in eaf514f.

- **2026-12-25 · Your loan estimate is an archived draft** (58:3453, owner, change #49). Already in the demo. **Figma to change**: park the frame (Light and Dark) with Loan history, out of the applying flow, marked as a draft. Pushed 2026-12-25 in 51e31d0.

- **2026-12-25 · Payment schedule** (45:2030, owner, change #48). Already in the demo. **Figma to change** (every term, Light and Dark): delete the intro text "n payments every 15 days, then a small final payment on day 180."; the promo tag comes first. Pushed 2026-12-25 in 8a987f8.

- **2026-12-25 · Verification code, log in and change phone number** (owner, change #47). Already in the demo. **Figma to change** (43:1275 · error 43:1377 · resent 43:1465 · too many tries 187:1613 · change phone number 186:36): delete the "Didn’t get it? Resend in 0:59" line and "Use a different number"; the Resend pill goes under the four ways, aligned right, gap scale600, disabled with "Resend in 0:59" (locked: "Resend in 10:00"), then "Resend". Pushed 2026-12-25 in ceecb51, bda6ba5.

- **Choose a language** (owner 2026-12-23, change #37): new first page after the splash (`language`: Page head, two radio List rows, Continue), `app-language` from Account → Language; Account has a new row Language with the current one as its value. Every text also exists in Taglish. Pushed 2026-12-24 in 3315a97.

- **Borrow order details** (owner 2026-12-23, change #36): the total line ("First payment amount") is gone; Loan term, First payment, then the "View payment schedule" link. Pushed 2026-12-23 in 3551738.

- **Loan status card** (34:263, owner 2026-12-23, change #34): "Pay now" is the small Pill button (36), not the large one (48); the card is 4 lower (179), the empty card too. Pushed 2026-12-23 in 89d843a.

- **Basic information** (owner 2026-12-23, change #33): the "Contact" title above Email is gone (Reapply too). Pushed 2026-12-23 in 86c6ece.

- **No credit limit wording** (owner 2026-12-23, change #32). Home header: label "You can borrow up to", meta "Any amount from ₱500"; logged out "Apply in about 5 minutes. …"; new user "See how much you can borrow" · "Get started"; expired: "Approval expired" · "Reapply to keep borrowing". Help topic "Borrowing". Cancel my loan, Delete account and Account deleted: see PRODUCT.md. `HomeOrderHeader` loses its temporary credit state. Pushed 2026-12-23 in d787989.

- **Removed: Payment result, confirming and received** (owner 2026-12-23, change #31). Open GCash goes back to the Pay list; Save to gallery and Copy payment number stay on their page. Only the failed page stays. Pushed 2026-12-23 in 8ff2066.

- **Toggle, On** (owner 2026-12-23, change #30): the knob is `backgroundPrimary` in both states (white on Ink in Light, black on Lime in Dark); it was black on Ink in Light. Pushed 2026-12-23 in 70fd83e.

- **New page: Permissions, from Account** (owner 2026-12-23, change #29), a new row on Account (icon shield-check, under "Where we send your loan"; value "Notifications off" / "Location off" / "2 off" when the phone blocks one). Nav bar, two `List row` with toggle: Notifications (bell), Location (map-pin). On: the toggle is locked (new state, 40 %). Off: "Turn on in your phone’s settings". Pushed 2026-12-23 in 8fbf292, 18a16cf.

- **First opening** (owner 2026-12-23, change #19): splash → Permissions (no back arrow) → Log in (no back arrow) → code → a new user: applying step 1 · a returning user: Home. Figma still has Permissions after the code. Pushed 2026-12-23 in 4a7d8b7.

- **Removed: toasts "Photo added." and "Camera allowed."** (owner 2026-12-23, change #18). Nothing to draw. Pushed 2026-12-23 in 326b171.

- **Application submitted: the last ring's outcome** (owner 2026-12-23, change #17). StepReward, after the ring closes: a lime check (stroke 12, as the ring) in place of the amount, "Your application is in" · "We’ll let you know within 2 hours", button Done (onbrand) at the foot. Ink in Light and Dark. Pushed 2026-12-23 in c22bea2.

- **New page: Your account is deleted** (owner 2026-12-23, change #16). `Result` with art loan-cancelled, one line, button Close. Replaces the toast. Pushed 2026-12-23 in 340bd81.

- **New page: Your number is updated** (owner 2026-12-23, change #15). `Result` with art caught-up, one line, button Done. Replaces the toast. Pushed 2026-12-23 in ad1bbfb.

- **New page: Your account is changed** (owner 2026-12-23, change #14). `Result` with art caught-up, rows Send to (plus Amount after a failed transfer), button Done. Replaces the two "Withdrawal method …" toasts. Pushed 2026-12-23 in 4143985.

- **Payment received: details block** (owner 2026-12-23, change #13). Body "Thank you. We’ve updated your payments." and `Result` rows: Amount, Payments, Paid with, Next payment. Confirming and Failed unchanged. Pushed 2026-12-23 in 5cdb5dd.

- **Loan request submitted: details and a question on the page** (owner 2026-12-23, change #12). "Your loan request is in" · one line · a grey block (backgroundSecondary, radius400, padding scale600) with Amount, Send to, First payment · "Enjoying PocoCash?" Yes / No.
  The rating sheet over Home (63:6402) is gone; its two follow-ups (63:6460, 63:6518) open over this page. PocoCash has no Figma file of its own. Pushed 2026-12-23 in 30f0810.

- **2026-12-23 · Borrow · Send money to: the gap under the title** (owner: "send money to 里面间距是不是有问题"). Already in the demo. **Figma to change** (Borrow · order, Light and Dark): title → account row `scale0`
  (the row has its own 12), title → notice and notice → row `scale500` (12). Pushed 2026-12-23 in ee92342.

- **2026-12-23 · Borrow order details** (owner: "把final payment删掉，loan amount改成借款后下一期要还的金额"). Already in the demo. **Figma to change** (Borrow · order, every term, Light and Dark): delete the
  Final payment row; the foot "Loan amount" → "First payment amount" with the first payment (₱10,000, 3 payments: ₱3,680.00). Pushed 2026-12-23 in d2e4498.

- **2026-12-23 · Pay: the sheet closer to the logo** (owner: "白卡高度不对，距离顶部pococash距离太多了"). Already in the demo. **Figma to change** (Pay, Light and Dark: nothing overdue, nothing to pay,
  logged out, loading): the sheet's top at y 64 (was 92), 16 under the logo. Overdue and the calendar stay. Pushed 2026-12-23 in 682bd88.

- **2026-12-23 · No purple ramp** (owner: "删掉紫色"). Already in the demo (tokens rebuilt). PocoCash has no Figma file of its own yet: both existing files are CashSaya's, so they
  were not touched. **When the PocoCash file is made**: leave out `color/purple50`–`950` (nothing aliases them). Pushed 2026-12-23 in 6b607e1.

- **2026-12-23 · Account: no Messages, Contact us in the list** (owner: "没有站内信功能，先隐藏，contact us放到下面白卡里列表"). Already in the demo. **Figma to change** (Account, Light and Dark, logged in, logged out, loading): remove the two tiles from the black top (it ends after Manage account, or the Log in button); add the row Contact us (icon headset, chevron) above Help. Park the Inbox and Message frames with Loan history. Pushed 2026-12-23 in a77905a.

- **2026-12-23 · Home, not approved: the offers page in our colours** (owner; replaces the grey box of 2026-12-22). Already in the demo. **Figma to change** (Not approved, Light and Dark): no grey ground any more. Offer cards straight on the sheet, full width, gap scale500: fill `background/backgroundSecondary`, radius400, padding scale600; logo scale900, name and amount 16, `content/contentPrimary`, labels 12 `content/contentSecondary`, button `background/backgroundInversePrimary` with `content/contentInversePrimary`. Button text 14. The page keeps its own font. Pushed 2026-12-23 in b2d9a7b, a2b1c04, 39bf357.

- **2026-12-23 · Pressed state** (owner: option A, a layer of colour instead of shrinking). Already in the demo. **Figma to change** (every pressable component; Light and Dark):
  - State=Pressed: a layer over the component in its own shape, filled with the component's own text colour, 8 % (14 % on filled buttons, chips, circles and anything on the Ink brand top). A plain icon: a 40 circle (scale1000) behind it. A list row: its full width. No scale. **Needs a token**: the two opacities (`opacity` has no 8 / 14 step).
  - Motion note: at once when pressed, out in 0.22 s when let go. Pushed 2026-12-23 in 6db28a4.

- **2026-12-23 · Twelve points from the owner's review.** Already in the demo. **Figma to change** (Light and Dark; every value a token):
  - Home (161:618): the black top holds every borrowing state, one at a time; the card in the sheet is always the payment card and its title always "Your payments". Transfer failed: Type=Status, "TRANSFER FAILED" · "We couldn’t send your money" · "₱10,000 to GCash didn’t go through. Change your account and we’ll send it again." · button "Change account"; the red card goes. In review / being sent: the line under the amount gets a chevron-right 16.
  - Loan status card, state None (34:263): as high as the payment card, fill `background/backgroundPromo`, no line, radius400, padding scale500 (left scale600), row, gap scale300: words left (Fill; Heading/XSmall + Paragraph/Small, scale300 between), the picture "nothing-to-repay" right, about 40 % wide.
  - Pay · empty and logged out: the sheet's top at the same y as with payments (92), the empty state centred in the sheet.
  - Enter amount: "Borrow ₱500 – ₱40,000, in steps of ₱100."; new error "Use steps of ₱100, like ₱12,200."
  - Help article: Related articles, header to rows scale300, no gap between rows. SEC registration (63:5753): title and one line, a band, then one list (label over value, a line between, scale600): SEC Registration No. and Certificate of Authority No. with Copy, Company, Licensed under, Head office.
  - Text area (57:340): 96 is its smallest height, it hugs its text; counter "0/500".
  - Selfie guide: the ring in a frame that fills the free height, centred; the four tips under it, on the bottom bar.
  - Skeletons: Borrow, Help topic, Loan history, BIR picture (new); Home (brought up to date); Pay's check is a square. Pushed 2026-12-23 in 6476c0f.

- **2026-12-23 · Top right of Home, Pay and Account** (owner: no white circle, just the white icon; Contact us fixed on Home and Pay; the theme switch on Account animates). Already in the demo. **Figma to change** (Home header 161:618, Pay · Top title row, Account · Top, Light and Dark; every value a token):
  - The circle is gone: Icon 24 (scale800) in `content/contentOnBrandSurface`, in a 48 (scale1200) tap area; the icon's right edge on the page margin. The title row is 40 (scale1000) high on all three, 12 (scale500) under the top.
  - Home: the bell becomes the headset (Contact us), in every state. Pay: calendar, then the headset at the edge, 24 between the icons; calendar on = `background/backgroundBrand` (Lime). Account: moon in Light, sun in Dark.
  - Icon/Moon and Icon/Sun: redraw with a stroke of 2 and 20–22 tall, like Icon/Headset (they were 1.5). Files: shared/cs-ui/assets/icons/moon.svg, sun.svg. Also used on the selfie guide and the ID retake tips (sun).
  - Motion note on Account: the icon turns from one into the other, and the page fades from Light to Dark in 0.36 s. Pushed 2026-12-23 in fefcf25, 9986f24.

- **2026-12-23 · Account rebuilt** (owner: direction A, the new structure, a band between Log out and the social logos, spacing). Already in the demo. **Figma to change** (Account frames, Light and Dark; every value a token):
  - Top on `background/backgroundBrandSurface` (as Pay · Top): title row (logo, theme switch); 16 under it a row, Fill: the masked number Heading/Medium `content/contentOnBrandSurface`, "Manage account" Paragraph/Small `content/contentOnBrandSurfaceSecondary` 4 under it, chevron-right 16; 16 under it two tiles, Fill, gap scale300: fill whiteAlpha10, radius400, padding scale500, icon 20, gap scale300, Label/Small + Paragraph/XSmall — Messages "2 new" (none: "All caught up"), Contact us "8 AM – 8 PM"; 40 to the end (24 + the sheet's 16 overlap).
  - White sheet with the Handle row; scale100 under it, then plain rows with an icon 24, no titles, no dividers: 56 high, 68 with a sub. Where we send your loan · "GCash ••• 4057" (wallet; landmark for a bank), Help (circle-help), About PocoCash (info). Band scale300. Log out (log-out, no chevron). Band. Foot: scale300 above, three logos 24 in 48 tap areas, gap scale300; scale100 under them "Copperstone Lending Inc. · v1.0.0" Paragraph/XSmall `content/contentTertiary`, centred; scale800 under it.
  - New states: Transfer failed (the sub "Transfer failed. Change account" in `content/contentNegative`), a loan in review or on its way ("Next loan: GCash ••• 4057"), account not supported ("Choose a new account", negative), logged out ("Welcome to PocoCash", Log in = Button On brand, one Contact us tile; the sheet has only Help, About and the foot).
  - About PocoCash (63:5588) stays its own page, the only way to the documents, SEC and BIR. Its two lists: title Heading/XSmall with scale700 (20) above and 0 to the rows, rows 56 with icons 24, band scale300 between: Legal (file-text ×3), Registration (shield-check, receipt). Withdrawal method (46:2409 …): nav title "Where we send your loan". Help article "How is my credit limit set?" → "How to borrow more". Pushed 2026-12-23 in 0a33663, ae9b6c2.

- **2026-12-23 · The licensed company** (owner: Copperstone Lending Inc. · SEC Registration No. 2021050012959-04 · Certificate of Authority No. 3454). Already in the demo. **Figma to change** (text only, Light and Dark):
  - Legal line on Home and Borrow: "PocoCash is operated by Copperstone Lending Inc. SEC Registration No. 2021050012959-04 · Certificate of Authority No. 3454. All interest and fees are shown before you confirm a loan."
  - Home, Why PocoCash: "SEC Reg. No. 2021050012959-04". SEC registration: both numbers and the company name. BIR registration: Registered name. About: "© 2026 Copperstone Lending Inc." Terms of Service, section 1.
  - SEC registration, Company details: Head office moves last, label on top (Paragraph/Medium, content/secondary), the address under it (Paragraph/Medium, content/primary, left, Fill, wraps), gap scale100 (4) — a new KV row type "Long" (30:264). Text: "Unit 1907, The Trade and Financial Tower, 7th Avenue corner 32nd Street, Bonifacio Global City, Taguig, Metro Manila 1635, Philippines".
  - BIR registration (63:5803), Light and Dark, top to bottom, 24 apart (scale800): head like the SEC page's, title only ("BIR Registered"); the real picture
    (`shared/cs-ui/assets/brand/bir-registration.jpg`, 1184 × 365) at Fill on a white box (white in Dark too), padding scale600, radius400, hairline border/opaque; 12 under it (scale500), centred, "Certificate of Registration · RSN 044RC20250000010797" (Paragraph/XSmall, content/secondary);
    KV row Company · Copperstone Lending Inc. The TIN and seal number rows are gone. Pushed 2026-12-23 in c445bd9, 39b2bff, e55b053, ed3b698, 4473cb3.

- **2026-12-23 · Borrow slider: a white dot in the knob** (owner: "下单页滑动条绿点加一个白色内圆"). Already in the demo. **Figma to change**: Home header · dark (317:674) and the Borrow frames, Light and Dark:
  in the 24 knob a centred circle, scale500 (12), radiusFull, white in both modes (`color/white`; no semantic token is white in Light and Dark, so a new one is needed, e.g. `content/contentKnobDot`). Pushed 2026-12-23 in 7bebe51.

- **2026-12-23 · Order of the white sheets** (owner: "questions about… 默认放在白卡第一个。下单页 order details 放在白卡第一个，send money to 放下面"). Already in the demo. **Figma to change** (Light and Dark):
  - Home, Frozen for 30 days (with and without a loan): the "Questions about the pause?" notice above "Your payments".
  - Borrow · order (318:27852, Dark 318:30644, 6 payments 318:28025, 8 payments 318:28190, nudge 318:28522, account not supported 566:31069 / 566:31408): Order details → Promo ticker → band → "Send money to" (with its notice). Gaps stay scale800. Pushed 2026-12-23 in 0839f53.

- **2026-12-23 · Small phones: large text one step down** (owner: "适配一下小屏手机", picked "大字降一档"). Already in the demo. **Figma to change**:
  - Variables: Typography gets `font/size/22`. New collection **Type scale**, modes **Regular** (390 and wider) and **Compact** (under 390), aliases to `font/size/*` / `font/lineHeight/*`:
    `type/headingXXLarge` 40/48 → 36/44 · `headingXLarge` 36/44 → 32/40 · `headingLarge` 32/40 → 28/36 · `headingMedium` 28/36 → 24/32 · `headingSmall` 24/32 → 22/28 ·
    `displayLarge` 48/56 → 40/48 · `displayMedium` 36/44 → 32/40 (each has `/size` and `/lineHeight`). The text styles `Heading/XXLarge` … `Small`, `Mono/DisplayLarge` and `DisplayMedium` bind to them.
  - The 360 × 800 screens (Screens · Core, Light and Dark) use the Compact mode; any 390+ frame uses Regular. Styles of 20 and smaller don't change.
  - Native nav bar: Leading / Trailing slots 64 → 48 (scale1200), so long titles fit. Loan status card with a payment is 179 high in Compact (183 in Regular); the empty card the same.
  - 340 and under is the demo's only (margin 12, tighter contact / profile / scam-tip boxes); no Figma frame. Pushed 2026-12-23 in 60fefa4.

- **2026-12-22 · Home, first application not approved** (owner: "首贷被拒也不会显示your payments"). Already in the demo. **Figma to change** (Light and Dark): delete "Your payments" from the
  Not approved frame; the sheet starts with the "Questions about this decision?" notice, then For you, then the web page of offers. Pushed 2026-12-22 in e5c94a5.

- **2026-12-22 · Trusted contacts: one block per person** (owner: "trusted contacts布局重构", picked "B 每人一个整块"; cards with a sheet were tried and dropped: too many taps). Already in the demo.
  **Figma to change** (Light and Dark), Trusted contact (59:4985 · error 84:7987):
  - Nav bar title "Add two contacts" (the old one was cut off at 360). Gap intro → blocks → small print scale600, between the two blocks scale500.
  - `ContactFields` = one block: background/secondary, radius400, padding scale600 (bottom scale300). Title row: Label/Large, positive check 20 (gap scale100), Pill button (10:73) small in a new `Tertiary` variant (fill background/tertiary, text content/primary, no stroke;
    owner picked it over white, green and an outline), icon users, "From contacts", at the right.
  - New Text field variant `Row` (18:70): no box; label Paragraph/Small content/secondary over the input (scale950 (36) high, no side padding), padding top scale500, bottom scale300; a borderOpaque divider
    between two rows. Focus: a 2 px line (border200) under the input in border/selected; Error: the same line in content/negative, message under it (gap scale300). Pushed 2026-12-22 in 8dd7cdf, 8126c7b.
- **2026-12-22 · Trusted contacts: choose from the phone's contacts** (owner: "紧急联系人支持从手机通讯录选择"). Already in the demo. **Figma to change** (Light and Dark):
  `ContactFields` gets a Pill button (small, icon users 16, "From contacts") at the right of the title row; the green check moves next to the title. New error under
  Mobile number: "Choose a mobile number, like 0917 123 4567.". Small print adds "If you choose from your phone, we only see the contact you pick.". The list itself is the phone's own (iOS / Android), not drawn. Pushed 2026-12-22 in 7fae2d6, ad2dc01.

- **2026-12-22 · Applying, step 3: a guide before the camera** (owner: "填资第三步缺一个引导页"). Already in the demo. **Figma to add** (Light and Dark), before KYC · selfie 59:4710:
  Nav bar "Take a selfie", step bar 3 of 5 · "Selfie", Paragraph/Medium "We’ll compare your face with the photo on your ID to make sure it’s you.", Selfie viewfinder (57:374) as a new
  `Size=Small` variant (ring scale3200 (128), icon scale1400, no line under it); the ring's stroke is borderStrong (grey) in both sizes, not lime / black (owner: "icon圆框勾边用灰色"; also Phone · selfie 60:4757), the four tips from the tips sheet (84:8047) as List rows, button "Open camera". The tips sheet itself is no longer used. Pushed 2026-12-22 in 5b5e776, cb861c6.
- **2026-12-22 · Changing the account asks first; step 5 doesn't** (owner: "填资第五步不需要收款信息确认弹窗，但是更改收款信息走流程确认会触发弹窗"). Already in the demo. **Figma to add** (Light and Dark):
  a sheet over Withdrawal method (46:2652) after Save, also after a failed transfer, "Is this account correct?": Handle row, Sheet header, Paragraph/Medium "Your loan will be sent here, so check
  every digit.", then a new component `AccountCheck` (backgroundSecondary, radius400, padding and gap scale600: logo scale1200 (48), name Label/Medium, "E-wallet" or "Bank account"
  Paragraph/Small, a borderOpaque line, "Account number", the whole number Heading/Small in groups). Buttons "Confirm" and text-only "Edit". E-wallet and bank variants. Not on applying's step 5.
  Then (owner: "更改收款信息确认会先触发确认弹窗，然后进入活体识别（填资第三步）") two pages: the selfie guide as above without the step bar, text "Before we change your account, we’ll compare your face
  with the photo on your ID to make sure it’s you.", and the face camera (as KYC · selfie 59:4710: take, review, checking, failed) → back on Borrow, account saved. Pushed 2026-12-22 in 5b5e776, 0751b3d.

- **2026-12-22 · Home, not approved: an embedded web page at the bottom** (owner: "在被拒页面下方嵌入一个iframe"). Already in the demo. **Figma to add** (Not approved, Light and Dark):
  under For you, scale800 below the banner, a full-width box (radius400, backgroundSecondary, padding scale500) that holds the web page. Pushed 2026-12-22 in 1baca6f.

- **2026-12-22 · Applying: the amount grows after each step** (owner: "填资每完成一步需要一个仪式感小动画告知用户增加了多少额度" → "用 B 圆环满屏"; "You could borrow 这copy删掉").
  Already in the demo. **Figma to add** (always the Ink top, Light and Dark):
  - New component `Step reward` (step 1–5): backgroundBrandSurface, a 176 ring of five pieces (12 thick, round ends; on backgroundBrand, off the faint white), the amount in the
    middle (Heading/Large), then a lime pill "+₱500" (Label/Medium), the title (Heading/XSmall: Details added · ID added · Selfie added · Contacts added · All 5 steps done)
    and "Final amount after review" (Paragraph/Small). The last step: a closed ring. Pushed 2026-12-22 in 428da98, f0a4d29, a6e3582.
- **2026-12-22 · Home, application in review** (owner: "等待审核中的时候也不要显示还款卡"; "把进度条和Checking your details放在黑背景里，文字下面"). Already in the demo.
  **Figma to change** (Light and Dark): delete "Your payments" from the in-review frame; move the progress steps and "Checking your details" into the brand top, 16 under
  the text, 8 between them: steps on = backgroundBrand (lime), off = the faint white. The sheet starts with the "Questions about your application?" notice. Pushed 2026-12-22 in 428da98.
- **2026-12-22 · Applying in five steps** (owner: "第一步删掉work和income…第四部要两个紧急联系人…第五步把下单时的增加收款银行卡挪到这里"; "ewallet 也用account
  number"). Already in the demo. **Figma to change** (Light and Dark):
  - Basic info (58:3545 · errors 58:3688 · reapply 186:1166): only Email and Marital status; step bar 1 of 5 · "About you". Every other step bar becomes "of 5".
  - Trusted contact (59:4985 · error 84:7987): two blocks (look and title: the entry "one block per person" above; "First contact", "Second contact": a Label title with a positive check when
    complete, full name, mobile number), button "Next", step bar 4 of 5 · "Trusted contacts". Make the block a component first (`ContactFields`).
  - New page, step 5 "Add your account": the Withdrawal method content under step bar 5 of 5 · "Withdrawal method", button "Submit application".
  - Withdrawal method: the e-wallet field is "Account number" (no +63), "09171234567", helper "Use the mobile number linked to your GCash account."; bank placeholder "8–16 digits".
  - Bank logos (owner: "logo需要有圆角裁切"): Isla Bank, Philippine Business Bank, PBCOM (on a red square) and Quezon Capital get the rounded tile the other square logos have (radius 8 at 32).
  - Lists no longer used: job type, time in job, payroll period; the payday calendar. Pushed 2026-12-22 in 6331d46, 8c2bb96, c769637, 2a640fb.
- **2026-12-22 · Home in two fixed parts** (owner: "主页借款和还款两个模块要固定，给用户心智"; "Your payments 不要在未登录和用户未完成填资的首页出现"). Already in the demo.
  **Figma to change** (Light and Dark):
  - The sheet's first section is always "Your payments" with one card, same height; new Loan status card variant `none`: backgroundSecondary, calendar icon, "No payments
    due" · "Your next payment will show here.". Not on the logged-out and new-user frames.
  - Loan open (paying, overdue): the top reads "Amount borrowed ₱5,000" · "Pay off this loan to borrow again.", Borrow disabled. In review / sending / failed: "Loan in
    review" / "Being sent to you" / "Not sent yet" with the loan's amount, Borrow disabled.
  - Frozen (replaces Limit paused): "Borrowing paused for" · "30 days" · "You can borrow again on Dec 12, 2026.", Borrow disabled.
  - Button, on the brand top, disabled: faint white fill with contentOnBrandSurfaceSecondary text. The fill needs a variable (the demo's `--cs-brand-surface-ghost`,
    also used by the bell and the term chips): ask Sam.
  - "Questions about …" notices move under the payments. Delete: ratings and reviews, the Partner card on Home, temporary credit, 2 loans, overdue · can borrow. ₱50,000 → ₱40,000. Pushed 2026-12-22 in 3242b34.
- **2026-12-22 · Log in and permissions** (field list 028). The log in error reads "Enter your mobile number, like 917 123 4567 or 0917 123 4567."; the permission rows are
  Location, Calendar, then SMS, App usage and Camera with "Optional · " in the sub line. Device information, Installed apps and Notifications go. Pushed 2026-12-22 in 3242b34.
- **2026-12-22 · Home ↔ Pay: the white sheet moves in place** (owner: "改"). Motion only, no layout change; already in the demo (`CS.TabViews`): the brand top, logo and
  sheet stay, the sheet moves to its place, the rest fades. To do in Figma: the Home ↔ Pay prototype links become Smart animate. Also new: the Pay loading state shows
  the overdue summary as three bars when something is overdue (dark bars on the Ink top; Home's loading top uses the same dark bars), with the "Overdue" label and row. Pushed 2026-12-22 in ac1b43c.
- **2026-12-22 · Home → Borrow: no page turn** (owner: "不要翻页动画，而是延续元素的准则，黑色背景的内容渐隐渐显…然后下面的白色窗口动画到正确位置"). Motion only, no
  layout change: the black top, the white sheet and the amount stay, the rest fades out (0.08 s) and in (0.2 s, from 0.048 s), the sheet
  moves to its place (0.28 s, back 0.24 s, EASE); back is the same the other way. To do in Figma: the Home → Borrow prototype link becomes Smart animate instead of Push. Pushed 2026-12-22 in e3957b7, 66fe5d1, dafb075, 19e09f3.
- **2026-12-22 · Splash: only the logo and the product name** (owner: "开屏动画重新设计，聚焦于logo和产品名，不要下面的内容了，pm说太花了"). The
  quarter-ring pattern band at the bottom is gone. **Figma to change** (Splash 63:6274, Light and Dark): delete the pattern band; replace the
  stacked logo with the horizontal colour-on-ink logo (kit `03-lockup-horizontal`), 240 wide, centred left to right and 4 below the middle (6.5% of its height, the brand kit's optical centring), on
  backgroundBrandSurface (Ink in both themes); nothing else on the screen. Motion: the symbol alone, twice as large, draws in at the centre with
  one clockwise sweep (lime first), the stem dropping as the ring closes (0.6 s); it shrinks and slides left as the name's 8 letters fade in one after another
  (0.56 s; the name is never clipped — owner: "h被切掉了"); a 0.3 s hold; then it fades out in place (0.16 s) over
  Home, which is already there (no sideways slide). Still loading: the ring makes a full turn (1.1 s), rests 0.7 s; when loading ends the last turn
  finishes at the same speed before the fade (owner: "最后一圈不要加速").
  While it turns the ring is four equal quarters (owner: "圈只有两个黑线，每次转的时候感觉重心不稳" · "转的速度没问题"): the kit's left half is cut
  at 9 o'clock too, only once the logo is in (not while it draws in: "左侧的黑线…只有转的时候才能看到"), hidden behind the stem at rest, so the logo itself doesn't change — no Figma change for this. Pushed 2026-12-22 in 1c38974, 3663e34, 92ea1c0, c8e4ccc, 7917790.

- **2026-12-21 · Illustrations redrawn as flat character scenes** (owner: flat fashion-style character reference; "可以放人，之前所有空状态、
  锁之类的全部推倒重新做" · "空状态是人的动作加问号，登录看不到还款则是引导登录" · "不要盒子" · "没有物品、纯任务动作 → 半身像，背景换一下" ·
  "还是用原来的" (the bearded look) · "接着做别的然后替换。另外之前给illustration增加的token都删掉"). Generated in the samples file
  `XgBka7Ri1oeGnGwV6caSbQ` (no-loans 45:7, payments-locked 45:3, the rest 46:2–46:18); not yet placed in CashSaya Core's Illustrations
  page. The 3D trial and its `--illo-*` illustration tokens are removed (0982cff). Demo: 19 `art/*.webp` replaced, one transparent file each
  (those names' `-dark` files deleted; only quick-* keep Dark art); new names loan-cancelled (Result after cancelling), request-sent (Borrow
  submitted), payment-received (payment result); EmptyState and Result art 200 by default, sending code 160. **To do in Figma:** place the
  new art in the Illustrations page components and set the Empty state / Result art size to 200.
  Then (owner: "不要每个背景都用草丛+云什么的"): the 14 full-body scenes redrawn with a background that fits each meaning (bookshelf, city,
  beach, street, water, doorway…) and framed larger (samples 48:2–48:15); only hero-borrow keeps the bushes and clouds. ART_V 20261221b.
  Offline (owner: "背景太小了，右边可以再延伸些，留白不用加东西"): its pale-lime panel widened to the right in the image itself (the person
  is untouched; the Figma sample 48:6 still has the narrow pillar). ART_V 20261221c.
  Nothing to pay (owner: "有两个右手，保留拿咖啡的手，去掉托头的"): the arm behind the head painted out in the image, the chair canvas
  shown in its place and the shoulder redrawn; the hand with the coffee stays (Figma sample 48:10 still has both). ART_V 20261221d. Pushed 2026-12-22 in 0982cff, a3cb071, 2cc8b05, 5bf5902, 8d21954.

- **2026-12-21 · Account: lists and bands only, no cards under the profile** (owner: "account不要卡片+列表混合，统一用列表+band 除了顶部profile头").
  Replaces the tile band, the Follow us card and the Log out block button in the entry below. **Figma to draw** (Account 49:3300 / 49:3091):
  - Under AccountTop the page is backgroundPrimary (the tint stops 56 above the card's foot, as before). The ProfileCard is the only card.
  - Then LinkSections (padding 16 top, 8 bottom; title Heading/XSmall, 8 above the rows; plain List rows, no dividers), each split from the
    next by a Section band (CS.Band, 8 high, backgroundSecondary): **Account** (Grow your limit → the limit FAQ · Change phone number ·
    Manage account) · **Help and support** (FAQs · Contact us 8 AM – 8 PM · About PocoCash v1.0.0) · **Follow us** (Instagram, Facebook,
    YouTube: rows with the 24 brand logo, chevron) · **Log out** (a lone row, no title, no chevron; 8 above and below).
  - Logged out: the profile card (Log in), then Help and support · band · Follow us.
  - Removed components: TileCard, FollowUs (538:31680), CardButton (95:9734). Pushed 2026-12-22 in f2b5be7.

- **2026-12-21 · Account rebuilt after Grab's Account page** (owner: reference Mobbin "Grab iOS Account"; "pococash的account是一级页面，所以没有返回的按钮").
  **Figma to draw** (Account frames 49:3300 logged in · 49:3091 logged out), every value a token:
  - Page: canvas (backgroundCanvas). Top: a tint (backgroundPromo — lime50 Light, gray900 Dark) from the top down to 56 (scale1400) above
    the profile card's foot; on it the actions row, right-aligned, 8 apart (Contact us circle · theme switch) — no back button.
  - **ProfileCard** (new component): backgroundPrimary, radius400, padding 16, Elevation/floating, 16 between head and chips. Head: Avatar 48
    (new size, scale1200; icon 24) · 12 · masked number Heading/XSmall · Profile (PillButton secondary small → Manage account). Chips: two
    outlined pills sharing the width, 8 apart, 40 high (scale1000), radiusFull, 1 px borderOpaque; icon 16 · value Label/Small Bold · label
    Label/Small contentSecondary (banknote "0 Active loans" · mail "2 Messages"). Loading: the number and the two values as skeleton bars.
    Logged out: "Welcome to PocoCash" + "Log in to see your limit and loans." (Paragraph/Small secondary) and a large primary "Log in" pill.
  - Grey band (padding 16, 12 between): two **TileCards** (new): backgroundPrimary, radius400, padding 12, min height 96 (scale2400); title
    Label/Medium, sub Paragraph/XSmall secondary, 4 apart; illustration 64 (scale1600) 4 from the bottom-right. "Grow your limit · Pay on
    time" (art quick-repay → the limit FAQ) and "Help centre · FAQs and tips" (art no-articles → FAQs). Art is a stand-in until the tiles get
    their own.
  - White list (backgroundPrimary, padding 32 top, 12 bottom, 32 between sections): **LinkSection** (new) — title Heading/XSmall, 8 above
    the rows; plain List rows, no icons, no dividers, title Label/Medium at Regular weight. Account: Change phone number · Manage account.
    Help and support: FAQs · Contact us (8 AM – 8 PM) · About PocoCash (v1.0.0).
  - Foot on the canvas (padding 16, 32 apart, 32 at the bottom): Follow us, Log out (unchanged).
  - Removed: AccountHeader, StatCard, GroupCard / AccountRow and their skeletons. Pushed 2026-12-22 in e3e711e.

- **2026-12-21 · Popup titles are bold** (owner: "全局弹窗的title加字重"). Every sheet's title (Sheet header 30:231) keeps Label/Large's size
  (18 / 24) at Bold (`font/weight/bold`). Demo: `.cs-sheethead__title` (cs-ui.css). **Figma to change**: the Sheet header component's title
  — a Bold version of Label/Large (new text style, e.g. `Label/LargeBold`, or ask Sam), so every sheet follows. Pushed 2026-12-22 in a165822.

- **2026-12-21 · Greys: a neutral OKLCH ramp** (owner: "填资对话框偏绿的灰底、页面分割的band不要用绿色色阶的灰色，用中性灰" · "改色可以但是色阶本身是需要oklch是成立的").
  The rebrand had tinted every grey toward Paper (a green cast) and the steps were uneven. Now chroma 0 and one lightness rule (DESIGN.md →
  Primitives): L 50 0.970 · 100 0.935 · 200 0.887 · 300 0.822 · 400 0.731 · 500 0.639 · 600 0.548 · 700 0.456 · 800 0.365 · 850 0.319 · 900 0.273 · 950 0.182 · 975 0.145.
  Primitives: `color/gray50` 50 #F5F5F5 · 100 #E9E9E9 · 200 #DADADA · 300 #C5C5C5 · 400 #A8A8A8 · 500 #8C8C8C · 600 #717171 · 700 #575757 · 800 #3E3E3E · 850 #323232 · 900 #272727 (950 #121212 = Ink,
  975 #0A0A0A unchanged); `color/paper` #F5F5F5 (= gray50; paperAlpha55 / paperAlpha0 follow). Semantic tokens unchanged, so fields, canvas
  bands, borders, disabled fills and Dark surfaces all follow. Demo: tokens/figma-vars.json → tools/build-tokens.py. **Figma to change**: the
  same values on the Primitives collection. Pushed 2026-12-21 in a0869be, 5954f47.
- **2026-12-21 · Gender: no "Prefer not to say"** (owner). The Gender list is Female · Male only. **Figma to change**: any Gender pick
  sheet / list frame drops the "Prefer not to say" row. Pushed 2026-12-21 in 9d98016.
- **2026-12-21 · Select date: no Cancel** (owner: "select date 弹窗组件删掉cancel 的btn"). The date sheet's Bottom bar has one button,
  Confirm, on the days and on the month / year wheel; ✕ or a swipe down closes. **Figma to change**: KYC · sheet · date (58:4173), month
  (87:9026) and year (461:30765) — remove the Cancel button from the Bottom bar. Pushed 2026-12-21 in ff14540.

- **Upload tile · filled = a generic image placeholder** (owner 2026-12-21; component Upload tile 57:241, used on Your ID · step 2). The
  app gets no thumbnail of the uploaded photo back from the server, so a filled tile never shows the photo: the grey box (bgTertiary,
  radius200, 96 × 60) holds the `image` icon (32, content/tertiary) in its centre, with the check (circle-check, 20, content/positive)
  pinned 4 from its bottom-right (owner 2026-12-21). The filled tile keeps the empty tile's border (border/strong, border-width-100), so both tiles look the same apart from what is inside (owner 2026-12-21). Demo: `CS.UploadTile` (shared/cs-ui/form.js) + `.cs-upload__photo` (cs-ui.css). Figma: give the Upload tile's
  Filled variant the image icon in the centre of the photo box; keep the check. Pushed 2026-12-21 in d681ff0 … 99a6550.

- **2026-12-18 · ID in use and ID failed sheets redesigned** (owner: no art; ID failed loses its second CTA; ID in use has three ways out).
  **Figma to change**: ID in use — one line "It’s linked to another PocoCash account.", then three List rows (icon · title · sub · chevron,
  dividers), no Bottom bar: user · Log in to that account · "Use the number you signed up with"; smartphone · I can’t access that number ·
  "Change it with a selfie" (→ Change phone number, then Log in); id-card · Use a different ID · "Pick another government ID". ID failed —
  the reason line, three tip rows (id-card · Keep all four corners in view; sun · Avoid glare and shadows; eye · Make sure the text is
  sharp; no trailing), one button "Retake photos". The manual details page has no way in now (kept). Pushed 2026-12-21 in 2fe2f9c.
- **2026-12-18 · Your ID (step 2): a photo can come from the gallery** (owner: "上传证件除了图片还支持相册上传"). Demo first — **Figma to draw**:
  a new sheet "Add the front side" / "Add the back side" / "Add the photo page" (Handle row + Sheet header, two List rows: camera · Take a photo ·
  "Use your camera now", divider; image · Choose from gallery · "Use a photo already on your phone"), and a new icon `image`. · Demo: `id-source`
  in app/screens-apply.js; the tiles open it; the gallery fills the tile with toast "Photo added." (MOCK: the phone's photo picker). Pushed 2026-12-21 in 8c43b95.
- **2026-12-18 · Popups: the second button is text only** (owner). **Figma to change**: in a sheet's Bottom bar with two buttons, the second
  is a text button (no fill, content/tertiary, 48 high), 4 under the main button, bar padding 8 at the foot. Pushed in c7bb2f8.
- **2026-11-23 · Pay list: the sheet rises however short, and the bottom bar drags it** (owner: "是从底部栏上滑不能能拖动列表，列表不长时也
  应该能往上展开"). Behaviour only — nothing to draw in Figma. · Demo: `CS.HomeStage` new opt-ins `riseShort` (a short sheet rises as a
  long one) and `restKey` (when it changes, a risen sheet springs back to rest and its content to the top — the list ↔ calendar switch);
  the page's bottom bar now drags the sheet as its content does (rest: a vertical drag moves the sheet; risen: a drag down at the top
  lowers it, any other drag scrolls the content, with a short glide); taps on the bar still tap; `touch-action: none` on a HomeStage
  page's bar (it also stops the page shifting 1px). Home is unchanged (its short sheet still only gives). (0b919a5)
- **2026-11-23 · Pay top: the title row as Home's App bar** (owner: "还款页Title row 依旧显示cashsaya和客服入口+calendar。不要pay").
  In all 35 Pay "Title row" frames (every Payment frame with the brand top, Light and Dark: list, calendar, small screen, loading and the
  sheet frames behind): the "Pay" text is now **App name** "CashSaya" in Home's App bar text style (Heading/XSmall), fill grow; a new
  **Contact us** Circle button (Style=Floating, Size=36, Icon/headset 4:287, fill backgroundBrandSurfaceRaised) sits before the Calendar
  button; the row packs left with gap scale300. · Demo: `CS.BrandHeader` new prop `appName` (Heading/XSmall instead of the page title)
  and `action` may be an array; the Pay page passes Contact us (→ Contact us page) and the calendar (guest / nothing to pay: Contact us only). (4c4ca09)
- **2026-11-23 · Home and Borrow brand tops: the same raised colour in Dark** (owner: "Yes, fix them too", after the Pay calendar fix).
  On the black top the bell / back / edit circles, the slider rail, the knob's ring and the term chips (off) were bgPrimary (gray950 on
  black) and almost vanished in Dark. Rebound to **backgroundBrandSurfaceRaised** (VariableID:646:34476) in the two main components,
  so every instance follows (no overrides held the old colour): Home header · dashboard 161:618 (Bell 161:574 / 161:592 / 161:606) and
  Home header · dark 317:674 (Bar=Home: Bell 130:569, Edit 130:578, Rail 139:10, Knob stroke 139:12, Term · 6 / 8 payments 132:14 /
  132:16; Bar=Back: Back 317:666, Edit 317:649, Rail 317:653, Knob stroke 317:655, Term 317:662 / 317:664). Light looks the same (white).
  · Demo: `.cs-hhead--brand` icon circle, slider rail, knob ring and term chips (off) on `--bg-brand-surface-raised`. (1280e9d)
- **2026-11-23 · Pay: narrower "Pay" button; the calendar behaves the same in Light and Dark** (owner: "pay再缩窄一些… 明暗模式的所有交互需要
  严格保持一致，当前日历部分的交互有出入了"). · Button: in Bottom bar · Buttons=Total (643:34854) the Primary button is Fixed 128 (bound to
  scale3200) instead of Fill; the total fills the rest (184 at 360). Also in the two detached loading bars (643:35467 / 643:35481).
  · Light / Dark: the motion was already the same frame by frame; what differed was what a tap shows. On the black top the raised things
  were bgPrimary (gray950 on black), so in Dark a picked day looked like Today's ring, and the Today pill and the calendar button (off)
  almost vanished. New colour variable **background/backgroundBrandSurfaceRaised** (VariableID:646:34476): Light {color/white}, Dark
  {color/gray850}, scopes frame / shape fill. Bound on the Pay brand tops (34 instances, every Payment frame, Light and Dark): Circle
  button Style=Floating (the calendar button in the list frames), Pill button Variant=White (Today) and Calendar day State=Selected
  (calendar frames 616:33332 / 616:33679, small screen 633:34365 / 633:34615). The components keep bgPrimary (they sit on white elsewhere).
  · Demo: `--bg-brand-surface-raised` (tokens), `.cs-bhead` gives the floating circle, the white pill and the selected day that colour;
  `.cs-bottombar__row > .cs-btn` 128 wide. (422af56)
- **2026-11-23 · Pay bottom bar: the total left, "Pay" right** (owner: "还款页的底部黏底结构改成左边total+金额，右边cta的结构，这样高度可以缩小一些").
  · Figma: new variant **Bottom bar · Buttons=Total** (643:34854, in set 30:250; new text properties "Total label" / "Total amount"):
  label Paragraph/Small contentSecondary over the amount Heading/Small contentPrimary on the left, the Primary button on the right, half
  each, gap scale600, padding scale600, fill backgroundPrimary. · The KV total row left "Above bar" (only the Notice strip stays there) and
  the button reads "Pay" (no amount) in every Pay frame, Light and Dark: list 48:2670 / 209:16735, none selected 81:7234 / 209:18455, due
  today 81:7340 / 209:18480, calendar 616:33332 / 616:33679, small screen 633:34365 / 633:34615, the sheets over the list (payment detail
  48:2829 / 209:16760, coupon + waiver 629:34497 / 629:34686, new loan 630:34155 / 630:34339, scams 48:2903 / 187:15556 / 187:15623 /
  209:16798 / 209:20911 / 209:20943, pay methods 48:2960 / 209:16830, unavailable 449:30705 / 449:31248, loading 550:30317 / 551:32609) and
  the hidden bar of Payment · loading 99:10805 / 209:19068. Payment · list · loading 547:29728 / 551:32265: the bar is detached so the
  amount can be a skeleton bar ("Total" real, "Pay" disabled). Footer 256 → 220; the Footer spacers follow (frames 36 shorter).
  · Demo: `CS.BottomBar` `total: { label, value }` (value null = a skeleton bar), the Pay tab uses it (list, calendar, loading); gallery
  BottomBar states Total / Total · loading. The bar (with the scam strip) is 136 high instead of 172; the small-screen calendar fit gets
  the room back by itself. (dc3c688)

## Done

### Pushed 2026-11-21 · CashSaya 3ebe5a3 … 308bb67

- **2026-11-21 · Pay list ↔ calendar: smoother on slow phones, a visible reveal** (owner: "没看到区别？而且掉帧，深度优化相关动效"). Code-side
  motion, no Figma change. · Both views stay mounted and painted on their own GPU layers (`CS.Morph` `panes`): a tap mounts nothing.
  · Every part of the Pay tab is built once and reused until its own data changes (useMemo): a tap re-renders only the button, the two
  Morphs and the stage, not the list rows or the 42 days; the small-screen fit is measured only when the month, the screen size or the
  data change. · The look: the calendar fades in early and stays still while the sheet slides down on the same spring and uncovers it
  row by row (no per-row animation any more); back, the sheet slides up over it as it fades. · `?slow=8` plays the morph 8× slower for
  checking on a phone. · Measured in Chrome with the CPU slowed 6× / 12× at 412×915: before, the switch to the calendar dropped 5 frames
  (one 83 ms frame, the calendar mounting); now 0 at 6×, at most 1 (the very first switch) at 12×. · Fixed on the way: after a quick
  tap back, the hidden view could stay visible (the layers' opacity is now written only by the morph). (c9fd7e2)

### Pushed 2026-11-21 · CashSaya 7a8ff73 … 2f4fe48

- **2026-11-21 · Morph: no blur** (owner: "不要blur"). `CS.Morph` and the calendar weeks' entrance drop the 3 px blur (opacity and rise
  only). (702a336)
- **2026-11-21 · Pay list ↔ calendar: PeraSure-style morph** (owner: "目前切换日历的动效还是有点糙，可以参考github上perasure的morph动画"). Code-side
  motion, no Figma change: one spring for the whole switch (`CS.MT.MORPH` = PeraSure Smooth 240 / 30 / 1, ≈ 290 ms to 95 %, settled
  ≈ 560 ms); the top and the sheet content swap on it (`CS.Morph`: the old gone by 40 %, lifting 8 and blurring 0 → 3 px; the new from 20 %,
  rising 10 and sharpening 3 → 0 px); the sheet moves to its new resting place on the same spring (`HomeStage springRest: MT.MORPH`); the
  calendar's weeks enter on their own 0.34 s clock (ENTER curve, rise 8, blur 3 → sharp, 32 ms apart, from ≈ 55 ms); the calendar button's
  colour change takes 0.29 s. A tap back mid-way turns the same progress round. (dbd20ee)

### Pushed 2026-11-21 · CashSaya f8d5794 … 6cf37f0

- **2026-11-21 · Borrow: the brand top too** (owner: "Yes, Borrow too"). Figma: `Home header · dark` 317:674 (Bar=Home, Bar=Back): fill →
  backgroundBrandSurface, explicit Light mode cleared; contentInverse* → contentPrimary / contentSecondary; back and edit circles, slider
  rail and unchosen term chips backgroundInverseTertiary → backgroundPrimary; slider fill and knob color/yellow300 → backgroundInversePrimary,
  knob ring → backgroundPrimary; chosen chip backgroundBrand / contentOnBrand → backgroundInversePrimary / contentInversePrimary. 30 Borrow
  frames (order, sheets; Light and Dark): fill → backgroundBrandSurface, the header instance's explicit Light mode cleared, status bar
  Theme by section. Demo: `CS.HomeOrderHeader` `.cs-hhead--brand` (ink slider and chips), the Borrow page on `bg: 'brand'`. (795dfce)
- **2026-11-21 · Black is pure black** (owner: "把黑色token颜色改一下，目前感觉有点偏蓝，直接改成纯黑"). Figma: primitives `color/black` #030014 → #000000,
  `color/overlay` → #000000 50%, `color/blackAlpha8` → #000000 8%, `color/shadowAlpha16` → #000000 16%. Demo: tokens rebuilt; the same black in
  tune.css, the devmode accent and the camera chip. (fb23e3c)
- **2026-11-21 · Home: brand-yellow top, black Pay now; Dark brand areas black** (owner: "主页黑色背景换成品牌黄色。paynow btn换成黑色。暗色模式品牌黄直接纯黑").
  Figma: new variable `background/backgroundBrandSurface` VariableID:634:34948 (Light {color/yellow300}, Dark {color/black}; scopes frame /
  shape fill). `Home header · dashboard` 161:618 (Offer / Status / Welcome): fill → backgroundBrandSurface, its explicit Light mode cleared
  (it follows the frame), contentInverse* → contentPrimary / contentSecondary, the bell circle backgroundInverseTertiary → backgroundPrimary,
  CTA Brand → Primary. 39 Home frames (Light and Dark, not the backups): frame fill backgroundAlwaysDark → backgroundBrandSurface, status bar
  Theme=Light in Light. 30 Pay frames: fill backgroundBrand → backgroundBrandSurface; in Dark the Body's explicit Light mode cleared and the
  status bar Theme=Dark, so the top is black with white text. `Home header · dark` 317:674 (Borrow) unchanged. Demo: token
  `--bg-brand-surface`; `CS.HomeHeader` `.cs-hhead--brand` (no forced Light theme; CTA primary; bell on a white circle); `CS.BrandHeader`
  follows the theme; `.cs-page--brand` and Home's page use it. (714d6fe)
- **2026-11-21 · Pay calendar on small screens** (owner: "日历日期出现六行的情况列表已经只能显示一半row了…需要保证一天至少可以看到两个row").
  Figma: new frames Payment · calendar · small screen (one week) 633:34365 / 633:34615 (360×720): only the selected day's week shows; ‹ ›
  step weeks ("Previous week" / "Next week"); the month title is a toggle with a 16-px chevron-down ("Month toggle", gap scale100); no day
  header; the label reads "PAYMENTS ON TUE, NOV 24"; the sheet fills to the bottom. Demo: `CS.MonthCalendar` `view` month | compact (32-px
  days, 4 between weeks) | week, `weekOf`, `onStep`, `onToggle`; the Pay tab picks the densest view that leaves room for two 72-px rows
  above the bottom bar (re-measured on resize); in the week view the title or a pull down opens the whole month, picking a day / the title /
  a drag up folds it back. At 360×640 only one row fits even then (bottom bar + tabs = 232 px). (c52e534)
- **2026-11-21 · Payment detail: fuller breakdown, no principal; Cancel loan within 24 hours** (owner: "还款页的弹窗仍然保留，但是breakdown包含截图的内容，
  增加cancel loan" · "cancel loan只有下单24小时内可以取消" · "payment detail去掉principal字段"). Figma: in Payment · sheet · payment detail 48:2829 /
  209:16760 the Breakdown now reads Loan date, Due date, Interest, Service fee, (Coupon), Late payment fee, Overdue "3 days"; Principal
  removed; the separate Loan date row and its divider gone. New component `Text link` 629:34279 (underlined Label/Small, contentSecondary,
  chevron 16, 32 high; property Text) — "Cancel loan", centred under the sheet's content, hidden on overdue loans. New frames: · coupon +
  waiver 629:34497 / 629:34686 (Coupon −₱25.00 positive; Late payment fee as KV row Type=Strike ₱6.25 → ₱0.00) · new loan (can cancel, 24 h)
  630:34155 / 630:34339 (Due in 15 days, no late fee rows or notice, Cancel loan shown). Also: the Notice strip's "Tips" is underlined now.
  Demo: the payment-detail sheet the same; `CS.TextLink` (gallery); Cancel loan → Want to cancel this loan? only when the loan is under 24
  hours old (`canCancel`; the loan record's "Cancel my loan" follows the same rule); Tune → Payment discounts (none · coupon · coupon + late
  fee waived; the coupon comes off the next payment everywhere — list, total, Home card) and Tune → Loan → "Paying · got it today". (2a2669c)
- **2026-11-21 · Pay calendar: swipe for the month** (owner: "日历增加左右滑动切换月份的交互"). Interaction only, no Figma frame change: swipe left
  on the days for the next month, right for the previous; the days follow the finger (damped, 40 at most) and the month changes past 40 or
  on a flick, the old days leaving from where the finger let go; a short swipe springs back; vertical moves stay with the sheet. Demo:
  `CS.MonthCalendar` (`.cs-mcal__swipe`), `.cs-xf` out keyframe takes `--cs-xf-x0`. (199643f)
- **2026-11-21 · Pay: scam tip as a small strip above the bar; the overdue summary rises line by line** (owner: "1 payment overdue / ₱1,886.00 /
  Pay today… 也要逐行出现；scam放在footer Above bar 上面也是一直出现；需要换个样式，尽量小点"). Figma: new component `Notice strip` 627:34305
  (one line, 32 high: Icon/triangle-alert 16 contentNegative, Paragraph/XSmall text, underlined Label/XSmall "Tips", backgroundSecondary,
  radius300, padding scale300/scale500, gap scale300; properties Text, Action); in the 24 Pay frames (list, due today, loading, the sheets
  over it, calendar 616:33332 / 616:33679, Light and Dark) the Notice left the yellow top and a Notice strip sits first in Footer → Above
  bar, over the Total; the footer spacer follows (256). Demo: `CS.NoticeStrip` (gallery entry) above the Total in the Pay bottom bar in every
  mode, loading too; text "We never ask you to pay outside this app."; `CS.AmountSummary` `rise` (label, amount, reason 40 / 90 / 140 ms). (199643f)
- **2026-11-21 · Payment detail: no "Payment x of 4"** (owner: "Yes, remove it"). Figma: the "Payment 1 of 4" label next to the status badge removed
  from Payment · sheet · payment detail 48:2829 / 209:16760 (the badge leads; the final payment keeps a "Final payment" label). Demo: the
  payment-detail sheet the same. (5696c71)
- **2026-11-21 · Pay rows: no "Payment x of 4", a chevron to the detail; tick in the calendar; calmer switch** (owner: "在日历里也可以选择这期还款。
  还款页去掉payment x of x的描述" · "日历列表和普通列表里的Payment row 用一个样式" · "普通列表里的Payment row 右侧要有小箭头，点击出现payment detail" · "切换日历和列表
  仍有一跳一跳的感觉…当前日期、逾期、待还款日期不要单独出现，和其他日期一样一排一排出现"). Figma: 58 Payment row titles in 10 Pay frames "Nov 9 ·
  Payment 1 of 4" → "Nov 9" (the final one keeps "· Final payment"); `Payment row` 39:332 (4 variants): a `Trailing` group (Amount + Icon/
  chevron-right 16, contentTertiary, gap scale100) and the Text column now fills and wraps (88 high when the sub wraps); the calendar
  frames 616:33332 / 616:33679 use that Payment row (ticked) instead of a List row. Demo: titles without "Payment x of 4"; `CS.PaymentRow`
  shows the chevron with the amount (tap → payment detail); the calendar's day list uses the same row and the same selection (pay in order
  still holds); the switch overlaps (top +20 ms, sheet +60 ms, 0.28 s) and the weeks come in row by row with today / overdue / due inside
  them — no separate pop; a day pops only when picked. The payment detail sheet still says "Payment 2 of 4". (fbf666d)
- **2026-11-21 · Pay calendar: detailed switch motion** (owner: "日历切换的动画太糙了，更多细节"). Code-side motion, written into the Calendar day
  component's description (615:33624): list ↔ calendar is a real cross-fade — the old top and sheet content fade out lifting away (0.18 s), the
  new rise in a beat later (0.32 s; the top +60 ms, the sheet +140 ms) while the sheet springs; on first show the weeks cascade in (35 ms
  apart) and the marked days pop with a slight overshoot; a picked day pops; month and day changes slide from the side they come from; the
  calendar button eases its colour. Transform + opacity only; reduced motion: fades. Demo: new `CS.CrossFade` (gallery), MonthCalendar intro
  / month slide, the day list slide, `.cs-circle` colour transition. (ce372c6)
- **2026-11-21 · Pay calendar** (owner: reference screenshot "还款页title边上增加一个日历按钮…每月还款日着重标明。下面是列表，交互和sheet一样" · "还款页sheet
  下拉直接也会直接显示这个日历" · "616:33605 太高了" · "左右不要圆底 616:33459，目前占位太大" · "616:33464 白色底" · "切换的时候需要丝滑的过渡" · "sheet上拉回到原来的
  列表显示"). New component `Calendar day` 615:33624 (40 circle, Label/Medium; Default / Today ring / Due black / Overdue red / Selected white +
  ring; Dot; Day text). New Pill button variant `Variant=White, Size=Small` 618:33591. All 22 Pay list / sheet-over-list frames: a `Title row`
  (Pay + Circle button Floating 36 with Icon/calendar). New frames `Payment · calendar` Light 616:33332 / Dark 616:33679 (end of the Pay row):
  the yellow top holds the title (calendar button Inverse = on) and the Calendar (Month header: "November 2026" Heading/XSmall, plain
  chevron icons, white Today pill; weekdays; 5 weeks of Calendar day — 9 overdue, 12 today, 24 selected with dot); the sheet holds the Day
  header (‹ "Tuesday, November 24" ›), "PAYMENTS ON THIS DAY" and the day's List row. Empty grid cells fixed at scale1000 (a row was 100).
  Demo: `CS.CalendarDay`, `CS.MonthCalendar`, `CS.DayHeader` (gallery), PillButton `white`, `CS.BrandHeader` `action`, `CS.HomeStage`
  opt-ins `onPullDown` (72px pull at rest), `onPullUp` (48px drag up at rest) and `springRest` (spring to the new rest when the top changes
  height — Home and Borrow unchanged, checked); the Pay tab switches list ↔ calendar with the button, a pull down, or a drag up, the new
  content rising in (CS.Rise) as the sheet springs. (dbc6076)
- **2026-11-21 · Numbers in Nunito Sans too** (owner: "数字也用nunito san"). Figma: font/family/mono 194:17085 "Geist Mono" → "Nunito Sans"; the three
  Mono styles (DisplayLarge Bold 48, DisplayMedium Bold 36, LabelMedium Regular 16) keep their names and sizes. Nunito Sans digits are all the
  same width (600 units), so amounts don't jump. Demo: tokens (build-tokens), fonts.css with one family, the Geist Mono file, its preload
  and Geist's OFL.txt removed; DESIGN.md, CLAUDE.md. (2e25b10)
- **2026-11-21 · Rounder corners, pill buttons** (owner: "圆角加大，和参考里的差不多" — the reference's pill buttons, round cards and sheet). Figma Radius
  variables: radius300 8 → 12, radius400 12 → 20, radius500 16 → 28, radius600 24 → 32 (radius0 / 100 / 200 / Full unchanged), so fields,
  OTP cells, promo tags, cards, notices, groups, banners, chat bubbles and every sheet follow; Button 10:42 (all 8 variants) corners →
  radiusFull. Also fixed in passing: A · Home · approved · active 125:8528 had its loan card's Bottom row overridden to left-aligned (Pay now
  over the date) — back to space-between. Demo: tokens (build-tokens), `.cs-btn` radius-full, DESIGN.md radius table. This supersedes
  "Keep 16" for the sheets: they are now 28 with the rest. (bbedd72)
- **2026-11-21 · Text font: Nunito Sans (replaces Montserrat)** (owner: "Montserrat 太扁了，和截图完全不是一个字体"; picked Nunito Sans from a side-by-side
  with the reference — Mulish, Nunito Sans, Plus Jakarta Sans, Manrope; Urbanist and Outfit have no ₱). SIL Open Font License 1.1, free for
  commercial use, ₱ and ñ. Figma: font/family/sans 194:17084 → "Nunito Sans"; all 17 sans styles follow (Regular / Medium / Bold); Promo
  ticker still 2 lines. Demo: assets/fonts/nunito-sans-var.woff2 (weight axis only, subset, 38 KB) + OFL-NunitoSans.txt; the Montserrat
  files removed; fonts.css, preload, tokens, Tune panel, DESIGN.md, CLAUDE.md. Checked 12 screens at 360: no clipped or off-screen text. (0e8d4c4)
- **2026-11-21 · Text font: Montserrat** (owner: screenshot "字体更改，找一下截图类似的字体，要求免费开源商业可用"). The reference's geometric sans
  is Montserrat (SIL Open Font License 1.1: free, open source, commercial use allowed; ₱ and ñ included; variable 100–900). Figma: the
  Typography variable font/family/sans 194:17084 "Geist" → "Montserrat"; all 17 sans text styles follow (Heading / Label / Paragraph /
  Annotation, same sizes, line heights and weights); the Mono styles stay Geist Mono. Checked: the Promo ticker lines still fit in 2 lines;
  the Borrow consent now wraps to 3 lines. Demo: assets/fonts/montserrat-var.woff2 (subset: Latin, Latin-1, Latin Extended-A, punctuation,
  currency signs, 69 KB) + OFL-Montserrat.txt; geist-var.woff2 removed; fonts.css, the preload, tokens (build-tokens), Tune panel, DESIGN.md. (6cef56d)
- **2026-11-21 · New illustration style, Light + Dark** (owner: reference image "所有插图换成这个风格" · "人物更风格化…肤色不需要填充白色，直接透过
  背景颜色的，除非穿衣服。所以需要确保肤色始终在黄色背景里" · "Go, separate Dark version"). The 18 illustrations the app uses, redrawn with Figma
  AI (gpt-image) as line-art people with long rubber-hose arms on a yellow blob (#FEE67C), skin unfilled (the blob's yellow), cow-spot
  clothes, dotted orbit / ring / square / confetti accents; each has a Dark version (white linework on the dark background). Cut out to
  transparent and placed in the Illustrations page components (PNG): Art/Nothing to pay 112:38, No loans 112:41, Payments locked 112:44,
  Scams 112:47, No banks 112:50, No messages 112:53, Caught up 112:56, No articles 112:62, Error 112:65, Page missing 112:68, Offline
  112:71, Sending code 112:74, Submitting 112:77, Hero · Borrow 112:80 (Dark art only: it sits on Home's dark top), Hero · Permissions
  112:83, Hero/hero-welcome 54:288, Quick · Pay 166:10, Quick · History 166:11 — the old beige blob removed, the picture fills the
  component. New `Art/… · Dark` components 602:33047 … 602:33098 (row "Dark versions" in the section, now "Art set v2"); 22 Art
  instances in "Dark · all screens" and "Dark · loan history" swapped to them. Not redrawn (unused): the 14 Spot art, No coupons.
  Redone after review (owner "Yes, redo them"): Quick · Pay / History (Light 602:33093 / 602:33097, Dark 602:33096 / 602:33100 — the hand
  ends in a white cow-spot cuff inside the blob, only the sleeve leaves it) and Caught up · Dark 602:33067 (hands inside a taller blob);
  every illustration now keeps skin inside the yellow. The 42 raw
  generated frames removed from the canvas. Demo: art/*.webp replaced, new art/*-dark.webp; `CS.Art` draws both and the theme
  (--cs-art-light / --cs-art-dark) shows one, the hidden one lazy. (2eb5d6a)
- **2026-11-21 · New yellow scale, brand yellow #FEE67C** (owner: "黄色色阶重做，目前的品牌黄色换成FEE67C"). Figma Primitives: color/yellow50–950
  rebuilt in OKLCH around yellow300 = #FEE67C (its hue; the light stops at its softer chroma, the dark stops easing back to the old
  richness): 50 #FFFCEE · 100 #FFF6CB · 200 #FFEEA4 · 300 #FEE67C · 400 #F8CD59 · 500 #E9B149 · 600 #CB8E3A · 700 #885E21 · 800 #6E4C1A
  · 900 #593F1B · 950 #3A2912 (was #FFFEDF … #FFF351 … #392A0E); yellow100Alpha55 / 0 and yellow950Alpha55 / 0 follow. Every semantic
  token keeps its stop (backgroundBrand = yellow300, brandStrong = 400, borderBrand 500 / 400, promo 50, gradient 100). The 22 hex labels
  on "02 Colors" updated. Black on the brand yellow 16.6:1. Demo: tokens/figma-vars.json → build-tokens (tokens.css / .json); DESIGN.md. (10ae9be)
- **2026-11-21 · Pay sheet: Home's handle and drag** (owner: "sheet加上和home一样的交互吧，handle也加回来"). Figma: Home's `Handle row` (absolute,
  y 8) added to the Sheet of all 26 Pay frames. Demo: the Pay tab runs on `CS.HomeStage` (handle, drag up / down, pull at rest, rises to
  8 under "Pay"); the yellow top is a new `CS.BrandHeader` (title fixed like Home's App bar, the summary and scam tip follow a pull; Light
  colours in Dark); `CS.Panel` (added earlier today) removed. (66f0ecb)
- **2026-11-21 · Pay: scam tip in the yellow area, Figma's Notice style** (owner: 48:2743 "scam tip用figma样式，都放在黄色区域"). Figma: in the
  22 Pay list / sheet-over-list frames the scam Notice now sits last in the yellow Top (after the Overdue summary when something is
  overdue); the "Scam note" wrapper at the foot of the Sheet removed. Demo: the scam tip always last in the yellow top; `CS.Notice`
  matched to the Figma variants — every tone keeps the grey box (bgSecondary), only the icon takes the tone's colour (it was pink / blue /
  green / amber / cream boxes). This changes every Notice in the demo (Borrow's account notice, the code-not-sent notice, the late-fee
  notice), as in Figma. (4848302)
- **2026-11-21 · Sheet corners 16 everywhere; Pay button black again** (owner: "Keep 16" — Home's sheet stays 16 as in the demo · "还款底部cta用
  黑色吧，之前的方案"). Figma: every page sheet and pop-up sheet bound to radius600 in the Home, Borrow and Pay frames (Light / Dark, 47
  frames, 94 sheets) → radius500 (16), as the demo's `.cs-hstage__sheet`, `.cs-sheet` and now `.cs-panel`. The Pay list's bottom button back
  to Button Variant=Primary (black) in the 22 frames. Demo: `.cs-panel` radius-500; the Pay tab's BottomBar without `variant: 'brand'`.  (3100269)
- **2026-11-21 · Pay tab: yellow top, list in a white sheet, overdue summary without a card** (owner: "去掉黄色渐变。顶部黄色填充，列表从upcoming开始
  到底部用和home一样的那种sheet背景包裹起来，圆角。不需要整个sheet滑动交互" · "1 payment is overdue不需要卡片包裹了，依旧放在pay下方，但是重新组织一下信息架构").
  All 26 Pay tab frames, Light / Dark (Payment · list 48:2670 / 209:16735, · none selected, · due today, · loading, the 9 sheets over it,
  · logged out 48:2497 / 209:16711, · empty 48:2591 / 209:16723): Page gradient removed; frame fill background/backgroundBrand; Body gap
  scale800, bottom padding scale0; a new `Sheet` frame (backgroundPrimary, top corners radius600, padding scale700 top / scale800 bottom,
  gap scale600; scale600 sides on the empty states) holds everything from the first list label (Overdue / Upcoming) down — no Handle row;
  Footer filled backgroundPrimary; Header spacer fixed scale900 (it had collapsed to 4). Dark: Body and Status bar in the Light mode of
  "Color" (black on yellow, as Home's top), the Sheet in Dark. The overdue Info card is replaced by `Overdue summary` (Label row: Icon/
  triangle-alert 16 in contentNegative + "1 PAYMENT OVERDUE" Label/XSmall; "₱1,331.25" Mono/DisplayMedium; "Pay today to stop the late
  fee from growing." Paragraph/Small contentSecondary; gaps scale100) in the list frames and the sheet frames over the overdue list
  (whose top had the scam Notice). Demo: `CS.Page({ bg: 'brand' })`, new `CS.Panel` and `CS.AmountSummary` (gallery), the Pay tab rebuilt
  (top marked light so Dark keeps black on yellow; a pull past the bottom shows white). (d20dd3d)
- **2026-11-21 · Pay list: yellow Pay button** (owner: "还款页pay cta换成黄底黑字"). The Pay list's bottom button set to Button Variant=Brand
  (Disabled stays disabled) in all 22 frames that show it, Light / Dark: Payment · list 48:2670 / 209:16735, · none selected 81:7234 /
  209:18455, · due today 81:7340 / 209:18480, · loading 547:29728 / 551:32265, and the sheets over it (payment detail, scams 1–3, pay
  methods, · unavailable, · loading). Demo: `variant: 'brand'` on the Pay tab's BottomBar (and its skeleton). Same pass, a miss from the
  180-day change: the Pay list's final payment "Jan 24 · Due in 67 days" → "Apr 23 · Due in 162 days" in those 20 frames (as the demo). (0960ec9)
- **2026-11-21 · Partner card only when borrowing isn't possible** (owner: "可借款的时候不显示loadcash导流"). Partner card removed from the
  approved Home frames that can borrow, Light / Dark: none 125:8358 / 209:19150, temporary credit 125:8385 / 209:19174, tooltip · temporary
  credit 125:8426 / 209:19198, reviewing 125:8468 / 209:19223, failed 125:8498 / 209:19250, active 125:8528 / 209:19277, sending again
  185:4843 / 209:19430, overdue · can borrow 322:23824 / 322:24190 (their For you is the banner again). Kept in: overdue · can't borrow,
  tooltip · late fee, 2 loans, 2 loans · overdue, review, declined, expired, hold. Demo: `ForYou` shows `D.partners` only when not
  (approved and `D.canBorrow`). (4734f56)
- **2026-11-21 · "Questions about …" notice first in the sheet** (owner: "如果出现questions about xxx这类提示，一致放在sheet第一个"). Home review
  125:8619 / 209:19359 (was under the progress steps) and hold 125:8678 / 209:19412 (was under Your loan): the Notice moved to the top of
  the sheet's Content; declined already had it first. Demo: the same order in `HomeA` (review, hold). Not touched: the old "A light · Home"
  and "backup ·" frames. (e8d14bd)
- **2026-11-21 · Home For you: Partner card** (owner: "首页在for you里加一个类似这个样式的导流卡片，改成cashsaya风格" (ref 564:32075) ·
  "Application in progress、Application wasn’t approved、Credit limit expired、Credit unlocking soon 这些没有for you的也加" · "loadcash 在暗色的时候
  用这个" 572:35514). New component `Partner card` 569:31880 (Components page, right of Banner): the Loan status card's box (backgroundPrimary,
  borderOpaque border100, radius400, padding scale600, gap scale500) — Top (instance-swap `Logo` + Badge Accent "Best match"), "Borrow up to"
  (Label/Medium) + "₱50,000" (Mono/DisplayMedium, gap scale100), Divider, KV row "Term up to · 180 days", Button Primary "Apply now". Logo
  components `Partner logo/LoadCash` 571:34865 (owner's artwork 564:32078) and `Partner logo/LoadCash · Dark` 571:34888 (572:35514). Added
  above the banner in every Home For you section, Light (16) and Dark (16, Logo = the Dark one); new `Section · For you` in review
  569:32705 / 569:34179, expired 569:32893 / 569:34367, hold 569:32990 / 569:34464, whose frames now grow with their content (frame AUTO,
  Body / Sheet hug, as the approved frames). Demo: `CS.PartnerCard` (gallery), `loadcash.svg` / `loadcash-dark.svg`, `D.partners`
  (MOCK P4, new API row `GET /partner-offers`), For you in review / expired / hold; Apply now shows a toast (production opens the link). (7c0f353)
- **2026-11-21 · Borrow: withdrawal account no longer supported** (owner: "send money to还需要加一个状态：收款方式暂时不支持了，需要更新放款（如果
  这个状态出现则不可以下单，跳弹窗再次强化告知，cta是去让他更改放款账号），这个状态要求通用，不用传参之前的收款方式"). New frames at the end of the
  Borrow row: `Borrow · order · account not supported` Light 566:31069 / Dark 566:31408 (x 20645) — under "Send money to" a `Notice wrap`
  (padding scale600 / scale0) with Notice Tone=Negative "We can’t send money to your current account anymore. Choose a new one to get
  your loan.", and the List row with Icon/wallet (no logo) "Choose where we send your money" · "Tap to choose an e-wallet or bank";
  `Borrow · sheet · account not supported` Light 566:31220 / Dark 566:31553 (x 21485) — the same page behind the scrim and the log out
  sheet's pattern: "Choose a new account first", "We can’t send your loan to your current account anymore. Choose another e-wallet or
  bank account to continue.", Change account / Not now. Demo: Tune → Withdrawal account → No longer supported (`payout=unsupported`,
  `D.payoutUnsupported`); Get opens the `payout` sheet instead of ordering; Change account opens Withdrawal method with nothing prefilled;
  saving a new account clears the state. (7849c8e)
- **2026-11-21 · Promo ticker corners** (owner: "promo ticker box 逐帧检查，现在边角有bug"). Checked frame by frame: mid-slide, each line kept
  its own rounded corners, so white notches showed where two lines met. Figma `Promo ticker` 561:31374: the two inner Promo tags now
  radius0, the box carries the fill (background accent light) and the round corners. Demo `.cs-ticker`: inner lines square, the box is
  the only rounded, clipping layer (`overflow: clip` so focus or code can't scroll it, plus `clip-path` for round corners on a moving
  layer in WebKit) and carries the background. (9c9a3eb)
- **2026-11-21 · Borrow perks become one scrolling box** (owner: "这两个做成滚动的放一起，默认pay on time第一个。然后要固定高度，防止滚动后
  下面内容抖动，高度固定上下居中对齐" · picked 2 lines, 48 px). New component `Promo ticker` 561:31374 (Components page, right of Promo tag):
  fixed height scale1200 (48), clips, radius as Promo tag, two Promo tag instances each at scale1200 with their content centred — "Pay on
  time to borrow a bigger amount next time." (hand-coins) first, then "Settle early and we waive 100% of the final payment’s interest &
  fees." (both shortened to fit 2 lines at 328); description carries the motion (3.5 s, 0.4 s slide up, loops, reduced motion swaps).
  In all 26 Borrow frames the Perks frame now holds one Promo ticker instead of the two tags. Demo: `CS.PromoTicker` (replaces
  `CS.PromoList`), `.cs-ticker` in cs-ui.css (`--space-1200`, transform only), gallery entry. (9ec9f3e)
- **2026-11-21 · Borrow order details: same rows for every term, 180-day loans, Loan amount, perks** (owner: "order detail，不要daily fee
  以及every 15 days这一列。loan term改成180 days · enjoy a 100% waiver 这个卡片也显示在order details上面。还需要加一个类似· You will get a
  bigger amount after your repayment的元素" · "total payment改成total apply amount之类的…只要订单申请金额" · "不论多少term order detail里的字段
  都是一样的"; picked: all terms 180 days). All 26 Borrow frames with order details (Light 318:27852 … 318:30280, Dark 318:30644 …
  318:33066: order, 6 / 8 payments, temporary credit, agreement nudge and the 8 sheet states): Daily fee and Every 15 days rows removed;
  Loan term "180 days"; Final payment · May 11, 2027 · ₱160.00 shown on every term (the 6 / 8 frames' hidden row turned on); the foot
  "Total payment ₱11,200.00" → "Loan amount ₱10,000.00"; the waiver footer strip (Note) removed; new frame `Perks` in each sheet above
  Order details (padding scale600 / scale0, gap scale300) with two `Promo tag` 103:11041 instances: "Enjoy a 100% waiver on the final
  payment’s interest & fees when you settle early." (percent) and "Pay on time and you can borrow a bigger amount next time."
  (Icon/hand-coins 4:258). Payment schedule sheets: 3 payments 318:29103 / 318:31889 intro "day 180", Final · May 11, 2027; 8 payments
  318:29368 / 318:32154 intro "8 payments every 15 days, then a small final payment on day 180.", rows ₱1,237.50 (interest ₱154.00 was
  ₱192.50, fee ₱38.50 was ₱48.13) and a new Final row 560:30945 / 560:30963 (₱100.00, ₱48.00 / ₱60.00, ₱12.00 / ₱15.00). Elsewhere 91 → 180:
  Borrow submit sending, status reviewing / failed / sending again, KYC estimate (Final payment · May 16, 2027, Daily fee ₱7.08) and
  System · loading (Daily fee ₱6.67, Final May 11, 2027), the Loan Agreement text, the parked Loan history page (12 "180 days" rows).
  Demo: `D.TERM_DAYS` 180, every term gets the final payment (`D.planFor`), Borrow rows / Loan amount / `CS.PromoList` (new component,
  gallery entry), schedule intro from the model, 180 in estimate, loan details, FAQ; PRODUCT / CLAUDE / API updated. (a8e3861)
- **2026-11-21 · Withdrawal method: Account number placeholder** (owner: "withdrawal method 里accout number没有placeholder copy").
  New frame `Borrow · method · bank · empty` (Light 555:30665 / Dark 555:30745, end of the Borrow row, x 19805; copy of the bank frame):
  Bank name and Account number in the Text field's Empty state, placeholders "Select" and "10–16 digits", no helper. Demo: the Account
  number field gets `placeholder: '10–16 digits'`. Same commit: **the Security Bank and PSBank logos did not load** (owner: "choose your
  bank里的security bankicon加载失败") — demo only: both SVGs had a stray `<!DOCTYPE>` inside the `<svg>`, which is invalid XML, so the
  browser refused the image; the line is removed (every other logo, icon and art file parses). (be389ee)
- **2026-11-21 · Contact us: WhatsApp in black-and-white outline** (owner: "contact us 里的whatsapp logo要用黑白的" · "黑白勾边logo").
  Figma `Icon/whatsapp` 191:349 (was a placeholder showing message-circle, unused): now the WhatsApp bubble with its tail and the handset,
  2 px outlines (Union 553:30682, contentPrimary — white in Dark), drawn after the Tabler brand-whatsapp outline (MIT). Swapped into the
  WhatsApp rows of Contact us 61:6140 / 209:17870 in place of the green `Logo/WhatsApp` 538:31242 (kept, now unused). Demo:
  `icons/whatsapp.svg` replaced with that outline; the row uses the icon (no `logo`). (db13ace)
- **2026-11-21 · Loading: content-shaped skeletons with a sweep, 14 places** (owner: "把其他页面也补齐，比如弹窗加载列表、各种二级页面" ·
  "目前的太粗糙了"; picked the sweep and all 14). Figma, Components page: `Skeleton/Bar` set 546:29996 (12 / 14 / 16 / 20 / 28),
  `Skeleton/Circle` 546:30002 (20 / 24 / 32 / 40 / 48), `Skeleton/Block` 546:30005 (radius300 / 400), `Skeleton/Payment row` 546:30006;
  all backgroundTertiary, sizes bound; descriptions carry the sweep (1.4 s) and the reduced-motion breathing. Old `Skeleton row` 99:10799
  marked SUPERSEDED (kept; the old "Payment · loading" 99:10805 still uses it). New variable `scale550` = 14 (546:29990) → code
  `--space-550`. Loading frames, Light / Dark, each next to its source (only the data swapped; static words, cards, tabs, bottom bar real,
  button disabled): Home 551:30192 / 551:32799 (generic: header label, section title and card labels are bars, no "For you"), Account
  548:29801 / 551:32377, Pay list 547:29728 / 551:32265, Inbox 548:29652 / 551:32290, Message 548:29748 / 551:32344, Loan details
  551:30076 / 551:32750, Loan record 551:32085 / 551:33422 (Parked page), FAQs 549:29881 / 551:32478, FAQ article 549:30027 / 551:32534,
  Chat 549:30119 / 551:32587, Legal 548:29909 / 551:32441, Manage 548:29874 / 551:32422, Choose how to pay 550:30317 / 551:32609, Pay (QR)
  550:30778 / 551:32720. To fit, sections 125:8301 / 209:19089 widened to 9200 and 540:31303 / 540:31304 to 11520; nothing else moved.
  Demo: `shared/cs-ui/skeleton.js` (`CS.Sk` … `CS.SkQRCard`), the same 14 places, Tune → Network → Stuck loading (`net=hold`), a Loading
  state on each Dev Mode page. (fa0133a)

### Pushed 2026-11-20 · CashSaya 063b61b … f8d5794

- **2026-11-20 · Follow us: a white card, links split by vertical lines** (owner: "account页follow us用白卡包裹，纵向分割线分割"). Figma
  component `Follow us` 538:31680: fill backgroundPrimary, radius400, padding scale600 top and bottom; Row centred, two `Divider` rectangles
  542:29690 / 542:29691 (1 × scale900, borderOpaque, as in the Stat card); circles 538:31684 / 538:31698 / 538:31712 now backgroundSecondary
  (white on white would vanish). The four instances (Account logged in 49:3300 / 209:17003, guest 49:3091 / 209:16977) follow; logged-in
  frames now 992, guest 800. Demo: `CS.FollowUs` the same (132 high, as Figma). (063b61b)

### Pushed 2026-11-20 · CashSaya 367ba73 … c1a9afc

- **2026-11-20 · Account: Follow us above Log out; Log out a white block** (owner: "follow us 放到account底部，在logout上方，只需要覆盖ins、
  Facebook和YouTube … logout需要用白底btn包裹", from PeraSure 9351:20428 without TikTok). Figma: new logos `Logo/Instagram` 538:31223,
  `Logo/Facebook` 538:31234, `Logo/YouTube` 538:31238 (28, scale850, own colours); new component `Follow us` 538:31680 (title Label/Small,
  3 items sharing the width: 48 white circle + logo + Label/XSmall name; all bound). Account · logged in 49:3300 / 209:17003: instances
  539:31213 / 539:31274 above Log out in Bottom (gap scale800); the Header spacer (68:6947 / 209:17005) was Fill in a hugging frame and hid
  Log out under the tab bar — now 32 bound to scale900, frames hug at 960. Guest 49:3091 / 209:16977: old 4 placeholder circles replaced
  (539:31312 / 539:31350). About 63:5588 / 209:17876: Follow us removed, only "© 2026 …" left (frame renamed Copyright). Log out 95:9734 was
  already the white block (its 52 height is the one unbound value, as before). Demo: `CS.FollowUs` + `CS.CardButton`, logos in
  assets/logos; About has no Follow us. (367ba73)
- **2026-11-20 · SEC registration: no shield** (owner: "删掉顶部的盾牌icon。figma没有同步更新么，和demo一样"). Figma 63:5753 / 209:17907: the
  Badge frame with the shield (191:273 / 209:17911) deleted. Demo: PageHead without the icon. (367ba73)
- **2026-11-20 · Contact us: the WhatsApp logo** (owner). Figma: new `Logo/WhatsApp` 538:31242 (24, scale800, green and white), swapped
  into the WhatsApp row 61:6140 / 209:17870. Demo: the row shows the logo at icon size (`CS.ListRow` `logoSize: 24`). (367ba73)
- **2026-11-20 · Loan history parked** (owner: "新开一个page挪到里面，这个功能不一定上，但是要保留，demo里默认关掉，放到tune里可以随时开启").
  Figma: new page 540:31301 "Parked · Loan history (may not ship)" after the Coupons page, note 540:31302, sections Light 540:31303 / Dark
  540:31304; moved intact (Light / Dark): history 61:5035 / 209:17656, empty 61:5197 / 209:17676, all statuses 84:8637 / 209:18747, record
  61:5232 / 209:17686, paid off 84:8739 / 209:18767, sending 84:8854 / 209:18800, overdue 185:5883 / 209:20471, cancelled 185:6001 /
  209:20508, not approved 185:6105 / 209:20541, cancel 61:5384 / 209:17723, no reason 61:5576 / 209:17758, return loan 81:7430 / 209:18500,
  cancelled result 185:4740 / 209:20427. Left in Full flow: empty slots where they were, the old "History" quick action in the Home backup
  sections. Demo: Tune → Loan history (default Off, `?history=on`); off, nothing links to it. (367ba73)
- **2026-11-20 · Home: transfer failed → method changed → "Sending again"** (owner). Figma "A · Home · approved · sending again" 185:4843 /
  209:19430, card 185:4957 / 209:19441: badge "Sending again", meta "Method changed · sending to Maya ••• 4057". Demo: saving a new method
  after a failed transfer turns the loan into sending again to that account (Home card, Loan details, Tune → Loan). (367ba73)
- **2026-11-20 · Home pay card → Pay tab; Pay now → Choose how to pay** (owner, about 125:8484 / 125:8483). No visual change in Figma. Demo:
  the card and the "Your loan" arrow open the Pay tab; Pay now opens `pay-methods` for the amount shown, then the pay page. (367ba73)
- **2026-11-20 · Inbox: Unread / Read tabs stay still on a bounce** (owner). No Figma change. Demo: the tabs sit in the page top. (367ba73)

### Pushed 2026-11-20 · CashSaya f9fe93e … 8dba4e3

- **2026-11-20 · Log in → "No longer have access to your number?" opens the change-number flow** (owner: "需要加一个下划线，然后走如图所示的
  流程，直接复用当前cashsaya的组件"). Figma: the link is already underlined in all six Log in frames (43:1143, 43:1197, 43:1247, 209:16178,
  209:16193, 209:16208); the flow is the existing Phone frames (60:4635 previous number · 60:4757 selfie · 84:8513 / 60:4794 face camera ·
  60:4684 new number · 186:38 code) — nothing new to draw. Demo: the link is underlined and goes to phone-old with from=login instead of
  Contact us; from is carried through selfie and face check; a correct code then goes back to Log in with the new number filled in and a
  toast. From Account it still ends on Manage account. Checked: the whole path, ending on Log in with "928 555 1234".
- **2026-11-20 · Home: a pull on the white sheet moves only the sheet again** (owner: "主页按住白色区域的时候还是只滑动白色区域这个规则用原先的").
  Only a pull that starts on the black top moves Art and Content (until the sheet is back at rest). Checked: sheet pull 68 px / content 0;
  top pull 68 / 68; both back to 0.
- **2026-11-20 · Section header hugs its text, min 36** (owner: "figma这边我改掉了，原先是fix height，demo里的感觉是对的", 322:23968). The demo was
  right: `.cs-secthead` is min-height scale950 (36) and grows with a subtitle (title 28 + subtitle 20 = 48). Figma's Section header 26:136
  had both variants fixed at 36, so every instance with "Show subtitle" on clipped the subtitle unless it was resized by hand. Fixed in the
  component: Action=On 26:122 / Action=Off 26:132 hug vertically with min height bound to scale950; the three other clipped instances (2 loans,
  322:24093 / 322:24325 / 322:24450) reset to hug. Full flow now: 306 without subtitle at 36, 4 with subtitle at 48. Demo unchanged.
- **2026-11-20 · Notice icons as in Figma** (owner: "demo里的icon用错了", 125:8691). The demo's Notice borrowed the Info card's icons, so the
  neutral notices ("Questions about the pause / your application / this decision?", "Still need help?") showed a shield and the negative ones
  (scam warning, late fee, code not sent) a circle-x. Figma's Notice 34:310: neutral and info = info, negative and warning = triangle-alert,
  brand = percent, positive = circle-check. Demo: CS.Notice has its own icon map; the Info card keeps its own (shield-check / circle-x).
- **2026-11-20 · Swipe logic checked for conflicts** (owner: "检查一下滑动相关交互逻辑有没有矛盾的地方"). No Figma change. Fixed in the demo:
  (1) the Borrow page's black top holds the amount slider: a slider drag that drifted down also pulled the top and the sheet — the top's pull
  now never starts on a slider or an input, nor on a mostly sideways drag; (2) pulling the top while the sheet was springing back made it jump
  to rest — it now starts from where the sheet is; (3) the Home / Borrow sheet now leaves mostly sideways drags alone, like the other sheets;
  (4) a button pressed at the start of a drag (sheet, top, pager) stayed shrunk until the finger lifted, and with a mouse the drag also
  clicked it at the end — new CS.gesture() lets go of the press and drops that click. Checked: slider drag 0 px sheet move, pull 67 px and
  back, sideways 0 px.
- **2026-11-20 · Home's black top can be pulled** (owner: "按住主页的黑色区域可以过度滑动但是仅限Art和Content"). No Figma change (motion only).
  Demo: CS.HomeStage — at rest a drag down on the black top pulls the sheet down with the same give as pulling the sheet, and the top's Art
  and Content move down with it by the same amount (one transform each); the App bar (logo, bell / back) stays; let go → springs back. A drag
  up there does nothing; a tap still taps (a click that ends a pull is dropped). Pulling the sheet itself now moves Art and Content too. Also
  on the Borrow page (HomeOrderHeader). Checked: a 200 px pull moves the content and the sheet 67 px, the bar 0, back to rest after.
- **2026-11-20 · The sending card keeps its distance to the bottom** (owner: "这部分需要固定和底部距离的", node 46:2146). Figma: Borrow · submit
  · sending 46:2132 / 209:16552 and Payment · result · processing 185:4643 / 209:20388 — frames fixed 800 (Borrow was 710, hugging), Header
  spacer fixed 88, Body fills with space between: the art at the top, the Card wrap at the bottom, 12 (scale500) above the gesture bar (Borrow)
  or the Footer with the button (Payment). Demo: `.cs-pinbottom` (art top, card bottom, padding-bottom scale500, + the safe area with no bottom
  bar) on borrow-submitting and the pay-result wait state. Checked: 390 × 844 card 12 from the bottom / the bar; 360 × 640 they stack and scroll.

### Pushed 2026-11-20 · CashSaya 1ac7453 … 4b16884

- **2026-11-20 · Payment confirming looks like Borrow sending** (owner: "还款等待用同样的样式", pointing at Borrow · submit · sending 46:2132).
  Figma: Payment · result · processing 185:4643 (Light) / 209:20388 (Dark) — page fill background/backgroundPromo (as 46:2132), the Body is
  the Borrow sending Body (Art/Submitting 320, Card wrap + Card) with "We’re confirming your payment", rows "₱1,840.00 via GCash" (banknote)
  and "Usually takes a few minutes" (Icon/clock), Progress steps, note "You can leave this page. We’ll text you when it’s done."; the third
  row (discount) removed; Body 600 (518:31222 / 518:31246); Footer with "Back to home" kept (you can leave this page). Received / failed
  unchanged. Demo: `pay-result` wait state uses CS.SubmittingCard on a promo page, steps 1 → 2 → 3 while checking, 4 just before
  "Payment received"; `pay` passes the method name (`via`). Checked at 360 × 800: art and card at the same place as borrow-submitting.
- **2026-11-20 · Paged content follows the finger** (owner: "protect yourself from scams 左右滑动不要渐变动效，要直接跟手的滑动"). No Figma change
  (the three scam pages stay as they are; only the motion changed). Demo: CS.Pager is a horizontal scroller with scroll snap — the pages
  move under the finger and snap, Next scrolls to the next page (instant with reduced motion), a mouse drag works too; a sheet no longer
  takes a mostly sideways drag. Settled list in CLAUDE.md updated (replaces the 2026-11-18 crossfade).

### Pushed 2026-11-20 · CashSaya 84eb03d … 5a8b4e0

- **2026-11-20 · New tokens: component sizes and wheel fades** (owner: "Add tokens"). Figma: new collection **Size** (512:31593) with
  `sizeWheelColumn` 264 and `sizeCameraBottom` 118 (scope Width & height); **Opacity** gets `opacityWheelNear` 70 and `opacityWheelFar` 35
  (scope Opacity). Bound: Wheel column 459:30108 height; its rows Above / Below 2 (459:30109, 459:30117) and Above / Below 3 (511:32708,
  511:32710) opacity; Face camera bottom bars, Shutter row 463:30824 / 463:30945 and Actions 463:30855 / 463:30902, fixed at sizeCameraBottom
  with content at the top (paddings kept). The Review / Checking Actions bar was 112, now 118 like the demo, so the Body is 570 in every state.
  Demo: `figma-vars.json` gets the four values, `build-tokens.py` writes `--size-*` (rem) and kebab-case opacity names
  (`--opacity-wheel-near` / `--opacity-wheel-far`); cs-ui.css uses them for the wheel height, the drum / fade keyframes and the face camera
  bottom (was a calc of the same 118), and `--opacity-disabled` for the disabled circle button (was a raw 0.4). tokens/README lists the new
  collection. Checked at 375 × 812: bar 118 in Take and Review, oval at the same place, wheel 264.
- **2026-11-20 · Figma brought in line with the owner's settled decisions** (owner: "我和你直接校验的则是定下来的，demo和figma都要改的").
  Figma only; the demo already had these. **Native nav bar** 66:2: Back in a Leading slot 511:31121 and an empty Trailing slot 511:31122 (64 ×
  24, scale1600 × scale800), title centred / Fill; gap scale0 (all 216 instances had a scale600 override, re-bound), height scale1400,
  bottom stroke border100. **Date sheets** 58:4173 / 209:17222: the Calendar frame (461:30458 / 461:30605) hugs with scale700 top / bottom
  padding and centred content, 264 tall. Date, month (87:9026 / 209:18896) and year (461:30765 / 461:31005) sheets all 600 tall, bottoms on the
  screen bottom. **Wheel column** 459:30108: 264 tall, clipped, new half rows Above 3 511:32708 / Below 3 511:32710, fade 1 / 0.7 / 0.35;
  Wheel picker variants hug to 264, band centred. ID camera and Face camera already matched. (The open token question was answered the same day: see "New tokens" above.)
- **2026-11-19 · Calendar centring restored** (owner: "我和你校对过的东西没有因为figma这个改变覆盖吧"). The layout fix (da7a764) had pinned the
  weekday row to the top and centred only the dates, undoing the owner's "su mo … 29 30 这个container居中显示"; the weekday row and the dates
  centre together again (6-week box, 264). Everything else the owner decided was checked and is untouched. CLAUDE.md now lists the owner
  decisions that differ from Figma, so a Figma comparison never undoes them.

### Pushed 2026-11-19 · CashSaya 01a98ff … da7a764

- **2026-11-19 · Layout fixes from the full review** (owner: "Fix all"; review in reviews/layout-review-2026-11-19.md, 126 rows). Demo only;
  every page re-measured at 360 against Figma (within 1 px), 143 Dev Mode states compared before / after, no console errors.
  Shared: `.cs-center` centres between the bars (sending, system pages, results, loan cancelled, borrow done, empty states); empty / result
  art sizes and 24 gaps (`Result.artSize`, `EmptyState.artSize`); `CS.Section` gap 0 = 0 and no title = none; StepBar 60, 4 under the nav,
  Paragraph/XSmall; PaymentRow 72 with no chevron; Steps discs 24 (+ `marker: 'bullet'`); ListLabel `space`; date picker weekday row fixed;
  city list 12 under the tabs; FAQ feedback block; chat composer; Account header; card stroke; article text content-primary (`quiet` for
  legal); OTP cells fill the width; AmountSlider `light` / `ends`; OrderDetails `plain`; typed AmountField; HomeOrderHeader `maxLabel`.
  Pages: second buttons Secondary (rating, log out, delete account, ID / camera / date sheets, Save to gallery); page titles Heading/Large;
  KYC fields 20 apart; phone-change titles and gaps; Pay tab title margin (43 px); Borrow without the "Up to ₱x" line (header 324); the
  enter-amount sheet as a big typed amount; promo on every term; "Use a different number" on SMS fail; wallet dividers; expired / paused Home
  show the loan card; OTP wrong-code / locked states; full-width Log in / Log out; message overdue note as text; help / FAQ / chat / delete
  account spacing; Pay / History / loan record / cancel spacing; loan estimate slider.
  Left: owner calls (nav title centred, permission hero, Contact row gap, selfie oval, tab label wrap, plain-row divider inset, the Borrow
  nudge state still to draw in Figma); the overdue Pay row wraps at 360 only because the sample amount ₱1,886.00 is wider than Figma's.
- **2026-11-19 · About, SEC, BIR, legal pages match Figma** (owner: "about cashsaya里面间距和figma不一样"). Demo only, within 1 px at 360.
  About: name + version left-aligned (no logo mark), one 16-gap stack, section rows 72 apart, Follow us left-aligned. SEC: 24 padding, small
  PageHead (Heading/Small + Paragraph/Small), the green-light badge (the token name was wrong, it fell back to grey), numbers in one outlined
  box (`CS.CopyRows`). BIR: a 208 grey box with a 160 picture, 16 padding / 20 gaps. Legal: 16 between lines. Article gets a `gap` prop
  (Help article heading → text 8 → 12, as Figma 61:5993). Files: screens-more.js, cards.js, cs-ui.css, gallery.js. Left: SEC title fits one
  line in the browser (Figma wraps it); every NavBar centres its title while Figma's Native nav bar (66:2) left-aligns it at x 56 (owner).
- **2026-11-19 · Lists bounce too, sheets included** (owner: "借款页列表是可以过度滑动的" / "只要是有列表的都可以" / "包括弹窗里的列表之类的").
  Demo only. The same 1 px float + `overscroll-behavior: contain` on the open Home / Borrow sheet list, sheet bodies (pickers, ID type,
  schedule, banks, log out …), the city picker list and the pay-methods list; short ones too, sheet heights unchanged. Gestures kept: at rest
  the Home sheet still rises on a drag; at the top of a list a drag down still moves / closes the sheet ("top" allows that 1 px; HomeStage
  puts it back to 0 when a close drag starts). Still: the date sheet, the wheel, the side rail, horizontal rails, cameras, splash. CLAUDE.md →
  "Pages and lists bounce".

### Pushed 2026-11-19 · CashSaya 30fc38a … 434b7e2

- **2026-11-19 · Every page can be pulled past its ends** (owner: "所有页面都可以过度滑动，除非有特别备注交互的比如home页"). Demo only.
  Short pages bounce / stretch too: `.cs-scroll::before` is a zero-width float 1 px taller than the scroller, so it can always scroll and the
  content doesn't move. `CS.Page({ still: true })` opts out: Home and Borrow (their own sheet gesture), the ID and face cameras, the splash.
  Sheets keep their drag; the date wheel keeps no bounce (its mask). CLAUDE.md → "Pages bounce".
  The cameras, face check, splash, Home and Borrow pages are fully still (`.cs-scroll--still`: overflow hidden, overscroll none).
- **2026-11-19 · Date wheel turns and masks; calendar height fixed** (owner: "日期选择文字没变形了？遮罩和还款方式选择一样" /
  "日历弹窗高度不要变化"). Demo only. The month / year wheel is a drum: rows tilt back, shrink and fade away from the centre (CSS
  scroll-driven animations, no JS per frame; flat rows where unsupported or with reduced motion). The centre band is a clipped window with a
  copy of the list in the selected style that moves with the scroll, so a row crossing the band edge is dark inside and grey outside (the
  MaskTrack idea). The grid always draws 6 week rows and the wheel is as tall as the grid, so the sheet never changes height. Differs from
  Figma: the wheel shows 5 rows plus a fading half row top and bottom (Figma: 5 rows). Not yet felt on a low-end phone (about 180 animated
  rows in the year wheel).
  Fix (owner: "滑动到底部后继续滑动，小字26、27可以看到"): no rubber band at the wheel's ends (`overscroll-behavior: none`), and the grey
  base row under the band is invisible, so the selected row never shows its grey copy.
  Then (owner: "su mo … 29 30 这个container居中显示"): the grid draws only the weeks the month needs and centres the weekday row + days in a
  box six weeks tall (24 + 6 × 40), so a 5-week month sits in the middle and the sheet still keeps one height.
  Fix (owner: "快速滑动的时候，停止后选中日期不在正中间"): the tilt moved off the scroll-snap rows onto an inner span (Chrome snapped to the
  tilted, smaller box, 8 px off); scroll anchoring off on the list; the row height read in exact px. Every stop now lands with the row centred.
- **2026-11-19 · Bigger ID frame and face oval, smaller camera text** (owner: "拍id的页面方块太小了，文字太大了" / "活体识别的椭圆太小了").
  Figma: **ID camera** 461:30436 (Front / Back / Passport): ID frame 216×344 → 284×450 (ID-1 ratio), title Heading/Small → Label/Large,
  instruction Paragraph/Medium → Paragraph/Small on one line, 8 (scale300) from the frame. **Face camera** 463:30950 (all 4 states): oval
  248×320 → 296×384. Demo: `CS.CameraView` text classes and `.cs-camera*` sizes (frame 28.125 × 17.75 rem, oval 18.5 × 24 rem); checked at
  360 / 390 / 430 with nothing overlapping.
  Second pass (owner: "frontside of id字太大了。框依旧太小，固定常规id卡的比例放大"): title Label/Small with a 16 icon (scale600), instruction
  Paragraph/XSmall, both in ONE turned column on the reading side (two lines), so the frame gets the rest: 304×482 at 360 (ID ratio 1:1.585;
  two columns would give 300), centred between × and the shutter. Figma ID camera 461:30436, all 3 variants (new column frames 483:31121 /
  31122 / 31123). Demo: the frame is sized from the free width and height (container units), so it grows on wider phones: 334×529 at 390,
  374×593 at 430; without container units it stays at the 360 size.
  Third pass (owner: "蓝色用品牌色，依旧是一上一下，font side of your id稍微大一点" / "活体识别椭圆位置不可以变化"): two columns again (title
  on the top side, instruction on the bottom side when held sideways); title Label/Medium with a 20 icon (scale700) in content/contentBrand
  (yellow on the pinned Dark mode); frame 296×469 at 360 (326×517 at 390, 366×580 at 430); the one-column frames 483:31121–31123 deleted.
  Face camera: the oval no longer moves between Take / Review / Checking / Failed — bodies top-aligned with scale1600 above the oval, the hint
  a fixed 2-line slot (scale1000), Figma oval at x 32 · y 152 in all four; demo: hint slot fixed and the pills held to the shutter row's
  height (oval at y 145 at 360 in every state, also on the failed path and the phone face check).
  Rounder oval (owner: "椭圆太扁了，再圆一点，高度不用变了"): 296×384 → 320×384 (about 1:1.2), same top, x 20 at 360 (Figma Face camera, all
  4 states); demo `.cs-camera__oval` 20 × 24 rem.

### Pushed 2026-11-19 · CashSaya 68ef114 … b84a441 · devmode-platform 7a7c71c, a2691a3

- **2026-11-19 · Demo bugs found while writing the handoff** (demo only): a passing ID check no longer replaces the chosen ID type with
  the sample's (`fromId()`); ID Next and Submit application run once on a double tap (`useOnce()`, button disabled while waiting); camera
  access asks again after "Not now"; Submitting / Submitted / Loan details show the chosen term and withdrawal account (APP.S.order.term /
  .method; Save on Withdrawal method updates the Borrow row); e-wallet error "Enter the 10-digit number, starting with 9." (+ placeholder);
  trusted contact example "917 123 4567"; Change phone shows the typed number and "Resend in 0:59" counts down. From the full re-test: the face
  camera no longer stays on "Checking…" when you come back from the next step; the loan just applied for shows the ordered amount on Home
  and Loan details; your own chat messages sit on the right again; Borrow → Done keeps the address settings (Tune stays hidden). Still from
  data.js: the "GCash" on Home's failed-transfer card.
- **2026-11-19 · Handoff package** (owner: design-engineer handoff standard): Dev Mode pages get a Handoff panel (devmode-platform 7a7c71c,
  a2691a3: purpose, entry, exits, rules, states, data, edge, content, a11y, motion, boundary, accept, deviation, questions; MCP get_page
  returns it) and 30 pages are written (pay, applying, phone change, borrow) in devmode/data/pages.js → HANDOFF. New: API.md, README.md
  (developer entry), CHANGELOG.md, docs/qa (acceptance, devices), docs/decisions (0001–0014), shared/cs-ui/README.md, tokens/README.md;
  `@handoff` headers on every code file and 68 `MOCK(...)` markers (tools/list-mocks.py).
- **2026-11-19 · Synced to the demo** (owner: "Sync the demo") — the four entries below. Demo choices not in Figma: the date stepper's arrows
  grey out at min / max; the month wheel loops only when the whole year can be picked (Next payday lists only the months in range); the
  calendar grid shows 5 or 6 week rows as the month needs, so the sheet height changes a little. The ID camera has no photo-check step
  (KYC · camera · preview 186:1036 is unused now); the selfie tips sheet has no entry point (open question). Known: at the top of the year
  wheel a downward drag moves the sheet (shared sheet drag in layout.js); the Upload tile draws its tick on the left, Figma on the right.
- **2026-11-19 · Verify your identity: photos follow the ID type** (owner: "未选择的时候不会显示front or back side拍照提示。而且会根据不同证件
  类别区分只要提交一个还是两个"). Figma, Light / Dark: **KYC · ID** 59:4081 / 209:17378: no photo tiles until an ID type is chosen (Sides
  hidden; Next disabled). New **KYC · ID · chosen** 476:30521 / 476:30729 (PhilSys, Front side + Back side empty, Next disabled), **KYC · ID ·
  passport** 476:30600 / 476:30802 (Passport: one full-width tile "Photo page", Next disabled), **KYC · ID · passport · added** 476:30668 /
  476:30870 (tile filled, Next on). **KYC · ID · added** 59:4161 / 209:17395 unchanged (two sides filled). **ID camera** 461:30436 gets
  **Side=Passport** 476:31306 ("Photo page of your passport", "Open your passport to the photo page and fit the whole page in the box.").
  Demo (kyc-id in screens-apply.js): hide the tiles while `idType` is empty; Passport needs one photo ("Photo page", camera side
  `passport`), every other type (PhilSys, UMID, Driver's License, SSS, PRC, Postal, Voter's, TIN) needs front + back; Next is on when the
  needed photos are in; changing the ID type clears the photos; CameraView side `passport`; Dev Mode states for kyc-id (empty, chosen,
  passport, passport added, added).
- **2026-11-19 · Date picker: calendar with month / year steppers** (owner: "日历选择是这个样式，改成cashsaya风格"; supersedes the
  3-column wheel tried earlier the same day). New components on Components: **Calendar day** `461:30266` (State Default / Selected /
  Disabled / Empty, text prop Day; 40 high, selected = 36 Brand circle), **Date stepper** `461:30267` ("‹ December ›  ‹ 2026 ›": plain
  24 chevrons in contentPrimary, no circle (owner: "不需要用圆形包住，站位太大了"); the month half and the year half split the width equally
  (owner: "这两个宽度要平分container"), 16 (scale600) between them; values Label/Large, centred and filling between the arrows so the arrows
  don't move; text props Month / Year), **Wheel picker** set `459:30178`
  (Columns=1 `461:30342` / 2 / 3, built from **Wheel column** `459:30108`: two rows above and below in contentTertiary, the selected row on a
  backgroundSecondary band). Sheets: **KYC · sheet · date** 58:4173 / 209:17222 = Date stepper + weekday row (Label/XSmall, contentTertiary)
  + week rows of Calendar day (December 2026, 15 selected); **KYC · sheet · date · month** 87:9026 / 209:18896 = Date stepper + one-column
  month wheel; new **KYC · sheet · date · year** 461:30765 / 461:31005 = Date stepper + one-column year wheel. Header ("Select date") and
  Confirm / Cancel unchanged. Demo: in `CS.Calendar` (apply.js) use the stepper row (‹ › on both month and year; tapping the month or year
  name opens its one-column wheel, Confirm / Cancel close it back to the grid), weekday row and day cells as above; gallery states
  Calendar / Month wheel / Year wheel; Dev Mode states for the date sheet.
- **2026-11-19 · ID camera + liveness camera redesign** (owner: ID camera like the reference, phone held sideways / "活体识别用这种的").
  New components (Components, x 3400), all pinned to the Dark colour mode: **Shutter** 461:30366; **ID camera** 461:30436 (Side=Front
  461:30368 / Back 461:30402: black screen, close button top right (Circle button Filled 48, Icon/x), 216×344 white ID frame (radius 12, 2 px),
  "Front side of your ID" / "Back side of your ID" (Heading/Small, accent, id-card icon) and the two-line instruction turned 90° clockwise,
  shutter at the bottom); **Face camera** 463:30950 (State=Take 463:30802 / Review 463:30829 / Checking 463:30876 / Failed 463:30923: back +
  centred "Confirm your identity" top bar, 248×320 oval, hint under it; Take = shutter, Review = "Take again" (Pill Secondary) + "Next" (Pill
  Primary), Checking = both disabled + "Checking your photo…", Failed = red oval and hint). Screens now hold one instance each (Light /
  Dark): KYC · camera 59:4437 / 209:17442 (Front), new KYC · camera · back 461:31242 / 461:31305, KYC · selfie 59:4710 / 209:17523 (Take), new
  KYC · selfie · review 463:30975 / 463:31191, selfie · uploading 59:4797 / 209:17541 (Checking), selfie · failed 59:4893 / 209:17559, Phone ·
  face check 60:4794 / 209:17641 (Review) + live 84:8513 / 209:18733 + failed 186:96 / 209:20616. The KYC selfie step bar, tips chips and
  bottom bar went with the old layout; Selfie viewfinder 57:374 (Phone · selfie, selfie tips sheet) and KYC · camera · preview 186:1036 are
  unchanged. Demo: `CS.CameraView` (apply.js) gets the ID layout (front → shutter → back) and a face mode (Take → Review: Take again / Next →
  Checking → Failed), both dark in Light theme too; gallery states for each; Dev Mode states for the camera and selfie pages.
- **2026-11-19 · Placeholder copy** (owner: "优化整个app的placeholder文案，禁止用xxxx"). Figma, Light and Dark (4 component defaults, 18
  nodes per theme): mobile "9XX XXX XXXX" → "917 123 4567"; Company / organization "Company name" → "e.g. Concentrix"; home address
  "Building, street, barangay" → "e.g. 12 Mabini St., San Roque" (the work address keeps its hint); manual ID number "e.g. 1234-5678-9012"
  → "As shown on your ID"; Text area default "Write here" → "Type your reason"; Payment no. "PH0000351234567" → "PH7253351234567"; Select
  helper default "Helper text" → "Pick the closest match"; Sheet header Title default "Title" → "Job type". Demo: change the same strings in
  app/*.js, shared/cs-ui and gallery.js. Still in Figma: the forms behind KYC · sheet · city* / date* say "Company name" (change them too).
  Waiting for real data (not made up): legal entity text ([Company name], [Address], SEC CS0000000000, BIR numbers) and the Help contacts
  ((02) 8000 0000, 0900 000 0000, help@[domain]).

- **2026-11-19 · Applying: a field leaves its error as soon as it's fixed** (owner: "填资先出现error态然后填完没有正确回到filled状态").
  Demo only. Basic information (email, job type, income) and Check the details (ID number, date of birth) kept the error from the last
  Next until Next was pressed again; now an error shows only while the field still holds the value that failed (`useErrs()` in
  screens-apply.js), so typing or picking brings it straight back to Filled. Next checks again. (Trusted contact and the phone-change pages
  already cleared on typing.)

- **2026-11-19 · List row grows with its content** (owner: "改吧"). Figma **List row** `26:94` (all 12 variants): height was fixed at 56
  (scale1400), so a row with a subtitle squeezed its 12 padding to 6; now it hugs with a minimum height of 56 (minHeight → scale1400). A row
  with a subtitle is 68, with a two-line subtitle 88. Every instance follows (586 on Full flow, no overrides, no parent overflows): 69 frames
  change height, Light + Dark — Home guest / new (Why CashSaya), Borrow order + its 8 sheets, Borrow method · wallet (+ error), Payment · pay ·
  app / return loan, pay methods · unavailable, Loans · history (+ all statuses), Help FAQs / search / contact, Settings · manage account /
  phone updated / account deleted, Auth · permission, KYC · sheet · selfie tips / city · search, System · loading, 07 Components, 5 backups.
  Demo: none — `.cs-row` already has min-height space-1400 and grows.
- **2026-11-19 · Home spacing matches Figma** (owner: "主页和figma间距不一致，检查"). Demo only; checked every Home A state against
  125:8301 at 360 wide (sheet tops now equal Figma in all 13 states). Sheet: handle 8 from the top and content at 20 (was 10 / 28;
  `.cs-hstage__grab` 20 high, handle at the top; the Borrow page shares this sheet and its Figma is 8 / 20 too, so it now matches as well). Ratings and reviews: header → summary → posts 16 (was 12). Why CashSaya: header → rows 0
  (was 8). For you: header → banner 12 under a loan, 8 when declined (was 8 / 8). Status tops without a CTA (review, declined, hold) no longer
  draw the 8 spacer meant for the CTA (they were 16 too tall). Copy taken from Figma: new-user body "…won't affect your credit.", the first
  review "…shown before I confirmed.", declined "…but our team can help with questions.", hold "…You can still pay as usual." Files:
  cs-ui.css (grab, `.cs-gap-0`), home.js (HomeHeader spacer, HomeStage fit), screens-home.js, data.js.

- **2026-11-19 · Sheets: no scrim below a sheet pulled up** (owner: "弹窗往上拉动的时候底下会漏出scrim底图"). Demo only. Pulling a sheet up
  now stops at 96 (6 rem, with the same 0.2 resistance), and `.cs-sheet` carries a backgroundPrimary block below its bottom edge
  (`box-shadow: 0 var(--space-2400) 0 0 var(--bg-primary)`), so the screen bottom stays the sheet's colour. layout.js `SheetPanel`, cs-ui.css.

- **2026-11-19 · Motion performance pass** (owner: "audit all motion for performance — most phones in the Philippines are slow, no
  wasteful implementations"). Demo only; same look and timings. Full report: `reviews/audit-as-perf-eng.md`. Page slide, sheet open /
  close and toasts now animate `transform` strings (run by the browser, not JS each frame), with `will-change` only while moving; pages
  below the second stay mounted (no unseen exit, no remount on back); sheet drag measures once; Borrow slider moves by transforms and only
  the Borrow page re-renders while dragging (app state on release); press feedback is one document listener + a Web Animation (no Motion
  per button); `CS.Rise` and the spinner are CSS keyframes; Tabs underline is one CSS-moved bar and Motion loads `domAnimation`; tab
  crossfade without popLayout; pay-methods scroll spy cached + once per frame; skeleton pulses per row; reduced motion respected
  (MotionConfig + CSS). Bug fixed on the way: the email suggestions dropdown had an invalid shadow (now Elevation/floating).
  CLAUDE.md → "Motion must be cheap" rule.

- **2026-11-19 · Applying: "Your loan estimate" is a switch, off by default** (owner). Demo only (the Figma screen 58:3453 stays): Tune →
  "Loan estimate before applying" Off (default) | On; Home's "Check your limit" opens step 1 (Basic information) when it is off, the
  estimate when on. Dev Mode still lists the estimate page.
- **2026-11-19 · Applying: the steps stay visible** (owner: "the Step 1 of 4 bar must always show"). Figma: in all 58 KYC frames (Light +
  Dark) "Steps" moved out of the scrolling Body into a **Step bar** under the nav bar (backgroundPrimary, 16 / 16 / 12 / 16), Body top padding
  → scale100 so the first field is still 16 below the label. Demo: new `CS.StepBar` (form.js, gallery entry) in the page top of the five step
  pages (outside the scroll; `stepTop()` in screens-apply.js), page bodies start 4 below it.
- **2026-11-19 · Tabs: two lines at most** (owner: "the place picker's tabs show the picked region / province — two lines max, then …").
  Figma Tab `26:143`: label max lines 2, truncation ending. Demo: `.cs-tab__label` (line-clamp 2), `.cs-tab` min-width 0; gallery state
  "Tabs · long names".
- **2026-11-19 · MaskTrack made light** (owner: "it drops frames — taps can be simple, keep the finger drag, cut the power use"). Demo only.
  The window is now a real element moved by `transform` only (the copy inside it by the opposite transform), so the compositor does the work
  — no clip-path string per frame, no repaint. A tap is a CSS transition (0.28 s, the MT ease; off with reduced motion), with no JS per
  frame; a drag writes one transform per animation frame (rAF) and never re-renders React; sizes come from offsets measured on mount, on a
  change and on resize. The window carries the fill and the radius (`.cs-rail__layer` / `.cs-seg__layer` / `.cs-bnav__layer`).

- **2026-11-19 · Opacity token** (owner: "make an opacity token"). New collection **Opacity** `VariableCollectionId:451:30108` with
  **opacityDisabled** `VariableID:451:30109` = 40 (Figma stores 0–100; scope Opacity). Bound to the 40 % layers of List row State=Disabled
  (logo in all six, plus the toggle and the radio).
  - Synced: `tokens/figma-vars.json` gets the collection; `tools/build-tokens.py` writes `--opacity-disabled: 0.4` (and DTCG
    `opacity.opacityDisabled` 0.4); cs-ui.css uses it instead of the temporary `--cs-off`.
- **2026-11-19 · List group header: title left, badge right** (owner: "Pay in app and Recommended: auto spacing, at the two ends").
  `441:29136` → space-between. Synced: `.cs-grouphead { justify-content: space-between }`.
- **2026-11-19 · Search under a sheet header: one spacing** (owner: "the search bar needs the same distance from the sheet header
  everywhere"). Rule: header → search **8** (scale300), search → content **12** (scale500). Applied to all 14 sheets with a header and a
  search (Light + Dark): banks, banks · no results, city ×3, pay methods, pay methods · unavailable — pay methods was 0 / 12, banks 8 / 8.
  - Synced: one style `.cs-sheet__search` (8 / page margin / 12) for the bank list, the place picker and Choose how to pay
    (`.cs-sheetfill__search` and the inline paddings removed).
- **2026-11-19 · Sliding selections as a mask, and the rail's box can be dragged** (owner: "tapping a category, its text suddenly
  disappears — check this code and similar effects; while the black box moves it should work like a mask, white inside, grey outside; the
  box can be held and moved"). Demo only (motion — Figma has the end states).
  - Cause: the tapped option turned white at once while the ink card (`layoutId`) was still sliding over from the old one — white on
    white. The same pattern was in the Bottom nav (Dark: the black icon on the dark bar before the yellow pill arrives); Segmented only
    jumped colour; Tabs (underline only) was fine.
  - New `CS.MaskTrack` (core.js): the options are drawn twice — the track in the unselected colours, and over it a copy in the selected
    colours on the selected fill, clipped (clip-path inset, rounded) to a box that springs (MT.LAYOUT) to the selected option; with `drag`,
    the box can be held (it keeps the sheet's drag out) and let go → it settles on the nearest available option. SideRail (drag),
    Segmented (drag) and BottomNav (the box is the icon pill) now use it.
- **2026-11-19 · Home "New, no application": App bar back on the dark hero** (owner: "the App bar wrap at the top of the black hero is
  gone"). Figma had it (Home header · dashboard Type=Welcome, `125:8330`); the demo's HomeHeader skipped the bar for the welcome type since
  the first build. Synced: `CS.HomeHeader` always draws the App bar, the picture under it (guest and new).

- **2026-11-19 · City picker: locate icon in the search field, list down to the bottom** (owner: "the address sheet has a blank under the
  list — let the rest run off the screen; don't give the location its own button, put the icon at the right of the search bar").
  - **Search field** (`18:96`): an optional **Action** icon at the right end — `Show action` (`Show action#446:0`, off by default) and
    `Action icon` (instance swap, `Action icon#446:3`, default Icon/locate-fixed), 20 (scale700), contentPrimary.
  - The six city sheets (`58:4029`, `87:9228`, `87:9407`, `209:17181`, `209:18951`, `209:18992`): the "Use my current location" pill is
    removed; the Search field shows the locate icon; the sheet Body and the list Fill down to the bottom and clip.
  - Demo: `CS.SearchField` gets `action` ({ icon, label, onClick, busy }) — a 20 icon button at the right; `CS.PlacePicker` puts
    locate-fixed there instead of the pill (busy while finding); `pick-city` becomes a full sheet (`size: 'full'`) and `.cs-places` fills
    it (no 70vh), so the list runs to the screen's bottom edge.
  - Synced: `CS.SearchField` `action` ({ icon, label, onClick, busy } — dims while busy); `CS.PlacePicker` puts locate-fixed there (the pill is gone); `.cs-places` fills the full sheet, so the list ends at the screen's bottom edge (checked: list bottom = 844 at 390 × 844). Gallery: SearchField → With action / Action busy.
- **2026-11-19 · Choose how to pay in CashSaya style** (owner: "use CashSaya's style, don't copy my reference"). Supersedes the look of the
  side-rail entry below (its layout stays):
  - The sheet has the standard **Sheet header** "Choose how to pay" (× on the left) again, then a **Search** row (Search field, 16 sides,
    12 below); the search + close-circle bar is gone.
  - **List group header** `441:29136`: no fill — the list label (Label/XSmall caps, contentTertiary, 12 / 8 / 4 / 8 so it lines up with
    the rows) with a **Brand** badge "Recommended" right after it.
  - **Side rail item** `441:29135`: Selected = an ink card (backgroundInversePrimary) with white icon and label, like a chip that is on.
    The rail is on white with a hairline (borderOpaque) on its right.
  - Demo: back to `header: { title: 'Choose how to pay' }` + SearchField in the body (drop `CS.SheetSearch` or keep it unused);
    `.cs-grouphead` → list-label look + brand badge; `.cs-rail` white with a right hairline; `.cs-rail__bg` → `--bg-inverse-primary`,
    selected icon / label `--content-inverse-primary`.
  - Synced: `pay-methods` uses the Sheet header "Choose how to pay" + a search row; `CS.SheetSearch` removed (component, styles, gallery); `.cs-grouphead` is the caps list label + Brand badge; `.cs-rail` on white with a right hairline, selected card ink with white icon / label. Checked Light and Dark.
- **2026-11-19 · Unavailable payment methods** (owner: "some payment methods are sometimes unavailable — add those property states").
  - **List row** (`26:94`): a new **State** property, Default / Disabled (12 variants). Disabled: title, subtitle, icon and chevron in
    contentStateDisabled; logo, toggle and radio at 40 % opacity (no opacity token — see below); the pill becomes its Disabled variant.
  - **Side rail item**: **State=Disabled** (icon and label in contentStateDisabled) for a category with nothing available.
  - New screen state **Payment · sheet · pay methods · unavailable** (Light `449:30705`, Dark `449:31248`): Maya and BPI unavailable,
    and both over-the-counter methods — rows Disabled with "Not available right now" and no chevron; the rail's Over the counter is
    Disabled.
  - Open question: the 40 % opacity is a plain number (the file has no opacity token).
  - Demo: `CS.ListRow` `disabled` (not tappable, the disabled look), SideRail item `disabled`; METHODS get an `off` flag; Tune →
    "Payment methods: all available | some unavailable"; add the state to `devmode/data/pages.js`.
  - Synced: `CS.ListRow` `disabled` (a div, not tappable, greyed; logo / toggle / radio at `--cs-off` 0.4 in cs-ui.css :root — no token yet; the pill disabled); SideRail items take `disabled`, and RailList never selects a disabled category while scrolling; Tune → "Payment methods: All available | Some unavailable" (Maya, BPI, 7-Eleven, Cebuana Lhuillier); Dev Mode → Choose how to pay has the states All available / Some unavailable / Dark. Gallery: ListRow → Disabled, SideRail → Over the counter unavailable.

- **2026-11-19 · Logos for 7-Eleven and QR Ph** (owner: "these are the 7-Eleven and QR Ph logos, replace them, and check for payment
  methods still without a logo"; "QR Ph: crop it — the mark only, no letters"). Icons page: new components **Logo/7-Eleven** `430:28142`
  and **Logo/QR Ph** `430:28157` — 32 × 32 bound to scale900 like the other 49, made from the owner's vectors (section `427:28940`):
  7-Eleven whole with a 6 % margin; QR Ph only the brackets + yellow dot, the "QR Ph" letters cropped away by the frame. Swapped into the
  QR Ph and 7-Eleven rows of **Choose how to pay** (Light `48:2960`, Dark `209:16830`), replacing Icon/camera and Icon/map-pin, sized
  like the other logos there. Check of every payment / payout method row in Full flow: all others already show their logo (the only
  wallet icon left is in the binned "backup · Home B" frame).
  - Demo: export the two components as SVG to `shared/cs-ui/assets/logos/7eleven.svg` and `qrph.svg`; add `'7-eleven': '7eleven'` and
    `'qr ph': 'qrph'` to `LOGOS` in `shared/cs-ui/core.js` (the pay-methods sheet already asks `CS.logoFor` for every row).
  - Synced: `assets/logos/7eleven.svg`, `qrph.svg` (from the Figma components); `CS.logoFor` maps "7-Eleven" and "QR Ph".
- **2026-11-19 · Logos at 32 in rows + optical sizing** (owner: "make Figma 32; adjust each logo so they feel the same size — now they're
  uneven"; "logos with a background: enlarge them and crop part of the background, so the subject is about as big as the logos without one").
  - **List row** (component set `26:94`): a separate **Logo** slot after the icon — `Logo/GCash` by default, 32 × 32 bound to scale900,
    hidden — with two new properties: **Show logo** (boolean, `Show logo#435:0`) and **Logo** (instance swap, `Logo#435:7`, all 51 logos
    preferred). The icon slot is back to 24 (scale800). Reason: a logo swapped into the icon slot could not be resized (its 24 binding was
    locked on the instance). All 166 rows in Full flow (+ 4 on Foundations · 07 Components) that had a logo in the icon slot now use Show
    icon off / Show logo on / Logo = that brand; rows stay 56 (12 + 32 + 12). Matches the demo's `ListRow logo` prop.
  - **51 Logo components** (Icons page): each logo's content is wrapped in a group "Mark", scaled and re-centred so every subject has the
    same visual size: size = √(width × height of the ink) × density^0.45, all brought to one value, the longest side at most 30. Logos on a
    background block (Bank of Commerce, Cebuana, Chinabank, Chinabank Savings, Dungganon, OwnBank, Veterans, PSBank, Sun Savings, 7-Eleven)
    are measured by their subject only — the block is enlarged and cropped by the 32 frame, and those components get radius300 corners.
    Coins.ph / DCPAY keep their white app-icon frame (its badge sits on the frame); ING, PBB, PBCOM, AUB change little (the subject already
    fills the block). Values (scale, then offset x, y in 32-units: content point p → p × scale + offset):
    Coins.ph 0.992 (0.13, 0.13); GCash 1.161 (-2.58, -2.58); GrabPay 1.333 (-5.33, -5.33); Maya 0.938 (1, 1); Omnipay 1.139 (-2.22, -2.22); ShopeePay 0.82 (2.88, 2.88); AllBank 0.968 (0.52, 1.18); Asia United Bank 0.932 (1.44, 0.85); Bangko Mabuhay 0.952 (1, -0.01); Bank of Commerce 1.265 (-4.24, -4.96) tile; BDO Unibank 0.938 (1, 1); BPI 1.053 (-0.64, -0.84); BPI BanKo 1.043 (-0.83, -0.7); Cebuana Lhuillier Bank 1.132 (-1.83, -1.19) tile; Chinabank 1.589 (-8.78, -9.5) tile; Chinabank Savings 1.034 (-0.55, -0.55) tile; Chinatrust Bank 0.749 (4.02, 4.06); DCPAY Philippines 0.992 (0.13, 0.13); Dungganon Bank 1.333 (-5, -4.67) tile; EastWest Bank 0.841 (2.55, 2.55); EastWest Rural Bank 0.841 (2.55, 2.55); Equicom Savings Bank 1.25 (-3.38, -4.08); GoTyme Bank 0.938 (1, 1); HSBC 1.076 (-0.88, -1.22); ING Bank 0.944 (0.9, 0.9); ISLA Bank 1.076 (-1.14, -1.14); Landbank 0.828 (2.75, 2.75); Malayan Bank 0.909 (1.8, 1.57); Maybank 0.863 (2.19, 2.19); Metrobank 0.984 (0.2, 0.26); Netbank 0.988 (0.14, 0.14); One Network Bank 0.938 (1, 1); OwnBank 1.283 (-5.42, -4.13) tile; Partner Rural Bank 1.082 (-0.7, -1.31); PBCOM 1.062 (-0.99, -1.46); Philippine Business Bank 0.935 (1.04, 1.04); Philippine Veterans Bank 1.491 (-7.76, -5.89) tile; Philtrust Bank 1.171 (-2.73, -3.24); PNB 0.953 (0.81, 0.76); PNB Savings Bank 0.953 (0.81, 0.76); PSBank 1.21 (-3.42, -3.54) tile; Quezon Capital Rural Bank 0.874 (2.01, 2.01); RCBC 0.992 (0.13, 0.13); Security Bank 0.889 (1.73, 1.73); Sterling Bank 1.011 (0.2, -0.11); Sun Savings Bank 1.34 (-5.44, -5.53) tile; UnionBank 0.872 (2.05, 1.99); Wealth Bank 1.027 (-0.24, -1.59); Yuanta Savings Bank 1.013 (-0.15, 0.1); 7-Eleven 1.261 (-4.04, -6.69) tile; QR Ph 0.858 (2.22, 2.38).
  - **GCash app** row in Choose how to pay: its subtitle "Recommended · opens GCash to pay" now wraps to two lines (8 less room) — not changed.
  - Demo: give every `shared/cs-ui/assets/logos/<slug>.svg` the same transform (root viewBox → `-x/scale -y/scale 32/scale 32/scale`), and
    round the "tile" ones with `--radius-300` (`.cs-logo--tile` or a clip in the SVG); add the two new logos from the entry above.
  - Synced: every `assets/logos/<slug>.svg` is wrapped in an outer 32 × 32 SVG with the Figma scale / offset as its viewBox (`data-cs-optical`), the 10 tiles clipped to radius 8 inside the file; rows already showed logos at 32. The originals before this change are not in the repo (git history has them).
- **2026-11-19 · Choose how to pay: side-rail layout** (owner: a reference screenshot — "make the payment-method sheet this layout").
  Light `48:2960` (sheet `48:2981`) and Dark `209:16830` (sheet `442:29664`, a copy). The sheet is now: Handle row → **Search bar** (the
  Search field, Fill, + a 48 Circle button Filled with ×; no Sheet header) → **Body**: a **Side rail** on backgroundSecondary (5
  categories: QR code, Bill payment, Online transfer, Bank transfer, Over the counter — QR code selected) beside a **List** of groups:
  Pay in app (Recommended) · GCash app; QR code (Recommended) · QR Ph; Bill payment · GCash, Maya, ShopeePay; Online transfer · BDO Online,
  UnionBank Online; Bank transfer · BPI, Metrobank, Landbank; Over the counter · 7-Eleven, Cebuana Lhuillier. Rows are List row
  Trailing=Chevron with their logo, title only — tapping a row goes straight to its pay page (no radio, no Continue button).
  - New components (Components page): **Side rail item** `441:29135` (State=Selected / Default; Label, Icon; 64 wide = scale1600;
    selected = backgroundPrimary card radius400, contentAccent icon) and **List group header** `441:29136` (backgroundAccentLight,
    radius400, Label/Medium title, a Positive Badge "Recommended" behind Show badge).
  - New icons (Icons page, Lucide, outlined like the others): **Icon/qr-code** `440:28865`, **Icon/store** `440:28885`,
    **Icon/locate-fixed** `440:28899`.
  - Demo: `pay-methods` sheet → search + close header (no title), a rail (`CS.SideRail` / rail item) that scrolls the list to its
    groups and follows the scroll, group headers (`CS.ListGroupHeader`), rows with chevron that call `go()` directly; remove the footer
    button. Add the three icons to `shared/cs-ui/assets/icons`. Gallery entries for the two new components.
  - Synced: new `CS.SheetSearch` (layout.js), `CS.ListGroupHeader`, `CS.SideRail` (the selected card slides, MT.LAYOUT) and `CS.RailList` (tap a category → scrolls to its first group and stays selected until you scroll; scrolling selects the group at the top) in cards.js, with gallery entries; `pay-methods` (screens-repay.js) = SheetSearch + RailList, rows with chevron go straight to the pay page, no footer; icons `qr-code`, `store`, `locate-fixed`. Checked at 390 × 844, Light and Dark, search and empty state.
- **2026-11-19 · City picker: "Use my current location"** (owner: "add a quick button to the address sheet that reads the address
  directly"). Under the search field of all six city sheets (Light `58:4029`, `87:9228`, `87:9407`; Dark `209:17181`, `209:18951`,
  `209:18992`): a Pill button Secondary · Small with Icon/locate-fixed, "Use my current location" (Search frame gap scale500).
  - Demo: the place picker gets the pill; tapping it asks for location and fills region / province / city (Tune: a found place, or
    permission denied → a toast / notice). States not designed yet: locating, denied.
  - Synced: `CS.PlacePicker` takes `onLocate` (a Promise of a place or null) and shows the pill under the search ("Finding your location…" while it works); `pick-city` finds San Fernando City, Pampanga after 0.9 s, or with Tune → "Use my current location" = Location off shows a toast and keeps the sheet open. Gallery: PlacePicker → "Use my location".

- **2026-11-19 · Foundations: the design system as a visual DESIGN.md, one page per chapter** (owner: "build a visual design-system
  guide in Foundations", after github.com/VoltAgent/awesome-design-md; "all in English"; then "one page per section; colours as scales +
  Light / Dark — one rounded block per token, each half one mode; more designed, lots of space"). Each chapter is a 1600-wide board
  (128 margins, 128 between sections) on its own page, right after Foundations:
  - **Foundations** `0:1` → board `376:28584` "01 · Overview": dark cover (brand chips, colour ribbon), the 11-chapter index, 8 traits.
  - **Foundations · 02 Colors** `370:28142` → `371:28142`: the primitive scales as rounded ramps (each swatch bound to its primitive,
    step + hex), base and alpha; then the 48 semantic tokens, grouped Content / Background / Border / Shadow — each a rounded block split
    in half, the left half set to Light (`2:1`), the right to Dark (`194:0`), both bound to the token, with the primitive and hex it
    points at, its name and role. Alpha tokens are drawn over backgroundPrimary of their mode.
  - **03 Typography** `370:28143` → `376:28728`: Geist / Geist Mono specimens, every text style (spec read from the style).
  - **04 Layout & Spacing** `370:28144` → `376:28933`: spacing bars bound to each token, page anatomy cards.
  - **05 Shapes** `370:28145` → `376:29145`: radius specimens (112, each corner bound), stroke-width specimens.
  - **06 Elevation & Depth** `370:28146` → `376:29265`: the five surfaces in Light and Dark, a sheet (Handle row instance) over the scrim,
    Elevation/floating (floating pill + Toast instances), each in Light and Dark.
  - **07 Components** `370:28147` → `377:28142`: 9 rows — rules on the left, the same live instances in a Light panel and a Dark panel.
  - **08 Motion** `370:28148` → `377:28778` · **09 Do’s and Don’ts** `370:28149` → `377:28888` · **10 Responsive** `370:28150` →
    `377:28955` (360 / 390 / 430 drawn to size) · **11 Iteration Guide** `370:28151` → `377:29029` (+ Known gaps).
  - The first single-page version (section `363:28142`, Light / Dark boards) is deleted.
  - Audit: no unbound colour, gap, padding, radius or stroke; every text has a style. Plain sizes left on purpose: board widths 1600, text
    columns 880 / 720 (reading width), the three phone widths on Responsive (artwork). Not in the demo (Figma only).
- **2026-11-19 · DESIGN.md in the repo** (owner: "Write DESIGN.md"; "not a calm app, more like energetic vibe; motion is clean, not
  quiet"). `DESIGN.md` at the repo root: the 11 Foundations chapters as text in the awesome-design-md layout, plus an agent prompt guide.
  The colour, type and spacing tables are generated from `tokens/tokens.css` (all 48 semantic tokens checked against Figma: they match).
  Tone: energetic vibe, a dynamic, direct and clean look, clean motion — matching the owner's own edit of the Overview board
  (`376:28688`, now "Dynamic, direct, clear about money", trait 08 "Clean motion"; layer renamed to match).
- **2026-11-19 · Foundations 04 / 05 / 06: skeleton examples** (owner: "give 4, 5, 6 examples, like a skeleton screen, generic and
  simple — more examples"). A section "Examples · In use" at the end of each board; every example is a 360-wide skeleton phone on a
  stage, with a title and a line of text, 3 per row (the tallest card in a row hugs, the others fill to it).
  - **04 Layout & Spacing** `381:28142`, 15: page margin, sections 24, card inside 16 / stack 8, list row 56, text stack 4–8, chips and
    pills 8 apart, tiles 12, bottom bar 88, consent footer 12/12/12, status 32 + nav 56, sheet handle 20 + header 64, dark top + sheet −16,
    full sheet 56 from the top, form 8 / 56 / 4, two choices 12 apart. Legend: gray = content, blue = a spacing token (a frame bound to
    it, with its value), green = a bar with a fixed, bound height.
  - **05 Shapes** `381:28570`, 12: buttons, cards, notices + toasts, sheet, Home sheet, chips + pills, circle buttons, badges, search,
    text fields (hairline → border150, error), option cards (border200 selected), checkbox + radio — each tagged with its tokens.
  - **06 Elevation & Depth** `381:28874`, 12: grouped cards on the canvas, quiet card, pressed row, inverse surfaces, disabled, dark top +
    sheet, sheet over the scrim, toast and floating pill with Elevation/floating, and three of them again in Dark.
  - Audit: nothing unbound; plain sizes only the 360 skeleton width (artwork) and the 720 intro column. Not in the demo (Figma only).
- **2026-11-19 · Native nav bar** `66:2` moved from the Foundations page to the Components page, beside Nav bar `26:121` (488, 2912);
  its 258 instances stay linked. Nothing for the demo.

Pushed 2026-11-18 in ea2df98 and c68112a:

- **2026-11-18 · Bank list: first screen first** (owner: item 2 of the speed-up list). The sheet used to draw all 43 rows + 19 letters as it
  opened (334 elements: ~28 ms React + ~8 ms layout on a Mac, several times that on a phone, right at the start of the slide). Now it
  draws the first 12 rows (102 elements: ~12 ms + ~6 ms) and the other 31 once it is up (0.35 s); a search always looks through all 43.

- **2026-11-18 · Method logos: real vectors where they exist** (owner: "find which of the 49 aren't pure SVG and replace them"). 33 of the
  49 were bitmaps wrapped in SVG (no paths at all). Vector versions were found for 11 (from Wikimedia Commons, or the brand's own site:
  ShopeePay brand guidelines, coins.ph, netbank.ph), checked (no scripts, no images, no external refs) and cropped to their mark in a
  36 box (the wide wordmarks clipped to the emblem): **ShopeePay, RCBC, Coins.ph, DCPAY, Landbank, Security Bank, UnionBank, EastWest,
  PSBank, Chinatrust (CTBC), Netbank**. Figma: the same 11 `Logo/*` components (ids unchanged) now hold the vector art; the rows using
  them follow. Demo: shared/cs-ui/assets/logos. Then (owner): **EastWest Rural Bank** uses the EastWest Bank vector and **PNB Savings Bank** the PNB one (Figma 347:25086 /
  347:25103 and the demo files). Now 28 pure vector / 21 bitmap. Not replaced — no vector found on
  Commons or the official site: AllBank, Bangko Mabuhay, Bank of Commerce, Cebuana, Chinabank Savings, Dungganon,
  Equicom, ISLA, Malayan, Omnipay, Partner Rural, PBB, PBCOM, Quezon Capital, Sterling, Sun Savings, Wealth Bank; found but unusable:
  GrabPay (only the parent "Grab" wordmark), Yuanta (too faint on light), Veterans (wordmark only, no mark), OwnBank (white only).

- **2026-11-18 · The bank list opens smoothly** (owner: "Online bank → bank name: the sheet drops frames"). Cause: the logo SVGs embed
  bitmaps of 480–1024 px for a 32 px logo (ownbank 1024², 467 KB); opening the list made the phone fetch 3.7 MB and decode ~30 big
  images during the slide. Now the embedded bitmaps are resampled to 128 px at most (macOS sips; the vector parts and the image boxes
  are unchanged — checked side by side and per pixel at 96 px: no visible difference): logos 4.1 MB → 0.6 MB, the 43 bank logos 3.7 MB
  → 0.53 MB, their main-thread draw 82 → 12 ms on a Mac. And the withdrawal-method page decodes the bank logos in idle time
  (`CS.preloadLogos`), so the sheet has nothing to decode while it slides.
- **2026-11-18 · Scrims fade in and out** (owner: "the scrim appears and goes from alpha 0 to 100 %"). A sheet's scrim fades 0 → 100 %
  with the sheet opening (MT.SCRIM_IN 0.3 s, linear) and 100 % → 0 with it closing (SCRIM_OUT 0.2 s); it used to vanish at once on close
  (the close never animated — fixed in fa8d5b3). The busy scrim (spinner) now fades out too.

Pushed 2026-11-18 in fa8d5b3:

- **2026-11-18 · Searchable list sheets keep their height** (owner: "Choose your bank: searching makes the sheet shorter — keep the
  height"). Figma already draws them all fixed (744 of 800, 56 from the top): Borrow · sheet · banks / · no results, Payment · sheet ·
  pay methods, KYC · sheet · city / · cities / · search. **Demo**: new `CS.Sheet size: 'full'` (height = the screen minus scale1400) for
  the bank list, Choose how to pay and the city picker; the list scrolls inside. Checked: 43, 5, 2 and 0 results → the same height.

- **2026-11-18 · Sheets: closing animates; scrolling a list never drags the sheet** (owner: "全局关闭弹窗的动效没加上去么" and "Choose how
  to pay: scrolled to the bottom, scrolling back up dragged the sheet down"). Demo only (Figma already describes this on Handle row):
  - Closing never animated: app.js unmounted the sheet together with the state, so its exit motion never ran. Now the sheet that is
    closing stays mounted (`open: false`) until its exit (MT.SHEET_OUT 0.2 s) has played, then goes — for ×, scrim, buttons, drag.
  - The drag looked only at the sheet body's scroll; Choose how to pay scrolls in its own box. It now checks the scrolling box under
    the finger: scrolled down → the drag scrolls the list; at its top → the drag moves the sheet.

- **2026-11-18 · Method logos 32** (owner: "icon 太小了… 改成 32"; they showed at the List row's 24 icon slot). The 49 `Logo/*`
  components are 32×32, width / height bound to **scale900** (artwork scaled with them); in the 162 List rows that show a logo (Light +
  Dark) the logo slot is 32 × 32, bound to scale900. Rows stay 56. Plain icons stay 24. **Demo (synced locally, not pushed)**: `.cs-logo`
  is `--space-900` (32).

Pushed 2026-11-18 in 6e94471:

- **2026-11-18 · Method logos without a background, and every list complete** (owner: "放款方式 icon 不要背景" + "补齐所有的列表";
  the owner's own export of the 49 logos). The first 12 logos had carried Perasure's canvas / section background (a dark #1E1E1E square)
  in from the export. Now:
  - **Icons page**: the 12 `Logo/*` components keep their ids (337:24367 …) with the clean artwork; 37 more are new (347:25074 …
    347:25110) — 49 in all (6 e-wallets, 43 banks), 36×36, no background; all offered in List row → Icon.
  - **Borrow · sheet · banks** (46:2648 / Dark 209:16671): all 43 banks A–Z under 19 letters (BDO stays the picked one).
  - **Borrow · method · wallet** and **· error** (46:2409, 78:7194 / Dark 209:16634, 209:18411): Omnipay added (6 e-wallets). Their
    Header spacer was Fill and shrank when the list grew; it is a fixed 88 now (as on the bank page; unbound, as it was) and the frames hug.
  - Every List row on the screens named after a bank or e-wallet shows its logo (pay methods, pay page, return loan …: 26 more rows).
  - **Demo (synced locally 2026-11-18, not pushed)**: shared/cs-ui/assets/logos holds the 49 (by short name); `CS.logoFor` knows every
    name (and "… app" / "… Online"); the wallet list has 6, the bank list 43; the payment methods and "Pay with" show logos; logos load
    lazily.

Pushed 2026-11-18 in cd909d8:

- **2026-11-18 · Withdrawal-method logos** (owner: "放款方式 icon 补齐", from Perasure-handoff `12674:6975`). 12 logos copied into CashSaya
  Core as components on the Icons page: `Logo/GCash` 337:24367, Maya, Coins.ph, GrabPay, ShopeePay, BDO Unibank, BPI, Chinabank,
  Landbank, Metrobank, RCBC, Security Bank (… 337:24378) — 36×36, their own colours; added as preferred values of List row → Icon.
  Used on every Borrow frame (Light + Dark): wallet page and its error, bank list sheet, "Send money to" (60 rows). The other 37 banks of
  the Perasure set are not copied yet. **Demo**: `CS.Logo` + `CS.logoFor(name)` (shared/cs-ui/assets/logos/*.svg), `ListRow logo`.
- **2026-11-18 · Failed transfer home: Sam's card is now the component** (`125:8498` / Dark `209:19250`). The Light card was an Info card
  instance overridden to a full-width Primary Large button; the Dark one still had the small pill. `Info card` 68:479 gets
  **Action=Small | Large** (Large: Primary Large Pill button, Fill — 338:25303 … 338:25353); both cards use Tone=Negative, Action=Large
  with no overrides left but width and the button label. **Demo**: `InfoCard actionSize: 'large'`, and the head icon takes the tone's
  colour (negative red, info blue, warning amber — it was always black).
- **2026-11-18 · Payment detail: a clear hierarchy** (`48:2850` / Dark `209:16760`): "Payment 1 of 4" + Badge (Overdue 3 days), the
  amount in Mono/DisplayMedium, "Was due Nov 9, 2026"; Divider; "Breakdown" (Principal, Interest, Service fee, Late payment fee); Divider;
  Loan date; the late-fee note as a Negative Notice (was small grey text). All components / text styles / tokens. **Demo**: the same,
  for every payment (upcoming ones show "Due in N days" and no notice).
- **2026-11-18 · Paged content swipes and crossfades** (scam tips `48:2924` · `187:15578` · `187:15645`, Light + Dark): new component
  **Page dots** 342:25445 (Selected=1|2|3, tokens as before) replaces the loose dots; its description holds the rule for every paged
  view: swipe left / right (or Next), the page crossfades like Home's tabs, no sliding. **Demo**: `CS.Pager` + `CS.PageDots`.
- **2026-11-18 · Sheets open / close in a fixed time** (owner: the bank list felt slow). Handle row description updated. **Demo**:
  `MT.SHEET_IN` 0.3 s, `SHEET_OUT` 0.2 s, `SHEET_BACK` 0.25 s (tweens, not the spring) for every pop-up sheet; the Home sheet keeps its
  spring.
- **2026-11-18 · Handle → title / × is 28 in every sheet** (owner: check each one). Figma: all 74 sheets measured — Handle row + Sheet
  header Type=Close everywhere, handle → title 28, handle → × 28; nothing to change. **Demo**: all 22 sheets measured — the title was
  28, the × 26 (its button was taller than the icon); the × is now centred in its slot → 28 everywhere.
- **2026-11-18 · Borrow page footer spacing** (owner: "payment schedule row and CTA distance"). Figma's Borrow footer is "Confirm":
  12 above, 12 between the consent and the button, 12 below (scale500, all 13 Borrow frames); the demo used the generic Bottom bar
  (16 / 8 / 16). **Demo**: `BottomBar confirm` (12 / 12 / 12) on the Borrow page. The sheet above already matched (schedule link → note 16,
  → legal 24, → sheet end 24).

- **2026-11-18 · Every bottom sheet has the Handle row, and the same drag** (owner: "all sheets get a handle row — one rule, Figma and
  the demo; the interaction too").
  - **Component** `Handle row` `331:24553` (Components page, next to Sheet header): Fill × 20 — 36×4 pill (scale950 × scale100,
    radiusFull, background/backgroundTertiary), padding scale300 top / bottom, scale0 sides; its description holds the interaction.
  - **Screens · Core**: an instance is the first layer of all 74 sheets (Light 37 / Dark 37), above Sheet header. Sheets that hug their
    content grew by 20 with their bottom edge kept; fixed-height ones (lists, schedule) kept their height (their body fills).
  - The Home sheet keeps its own handle (it has its own spacing and drag, `130:690`).
  - Token check: everything on the new component is bound; instances take it from the component.
  - **Demo (synced locally 2026-11-18, not pushed)**: `CS.Sheet` always draws the Handle row (the `grab` option is gone) and takes the
    drag: from the handle or the header — or the content when it is scrolled to the top — the sheet follows the finger and the scrim
    fades; past a quarter of its height or a quick flick down closes it, otherwise it springs back (MT.SHEET with the finger's speed);
    up gives a little. All three grips (sheets, Home sheet, Home stage) are 36 wide now, as in Figma (were 40). Gallery: "Sheet · Handle
    row".

- **2026-11-18 · Home B binned; ordering is a page of its own** (owner: "Home B to the bin; the home is the dashboard; the order page
  becomes a second-level page", keep Home B's interaction; it replaces the old amount → "Review your loan" pair). With 共债 a person can
  order while a loan is open, so the order page no longer sits on Home with the "Your loan" card.
  - **Component** `Home header · dark` is now a component set `317:674`: **Bar=Home** `130:564` (as before: app name + bell) and
    **Bar=Back** `317:639` (back button in the bell's 40 circle, title "Borrow" centred in Label/Large, empty 40 slot on the right, no
    bell). All bound (Back / Trailing slots take the bell's scale / radius / fill tokens).
  - **Screens · Core → Borrow row, Light / Dark** (new, cloned from Home B, header Bar=Back, no Bottom nav, footer = consent + "Get ₱…" +
    gesture bar): Borrow · order `318:27852` / `318:30644`, · 6 payments `318:28025` / `318:30811`, · 8 payments `318:28190` /
    `318:30976`, · temporary credit `318:28355` / `318:31141`, · agreement nudge `318:28522` / `318:31308`; sheets over it: enter amount
    `318:28689` / `318:31475`, amount error `318:28896` / `318:31682`, payment schedule `318:29103` / `318:31889`, payment schedule ·
    8 payments `318:29368` / `318:32154`, verify `318:29705` / `318:32491`, code not sent `318:29891` / `318:32677`, enter code
    `318:30085` / `318:32871`, wrong code `318:30280` / `318:33066`. The rest of the row (submit · sending → banks · no results) moved
    right by four slots; after the code it goes on to Borrow · submit · sending → done as before.
  - **Binned** (Archive page `194:17111`): the Home B sections (Light `125:8698`, Dark `209:19457`) and the old Borrow · amount, amount
    error, order, agreement nudge and their sheets (payment schedule, verify, code not sent, enter code, wrong code) — sections
    `318:30476` (Light) / `318:33262` (Dark). "Borrow · status · sending again" and "Row label · Auth" were inside the Home B sections by
    mistake; they stay on Screens at the same place.
  - Token check: nothing new unbound. The Footer spacers (157, was 221 with the tab bar) were plain numbers before and still are.
  - **Demo (synced locally 2026-11-18, not pushed)**: dropped Home B (Tune → Home, `HomeB`, the `home === 'B'` branches, the `APP.submit` split); `CS.HomeOrderHeader` gets the
    back bar (`bar: 'back'`, title, `onBack`, no bell) + its gallery state; Home A's Borrow opens a new `borrow` page = Home B's order
    page (`CS.HomeStage` dark top + rising sheet, no tabs, no "Your loan" card) with the amount / schedule / verify / code sheets, then
    `borrow-submitting` → `borrow-done`; remove the old `borrow` amount and `borrow-order` screens; update `devmode/data/pages.js` and
    run `tools/devmode-index.py`.

- **2026-11-18 · Home A: up to 2 loans (共债) and overdue can / can't borrow** (owner: at most 2 loans in the demo; overdue has a
  "can borrow" and a "can't borrow" case; Home shows one payment only — the one due soonest, or if overdue the one most days late).
  Section "Home A · dashboard" Light `125:8301` / Dark `209:19089` (made wider for three new frames):
  - **A · Home · approved · overdue · can borrow** `322:23824` / `322:24190` (new): the offer header with Borrow (as in · active) + the
    overdue loan card.
  - **A · Home · approved · overdue · can’t borrow** `125:8558` / `209:19304`: only renamed (was "· overdue"; "Borrowing paused · Pay to
    borrow again" as before).
  - **A · Home · approved · 2 loans** `322:23961` / `322:24318` (new): Status header, no button — label "2 LOANS OPEN", title "Pay one off
    to borrow again", body "You can have up to 2 loans at a time. Once one is paid in full, you can borrow again."; section "Your loans"
    with subtitle "2 loans · next payment"; the card shows the payment due soonest.
  - **A · Home · approved · 2 loans · overdue** `322:24086` / `322:24443` (new): Status header with Pay now — label "PAYMENT OVERDUE",
    title "Pay your overdue payment", body "A payment on one of your 2 loans was due Nov 9 and a late fee was added. Pay it to stop the
    fee growing."; section "Your loans" · "2 loans · most overdue"; overdue card (the most days late).
  - · active `125:8528` stays as "1 loan, can still borrow". Copy above is a draft (Sam to confirm).
  - Token check: only component properties changed; the new frames' Header spacer is now fixed 32 bound to scale900 and the frames hug
    (the cloned spacer was Fill and grew when the header got shorter). Nothing unbound added.
  - **Demo (synced locally 2026-11-18, not pushed)**: `app/data.js` → a list of up to 2 open loans; Home's card picks the payment due soonest, or the overdue one most days
    late; Tune → Loan gets "2 loans", "2 loans · overdue" and an "Overdue: can / can't borrow" switch; `headerFor` → offer header when
    overdue · can borrow, the "2 loans open" status (no button) when 2 are open, "Payment overdue" when 2 are open and one is late; the
    "Your loan(s)" section title and subtitle; the Help FAQ "Can I borrow again before my loan is paid off?" → yes, up to 2 loans.
  - Not done in the demo (not decided): the Pay tab still lists the payments of one loan only (the one Home shows); finishing a new
    order with a loan open turns Tune → Loan into "In review" (the open loans are not kept alongside it).

Pushed 2026-11-18 in 876c872:

- **2026-11-18 · Home sheet: the content scrolls as soon as the sheet is up** (owner: after the sheet rose, its content would not scroll for
  a second or two) — the switch that lets the content scroll waited for the spring to settle completely, and the spring's tail is long.
  Now it switches the moment the sheet heads up (it changes no size, so no re-layout while moving). The quick swipe up stays as it is.

- **2026-11-18 · Order details: the gaps as in Figma** (owner, "Order details + note" `136:86`) — `CS.OrderDetails` had 8 between the
  header and the rows and 8 before the note; Figma has **12** (scale500) and **16** (scale600). Fixed in the component, so Home B, Borrow ·
  review and the estimate all follow.

Pushed 2026-11-18 in bcd0bbe:

- **2026-11-18 · Home sheet: no tap, smoother drags** (owner: remove the tap; it felt slow and jerky) — `CS.HomeStage`: tapping the sheet
  or the handle no longer moves it (only drags and swipes do). Smoothness: a new drag stops the running spring at once (they used to
  fight, which made it judder when you grabbed it while it was still moving); at rest the content area is `touch-action: none`, so the
  browser hands the drag over straight away (no wait while it decides whether to scroll) and the dead zone is 2 px (was 6); the scroll /
  padding switch now happens after the spring settles (no re-layout while moving); the sheet is `contain: layout paint`; the finger's
  speed is handed to the spring.

- **2026-11-18 · Home sheet: the legal note no longer flashes** (owner, 125:8358 A · Home · approved · none) — it used to be held at the
  bottom by padding that switched when the sheet started / stopped moving, so it jumped off and back on screen. Now it is moved by a
  transform that follows the sheet's position every frame (it rises by the part of the sheet below the screen, never above the end of the
  content). And the sheet is never drawn above its risen position, so a fast swipe's spring can't lift its bottom edge off the screen.
  Checked frame by frame on 390×844 and 390×640: the note stays exactly at the screen's bottom while the sheet moves.

- **2026-11-18 · Home sheet: no flash on a fast swipe** (owner) — on a phone the screen changes size during a fast swipe (the browser's
  bars hide / show); the sheet re-measured and jumped straight to its end place. Now a running spring is sent on to the new place with
  its speed (and a drag keeps going); the fling speed is capped at 3,000 px/s. Checked: a resize in the middle of a fast swipe → the sheet
  keeps moving smoothly, no jump back.

Pushed 2026-11-18 in 98f6884:

- **2026-11-18 · Home: dragging the content moves the sheet** (owner: when a quick swipe is detected the content must not slide on its own) —
  `CS.HomeStage`: at rest every vertical drag on the sheet (not only on the handle, slow or quick) moves the sheet and the content moves
  with it; the content does not scroll at rest. Risen, the content scrolls; a drag / swipe down with the content at its top moves the
  sheet back. Release: up past 48 px or a quick swipe → risen; from risen, any pull down → rest; short content always springs back.
  Short content (owner): a quick swipe up or down anywhere on the sheet (or on the handle) also gives a little and springs back.

- **2026-11-18 · Payment schedule sheet** (owner; reference `45:1991`) — **Sam's OK (2026-11-18: "it's only a demo, the made-up numbers are fine") — done in the demo.** All four
  sheets: Borrow · sheet · payment schedule (`45:2030` Light / `209:16441` Dark) and Home B · sheet · payment schedule (`138:9836` /
  `209:19663`).
  - Every payment is open by default: each is a group **Payment 1…4** (header KV row + its Breakdown, gap 4); Schedule gap 20. The
    **Principal** line is gone from the breakdown (Interest + Service fee only); the header row's number is now the payment's
    **principal** (₱3,300.00 × 3, final ₱100.00). Final payment breakdown: Interest ₱48.00, Service fee ₱12.00 (the ₱60 left of ₱160 —
    sample split, to be taken from data.js).
  - Hierarchy, less emphasis (owner): the header rows are **Type=Default** (16 regular; was Total 18 medium); the breakdown lines use the
    new **Type=Detail** (14/20 Paragraph/Small, key contentTertiary, value contentSecondary) with no grey box and no padding.
  - **KV row component** (`30:264`): new variant **Type=Detail** (`272:5`), and two new properties — **Old price** (text) and **Show old
    price** (boolean, off by default) — that show a struck-through old price (tertiary) before the value on Detail rows. Demo: `CS.KVRow`
    gets `type: 'detail'` and `old` (shown when set), plus gallery states.
  - Owner: Interest and Service fee both show a struck-through old price, on every payment, in all four sheets. Sample old prices (made
    up, 20 % above): ₱375.00 → ₱300.00 and ₱100.00 → ₱80.00 on payments 1–3; ₱60.00 → ₱48.00 and ₱15.00 → ₱12.00 on the final payment.
    Where the old price comes from is still open (the demo needs a rule in data.js, e.g. the price before a discount).
  - New mock: **Home B · sheet · payment schedule · 8 payments** (`276:27652` Light / `276:27924` Dark, under the Home B column at y 4768):
    ₱10,000 over 8 payments (as Home B · 8 payments: ₱1,450 × 8 = ₱11,600) — each row principal ₱1,250.00, Interest ~~₱200.00~~ ₱160.00,
    Service fee ~~₱50.00~~ ₱40.00 (split and old prices made up); Nov 27 → Mar 12, 2027 every 15 days; intro "8 payments, one every 15
    days." Shows the body scrolling under the fixed header and "Got it". The page behind the scrim is still the 3-payment order.
  - **Timeline** (owner's reference: ring markers joined by a vertical line). New component **Timeline marker** (`278:645`, Components
    page at 800, 5752): a 16 px ring (4 px stroke, backgroundPrimary inside) + a 2 px line (borderOpaque, radius 1) that fills the rest of
    the height; **State** Next (ring contentPrimary) / Later (ring borderStrong); boolean **Line** (off on the last payment). In all six
    schedule sheets each **Payment N** is now horizontal (gap 12): the marker (height Fill) + **Content** (header row + breakdown, gap 4,
    padding-bottom 20 except the last); Schedule gap 0. Payment 1 is Next, the rest Later.
  - Demo: `CS.TimelineMarker` (`state: 'next' | 'later'`, `line`) in cs-ui + gallery states; the schedule list places it beside each
    payment (line stretches to the next payment).
  - Demo (done): data.js — each payment's principal / interest / service fee as in Figma (3 × 3,300 + 300 + 80, final 100 + 48 + 12;
    6 / 8 payments: equal principal + interest 80 % / fee 20 % of the rest), `CSD.was()` = the price before the discount (25 % more,
    sample). Components: `CS.KV type: 'detail'` (+ `old`), `CS.TimelineMarker` (next / later, line), `CS.PaymentSchedule` (every payment
    open, marker beside it, row = principal, breakdown with struck-through old prices), `CS.Sheet size: 'tall'` (85 % of the screen, body
    scrolls); gallery states for all of them. The schedule sheet (Home B, Borrow, the estimate) uses them.

Pushed 2026-11-18 in 08df137 — the iteration record stays at the "Draft" baseline:

- **2026-11-18 · Borrow · submit · sending** (Light `46:2132`, Dark `209:16552`) — the Dark page was brown (it used `background/backgroundPromo`,
  amber950 in Dark). The Dark copy now uses `background/backgroundPrimary` (gray950); the Light copy keeps `backgroundPromo` (cream).
  Demo: the submitting page (`APP.screens['borrow-submitting']`, screens-borrow.js) — its page background is cream in Light and the normal
  dark page background in Dark.

- **2026-11-18 · Home repayment card** — component **Loan status card** (`34:263`), variants **State=Active** (`34:190`) and **State=Overdue**
  (`34:207`), rebuilt after the reference "Home upcoming payment card" (`247:37992`) in CashSaya's style. Offer / Review / Paid unchanged.
  - Top row: label ("Next payment" / "Overdue amount") + status **Badge** on the right — Neutral "Due in 12 days" / Negative "Overdue 3 days".
    The chevron is gone.
  - Amount row: the mono DisplayMedium amount, then an optional struck-through old amount (Paragraph/Small, contentTertiary) — new
    boolean property **Show old amount** (off by default).
  - **Divider** (Inset=0).
  - Bottom row, space-between: left "Due date" / "Was due" (Paragraph/XSmall, contentTertiary) over icon + date (Label/Medium; Active:
    Icon/calendar in contentSecondary, Overdue: Icon/triangle-alert in contentNegative); right the **Pill button Primary · Large**
    "Pay ₱1,350 now" (the amount without .00). The old meta line ("Due Nov 24 · 0 of 4 paid") is gone.
  - Gaps: scale300 between items in a row, scale100 between the due label and the date; card keeps r12, p16, gap12, white + borderOpaque.
  - Every Home screen using it (Home A and Home B, Light and Dark: 18 instances) shows its own amount in the button.
  - Demo: `CS.LoanStatusCard` (cards.js) states active / overdue → this layout (props: label, badge [text, tone], amount, old, dueLabel,
    dueDate, dueIcon, action → "Pay ₱X now"); update its gallery states; Home A's "Your loan" (screens-home.js) and Home B's repay card pass
    the due date, "Due in N days" / "Overdue N days" from `CSD.loan`, and the button opens paying.
  - Follow-up (same day): every button is **"Pay now"** (no amount), and the Bottom row's gap is **Auto** (space-between, no fixed gap).

- **2026-11-18 · No "repay" / "repayment" anywhere** — every text in Components, Illustrations, Screens and Parked now says pay / payment
  (Archive left as is). Rules used: "Repay" → "Pay" (the tab, the page title, Tile, Quick action card, Bottom nav — its variant is now
  `Selected=Pay`, `30:113`); "Repay now" → "Pay now"; "Total repayment" / "Repayment amount" → "Total payment"; the help topic and the legal
  heading "Repayment" → "Payments"; "The repayment is too high" → "The payments are too high"; "Go to Repay," → "Go to the Pay tab,"; "a loan
  to repay" → "a loan to pay off"; any other "repay" → "pay". Art components renamed `Art/Nothing to pay` (`112:38`) and `Art/Quick · Pay`
  (`166:10`); 135 layer / frame names on Screens follow.
  - Demo: the same wording everywhere — tab label "Pay" (BottomNav), page title "Pay", every "Repay…" string in screens-*.js, data.js (help
    topic "Payments", article titles, legal headings), gallery; the art file names (`nothing-to-repay`, `quick-repay`) may stay as file
    names but nothing shown says repay. Ids such as the `repay` tab key can stay.

- **2026-11-18 · Review post** (`167:590`) — the **More** (⋯) icon at the right of the author row is gone; in its place a **Votes** group
  (gap scale500): **Icon/thumbs-up** and **Icon/thumbs-down**, 20 px, the same colour More had. The "24 people found this helpful" line stays
  (Paragraph/XSmall, contentTertiary; property Helpful). New icons on the Icons page: `Icon/thumbs-up` (`256:26175`), `Icon/thumbs-down`
  (`256:26182`), Lucide, outlined like the rest. All 30 instances keep their own line (24 / 17 / 9 people).
  - Demo: `CS.ReviewPost` — drop the ⋯, add the two vote icons at the right of the name (tapping one marks it chosen, tapping again clears);
    keep `helpful`; add thumbs-up / thumbs-down SVGs to `shared/cs-ui/assets/icons`; gallery state.

- **2026-11-18 · Home A without Pay / History** — the **Quick actions** row (two Quick action cards, Pay and History) is removed from all 18
  live Home A screens (Light group `125:8301` and its Dark copy): the sheet now starts with "Your loan" (the payment card) or, with no loan,
  "For you". The version with the row is kept as **Backup · Home A with Pay / History quick actions (2026-11-18)** (`256:26837`, Screens page,
  under the other backups). The Quick action card component (`166:610`) stays in the library, unused.
  - Demo: Home A (screens-home.js) — no `CS.QuickActions`; the sheet begins with Your loan / For you.

- **2026-11-18 · Inbox and estimate copy (one loan at a time)** — Account · inbox / inbox · read / message / message · no action / message ·
  overdue, and KYC · estimate (Light and Dark, 28 texts):
  - "Your credit limit is ready" → **"Your loan is approved"**; card text → "We approved your ₱5,000 loan. It’s on its way to GCash ••• 4057."
  - Message body → "Good news! We approved your ₱5,000.00 loan." / "We’re sending it to GCash ••• 4057. It usually arrives within 2 hours.
    Your first payment is ₱1,350.00 on Nov 24, 2026."; its button "Go to borrow" → **"View loan"**.
  - Reminder message: "Pay on time to keep your limit growing." → "Pay on time to avoid late fees." (+ "You can pay from the Pay tab.")
  - KYC · estimate: "Estimated credit limit" → **"Estimated amount you can borrow"**; "Your actual limit depends on your application." →
    "The amount you can borrow depends on your application."
  - Demo: screens-account.js `messages()` (the approved-loan message from the loan's numbers; "View loan" opens the loan's record), the
    reminder text; screens-apply.js estimate labels.

- **2026-11-18 · Home with little content** (owner's reference: Home B · application in review `185:1531`, sheet `185:1536`) — when the
  content is short, the white sheet reaches down to the tab bar and the legal note sits at its bottom, with the space between the content
  and the note. In each Sheet the content above the note is wrapped in a frame **Content** (vertical, gap 24, fill width) and the Sheet is
  **space between**; frames shorter than the screen get a **min height** on the Sheet so the frame is 800 (HUG + min height, so it still
  grows when the content is longer). Sam's reference keeps its fixed 444 (its group renamed "Content").
  - Frames (Light / Dark): Home A · approved · none `125:8358` / `209:19150`, approved · temporary credit `125:8385` / `209:19174`,
    tooltip · temporary credit `125:8426` / `209:19198`, review `125:8619` / `209:19359`, declined `125:8639` / `209:19377`, expired
    `125:8659` / `209:19395`, hold `125:8678` / `209:19412`; Home B (= Home A) · application in review `185:1531` / `209:20291`, declined
    `185:1549` / `209:20309`, expired `185:1567` / `209:20327`, hold `185:1584` / `209:20344`. Longer homes are unchanged (the note already
    sits at the end).
  - Demo: Home's sheet is at least as tall as the space down to the tab bar (`min-height`, flex column) and the legal note is pushed to its
    bottom (`margin-top: auto`) — in the component (`CS.HomeSheet` or whichever holds the sheet + legal), not in a page. Check at 360 / 390 /
    430 wide, and with a short phone where the content is longer than the screen (the note then just follows the content).

- **2026-11-18 · Tokens bound on everything above** (owner's hard rule, now in CLAUDE.md) — every gap, padding, size, radius and stroke in
  the changed sheets and components is bound to a variable (~680 bindings): Timeline marker (ring 16 = `scale600`, stroke `border400`; the
  line is now **4 px** = `scale100` with `radiusFull`, was 2 px / radius 1 — no token for those), KV row Type=Detail (height `scale700`),
  the short homes' Content frames, the schedules' Payment / Content / Breakdown / Details frames.
  - No more magic heights: the short homes are the screen frame (800) with **Body and Sheet set to Fill** (the min heights are gone; Sam's
    reference `185:1531` too — its Sheet is Fill instead of a fixed 444). The schedule sheets **stretch** with the screen (constraints
    Stretch, top at 120 = 15 %), instead of a fixed 680. Home sheets' **Handle row** stretches to the sheet (was a fixed 392); the hidden
    "Your coupons" section fills the width (was 328).
  - Demo: nothing new (the demo already uses the tokens); the timeline line is 4 px (`--space-100` / `--radius-full`).

- **2026-11-18 · Token audit of the whole file** (Components page + the live Light / Dark screens; backups, Archive, Parked, Icons and
  Illustrations not touched). Colours, text styles, gaps, paddings, radii and stroke widths: **all bound** (36 paddings in Loan status card
  and Review post fixed). Sizes: every fixed size equal to a token bound (~1,300); layers that run edge to edge set to **Stretch** (260:
  Footer, Scrim, Sheet, Handle row); fixed widths equal to the parent's inner width set to **Fill** (90); size bindings removed from Hug /
  Fill / Stretch layers where they meant nothing (270). No visual change.
  - Still unbound — **sizes with no token** (waiting for Sam): Screens 630 (Header spacer 88 ×192, Body fixed heights 548–708 ×144,
    Footer spacer 60–228 ×120, 328 / 360 widths ×~70, camera / QR / ID / face oval artwork, a few spacers), Components 209 (component
    widths 328 / 360 ×~110, dividers 1 px tall, Pill button 80, Chip 60, Toggle 52, Tab 164, Tooltip 280, artwork sizes).
  - Demo: nothing.
  - Owner's correction: containers are not bound — they Hug or Fill; only components that are meant to be fixed (and bars: headers,
    bottom bars, footers and their slots / spacers) keep fixed, bound sizes (rule in CLAUDE.md). Pass on the live screens: **250 containers
    → Fill, 10 → Hug** (same size, no visual change). Component widths 328 / 360 on the Components page are fine as they are.
  - Still fixed containers on the screens (could not switch without changing the look; for Sam): Body fixed heights 548–708 ×144, small
    slots that are not components (calendar Day 40 ×70, Dot 36 ×62, Num 24 ×24, Item / Option 44 ×30, Loader 96, Badge 48, W 32, Shutter
    72), 328 / 360 widths in rows that are not full width (Support documents ×26, Your coupons ×24, Coupon ×16, Plan / Limit / Point),
    artwork (QR, ID frame, face oval), Spacers 84–134.
  - The sheet has a fixed height, **85 % of the screen** (680 of 800, pinned to the bottom); its Body fills the space between the header and
    the bottom bar, clips and **scrolls** (header and "Got it" stay put).
  - Demo (after the OK): the schedule sheet (screens-home.js / screens-borrow.js, component in cs-ui) — no collapsing, all breakdowns open;
    rows from `CSD.plan().rows` (principal / interest / service, and a final row breakdown — data.js's final row has none today and its
    principal split differs from Figma: 3,280 / 316 / 84); `CS.Sheet` gets a fixed-height option (`85vh`, body scrolls).

- **2026-11-18 · Home A: the top stays put, the sheet rises over it** (owner; interaction, no Figma frame) — `CS.HomeStage`
  (shared/cs-ui/home.js + cs-ui.css, gallery entry "HomeStage"), used by Home A (and Home B's "= Home A" states):
  - The dark top (Home header · dashboard) never moves; scrolling the sheet's content scrolls inside the sheet.
  - Tap the sheet (anywhere but a button / link) or drag the Handle row up → the sheet rises until its top is space-300 (8) under the
    App bar wrap, covering the dashboard (spring CS.MT.SHEET).
  - From there, drag the handle down (any pull) or tap it → back to the resting place. At rest, dragging down pulls the sheet with
    resistance and it springs back on release.
  - The legal note sits at the bottom of the sheet when the content is short (this is also the demo half of "Home with little content").
  - Owner: **Home B works the same way** (its order top with the slider and term chips stays put; the sheet rises over it).
  - Owner: a **quick flick** anywhere on the sheet (not only on the handle) moves it too — flick up at rest → rises (the content keeps
    its scroll); flick down while risen with the content at its top → back to rest. A slow drag just scrolls the content.
  - Owner (reference `125:8426`, A · Home · tooltip · temporary credit): when the **whole sheet fits** at rest (short content), it never
    rises — dragging the handle up moves it a little (with resistance) and it springs back on release; taps and flicks do nothing. Measured
    live (ResizeObserver), so a sheet that grows starts rising again. Checked: review / declined spring back; approved, guest and Home B
    still rise. (The demo's approved home still shows Pay / History until the "Home A without Pay / History" entry is done at the push;
    without that row the 125:8426 case fits and springs back.)
  - Checked at 390×844, Light and Dark: rest / tap / drag up / drag down / pull at rest, slow drag vs flick (touch), Home B's slider at
    rest, no console errors.

- **2026-11-18 · Springs from react-motion** (owner: "spring用这个改一下", github.com/chenglou/react-motion) — `CS.MT` (core.js) now uses
  react-motion's presets (`CS.MT.RM`: noWobble 170/26, gentle 120/14, wobbly 180/12, stiff 210/20; precision 0.01 as rest thresholds) on
  Motion's own spring (same physics, mass 1; the react-motion library itself is not added — it is unmaintained and built for older React).
  Sheets and sliding indicators (tab bar, segments): **noWobble** (was 420/42 and 500/44); toasts: **stiff** (was 520/40). Page changes stay
  the 0.28 s tween. New Tune setting **Springs** puts every spring on one preset to compare (app/index.html). CLAUDE.md motion rule updated.


