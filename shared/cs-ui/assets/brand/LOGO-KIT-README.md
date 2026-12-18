# PocoCash logo kit — v1.1 (direction A, “Hulog p”)

## The idea
The bowl of the lowercase **p** is an installment ring cut into four equal parts — *hulog*, paying little by little.
The lime quarter is the **poco**: the small piece, this period's payment, the little cash that keeps things moving.
Rule for the whole brand: **lime always marks the small piece.**

The wordmark is drawn with the same tools: perfect rings, straight stems and straight cuts. Bowls are cut where
they meet a stem (p, a, h), the **c** is a ring with a horizontal cut (the symbol's right-hand gap, widened),
and the two **o**s stay whole.

## Folders
| Folder | What's inside |
|---|---|
| `00-guides` | Construction drawing, clear-space diagram |
| `01-symbol` | Symbol: colour-on-ink, ink, white, and the **small-size cut** (≤ 32 px) |
| `02-wordmark` | Custom wordmark: ink, white, paper-on-ink |
| `03-lockup-horizontal` | Primary logo: colour-on-ink, ink, white |
| `04-lockup-stacked` | Stacked logo: colour-on-ink, ink, white |
| `05-app-icon` | iOS master (square, the OS applies the mask), Android adaptive fg/bg, Play 512, rounded preview, lime alternate, favicon tile |
| `06-web` | favicon.ico/.svg/png, apple-touch-icon, PWA icons incl. maskable, site.webmanifest, head-snippet.html |
| `07-png` | High-res PNGs of the main versions (transparent; one with ink background) |
| `08-graphic-device` | Quarter-ring pattern (ink and lime), SVG + PNG — for banners, posters, social, splash |

All SVGs are outlined paths — no live text, no rasters, no effects.

## Colour
| Name | HEX | RGB | CMYK (estimate) |
|---|---|---|---|
| Ink | #121212 | 18 18 18 | 0 0 0 93 |
| Lime | #CDF131 | 205 241 49 | 15 0 80 5 |
| Paper | #F6F7F1 | 246 247 241 | 0 0 2 3 |

CMYK values are straight conversions, not press-tested. Lime sits at the edge of the CMYK gamut — proof it, or
pick a spot colour from a physical swatch book with your printer.

Contrast (WCAG): Lime on Ink 14.5:1 · Paper on Ink 17.4:1 · Ink on Lime 14.5:1 · **Lime on White 1.3:1 (never)** ·
Lime on Paper 1.2:1 (never).

**Where the lime quarter appears:** only on Ink. On white, paper or lime backgrounds, use the one-colour ink logo —
the cuts carry the recognition.

## Geometry (symbol, 256 grid)
Outer radius 86 · stroke 40 · four equal parts, cut at 0°, 90°, 270° (the 180° cut hides inside the stem) ·
constant gap 12 · corner radius 3.5 · stem: flat top with 6-unit corners, round descender · bowl overshoots the stem top by 2.

- **Reversed versions** (light on dark) are thinned to stroke 38 / gap 12.5 to offset irradiation. Use the
  `color-on-ink` and `white` files on dark backgrounds, never a recoloured ink file.
- **Small-size cut** (stroke 46, gap 20): use for favicons and any symbol rendered at 32 px or below.
## Optical balance (v1.1)
- **Symbol files are optically centred** in their square canvas: the bowl's mass sits just above the centre,
  so the descender has less room below than the top has above. That's intentional — drop the file into a square
  or circle as-is.
- **Horizontal lockup:** the wordmark's x-height is centred on the symbol's bowl. When you centre the lockup in a
  box, its bounding box sits high — nudge it down by about 6.5% of the lockup's height.
- **Stacked lockup:** the symbol sits 1x above the wordmark's x-height (the thin descender stands over the round
  o/c), and is nudged right by a quarter of the stem's pull, so the p reads centred over the word.
- **App icons are optically centred, not box-centred.** The descender drags the bounding box down, so a
  box-centred p sits high. In every tile the mark's mass centre (essentially the bowl) sits just above the tile
  centre (0.7% of the tile); horizontally it is box-centred. Keep this when placing the symbol in any square or
  circle (avatars, splash, social).

## Clear space & minimum size
- **x = the symbol's stem width.** Keep at least **1x** clear on every side of any version.
- Symbol-to-wordmark gap in the horizontal lockup: 1.75x. Don't rebuild lockups — use the files.
- Minimum sizes: horizontal logo 120 px wide (digital) / 30 mm (print); symbol 24 px / 7 mm; below 32 px switch
  to the small-size cut.

## Don't
Put lime on white or paper · stretch, rotate, or skew · recolour outside Ink / Lime / Paper / White ·
rearrange or rescale the lockup parts · add shadows, outlines, gradients or effects · retype the wordmark in a font.

## Notes
- Wordmark letters are custom-drawn; no font licence is needed for the logo. Reference typefaces used during
  exploration (Plus Jakarta Sans, Bricolage Grotesque, Unbounded) are all SIL OFL.
- Trademark: run a clearance search (e.g. IPOPHL) before launch; this kit makes no clearance claim.
- For cutting / embroidery, run a final *Outline + Unite* pass in a vector editor (the files are already unioned per
  letter and per part).
