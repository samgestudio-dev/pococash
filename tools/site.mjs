#!/usr/bin/env node
/* What the website (site/) takes from the app:
     node tools/site.mjs           takes the phone pictures in site/img/ again, from the app as it is in this folder (Chrome), then checks
     node tools/site.mjs --check   only checks: the amounts, the days, the choice of payments, the late fee and the company facts are the app's, no other amount is there, and every file the page uses is.
                                   It can't see: the times (2 hours, 5 minutes, 8 AM to 8 PM), and whether a fact that stands twice is right in both places. Look at those yourself
   The app changes a lot, so run it when one of the four screens below, a number or the company changes. No packages needed. */
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SITE = path.join(ROOT, 'site');
/* Never a screen with what a loan costs, a payment amount or "credit limit", and none that says the whole amount is paid out (PRODUCT.md, CLAUDE.md): look at each new picture. H cuts them just above
   Home's "For you", an empty banner; the last number is where a picture starts: "choose" just under "Disbursement amount". On "money" the page's own piece lies over the amount (site.css: s-live--way) */
const W = 360, H = 540, SCREENS = [
  ['apply', 'user=new&page=kyc-id', "APP.set({kyc:{idType:'PhilSys National ID',front:true,back:true}})"],
  ['answer', 'user=approved&tab=home', ''],
  ['choose', 'user=approved&page=borrow', '', 88],
  ['money', 'user=approved&loan=sending&tab=home', '']];

async function pictures() {
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json', '.ico': 'image/x-icon' };
  const server = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), file = f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isDirectory() ? path.join(f, 'index.html') : f;
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(r);
  });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const bin = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(f => f && fs.existsSync(f)); if (!bin) throw new Error('Chrome is not there: give its path in CHROME');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'site-')), p = spawn(bin, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  try {
    const url = await new Promise((ok, no) => { let s = ''; p.stderr.on('data', d => { s += d; const m = /DevTools listening on (ws:\S+)/.exec(s); if (m) ok(m[1]); }); setTimeout(() => no(new Error('Chrome did not start')), 20000).unref(); });
    const ws = new WebSocket(url), wait = new Map(); let id = 0, session; await new Promise(ok => { ws.onopen = ok; });
    ws.onmessage = e => { const m = JSON.parse(e.data), w = wait.get(m.id); if (w) { wait.delete(m.id); m.error ? w[1](new Error(m.error.message)) : w[0](m.result); } };
    const send = (method, params = {}) => new Promise((ok, no) => { wait.set(++id, [ok, no]); ws.send(JSON.stringify({ id, method, params, sessionId: session })); }), sleep = ms => new Promise(ok => setTimeout(ok, ms));
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' }); session = (await send('Target.attachToTarget', { targetId, flatten: true })).sessionId;
    await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: W, height: 780, deviceScaleFactor: 2, mobile: true });
    fs.mkdirSync(path.join(SITE, 'img'), { recursive: true });
    for (const [name, query, js, y = 0] of SCREENS) {
      await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/app/?tune=0&fast=1&open=later&theme=light&lang=en&${query}` }); await sleep(2500);
      if (js) { const r = await send('Runtime.evaluate', { expression: js + ';0' }); if (r.exceptionDetails) throw new Error(name + ': ' + r.exceptionDetails.exception.description); await sleep(1200); }
      const r = await send('Page.captureScreenshot', { format: 'webp', quality: 84, clip: { x: 0, y, width: W, height: H, scale: 1 } }), b = Buffer.from(r.data, 'base64');
      fs.writeFileSync(path.join(SITE, 'img', name + '.webp'), b); console.log(`site/img/${name}.webp  ${Math.round(b.length / 1024)} KB`);
    }
    ws.close();
  } finally { server.close(); await new Promise(ok => { p.once('exit', ok); p.kill(); }); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}

function check() {
  /* data.js writes some of its texts with the app's strings, so those come first, in a window with nothing in it */
  const w = vm.createContext({ URLSearchParams, location: { search: '' }, navigator: {}, document: { documentElement: {} } }); w.window = w.parent = w;
  for (const f of ['shared/strings/i18n.js', 'shared/strings/en.js', 'app/data.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), w);
  const D = w.CSD, C = D.COMPANY, html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8'), bad = [];
  const text = html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<i class="s-digit" style="--d:(\d+)[^>]*><\/i>/g, (_, d) => d % 10).replace(/\b(?:content|alt|aria-label)="([^"]*)"/g, '>$1<')   /* the headline's digits are drawn; and what a search engine or a screen reader gets counts too */
    .replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' '), peso = n => '₱' + n.toLocaleString('en-US');
  const want = (what, x, where = text) => { if (!where.includes(x)) bad.push(`${what} is “${x}” in app/data.js, and the site doesn't have it`); };
  want('the most one can borrow', peso(D.LIMIT)); want('the least', peso(D.MIN)); want('the step', peso(D.STEP)); want('the term', D.TERM_DAYS + ' days'); want('the days between two payments', `every ${D.EVERY} days`);
  want('the choice of payments', `${D.TERM_N[0]}, ${D.TERM_N[1]} or ${D.TERM_N[2]} payments`);
  want('the company', C.name); want('the SEC registration', C.sec); want('the certificate', C.ca); want('the address', C.address); want('the BIR number', C.rsn); want('the SEC list', C.secUrl, html); want('the BIR page', C.birUrl.replace(/&/g, '&amp;'), html);
  want('the late fee', w.CS_I18N.tx('help.theresNoLateFeeFirst').replace(/\s+/g, ' '));
  /* the ring of payments */
  want('the ring', `EVERY = ${D.EVERY},`, fs.readFileSync(path.join(SITE, 'site.js'), 'utf8')); for (const n of D.TERM_N) want('a choice of the ring', `name="n" value="${n}"`, html);
  /* no other peso amount than these three: never an example of what a loan costs */
  const ok = [D.LIMIT, D.MIN, D.STEP].map(peso); for (const m of text.match(/₱\s?[\d,.]*\d/g) || []) if (!ok.includes(m)) bad.push(`${m} is a peso amount that is not in the list: the site shows no example of what a loan costs`);
  for (const m of text.match(/\brepay\w*|\bcredit (?:limit|line)|\bavailable credit/gi) || []) bad.push(`“${m}”: PRODUCT.md says not to`);
  for (const m of html.matchAll(/\b(?:src|srcset|href)="([^"#?]+)/g)) if (!/^[a-z]+:/i.test(m[1]) && !fs.existsSync(path.resolve(SITE, m[1]))) bad.push(`${m[1]} is not there`);
  const clips = +(/data-clips="(\d+)"/.exec(html) || [])[1] || bad.push('the film has no data-clips: how many pieces it is in');   // each piece of the film, for both shapes and in both weights
  for (const m of html.matchAll(/\bdata-(?:film|phone)="([^"]+)"/g)) for (let i = 1; i <= clips; i++) for (const f of [`${m[1]}-${i}.mp4`, `${m[1]}-${i}-light.mp4`]) if (!fs.existsSync(path.resolve(SITE, f))) bad.push(`${f} is not there`);
  for (const m of fs.readFileSync(path.join(SITE, 'site.js'), 'utf8').matchAll(/'((?:vendor|shared)\/[^']+)'/g)) if (!fs.existsSync(path.join(ROOT, m[1]))) bad.push(`${m[1]} (site.js) is not there`);   // the SEC card's: with a version in their paths
  if (bad.length) { console.error(bad.map(x => 'ERROR ' + x).join('\n')); process.exitCode = 1; } else console.log('site/index.html: the amounts, days, company facts and files are right. Look at the times yourself.');
}

if (!process.argv.includes('--check')) await pictures();
check();
