# QA device matrix

CashSaya is a phone app for the Philippines, where most phones are low-end Android. The design frame is 360 × 800; the app fills any
phone width at 1:1 (no zoom, no tablet layout). Checklist: [acceptance.md](acceptance.md).

## Widths

| Width | Why | Example phones |
|---|---|---|
| **360** | The Figma frame; the most common Android width | Samsung Galaxy A0x / A1x, Redmi, realme C, Infinix, TECNO |
| **390** | Common iPhone width; the width the prototype is checked at (390 × 844) | iPhone 12–15 |
| **430** | Large phones: check that content grows and nothing stretches oddly | iPhone Pro Max / Plus, large Android |

Also check one **short screen** (about 640 px tall, e.g. 360 × 640) for sheets, the Home sheet and bottom bars.

## Devices and browsers

The prototype runs in the browser; the production app may be native or web. Use the rows that match the build.

| # | Device class | OS / browser | Priority | Notes |
|---|---|---|---|---|
| D1 | **Low-end Android** (2–3 GB RAM, 360 wide; e.g. Galaxy A03 / A04, Redmi A-series, TECNO Spark) | Android 11–13, Chrome | **Must** | Main target. Motion and list performance, slow network |
| D2 | Mid-range Android (Galaxy A1x / A3x, 390–412 wide) | Android 13–14, Chrome | Must | Main flows |
| D3 | iPhone (390 wide) | iOS 17–18, Safari | Must | Safe areas, input zoom, gestures |
| D4 | Large iPhone (430 wide) | iOS 17–18, Safari | Should | Width growth |
| D5 | Android with a 3-button nav bar | Chrome | Should | Bottom bars over the system bar |
| D6 | Desktop Chrome at 360 / 390 / 430 in device mode | — | Quick checks only | Not a substitute for D1–D3 |

## Conditions

| Condition | How | Priority |
|---|---|---|
| Keyboard | Every field: whole field and its error in view, the main button on the keyboard and tappable, nothing left shifted after it closes; small phone (D1) and iOS 26 | Must |
| Light and Dark | System setting (production) or Tune → Theme / Account header switch (prototype) | Must, every page |
| Slow network | Chrome DevTools "Slow 3G" or a real 3G/4G edge | Must for first load, lists, payments |
| Offline | Airplane mode mid-flow | Must (System · Offline state) |
| Large text | Android font size largest / iOS Larger Text, about 200 % | Must |
| Reduced motion | Android "Remove animations" / iOS "Reduce Motion" | Must |
| Screen reader | TalkBack on D1 or D2, VoiceOver on D3 | Must for ready pages |
| Low battery / power saving | Android battery saver on | Should (motion still smooth) |
| App backgrounded mid-request | Switch apps during submit / pay | Must for borrow and pay |

## Matrix per drop

| | D1 | D2 | D3 | D4 | D5 |
|---|---|---|---|---|---|
| Global checks (acceptance.md §1) | ✔ | ✔ | ✔ | widths only | bars only |
| Changed pages (per-page template) | ✔ | — | ✔ | — | — |
| Borrow and Pay flows end to end | ✔ | ✔ | ✔ | ✔ | — |
| Screen reader pass | TalkBack | — | VoiceOver | — | — |

Record the exact model, OS version and browser version in each checklist.
