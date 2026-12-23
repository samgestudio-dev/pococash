# 0009 · Motion must be cheap

- **Status:** accepted
- **Owner:** Sam
- **Date:** 2026-11-19
- **Source:** CLAUDE.md → "Motion must be cheap"; reviews/audit-as-perf-eng.md; FIGMA-CHANGES "Motion performance pass"

## Context
Most phones in the Philippines are low-end Android. The prototype dropped frames on sheet drags, the bank list and sliding selections.

## Decision
- Animate only `transform` and `opacity`. Give a big moving surface `will-change` only while it moves.
- No layout reads (`getBoundingClientRect`, `offsetHeight`) inside move or scroll handlers: measure at gesture start; throttle scroll
  work to one per frame. Don't re-render the whole app on each drag step; write app state on release.
- Keep the look: clean and direct, quick tweens, critically damped springs (motion tokens `CS.MT`); respect reduced motion.
- Keep payloads small: logos ≤ 128 px bitmaps, loaded lazily; long lists draw their first screen first.

## Consequences
- In the prototype: press feedback is one listener + a colour layer whose opacity fades (`CS.press()`; a scale until 2026-12-23), `CS.Rise` is CSS keyframes, sliding selections are
  `CS.MaskTrack`, Motion loads `domAnimation` (no `layout` / `layoutId` / Motion drag).
- A production build must pass the low-end Android checks in docs/qa/devices.md.
