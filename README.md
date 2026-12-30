# PocoCash: app prototype and developer handoff

> **PocoCash** started on 2026-12-18 as a copy of CashSaya branch `theme/orange` (`cf99c53`), re-skinned to the PocoCash VI v1.0:
> Ink `#121212`, Lime `#CDF131`, Paper `#F5F5F5` (neutral, 2026-12-21) (+ White). The main CTA is Lime with Ink text, other buttons are Ink with Paper text,
> brand tops and the splash are Ink, and Lime appears on Ink (or as a filled shape with Ink on it) — never as text or a logo on white.
> Logo files: `shared/cs-ui/assets/brand/` (from the logo kit, use as is — `CS.BrandLogo`). The text below still describes CashSaya
> (Figma file, hosted links, Dev Mode) until those move over.

# CashSaya: app prototype and developer handoff

CashSaya is a phone-first lending app for the Philippines: borrow, see what you owe, pay. This repo holds a **working prototype of the
whole app** (React 18, no build step), built from the Figma file **CashSaya Core** (`24j0AprGCJZunZCCnZtRfD`) with a shared component
library, plus the documents developers and QA need to build the production app from it.

- **App (hosted, private):** https://samge.studio/cashsaya/app/ (same sign-in as PeraSure)
- **Dev Mode:** https://samge.studio/devmode/?app=cashsaya. Every page with all its states, the **Handoff** panel per page, every
  component and its states, the code, the tokens used and the Figma links.
- **Status:** the design is still a **draft** (owner, 2026-11-18). Expect changes; see [CHANGELOG.md](CHANGELOG.md).

## Run it locally

Needs Python 3 only (no npm, no install). React, React DOM, Motion and GSAP are in `vendor/`.

```sh
python3 tools/dev-server.py           # serves the repo at http://<this computer>:8787/cashsaya/app/ and reloads on every file change
```

- **On a phone:** same Wi-Fi as the computer, open the address the server prints. On a Mac, double-click `tools/phone-server.command`
  instead. It always uses port **8787**, restarts the server if it stops and tells you when the Mac's address changes.
  iPhone by cable: `http://<Mac name>.local:8787/cashsaya/app/`. Android by cable: `adb reverse tcp:8787 tcp:8787`, then
  `http://localhost:8787/cashsaya/app/`.
- **Tune** (the button at the top of the app) switches states you can't reach by tapping: account, loan, overdue, theme, code / ID /
  selfie results, payment result, network. Every Tune key also works in the address, for example `?loan=overdue&theme=dark`.
- **Useful links:** `?page=<screen>&params=<json>` opens a page · `?tab=repay|account` · `?sheet=<sheet>` · `?tune=0` hides Tune ·
  `?fast=1` skips first-load skeletons.
- **Components alone:** `shared/stage.html?entry=<gallery entry>&state=<index>&theme=dark`.

## Texts and languages

Every text is a string with an id: `shared/strings/en.js` (English, the source) and `tl.js` (Taglish), read by `shared/strings/i18n.js` (`tx('pay.total')`, `tx.n('common.days', n)`).
Port the two tables as string resources; `_one` / `_other` are plural forms, `{name}` a variable. The kinds and notes for translators are in `devmode/data/strings.meta.json`.
The texts are reviewed in Dev Mode → Strings; `tools/strings.mjs` makes its data. What was approved there gets into the app as a **text update with a number, T1, T2 …**: one commit and one record each
([devmode/texts/README.md](devmode/texts/README.md)). To build one in your own code, give your AI its number: `get_text_update` on Dev Mode's MCP server has the exact old and new words
(`update: "T5"`, or `since: "T3"` for everything after T3).

## Read in this order

1. **README.md** (this file): what is here, what is real and what is mock.
2. **[PRODUCT.md](PRODUCT.md)**: product rules. What a loan is, how many can be open, the words we may and may not use. When a screen
   disagrees with PRODUCT.md, the screen is wrong.
3. **[DESIGN.md](DESIGN.md)**: the visual system. Tokens, type, spacing, components, motion, responsive rules. Figma wins if they differ.
4. **Dev Mode pages, with the Handoff panel**: per page: purpose, entry points, rules, states (and how to reach each one), data (API ids),
   edge cases, accessibility, what in the demo is mock, acceptance checks, allowed deviation. This is the **only** home of the per-page
   spec (`devmode/data/pages.js` → `HANDOFF`); there are no separate per-page docs. Pages without a Handoff panel yet are not specified
   beyond their states: ask before building them.
5. **[API.md](API.md)**: what each screen needs from a server (endpoints A–Q, screen by screen, open questions). Draft for the backend team.
6. **[docs/qa/](docs/qa/acceptance.md)**: the acceptance checklist and the [device matrix](docs/qa/devices.md).

Then as needed: [docs/decisions/](docs/decisions/README.md) (why the rules are what they are), [shared/cs-ui/README.md](shared/cs-ui/README.md)
(component index), [tokens/README.md](tokens/README.md) (where the tokens come from), [CHANGELOG.md](CHANGELOG.md).

## Status legend

Each page and component has a dev status in `devmode/data/status.js`, shown in Dev Mode. It follows Figma Dev Mode's model.

| Status | Meaning | What a developer does |
|---|---|---|
| **draft** | Design still changing | Read and ask questions; don't build to the pixel yet |
| **ready** | Ready for dev | Build it; the Handoff panel and the states are the spec |
| **changed** | Was ready, has changed since | Read the CHANGELOG entry for it, update the build |
| **done** | Built and accepted | Nothing; regressions go back to "changed" |

Today **everything is `draft`** (the default in `status.js`). A page moves to `ready` when the owner marks its Figma frame final; each
move gets a CHANGELOG line.

## Reference, mock or demo-only

The production app will be rebuilt against a real backend. This table says what to copy and what to throw away.

| Part | Label | What it means for you |
|---|---|---|
| `tokens/` (colours, spacing, radius, type, Light and Dark) | **Reference** | Match exactly. Generated from Figma; see [tokens/README.md](tokens/README.md) |
| `shared/cs-ui/` components, layout and motion rules (`CS.MT`) | **Reference** | The visual and interaction contract. Port or reuse; match states and motion |
| `app/screens-*.js`: flow, states, copy | **Reference for behaviour**, not for data | Copy what happens on each tap and each state; replace every data access with the API |
| `app/data.js` (plans, fees, late fees, `was()` old prices, sample loans, help articles), fake delays, OTP that always works | **Mock** | Numbers are illustrative. In production every amount, date and breakdown comes from the server (API.md); the app computes nothing |
| QR code drawing, payment numbers, countdowns, `METHODS` / `UNAVAILABLE` lists | **Mock** | Replaced by API data (API.md H2, H3). Each page's Handoff panel lists its mocks under "boundary" |
| Tune (`shared/cs-ui/tune.js`, `CS_TUNE`), `devmode/`, `tools/`, `?fast=1`, `?tune=0`, `shared/stage.html`, `shared/gallery.js` | **Demo-only** | Do not ship. Tune states map to server states (API.md §3) |
| `vendor/` (react 18.3.1, react-dom 18.3.1, motion 14.4.0, gsap 3.15.0) | Third-party | Use the package version named in the file |
| `assets/fonts/` (Geist, Geist Mono) | Reference | The fonts to ship (variable, ₱ and ñ included) |

Each JS / CSS file in `app/` and `shared/` starts with a `/* @handoff reference | mock | demo-only … */` line, and every mock inside
reference code has a `// MOCK(<API id | delay | tune | sample>): …` comment above it. `python3 tools/list-mocks.py` lists them all
(`--md` for markdown); it fails on a file with no header.

## Repo map

```
README.md            this file: entry point for developers and QA
PRODUCT.md           product rules (contract)
DESIGN.md            visual system (contract)
API.md               what each screen needs from a server (draft contract for the backend)
CHANGELOG.md         developer-facing changes, newest first
docs/
  qa/                acceptance.md (checklist + per-page template), devices.md (test matrix)
  decisions/         short decision records for the owner's rules (README.md is the index)
app/                 the prototype: index.html (Tune settings + load order), app.js (page stack, tabs, sheets, toasts),
                     screens-*.js (pages: home, auth, borrow, repay = the Pay tab, account, more, apply), data.js (MOCK numbers),
                     ph-places.js (regions → provinces → cities, PSA PSGC)
site/                PocoCash's website, one page without a build step: index.html (its words), site.css, site.js, bits.js (its animations,
                     adapted from React Bits: licence-react-bits.txt stays with it), img/ (four pictures of the app, a film, two photos). Tokens, font, logos,
                     the illustration and the SEC card are the app's own files. Not part of the app and not to be ported
shared/cs-ui/        component library (README.md = index), cs-ui.css (tokens only), assets/ (icons, logos, art)
shared/gallery.js    every component's states · shared/stage.html draws one state (Dev Mode's canvas)
tokens/              figma-vars.json (source) → tokens.css / tokens.json (generated)
assets/fonts/        Geist and Geist Mono
vendor/              React, React DOM, Motion, GSAP (no CDN)
devmode/             what Dev Mode reads: data/pages.js (pages, states, HANDOFF), data/status.js, data/index.js (generated),
                     data/iterations.js (the baseline), data/changes.js (every change since, like GitHub pull requests), data/figma-links.js;
                     upkeep.js, inspector.js, spot.js, look.js, locate.js, moves.js (copies of the platform's: hold these against the code
                     and read the pages for the two tools below)
tools/               dev-server.py, phone-server.command, build-tokens.py, devmode-index.py (regenerates devmode/data/index.js),
                     changes.mjs (checks data/changes.js and that every commit stays inside its change's scope: not by the rules =
                     no merge; marks it merged at a push),
                     devmode-live.mjs (Dev Mode's lists made from the code on every push; --check: what somebody still has to write down),
                     devmode-moves.mjs (what a change really does: every state of every page before and after, element by element),
                     devmode-mcp-data.mjs (Dev Mode data for the hosted MCP server), list-mocks.py (every @handoff header and MOCK marker),
                     site.mjs (the website: takes its pictures of the app again; --check: its amounts, days and company facts are the app's)
reviews/             dated audits (e.g. audit-as-perf-eng.md)
.github/workflows/   devmode-live.yml: on every push to main makes what Dev Mode shows of the code and publishes it on the branch devmode-mcp;
                     devmode-moves.yml: what the push really changed on the pages, on the branch devmode-moves
index.html           redirects /cashsaya/ to app/
components.json      only for AI tools: tells shadcn's MCP server where React Bits is (`claude mcp add shadcn -- npx -y shadcn@latest mcp`); no page reads it
```

Code ids such as `repay` / `screens-repay.js` are only names; everything the user sees says **Pay**.
Hosted Dev Mode and the scripts depend on these paths: don't move or rename files.

## Internal files (not part of the developer contract)

| File | What it is | Rely on it? |
|---|---|---|
| `CLAUDE.md` | Working guide for the AI agents that build the prototype | No. The rules developers need are in PRODUCT.md, DESIGN.md and docs/decisions |
| `FIGMA-CHANGES.md` | The designer's running log of Figma edits and demo syncs | No. Read [CHANGELOG.md](CHANGELOG.md) |
| `HANDOFF.md` | Local session notes; never committed | No. It may not exist in your copy |

## Working on this repo

- Make UI changes in the component first (`shared/cs-ui` + its states in `shared/gallery.js`), never patch a component from a page.
- A new page: `app/screens-*.js`, add it to `devmode/data/pages.js` with its states (and a `HANDOFF` entry), then run
  `python3 tools/devmode-index.py`. `node tools/devmode-live.mjs --check` says what Dev Mode still misses.
- Before pushing: open the app at 390 × 844 with no console errors, tap through the changed flow in Light and Dark, run
  `python3 tools/devmode-index.py` and `node tools/devmode-moves.mjs` (every page that is another one than on `origin/main`: one you
  didn't mean to change needs another look). Hosted Dev Mode reads `main` directly.
