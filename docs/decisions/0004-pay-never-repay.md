# 0004 · "Pay", never "repay"

- **Status:** accepted
- **Owner:** Sam
- **Date:** 2026-11-18
- **Source:** PRODUCT.md → "Words"; FIGMA-CHANGES "No repay / repayment anywhere"

## Context
"Repay" and "repayment" read as formal and debt-heavy. The owner wants plain words.

## Decision
Say **pay / payment** everywhere the user can see: the tab is "Pay", buttons say "Pay now", totals say "Total payment", the help topic
is "Payments".

## Consequences
- Figma and the prototype were changed everywhere (tab, titles, buttons, help, legal headings, art names).
- Code ids may keep the old word (`repay` tab key, `screens-repay.js`, art file names); nothing shown on screen may.
- QA checks it on every page (docs/qa/acceptance.md).
