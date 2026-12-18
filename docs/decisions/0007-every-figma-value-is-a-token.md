# 0007 · Every Figma value is a token

- **Status:** accepted (owner's hard rule)
- **Owner:** Sam
- **Date:** 2026-11-18 (sizes clarified the same day)
- **Source:** CLAUDE.md → "Every Figma value is a token"; DESIGN.md §01, §09

## Context
A design that mixes raw values with tokens cannot be checked against code, and Light / Dark breaks wherever a raw colour slips in.

## Decision
- Colours, text styles, every gap and padding (zeros too), radii and stroke widths are bound to Figma variables / styles.
- Containers are not given sizes: they Hug or Fill. Only components (and bars: headers, bottom bar, bottom nav, footer, status bar)
  have fixed sizes, bound to `scale*`.
- Plain numbers only for positions, the 360 × 800 screen frame and artwork (QR, ID frame, face oval, illustrations).
- A size with no token → ask for a new token, don't type a number.

## Consequences
- Code uses only the generated tokens (`tokens/tokens.css`); a value with no token goes in `cs-ui.css` `:root` as `--cs-*` (see tokens/README.md).
- A design review can compare Figma and code token by token. Known leftovers (spacers 157 / 88) are listed in DESIGN.md "Known gaps".
