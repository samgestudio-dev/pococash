# 0008 · Components first

- **Status:** accepted (owner's rule for every project)
- **Owner:** Sam
- **Date:** in force since the first prototype, 2026-11-18 (not separately dated)
- **Source:** CLAUDE.md → "Components first"; DESIGN.md §07, §11

## Context
When pages patch a component locally, the same piece drifts into several versions and fixes have to be made many times.

## Decision
A new piece of UI is made as a component first (Figma Components page + `shared/cs-ui`), with every state as a prop and its states in
`shared/gallery.js`. Pages only place components and hold the flow. A change to a piece is made in the component, never patched from a page.

## Consequences
- Developers can port the library once and build pages from it; Dev Mode → Components shows every state.
- A component change must re-check every page that uses it (Dev Mode lists them).
- Small pieces still drawn on screens (calendar days, dots, number badges) are known gaps (DESIGN.md).
