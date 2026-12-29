# DESIGN.md — CashSaya

How CashSaya looks, feels and moves, written for designers, developers and AI agents. It follows the
[awesome-design-md](https://github.com/VoltAgent/awesome-design-md) layout. The source of truth is the Figma file **CashSaya Core**
(`24j0AprGCJZunZCCnZtRfD`): the page **Foundations** and the ten **Foundations · 02 … 11** pages after it show every chapter below, each
bound to the file's own variables and styles. The colour, type and spacing tables here are generated from `tokens/tokens.css`, which
`tools/build-tokens.py` builds from those variables. If anything disagrees, Figma wins.

The design is a draft (owner, 2026-11-18). Product rules (what a loan is, what we may say) live in `PRODUCT.md`; how to work on the repo
lives in `CLAUDE.md`.

---

## 01 · Overview — visual theme and atmosphere

CashSaya is a phone-first lending app for the Philippines: borrow, see what you owe, pay. The vibe is **energetic**; the look is
**dynamic, direct and clean** — close to Trading 212 — so money reads clearly and nothing competes with the one thing to do next.
Warm ink and bright brand orange (#FF7700), bold Nunito Sans headlines, big Nunito Sans amounts, a dark top with a white sheet rising over it. Motion is
**clean**: fast and crisp, never bouncy.

| Trait | What it means |
|---|---|
| **Phone first** | Designed at 360 × 800; fills any phone at 1:1 — no zoom, no fit modes. Sizes are rem (1 rem = 16 px), checked at 320, 360, 390 and 430. |
| **Brand top, white sheet** | Home, Pay and Borrow have a brand top (orange in Light, warm near-black in Dark, white text on both — `backgroundBrandSurface`); it stays put and a white sheet with a Handle row rises over it. The sheet’s drag comes before everything on it: what stands there answers only a tap. Everything else is a white page with the native nav bar. |
| **One action per screen** | One primary button (orange #FF7700 with white text, full width, 56) per screen, in the bottom bar; on a brand top the main button is On brand (white on the orange top, orange on the Dark top). Secondary actions are pills or links. |
| **Plain money talk** | Amounts as ₱1,234.00 in Nunito Sans. "Pay", never "repay". Never the person's name. Short, friendly English for the Philippines. |
| **Everything is a token** | Colours, text styles, gaps, paddings (zeros too), radii and stroke widths are bound to variables and styles. Containers hug or fill; only components and bars have fixed sizes. |
| **Components first** | A new piece is a component (Figma + `shared/cs-ui`) with its states before a page uses it. Pages only place components. |
| **Light and Dark** | Every colour comes from the Color collection (Light / Dark modes). Fixed-dark surfaces (Home top, camera) set Light on themselves so their inverse colours don't flip. |
| **Clean motion** | Quick tweens, critically damped springs, crossfades for swapped content. Nothing bounces; sheets open and close in fixed times. |

---

## 02 · Colors — palette and roles

Screens use **semantic tokens only** — never a primitive or a hex. Each token has a Light and a Dark value. *Content* is for text and
icons, *Background* for fills, *Border* for strokes. brand orange and ink carry the brand; gray builds every surface; blue, green, red
and amber only ever mean info, success, error and warning.

In code: `var(--content-primary)`, `var(--bg-brand)` … Dark is `data-theme="dark"` on `<html>` (or any subtree); a surface that stays
dark in both themes sets `data-theme="light"` on itself.

### Primitive scales

The raw palette (Figma collection *Primitives*, CSS `--color-<hue><step>`). Light uses the light end of a ramp for fills and 500–700
for text; Dark flips to the 950–800 end. Also: `black` #000000 (text — kept pure black so text contrast never drops), `white` #FFFFFF, `gray975` #0A0A0A, and alpha colours for
the scrim, shadows and gradients.

**Gray is an OKLCH ramp** (owner 2026-12-21): chroma 0 (pure neutral, no tint) and lightness on one rule — `gray50` L 0.970 (= Paper), then
the light end steps down by 0.035 · 0.048 · 0.065 (each about 1.4× the last) to `gray300`, then seven even steps of 0.0914 down to
`gray950` = Ink (L 0.182); `gray850` sits exactly between 800 and 900; `gray975` L 0.145. L per step: 50 0.970 · 100 0.935 · 200 0.887 · 300 0.822 · 400 0.731 · 500 0.639 · 600 0.548 · 700 0.456 · 800 0.365 · 850 0.319 · 900 0.273 · 950 0.182 · 975 0.145.
Change the ramp by changing that rule, never one hex by hand.

| Hue | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **orange** (brand, anchor 300 = #FF7700) | `#FFFBF9` | `#FEF4ED` | `#FABB92` | `#FF7700` | `#E06811` | `#C4570D` | `#A84809` | `#8C3A06` | `#712D04` | `#552105` | `#3B1604` |
| **gray** (neutral) | `#F5F5F5` | `#E9E9E9` | `#DADADA` | `#C5C5C5` | `#A8A8A8` | `#8C8C8C` | `#717171` | `#575757` | `#3E3E3E` | `#272727` | `#121212` |
| **blue** | `#EEF0FE` | `#DEE5FE` | `#C3D4FE` | `#9ABAFF` | `#6897FE` | `#4379F9` | `#255FED` | `#1C4DCD` | `#1B3EA5` | `#1B347F` | `#142152` |
| **green** | `#E6F2ED` | `#ADDEC9` | `#66D19E` | `#06C167` | `#048848` | `#03703C` | `#03582F` | `#10462D` | `#0D3723` | `#0E2B1C` | `#081A10` |
| **red** | `#FFEFED` | `#FED7D2` | `#F1998E` | `#E85C4A` | `#E11900` | `#AB1300` | `#870F00` | `#5A0A00` | `#470801` | `#360A04` | `#210503` |
| **amber** | `#FFFAF0` | `#FFF2D9` | `#FFE3AC` | `#FFCF70` | `#FFC043` | `#BC8B2C` | `#997328` | `#674D1B` | `#533E16` | `#413216` | `#291F0E` |

### Content — text and icons

| Token (Figma) | CSS | Light | Dark | Use |
|---|---|---|---|---|
| `contentPrimary` | `--content-primary` | `black` #000000 | `white` #FFFFFF | Main text and icons |
| `contentSecondary` | `--content-secondary` | `gray800` #3E3E3E | `gray300` #C5C5C5 | Supporting text, subtitles |
| `contentTertiary` | `--content-tertiary` | `gray700` #575757 | `gray500` #8C8C8C | Hints, captions, placeholders |
| `contentStateDisabled` | `--content-state-disabled` | `gray400` #A8A8A8 | `gray600` #717171 | Disabled text and icons |
| `contentInversePrimary` | `--content-inverse-primary` | `white` #FFFFFF | `black` #000000 | Text on ink and dark tops |
| `contentInverseSecondary` | `--content-inverse-secondary` | `gray300` #C5C5C5 | `gray700` #575757 | Supporting text on dark |
| `contentBrand` | `--content-brand` | `black` #000000 | `orange300` #FF7700 | Brand text — ink in Light, orange in Dark |
| `contentOnBrand` | `--content-on-brand` | `white` #FFFFFF | `white` #FFFFFF | Text on brand orange (the orange button, pills, badges, bottom-nav pill, splash) |
| `contentOnBrandSurface` | `--content-on-brand-surface` | `white` #FFFFFF | `white` #FFFFFF | Text and icons on a brand top (white on the orange top, white on the Dark top) |
| `contentOnBrandSurfaceSecondary` | `--content-on-brand-surface-secondary` | `white` #FFFFFF | `gray300` #C5C5C5 | Secondary text on a brand top |
| `contentOnBrandSurfaceButton` | `--content-on-brand-surface-button` | `black` #000000 | `white` #FFFFFF | Label on the On brand button |
| `contentOnColor` | `--content-on-color` | `black` #000000 | `black` #000000 | Text on bright fixed fills |
| `contentAccent` | `--content-accent` | `blue600` #255FED | `blue300` #9ABAFF | Info text and icons |
| `contentLink` | `--content-link` | `blue600` #255FED | `blue300` #9ABAFF | Inline links inside sentences |
| `contentPositive` | `--content-positive` | `green500` #03703C | `green300` #06C167 | Success text and icons |
| `contentNegative` | `--content-negative` | `red400` #E11900 | `red300` #E85C4A | Errors, overdue amounts, late fees |
| `contentWarning` | `--content-warning` | `amber700` #674D1B | `amber300` #FFCF70 | Warning text and icons |

### Background — fills

| Token (Figma) | CSS | Light | Dark | Use |
|---|---|---|---|---|
| `backgroundPrimary` | `--bg-primary` | `white` #FFFFFF | `gray950` #121212 | Pages, sheets, cards |
| `backgroundSecondary` | `--bg-secondary` | `gray50` #F5F5F5 | `gray900` #272727 | Fields, chips, quiet cards |
| `backgroundTertiary` | `--bg-tertiary` | `gray100` #E9E9E9 | `gray850` #323232 | Pressed states, tracks, the handle |
| `backgroundCanvas` | `--bg-canvas` | `gray50` #F5F5F5 | `gray975` #0A0A0A | Canvas behind grouped cards |
| `backgroundStateDisabled` | `--bg-state-disabled` | `gray50` #F5F5F5 | `gray900` #272727 | Disabled fills |
| `backgroundInversePrimary` | `--bg-inverse-primary` | `gray950` #121212 | `white` #FFFFFF | Primary button, dark pills, toasts |
| `backgroundInverseSecondary` | `--bg-inverse-secondary` | `gray900` #272727 | `gray100` #E9E9E9 | Secondary dark fills |
| `backgroundInverseTertiary` | `--bg-inverse-tertiary` | `whiteAlpha10` #FFFFFF 10% | `blackAlpha8` #000000 8% | Glass circles on dark tops |
| `backgroundAlwaysDark` | `--bg-always-dark` | `black` #000000 | `black` #000000 | Home and Borrow tops, camera — same in both modes |
| `backgroundOverlay` | `--bg-overlay` | `overlay` #000000 50% | `overlayDark` #000000 70% | Scrim behind sheets |
| `backgroundBrand` | `--bg-brand` | `orange300` #FF7700 | `orange300` #FF7700 | Main action on dark, chips that are on |
| `backgroundBrandStrong` | `--bg-brand-strong` | `orange400` #E06811 | `orange400` #E06811 | Strong / pressed brand |
| `backgroundBrandSurface` | `--bg-brand-surface` | `orange300` #FF7700 | `gray975` #0A0A0A | Brand page tops (Home, Pay): orange in Light, warm near-black in Dark |
| `backgroundBrandSurfaceRaised` | `--bg-brand-surface-raised` | `white` #FFFFFF | `gray850` #323232 | Raised things on a brand top — Pay (Today pill, selected day), Borrow (back / edit circles, slider rail and knob ring, term chips off): stand out on orange and on black alike (owner 2026-11-23) |
| `backgroundBrandSurfaceButton` | `--bg-brand-surface-button` | `white` #FFFFFF | `orange300` #FF7700 | The main button on a brand top (Button Variant=On brand) |
| `backgroundPromo` | `--bg-promo` | `orange50` #FFFBF9 | `amber950` #291F0E | Promo pages (submitting) |
| `backgroundAccentLight` | `--bg-accent-light` | `blue50` #EEF0FE | `blue950` #142152 | Info notices |
| `backgroundAccent` | `--bg-accent` | `blue600` #255FED | `blue500` #4379F9 | Info fills, progress |
| `backgroundPositiveLight` | `--bg-positive-light` | `green50` #E6F2ED | `green950` #081A10 | Success notices |
| `backgroundPositive` | `--bg-positive` | `green300` #06C167 | `green300` #06C167 | Success fills and badges |
| `backgroundNegativeLight` | `--bg-negative-light` | `red50` #FFEFED | `red950` #210503 | Error notices, overdue badge |
| `backgroundNegative` | `--bg-negative` | `red400` #E11900 | `red400` #E11900 | Error fills |
| `backgroundWarningLight` | `--bg-warning-light` | `amber50` #FFFAF0 | `amber950` #291F0E | Warning notices |
| `backgroundWarning` | `--bg-warning` | `amber400` #FFC043 | `amber400` #FFC043 | Warning fills |
| `backgroundGradientTop` | `--bg-gradient-top` | `orange100` #FEF4ED | `gray950` #121212 | Tab-page gradient · top stop |
| `backgroundGradientMid` | `--bg-gradient-mid` | `orange100Alpha55` #FEF4ED 55% | `gray950Alpha55` #121212 55% | Tab-page gradient · middle stop |
| `backgroundGradientBottom` | `--bg-gradient-bottom` | `orange100Alpha0` #FEF4ED 0% | `gray950Alpha0` #121212 0% | Tab-page gradient · end stop |

### Border — strokes

| Token (Figma) | CSS | Light | Dark | Use |
|---|---|---|---|---|
| `borderOpaque` | `--border-opaque` | `gray100` #E9E9E9 | `gray850` #323232 | Dividers, card strokes |
| `borderHairline` | `--border-hairline` | `gray50` #F5F5F5 | `gray900` #272727 | Faint separators |
| `borderStrong` | `--border-strong` | `gray300` #C5C5C5 | `gray600` #717171 | Field strokes |
| `borderSelected` | `--border-selected` | `gray950` #121212 | `white` #FFFFFF | Selected option |
| `borderBrand` | `--border-brand` | `orange500` #C4570D | `orange400` #E06811 | Brand outline |
| `borderAccent` | `--border-accent` | `blue200` #C3D4FE | `blue400` #6897FE | Info outline |
| `borderPositive` | `--border-positive` | `green200` #66D19E | `green300` #06C167 | Success outline |
| `borderNegative` | `--border-negative` | `red200` #F1998E | `red300` #E85C4A | Error outline |
| `borderWarning` | `--border-warning` | `amber300` #FFCF70 | `amber300` #FFCF70 | Warning outline |

### Shadow

| Token (Figma) | CSS | Light | Dark | Use |
|---|---|---|---|---|
| `shadowFloating` | `--shadow-floating` | `shadowAlpha16` #000000 16% | `shadowAlpha48` #000000 48% | Floating pill and toasts (Elevation/floating) |

The page gradient on tab pages: `--gradient-page` = gradientTop 0 % → gradientMid 45 % → gradientBottom 100 %.

---

## 03 · Typography

One variable family with ₱ and ñ: **Nunito Sans** for everything, money, phone numbers and codes included (its digits are all the same width, so amounts don't jump; the `Mono/*` styles keep their names and sizes). Always a text
style (Figma) or a `.cs-t-*` class (code) — never loose font settings. Headings from 24 up are tracked −1 %. Labels are Medium, body
Regular, headings and amounts Bold. `Annotation/*` styles are for Figma canvas notes only, never in the app.

**Two sizes for large text** (owner, 2026-12-23): on phones narrower than 390 (360, 375 …) every style from 24 up goes one step down —
the Type scale's *Compact* mode, in brackets below; from 390 up it is *Regular*. Styles of 20 and smaller (body, buttons,
labels) never change. The text style does it by itself (`--type-*` in tokens.css); never set a size for a width in a page.

| Style (Figma) | CSS class | Font | Size / line, 390 and wider (under 390) | Tracking | Use |
|---|---|---|---|---|---|
| `Heading/XXLarge` | `.cs-t-heading-xxlarge` | Nunito Sans Bold 700 | 40 / 48 (36 / 44) | -1 % | Welcome hero titles |
| `Heading/XLarge` | `.cs-t-heading-xlarge` | Nunito Sans Bold 700 | 36 / 44 (32 / 40) | -1 % | Big headlines (rare) |
| `Heading/Large` | `.cs-t-heading-large` | Nunito Sans Bold 700 | 32 / 40 (28 / 36) | -1 % | Welcome and result titles |
| `Heading/Medium` | `.cs-t-heading-medium` | Nunito Sans Bold 700 | 28 / 36 (24 / 32) | -1 % | Page heads on secondary pages; "No payments due" on Home's payment card, where the amount stands |
| `Heading/Small` | `.cs-t-heading-small` | Nunito Sans Bold 700 | 24 / 32 (22 / 28) | -1 % | Card titles, status tops |
| `Heading/XSmall` | `.cs-t-heading-xsmall` | Nunito Sans Bold 700 | 20 / 28 | 0 | Section headers, app name |
| `Label/Large` | `.cs-t-label-large` | Nunito Sans Medium 500 | 18 / 24 | 0 | Buttons, nav bar and sheet titles (sheet titles and the main buttons at Bold 700, owner 2026-12-21) |
| `Label/Medium` | `.cs-t-label-medium` | Nunito Sans Medium 500 | 16 / 20 | 0 | Row titles, totals |
| `Label/Small` | `.cs-t-label-small` | Nunito Sans Medium 500 | 14 / 16 | 0 | Pills, chips, links, small labels |
| `Label/XSmall` | `.cs-t-label-xsmall` | Nunito Sans Medium 500 | 12 / 16 | 0 | Eyebrows (uppercase), badges, tab labels |
| `Paragraph/Large` | `.cs-t-paragraph-large` | Nunito Sans Regular 400 | 18 / 28 | 0 | Lead text |
| `Paragraph/Medium` | `.cs-t-paragraph-medium` | Nunito Sans Regular 400 | 16 / 24 | 0 | Body text |
| `Paragraph/Small` | `.cs-t-paragraph-small` | Nunito Sans Regular 400 | 14 / 20 | 0 | Subtitles, notices, meta |
| `Paragraph/XSmall` | `.cs-t-paragraph-xsmall` | Nunito Sans Regular 400 | 12 / 20 | 0 | Legal, helper and error text |
| `Mono/DisplayLarge` | `.cs-t-mono-display-large` | Nunito Sans Bold 700 | 48 / 56 (40 / 48) | -1 % | Big amounts on dark tops |
| `Mono/DisplayMedium` | `.cs-t-mono-display-medium` | Nunito Sans Bold 700 | 36 / 44 (32 / 40) | -1 % | Amounts in cards and sheets |
| `Mono/LabelMedium` | `.cs-t-mono-label-medium` | Nunito Sans Regular 400 | 16 / 20 | 0 | Numbers and codes in rows |

---

## 04 · Layout and spacing

Every gap and padding is a scale token — zeros too. The page margin is 16 (`scale600`). Sections sit 24 apart, a card's inside is
12–16, a text stack 4–8. Bars have fixed, bound heights; everything else hugs or fills.

| Figma | CSS | px | Use |
|---|---|---|---|
| `scaleNegative600` | `--space-neg-600` | -16 | A sheet overlapping the dark top |
| `scale0` | `--space-0` | 0 | Zero gaps and paddings (still bound) |
| `scale100` | `--space-100` | 4 | Icon ↔ text in tight spots, text stacks |
| `scale300` | `--space-300` | 8 | Text stacks, chip gaps, consent ↔ button |
| `scale500` | `--space-500` | 12 | Inside cards, row gaps, Confirm footer |
| `scale600` | `--space-600` | 16 | Page margin, card padding |
| `scale700` | `--space-700` | 20 | Icon ↔ text in list rows, Home sheet top |
| `scale800` | `--space-800` | 24 | Between sections and blocks |
| `scale850` | `--space-850` | 28 | — |
| `scale900` | `--space-900` | 32 | Logos (32 × 32), header spacer |
| `scale950` | `--space-950` | 36 | Pill and chip height, handle width |
| `scale1000` | `--space-1000` | 40 | Circle buttons on dark tops |
| `scale1100` | `--space-1100` | 44 | — |
| `scale1200` | `--space-1200` | 48 | Large pills, big gaps |
| `scale1400` | `--space-1400` | 56 | Buttons, list rows, nav bar, tab bar; full sheets sit 56 from the top |
| `scale1600` | `--space-1600` | 64 | Sheet header |
| `scale2400` | `--space-2400` | 96 | Illustrations |
| `scale2800` | `--space-2800` | 112 | — |
| `scale3200` | `--space-3200` | 128 | Board margins (Figma docs) |

### Page anatomy

| Part | Size | Notes |
|---|---|---|
| Screen | 360 × 800 | The design frame; the app fills any phone width at 1:1. |
| Status bar · Nav bar | 32 · 56 | Secondary pages: native nav bar with back and title (Label/Large). |
| Handle row · Sheet header | 20 · 64 | Every sheet: the handle on top, then the header; handle → title / × is 28. |
| List row · Button | 56 | Rows and the primary button share the 56 rhythm; icons 24, logos 32. |
| Bottom bar | 88 | One full-width button with 16 around it. Consent footers (Borrow "Confirm"): 12 / 12 / 12. |
| Tab bar | 56 | Home · Pay · Account: icon 24, 4, label 16 (`Label/XSmall`), 6 above and below; a hairline on top; the gesture bar (24) under it. No pill (owner, 2026-12-29): a closed tab is a line icon in `contentTertiary`, the open one the same outline, solid, over a bold label. Lime is only in one piece of it (the door, the clasp, the person); in Dark the icon is Lime and the piece cut out, a little larger. Held: a layer of 64 × 48 round icon and label. |
| Dark top + sheet | −16 overlap | Home / Borrow: the top stays put; the sheet overlaps it by 16 and rises to 8 under the app bar. In Dark the sheet (Home, Pay, Account, Borrow, with its bottom bar and the tab bar) is #212121, a step lighter than a plain page, so it comes off the #0A0A0A top; grounds and lines on it go one step up with it (owner, 2026-12-28). |
| Full sheets | 56 from the top | Searchable lists (banks, payment methods, city) are fixed height, so a search never shrinks them. |

---

## 05 · Shapes

Radius and stroke width are tokens too (CSS `--radius-*`, `--border-width-*`). Raised 2026-11-21 (owner: rounder, like the reference): 8→12, 12→20, 16→28, 24→32; buttons are pills.

| Radius | px | Use |
|---|---|---|
| `radius0` | 0 | Square edges, full-bleed |
| `radius100` | 2 | Tiny bars |
| `radius200` | 4 | Badge, Checkbox |
| `radius300` | 12 | Fields, OTP cell, Promo tag, tooltip |
| `radius400` | 20 | Cards, notices, toasts, banners |
| `radius500` | 28 | Sheets and the Home / Borrow / Pay sheet (top corners), chat bubbles, quick-action and hero cards |
| `radius600` | 32 | (spare) |
| `radiusFull` | 999 | Buttons (owner 2026-11-21: pills, as the reference), pills, chips, circle buttons, toggles, search |

| Stroke | px | Use |
|---|---|---|
| `hairline` | 1 | Dividers, card and field strokes |
| `border100` | 1 | Default borders |
| `border150` | 1.5 | Focused fields |
| `border200` | 2 | Selected option cards |
| `border300` | 3 | Radio dot ring |
| `border400` | 4 | Strong focus |

Strokes sit inside the shape, so a heavier state never moves the layout.

---

## 06 · Elevation and depth

Depth comes from **surfaces, not shadows**. A page is `backgroundPrimary`; quieter layers step down to Secondary and Tertiary; grouped
cards sit on the Canvas (in Dark the canvas drops to near-black so cards still read as raised). `backgroundAlwaysDark` is the Home and
Borrow top in both themes.

- **Sheets** float over `backgroundOverlay` (50 % ink in Light, 70 % black in Dark): `backgroundPrimary`, `radius500` on the top
  corners, the Handle row first. The scrim fades with the sheet.
- **One shadow**: `Elevation/floating` (CSS `--elevation-floating`: 0 4 16 `shadowFloating`) — for the floating pill and toasts only.

### Illustrations (PocoCash, 2026-12-21)

Flat character scenes (`CS.Art`, `shared/cs-ui/assets/art/`), made with Figma image generation (samples file `XgBka7Ri1oeGnGwV6caSbQ`).
One recurring man does what the screen means.

| Rule | What it means |
|---|---|
| **One character** | A young man with a full dark purple beard, small round black sunglasses, a mustard-orange beanie, an oversized deep purple jacket over a white tee, mustard wide trousers, purple boots. Skin is plain white with no outline (read from the glasses, beard and beanie). |
| **He does the screen's meaning** | Empty states: his action plus a coral `?`. A step to unlock (log in, permissions): him doing that step. Errors: a coral `!`. Done: a coral check. |
| **Bust or scene** | No object, only an action → half-body on a pale-lime blob with coral plus signs. With an object → full body, framed large, on a background that belongs to the meaning (owner 2026-12-21: not bushes and clouds every time) — one pale-lime shape plus a few coral or lime details and a small shadow or floor line. Only hero-borrow keeps the disc-with-hills, bushes and clouds scene. |
| **Palette** | White, pale lime `#DDFA82`, lime `#CDF131`, olive `#8FA81E`, deep purple `#4A1F5C`, mustard `#FFD27F`, coral `#F07A5A`, near-black. Flat colours, no gradients. No illustration tokens: these are picture colours. |
| **No money, no text** | No coins, notes or logos; no letters or numbers in the art. |
| **One file, Light and Dark** | `<name>.webp`, transparent, works on white and on black. Squares 520 × 520, heroes 1440 × 800. Empty states and results draw it at 200 (sending code 160). |

Scenes (background in brackets): no-loans looking around + ? (blob) · payments-locked filling in a sign-in form on a giant phone (tile,
key) · loan-cancelled paper with a coral X, OK sign (arch, setting sun) · request-sent envelope into a post box (street wall, paper
planes) · caught-up leaning back + check (blob) · no-messages empty envelope + ? (speech bubble, envelopes) · error hand on forehead + !
(blob) · offline phone held up, crossed-out Wi-Fi (pillar, broken signal rings) · page-missing map with a torn-out piece + ? (blob,
dashed path, pin) · no-articles magnifier over a blank page + ? (bookshelf) · no-banks magnifier over small bank buildings + ? (city
skyline) · nothing-to-repay deck chair, blank calendar (beach, sun) · payment-received phone with a big check (starburst, confetti) ·
scams shield against a chat bubble on a fishing hook (water, pier) · sending-code phone with a dotted bubble (blob) · submitting form
into a slot, hourglass (office wall, clock) · hero-permissions switching toggles on a giant phone (dotted panel, icons) · hero-welcome
waving in an open doorway (arch door, plant) · hero-borrow walking with a phone (disc, hills, bushes, clouds). The older 3D quick-repay /
quick-history tiles stay as they are (Light + Dark files).

---

## 07 · Components

The library lives on the Figma page **Components** and in `shared/cs-ui` (states in `shared/gallery.js`; Dev Mode → Components shows
every state). A change goes into the component, never into a screen.

| Component | Rules |
|---|---|
| **Button** | 56 high, full width, `radius300`, Label/Large. One Primary (orange, white label) per screen on a white page; **On brand** (`backgroundBrandSurfaceButton` / `contentOnBrandSurfaceButton`: white with a black label in Light, orange with a white label in Dark) for the main button on a brand top; Brand is the same orange as Primary; Secondary and Tertiary for the second choice. |
| **Pill button · Circle button** | Pills 36 (Small) or 48 (Large), `radiusFull`, for in-content actions ("Change method", "Tips"). Circles 36 / 48 / 56 icon buttons; Inverse sits on dark tops. |
| **Badge · Chip · Selection** | Badges 20 high, `radius200`, Label/XSmall — status only ("Overdue 3 days", "Due in 5 days"). Chips 36, `radiusFull`; On is brand orange on dark, ink on light. Toggle, Radio and Checkbox show a choice. |
| **List row** | 56 high, icon 24 or logo 32, icon ↔ text 20, Label/Medium title, Paragraph/Small subtitle. Trailing: chevron, value, toggle, radio, pill or none. Payment methods show their logo. |
| **KV row · Bottom bar** | Key on the left (secondary), value on the right; Total is Label/Large; Detail shows the old price struck through. The bottom bar holds the page's one action, 16 around it. |
| **Notice · Info card** | Notices: one line of help or warning, `radius400`, the tone's light fill and icon. Info card: a titled problem or task; Action=Small (pill) or Action=Large (full-width primary) when it is the thing to do. |
| **Loan status card** | The one payment Home shows: the next one due, the overdue one, or "No payments due". Amount in Mono, a status badge, the due date and "Pay now". With nothing to pay it is still the same card, row for row and as tall: the words stand where the amount does, a check on black (Dark: on white) where "Pay now" is. No picture, no coloured ground (owner, 2026-12-28). |
| **Transfer route** | On Home's black top while a loan is in review, in the button's place and as tall (56). Two 48 tiles, radius 300: the app's p on a soft black gradient (a little lighter at the top) and the person's wallet or bank (`CS.LogoTile`, below); a 2 px line between them, "Usually within 2 hours" in Paragraph/XSmall over it. A soft neon light runs along the line: a bright point on its middle, a tail that fades, a green halo (150, 236, 0) that spills out as far as it is bright; the logo answers with a 1.5 px ring, 3 away from it. |
| **Promises · Licence card** | Home for new and logged-out people. Promises: three equal columns, 12 apart; each a 4:3 tile (background secondary, radius 300) with a small paper object drawn from the tokens (a bill, an ID, a calendar: paper, grey lines, ink, one touch of lime, a soft shadow), and 12 under it one line in Label/Small that takes two lines. Licence card: a bank card's shape (85.6 × 54) on Ink in both themes, the app's own logo, the company and its two numbers, on fine blasted metal: every grain leans its own way (a normal map) and flashes as the light goes over it. One lamp lights it all. On the matt card its light is wide and dim, brand lime, only its edges split into the rainbow (the one place with colours outside the tokens). The app's symbol, large, is one polished piece: a mirror, darker than the card, where the same light is a sharp streak in lime, a little soft at its edges, without the rainbow, along the middle of the card's light. The card never moves: the light rests in its place for the way the phone is held when the card opens, follows the phone as it is turned from there (or drifts slowly where the phone can't tell); it never comes to a finger, the card answers only a tap. The words stay on the dark part; one per page. Steps with a title and a line: 36 ink discs joined by a line. |
| **Sheet header · Handle row** | Every sheet starts with the Handle row (20) and the Sheet header (64, Label/Large title, × on the left). Drag the handle down to close. |
| **Text field · Page dots** | Fields: label above, 56 field, helper or error below (Paragraph/XSmall). Page dots under paged content; the pages follow the finger and snap; Next slides to the next. |
| **Nav bar · Native nav bar** | 56, back on the left, Label/Large title; the native nav bar is the one secondary pages use. |
| **Logos** | E-wallet and bank logos at 32 (`CS.Logo`), loaded lazily; bitmaps kept at 128 px or less. On the brand top a 48 tile, radius 300 (`CS.LogoTile`; owner, 2026-12-28): a logo that brings its own ground is the tile itself, any other one stands at 32 on a white tile in Light and on the p's soft black gradient in Dark, where its black or navy parts turn white (`<name>-dark.svg`). A hairline over every tile. The owner went through all of them one by one; a new one is fitted the same way before it ships. |

---

## 08 · Motion

Clean and direct, like Trading 212: quick tweens, critically damped springs, crossfades for swapped content — fast and crisp, nothing
bounces. Every value is a motion token (`CS.MT` in `shared/cs-ui/core.js`, Motion 14 with `LazyMotion`); never invent a curve on a
screen. `EASE` is cubic-bezier(0.2, 0, 0, 1). The CSS gets the same values from `CS.MT` as `--cs-ease*`, `--cs-dur-*`, `--cs-cross-*`,
`--cs-rise-*` and `--cs-rows-*` (core.js writes them on `<html>`), so a value is changed in one place only. Loops that only CSS plays (spinner, skeleton band,
caret) are named in cs-ui.css; the splash keeps its own set at the top of splash.js.

| Token | Value | Use |
|---|---|---|
| `PAGE` / `PAGE_BACK` | tween 0.28 s / 0.24 s, EASE | Every page change: the new page slides in from the right, the page below moves 25 % left; back is the reverse. A page that takes another's place (submitting → submitted, sending → code, pay → result) plays the same push |
| `SWAP` (Home ↔ Borrow, the three tabs) | sheet 0.34 s (back 0.3 s) `[0.4, 0, 0.2, 1]` · old out 0.13 s · new in at 0.08 s over 0.22 s (back 0.18 s), both `[0.4, 0, 0.6, 1]` | No page turn: the brand top, the white sheet, its handle and the amount stay (only the digits that differ change); the rest fades out and in with no empty frame, while the one white sheet moves to its place. Blocks don't rise |
| `SHEET_IN` / `SHEET_OUT` | tween 0.3 s EASE / 0.2 s ease-out (0.4, 0, 1, 1) | Every pop-up sheet opens and closes in a fixed time, whatever its height |
| `SHEET_BACK` | tween 0.25 s EASE | A sheet dragged a little settles back |
| `SCRIM_IN` / `SCRIM_OUT` | opacity 0 → 100 % in 0.3 s, back in 0.2 s, linear | The scrim fades with its sheet, and while the sheet is dragged |
| `SHEET` (spring) | noWobble · stiffness 170 · damping 26 | The Home / Borrow sheet rising over the dark top |
| `LAYOUT` (spring) | noWobble | A toggle's thumb going across |
| `FADE` | 0.16 s linear | Swapped content — old fades out, new fades in (the three tabs change with `SWAP`). A tab that changes under a page doesn't fade: it is there when the page slides off |
| `CROSS` | old out 0.2 s · new in at 0.04 s over 0.28 s, EASE | Content that changes in place with a direction: the calendar's month and day |
| `MORPH` (spring) | stiffness 240 · damping 30 | The Pay list ↔ calendar switch |
| `MORPH_COLOR` / `MORPH_ROWS` | 0.29 s / 0.34 s after 0.055 s, 0.032 s a row · `EASE_SOFT` (0.22, 0.61, 0.36, 1) | Beside that spring: the calendar button's colour, the weeks coming in |
| `THEME` (GSAP) | sun → moon 0.52 s: rays in 0.12 s, the disc grows 0.3 s from 0.08 s, the bite slides over it 0.38 s from 0.14 s · moon → sun 0.6 s: bite out 0.22 s, the disc shrinks 0.34 s, rays out 0.28 s each from 0.2 s, 0.018 s apart, clockwise · power3.out, power1.in, back.out(2) for the rays | Account's theme switch (`CS.ThemeToggle`): one drawing that turns from one icon into the other. The only place GSAP is used |
| `ROUTE` | loops every 3.6 s · the light runs 1.8 s, `[0.4, 0, 0.2, 1]` · the ring comes as it arrives (from 1.13 s, 0.2 s) and fades by 2.9 s, then a rest | The money's way on Home (`CS.TransferRoute`). Transform and opacity only; it waits while another page is over Home; reduced motion: a still light on the line |
| `THEME_FADE` | 0.36 s EASE_SOFT | Light ↔ Dark: the whole page fades over (`CS.themeFade`, View Transitions, opacity only); a browser without it eases the backgrounds and borders; reduced motion: at once |
| `TAB` | a circle opens in 0.34 s `[0.4, 0, 0.2, 1]`, closes in 0.2 s EASE_SOFT · the lit piece settles 0.36 s from 0.05 s, `[0.34, 1.6, 0.64, 1]`, a hair past its size and back; a second part 0.04 s later | A change of tab (`CS.BottomNav`): the outline stays as it is and the solid icon shows through a circle that opens in the middle of its lit piece, first the light, then the ink that runs out from it, in the time the white sheet moves (`SWAP`); the tab that is left closes into its piece again. Edges stay sharp, nothing fades through grey. The circle is a clip-path, so a 24 × 24 square repaints; the rest is transform. Reduced motion: at once |
| `PICK` | 0.24 s EASE | A picked calendar day grows to its size, no bounce |
| `COLOR` / `STEP` | 0.15 s / 0.3 s | A colour or border that changes state / a progress step filling |
| `TICKER` | 0.4 s EASE | The Borrow page's offers sliding up |
| `REWARD` | ink in 0.16 s, then the page changes · the piece grows from its own round end 0.48 s from 0.24 s · the amount rolls 0.44 s from 0.28 s through a soft-edged window · the "+₱500" pill rises 0.28 s from 0.32 s · out at 1.5 s in 0.18 s · the last step: at 1.7 s the amount fades out 0.16 s, the check is wiped in 0.32 s, the text and Done rise 0.28 s, and it stays | An applying step is done and the amount grows (`CS.StepReward`). `EASE_SOFT` for the ring and the amount. Transform and opacity only; reduced motion: it only fades |
| `PULSE` | 1.2 s, loops | The face check breathing |
| `RISE` | 0.24 s EASE · 8 px · 0.03 s stagger | Blocks arriving on a page |
| `PRESS` | a layer at once, fades out in 0.22 s EASE_SOFT · 8 % (14 % on filled buttons and the brand top) · at least 0.09 s on a quick tap · a second touch on the same spot within 0.4 s counts only when what was tapped is still there | Anything pressable while held (owner, 2026-12-23): a layer of the element's own text colour in its own shape, so light surfaces darken and dark ones lighten; a plain icon gets a 40 circle, a row its full width. Nothing shrinks or moves. On something that scrolls it waits 0.06 s, so a scroll doesn't flash. A double tap is one tap in the whole app: when the first tap put something else under the finger (a page, a sheet opening or closing, Next in the shutter’s place), the second one within 0.4 s and 48 px presses nothing; a control that stays takes every tap (owner, 2026-12-28) |
| `TOAST` (spring) | stiff · stiffness 210 · damping 20 | Toasts dropping in from the top. In the app they are native, triggered through the bridge (API.md, T1) |

**Drag to close**: a sheet closes when dragged past a quarter of its height or flicked faster than 800 px/s — from the handle or the
header, or from the content when it is scrolled to its top. A list's own scroll never drags its sheet.

---

## 09 · Do's and don'ts

**Do**
- Bind every colour, text style, gap, padding (zeros too), radius and stroke to a token or style.
- Put one primary action on a screen, in the bottom bar.
- Show money as ₱1,234.00 in Nunito Sans and dates as Nov 24, 2026.
- Say "pay" and "payment"; show the masked number (0917 ••• 6789).
- Start every sheet with the Handle row; keep searchable sheets at full height.
- Make the component — with its states — before a screen uses it.
- Check Light and Dark, at 320, 360, 390 and 430 wide.
- Use the method logos (32) for e-wallets and banks.

**Don't**
- Type a hex, a raw size or loose font settings.
- Say "repay", "credit line" or "available credit", or show the person's name.
- Put two primary buttons on one screen (Pay now and Get ₱… together).
- Bind a container's size — it hugs or fills; only components and bars are fixed.
- Slide paged content — crossfade it.
- Let a list's scroll drag its sheet, or a search shrink it.
- Add bouncy springs or a new curve — use the motion tokens.
- Patch a component from a screen — change the component.

---

## 10 · Responsive

One layout that fills the phone. No zoom, no fit modes, no tablet layout. Sizes are rem from the tokens (1 rem = 16 px); px only for
hairlines and shadows.

| Width / topic | Behaviour |
|---|---|
| 340 and under (320) | Page margin 12; the contact, profile and scam-tip boxes are a little tighter so nothing is cut (cs-ui.css, last block). Large text as at 360. |
| 360 (design) · 375 | The Figma frame: 360 × 800, page margin 16, content 328. Large text one step down (Compact, §03). |
| 390 · 430 | Large text at full size (Regular). The page fills the width; margins stay 16, so content grows. Gaps and bars do not scale. |
| Sheets | Up to the screen − 64; searchable lists (banks, payment methods, city) are fixed at the screen − 56. |
| Touch targets | Pills and chips 36, circle buttons 36–56, rows and main buttons 56. |
| Safe areas | Status bar 32 on top; the gesture bar (24) under the last bar. |
| Slow networks | Logos load lazily and are kept small (bitmaps ≤ 128 px); the bank list draws its first screen first. |

---

## 11 · Iteration guide

1. **Change Figma first.** Write it in `FIGMA-CHANGES.md` at once — frame, node ids, what changed, what the demo needs.
2. **Change the component, not the screen.** Add its states to the gallery (`shared/gallery.js`) in the same change.
3. **Check what is unbound.** Walk the changed nodes and report any gap, padding, size, radius or stroke left without a token.
4. **"Sync the demo"** = update the local demo from that list; check at 390 × 844, Light and Dark, with no console errors. Then commit
   (not push) — the owner commits after every finished task.
5. **"Push" = push to GitHub.** samge.studio serves `main` within about 20 s. Bump the `?v=` stamps when scripts change.
6. **Ask before guessing** anything that changes meaning; keep copy short and friendly.
7. **Stay at Draft.** Dev Mode keeps the Draft iteration until the design is final — no iteration numbers, no snapshots.

### Known gaps

- 21 method logos are still bitmaps (no vector found): AllBank, PBCOM, PBB, Malayan, Sterling, Cebuana …
- The Pay tab lists one loan only when two are open — not designed yet.
- A few Footer / Header spacers keep plain sizes (157, 88) with no token.
- Small pieces drawn on screens (calendar days, dots, number badges) should become components.

---

## Agent prompt guide

Quick reference when building a CashSaya screen:

- Page: `--bg-primary`, margin `--space-600`, sections `--space-800` apart. Text `--content-primary` / `--content-secondary`.
- Primary action: ink button (`--bg-inverse-primary`, `--content-inverse-primary`), 56 high, `--radius-300`, `.cs-t-label-large`, in the
  bottom bar. On a dark top: brand orange (`--bg-brand`, `--content-on-brand`).
- Money: `.cs-t-mono-display-large` on dark tops, `.cs-t-mono-display-medium` in cards, `.cs-t-mono-label-medium` in rows; ₱1,234.00.
- Status: badge with the tone's light fill (`--bg-negative-light` + `--content-negative` for overdue).
- Sheet: `CS.Sheet` (Handle row + drag included), `--radius-500` top corners, over `--bg-overlay`; `SHEET_IN` 0.3 s / `SHEET_OUT` 0.2 s.
- Example prompt: "Build the payment detail sheet: Handle row, Sheet header 'Payment details', an Overdue badge, the amount in Mono
  Display Medium, a KV breakdown (Principal, Late fee, Total in Label/Large) and one ink 'Pay now' button in the bottom bar. Light and
  Dark from the tokens."
