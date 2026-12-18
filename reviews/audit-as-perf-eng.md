# Performance Audit: all motion in the CashSaya demo

**Perspective**: Performance Engineer (low-end Android phones in the Philippines)
**Date**: 2026-11-19
**Scope**: every animation / transition / per-frame handler in `shared/cs-ui/*.js`, `shared/cs-ui/cs-ui.css`, `app/*.js`

## Summary
Most motion ran on the main thread: Motion 14 only hands `opacity`, `transform` (as a string), `clipPath`, `filter` and
`backgroundColor` to the browser (WAAPI). Its separate `x / y / scale / rotate` values are stepped in JavaScript every frame, and it never
sets `will-change`, so large moving surfaces were repainted every frame. On top of that, some interactions re-rendered the whole app per
step. All of it now runs on transforms the compositor handles, with the same timings and curves.

## Verdict: APPROVE WITH CHANGES → changes applied

## Critical issues (fixed)
| # | Issue | File(s) | Impact | Fix applied |
|---|-------|---------|--------|-------------|
| 1 | Page push / back animated Motion `x` (JS each frame) on two full-screen boxes with no layer | layout.js `CS.Pages` | Full-screen repaint every frame while the new page mounts | `transform: translateX()` string (WAAPI); `will-change` only while moving (`PageWrap`) |
| 2 | Pages below the second were unmounted: a third page played an unseen full-screen exit on the tab page, and back rebuilt the whole tab | layout.js `CS.Pages` | Wasted animation + remount stutter | Deeper pages stay mounted, `visibility: hidden`, no exit; same node comes back |
| 3 | Bottom sheet open / close animated Motion `y`; the drag read `offsetHeight` on every move | layout.js `SheetPanel` | Tall sheet repainted every frame; forced style recalc per move | `transform` string; height measured once per drag; `will-change` only while dragging |
| 4 | Borrow amount slider: `getBoundingClientRect` + `width` / `left` per move, and a whole-app re-render per step; no `pointercancel` cleanup | home.js `AmountSlider`, screens-borrow.js | Layout + paint + full React render per finger move; leaked listeners | Track measured once; fill / knob move by `translateX`; live amount kept in the Borrow page; app state written on release; full cleanup |
| 5 | Press feedback was Motion `whileTap` on ~10–44 `m.button`s per page | core.js `CS.press` | JS per frame per press + per-component cost | One delegated listener; a 0.1 s Web Animation on `transform` (same scale, same ease-in-out) |

## Recommendations (fixed)
| # | Issue | File(s) | Fix applied |
|---|-------|---------|-------------|
| 6 | Content rising in (`CS.Rise`) used Motion `y` | core.js | CSS `@keyframes` (same 8 px, 0.24 s, MT.EASE, 0.03 s stagger), plain `div` |
| 7 | Tabs underline used `layoutId` (measures on every Tabs render) and forced Motion's large `domMax` feature set | layout.js `CS.Tabs`, `CS.Shell` | One bar moved by a CSS transform; LazyMotion → `domAnimation` |
| 8 | Toasts animated `y` / `scale` | layout.js | opacity + one `transform` string, same MT.TOAST spring |
| 9 | Spinner rotated in JS forever | core.js | CSS `@keyframes` |
| 10 | Tab crossfade used `popLayout` (measures + injects a style tag each switch) | app.js | `mode` sync, both layers absolutely positioned (same crossfade) |
| 11 | Pay-methods scroll spy read every group's `offsetTop` on every scroll event | cards.js `RailList` | Offsets cached (re-measured on change / resize); one check per frame |
| 12 | Skeleton: 16 elements each with their own infinite animation | cs-ui.css | One animation per row |
| 13 | Reduced motion was ignored by most Motion and all CSS animation | layout.js, cs-ui.css, screens-more.js | `MotionConfig reducedMotion="user"` + `moveT()`; one `prefers-reduced-motion` CSS block; chat scroll |
| 14 | Spring tails: restDelta / restSpeed 0.01 ran ~35 % extra frames | core.js `MT.spring` | Left to Motion's defaults (0.5 / 2 for big moves, fine values for small ones) |
| 15 | MaskTrack (side rail, segmented, bottom nav) | core.js | Already transform-only from the previous pass; verified |

## Bug found on the way (fixed)
- `.cs-suggest` (email suggestions) had `box-shadow: var(--shadow-floating)` — a colour token, so the rule was invalid and the dropdown
  had no shadow (it looked like plain rows). Now `var(--elevation-floating)`.

## Left alone (would change what people see, or one-off)
- CameraView's huge mask shadow (one-off per camera page).
- Theme switch colour fades (turning them off would make controls snap).
- Tooltip / FloatingPill small `y` moves (rare, tiny).
- Whole-app re-render on `APP.set` in general (architecture; the hot case — the slider — is fixed).

## Resource budget
| Resource | Before | After |
|---|---|---|
| JS work per frame during page slide / sheet open | Motion steps x / y each frame | none (browser runs the transform) |
| React renders per slider move | whole app | Borrow page only |
| Layout reads per slider / sheet move | 1 forced each | 0 (measured at gesture start) |
| Motion components for press feedback per page | 10–44 | 0 (one document listener) |
| Motion feature bundle in use | domMax | domAnimation |
| Infinite animations in the skeleton | 16 | 4 |

## Verified (local server, 390 × 844, Light)
Press shrink and release; pages 3 deep and back (bottom page kept, same node, `will-change` cleared); sheet open, close, slow drag →
settle back, fast flick → close; tabs underline aligned with the selected tab; two toasts stacked; bottom-nav switch; Borrow slider (live
numbers, state written on release); pay-methods scroll spy and taps; email suggestions with shadow; no console errors. Motion feel on a real
phone not checked here (the browser pane runs in the background, which pauses frames).
