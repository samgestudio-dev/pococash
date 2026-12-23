# Decision records

Short records of the owner's product and design rules: why each rule exists, who decided it and when, and what it means for the build.
Each file: **context · decision · owner · date · consequences**. Product owner and designer: Sam.

The rules themselves live in [PRODUCT.md](../../PRODUCT.md) (product) and [DESIGN.md](../../DESIGN.md) (visual system); these records explain
them. If a record and PRODUCT.md / DESIGN.md disagree, ask the owner; don't pick one.

| # | Decision | Date | Status |
|---|---|---|---|
| [0001](0001-each-loan-applied-for-on-its-own.md) | Each loan is applied for on its own (单笔单批) | 2026-11-18 | accepted |
| [0002](0002-more-than-one-loan-open.md) | More than one loan can be open, at most 2 (共债) | 2026-11-18 | superseded by 0015 |
| [0003](0003-no-credit-line.md) | There is no credit line | 2026-11-18 | accepted, exceptions kept |
| [0004](0004-pay-never-repay.md) | "Pay", never "repay" | 2026-11-18 | accepted |
| [0005](0005-never-the-persons-name.md) | Never show the person's name | 2026-11-18 | accepted |
| [0006](0006-responsive-no-zoom.md) | Responsive, with no zoom (360 / 390 / 430) | 2026-11-18 | accepted |
| [0007](0007-every-figma-value-is-a-token.md) | Every Figma value is a token | 2026-11-18 | accepted |
| [0008](0008-components-first.md) | Components first | 2026-11-18 | accepted |
| [0009](0009-motion-must-be-cheap.md) | Motion must be cheap (low-end Android) | 2026-11-19 | accepted |
| [0010](0010-sheets-always-have-the-handle-row.md) | Sheets always have the Handle row and the same drag | 2026-11-18 | accepted |
| [0011](0011-home-b-binned.md) | Home B binned; Borrow is its own page | 2026-11-18 | accepted |
| [0012](0012-loan-estimate-off-by-default.md) | "Your loan estimate" is off by default | 2026-11-19 | accepted |
| [0013](0013-design-is-a-draft-no-iterations.md) | The design is a draft: no iterations yet | 2026-11-18 | accepted until final |
| [0014](0014-every-loan-is-91-days.md) | Every loan is 91 days, no term choice | — | **open conflict** with the Borrow term chips |
| [0015](0015-one-loan-at-a-time.md) | One loan at a time; Home in two fixed parts | 2026-12-22 | accepted; one at a time superseded by 0017 |
| [0016](0016-toasts-are-native.md) | Toasts are drawn by the native app, through the bridge | 2026-12-23 | accepted |
| [0017](0017-second-loan-after-a-reassessment.md) | A second loan only after a reassessment | 2026-12-23 | accepted |

Dates marked 2026-11-18 for 0005, 0006 and 0008 are when the rule was first written down (first prototype); the owner did not date them.

## Adding a record

1. Copy the layout of an existing file; take the next number: `NNNN-short-title.md`.
2. Fill in status (proposed · accepted · superseded by NNNN), owner, date, source (where the rule is written), context, decision, consequences.
3. Add a row to the table above, and a CHANGELOG line if the decision changes the build.
4. Never edit an accepted decision's meaning: write a new record that supersedes it and mark the old one "superseded by NNNN".
