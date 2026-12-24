#!/usr/bin/env node
/* Dev Mode's change record (devmode/data/changes.js), kept by the rules of GitHub pull requests.
     node tools/changes.mjs           check it: ids, labels, required texts, links to pages / components / scenarios; an entry already merged on
                                      origin/main was not edited; every unpushed commit names one entry that exists, and touches only files inside
                                      that entry's scope (exit 1 on an error). A text update (T5, devmode/texts/README.md) has no entry: its commit
                                      may only change what its record says, and a record is never changed. And Dev Mode misses nothing that only
                                      whoever made the change can write: a new page, a new setting, a scenario on something gone (tools/devmode-live.mjs)
     node tools/changes.mjs merge     at a push: every open entry becomes merged, with today's date and the commits whose message has "Change: #n".
                                      Refused while the check has an error: no entry, no scope or a file outside it = no merge (owner, 2026-12-23) */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { missing } from './devmode-live.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FILE = path.join(ROOT, 'devmode/data/changes.js');
const git = (...a) => { try { return execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; } };
const run = (...codes) => {
  const ctx = { window: {}, document: { querySelector: () => null, currentScript: null }, console, URLSearchParams };
  for (const c of codes) vm.runInNewContext(c, ctx, { timeout: 3000 });
  return ctx.window;
};
const data = f => fs.readFileSync(path.join(ROOT, 'devmode/data', f + '.js'), 'utf8');

/* files that go with any change, so they need no scope: the record itself, the changelog, what the tools generate, the ?v= stamps' pages, and Dev Mode's own description of the app (pages, scenarios,
   kinds of texts), which has to follow every change (owner, 2026-12-24) */
const ALWAYS = ['devmode/data/changes.js', 'devmode/data/index.js', 'CHANGELOG.md', 'FIGMA-CHANGES.md', 'app/index.html', 'shared/stage.html',
  'devmode/data/pages.js', 'devmode/data/scenarios.js', 'devmode/data/strings.js', 'devmode/data/strings.meta.json', 'devmode/data/scenarios.parts/'];
/* a scope line: a file, a folder ending in / or a name with * (devmode/data/scenarios.parts/*.js) */
const inScope = (file, list) => [...ALWAYS, ...list].some(p => p.endsWith('/') ? file.startsWith(p) : new RegExp('^' + p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*') + '$').test(file));
const TOO_WIDE = /^(\*+\/?|\.\/?|\/|app\/|shared\/|shared\/cs-ui\/|devmode\/)$/;   /* a whole part of the repo is no limit */

/* the unpushed commits, oldest first: { hash, subject, changes: [n], updates: ['T5'], files, added: the new ones of them } */
function commits() {
  return git('log', '--reverse', '--no-merges', '--format=%h%x1f%s%x1f%b%x1e', 'origin/main..HEAD').split('\x1e').map(s => s.trim()).filter(Boolean).map(s => {
    const [hash, subject, body = ''] = s.split('\x1f');
    const named = f => git('show', '--name-only', '--no-renames', ...f, '--format=', hash).split('\n').filter(Boolean);
    return { hash, subject, files: named([]), added: named(['--diff-filter=A']), updates: [...body.matchAll(/^Text-Update: *(.*)$/gm)].map(m => m[1].trim()), changes: [...body.matchAll(/^Change: *(.+)$/gm)].flatMap(m => [...m[1].matchAll(/#(\d+)/g)].map(x => +x[1])) };
  });
}
/* a text update, the one kind of commit without an entry (owner, 2026-12-24): Dev Mode makes it ready, so everything in it has to be what its record says → what is wrong with it */
const TABLES = { en: 'shared/strings/en.js', tl: 'shared/strings/tl.js' }, LIST = 'devmode/data/strings.js', RECORDS = 'devmode/texts/';
function textUpdate(c) {
  const T = c.updates[0], rec = `${RECORDS}${T}.json`, err = [], at = (f, before) => git('show', `${c.hash}${before ? '^' : ''}:${f}`); if (c.updates.length > 1 || !/^T[1-9]\d*$/.test(T)) return ['needs exactly one line "Text-Update: T<number>"'];
  if (c.changes.length) err.push('has a "Change: #n" line: an update has no entry');
  const more = c.files.filter(f => ![...Object.values(TABLES), LIST, rec].includes(f)); if (more.length) err.push(`touches ${more.join(', ')}: it may only change the texts, their list and add its record`);
  if (!c.added.includes(rec)) return [...err, `doesn't add its record ${rec}`];
  let r; try { r = JSON.parse(at(rec)); } catch { return [...err, `${rec} can't be read`]; }
  if (r.update !== T || (+T.slice(1) > 1 && !at(`${RECORDS}T${+T.slice(1) - 1}.json`, true))) err.push(`${rec} is not the next number`);
  const table = (l, before) => { let t = {}; vm.runInNewContext(at(TABLES[l], before), { window: { CS_I18N: { add: (_, x) => { t = { ...x }; } } } }, { timeout: 3000 }); return t; }, code = (l, before) => at(TABLES[l], before).split('\n').filter(x => !/^ {2}"/.test(x)).join('\n');
  const did = Object.keys(TABLES).flatMap(l => { const a = table(l, true), b = table(l); if (code(l, true) !== code(l)) err.push(`changes more than texts in ${TABLES[l]}`); return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(id => a[id] !== b[id]).map(id => JSON.stringify([l, id, a[id] ?? null, b[id] ?? null])); }), said = (r.texts || []).map(x => JSON.stringify([x.lang, x.id, x.before ?? null, x.after ?? null]));
  const off = [...did.filter(x => !said.includes(x)), ...said.filter(x => !did.includes(x))]; if (off.length || !did.length) err.push(`its texts are not the ones in its record: ${[...new Set(off.map(x => JSON.parse(x)[1]))].join(', ') || 'it changes none'}`);
  /* the list: its new line, the same texts as the tables, everything else as before */
  const S = before => run(at(LIST, before)).DM_STRINGS, was = S(true), now = S(), bare = d => JSON.stringify({ ...d, updates: 0, strings: d.strings.map(({ en, tl, cut, ...rest }) => rest) }), en = table('en'), tl = table('tl');
  if (now.updates.length !== +T.slice(1) || now.updates.at(-1).n !== +T.slice(1) || JSON.stringify(now.updates.slice(0, -1)) !== JSON.stringify(was.updates) || bare(was) !== bare(now) || now.strings.some(s => s.en !== en[s.id] || s.tl !== tl[s.id])) err.push(`${LIST} is not what the update makes of it`);
  return err;
}
function check() {
  const C = run(data('changes')).DM_CHANGES, W = run(data('pages'), data('index'), data('scenarios')), err = [], hint = [];
  const pages = W.DM_PAGES.byId, comps = W.DM_INDEX.components, scs = new Set(W.DM_SCENARIOS.scenarios.map(s => s.id));
  const ids = C.items.map(i => i.id), both = v => v && v.zh && v.en;
  C.items.forEach((it, k) => {
    const at = `#${it.id}`, miss = it.state === 'merged' ? hint : err;   /* a page may go away after its entry was merged */
    if (!Number.isInteger(it.id) || ids.indexOf(it.id) !== k) err.push(`${at}: id must be a number of its own`);
    if (k && ids[k - 1] <= it.id) err.push(`${at}: newest (highest number) first`);
    if (!both(it.title) || !both(it.why)) err.push(`${at}: title and why need zh and en`);
    if (!(it.verify || []).length || !it.verify.every(both)) err.push(`${at}: say how to check it (verify, zh and en)`);
    if (it.id > 1) {   /* #1 was merged before the rule */
      if (!(it.scope || []).length) err.push(`${at}: needs a scope: the files this change may touch, written before the work starts`);
      for (const p of it.scope || []) if (typeof p !== 'string' || TOO_WIDE.test(p)) err.push(`${at}: scope "${p}" is too wide; name the files`);
    }
    if (!C.types.some(t => t.id === it.type)) err.push(`${at}: unknown type "${it.type}"`);
    if (!(it.areas || []).length) err.push(`${at}: needs an area`);
    for (const a of it.areas || []) if (!C.areas.some(x => x.id === a)) err.push(`${at}: unknown area "${a}"`);
    if ((it.areas || []).includes('devmode') && it.areas.length > 1) err.push(`${at}: a change to Dev Mode itself stands alone: the area devmode with no other`);
    if (!['open', 'merged'].includes(it.state)) err.push(`${at}: state is open or merged`);
    if (it.state === 'merged' && !(it.merged && (it.commits || []).length)) err.push(`${at}: merged needs its date and commits (run: node tools/changes.mjs merge)`);
    for (const p of it.pages || []) if (!pages[p]) miss.push(`${at}: no page "${p}"`);
    for (const c of it.components || []) if (!comps[c]) miss.push(`${at}: no component "${c}"`);
    for (const s of it.scenarios || []) if (!scs.has(s)) miss.push(`${at}: no scenario "${s}"`);
    for (const r of it.related || []) if (!ids.includes(r) || r >= it.id) err.push(`${at}: related #${r} is not an earlier entry`);
  });
  for (const [by, gone] of Object.entries(C.undone || {})) for (const n of [+by, ...gone]) if (!ids.includes(n) || n > +by) err.push(`undone ${by}: #${n} is not ${n === +by ? 'an entry' : 'an earlier entry'}`);
  const was = git('show', 'origin/main:devmode/data/changes.js');
  if (was) for (const old of run(was).DM_CHANGES.items) if (old.state === 'merged') {
    const now = C.items.find(i => i.id === old.id);
    if (JSON.stringify(now) !== JSON.stringify(old)) err.push(`#${old.id}: already merged, so it can't change; add a new entry with related: [${old.id}]`);
  }
  for (const c of commits()) {
    const at = `commit ${c.hash} "${c.subject}"`, recs = c.files.filter(f => f.startsWith(RECORDS) && f.endsWith('.json'));
    if (c.updates.length) { for (const e of textUpdate(c)) err.push(`${at}: ${e}`); continue; }
    if (recs.length) err.push(`${at}: ${recs.join(', ')}: a record comes with its own text update and is never changed`);
    if (!c.changes.length) { if (c.files.some(f => f !== 'devmode/data/changes.js')) err.push(`${at}: no "Change: #n" line`); continue; }   /* only marking the record needs none */
    if (c.changes.length > 1) err.push(`${at}: names ${c.changes.map(n => '#' + n).join(' ')}; one commit = one change, split it`);
    for (const n of c.changes) {
      const it = C.items.find(i => i.id === n);
      if (!it) { err.push(`${at}: Change: #${n} doesn't exist`); continue; }
      const out = c.files.filter(f => !inScope(f, it.scope || []));
      if (n > 1 && out.length) err.push(`${at}: outside the scope of #${n}: ${out.join(', ')}`);
    }
  }
  /* a text update alone has nothing to write down: what it leaves behind (a scenario that quotes the old words) comes right by itself after the push, and with the next change here */
  const cs = commits(); if (!(cs.length && cs.every(c => c.updates.length) && !git('status', '--porcelain').trim())) for (const s of missing()) err.push(`Dev Mode: ${s}`);
  return { C, err, hint };
}
function merge(C) {
  const cs = commits(), open = C.items.filter(i => i.state === 'open'), day = new Date().toLocaleDateString('sv-SE');
  let s = fs.readFileSync(FILE, 'utf8');
  for (const it of open) {
    const own = cs.filter(c => c.changes.includes(it.id)).map(c => c.hash);
    if (!own.length) throw new Error(`#${it.id} is open but no unpushed commit says "Change: #${it.id}"`);
    const at = s.indexOf(`{ id: ${it.id},`), k = s.indexOf("state: 'open',", at), next = s.indexOf('{ id: ', at + 5);
    if (at < 0 || k < 0 || (next > 0 && k > next)) throw new Error(`#${it.id}: can't find its "state: 'open'," line`);
    s = s.slice(0, k) + `state: 'merged', merged: '${day}', commits: [${own.map(h => `'${h}'`).join(', ')}],` + s.slice(k + "state: 'open',".length);
    console.log(`#${it.id} merged · ${own.join(', ')}`);
  }
  fs.writeFileSync(FILE, s);
  if (!open.length) console.log('Nothing open.');
}

const r = check();
for (const h of r.hint) console.log('hint  ' + h);
if (r.err.length) { for (const e of r.err) console.error('ERROR ' + e); console.error('Not ready to merge: fix these first (never widen a scope just to pass).'); process.exit(1); }
if (process.argv[2] === 'merge') merge(r.C);
else console.log(`Changes: ${r.C.items.length} (${r.C.items.filter(i => i.state === 'open').length} open), every reference fine.`);
