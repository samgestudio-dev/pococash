# 0006 · Responsive, with no zoom

- **Status:** accepted
- **Owner:** Sam
- **Date:** in force since the first prototype, 2026-11-18 (owner rule in CLAUDE.md, not separately dated)
- **Source:** CLAUDE.md → Rules; DESIGN.md §10

## Context
The design frame is 360 × 800. An early prototype scaled it to fit the phone ("capped zoom"), which made text and targets change size
from phone to phone.

## Decision
The app fills the phone's width at **1:1** (`width=device-width`). No fit modes, no capped zoom, no tablet layout. Sizes are rem from the
tokens (1 rem = 16 design px); px only for hairlines and shadows. Margins stay 16, so content grows on wider phones; gaps and bars
do not scale. Check at **320, 360, 390 and 430** wide.

**Changed 2026-12-23 (owner):** under 390 wide, text styles from 24 up go one step down (48→40, 36→32, 32→28, 28→24, 24→22; the Type scale's
Compact mode); 20 and smaller, buttons and tap targets stay. At 340 and under the page margin is 12. Continuous scaling (`clamp`) was looked at and
not used: it gives sizes with no token (21.6, 32.4).

## Consequences
- QA and design reviews use these widths (docs/qa/devices.md).
- Fixed-height pieces (bars) keep their token heights; sheets size to the screen (up to the screen − 64; searchable lists the screen − 56).
