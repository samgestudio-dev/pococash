# tokens/: design tokens

Every colour, size, radius, stroke, opacity and text style in CashSaya comes from here. The values are **reference**: match them exactly.
For what each token is used for, see [DESIGN.md](../DESIGN.md) (§02 colours … §05 shapes).

## Where the values come from

```
Figma "CashSaya Core" variables + text styles + effects
        │  (exported by the designer)
        ▼
tokens/figma-vars.json        ← the source in this repo. Change it only with a new export from Figma.
        │  python3 tools/build-tokens.py
        ▼
tokens/tokens.css             ← CSS custom properties + .cs-t-* text classes (what the demo loads)
tokens/tokens.json            ← the same values as W3C design tokens (DTCG), Light / Dark under $extensions.modes
```

- **Never hand-edit `tokens.css` or `tokens.json`.** They are generated, and the next build overwrites them.
- **Figma wins.** If a token is wrong, it is changed in Figma first, exported again to `figma-vars.json`, then rebuilt.
- **No new raw values in code.** A value with no token goes in `:root` of `shared/cs-ui/cs-ui.css` as `--cs-*`, with a comment
  (for example `--cs-page-x`, `--cs-tap`). Ask the designer for a real token instead of adding more of those.
- Rebuild after an export: `python3 tools/build-tokens.py` (no arguments, no dependencies). Then check the app in Light and Dark.

## Collections in figma-vars.json

| Figma collection | Modes | What | CSS output |
|---|---|---|---|
| Primitives | one | The raw palette (`color/gray500` …) and alpha colours | `--color-*`. Not used by screens directly |
| Color | Light, Dark | Semantic colours: `content/*`, `background/*`, `border/*`, `shadow/*` | `--content-*`, `--bg-*`, `--border-*`, `--shadow-*` |
| Sizing | one | The spacing scale `scale0` … `scale3200`, `scaleNegative600` | `--space-*` (rem) |
| Radius | one | `radius0` … `radius600`, `radiusFull` | `--radius-*` (rem; full = 999px) |
| Border | one | Stroke widths `hairline`, `border100` … `border400` | `--border-width-*` (px) |
| Size | one | Fixed component sizes: `sizeWheelColumn` (264), `sizeCameraBottom` (118) | `--size-*` (rem) |
| Opacity | one | `opacityDisabled`, `opacityWheelNear`, `opacityWheelFar` (Figma stores 0–100) | `--opacity-*` (0–1) |
| Typography | one | Families, weights, sizes, line heights | `--font-*` |
| Type scale | Regular, Compact | Size and line height of the text styles from 24 up; Compact = screens under 390 wide | `--type-*` (Compact in a media query) |
| text styles | — | `Heading/*`, `Label/*`, `Paragraph/*`, `Mono/*` | `.cs-t-*` classes |
| effects | — | `Elevation/floating` | `--elevation-*` |

## Naming: Figma → CSS variable → text class

| Figma | CSS | Rule |
|---|---|---|
| `color/gray500` | `--color-gray500` | Primitives keep their name |
| `content/contentPrimary` | `--content-primary` | Group prefix kept once, the rest in kebab-case |
| `content/contentStateDisabled` | `--content-state-disabled` | |
| `background/backgroundInversePrimary` | `--bg-inverse-primary` | `background` becomes `bg` |
| `border/borderOpaque` | `--border-opaque` | |
| `shadow/shadowFloating` | `--shadow-floating` | |
| `scale600` (16 px) | `--space-600` (1rem) | Lengths are rem: 1rem = 16 design px |
| `scaleNegative600` | `--space-neg-600` | |
| `radius400` / `radiusFull` | `--radius-400` / `--radius-full` | |
| `hairline` / `border150` | `--border-width-hairline` / `--border-width-150` | Strokes stay px |
| `opacityDisabled` (40) | `--opacity-disabled` (0.4) | |
| `opacityWheelNear` (70) | `--opacity-wheel-near` (0.7) | camelCase becomes `-` |
| `sizeWheelColumn` (264) | `--size-wheel-column` (16.5rem) | Lengths are rem |
| `font/size/16` | `--font-size-16` | |
| `type/headingSmall/size` | `--type-heading-small-size` | |
| Text style `Label/Medium` | `.cs-t-label-medium` | `/` and camelCase become `-` |
| Text style `Mono/DisplayLarge` | `.cs-t-mono-display-large` | |
| Effect `Elevation/floating` | `--elevation-floating` | |
| (built) | `--gradient-page` | The tab-page gradient from the three `backgroundGradient*` stops |

## Light and Dark

- `:root` holds the Light values. `[data-theme="dark"]` on `<html>` (or any element) switches the semantic colours to Dark.
- `[data-theme="light"]` forces Light on a subtree. Surfaces that stay dark in both themes (Home's top, the camera) use it, so their
  inverse colours don't flip.
- Only the **semantic** tokens change between modes. Spacing, radius, type and strokes are the same in both. (Type changes with the screen's width instead: Type scale, Regular / Compact.)

## Porting to another platform

`tokens.json` is DTCG, so Style Dictionary or similar tools can turn it into Android (XML / Compose) or iOS values. Keep the names
(`contentPrimary`, `scale600`, `Label/Medium`) so a design review can compare Figma and code token by token.
