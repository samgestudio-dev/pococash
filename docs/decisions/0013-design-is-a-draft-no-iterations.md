# 0013 · The design is a draft: no iterations yet

- **Status:** accepted (until the owner says the design is final)
- **Owner:** Sam
- **Date:** 2026-11-18
- **Source:** CLAUDE.md → "The design is a draft"; DESIGN.md §11; devmode/data/iterations.js, status.js

## Context
Figma is not final and the prototype changes a lot. Recording every change as a numbered design iteration would create noise.

## Decision
- Changes are not recorded as Dev Mode iterations: `iterations.js` holds only the baseline (one entry for the new package, up to 2026-12-23; later changes are recorded in `changes.js` by the rules of GitHub pull requests, one entry per change with one purpose, never by push or version: owner, 2026-12-23); no snapshots, no `devmode-*` tags.
- Every page and component status is `draft` (`status.js`).
- When the owner calls the design final, pages move to `ready` one by one; changes keep going into `changes.js`.

## Consequences
- Developers should treat everything as draft: read and ask, don't build to the pixel yet (README status legend).
- Changes are tracked in Dev Mode → Changes (`changes.js`), CHANGELOG.md (developer-facing) and FIGMA-CHANGES.md (designer's log) meanwhile.
