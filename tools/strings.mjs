// The app's texts (shared/strings/en.js, tl.js): checks them and writes what Dev Mode → Strings reads (devmode/data/strings.js).
//   node tools/strings.mjs check          every id the code uses exists, nothing unused, {variables} the same in each language, devmode/data/strings.js up to date
//   node tools/strings.mjs build          check, open every page and state of devmode/data/pages.js in Chrome (invisible marks: ?strings=1), note where each text shows,
//                                         which Taglish text is cut off at 360, and which text on screen is no string at all; write devmode/data/strings.js
//   node tools/strings.mjs build --fast   the same without opening the pages: keeps the places it knows
//   node tools/strings.mjs apply <file>   write the reviewed texts of a Dev Mode → Strings JSON export into en.js / tl.js (deletions are only listed: the code uses the id)
// Kinds and notes for the translator: devmode/data/strings.meta.json.
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import vm from 'node:vm'; import { spawn } from 'node:child_process'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..') + '/', OUT = 'devmode/data/strings.js', META = 'devmode/data/strings.meta.json', DIR = 'shared/strings/';
const LANGS = [{ id: 'en', name: 'English' }, { id: 'tl', name: 'Taglish' }];
/* what a variable looks like on screen: an example for the person who reviews the texts */
const VARS = { n: '3', amount: '₱1,234.00', min: '₱2,000', max: '₱40,000', step: '₱100', total: '₱11,200.00', date: 'Nov 27, 2026', day: 'Friday', month: 'November', time: '0:58', account: 'GCash ••• 4057', app: 'GCash', wallet: 'GCash', way: 'Viber', number: '(02) 8000 0000', phone: '+63 ••• ••• 6789', payments: '3 payments', of: '5', value: '₱10,000',
  company: 'Copperstone Lending Inc.', sec: '2021050012959-04', ca: '3454', version: '1.0.0', terms: 'Terms of Service', privacy: 'Privacy & Data Collection Policy', agreement: 'Loan Agreement', disclosure: 'Disclosure Statement' };
const read = f => fs.readFileSync(ROOT + f, 'utf8');
const table = l => { let t = {}; vm.runInNewContext(read(DIR + l + '.js'), { window: { CS_I18N: { add: (_, x) => { t = JSON.parse(JSON.stringify(x)); } } } }); return t; };
const vars = s => (String(s).match(/\{\w+\}/g) || []).sort().join(' ');
const T = Object.fromEntries(LANGS.map(l => [l.id, table(l.id)])), meta = JSON.parse(read(META));
const CODE = [...fs.readdirSync(ROOT + 'app').filter(f => f.endsWith('.js')).map(f => 'app/' + f), ...fs.readdirSync(ROOT + 'shared/cs-ui').filter(f => f.endsWith('.js')).map(f => 'shared/cs-ui/' + f)];

function sources() {
  const src = {}, bad = [];
  for (const f of CODE) read(f).split('\n').forEach((line, i) => {
    for (const m of line.matchAll(/\btx(\.n)?\(\s*'([^']+)'/g)) for (const id of m[1] ? [m[2] + '_one', m[2] + '_other'] : [m[2]]) { (src[id] = src[id] || []).push(f + ':' + (i + 1)); if (!T.en[id]) bad.push(f + ':' + (i + 1) + ' uses ' + id + ', which is not in en.js'); }
    for (const m of line.matchAll(/\btx(\.n)?\(\s*(?!')([^)\s,]{1,30})/g)) if (!/^(id|k)$/.test(m[2])) bad.push(f + ':' + (i + 1) + ' tx(' + m[2] + '…): write the id as a plain string, or the tools cannot follow it');
  });
  return { src, bad };
}
function check(src) {
  const bad = [];
  for (const id in T.en) { if (!src[id]) bad.push('en.js ' + id + ' is not used by the code'); if (!meta[id]) bad.push(META + ' has no ' + id); if (!T.en[id].trim()) bad.push('en.js ' + id + ' is empty'); }
  for (const id in meta) if (!T.en[id]) bad.push(META + ' ' + id + ' is not in en.js');
  for (const l of LANGS.slice(1)) for (const id in T[l.id]) { if (!T.en[id]) bad.push(l.id + '.js ' + id + ' is not in en.js'); else if (vars(T.en[id]) !== vars(T[l.id][id])) bad.push(l.id + '.js ' + id + ': the {variables} differ from the English'); }
  return bad;
}
/* the page a line of code belongs to: the last APP.screens / tabs / sheets before it */
function owner(at) {
  const [f, n] = at.split(':'); const lines = read(f).split('\n').slice(0, +n); if (!f.startsWith('app/')) return null;
  for (let i = lines.length; i--;) { const m = /APP\.(screens|tabs|sheets)(?:\.([\w]+)|\['([\w-]+)'\])\s*=/.exec(lines[i]); if (m) return m[2] || m[3]; if (/^  (function|var) /.test(lines[i]) && i < lines.length - 1) return null; }
  return null;
}
function pages() { const w = { DM_ROOT: '/' }; vm.runInNewContext(read('devmode/data/pages.js'), { window: w, document: { querySelector: () => null }, URLSearchParams }); return w.DM_PAGES; }

/* ---- Chrome, over its own debugging protocol: no packages ---- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
function serve() { return new Promise(ok => { const s = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(path.join(ROOT)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); }); s.listen(0, '127.0.0.1', () => ok(s)); }); }
async function chrome() {
  const bin = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(f => f && fs.existsSync(f)); if (!bin) throw new Error('Chrome not found: set CHROME=<path>');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'strings-')), p = spawn(bin, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const url = await new Promise((ok, no) => { let b = ''; p.stderr.on('data', d => { b += d; const m = /ws:\/\/\S+/.exec(b); if (m) ok(m[0]); }); p.on('exit', () => no(new Error('Chrome stopped: ' + b.slice(-300)))); });
  const ws = new WebSocket(url); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let n = 0; const wait = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { const w = wait[m.id]; delete wait[m.id]; m.error ? w[1](new Error(m.error.message)) : w[0](m.result); } };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { wait[++n] = [ok, no]; ws.send(JSON.stringify({ id: n, method, params, sessionId })); });
  return { send, close: () => { ws.close(); p.kill(); setTimeout(() => fs.rmSync(dir, { recursive: true, force: true }), 500).unref(); } };
}
/* runs in the page: the strings on it, seen (2: drawn inside the screen) or only there (1: further down, or read aloud), in the order they stand on the screen; a page or
   sheet covered by the one on top does not count · plain: text on screen that is no string · cut: ids whose text is cut off */
const COLLECT = `(function(){
  var I=CS_I18N,W=innerWidth,H=innerHeight,ids={},pos={},plain=[],cut=[],LAYER='.cs-sheet,.cs-page',last=function(q,e){var l=(e||document).querySelectorAll(q);return l[l.length-1];},front=last('.cs-sheet:not([data-leaving])')||last('.cs-page',last('.cs-pagewrap:not([data-leaving]):not([data-gone])'));
  function top(el,r){var x=Math.min(W-1,Math.max(0,r.left+Math.min(r.width/2,20))),y=r.top+r.height/2;if(y<0||y>=H||r.width<1)return false;var e=document.elementFromPoint(x,y);return !!e&&(e===el||el.contains(e)||e.contains(el));}
  function add(t,el,r,attr){var l=I.idsIn(t),on=!!r&&top(el,r);if(!on&&front&&el.closest(LAYER)!==front)return l;l.forEach(function(id){ids[id]=Math.max(ids[id]||0,on&&!attr?2:1);var p=r?Math.round(r.top)*1000+Math.round(r.left):9e9;if(!(pos[id]<=p))pos[id]=p;});return l;}
  var w=document.createTreeWalker(document.getElementById('root'),NodeFilter.SHOW_TEXT),n;
  while(n=w.nextNode()){var t=n.nodeValue;if(!t.trim())continue;var el=n.parentElement;if(el.closest('.cs-tune-btn,style,script'))continue;var g=document.createRange();g.selectNodeContents(n);var r=g.getBoundingClientRect(),l=add(t,el,r);
    if(!l.length){if(/[A-Za-z]{3,}/.test(t)&&top(el,r))plain.push(t.trim());}
    else if(r.width){var c=el,out=false;for(var i=0;c&&i<4;i++,c=c.parentElement){var s=getComputedStyle(c);if((s.overflowX==='hidden'||s.textOverflow==='ellipsis')&&c.scrollWidth>c.clientWidth+1){var b=c.getBoundingClientRect();if(r.right>b.right+1||s.textOverflow==='ellipsis')out=true;}}if(r.right>W+1&&r.left<W&&top(el,r))out=true;if(out)cut=cut.concat(l);}}
  document.querySelectorAll('#root [aria-label],#root [placeholder],#root [alt],#root [title]').forEach(function(e){['aria-label','placeholder','alt','title'].forEach(function(a){var v=e.getAttribute(a);if(v)add(v,e,e.getBoundingClientRect(),a!=='placeholder');});});
  Object.keys(ids).sort(function(a,b){return pos[a]-pos[b];}).forEach(function(id,i){pos[id]=i;});
  return JSON.stringify({ids:ids,pos:pos,plain:plain,cut:cut,err:window.__err||null});})()`;
/* places that are no state of their own in pages.js but show texts of their own: every help article, the Account's other values */
function extras(P) {
  const x = {}, add = (page, st) => { if (P.byId[page]) x['x' + Object.keys(x).length] = { page, ...st }; };
  const w = { CS_I18N: { tx: Object.assign(id => T.en[id] || id, { n: id => id, each: f => f() }) } }; try { vm.runInNewContext(read('app/data.js'), { window: w, console, Date, Math, Intl }); } catch (e) { console.log('data.js: ' + e.message); }
  ((w.CSD || {}).help || []).forEach(t => t.articles.forEach(a => add('faq', { en: 'Article ' + a.id, params: { id: a.id } })));
  [['Both off', 'push=off&locate=off'], ['Location off', 'locate=off'], ['Messages on', 'messages=on']].forEach(([en, q]) => add('account', { en, q }));
  add('borrow-method', { en: 'Number not valid', js: "var e=document.querySelector('.cs-page input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'12');e.dispatchEvent(new Event('input',{bubbles:true}));setTimeout(function(){document.querySelector('.cs-page .cs-bottombar .cs-btn').click()},300)" });
  add('inbox', { en: 'All read, Unread tab', q: 'messages=on&inbox=read', js: "setTimeout(function(){[].filter.call(document.querySelectorAll('.cs-page button'),function(e){return /^Unread/.test(CS_I18N.source(e.textContent))})[0].click()},300)" });
  add('inbox', { en: 'Read tab', q: 'messages=on&inbox=unread', js: "setTimeout(function(){[].filter.call(document.querySelectorAll('.cs-page button'),function(e){return CS_I18N.source(e.textContent)==='Read'})[0].click()},300)" });
  return x;
}
async function crawl(P, X) {
  const jobs = []; P.sections.forEach(s => s.pages.forEach(p => (p.states || [null]).forEach((st, i) => jobs.push({ p, st, i }))));
  for (const k in X) jobs.push({ p: P.byId[X[k].page], st: X[k], i: k });
  /* the component stage for what no page shows: only the components, only in English */
  const ix = read('devmode/data/index.js'), comps = JSON.parse(ix.slice(ix.indexOf('=') + 1).trim().replace(/;\s*$/, '')).components, stage = new Set();
  Object.values(comps).forEach(c => { if (c.gallery && !stage.has(c.gallery)) { stage.add(c.gallery); (c.states || []).forEach((_, i) => jobs.push({ comp: c.name, gallery: c.gallery, i })); } });
  const srv = await serve(), c = await chrome(), base = 'http://127.0.0.1:' + srv.address().port, at = {}, inComp = {}, cut = {}, plain = {}, errs = [];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let next = 0, done = 0;
  async function tab() {
    const { targetId } = await c.send('Target.createTarget', { url: 'about:blank' }), { sessionId: s } = await c.send('Target.attachToTarget', { targetId, flatten: true });
    await c.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 780, deviceScaleFactor: 1, mobile: true }, s); await c.send('Emulation.setFocusEmulationEnabled', { enabled: true }, s);
    await c.send('Page.enable', {}, s); await c.send('Page.addScriptToEvaluateOnNewDocument', { source: "window.addEventListener('error',e=>{window.__err=(window.__err||'')+e.message+' | '})" }, s);
    const run = async x => { const r = await c.send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    while (next < jobs.length) {
      const j = jobs[next++];
      if (j.comp) {
        try {
          await c.send('Page.navigate', { url: base + '/shared/stage.html?strings=1&entry=' + encodeURIComponent(j.gallery) + '&state=' + j.i }, s); for (let k = 0; k < 60; k++) { await sleep(50); if (await run("document.readyState==='complete'&&!!document.querySelector('#root *')").catch(() => 0)) break; }
          await sleep(200); const r = JSON.parse(await run(COLLECT)); for (const id in r.ids) (inComp[id] = inComp[id] || []).push(['c:' + j.comp, j.i, r.ids[id]]);
        } catch (e) { errs.push('component ' + j.comp + ' ' + j.i + ': ' + e.message.split('\n')[0]); }
        if (++done % 100 === 0) console.error(done + ' / ' + jobs.length); continue;
      }
      const name = j.p.id + (j.st ? ' · ' + (j.st.en || j.st.name) : '');
      for (const lang of ['en', 'tl']) {
        const u = new URL(P.url(j.p, j.st, '/'), base); if (lang === 'tl' && u.searchParams.get('lang') === 'tl') continue; if (lang === 'tl' || !/lang=/.test((j.st && j.st.q) || '')) u.searchParams.set('lang', lang); u.searchParams.set('strings', '1');
        try {
          await c.send('Page.navigate', { url: u.href }, s); for (let k = 0; k < 100; k++) { await sleep(60); if (await run("document.readyState==='complete'&&!!(window.APP&&APP.S&&document.querySelector('#root *'))").catch(() => 0)) break; }
          await sleep(250); const js = P.js(j.p, j.st); if (js) { await run('void(' + JSON.stringify('') + ');' + js + ';0').catch(e => errs.push(name + ' script: ' + e.message.split('\n')[0])); await sleep(900 + 250 * (js.match(/setTimeout\(function/g) || []).length); }
          await sleep(450); const r = JSON.parse(await run(COLLECT)); if (r.err) errs.push(name + ' ' + lang + ': ' + r.err);
          if (lang === 'en') { for (const id in r.ids) (at[id] = at[id] || []).push([j.p.id, j.i, r.ids[id], r.pos[id]]); r.plain.forEach(t => { (plain[t] = plain[t] || []).push(name); }); r.cut.forEach(id => { (cut[id] = cut[id] || {}).en = 1; }); }
          else r.cut.forEach(id => { const o = cut[id] = cut[id] || {}; (o.tl = o.tl || []).push([j.p.id, j.i]); });
        } catch (e) { errs.push(name + ' ' + lang + ': ' + e.message.split('\n')[0]); }
      }
      if (++done % 100 === 0) console.error(done + ' / ' + jobs.length);
    }
  }
  try { await Promise.all([1, 2, 3, 4, 5].map(tab)); } finally { c.close(); srv.close(); }
  const order = {}; let k = 0; P.sections.forEach(s => s.pages.forEach(p => { order[p.id] = k++; }));
  for (const id in at) at[id].sort((a, b) => b[2] - a[2] || order[a[0]] - order[b[0]] || (a[1] > b[1] ? 1 : -1));
  for (const id in inComp) if (!at[id]) at[id] = inComp[id].sort((a, b) => b[2] - a[2]);
  return { at, cut: Object.fromEntries(Object.entries(cut).filter(([, v]) => v.tl && !v.en).map(([id, v]) => [id, v.tl[0]])), plain, errs };
}
function old() { try { const w = {}; vm.runInNewContext(read(OUT), { window: w }); return w.DM_STRINGS; } catch { return { strings: [] }; } }
function write(src, at, cut, P, X) {
  const byCode = {}; Object.values(P.byId).forEach(p => { byCode[p.page && p.kind !== 'sheet' ? p.page : p.code] = byCode[p.page && p.kind !== 'sheet' ? p.page : p.code] || p.id; byCode[p.id] = p.id; });
  const rows = Object.keys(T.en).map(id => {
    const o = { id, kind: meta[id].kind, en: T.en[id] }; LANGS.slice(1).forEach(l => { if (T[l.id][id] != null) o[l.id] = T[l.id][id]; });
    if (meta[id].note) o.note = meta[id].note; o.src = src[id]; o.at = (at[id] || []).slice(0, 200);
    const twin = /_one$/.test(id) ? id.replace(/_one$/, '_other') : /_other$/.test(id) ? id.replace(/_other$/, '_one') : null;
    if (!o.at.length && twin && at[twin]) { o.at = at[twin].slice(0, 200); o.as = twin; }   /* the other number of the same text is the one on screen */
    if (!o.at.length) { const w = [...new Set((src[id] || []).map(owner).map(x => byCode[x]).filter(Boolean))]; if (w.length) o.near = w; }   /* never seen on a page by itself (a toast, an error): the page its code belongs to */
    if (cut[id]) o.cut = cut[id]; return o; });
  fs.writeFileSync(ROOT + OUT, '/* Made by tools/strings.mjs (build): do not edit. Every text of the app for Dev Mode → Strings.\n   kind · en, tl: the texts in the app · note: for the translator · vars: an example of each {variable} · src: the code · at: [page, state (x…: one of extra), 2 = on the screen, 1 = further down or read aloud, its place on the page from the top] in devmode/data/pages.js, or [c:Component, state] ·\n   as: at is where the same text with the other number shows · near: not seen on a page by itself, the page its code belongs to · cut: where the Taglish text is cut off at 360 wide */\n'
    + 'window.DM_STRINGS = { langs: ' + JSON.stringify(LANGS) + ', files: ' + JSON.stringify(Object.fromEntries(LANGS.map(l => [l.id, DIR + l.id + '.js']))) + ', vars: ' + JSON.stringify(VARS) + ', extra: ' + JSON.stringify(X) + ', strings: [\n' + rows.map(r => JSON.stringify(r)).join(',\n') + '\n] };\n');
  return rows;
}
/* one text in a table, on its own line: a reviewed text changes one line and nothing else */
function put(l, id, text) {
  let s = read(DIR + l + '.js'); const line = '  ' + JSON.stringify(id) + ': ', val = JSON.stringify(text).replace(/\u00a0/g, '\\u00a0'), re = new RegExp('^' + line.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"(?:[^"\\\\]|\\\\.)*"', 'm');
  if (re.test(s)) s = s.replace(re, () => line + val);
  else { const ids = [...s.matchAll(/^ {2}"([^"]+)": .*$/gm)], ns = id.split('.')[0] + '.', same = ids.filter(m => m[1].startsWith(ns)), after = same.filter(m => m[1] < id).pop() || same[0] || ids[ids.length - 1], end = after.index + after[0].length; s = s.slice(0, end).replace(/,?$/, ',') + '\n' + line + val + (s[end - 1] === ',' ? ',' : '') + s.slice(end); }
  fs.writeFileSync(ROOT + DIR + l + '.js', s);
}
const cmd = process.argv[2] || 'check', { src, bad } = sources(), problems = bad.concat(check(src));
if (cmd === 'apply') {
  const d = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')), gone = []; let n = 0;
  for (const r of d.reviews || []) { if (r.status === 'delete') { gone.push(r.id + (src[r.id] ? '  ← ' + src[r.id].join(', ') : '')); continue; } if (r.text == null || r.text === '' || !T.en[r.id] || T[r.lang]?.[r.id] === r.text) continue; if (vars(r.text) !== vars(T.en[r.id]) && r.lang !== 'en') { console.log('skipped, {variables} differ: ' + r.id); continue; } put(r.lang, r.id, r.text); n++; }
  console.log(n + ' texts written.' + (gone.length ? '\nTo delete (take them out of the code first):\n  ' + gone.join('\n  ') : '') + '\nNow run: node tools/strings.mjs build'); process.exit(0);
}
if (problems.length) { console.log(problems.join('\n') + '\n' + problems.length + ' problem(s)'); process.exit(1); }
const P = pages(), was = old();
if (cmd === 'build') {
  let at = {}, cut = {}; const X = extras(P);
  if (process.argv.includes('--fast')) was.strings.forEach(s => { if (!s.as) at[s.id] = s.at; if (s.cut) cut[s.id] = s.cut; });
  else { const c = await crawl(P, X); at = c.at; cut = c.cut; const pl = Object.entries(c.plain); if (pl.length) console.log('On screen but no string (names, samples and dates are fine):\n  ' + pl.map(([t, w]) => JSON.stringify(t) + '  ' + w[0]).join('\n  ')); if (c.errs.length) console.log('Errors:\n  ' + c.errs.join('\n  ')); }
  const rows = write(src, at, cut, P, X), no = rows.filter(r => !r.at.length);
  console.log(rows.length + ' strings · ' + (rows.length - no.length) + ' found on a page · ' + no.length + ' only after an action' + (Object.keys(cut).length ? ' · cut off in Taglish: ' + Object.keys(cut).join(', ') : ''));
} else {
  const stale = was.strings.length !== Object.keys(T.en).length || was.strings.some(s => LANGS.some(l => (T[l.id][s.id] ?? undefined) !== s[l.id]));
  console.log(stale ? OUT + ' is out of date: node tools/strings.mjs build' : Object.keys(T.en).length + ' strings OK'); process.exit(stale ? 1 : 0);
}
