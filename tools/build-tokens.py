"""Build CashSaya's design tokens from the Figma variable dump tokens/figma-vars.json (Figma file "CashSaya Core").
   python3 tools/build-tokens.py      → tokens/tokens.css + tokens/tokens.json. Never edit those two by hand.
   Lengths are rem (1rem = 16 design px: spacing, radius, font size, line height); border widths stay px (hairlines).

Dump format: {collections: {Name: {modes: [...], vars: {name: [type, value per mode...]}}},
text: [[style, family, weight, size, lineHeight, letterSpacing]], effects: [[name, [shadow...]]]}
Values are hex, numbers, strings, booleans or "{alias/name}".

Outputs:
  cashsaya-core.css         :root = Light, [data-theme="dark"] = Dark, plus spacing/radius/border/type/gradient/shadow
  cashsaya-core.tokens.json DTCG (W3C design tokens) with light/dark under $extensions.modes
"""
import json
import re

import os
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
src = json.load(open(os.path.join(ROOT, "tokens", "figma-vars.json")))
C = src["collections"]
COMPACT_BELOW = 390   # screens narrower than this take the Type scale's Compact mode
WEIGHT = {"Regular": 400, "Medium": 500, "Bold": 700}


def css_var(name):
    leaf = name.split("/")
    if leaf[0] == "color":
        return "--color-" + leaf[1]
    if leaf[0] == "font":
        return "--font-" + "-".join(leaf[1:]).replace("lineHeight", "line-height")
    if leaf[0] == "theme":
        return None
    if leaf[0] == "type":   # type/headingSmall/size → --type-heading-small-size
        return "--type-" + re.sub(r"(?<=[a-z])(?=[A-Z])", "-", "-".join(leaf[1:])).lower()
    n = leaf[-1]
    n = re.sub(r"^(content|background|border|shadow)", "", n) if len(leaf) > 1 else n
    prefix = {"content": "--content-", "background": "--bg-", "border": "--border-", "shadow": "--shadow-"}.get(leaf[0], "--")
    return prefix + re.sub(r"(?<!^)(?=[A-Z])", "-", n).lower()


def flat(name):
    return css_var(name) or name


def ref(v):
    if isinstance(v, str) and v.startswith("{"):
        return f"var({flat(v[1:-1])})"
    return v


def rgba(h):
    h = h.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    a = int(h[6:8], 16) / 255 if len(h) == 8 else 1
    return f"rgba({r}, {g}, {b}, {a:.2f})" if a < 1 else "#" + h[:6]


lines = ["/* CashSaya design tokens — made by tools/build-tokens.py from tokens/figma-vars.json (Figma: CashSaya Core). Never edit by hand. */",
         "/* Light is the default; set data-theme=\"dark\" on <html> (or any subtree) for Dark. */",
         "/* Fixed-dark surfaces (Home dark header, camera) keep data-theme=\"light\" on their container. */", ":root {"]
# primitives
for n, (t, v) in C["Primitives"]["vars"].items():
    lines.append(f"  {css_var(n)}: {rgba(v)};")
# scales
def rem(v):
    return "0" if v == 0 else ("999px" if v >= 999 else f"{v / 16:g}rem")
for col, unit in (("Sizing", "rem"), ("Radius", "rem"), ("Border", "px")):
    lines.append(f"  /* {col.lower()} */")
    for n, (t, v) in C[col]["vars"].items():
        key = {"Sizing": "--space-", "Radius": "--radius-", "Border": "--border-width-"}[col] + re.sub(r"^(scale|radius|border)", "", n).replace("Negative", "neg-").lower()
        lines.append(f"  {key}: {rem(v) if unit == 'rem' else str(v) + 'px'};  /* {v}px */" if unit == "rem" else f"  {key}: {v}px;")
# component sizes (Figma "Size": sizeWheelColumn → --size-wheel-column) — owner, 2026-11-20
if "Size" in C:
    lines.append("  /* size */")
    for n, (t, v) in C["Size"]["vars"].items():
        key = "--size-" + re.sub(r"(?<=[a-z0-9])(?=[A-Z])", "-", re.sub(r"^size", "", n)).lower()
        lines.append(f"  {key}: {rem(v)};  /* {v}px */")
# opacity (Figma stores 0–100; CSS takes 0–1) — owner, 2026-11-19
if "Opacity" in C:
    lines.append("  /* opacity */")
    for n, (t, v) in C["Opacity"]["vars"].items():
        lines.append(f"  --opacity-{re.sub(r'(?<=[a-z0-9])(?=[A-Z])', '-', re.sub(r'^opacity', '', n)).lower()}: {v / 100:g};  /* {v}% */")
lines.append("  /* typography */")
for n, (t, v) in C["Typography"]["vars"].items():
    if "weight" in n:
        v = WEIGHT[v]
    elif "family" in n:
        v = f"'{v}', system-ui, sans-serif" if "mono" not in n else f"'{v}', ui-monospace, monospace"
    else:
        v = rem(v)
    lines.append(f"  {css_var(n)}: {v};")
# type scale: the size and line height of the large text styles, Regular; Compact comes after :root (owner, 2026-12-23)
scale = C["Type scale"]["vars"]
lines.append("  /* type scale · Regular */")
for n, row in scale.items():
    lines.append(f"  {css_var(n)}: {ref(row[1])};")
# semantic light
lines.append("  /* semantic · Light */")
sem = C["Color"]["vars"]
for n, row in sem.items():
    if row[0] != "C":
        continue
    lines.append(f"  {css_var(n)}: {ref(row[1])};")
lines.append("  --gradient-page: linear-gradient(180deg, var(--bg-gradient-top) 0%, var(--bg-gradient-mid) 45%, var(--bg-gradient-bottom) 100%);")
for name, shadows in src["effects"]:
    s = ", ".join(f"{e['x']}px {e['y']}px {e['r']}px {e['s']}px var({flat(e['c'])})" for e in shadows)
    lines.append(f"  --elevation-{name.split('/')[-1]}: {s};")
lines.append("  color-scheme: light;\n}")
lines.append(f"/* type scale · Compact: phones narrower than {COMPACT_BELOW} (360, 375 …): large text goes one step down; 20 and smaller stays */")
lines.append(f"@media (max-width: {COMPACT_BELOW - 0.02:g}px) {{ :root {{")
for n, row in scale.items():
    lines.append(f"  {css_var(n)}: {ref(row[2])};")
lines.append("} }")
lines.append('[data-theme="dark"] {')
for n, row in sem.items():
    if row[0] != "C" or row[1] == row[2]:
        continue
    lines.append(f"  {css_var(n)}: {ref(row[2])};")
lines.append("  color-scheme: dark;\n}")
lines.append('[data-theme="light"] {')
for n, row in sem.items():
    if row[0] != "C" or row[1] == row[2]:
        continue
    lines.append(f"  {css_var(n)}: {ref(row[1])};")
lines.append("  color-scheme: light;\n}")
lines.append("/* text styles */")
for name, fam, w, size, lh, ls in src["text"]:
    cls = ".cs-t-" + re.sub(r"(?<=[a-z])(?=[A-Z])", "-", name.replace("/", "-")).lower()
    lsv = f"{float(ls.rstrip('%')) / 100:.2f}em" if isinstance(ls, str) else f"{ls}px"
    lines.append(f"{cls} {{ font-family: var({css_var(fam)}); font-weight: var({css_var(w)}); font-size: var({css_var(size)}); line-height: var({css_var(lh)}); letter-spacing: {lsv}; }}")
open(os.path.join(ROOT, "tokens", "tokens.css"), "w").write("\n".join(lines) + "\n")

# DTCG
def dtcg_val(v):
    return "{" + v[1:-1].replace("/", ".") + "}" if isinstance(v, str) and v.startswith("{") else v


def put(tree, path, node):
    for p in path[:-1]:
        tree = tree.setdefault(p, {})
    tree[path[-1]] = node


tok = {}
TYPES = {"C": "color", "F": "dimension", "S": "string", "B": "boolean"}
for col, data in C.items():
    modes = data["modes"]
    for n, row in data["vars"].items():
        t = TYPES[row[0]]
        if col == "Typography":
            t = "fontFamily" if "family" in n else "fontWeight" if "weight" in n else "dimension"
        if col == "Opacity":
            t = "number"
        vals = [dtcg_val(x) for x in row[1:]]
        if col == "Opacity":
            vals = [x / 100 for x in vals]
        if t == "dimension":
            vals = [f"{x}px" if isinstance(x, (int, float)) else x for x in vals]
        if t == "fontWeight":
            vals = [WEIGHT.get(x, x) for x in vals]
        node = {"$type": t, "$value": vals[0]}
        if len(modes) > 1:
            node["$extensions"] = {"modes": dict(zip([m.lower() for m in modes], vals))}
        path = ([col.lower()] if col in ("Sizing", "Size", "Radius", "Border", "Opacity") else []) + n.split("/")
        put(tok, path, node)
for name, fam, w, size, lh, ls in src["text"]:
    put(tok, ["typography"] + name.split("/"), {"$type": "typography", "$value": {
        "fontFamily": dtcg_val("{" + fam + "}"), "fontWeight": dtcg_val("{" + w + "}"), "fontSize": dtcg_val("{" + size + "}"),
        "lineHeight": dtcg_val("{" + lh + "}"), "letterSpacing": ls}})
for name, shadows in src["effects"]:
    put(tok, ["elevation", name.split("/")[-1]], {"$type": "shadow", "$value": [
        {"offsetX": f"{e['x']}px", "offsetY": f"{e['y']}px", "blur": f"{e['r']}px", "spread": f"{e['s']}px", "color": dtcg_val("{" + e['c'] + "}")} for e in shadows]})
put(tok, ["gradient", "page"], {"$type": "gradient", "$value": [
    {"color": "{background.backgroundGradientTop}", "position": 0},
    {"color": "{background.backgroundGradientMid}", "position": 0.45},
    {"color": "{background.backgroundGradientBottom}", "position": 1}]})
json.dump(tok, open(os.path.join(ROOT, "tokens", "tokens.json"), "w"), indent=2)
n_sem = sum(1 for r in sem.values() if r[0] == "C")
print("css lines", len(lines), "| semantic colours", n_sem, "| dark overrides", sum(1 for r in sem.values() if r[0] == "C" and r[1] != r[2]))
