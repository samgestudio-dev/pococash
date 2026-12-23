# 0016 · Toasts are drawn by the native app

- **Status:** accepted
- **Owner:** Sam
- **Date:** 2026-12-23
- **Source:** API.md → "T · Native bridge"

## Context
In the demo a toast is part of the web page (`APP.toast` → `CS.Toasts`). In the app the pages sit inside a native shell, where a page's own toast would be cut by the page, covered by native parts and lost when the page closes.

## Decision
- The native app draws every toast. The page triggers it through the bridge (`toast.show`, T1 in API.md) and never draws one itself.
- Same place, look and time as the demo: at the top, 8 under the status bar, 16 from the sides, 2.6 s, a new one covers the one before.

## Consequences
- Pages keep calling one function, `APP.toast`; only what is inside it changes.
- `CS.Toast` and `CS.Toasts` are the reference for the look, not code to ship.
- A tapped action comes back to the page as `toast.action` with the toast's id.
