#!/usr/bin/env node
/* Builds devmode/data/scenarios.js from devmode/data/scenarios.parts/: _head.js, then every other part in name order, then _tail.js.
   Each part is a piece of the same function: it may declare its own `var` notes and calls scenarios.push(...) / unreachable.push(...),
   using the helpers of _head.js (t, dev, ask, pain, opp, tap, tab, auto). Then runs tools/check-scenarios.mjs on the result.
   node tools/build-scenarios.mjs [--try] [--partial] [--gaps] [--only a,b]
     --try      builds into a temporary folder and checks it there, leaving devmode/data/scenarios.js alone (for drafting a part)
     --partial  skips the coverage rule (every page state in a scenario or in unreachable) · --gaps lists every exception gap
     --only     only these parts (file names without .js), with _head and _tail */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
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
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
const body = [read('_head.js'), ...parts.map((f) => `\n  /* ======== part: ${f} ======== */\n` + read(f)), read('_tail.js')].join('\n');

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
if (r.errors.length) { console.log(r.errors.join('\n')); process.exit(1); }
console.log(`Scenarios: ${r.covered} of ${r.total} page states covered, every reference fine.`);
if (r.hints.length) console.log(`Hints: ${r.gapCount} exception gap(s) in ${r.gapScenarios} scenario(s).\n` + r.hints.map((h) => '  ' + h).join('\n'));
