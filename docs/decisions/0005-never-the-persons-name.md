# 0005 · Never show the person's name

- **Status:** accepted
- **Owner:** Sam
- **Date:** in force since the first prototype, 2026-11-18 (stated as an owner rule in CLAUDE.md and PRODUCT.md, not separately dated)
- **Source:** PRODUCT.md → "Words"; CLAUDE.md → Rules; DESIGN.md §09

## Context
A lending app's screens are often seen by others (shared phones, screenshots). The account is identified by the phone number.

## Decision
The app never shows the person's name. The account shows the **masked phone number** (0917 ••• 6789). The avatar is an icon, never initials
from the person's name.

## Consequences
- `CS.AccountHeader` and `CS.Avatar` take no name. The API's `GET /me` (B1) returns `phoneMasked`.
- Names in sample reviews are other people's (reviews), not the user's.
- QA checks it on every page.
