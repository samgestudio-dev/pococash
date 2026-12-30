> **Internal working file** (the AI agents' working guide), not part of the developer contract. Developers and QA: start at [README.md](README.md).

# CashSaya app demo — agent guide

A phone-first React demo of the CashSaya app (Philippine lending), built from the Figma file **CashSaya Core**
(`24j0AprGCJZunZCCnZtRfD`: components, tokens, and the screens on page "Screens · Core", Light and Dark sections). The repo is private:
the Cloudflare Worker in `samgestudio-dev/devmode-platform` (`worker/`) serves `main` at samge.studio to people signed in with their own account
(owner, 2026-12-23: a role, and the projects ticked for it, on https://samge.studio/admin/).

- The app: https://samge.studio/cashsaya/app/ (https://samge.studio/cashsaya/ goes there too) · Dev Mode: https://samge.studio/devmode/?app=cashsaya
- Opened and tested on real phones (iOS Safari, Android Chrome). No playground / picker page (owner).
- The owner (Sam) is a designer; reply in plain language.
- **Design system: `DESIGN.md`** (the Figma Foundations pages as text: tokens, type, spacing, components, motion, rules).
- **Product rules: `PRODUCT.md`** — each loan applied for on its own (单笔单批), one at a time (owner, 2026-12-22), no credit line, "pay" never "repay". Read it
  before writing any copy or state.

## The design is a draft (owner, 2026-11-18)

Figma is not final and the demo will change a lot. Keep everything easy to change. PocoCash is a new package, so `devmode/data/iterations.js` holds
**one entry, the baseline** (everything up to 2026-12-23; owner). Statuses are all `draft`, there are no snapshots or `devmode-*` tags. Never add an
iteration or a version number here, also when the design is final: later changes go into the change record below.

## The change record: the rules of GitHub pull requests (owner, 2026-12-23)

Dev Mode → Changes (改动) reads `devmode/data/changes.js` (fields and rules in its header). The owner never deals with numbers: Claude keeps it.
- **One entry = one change with one purpose**, its title says what changed. A request with several purposes (a feedback list, "smaller text" + "the sheet
  can't be dragged") = several entries. Never group by push or by day. One type (feature, improvement, fix, removal, docs), one or more areas.
- **Open** = done and committed, not pushed. The owner asks for more on the same thing before the push → same entry, updated. **Merged** = pushed: never
  edited again; a later change to it is a new entry with `related: [n]`.
- **A change taken back** (its entry says so in its title): also write it into `undone` in `changes.js`, `{ its id: [the ids it took back] }`. Those stay merged; Dev Mode and the MCP then mark them, so nobody builds them.
- Add or update the entry in the same commit as the change: why, how to check, pages, components (and scenarios, figma, api when they apply). The commit
  message ends with a line `Change: #n`, above Co-Authored-By. One commit = one change; two purposes = two commits.
- **Scenarios change with the app** (owner, 2026-12-23): a change to a flow, a page or its copy also updates every scenario step and note that mentions it (`devmode/data/scenarios.parts/`,
  then `node tools/build-scenarios.mjs`), in the same commit. The check finds steps on what is gone and quotes the app no longer says; what else a note tells about the old way, grep yourself.
- **Dev Mode keeps up by itself** (owner, 2026-12-24: the demo changes all the time, and he must not have to say so there). After every push the workflow *Dev Mode live* (`tools/devmode-live.mjs`) makes the code
  index, the scenarios and the list of texts from the code, and Dev Mode and its MCP show them. What no program can know belongs into the change that causes it: a page, sheet or state added, renamed or deleted, a new
  Tune setting (`devmode/data/pages.js`), its scenario, the kind of a new text. `node tools/devmode-live.mjs --check` lists what is missing, and `tools/changes.mjs` stops on it. What is none on purpose is said once:
  `NOT_PAGES`, `NOT_STATES` in `pages.js`, `unreachable` and `notWords` in `scenarios.parts/_tail.js`. These files go with any change: they need no place in a scope.
- **Hidden for now = archived** (owner, 2026-12-29: the hidden pages have a tab of their own in Dev Mode, to look at and to use as they are when the feature ships; they don't belong in the list of pages). A page, or one state of
  it, that the app no longer shows and whose code stays gets `archived: AWAY.<function>` in `devmode/data/pages.js`, in the change that hides it: since when, why, how it comes back. Dev Mode → Design → Archive lists it, and AIs
  are told not to build it. The scenarios whose main path leads through it go along by themselves (owner, 2026-12-29) and come back with it: keep them up to date, mark nothing. The owner says a feature ships: do what its
  `back` says, take its `archived` off, and switch it on in `BASE` if it has a switch.
- **What a change really does to the pages** (owner, 2026-12-25): `node tools/devmode-moves.mjs` opens every state of every page and component as it is on `origin/main` and as it is here (Chrome, about two minutes) and
  lists every element that is another one, by its cause, and every page that doesn't open. **Run it before `merge`**: a page in it that you didn't mean to change is a neighbour you broke; put it right, or name it in the entry.
  After every push the workflow *Dev Mode moves* does the same and puts it on the branch `devmode-moves`; Dev Mode → Changes and its MCP show it. Its files in `devmode/` are the platform's, copied.
- **Stay strictly inside the request** (owner, 2026-12-23): change only what was asked. Write the entry first, with its `scope` (the files it may touch), then edit. Anything else you notice (a bug, a
  cleanup, old wording) is reported, not fixed; no refactoring, renaming or reformatting on the way. A scope grows only when the owner asks for more, never to make the check pass.
- **Dev Mode's own changes stay apart** (owner, 2026-12-23): an entry about Dev Mode itself has the area `devmode` and no other. It keeps its number and scope check in `changes.js`, but Dev Mode →
  Changes and the MCP don't show it. What is new in Dev Mode is in its account menu → Version updates (版本更新; `versions.js` in the platform repo): **write one only when the owner says
  「版本更新」**, never on your own, not at a push either. How: the platform's `AGENTS.md` → "Version updates".
- **Text updates are the one exception** (owner, 2026-12-24): texts approved in Dev Mode → Strings come as commits of their own, `Texts T5: …`, with a number and a record (`devmode/texts/T5.json`)
  and no entry here. Dev Mode makes them and only Sam starts them. Never write one by hand, never change a record, never `git revert` one: **`devmode/texts/README.md`** says how to put one in, check it and
  take it back. They land on `main` by themselves: `git pull --rebase` before you start and before `merge`; a push refused after `merge` because of one: `git pull --no-rebase`, then push.
- **Not by the rules = no merge** (owner, 2026-12-23): a commit with no `Change: #n`, with two of them, or with a file outside the scope stops `tools/changes.mjs`, and `merge` with it.
  Never go round it (no hand-written `merged`, no push without `merge`).
- `node tools/changes.mjs` checks it: run it before every commit. At a push: `node tools/changes.mjs merge` turns every open entry into merged with its
  commits; commit that ("Changes: mark #n merged"), then push both together. Never rebase or amend after `merge`: the commit ids would be wrong.

## Figma first, then the demo, then push (owner, 2026-11-18)

Changes are made in Figma first. Each one is written into `FIGMA-CHANGES.md` the moment it is made (frame / component, node ids, what
changed, what the demo needs). Two separate steps follow, each only when the owner asks — don't mix them up (owner):
- **"Sync the demo" (同步到本地 demo)**: bring the local demo up to date from the "To do in the demo" list (not by comparing the whole
  canvas), check it on the local server, and move the entries to "Demo changes already made". Then commit (not push).
- **"Push" = push to GitHub**: commit and push what is ready in one go, then move the entries to "Done" with the commit.
The change record's open entries become merged in the same push (`node tools/changes.mjs merge`, above).
- **Commit after every finished task** (owner, 2026-11-19: "每次做完commit，本地接口可以看到实时的更新"): once a change is done and
  checked, commit it locally (never HANDOFF.md; no push unless asked) and bump the `?v=` stamp in app/index.html and shared/stage.html when
  JS / CSS changed. Keep the local server running (`tools/phone-server.command`, port 8787: it serves the working folder and reloads the
  page when a file changes), so the owner sees each change live.

## Every Figma value is a token (owner's hard rule, 2026-11-18)

Everything made or changed in Figma is bound to the file's variables and styles — no raw numbers or colours, ever:

- **Colours**: fills and strokes bound to the colour variables (`content/*`, `background/*`, `border/*`), Light and Dark from the modes.
- **Text**: a text style (`Heading/*`, `Label/*`, `Paragraph/*`, `Mono/*`), never loose font settings.
- **Spacing**: every gap and padding (zeros too) bound to `scale*` (`scale0` 0, `scale100` 4 … `scale3200` 128, `scaleNegative600` −16).
- **Sizes** (owner, 2026-11-18): containers (frames) are never bound — they **Hug** or **Fill** (or Stretch, for a layer pinned to the
  screen). Only a **component** (or a shape inside one: a ring, a line, an icon slot) whose width / height is *meant* to be fixed gets a
  fixed size, bound to `scale*`. A component's width on the canvas (328 / 360, used at Fill in pages) is not a fixed size and stays unbound.
  Bars are fixed on purpose and keep their bound sizes: headers (Nav bar, Sheet header and their Leading / Trailing slots), Bottom bar,
  Bottom nav, Footer, Status bar, and the screens' Header / Footer spacers that keep room for them.
  If a fixed size has no token, ask Sam about a new token rather than typing a number.
- **Radius** to `radius*` (`radiusFull` for pills and lines), **stroke width** to `hairline` / `border*`.
- Only positions (x / y), the screen frame itself (360 × 800) and **artwork** (QR, ID frame, face oval, illustrations: fixed size,
  owner) are plain numbers.
- After a change, check it: walk the changed nodes and list any unbound gap, padding, size, radius or stroke (instances take theirs from
  the component — bind the component). Report what is left, never leave it silently.

## Components first (owner's rule — every project)

A new piece of UI is made in the component library first, then pages use it: `shared/cs-ui` (React, configurable) with its states in
`shared/gallery.js` (Dev Mode → Components draws them through `shared/stage.html?entry=&state=`). Every state is a prop; a change to a piece
(a colour, a spacing, a new state) is made in the component, never patched from a page. Pages (`app/screens-*.js`) only place components and
hold the flow. Add the gallery entry in the same commit as the component.

## Layout

```
app/index.html          the app: Tune settings, then tokens, cs-ui, data.js, app.js, screens-*.js
app/data.js             one set of numbers (window.CSD): credit, the loan model, the loan being repaid, sample content
app/app.js              the flow (window.APP): stack of pages over three tabs, sheets, toasts, theme, APP.useLoad
app/screens-home.js     Home (the dashboard; Home B was binned 2026-11-18) + the ordering sheets (schedule, verify, code, amount)
app/screens-auth.js     log in, sending code, code, permissions, contact us
app/screens-borrow.js   the Borrow page (Home B's order page as its own page) → submitting → submitted; withdrawal method + bank list
app/screens-repay.js    the Repay tab: payments to tick, detail, scam tips, how to pay, paying (app / QR / transfer / return), a failed payment
app/screens-account.js  the Account tab (theme switch in the header), log out, inbox, message
app/screens-more.js     Loans (history, a loan's record, cancel), Help (FAQs, search, topic, article, chat), Settings (about, SEC, BIR, legal,
                        manage account, delete account; `app-permissions` is archived, never opened: owner, 2026-12-29), System (splash, error, offline, page missing, rating sheets)
app/screens-apply.js    applying, 5 steps (`kyc-estimate` is an archived draft, never opened: owner, 2026-12-25): email + marital status → ID + camera, check details → selfie guide → selfie → two trusted contacts → account; the face check for a changed account; change phone number
app/ph-places.js        the Philippines' regions → provinces → cities (PSA PSGC), for the place picker
site/                   the website (owner, 2026-12-29), one page, English, no build step: index.html (its words; those in the ring and the sentence under the choice of payments are in site.js, index.html has that sentence only for a page without JavaScript; what must change before it goes public is at its top), site.css (the tokens; its own sizes and
                        motion as --s-*), bits.js (animations adapted from React Bits, licence-react-bits.txt stays with it), site.js (the bar, the ring of payments, the film, the app's `CS.LicenceCard` with `hover`),
                        img/ (four pictures of the app; the film of the first view, `film/`, with its first picture, and the photo at the end, which has no animation of its own (owner): whole scenes with real-looking Filipino people in smart casual, the gradient over them is CSS, never in the file). The same rules as the app: "pay",
                        no cost example, no "credit limit"; under “Pay a little at a time” the small final payment isn't named and the 180 days are one very small line under the ring, no confetti, no message over the first view (owner, 2026-12-30). How that ring answers is settled (owner, 2026-12-30: “don't change the pie's interaction”): a piece pointed at is lit at once, with a ring of light that stays while it is pointed at; the light takes the nearer way and stops at the middle of its outer edge; the number turns with inertia; pieces already paid are `lime50`. Its motion may cost more than the app's (owner, 2026-12-30), but no background animations (the film in the first view is the picture there, by his order); it stays smooth, stands still with reduced motion, and every fact is there without JavaScript.
                        On a phone the film is the ground of the first view and the words stand on it over a black veil; it has no pause button (owner, 2026-12-30). The website never asks for a phone's movement: the app's card does, the one with `hover` doesn't (owner).
                        Made for slow lines (owner, 2026-12-30): the words and the photo come first; the film is four shots, each a file in two weights (`-light` for a slow line), fetched one by one after everything else and played only when whole, so it never stops to wait; the rest
                        comes when somebody gets near. A new film: the same 16 files (sizes in the website's own CLAUDE.md), and `photo-hero*.webp` is the very first picture of the first shot.
                        Safari on an iPhone or iPad (iOS 26): nothing that can stand still (`sticky`, a fixed layer) may touch the screen's top or foot there, or Safari fills its bars with one solid colour and cuts the page off; so the first view and the four steps go along with the page there.
                        The wordmark in its footer is filled with Pixel Blast, the brand's green only, no outline, no animation as it comes in (owner: here and nowhere else). A number, the company or one of the four screens changed → `node tools/site.mjs`
shared/cs-ui/           components: core.js (atoms, motion tokens CS.MT), layout.js (pages, bars, sheets, toasts), form.js, keyboard.js, cards.js,
                        home.js, loan.js, apply.js (camera, calendar, suggestions, place picker), tune.js/.css (the Tune panel), cs-ui.css (tokens only), assets/icons (SVG, currentColor), assets/art (webp)
shared/cs-ui/reward.js  CS.StepReward (the ring between applying steps)
shared/cs-ui/licence.js CS.LicenceCard (the SEC licence as a bank card) and its glow, CS.HoloGlow (WebGL)
shared/gallery.js       every component's states · shared/stage.html draws one (Dev Mode's canvas)
shared/strings/         every text by id: en.js (the source), tl.js (Taglish), i18n.js (`tx`, the language, ?lang=, ?strings=1)
tokens/                 tokens.css / tokens.json from Figma variables (tools/build-tokens.py); Light + Dark ([data-theme])
assets/fonts/           Nunito Sans for text and numbers (owner 2026-11-21) — variable, ₱ and ñ included, OFL
vendor/                 react@18.3.1, react-dom@18.3.1, motion@14.4.0, gsap@3.15.0 (only the theme switch's sun ↔ moon) — no CDN, no build step
devmode/                what Dev Mode reads: app.js (the adapter), data/pages.js, index.js (made by tools/devmode-index.py), iterations.js, changes.js,
                        status.js, figma-links.js; inspector.js, upkeep.js, spot.js, look.js, locate.js and moves.js (copies of the platform's js/: never change them here)
tools/                  build-tokens.py, devmode-index.py, devmode-live.mjs (what Dev Mode still misses: --check; what the workflow makes on a push), devmode-moves.mjs (what a change really does to the
                        pages, before a push and after it), devmode-mcp-data.mjs (these three the same in every app's repo), site.mjs (the website's pictures of the app; --check: its numbers are the app's),
                        changes.mjs (checks the change record, marks it merged), dev-server.py (local server for a phone on the same
                        Wi-Fi: `python3 tools/dev-server.py`, serves /cashsaya/…, reloads the page when a file changes;
                        phone-server.command: one click — port always 8787, restarts the server if it stops, warns when the
                        Mac's address changes; iPhone by cable: http://<Mac name>.local:8787/cashsaya/app/ — the server listens on IPv6 too, so this
                        works over the cable even without a Personal Hotspot address)
```

## Rules

- **Responsive, no zoom** (owner): the app fills the phone's width at 1:1 (`width=device-width`); no fit modes, no capped zoom. Under 390 wide
  the text styles from 24 up go one step down by themselves (tokens: Type scale, Compact; owner, 2026-12-23: 48→40, 36→32, 32→28, 28→24, 24→22); 20 and smaller, buttons
  and tap targets never change; 340 and under also gets a 12 margin. Never set a size for a width in a page. Check at 320, 360,
  390 and 430 px wide.
- **Sizes in rem** (1rem = 16 design px), from the tokens; px only for hairlines and shadows. Styles only from the tokens (`--content-*`,
  `--bg-*`, `--border-*`, `--space-*`, `--radius-*`, text classes `.cs-t-*`); a value with no token goes in `:root` of cs-ui.css as `--cs-*`.
- **Sheets** (owner, 2026-11-18): every bottom sheet has the Handle row (Figma `Handle row` 331:24553) and the same drag — `CS.Sheet`
  draws both; never a sheet without them, in Figma or the demo.
- **Pages and lists bounce** (owner, 2026-11-19: "只要是有列表的都可以"): every page and every scrolling list can be pulled past its ends (the
  phone's own bounce / stretch), short ones too — a 1px float (cs-ui.css) plus `overscroll-behavior: contain`. Lists: the open Home / Borrow
  sheet (`CS.HomeStage`, not at rest), sheet bodies, the city picker, Choose how to pay's list. In a sheet or HomeStage a pull down at the
  list's top still drags the sheet. Exceptions, which stay still: pages with their own gesture (`CS.Page({ still: true })` — Home and Borrow
  pages (their sheet's list bounces), the cameras / face check, the splash), the date wheel (its mask), the side rail (a MaskTrack),
  horizontal rails / pagers.
- **Light and Dark**: everything follows `[data-theme]` on `<html>`. In Dark the sheet on Home, Pay, Account and Borrow is lighter than a plain page (`--cs-sheet-dark`; owner, 2026-12-28: it must come off the black top). A surface that stays dark in both themes (Home's top, `CS.HomeHeader`)
  sets `data-theme="light"` on itself, so its inverse colours don't flip in Dark. Test both themes (Tune → Theme, or the Account header's switch).
- **The phone's bars above and below the page** (owner, 2026-12-23: Safari's top must not stay white) continue the page: the top one the colour of the page's own top,
  the bottom one that of its foot. `CS.tintTop` (layout.js) reads both from what is on screen (ground, nav bar, bottom bar, splash, camera, reward, an open sheet and
  its scrim) and sets `theme-color` (iOS 15–18, Android Chrome), `.cs-edge` (the top from iOS 26 on, which ignores theme-color) and the document's own background (the
  bottom from iOS 26 on). It calls itself for pages, tabs, the theme and `CS.Sheet`; a page with a new kind of top or foot needs adding to `readTop`.
  Safari 26 keeps the **first** colour of a fixed strip 10 px thin or less and of a fixed layer as big as the screen, so: `.cs-edge` stays 16 high (8 above the
  screen), `.cs-app` keeps `z-index: -1`, and never add another screen-sized fixed layer. Keep a page's first 8 px empty. iPad keeps the first colour after a tap.
- **The keyboard never covers a field** (owner, 2026-12-23): `shared/cs-ui/keyboard.js` does it for every page and sheet, so a new field needs nothing. The nav bar stays, the bottom bar sits on
  the keyboard, only the content scrolls: the field with its label and its error in view, 16 clear. A sheet goes up as a whole. No room for a whole field (small phones): the bottom bar stays behind
  the keyboard. The keyboard goes when a page or sheet opens and on a tap beside the fields; a page that types at once keeps it (`APP.screens.x.keyboard = true` on the page before it). Fields focus with
  `preventScroll`, never React's `autoFocus`. See it on a computer: Tune → Keyboard (`?keyboard=on`). Real phones only: how closely the bar follows the keyboard.
- **Motion** (owner: direct and clean, like Trading 212): Motion (`vendor/motion@14.4.0`, `LazyMotion` + `m`, strict) with the values in
  `CS.MT` (core.js) — page push 0.28 s tween; springs are react-motion's presets (owner, 2026-11-18: noWobble 170/26 for sheets and
  sliding indicators, stiff 210/20 for toasts; `CS.MT.spring(name)`; Tune → Springs compares them), press = a layer of colour, never a scale (`MT.PRESS`; owner, 2026-12-23: shrinking felt cheap), content rises in (`CS.Rise`). A sliding selection (side rail, segmented) is a `CS.MaskTrack`: a clipped copy
  in the selected colours slides like a mask, so a label never changes colour before the box reaches it (owner, 2026-11-19). Use the tokens, don't
  invent new curves in a page. **One look for the same effect** (owner, 2026-12-22): every time and curve is in `CS.MT`, nowhere else — core.js writes them
  to CSS as `--cs-*`; never type a duration or a curve in cs-ui.css, a component or a page, add a token. Every page change is the same push
  (a replaced page too), every pop-up is `CS.Sheet`; the exceptions are Home ↔ Borrow, Home ↔ Pay and the splash.
- **Motion must be cheap** (owner, 2026-11-19: most phones in the Philippines are low-end; see reviews/audit-as-perf-eng.md): animate only
  `transform` and `opacity`. With Motion, move things with a `transform` string (`transform: 'translateX(100%)'`), not `x` / `y` / `scale` —
  Motion runs those in JavaScript every frame. Give a big moving surface `will-change` only while it moves. Press feedback is `CS.press()`
  (one document listener sets `data-pressed`, cs-ui.css fades a `::after`; a pressable element keeps its `::after` for this), content rising in is `CS.Rise` (CSS keyframes), sliding selections are `CS.MaskTrack`. No layout
  reads (`getBoundingClientRect`, `offsetHeight`) inside move / scroll handlers — measure at gesture start; throttle scroll work to one per frame.
  Don't re-render the app per drag step (keep live values in the page, write app state on release). Motion loads `domAnimation`: no
  `layout` / `layoutId` / Motion drag. Respect reduced motion (MotionConfig + the CSS block).
- **One set of numbers**: every amount and date comes from `app/data.js` (`CSD`), never typed into a screen. Every loan is 180 days (owner,
  2026-11-21): 3, 6 or 8 payments every 15 days and a small final payment on day 180 (₱10,000, 3 payments → 3 × ₱3,680 + ₱160 = ₱11,200).
- **The licensed company** (owner, 2026-12-23): Copperstone Lending Inc. · SEC Registration No. 2021050012959-04 · Certificate of Authority No. 3454 · head office Unit 1907, The Trade and Financial Tower, 7th Avenue corner 32nd Street, Bonifacio Global City, Taguig, Metro Manila 1635, Philippines · BIR RSN 044RC20250000010797 (no TIN shown) — `CSD.COMPANY`, never typed into a screen.
- **Never the person's name** in the app (owner): the Account header shows the masked number.
- **Tune** (`shared/cs-ui/tune.js`, settings in `app/index.html`): every state that can't be reached by tapping (account, loan, temporary
  credit, theme, code / ID / selfie outcomes, payment result, inbox, network). Any Tune key also works in the address (`?loan=overdue`).
- The plain address (`app/`) opens on the splash, then Home; the first time on a phone (owner, 2026-12-23): splash → choose a language → permissions → Log in → a new user straight into applying (Home behind it), a returning user to
  Home. None of these pages has a back arrow then; each is asked once (`APP.opened`). See it again: Tune → Opening the app, or `?open=first`; who logs in: Tune → Who logs in. The address's splash: a link with `page`, `tab`, `sheet`, `toast` or `fast`, and a Tune change, skip it.
- Links: `?page=<screen>&params=<json>` opens a page, `?tab=repay|account`, `?sheet=<sheet>`, `?tune=0` hides the Tune button, `?fast=1`
  skips first-load skeletons.
- **New screen** → `app/screens-*.js` (register `APP.screens[id]` / `APP.sheets[id]`), add it to `devmode/data/pages.js` (with its states),
  then run `python3 tools/devmode-index.py`. Figma node ids in comments (`(48:2670)`) become Dev Mode's Figma links.
- **Copy**: plain, short, friendly English for the Philippines; amounts as ₱1,234.00.
- **Every text is a string** (owner, 2026-12-23): never type a text a person reads into a page or component. Add it to `shared/strings/en.js` **and** `tl.js` (Taglish: Tagalog with the
  English words people use for money), then `tx('area.id')`; a whole sentence with {variables}, never joined pieces; a number with `tx.n` (`_one` / `_other`); tables built once go in `tx.each`.
  Changing an English text = check its Taglish in the same commit. Legal documents stay English until Legal translates them. Not strings: dates, amounts, names of banks, e-wallets, IDs.
  A new or changed text also needs its kind (and a note when it can be misread) in `devmode/data/strings.meta.json`, then `node tools/strings.mjs build --fast`: Dev Mode →
  Strings reads `devmode/data/strings.js` (where each text shows is looked up after the push, in Chrome: `build` without `--fast` does it here). **Reviewed texts** (owner, 2026-12-24) get into the app as text updates T1, T2 … (`devmode/texts/README.md`): the site writes them, or Sam's AI with
  the MCP's `get_text_commit`; only on his order. An exported file (owner: "同步文案"): `node tools/strings.mjs apply <file>`, a normal change with an entry; a text to delete is listed with where the code uses it: show the owner the pages first.
- **@handoff / MOCK markers** (for the developers who port the app): every JS / CSS file in `app/` and `shared/` starts with one header
  line, right before its first comment — `/* @handoff reference — … */`, `/* @handoff reference (behaviour) · mock (data) — data from API <ids> */`
  (screen files), `/* @handoff mock — replaced by API <ids> */` or `/* @handoff demo-only — do not ship */`. A new file gets one. A new mock
  inside reference code (a fake delay, a Tune check, a list or number the server will send, a fake camera / QR / code) gets a line above it:
  `// MOCK(<API.md id | delay | tune | sample>): what the server or device does instead`. Comments only. Run `python3 tools/list-mocks.py`
  (`--md` for markdown) before a push: it lists them all and fails on a file with no header.

## When the usage limit runs out (owner, 2026-11-19)

If work stops because the usage limit is used up — this session or any sub-agent / task — try again 2 hours 30 minutes later (schedule a
one-off resume), then carry on where it stopped. Sub-agents that hit the limit are restarted the same way with their brief and what they
had done. **The scheduled auto-resume checks are off** (owner, 2026-11-23: "自动resume脚本关掉吧"): don't schedule them (CronCreate) again, in this
session or a new one, unless the owner asks.

## Checking before you push

Open the app at a phone size (390×844, touch) with no console errors, tap through the flow you changed in Light and Dark, and run
`python3 tools/devmode-index.py`, `node tools/changes.mjs` and `node tools/devmode-moves.mjs` (every page that is another one now, and which don't open). Dev Mode reads `main` directly, and what the workflows "Dev Mode
live" and "Dev Mode moves" make of a push (on the branches `devmode-mcp` and `devmode-moves`) a few minutes later: GitHub → Actions shows whether they went through.

## Decided with the owner = settled, in Figma AND the demo (owner, 2026-11-19)

Anything the owner and I checked together directly is final: change it in Figma and in the demo, never only one of them, and never "fix" it
back to an older Figma frame. A Figma comparison or layout review checks this list first. Settled so far (Figma being brought in line):
- Nav bar title centred (Figma's Native nav bar left-aligns it).
- Date picker: the weekday row and the dates centre together in a box six weeks tall (the sheet never changes height); the wheel shows 5
  rows plus a half row top and bottom, with the tilt and the mask, and no overscroll.
- ID camera: the frame as large as fits at the ID ratio, brand-colour title (Label/Medium) above, instruction below; face oval 320 × 384,
  never moving between states.
- Pages and lists bounce; cameras, face check, splash stay still.
- Home / Borrow brand top: at rest a pull down on the top moves the top's Art and Content with the sheet, then springs back; the App bar
  stays; a drag up on the top does nothing. A pull on the white sheet moves only the sheet, as before (2026-11-20).
- The white sheet comes first (owner 2026-12-29): a drag that starts anywhere on the sheet of Home, Borrow, Pay or Account (words, a button, the licence card) moves the sheet or scrolls its list, slanting or in a curve too, with the
  mouse as with a finger, and never ends in a tap. What stands on the sheet answers only a tap, also one that slips a few px: never give it a drag of its own. One finger has the sheet until it lets go. It is all in `CS.HomeStage`; for Safari: no
  `preventDefault` at rest (the tap is lost with it), and letters keep an old `touch-action` until they are laid out again (`tab-size`, cs-ui.css).
- Home ↔ Borrow (owner 2026-12-22): never a page turn. The brand top, the white sheet and the amount stay (only the differing digits change);
  the rest fades out and in fast with no empty frame, and the sheet moves to its place, slow in and slow out (`MT.SWAP.MOVE`, 2026-12-23: the old quick cut felt like a jolt); back is the same
  (`APP.screens.borrow.morph`, `CS.Pages`, `CS.MT.SWAP`).
- Home ↔ Pay (owner 2026-12-22): the same — the brand top, the logo and the white sheet stay, the sheet moves to its place, the rest fades
  (`CS.TabViews`, `MT.SWAP`). Account changes the same way since it has the same top (2026-12-23). Pay's skeleton keeps the overdue summary's place, so the sheet moves once. A picked
  calendar day doesn't bounce.
- Paged content (CS.Pager, scam tips): the pages slide under the finger and snap, no crossfade (2026-11-20).
- Loading (owner 2026-11-21): a page or sheet that waits for its first read shows a **content-shaped skeleton** (`shared/cs-ui/skeleton.js`):
  the real screen with only the data swapped for bgTertiary bars / circles / blocks (bar heights by text style, centred in the line
  height so nothing jumps), static words, cards, tabs and the bottom bar stay real (button disabled); a soft band sweeps over each
  block (1.4 s, transform only), breathing under reduced motion. A spinner is for waiting on an action's result, not on content. Cached
  reads (banks, cities, dropdown lists, company) get none. Tune → Network → Stuck loading (`net=hold`) to look at them.
- Account (owner 2026-12-23, replaces the 2026-12-21 profile card): a tab, so no back button. The same black top and white sheet as Home and Pay
  (`CS.BrandHeader` + `CS.HomeStage`). **Only the functions people come back for**; a page read once never gets a row here (owner). Top
  (`CS.AccountHead`): logo, theme switch; the masked number → Manage account, nothing else. Sheet: plain icon rows
  (`CS.LinkSection`), no cards, no titles: Where we send your loan (hidden until they have applied), Language (owner 2026-12-23: the row shows the one on; English or Taglish, changes at once), Contact us, Help, About PocoCash · Log out alone, no chevron · a band ·
  `CS.AccountFoot` (the company and version; the three social logos are hidden for now, owner 2026-12-29: `APP.hasSocial()`, Tune → Social accounts). FAQs and "How to borrow more" are inside Help, scam tips
  on Pay; the documents, SEC and BIR only on the About page. After a failed transfer the payout row says "Transfer failed. Change account" and opens
  with `fix`, so the loan is sent again. No Permissions here any more (owner 2026-12-29): archived, only the page's code stays (`app-permissions`), no row, no Tune switch.
- Permissions, the page of the first opening (owner 2026-12-29): Location, SMS, App usage and Camera, all required, the app can't be used without them: nothing is marked as optional, no "Not now", no Calendar. One that isn't allowed yet is asked for again later by the system: nothing to do in the UI.
- Home's payment card and the "Your payments" arrow open the Pay tab's list; "Pay now" opens Choose how to pay, then the method's pay page (2026-11-20).
- Loan history (history, a loan's record, cancel → return → cancelled) may not ship: kept, parked on its own Figma page, off in the demo
  unless Tune → Loan history is on (`APP.hasHistory()`); with it off nothing links to it (2026-11-20).
- A failed transfer whose method is changed becomes "Loan in review · We’ll send it to <new account>" in Home's top (2026-11-20; in the top since 2026-12-23), the same state as the first time: there is no "Sending again" (owner 2026-12-28).
- Messages (inbox, a message) aren't built yet (owner 2026-12-23): kept, off in the demo unless Tune → Messages is on (`APP.hasMessages()`, then a row on Account); off, nothing opens them.
- Inbox: the Unread / Read tabs stay still; only the list bounces (2026-11-20).
- Borrow order details (owner 2026-11-21, 2026-12-23): the same rows for every term — Loan term (180 days) and First payment (its date),
  then "View payment schedule"; no first payment amount, no final payment, no loan amount, no Daily fee, no "Every 15 days". Under them, one fixed-height
  box (`CS.PromoTicker`, 48 = 2 lines, centred) where "Pay on time to borrow a bigger amount next time." and the waiver take turns. Order of the sheet (owner 2026-12-23): Order details, the promo box, a band, then "Send money to".
- Home (owner 2026-12-22): two fixed parts — borrowing on top, "Your payments" in the sheet, same place and height in every state
  ("No payments due" when empty). Not shown logged out, before the application is sent, while it is in review (its progress steps sit in the brand top, under the text) or when a first application isn't approved. A "Questions about …" notice (button Chat) is always
  first in the sheet, above the payments (owner 2026-12-23); after the payments, For you: only the banner. Not approved: an embedded web page of other offers comes last (`CS.WebEmbed`; CredFlux's page takes our tokens through `diversion:theme`, rules in API.md "The offers page"; the demo always shows `shared/embed-sample.html`, a sample in their layout: owner, 2026-12-23). Hidden: ratings and reviews, the Partner card (LoadCash). A loan open:
  the top shows its amount and Borrow is off (a faint white pill on the brand top). No frozen state (owner 2026-12-28).
- Home with a loan in review (owner 2026-12-28; it said "Being sent to you" from 2026-12-25): "Loan in review", the amount, "We’ll send it to <account>", from the order until the money has arrived. **Never the words or the look of the application's wait**
  ("In review", "Application in progress", the progress steps). No button; in its place, as tall (56, the sheet doesn't move), the money's way (`CS.TransferRoute`): the p, a thin line, the logo of the person's wallet or bank, over the line how long it usually takes. The logo is a tile (`CS.LogoTile`): the 12 the owner named bring their own ground and stand as they are, every other one is on
  a tile, white in Light, a soft black gradient in Dark (black and navy logos white there). **A new wallet or bank is fitted by hand first**: its place in `LOGO_TILE` (core.js), looked at in both themes (Dev Mode → Components → LogoTile → Every logo). The light is a **soft neon**: a
  bright point, a green halo that spills out of the line as far as the light is bright there (`--cs-neon-*`: the owner picked the strength, "halo green 55"; don't make it lime or stronger), and a ring round the logo as it arrives. The point sits exactly on the middle of the line: line, light and point share one middle, measured at every phone's pixel density. Reduced motion: it rests on the line.
- Home for new and logged-out people (owner 2026-12-28): the sheet invites, with selling points and trust: “Why PocoCash” (`CS.Promises`, three side by side, a small picture and one line each; never the layout of “How it works”) · “How it works” (`CS.Steps`, three stages) · “Safe with us” (`CS.LicenceCard`, a bank card: black, fine grained metal lit by a wide, dim lime light whose edges split into the rainbow; the grains are normals that answer to the light, never a texture laid on top; the big symbol is one piece and a mirror: no rainbow, a slightly soft streak that runs along the middle of the card's own light, so one lamp for both, never two directions; the card stays still and the light follows the phone's gyroscope (`CS.HoloGlow`, `MT.HOLO`), from the way the phone is held each time the card opens, never from lying flat; the app's logo with its lime; no chip and no card network's mark, nobody gets a card; it answers only a tap, which opens the SEC page: the light never comes to a finger or the mouse (owner 2026-12-29; the website alone passes `hover`, where the mouse turns the card and the light goes along); then contacts, data, support as rows) · the top's button once more · the legal note, with bands between. The same for both, only the button differs. **Never an example of what a loan costs here** (owner: our fees are rather high), never that the full amount is paid out (owner, 2026-12-28: it isn't), no numbers of users or ratings we don't have.
- Home's base rule (owner 2026-12-23): **the black top only says borrowing things, one state at a time** (can borrow, application in review, loan in review, transfer failed, amount borrowed); **the card in the white sheet is always the payment
  card** ("Your payments": overdue, next payment, or "No payments due"). With nothing to pay it is still that card, row for row and as tall: the words where the amount is, a check on black where "Pay now" is, a tap opens Pay; never a picture or a coloured ground (owner 2026-12-28: that didn't fit the app's tone or look like a card that always lives here). A failed transfer takes Borrow's place: "We couldn’t send your money" + "Change account". Loan in review: the line under the amount is only text; there is no Loan details page (owner 2026-12-28).
- Confirming an order (owner 2026-12-28): after more than 30 days the "Verify it’s you" pop-up asks for a face check, not a code: one line, the ring, "Open camera" → `borrow-face` (the same camera as step 3, no guide page) → Submitting. Up to 30 days: the
  code by SMS, as before. The server says which (D1 `check`); Tune → Check when ordering.
- Amounts go up in steps of ₱100 (owner 2026-12-23, `D.STEP`): slider, Max and typing; ₱12,222 shows an error and Confirm is off.
- Pay's sheet rests in the same place in every state with nothing overdue (64: 16 under the logo, as much as above it), empty and logged out too; the empty state sits in the middle of the sheet (owner 2026-12-23). With a loan on its way (in review, transfer failed) the empty page says the same line as Home's payment card (owner 2026-12-28).
- Toasts (owner 2026-12-23): in the app the native side draws them, triggered through the bridge, same place as here (API.md T1, docs/decisions/0016). Pages only ever call `APP.toast`.
- Feedback (owner 2026-12-23): a status update ends on its own page, never only a toast. Three kinds: a result page (`CS.Result`: account changed, phone number changed, account deleted), a result page with details, plus a question
  when there is one to ask (`rows`: loan request with "Enjoying PocoCash?"; it goes Home by itself after 5 seconds, counted in its button, and waits while something is open over it: owner, 2026-12-28), or the screen already there turning into the done state (applying: the ring → a check). A toast stays for log out, copying, resending a code,
  opening a link and reminders on a form; paying is the exception (owner 2026-12-23): no confirming and no received page, back from the e-wallet the person is on the Pay list, only a failed payment has a page; none where the page itself shows it (a photo in its tile, the open camera).
- Selfie guide (owner 2026-12-23): the ring in the middle of the free room, the tips on the bottom bar; a short screen keeps the plain order and scrolls.
- "Tell us more" boxes grow with their text from 96 up, 500 characters at most (`CS.TextArea`, owner 2026-12-23).
- One loan at a time, no temporary credit (owner 2026-12-22, `MAX_LOANS`, `TEMP` in data.js; docs/decisions/0015).
- Applying (owner 2026-12-22): five steps; no work or income; two trusted contacts on one page, one grey block each with the fields typed right in it (`CS.ContactFields`, option B; no sheet or card to open: too many taps), typed or chosen "From contacts" (the system picker:
  never ask for the contacts permission or read the whole list); the withdrawal account is
  step 5 (`kyc-account`, the same form as `borrow-method`: `APP.useMethodForm`). Each finished step adds ₱500 from ₱0 (`D.STEP_ADD`) on a full ink screen: a five-piece ring
  (`CS.StepReward`, `APP.reward`, option B), once per step, skippable, only the note "Final amount after review" (no "You could borrow"); once sent, the last ring turns into a lime check, "Your application is in", and stays until Done (2026-12-23); the step bar shows no amount. E-wallets and banks both say "Account number". Step 2: an ID with two sides takes one photo at a time: after each one back on Your ID, where the person taps the other tile; the camera never goes on by itself (owner 2026-12-28). Step 3 opens on a guide (`kyc-selfie-guide`: why, four tips) before
  the camera. Step 5 submits with no confirmation; only changing the account (`borrow-method`, Save) asks "Is this account correct?" (`CS.AccountCheck`,
  whole number), then a liveness check like step 3 (`method-selfie-guide` → `method-selfie`); only a pass saves it. The rest of ordering and
  paying stays as it was.
- Brand top (owner 2026-11-21): Home's top (`CS.HomeHeader`, Figma Home header · dashboard 161:618) and the Pay top are brand yellow with
  black text in Light and black (`color/black`) with white text in Dark — token `backgroundBrandSurface` / `--bg-brand-surface`; Home's
  CTA ("Pay now", "Borrow" …) is the primary button (black; white in Dark). Borrow's top too (`CS.HomeOrderHeader`, Home header · dark
  317:674): the amount slider and term chips in ink (white rail and chips, black fill, knob and chosen chip; Dark flips).
- Tab bar (owner 2026-12-29, the second design of that day; the line icons and their circle are gone): 64 high (56 was too tight: owner), every icon solid and black (white in Dark), a green capsule (88 × 52) behind the open tab's icon and
  label, both black on it in either theme. The ground takes in the label too, and it is round, never a square block (owner: "太方了"). **No motion** when the tab changes. Pay is a bill, not a wallet (owner: another icon; a bill stands for
  payments in the whole app, a wallet for the account a loan goes to). What is cut out of an icon is a little larger in a white one: the owner's pick from pictures, don't even them out.
- Top right of the three tabs (owner 2026-12-23): plain white icons, no circle (`CS.CircleButton` look `onbrand`, 24 in a 48 tap area, stroke 2). Home and
  Pay always have Contact us (headset) at the edge, logged out too; Pay's calendar sits left of it, Lime when on. Home has no bell. Account has the theme switch, which never swaps icons: the moon turns into the sun and back (`CS.ThemeToggle`, a GSAP timeline, `CS.MT.THEME`),
  and the page never cuts: the new theme fades in over the old (`CS.themeFade`, `MT.THEME_FADE`; `APP.setTheme` calls it).
- Pay tab (owner 2026-11-21): a solid yellow top (no gradient) with the title row as Home's App bar — the logo, the calendar, Contact us (headset → Contact us); no "Pay" (owner 2026-11-23) — and the overdue summary (`CS.AmountSummary`, no card, its lines
  rising in turn); the scam tip is a one-line `CS.NoticeStrip` above the bottom bar, always shown; the bottom bar is one row — the total ("Total · n selected" + amount) left, "Pay" right, 128 wide (`CS.BottomBar` `total`, Figma Buttons=Total 643:34854, 2026-11-23); the list in Home's sheet (`CS.HomeStage` + `CS.BrandHeader`: handle, drag, rises to just under "Pay"; corners radius500 like every sheet; the Pay button stays black) from its first label to the bottom bar. In Dark the
  top is black (brand top, above).
- Illustrations (PocoCash, owner 2026-12-21, replaces the 3D renders): flat character scenes — one recurring bearded man in a purple jacket and
  mustard beanie does what the screen means (empty = his action plus a coral `?`, error `!`, done a check). Action only → half-body on a
  pale-lime blob; with an object → full body on a background that fits the meaning, not bushes and clouds every time (only hero-borrow keeps
  those). No boxes, no money, no text, no illustration tokens. One transparent `<name>.webp` for Light and Dark (no `-dark` file; only the
  older quick-* tiles keep one); a redraw bumps `ART_V` in core.js. Look, palette and scene list: DESIGN.md → Illustrations.
- Pay calendar (owner 2026-11-21): the calendar icon (left of the headset) or a pull down on the resting sheet swaps the yellow top for the month
  calendar and the sheet shows the chosen day's payments; the icon (Lime when on) or a drag up goes back; the content rises in while the
  sheet springs. ‹ › are plain icons, Today a white pill. Light and Dark behave the same (owner 2026-11-23): Today and the
  selected day sit on `backgroundBrandSurfaceRaised` (white on yellow, gray850 on black), so a picked day reads as clearly in Dark as in Light.
- Pay list sheet (owner 2026-11-23): it rises however short the list (`riseShort`), the bottom bar drags it like the list does, and the
  list ↔ calendar switch lowers a risen sheet (`restKey`). Home keeps its rule: a short sheet only gives. Home's and Borrow's brand tops do the same (back / edit circles, slider
  rail, knob ring, term chips off).
- Popups (owner 2026-12-18): a sheet's second footer button (Not now, Cancel, Contact us …) is text only — no fill, content-tertiary, 48 high,
  4 under the main button, the bar 8 at the foot (cs-ui.css, `.cs-sheet .cs-bottombar`). Pages' bottom bars keep the filled second button.
- Kept until decided: the permission hero, the Contact row gap, the selfie oval position, tab labels wrapping, the plain-row divider
  inset, the Borrow agreement nudge text (Figma has no nudge state yet).

## Don't break the neighbours (owner, 2026-11-19)

A change to one feature must not change another, unless the two are meant to move together. Before editing a shared piece (a component, a
cs-ui.css rule, a helper in a screen file), list everything that uses it (`grep` the component / class) and, after the change, re-test each of
those flows — not only the one asked for. Keep a short regression list in the reply (what was re-checked). When a request has several
independent parts, hand them to sub-agents (one per part, with the files it may touch) and keep the coordination, the shared-piece check and the
final pass yourself.
