#!/usr/bin/env node
/* Builds devmode/data/scenarios.js from devmode/data/scenarios.parts/: _head.js, then every other part in name order, then _tail.js.
   Each part is a piece of the same function: it may declare its own `var` notes and calls scenarios.push(...) / unreachable.push(...),
   using the helpers of _head.js (t, dev, ask, pain, opp, tap, tab, auto). Then runs tools/check-scenarios.mjs on the result.
   Words the parts quote from the app that a text update (devmode/texts/T5.json) changed since are brought up to date first, in the parts themselves.
   node tools/build-scenarios.mjs [--check] [--try] [--partial] [--gaps] [--live] [--only a,b]
     --check    builds nothing: is devmode/data/scenarios.js what the parts say?
     --live     for the workflow after a push (tools/devmode-live.mjs): a problem is said and does not stop it
     --try      builds into a temporary folder and checks it there, leaving devmode/data/scenarios.js alone (for drafting a part)
     --partial  skips the coverage rule (every page state in a scenario or in unreachable) · --gaps lists every exception gap
     --only     only these parts (file names without .js), with _head and _tail */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { check, loadData } from './check-scenarios.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = path.join(root, 'devmode/data');
const dir = path.join(data, 'scenarios.parts');
const arg = (k) => process.argv.includes(k);
const onlyAt = process.argv.indexOf('--only');
const only = onlyAt > 0 ? process.argv[onlyAt + 1].split(',') : null;

const parts = fs.readdirSync(dir).filter((f) => f.endsWith('.js') && !f.startsWith('_')).sort()
  .filter((f) => !only || only.includes(f.replace(/\.js$/, '')));
/* the text updates in their order → what each text said before and says after it ; none when another text of the app still says it, so a quote of it is right as it is */
const updates = path.join(root, 'devmode/texts'), said = new Set();
for (const l of ['en', 'tl']) vm.runInNewContext(fs.readFileSync(path.join(root, 'shared/strings', l + '.js'), 'utf8'), { window: { CS_I18N: { add: (_, x) => Object.values(x).forEach((v) => said.add(v)) } } });
const reworded = !fs.existsSync(updates) ? [] : fs.readdirSync(updates).filter((f) => /^T\d+\.json$/.test(f)).sort((a, b) => a.slice(1, -5) - b.slice(1, -5))
  .flatMap((f) => JSON.parse(fs.readFileSync(path.join(updates, f), 'utf8')).texts).filter((x) => x.before && x.after && !/\{/.test(x.before + x.after) && !said.has(x.before)).map((x) => [x.before, x.after]);
const js = (s) => s.replace(/[\\']/g, '\\$&').replace(/\n/g, '\\n');   /* as it stands in a part: inside '…' */
function reword(src) {
  for (const [a, b] of reworded) for (const [x, y] of [['“', '”'], ['「', '」'], ['"', '"'], ["tap('", "'"], ["tab('", "'"]]) src = src.split(x + js(a) + y).join(x + js(b) + y);
  return src;
}
const read = (f) => {
  const s = fs.readFileSync(path.join(dir, f), 'utf8'), now = reword(s);
  if (now !== s && !arg('--check') && !arg('--try')) { fs.writeFileSync(path.join(dir, f), now); console.log('Words of a text update brought into devmode/data/scenarios.parts/' + f); }
  return now;
};
const body = [read('_head.js'), ...parts.map((f) => `\n  /* ======== part: ${f} ======== */\n` + read(f)), read('_tail.js')].join('\n');

if (arg('--check')) {
  if (fs.readFileSync(path.join(data, 'scenarios.js'), 'utf8') === body) process.exit(0);
  console.log('devmode/data/scenarios.js is out of date: node tools/build-scenarios.mjs'); process.exit(1);
}
let out = root;
if (arg('--try')) {
  out = fs.mkdtempSync(path.join(os.tmpdir(), 'scenarios-'));
  fs.mkdirSync(path.join(out, 'devmode/data'), { recursive: true });
  for (const f of ['pages.js', 'iterations.js']) fs.copyFileSync(path.join(data, f), path.join(out, 'devmode/data', f));
}
fs.writeFileSync(path.join(out, 'devmode/data/scenarios.js'), body);

let r;
try { r = check(loadData(out), { partial: arg('--partial'), gaps: arg('--gaps') }); }
catch (e) { console.log('The built file does not run: ' + e.message); process.exit(1); }
console.log(`Parts: ${parts.join(', ') || '(none)'}${arg('--try') ? ' (tried in ' + out + ')' : ' → devmode/data/scenarios.js'}`);
if (r.errors.length) { console.log(r.errors.join('\n')); process.exit(arg('--live') ? 0 : 1); }
console.log(`Scenarios: ${r.covered} of ${r.total} page states covered, every reference fine.`);
if (r.hints.length) console.log(`Hints: ${r.gapCount} exception gap(s) in ${r.gapScenarios} scenario(s).\n` + r.hints.map((h) => '  ' + h).join('\n'));
