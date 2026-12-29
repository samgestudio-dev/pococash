# shared/cs-ui: component index

The shared React components the CashSaya demo is built from. They are **reference** code: the visual and interaction contract to match or port (see the table "Reference, mock or demo-only" in the [root README](../../README.md)).
Plain React 18 with `React.createElement` (`CS.h`); no JSX, no build step. Every component hangs off `window.CS`. Styles are in `cs-ui.css` and use only the tokens (see [tokens/README.md](../../tokens/README.md)).

- **See every state:** Dev Mode → Components (https://samge.studio/devmode/?app=cashsaya), or locally `shared/stage.html?entry=<gallery entry>&state=<index>[&theme=dark]`.
- **States** live in [`shared/gallery.js`](../gallery.js): one entry per component (or a few related ones), with its props and a list of states.
- **Figma** nodes are in the file **CashSaya Core** (`24j0AprGCJZunZCCnZtRfD`), mostly on the Components page. The ids below are the ones named in the code comments; open them as `https://www.figma.com/design/24j0AprGCJZunZCCnZtRfD/?node-id=<id with - for :>`.
- **Props** are listed in the doc comment above each `CS.<Name> = function …` and in the gallery entry's `props` line. Every state is a prop.
- **Load order** (see `app/index.html`): react, react-dom, motion, then `core.js`, `layout.js`, `form.js`, `keyboard.js`, `cards.js`, `skeleton.js`, `home.js`, `loan.js`, `apply.js`.

Rules for changing a component (from [DESIGN.md](../../DESIGN.md) and [docs/decisions](../../docs/decisions/README.md)): make the change in the component, never patch it from a page; add or update its gallery states in the same change; re-check every page that uses it (Dev Mode lists the pages per component).

Generated 2026-11-19 from `shared/gallery.js` and the doc comments; 115 components (skeletons added 2026-11-21: 21 more, `SkeletonRow` removed). When you add a component, add a row here as well.

## core.js · Atoms, helpers and motion tokens (`CS.MT`, `CS.press`, `CS.peso`)

| Component | Purpose | Gallery entry (group) | Figma node |
|---|---|---|---|
| `CS.Icon` | One-colour icon from the Figma Icon/* set, drawn in currentColor. | — | — |
| `CS.Logo` | A bank or e-wallet logo at 32, loaded lazily; `CS.logoFor(name)` finds it. | — | — |
| `CS.LogoTile` | A wallet's or bank's logo as a 48 tile on the brand top, each fitted by hand in `LOGO_TILE` (core.js): its own ground, or a tile (white in Light, a soft black gradient in Dark) with a white version of black and navy logos in Dark. **A new logo gets its place there**; without one it stays on white in both themes. | `LogoTile` (Home) | — |
| `CS.Art` | An illustration from the Figma Art/* set. | — | — |
| `CS.Text` | Text in one of the Figma text styles (`.cs-t-*`). | — | — |
| `CS.Button` | Full-width 56 button; one Primary (ink) per screen, Brand (yellow) on dark tops. | `Button` (Basics) | `10:42` |
| `CS.PillButton` | Pill button for in-content actions, small 36 or large 48. | `PillButton` (Basics) | `10:73` |
| `CS.CircleButton` | Round icon button, 36 / 48 / 56; `onbrand`: a plain white icon on the brand top, no circle. | `CircleButton` (Basics) | `10:110` |
| `CS.Badge` | Small status label (Overdue, Due in n days, Recommended). | `Badge` (Basics) | `18:126` |
| `CS.MaskTrack` | Sliding selection drawn as a mask, so a label never changes colour early; used by SideRail, Segmented. | — | — |
| `CS.Chip` | Selectable chip; On is yellow on dark, ink on light. | `Chip` (Basics) | `18:115` |
| `CS.Toggle` | On / off switch. | `Toggle · Radio · Check` (Basics) | `18:131` |
| `CS.Radio` | Single-choice radio. | `Toggle · Radio · Check` (Basics) | `18:135` |
| `CS.Check` | Checkbox. | `Toggle · Radio · Check` (Basics) | `18:140` |
| `CS.Divider` | Hairline divider, inset 0 / 16 / 64. | `Divider · Band` (Basics) | `30:285` |
| `CS.Band` | The 8 px grey band between page sections. | `Divider · Band` (Basics) | `30:278` |
| `CS.Avatar` | The person's icon; never a name. | `Avatar` (Basics) | `30:277` |
| `CS.KV` | Key-value row; Total, Positive and Detail (breakdown line with an old price) types. | `KV · KVs` (Basics) | `30:264` |
| `CS.KVs` | A list of KV rows. | `KV · KVs` (Basics) | `30:264` |
| `CS.Stack` | Layout helper: a column with a token gap. | — | — |
| `CS.Spinner` | The brand loading ring. | `Spinner` (Basics) | — |
| `CS.Rise` | Content rising in one block after another (CSS keyframes). | — | — |

## layout.js · App frame, page stack, bars, sheets, toasts

| Component | Purpose | Gallery entry (group) | Figma node |
|---|---|---|---|
| `CS.Shell` | The app frame: Motion setup, fills the phone at 1:1. | — | — |
| `CS.Pages` | The page stack with the push / back motion. | — | — |
| `CS.Page` | One screen, with its background (primary, canvas, dark, promo). | — | — |
| `CS.NavBar` | The native bar of every secondary page: back and title. | `NavBar` (Bars and sheets) | `26:121` |
| `CS.SheetHeader` | A sheet's header: title and close. | `SheetHeader` (Bars and sheets) | `30:231` |
| `CS.SectionHeader` | A section's title with an optional action. | `SectionHeader` (Bars and sheets) | `26:136` |
| `CS.BottomBar` | The page's bottom actions (one primary button, optional note). | `BottomBar` (Bars and sheets) | `30:250` |
| `CS.BottomNav` | The three tabs: Home, Pay, Account. Solid black icons (white in Dark), a green capsule behind the open one. No motion. | `BottomNav` (Bars and sheets) | `30:213` |
| `CS.Tabs` | Tabs with one underline; labels wrap to two lines at most. | `Segmented · Tabs` (Forms) | `26:161` |
| `CS.Segmented` | Segmented control (2 or 3 options); the pill slides and can be dragged. | `Segmented · Tabs` (Forms) | `26:193` |
| `CS.Sheet` | Bottom sheet: Handle row, header, body, bottom bar, drag to close; sizes auto / tall / full. | `Sheet · Handle row` (Bars and sheets) | `331:24553` |
| `CS.Toast` | A message dropping in from the top. **Not to ship: the native app draws toasts** (API.md → Native bridge, T1); this is the look to copy. | `Toast · Toasts` (Bars and sheets) | `30:214` |
| `CS.Toasts` | The toast stack; a new toast covers the one before. Demo only, as above. | `Toast · Toasts` (Bars and sheets) | `30:214` |
| `CS.Tooltip` | Tooltip with an arrow, dark or light. | `Tooltip` (Bars and sheets) | `86:309` |
| `CS.FloatingPill` | Large pill floating bottom-right, with the one shadow. | `FloatingPill` (Bars and sheets) | `175:13766` |
| `CS.PageGradient` | The faint top gradient of tab pages. | — | `94:307` |
| `CS.TuneButton` | Opens the Tune panel. Demo-only. | — | — |

## form.js · Fields and inputs

| Component | Purpose | Gallery entry (group) | Figma node |
|---|---|---|---|
| `CS.TextField` | Text field with label, helper / error and every state as a prop. | `TextField` (Forms) | `18:70` |
| `CS.SelectField` | A field that opens a list. | `SelectField` (Forms) | `57:229` |
| `CS.TextArea` | Multi-line field with a counter: 96 high, then as tall as its text, up to 500 characters. | `TextArea` (Forms) | `57:340` |
| `CS.SearchField` | Search field with an optional action icon at the right. | `SearchField` (Forms) | `18:96` |
| `CS.OTP` | Six code cells with a hidden input for the keyboard. | `OTP` (Forms) | `18:77` |
| `CS.AmountField` | An amount with its range and an edit pencil. | `AmountField` (Forms) | `34:329` |
| `CS.Consent` | A tick box with its sentence and links. | `Consent` (Forms) | `34:328` |
| `CS.OptionCard` | A choice card. | `OptionCard` (Forms) | `34:319` |
| `CS.UploadTile` | Tile for adding a photo or file. | `UploadTile · FileRow` (Forms) | `57:241` |
| `CS.FileRow` | A file uploading, done or failed. | `UploadTile · FileRow` (Forms) | `57:291` |
| `CS.SelfieViewfinder` | The selfie ring with its states. | `SelfieViewfinder` (Forms) | `57:374` |
| `CS.ProgressSteps` | The steps bar (n of 4). | `ProgressSteps` (Forms) | `34:372` |
| `CS.StepBar` | Applying steps fixed under the nav bar, outside the scroll. | `StepBar` (Bars and sheets) | `58:3545` |
| `CS.ChatComposer` | Type a message and send; `disabled` while the thread loads. | `ChatComposer` (Rows and cards) | `187:15104` |

## keyboard.js · The phone's keyboard (owner 2026-12-23)

No component: it works by itself for every `CS.Page` and `CS.Sheet`. The bottom bar sits on the keyboard, the content between the bars scrolls, the field in use shows whole (label, helper, error). `CS.hideKeyboard()` closes it,
`CS.keyboardMoved()` places things again after the page or the sheet changed. **In a native app** use the system's own: iOS `keyboardLayoutGuide` / SwiftUI's keyboard safe area, Android `WindowInsets.ime` with `adjustResize`; the bar then
follows the keyboard frame by frame. Keep the rules: what stays, what scrolls, 16 clear, and the bottom bar behind the keyboard when a whole field doesn't fit.

## cards.js · Rows, cards and content blocks

| Component | Purpose | Gallery entry (group) | Figma node |
|---|---|---|---|
| `CS.ListRow` | List row (min 56): icon or logo, title, subtitle, trailing chevron / value / toggle / radio / pill; disabled state. | `ListRow` (Rows and cards) | `26:94` |
| `CS.AccountHead` | The Account tab's brand top: the masked number (never a name) → Manage account; loading and logged-out states. | `AccountHead` (Rows and cards) | — |
| `CS.LinkSection` | Plain rows with an icon, a title above them or none, split from the next section by a grey band (Account: no cards). A row can carry a sub (negative tone), or no chevron (Log out). | `LinkSection` (Rows and cards) | — |
| `CS.AccountFoot` | The end of Account: the company and the app version; `social`: one row of social logos above them (hidden for now). | `AccountFoot` (Rows and cards) | — |
| `CS.LoanStatusCard` | The one payment Home shows: amount, badge, due date, "Pay now"; `none`: the same card with "No payments due" and a check. | `LoanStatusCard` (Rows and cards) | `34:263` |
| `CS.InfoCard` | Card with a title, text and an action (small pill or large button). | `InfoCard` (Rows and cards) | `68:479` |
| `CS.PageDots` | Dots under paged content. | `Pager · PageDots` (Rows and cards) | `342:25445` |
| `CS.Pager` | Paged content: the pages follow the finger and snap; Next scrolls. | `Pager · PageDots` (Rows and cards) | — |
| `CS.Notice` | One line of help or warning in a tone. | `Notice` (Rows and cards) | `34:310` |
| `CS.MessageCard` | An inbox message; unread has a blue dot. | `MessageCard` (Rows and cards) | `39:344` |
| `CS.PaymentRow` | A payment to tick on the Pay tab, with a detail button. | `PaymentRow` (Rows and cards) | `39:332` |
| `CS.ExpandableCard` | A card that opens. | `ExpandableCard` (Rows and cards) | `57:329` |
| `CS.EmptyState` | Empty state: art, title, one line; no invented actions. | `EmptyState · Result` (Rows and cards) | `34:340` |
| `CS.Illustration` | Placeholder box for art not drawn yet. | `Banner · Illustration` (Rows and cards) | `34:170` |
| `CS.WebEmbed` | A web page inside a page (iframe), as tall as it reports; hidden, or a grey box, until ready. Gives the page our colours for the theme now on (`look`). | `WebEmbed` (Rows and cards) | not in Figma yet |
| `CS.Banner` | Promo banner (placeholder without an image). | `Banner · Illustration` (Rows and cards) | `68:1320` |
| `CS.PromoTag` | Blue tag for the early-settlement waiver. | `PromoTag · FooterStrip · SavingsStrip` (Rows and cards) | `103:11041` |
| `CS.FooterStrip` | The blue strip at a card's foot. | `PromoTag · FooterStrip · SavingsStrip` (Rows and cards) | `136:67` |
| `CS.SavingsStrip` | Savings strip. | `PromoTag · FooterStrip · SavingsStrip` (Rows and cards) | `34:270` |
| `CS.Tile` | A square tile with icon and label. | `Tile` (Rows and cards) | `30:74` |
| `CS.ChatBubble` | Chat bubble, in or out. | `ChatBubble` (Rows and cards) | `34:389` |
| `CS.Stars` | Review stars. | `WelcomeHero · Stars · LetterHeader` (Rows and cards) | — |
| `CS.ReviewCard` | Older review card (sample reviews). | `ReviewPost · RatingSummary · ReviewCard` (Rows and cards) | `39:276` |
| `CS.ReviewPost` | Google Play-style review with thumbs votes. | `ReviewPost · RatingSummary · ReviewCard` (Rows and cards) | `167:590` |
| `CS.RatingSummary` | Score, count and star bars. | `ReviewPost · RatingSummary · ReviewCard` (Rows and cards) | `167:610` |
| `CS.QuickActionCard` | Quick action card (in the library, unused on Home since 2026-11-18). | `QuickActionCard · QuickActions` (Rows and cards) | `166:610` |
| `CS.WelcomeHero` | The welcome hero for new users. | `WelcomeHero · Stars · LetterHeader` (Rows and cards) | `39:290` |
| `CS.PageHead` | The big title of a secondary page, optionally with a round icon. | `PageHead · SubmittingCard` (Rows and cards)<br>`PageHead · icon · Article · sections` (Rows and cards) | `63:5753` |
| `CS.SubmittingCard` | The card on Borrow · submit · sending. | `PageHead · SubmittingCard` (Rows and cards) | — |
| `CS.Result` | A full-page outcome (art, title, text). | `EmptyState · Result` (Rows and cards) | — |
| `CS.LetterHeader` | The A-Z letter over a bank list. | `WelcomeHero · Stars · LetterHeader` (Rows and cards) | — |
| `CS.ListLabel` | Small caps label over a group of rows. | `ListLabel · Steps` (Rows and cards) | — |
| `CS.ListGroupHeader` | A group title inside a list, with an optional Recommended badge. | `ListGroupHeader` (Rows and cards) | `441:29136` |
| `CS.SideRail` | Categories beside a list; the selected ink card slides and can be dragged. | `SideRail` (Rows and cards) | `441:29135` |
| `CS.RailList` | SideRail beside a list of groups: tap to jump, scroll to follow (Choose how to pay). | `RailList` (Rows and cards) | `48:2981` |
| `CS.Steps` | A numbered how-to; items with a title and a line are stages joined by a line. | `ListLabel · Steps` (Rows and cards) | `48:3202` |
| `CS.Promises` | What we promise, side by side: a small picture and one line each. | `Promises` (Rows and cards) | — |
| `CS.LicenceCard` | The licence as a bank card; a tap opens its page. `hover`, off by default and for the website alone: the mouse turns the card and the light goes along (a finger doesn't). | `LicenceCard` (Rows and cards) | — |
| `CS.HoloGlow` | Its metal and light: `mark` cuts the app's symbol into it as a mirror; the light follows the phone from the way it is held when the card opens (WebGL, a still picture without). Runs only while somebody can see it. | `LicenceCard` (Rows and cards) | — |
| `CS.QRCard` | The QR code to scan (drawn from a seed in the demo: mock). | `QRCard` (Rows and cards) | `48:3301` |
| `CS.Article` | A message or help / legal article with optional headed sections. | `Article` (Rows and cards)<br>`PageHead · icon · Article · sections` (Rows and cards) | `49:3722`, `61:5993`, `63:5850` |
| `CS.StepReward` | An applying step is done: the five-piece ring gains a piece and the amount grows. A tap skips it. | `StepReward` (Bars and sheets) | not in Figma yet |
| `CS.Splash` | The opening screen. | `Splash · BrandHead` (Rows and cards) | `63:6274` |
| `CS.BrandHead` | App name and version on About. | `Splash · BrandHead` (Rows and cards) | `63:5588` |
| `CS.CopyRow` | A labelled value, with a copy button when it is a number to copy; `CS.CopyRows` lists them, boxed or `plain`. | `CopyRow · ImageSlot · Feedback` (Rows and cards) | `63:5753` |
| `CS.ImageSlot` | Slot for a picture from the business (BIR seal); a skeleton until it has loaded. | `CopyRow · ImageSlot · Feedback` (Rows and cards) | `63:5803` |
| `CS.Feedback` | "Was this article helpful?" Yes / No. | `CopyRow · ImageSlot · Feedback` (Rows and cards) | `61:5993` |

## skeleton.js · Loading placeholders (owner 2026-11-21)

Shown while a page's first read is out (`APP.useLoad`); Tune → Network → "Stuck loading (skeletons)" (`net=hold`) keeps them on screen. They reuse the real components' layout classes, so nothing moves when the data arrives.

| Component | Purpose | Gallery entry (group) | Figma node |
|---|---|---|---|
| `CS.Sk` | One skeleton block: bgTertiary, the 1.4 s sweep (a translated pseudo-element), breathing under reduced motion; `dark` on a fixed-dark top. | `Sk · SkText · SkLines · SkCircle` (Loading (skeletons)) | — |
| `CS.SkText` | A text line while it loads: a bar of the spec height centred in the text style's line height, so rows keep their height. | `Sk · SkText · SkLines · SkCircle` (Loading (skeletons)) | — |
| `CS.SkLines` | A paragraph of bars (100 %, …, 70 % last). | `Sk · SkText · SkLines · SkCircle` (Loading (skeletons)) | — |
| `CS.SkCircle` | An icon, logo, avatar or round badge while it loads. | `Sk · SkText · SkLines · SkCircle` (Loading (skeletons)) | — |
| `CS.skBar` | Helper: the bar height for a text style. | — | — |
| `CS.Placeholders` | The loading region: one `role="status"` "Loading", contents aria-hidden; takes the region's real layout class. | `Placeholders` (Loading (skeletons)) | — |
| `CS.SkPaymentRow` | The Pay tab while H1 loads (like PaymentRow). | `SkPaymentRow` (Loading (skeletons)) | — |
| `CS.SkMessageCard` | Inbox while K1 loads (like MessageCard). | `SkMessageCard` (Loading (skeletons)) | — |
| `CS.SkListRow` | A ListRow while it loads: fixed words real, data as bars (FAQ topics, Manage account, method rows). | `SkListRow` (Loading (skeletons)) | — |
| `CS.SkKV` | A KV row with the label real and the value a bar. | `SkKV · SkAmountField · SkSteps` (Loading (skeletons)) | — |
| `CS.SkAmountField` | AmountField while it loads: label real, amount and line as bars. | `SkKV · SkAmountField · SkSteps` (Loading (skeletons)) | — |
| `CS.SkSteps` | Numbered how-to steps while they load. | `SkKV · SkAmountField · SkSteps` (Loading (skeletons)) | — |
| `CS.SkArticle` | Message, help article, legal document while they load. | `SkArticle` (Loading (skeletons)) | — |
| `CS.SkChat` | The chat thread while it loads: bubble-shaped blocks, in / out. | `SkChat` (Loading (skeletons)) | — |
| `CS.SkMethodList` | Choose how to pay while H2 loads: the rail and the method rows. | `SkMethodList` (Loading (skeletons)) | — |
| `CS.SkLoanCard` | Home's loan card while it loads. | `SkLoanCard · SkSection` (Loading (skeletons)) | — |
| `CS.SkSection` | A section whose title comes from the server: the title as a bar. | `SkLoanCard · SkSection` (Loading (skeletons)) | — |
| `CS.SkQRCard` | The QR card while H3 loads: the code a 200 block. | `SkQRCard` (Loading (skeletons)) | — |

## home.js · Home and Borrow tops

| Component | Purpose | Gallery entry (group) | Figma node |
|---|---|---|---|
| `CS.TransferRoute` | The money's way from PocoCash to the person's wallet or bank, in the button's place on the dark top: a neon light runs along a line, the logo answers with a ring. | `TransferRoute` (Home) | — |
| `CS.HomeHeader` | Home's dark top (offer, status, welcome; `route`: a TransferRoute instead of the button; `loading`: App bar real, the rest skeleton); fixed-dark in both themes. | `HomeHeader` (Home) | `161:618` |
| `CS.AmountSlider` | The Borrow amount slider. | `HomeOrderHeader · AmountSlider · TermChips` (Home) | — |
| `CS.TermChips` | Term chips (the yellow pill is the one picked). | `HomeOrderHeader · AmountSlider · TermChips` (Home) | — |
| `CS.HomeOrderHeader` | The Borrow page's dark top: back bar, amount, slider. | `HomeOrderHeader · AmountSlider · TermChips` (Home) | `317:639` |
| `CS.BorrowHeroCard` | The dark borrow card. | `BorrowHeroCard` (Home) | `128:561` |
| `CS.HomeSheet` | The white sheet over a dark top. | `HomeSheet · Section · Legal` (Home) | — |
| `CS.HomeStage` | Home, Borrow, Pay and Account: the dark top stays, the sheet rises over it and can be dragged from anywhere on it. Its drag comes before what stands on it, which answers only a tap. | `HomeStage` (Home) | — |
| `CS.QuickActions` | Two QuickActionCards side by side (unused on Home). | `QuickActionCard · QuickActions` (Rows and cards) | — |
| `CS.ThemeToggle` | The Account header's Light / Dark switch; the moon turns into the sun and back (GSAP). | `ThemeToggle` (Home) | `199:660` |

## loan.js · Loan pieces used on several pages

| Component | Purpose | Gallery entry (group) | Figma node |
|---|---|---|---|
| `CS.Section` | A titled block with the page margin. | `HomeSheet · Section · Legal` (Home) | — |
| `CS.Legal` | The operator's small print at a page's foot. | `HomeSheet · Section · Legal` (Home) | — |
| `CS.OrderDetails` | The Borrow order numbers, schedule link and note; a row with no value is a skeleton bar. | `OrderDetails · PaymentSchedule` (Rows and cards) | `136:86` |
| `CS.TimelineMarker` | Ring and line beside each payment in the schedule. | `TimelineMarker` (Rows and cards) | `278:645` |
| `CS.PaymentSchedule` | The schedule sheet: every payment open, with its breakdown. | `OrderDetails · PaymentSchedule` (Rows and cards) | `45:2030` |

## apply.js · Applying and verifying

| Component | Purpose | Gallery entry (group) | Figma node |
|---|---|---|---|
| `CS.CameraView` | Full camera screen for the ID (front, back, passport) and the face check; dark in both themes. | `CameraView` (Applying) | `461:30436`, `461:30368`, `461:30402`, `476:31306` |
| `CS.Calendar` | Date picker with month / year steppers. | `Calendar` (Applying) | `58:4173`, `461:30267`, `461:30266`, `87:9026` |
| `CS.Suggestions` | Finishes an email address as it is typed. | `Suggestions` (Applying) | `84:8169` |
| `CS.AccountCheck` | The account the money goes to, read back before sending: logo, name, kind, the whole number in groups. | `AccountCheck` | not in Figma yet |
| `CS.PlacePicker` | Region → province → city, or search; locate button. | `PlacePicker` (Applying) | `58:4029`, `87:9228`, `87:9407` |

## tune.js · tune.css · the Tune panel (demo-only)

`window.CSTune` (not a `CS.*` component): the panel that switches states you cannot reach by tapping (account, loan, theme, outcomes). Its settings are declared in `app/index.html`; any setting also works in the address (`?loan=overdue`). Do not ship it: in production these states come from the server (API.md §3 lists which Tune settings are server states).

## Assets

| Folder | What | Notes |
|---|---|---|
| `assets/icons/` | 76 one-colour SVG icons (Lucide style, `currentColor`) | Drawn by `CS.Icon`; names match Figma `Icon/*` |
| `assets/logos/` | 51 bank and e-wallet logos, 32 × 32, optical sizing baked into the viewBox; `<name>-dark.svg` = the version for a dark tile | Drawn by `CS.Logo` and `CS.LogoTile`; some are still bitmaps inside SVG (see DESIGN.md "Known gaps"). In production, prefer the server's `logoUrl` (API.md F1 / H2) and keep these as a fallback |
| `assets/art/` | 35 illustrations (webp) | Drawn by `CS.Art`; names match Figma `Art/*` |
