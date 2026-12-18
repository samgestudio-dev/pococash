#!/usr/bin/env python3
"""List the handoff markers: what is reference, mock or demo-only, and where each mock sits inside reference code.

  @handoff headers   the first line of every JS / CSS file in app/ and shared/ (and shared/stage.html):
                     /* @handoff reference — … */ · /* @handoff mock — replaced by API <ids> */ · /* @handoff demo-only — do not ship */
                     screen files: /* @handoff reference (behaviour) · mock (data) — data from API <ids> */
  MOCK( markers      // MOCK(<API id | delay | tune | sample>): what the server or the device does instead

Usage: python3 tools/list-mocks.py [--md] [root]
  --md   markdown (for a CHANGELOG entry or a PR) instead of plain text
Exits 1 when a JS / CSS file under app/ or shared/ has no @handoff header.
"""
import os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DIRS = ['app', 'shared']
EXTS = ('.js', '.css', '.html')
SKIP = {'assets', 'vendor', 'node_modules'}
HEADER = re.compile(r'(?:/\*|<!--)\s*@handoff\s+(.*?)\s*(?:\*/|-->)')
MOCK = re.compile(r'//\s*MOCK\(([^)]*)\):\s*(.*)$')
KINDS = ['reference (behaviour) · mock (data)', 'reference', 'mock', 'demo-only']


def kind_of(text):
    for k in KINDS:
        if text.startswith(k):
            return k, text[len(k):].lstrip(' —-').strip()
    return text.split(' ')[0], text


def scan(root):
    headers, mocks, missing = [], [], []
    for d in DIRS:
        for base, dirs, names in os.walk(os.path.join(root, d)):
            dirs[:] = sorted(x for x in dirs if x not in SKIP)
            for n in sorted(names):
                if not n.endswith(EXTS):
                    continue
                path = os.path.join(base, n)
                rel = os.path.relpath(path, root)
                with open(path, encoding='utf-8') as f:
                    lines = f.read().split('\n')
                head = None
                for i, line in enumerate(lines[:40]):   # stage.html keeps its doctype and head above the header
                    m = HEADER.search(line)
                    if m:
                        head = m.group(1); break
                if head:
                    k, note = kind_of(head)
                    headers.append((k, rel, note))
                elif not n.endswith('.html'):
                    missing.append(rel)
                for i, line in enumerate(lines, 1):
                    m = MOCK.search(line)
                    if m:
                        mocks.append((rel, i, m.group(1).strip(), m.group(2).strip()))
    return headers, mocks, missing


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    md = '--md' in sys.argv
    root = os.path.abspath(args[0]) if args else ROOT
    headers, mocks, missing = scan(root)
    out = []
    kinds = [k for k in KINDS if any(h[0] == k for h in headers)] + sorted(set(h[0] for h in headers) - set(KINDS))
    if md:
        out.append('### @handoff headers (%d files)' % len(headers))
        for k in kinds:
            rows = [h for h in headers if h[0] == k]
            out.append('')
            out.append('**%s** (%d)' % (k, len(rows)))
            out.append('')
            for _, rel, note in rows:
                out.append('- `%s`%s' % (rel, ' — ' + note if note else ''))
        out.append('')
        out.append('### MOCK markers (%d)' % len(mocks))
        out.append('')
        out.append('| Where | Id | What the server or device does instead |')
        out.append('|---|---|---|')
        for rel, i, mid, text in mocks:
            out.append('| `%s:%d` | %s | %s |' % (rel, i, mid, text.replace('|', '\\|')))
        if missing:
            out.append('')
            out.append('**No @handoff header:** ' + ', '.join('`%s`' % m for m in missing))
    else:
        out.append('@handoff headers (%d files)' % len(headers))
        for k in kinds:
            rows = [h for h in headers if h[0] == k]
            out.append('')
            out.append('  %s (%d)' % (k, len(rows)))
            w = max(len(r[1]) for r in rows)
            for _, rel, note in rows:
                out.append('    %s  %s' % (rel.ljust(w), note))
        out.append('')
        out.append('MOCK markers (%d)' % len(mocks))
        if mocks:
            w = max(len('%s:%d' % (m[0], m[1])) for m in mocks)
            wi = max(len(m[2]) for m in mocks)
            for rel, i, mid, text in mocks:
                out.append('  %s  %s  %s' % (('%s:%d' % (rel, i)).ljust(w), mid.ljust(wi), text))
        if missing:
            out.append('')
            out.append('No @handoff header: ' + ', '.join(missing))
    print('\n'.join(out))
    sys.exit(1 if missing else 0)


if __name__ == '__main__':
    main()
