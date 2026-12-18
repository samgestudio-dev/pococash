# 0010 · Sheets always have the Handle row

- **Status:** accepted
- **Owner:** Sam
- **Date:** 2026-11-18
- **Source:** CLAUDE.md → Rules; DESIGN.md §07, §08; FIGMA-CHANGES "Every bottom sheet has the Handle row"

## Context
Some sheets had a handle and some did not, and they closed in different ways.

## Decision
Every bottom sheet starts with the **Handle row** (Figma `Handle row` 331:24553: 20 high, a 36 × 4 pill) above the Sheet header, and
every sheet has the same drag: from the handle or the header (or the content when scrolled to its top), past a quarter of its height or a
flick faster than 800 px/s closes it; otherwise it settles back. Sheets open in 0.3 s and close in 0.2 s, whatever their height.
Searchable list sheets keep a fixed height. A list's own scroll never drags its sheet.

## Consequences
- `CS.Sheet` always draws the Handle row and the drag (no option to turn it off).
- The × and the scrim also close a sheet: the drag is never the only way (accessibility).
- The Home sheet has its own handle and drag (`CS.HomeStage`).
