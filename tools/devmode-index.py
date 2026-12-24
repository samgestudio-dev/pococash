#!/usr/bin/env python3
"""Build the PocoCash Dev Mode index: every shared component (shared/cs-ui/*.js) and every app page (app/screens-*.js).

    python3 tools/devmode-index.py                  # the live repo  -> devmode/data/index.js
    python3 tools/devmode-index.py <root> <out.js>  # a snapshot (tools/devmode-snapshot.py calls this)

For each component: file, first / last line, the props comment above it, the cs-* classes it renders, the CSS rules of those
classes (cs-ui.css, with line numbers, and the @media condition of one inside it), the pieces of its file it uses, the tokens they use, the motion values (PS.MT.*), icons and pictures, Figma nodes named in
its comment, the gallery entry that shows its states, and the app pages that use it. For each page: file, lines, comment, Figma
nodes and the components it uses. Beside them: settings (what the demo's Tune panel can switch) and names (banks, IDs … that stand in
the code), for devmode/upkeep.js. Nothing here is edited by hand and nothing is listed here by hand: a new component file, page or
setting is found in the code. tools/devmode-live.mjs runs it on every push.
"""
import json, os, re, sys, time

ROOT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'devmode', 'data', 'index.js')
UI = os.path.join(ROOT, 'shared', 'cs-ui')
APPDIR = os.path.join(ROOT, 'app')
DS_FILE, APP_FILE = '24j0AprGCJZunZCCnZtRfD', '24j0AprGCJZunZCCnZtRfD'   # Figma: CashSaya Core (components and screens)


def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def component_files():
    """the component files are the ones the app's page loads, in its order (not the demo's own tools: tune.js)"""
    l = re.findall(r'src="\.\./shared/cs-ui/(\w+\.js)', read(os.path.join(APPDIR, 'index.html')))
    return [f for f in dict.fromkeys(l) if os.path.exists(os.path.join(UI, f)) and '@handoff demo-only' not in read(os.path.join(UI, f))[:200]]


def block_end(src, i):
    """index just after the brace block that starts at src[i] == '{' (skips strings, comments, template literals)"""
    depth, n = 0, len(src)
    while i < n:
        c = src[i]
        if c in '"\'`':
            q = c; i += 1
            while i < n and src[i] != q:
                if src[i] == '\\': i += 1
                i += 1
        elif c == '/' and src[i + 1:i + 2] == '/':
            i = src.find('\n', i)
            if i < 0: return n
        elif c == '/' and src[i + 1:i + 2] == '*':
            i = src.find('*/', i + 2) + 1
        elif c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0: return i + 1
        i += 1
    return n


def statement_end(src, i):
    """index just after the statement that starts at src[i]: its ';' outside every bracket (strings, comments, templates and regular expressions skipped). A page is one statement, however
    it is written: = function Home(p) {…}; = APP.sheet(function (p) {…}); = sysPage('error', …);"""
    depth, n, last = 0, len(src), ''   # last: the character before, to tell a regular expression from a division
    while i < n:
        c = src[i]
        if c in '"\'`':
            q = c; i += 1
            while i < n and src[i] != q:
                if src[i] == '\\': i += 1
                i += 1
        elif c == '/' and src[i + 1:i + 2] == '/':
            i = src.find('\n', i)
            if i < 0: return n
            continue
        elif c == '/' and src[i + 1:i + 2] == '*':
            i = src.find('*/', i + 2) + 2; continue
        elif c == '/' and (last in '(,=:[!&|?{};' or last == ''):
            i += 1; inside = False
            while i < n and (inside or src[i] != '/'):
                if src[i] == '\\': i += 1
                elif src[i] == '[': inside = True
                elif src[i] == ']': inside = False
                i += 1
        elif c in '([{':
            depth += 1
        elif c in ')]}':
            depth -= 1
            if depth < 0: return i   # the end of what it stands in
        elif c == ';' and depth == 0:
            return i + 1
        if not c.isspace(): last = c
        i += 1
    return n


def line_of(src, i):
    return src.count('\n', 0, i) + 1


def figma_nodes(text):
    out = []
    for m in re.finditer(r'(Figma DS|DS|Figma|\()\s*((?:\d+:\d+)(?:\s*(?:/|·|,|and)\s*\d+:\d+)*)', text):
        f = DS_FILE if 'DS' in m.group(1) else APP_FILE
        for nid in re.findall(r'\d+:\d+', m.group(2)):
            if not any(o['id'] == nid and o['file'] == f for o in out):
                out.append({'file': f, 'id': nid, 'url': 'https://www.figma.com/design/%s/?node-id=%s' % (f, nid.replace(':', '-'))})
    return out


def comment_mentioning(src, start, name):
    """a block comment within the 60 lines above that names the component (one comment can cover several: 'A · B · C')"""
    lo = src.rfind('\n', 0, max(0, start - 1))
    first = start
    for _ in range(60):
        first = src.rfind('\n', 0, first - 1)
        if first <= 0: first = 0; break
    best = ''
    for m in re.finditer(r'/\*(.*?)\*/', src[first:start], re.S):
        if re.search(r'(^|[^A-Za-z])' + re.escape(name) + r'([^A-Za-z]|$)', m.group(1)):
            best = m.group(1).strip()
    return best


def comment_above(src, start):
    """the block comment(s) right above a component (a var line or two may sit between)"""
    head = src[:start].rstrip()
    lines = head.split('\n')
    k, skipped = len(lines) - 1, 0
    while k >= 0 and not lines[k].strip().endswith('*/') and skipped < 6 and not lines[k].strip().startswith('CS.'):
        k -= 1; skipped += 1
    if k < 0 or not lines[k].strip().endswith('*/'):
        return ''
    j = k
    while j >= 0 and '/*' not in lines[j]:
        j -= 1
    txt = '\n'.join(lines[j:k + 1]).strip()
    return re.sub(r'^\s*/\*\s?|\s?\*/\s*$', '', txt, flags=re.S).strip()


# ---- CSS rules of cs-ui.css ----
def css_rules(path):
    """every rule: sel, body, line, end, note (the comment behind it) and, for one inside @media / @supports / @container, at: that condition"""
    src, rules, i, at = read(path), [], 0, []
    n = len(src)
    while i < n:
        if src[i].isspace(): i += 1; continue
        if src.startswith('/*', i): i = src.find('*/', i + 2) + 2; continue
        if src[i] == '}':   # the end of a condition
            if at: at.pop()
            i += 1; continue
        b, s = src.find('{', i), src.find(';', i)
        if b < 0: break
        if 0 <= s < b: i = s + 1; continue   # @import …;
        sel = re.sub(r'\s*/\*.*?\*/', '', src[i:b], flags=re.S).strip()
        if sel.startswith('@keyframes'):
            e = block_end(src, b)
            rules.append({'sel': sel, 'body': src[b + 1:e - 1].strip(), 'line': line_of(src, i), 'end': line_of(src, e - 1)})
            i = e; continue
        if re.match(r'@(media|supports|container|layer)\b', sel): at.append(sel); i = b + 1; continue
        e = src.find('}', b)
        tail = src[e + 1:src.find('\n', e + 1) if src.find('\n', e + 1) > 0 else n]
        r = {'sel': sel, 'body': src[b + 1:e].strip(), 'line': line_of(src, i), 'end': line_of(src, e), 'note': ' '.join(re.findall(r'/\*\s*(.*?)\s*\*/', tail))}
        if at: r['at'] = ' '.join(at)
        rules.append(r)
        i = e + 1
    return rules


FN = r'(?:APP\.)?[A-Za-z_$][\w$]*'   # a function of the app's own: HomeA, APP.useLoan


def pieces(src, path):
    """what stands at the top of a file beside its components or pages, and is used by them: functions (HomeA, SheetPanel) and tables (LS: a badge for each state; var X = {…}, or filled by
    tx.each) → name: {name, file, line, end, body, table}"""
    got = {}
    def add(name, a, e, table=False): got[name] = {'name': name, 'file': path, 'line': line_of(src, a), 'end': line_of(src, e - 1), 'body': src[a:e], 'table': table}
    for m in re.finditer(r'^ {0,2}(?:function\s+([A-Za-z_$][\w$]*)|(?:var\s+)?(' + FN + r')\s*=\s*function)\b[^{]*', src, re.M):
        a = m.start() + len(m.group(0)) - len(m.group(0).lstrip()); add(m.group(1) or m.group(2), a, block_end(src, src.find('{', m.end() - 1)))
    for m in re.finditer(r'^ {0,2}(?:var\s+([A-Za-z_$][\w$]*)\s*=\s*[\[{]|tx\.each\(function \(\) \{\s*([A-Za-z_$][\w$]*)\s*=\s*[\[{])', src, re.M):
        a = m.start() + len(m.group(0)) - len(m.group(0).lstrip()); add(m.group(1) or m.group(2), a, statement_end(src, a), True)
    return got


def reach(body, beside):
    """the pieces a component or page uses, and what those use in turn, in the order they stand in"""
    got, todo = {}, [body]
    while todo:
        b = todo.pop()
        calls = set(re.findall(r'(?<![\w$.])(' + FN + r')\s*\(', b)) | set(re.findall(r'\bh\(\s*(' + FN + r')\s*[,)]', b))
        for n, x in beside.items():
            if n not in got and (re.search(r'(?<![\w$.\'"])' + re.escape(n) + r'\b(?!\s*:)', b) if x['table'] else n in calls): got[n] = x; todo.append(x['body'])
    return sorted(got.values(), key=lambda x: (x['file'], x['line']))


def where(l): return [{k: x[k] for k in ('name', 'file', 'line', 'end')} for x in l]


GENERIC = re.compile(r'^cs-(t|c)-')   # typography / colour utilities belong to the tokens, not to one component


def components():
    rules = css_rules(os.path.join(UI, 'cs-ui.css'))
    css_classes = set(c for r in rules for c in re.findall(r'\.(cs-[a-z0-9_-]+)', r['sel']))
    comps, used_classes = {}, {}
    for fn in component_files():
        p = os.path.join(UI, fn)
        if not os.path.exists(p): continue
        src = read(p); beside = pieces(src, 'shared/cs-ui/' + fn)
        for m in re.finditer(r'^\s*CS\.([A-Z][A-Za-z0-9]*)\s*=\s*function\b[^{]*', src, re.M):
            name, b = m.group(1), src.find('{', m.end() - 1)
            e = block_end(src, b)
            body = src[m.start():e]
            parts = reach(body, beside); body = '\n'.join([body] + [x['body'] for x in parts])
            doc = comment_above(src, m.start())
            if not re.search(r'(^|[^A-Za-z])' + name + r'([^A-Za-z]|$)', doc or ''):
                doc = comment_mentioning(src, m.start(), name) or doc
            classes = set(c for c in re.findall(r"['\s(](cs-[a-z0-9_-]+)", body) if not GENERIC.match(c) and not c.endswith('-'))
            # a class put together in code ('cs-card--' + v): every class in cs-ui.css that starts with that prefix
            for pre in re.findall(r"'(cs-[a-z0-9_-]+-)'\s*\+", body):
                classes |= set(c for c in css_classes if c.startswith(pre))
            classes = sorted(classes)
            comps[name] = {
                'name': name, 'file': 'shared/cs-ui/' + fn, 'line': line_of(src, m.start()), 'end': line_of(src, e),
                'doc': doc, 'classes': classes,
                'motion': sorted(set(re.findall(r'\bMT\.([A-Z_]+)', body))),
                'icons': sorted(set(re.findall(r"CS\.Icon,\s*\{\s*name:\s*'([^']+)'", body))),
                'art': sorted(set(re.findall(r"CS\.asset\('([^']+)'\)", body)) | set('art/' + a + '.' + 'svg' for a in re.findall(r"CS\.Art,\s*\{\s*name:\s*'([^']+)'", body))),
                'anims': sorted(set(re.findall(r"CS\.Anim,\s*\{\s*name:\s*'([^']+)'", body))),
                'uses': sorted(set(x for x in re.findall(r'\bCS\.([A-Z][A-Za-z0-9]*)\b', body) if x != name)),
                'figma': figma_nodes(doc),
                'parts': where(parts),
            }
    # CSS: a rule belongs to a component when its selector names one of the component's own classes (the class's block: cs-row → cs-row__*)
    owner = {}
    for n, c in comps.items():
        for cl in c['classes']:
            owner.setdefault(cl, set()).add(n)
    for n, c in comps.items():
        own = set(c['classes'])
        blocks = set(cl.split('__')[0].split('--')[0] for cl in own)
        picked = []
        for r in rules:
            cls = set(re.findall(r'\.(cs-[a-z0-9_-]+)', r['sel']))
            if not cls: continue
            hit = cls & own or set(x for x in cls if x.split('__')[0].split('--')[0] in blocks and x.split('__')[0].split('--')[0] in own)
            if hit:
                picked.append(r)
        c['css'] = [dict({'sel': r['sel'], 'body': r['body'], 'line': r['line'], 'end': r['end'], 'note': r.get('note', '')}, **({'at': r['at']} if r.get('at') else {})) for r in picked]
        tok = set()
        for r in picked:
            tok |= set(re.findall(r'var\((--[a-z0-9-]+)', r['body']))
        c['tokens'] = sorted(tok)
    return comps


def gallery_entries():
    out = {}
    for fn in ['gallery.js']:
        p = os.path.join(ROOT, 'shared', fn)
        if not os.path.exists(p): continue
        src = read(p)
        for m in re.finditer(r"\{ name: '((?:[^'\\]|\\.)*)', desc: '((?:[^'\\]|\\.)*)'", src):
            name = m.group(1)
            # the states of this entry: the [' label ', function ...] pairs up to the next entry
            nxt = src.find("{ name: '", m.end())
            seg = src[m.end(): nxt if nxt > 0 else len(src)]
            states = re.findall(r"\[\s*'((?:[^'\\]|\\.)*)'\s*,\s*(?:function|live\(|\(\))", seg)
            props = re.search(r"props: '((?:[^'\\]|\\.)*)'", seg)
            for part in name.split(' · '):
                out.setdefault(part.strip(), {'entry': name, 'desc': m.group(2).replace("\\'", "'"), 'props': props.group(1).replace("\\'", "'") if props else '', 'states': [s.replace("\\'", "'") for s in states]})
    return out


def pages(comps):
    """parts: the page's own pieces that stand outside it in the source (Home is one line that draws HomeA), each with its lines"""
    out, others, files, shared = {}, {}, [], {}
    for fn in sorted(os.listdir(APPDIR)):
        if (fn.startswith('screens-') or fn == 'app.js') and fn.endswith('.js'): files.append((fn, read(os.path.join(APPDIR, fn))))
    for fn, src in files: shared.update((n, x) for n, x in pieces(src, 'app/' + fn).items() if n.startswith('APP.'))
    for fn, src in files:
        marks = [(m.start(), 'screen' if m.group(1) == 'screens' else 'sheet', m.group(2) or m.group(3)) for m in re.finditer(r"APP\.(screens|sheets)(?:\.([\w]+)|\['([^']+)'\])\s*=", src)]
        marks += [(m.start(), 'tab', m.group(1)) for m in re.finditer(r"APP\.tabs\.([a-z]+)\s*=\s*function", src)]   # the three tab pages (Home / Payment / Account)
        marks.sort()
        beside = dict(shared, **pieces(src, 'app/' + fn))   # a page also shows what the functions it calls show
        for k, (pos, kind, name) in enumerate(marks):
            e = statement_end(src, pos); body = src[pos:e]
            if body.count('{') != body.count('}') and not re.search(r'[\'"/`][^\'"/`\n]*[{}]', body): print('devmode index: %s (%s:%d) ends too early' % (name, fn, line_of(src, pos)))
            doc, parts = comment_above(src, pos), reach(body, beside)
            shows = set(re.findall(r'\bCS\.([A-Z][A-Za-z0-9]*)\b', '\n'.join([body] + [x['body'] for x in parts])))
            out[name] = {'id': name, 'kind': kind, 'file': 'app/' + fn, 'line': line_of(src, pos), 'end': line_of(src, e - 1), 'doc': doc,
                         'figma': figma_nodes(doc), 'components': sorted(x for x in shows if x in comps),
                         'parts': where(x for x in parts if x['table'] or re.search(r'\bh\(', x['body']))}   # not the ones that only count or format
            others[name] = set(a or b for a, b in re.findall(r"\bh\(\s*APP\.(?:screens|sheets)(?:\.(\w+)|\['([^']+)'\])", body))
    # a page that draws another one shows what that one shows
    def both(n, seen):
        got = set(out[n]['components'])
        for o in others.get(n, ()):
            if o in out and o not in seen: seen.add(o); got |= both(o, seen)
        return got
    for n in list(out): out[n]['components'] = sorted(both(n, {n}))
    # a component is on a page when the page renders it, or renders a component that uses it (PaymentCard → Card): pages lists both,
    # via says which of the page's own components brings it in when it isn't used directly
    def inside(n, seen):
        got = set()
        for u in comps[n]['uses']:
            if u in comps and u not in seen:
                seen.add(u); got |= {u} | inside(u, seen)
        return got
    deep = {n: inside(n, {n}) for n in comps}
    for n, c in comps.items():
        c['pages'], c['via'] = [], {}
        for p, v in sorted(out.items()):
            if n in v['components']:
                c['pages'].append(p)
            else:
                through = sorted(x for x in v['components'] if n in deep.get(x, ()))
                if through:
                    c['pages'].append(p); c['via'][p] = through
    # on no page of its own, but in what stands around every page (app.js: the tabs, the pages, the toasts)
    around = set(re.findall(r'\bCS\.([A-Z][A-Za-z0-9]*)\b', dict(files).get('app.js', '')))
    for n, c in comps.items():
        if not c['pages'] and (n in around or any(n in deep.get(x, ()) for x in around)): c['frame'] = True
    return out


PROPS = {'--space-': 'gap|top', '--radius-': 'r', '--content-': 'noteTone'}   # the props whose value ends a token's name


def token_use():
    """How often the app's code names each token of tokens/tokens.css (Dev Mode → Tokens marks the ones nothing uses). The text classes at the foot
    of tokens.css count as code. 'var(--space-' + p.gap: a token of such a family counts when its ending is written as a prop (gap: 600, r: 400 …)."""
    css = re.sub(r'/\*.*?\*/', '', read(os.path.join(ROOT, 'tokens', 'tokens.css')), flags=re.S)
    names = list(dict.fromkeys(re.findall(r'(--[\w-]+)\s*:', css)))
    code = [' '.join(re.findall(r'\.cs-t-[^{]*\{[^}]*\}', css))]
    for top in ('app', 'shared'):
        for d, _, fs in os.walk(os.path.join(ROOT, top)):
            code += [read(os.path.join(d, f)) for f in sorted(fs) if f.endswith(('.js', '.css', '.html'))]
    code = '\n'.join(code)
    built = set(re.findall(r"var\((--[\w-]+-)'\s*\+", code))
    use = {}
    for n in names:
        k = len(re.findall(re.escape(n) + r'(?![\w-])', code))
        for b in built:
            if n.startswith(b):
                k += len(re.findall(r"\b(?:" + PROPS.get(b, 'gap|top|r|noteTone') + r")\s*:\s*'?" + re.escape(n[len(b):]) + r"\b", code))
        if k:
            use[n] = k
    return use


def settings():
    """what the demo's own panel can switch (CSTune.setup in the app's page): every value is something a person can meet, so Dev Mode can tell which ones no page shows"""
    src, out, text = read(os.path.join(APPDIR, 'index.html')), [], lambda s: re.sub(r'\\(.)', r'\1', s[1:-1]) if s[:1] == "'" else s
    i, one = src.find('Tune.setup('), r"'(?:[^'\\]|\\.)*'"
    for m in re.finditer(r"\{\s*key:\s*'(\w+)'", src[i:] if i >= 0 else ''):
        b = src[i + m.start():block_end(src, i + m.start())]
        label, d = re.search(r'\blabel:\s*(%s)' % one, b), re.search(r'\bdef:\s*(%s|[\w.]+)' % one, b)
        options = [[text(v), text(l)] for v, l in re.findall(r'\[\s*(%s|\d+)\s*,\s*(%s)\s*\]' % (one, one), b)]
        if label and d and options: out.append({'key': m.group(1), 'label': text(label.group(1)), 'def': text(d.group(1)), 'options': options})
    return out


def names():
    """names in the code that are no text of shared/strings (banks, IDs, ways to pay): a scenario may quote them"""
    out = set()
    for f in [os.path.join(APPDIR, f) for f in sorted(os.listdir(APPDIR)) if f.endswith('.js')] + [os.path.join(UI, f) for f in component_files()]:
        out.update(re.findall(r"'([A-Z][^'\\\n]{2,39})'", re.sub(r'/\*.*?\*/', '', read(f), flags=re.S)))
    return sorted(out)


def main():
    comps = components()
    gal = gallery_entries()
    for n, c in comps.items():
        g = gal.get(n)
        c['gallery'] = g['entry'] if g else None
        c['states'] = g['states'] if g else []
        c['galleryProps'] = g['props'] if g else ''
    # design-system components matched to PS components (devmode/data/figma-links.js) join the Figma nodes from the comments
    links = os.path.join(ROOT, 'devmode', 'data', 'figma-links.js')
    if not os.path.exists(links):
        links = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'devmode', 'data', 'figma-links.js')
    if os.path.exists(links):
        for fid, fname, ps in re.findall(r"\['(\d+:\d+)',\s*'([^']*)',\s*'(\w+)'\]", read(links)):
            c = comps.get(ps)
            if c is not None and not any(f['id'] == fid for f in c['figma']):
                c['figma'].append({'file': DS_FILE, 'id': fid, 'url': 'https://www.figma.com/design/%s/?node-id=%s' % (DS_FILE, fid.replace(':', '-')), 'name': fname, 'component': True})
    pg = pages(comps)
    data = {'generated': time.strftime('%Y-%m-%d %H:%M'), 'figmaFiles': {'ds': DS_FILE, 'app': APP_FILE}, 'components': comps, 'pages': pg, 'tokenUse': token_use(), 'settings': settings(), 'names': names(),
            'gallery': {k: v['entry'] for k, v in gal.items()}}
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    js = OUT.endswith('.js')
    with open(OUT, 'w', encoding='utf-8') as f:
        if js:
            f.write('/* generated by tools/devmode-index.py — do not edit */\nwindow.DM_INDEX = ')
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
        if js:
            f.write(';\n')
    print('devmode index: %d components, %d pages, %d with a gallery entry -> %s' % (len(comps), len(pg), sum(1 for c in comps.values() if c['gallery']), os.path.relpath(OUT, ROOT)))


if __name__ == '__main__':
    main()
