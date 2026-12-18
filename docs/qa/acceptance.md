# QA acceptance checklist

Two parts: **global checks**, run once per handoff drop or release candidate, and a **per-page template**, copied for each page that
changes and linked from its CHANGELOG entry.

Where the spec lives:
- **Per-page rules, states, data, edge cases, accessibility and acceptance lines**: Dev Mode → the page → **Handoff** panel
  (https://samge.studio/devmode/?app=cashsaya). Source: `devmode/data/pages.js` → `HANDOFF`.
- **Every state** of a page: Dev Mode → the page's state list (each opens the prototype with the right Tune settings in the address).
- **Product words and rules**: [PRODUCT.md](../../PRODUCT.md). **Visual rules and tokens**: [DESIGN.md](../../DESIGN.md).
- **Devices, widths, themes**: [devices.md](devices.md).

Result per check: ✅ pass · ⚠️ pass with a note · ❌ fail. A deviation is only allowed if the page's Handoff panel lists it under
"deviation"; otherwise it is a fail.

---

## 1. Global checks (once per drop)

Build / commit: `<sha>` · Tester: · Date: · Devices: (rows from devices.md)

### Layout and visual
- [ ] Every page fills the phone width at 1:1 with no zoom, no fit mode and no horizontal scroll, at **360, 390 and 430** px wide.
- [ ] Page margin is 16 at every width; content grows with the width, text and bars do not scale.
- [ ] Only tokens: no new hex colours, raw sizes or loose font settings (px only for hairlines and shadows). Text uses the `.cs-t-*`
      styles (or their platform equivalent).
- [ ] **Light and Dark**: every page checked in both. Fixed-dark surfaces (Home's top, Borrow's top, the camera) look the same in both.
- [ ] Every bottom sheet has the Handle row and closes by drag (past a quarter of its height, or a quick flick), by × and by the scrim.
      Searchable sheets (banks, payment methods, city) keep their height while searching. A list's own scroll never drags its sheet.
- [ ] One primary button per screen, in the bottom bar.

### Words and money
- [ ] **"Pay" / "payment", never "repay" / "repayment"**, anywhere the user can see (tab, buttons, titles, help, legal, notifications).
- [ ] **The person's name never appears.** The account shows the masked number (0917 ••• 6789).
- [ ] No credit-line words where PRODUCT.md forbids them ("available credit", "credit limit", "limit", "bonus"), except the states
      PRODUCT.md keeps for now (temporary credit, limit expired, limit paused). Report any found.
- [ ] Amounts formatted **₱1,234.00** in Geist Mono (₱ sign, comma thousands, two decimals; the minus sign is "−"), the largest
      amounts (₱999,999.00) fit at 360 px. Dates as **Nov 24, 2026**, Asia/Manila time.
- [ ] Every amount, date and breakdown comes from the server; the app computes no fee, total or late fee (see API.md "The server does
      the maths").

### States (Tune in the prototype = server state in production)
- [ ] Every state listed for a page in Dev Mode exists in the build and matches it, in Light and Dark.
- [ ] Account states: guest, new, in review, approved, declined, expired, hold.
- [ ] Loan states: none, active, overdue · can borrow, overdue · can't borrow, 2 loans, 2 loans · one overdue, in review, sending again,
      transfer failed.
- [ ] Outcomes: code ok / wrong / too many tries; ID and selfie pass / fail; payment received / confirming / failed.
- [ ] Loading (skeletons), empty, error with Retry, offline, page missing.

### Behaviour
- [ ] Double tap, back during a request, or the app sent to the background never creates two loans or two payments
      (`Idempotency-Key` on E1, F4, G3, H3).
- [ ] Inputs are at least 16 px (no iOS zoom on focus); number keypad for amounts, phone numbers and codes; pasting a code fills the
      OTP cells.
- [ ] Errors sit beside the field; after Next / Submit, focus moves to the first error; an error clears as soon as the field is fixed.
- [ ] Deep links: `?page=`, `?tab=`, `?sheet=` (prototype) or the production equivalent open the right page and state.

### Accessibility (WCAG 2.2 AA)
- [ ] Text contrast ≥ 4.5:1; large text, icons and borders ≥ 3:1, in both themes.
- [ ] Touch targets ≥ 44 px where possible (24 px minimum); every gesture has a tap alternative (sheet drag → × / button; pager swipe → Next).
- [ ] VoiceOver (iOS) and TalkBack (Android): every control has a label (icon buttons too), headings are marked, reading order follows
      the screen, loading / errors / toasts are announced, status is not shown by colour alone (Overdue has its word).
- [ ] Reduced motion: transitions switch at once; nothing flashes. Large text (200 %): wraps or truncates as specified, nothing overlaps.
- [ ] Automated scan (axe or Lighthouse) shows no serious or critical issue.

### Performance (low-end Android)
- [ ] Animations move only `transform` and `opacity`; page push, sheet open / close / drag, and sliding selections do not drop frames on
      the low-end Android in devices.md.
- [ ] The first screen is usable on slow 3G; logos load lazily; the bank list shows its first rows at once.
- [ ] Memory and CPU stay flat after 10 minutes of tapping through the app (no growing lag).

### Regression
- [ ] For every changed shared component, every page that uses it was re-checked (Dev Mode → the component → "Used by"). List them below.

Result: pass · pass with notes · fail. Notes:

---

## 2. Per-page template

Copy this block for each page that changed; fill the rules and states from the page's **Handoff** panel in Dev Mode.

```
Page: <Dev Mode id, e.g. repay>      Title:               Status: draft | ready | changed | done
Build / commit: <sha>   Tester:   Date:   Devices: (devices.md rows)   Dev Mode link: https://samge.studio/devmode/?app=cashsaya&page=<id>

Spec and states
[ ] Every line under "accept" in the Handoff panel passes (list them and tick each)
[ ] Every rule under "rules" holds
[ ] Every state in Dev Mode for this page matches: default · loading · empty · error · offline · not eligible (guest / overdue-blocked /
    KYC pending) · success · partial data — those that apply
[ ] Edge cases under "edge" behave as written (or are logged as "to design")

Visual (360 · 390 · 430, Light and Dark)
[ ] Matches Figma and Dev Mode at each width; tokens only; no horizontal scroll
[ ] Long content: biggest amounts, long bank / method names, 2 loans, large text

Data and content
[ ] Data comes from the API ids under "data" (none computed on the phone); mocks under "boundary" are all replaced
[ ] ₱1,234.00 formatting · "pay" not "repay" · no personal name · legal line present where the page has one

Behaviour
[ ] Double tap / back mid-request / backgrounded: no duplicate action
[ ] Keyboard type and focus order right; errors beside fields

Accessibility
[ ] Lines under "a11y" in the Handoff panel pass
[ ] VoiceOver and TalkBack pass; targets ≥ 44 px (24 minimum); reduced motion honoured

Performance
[ ] No dropped frames on the low-end Android for this page's motion (sheet, push, slider, rail)

Regression
[ ] Shared components changed for this page: <list>  → pages re-checked: <list>

Deviations taken (must be listed under "deviation" in the Handoff panel):
Result: pass | pass with notes | fail        Notes:
```

Pages with no Handoff panel yet: test against their Dev Mode states and the global checks only, and mark the result "not specified".
