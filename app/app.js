/* @handoff reference (behaviour) · mock (data) — data from API B1 (user state); APP.wait / APP.useLoad fake every call's latency */
/* CashSaya app — the flow: which page is open (a stack over the three tabs), which sheet, toasts, the theme. Screens register themselves
   in app/screens-*.js (APP.screens / APP.tabs / APP.sheets); they only place shared components (shared/cs-ui) and hold the flow.
   API (also used by Dev Mode, devmode/data/pages.js):
     APP.go(name, params)   push a page · APP.back() · APP.reset(name?, params) (replace the stack) · APP.tab(name) switch tab
     APP.open(sheet, params) · APP.close() · APP.toast(message, { icon, action, onAction }) · APP.set(patch) · APP.S (state)
   Links: ?page=<screen> opens a page over the tabs, ?tab=repay|account, ?sheet=<sheet>, ?tune=0 hides the Tune button. */
(function () {
  'use strict';
  var I18N = window.CS_I18N, tx = I18N.tx;   /* every text a person reads is a string: shared/strings/en.js, tl.js */
  var R = window.React, CS = window.CS, h = CS.h;
  var APP = window.APP = window.APP || {};
  APP.screens = APP.screens || {}; APP.tabs = APP.tabs || {}; APP.sheets = APP.sheets || {};
  var T = window.CS_TUNE || {};
  var q = new URLSearchParams(location.search);
  var uid = 0; function key(n) { return n + '-' + (++uid); }
  function parse(s) { try { return s ? JSON.parse(s) : {}; } catch (e) { return {}; } }

  /* the theme: Tune (system | light | dark) or the Account page's switch (kept on this phone) */
  function sysDark() { return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); }
  APP.themeOf = function (pref) { return pref === 'dark' || (pref === 'system' && sysDark()) ? 'dark' : 'light'; };
  function applyTheme(t) { document.documentElement.setAttribute('data-theme', t); CS.tintTop(); }

  /* opening the app starts on the splash, then Home (owner, 2026-12-23; the first time: permissions, then Log in, below). Not when the address asks for a place (page, tab, sheet, toast) or
     skips loading (?fast=1: Dev Mode), nor on the reload after a Tune change (tune.js leaves a note), nor on Stuck loading (its skeletons are the point) */
  function fresh() {
    var tuned = false; try { tuned = !!sessionStorage.getItem('cs.tuned'); sessionStorage.removeItem('cs.tuned'); } catch (e) {}
    return !tuned && T.net !== 'hold' && !['page', 'tab', 'sheet', 'toast', 'fast'].some(function (k) { return q.has(k); });
  }

  /* The first opening on this phone (owner, 2026-12-23): splash → choose a language → permissions → Log in. Each is asked once: closed half way, the next opening
     goes on where it stopped; once logged in, to Home. Tune → Opening the app (?open=first) shows it again. */
  // MOCK(sample): kept in localStorage; production keeps "permissions asked" on the device and opens Home when a session (A3) is there
  var OPENED = 'pococash.app.opened';
  APP.opened = function (v) { try { localStorage.setItem(OPENED, v); } catch (e) {} };   /* 'lang' (language chosen) | 'asked' (permissions) | 'in' (logged in) */
  function firstPage() {
    var v = null; try { v = localStorage.getItem(OPENED); } catch (e) { v = 'in'; }
    if (T.open === 'first') v = null; if (T.open === 'later') v = 'in';
    return v === 'in' ? null : v === 'asked' ? 'login' : v === 'lang' ? 'permission' : 'language';
  }
  var opening = !q.get('page') && fresh(), firstOn = opening ? firstPage() : null;

  var S0 = {
    // MOCK(tune): the user and loan state come from B1 / B2 after login, the theme from the saved choice; Tune sets them here
    user: firstOn ? 'guest' : T.user || 'approved', loan: T.loan || 'none',
    tab: q.get('tab') || 'home',
    stack: q.get('page') ? [{ name: q.get('page'), key: key(q.get('page')), params: parse(q.get('params')) }] : (firstOn ? [firstOn] : []).concat(opening ? ['splash'] : []).map(function (n) { return { name: n, key: key(n), params: {} }; }),
    first: !!firstOn,   /* still on the first opening, not logged in yet: Log in has nothing to go back to */
    sheet: q.get('sheet') ? { name: q.get('sheet'), params: parse(q.get('sheetParams')) } : null,
    toasts: [], theme: APP.themeOf(T.theme || 'light'), lang: I18N.lang,
    order: { amount: window.CSD.defaultAmount, agreed: false, nudge: false }
  };
  var setRef = null;
  APP.S = S0;
  APP.set = function (patch) { setRef && setRef(function (s) { var n = Object.assign({}, s, typeof patch === 'function' ? patch(s) : patch); APP.S = n; return n; }); };
  /* the keyboard goes before another page or a sheet comes, except to a page that types at once (Sc.keyboard: sending → the code) */
  APP.go = function (name, params) { if (!(APP.screens[name] || {}).keyboard) CS.hideKeyboard(); APP.set(function (s) { return { stack: s.stack.concat([{ name: name, key: key(name), params: params || {} }]), sheet: null }; }); };
  APP.back = function () { CS.hideKeyboard(); APP.set(function (s) { return s.sheet ? { sheet: null } : { stack: s.stack.slice(0, -1) }; }); };
  APP.reset = function (name, params) { CS.hideKeyboard(); APP.set({ stack: name ? [{ name: name, key: key(name), params: params || {} }] : [], sheet: null }); };
  APP.tab = function (name) { CS.hideKeyboard(); APP.set({ tab: name, stack: [], sheet: null }); };
  APP.home = function () { CS.hideKeyboard(); APP.set({ tab: 'home', stack: [], sheet: null }); };
  APP.open = function (name, params) { CS.hideKeyboard(); APP.set({ sheet: { name: name, params: params || {} } }); };
  APP.close = function () { CS.hideKeyboard(); APP.set({ sheet: null }); };
  /* Toasts are the app's, not the page's (owner, 2026-12-23; API.md, Native bridge): every page calls APP.toast and nothing else, so this is the one line to replace.
     The demo has no app around it, so it draws them itself (CS.Toasts): the look and the place to copy. */
  // MOCK(T1): in the app this calls the bridge, toast.show, and the native side draws it in the same place
  APP.toast = function (message, o) { var id = key('t'); APP.set(function (s) { return { toasts: s.toasts.concat([Object.assign({ id: id, message: message }, o)]) }; });
    setTimeout(function () { APP.set(function (s) { return { toasts: s.toasts.filter(function (t) { return t.id !== id; }) }; }); }, (o && o.ms) || 2600); };
  /* a Philippine mobile number as typed: 9 and 10 digits, or 09 and 11 digits (owner's field list 028) */
  APP.mobile = function (x) { var d = String(x || '').replace(/\D/g, '').replace(/^63(?=9\d{9})/, ''); return d.slice(0, d[0] === '0' ? 11 : 10); };
  /* an applying step is done: the amount grows on a full screen (CS.StepReward), the page changes underneath once it is covered (cover), done runs after */
  APP.reward = function (o) { CS.hideKeyboard(); APP.set(function (s) { return s.reward ? {} : { reward: Object.assign({ key: key('reward') }, o) }; }); };
  APP.setTheme = function (t) { try { localStorage.setItem('pococash.theme', t); } catch (e) {} CS.themeFade(function () { APP.set({ theme: t }); applyTheme(t); }); };   /* the page fades over (owner 2026-12-23) */
  /* the language (shared/strings/i18n.js), kept on this phone. Every page is built again in it (key: s.lang), so nothing keeps an old text */
  // MOCK(A6): the server gets the choice too (and Accept-Language on every call), for its own texts, SMS and push
  APP.setLang = function (l) { I18N.set(l, true); };
  I18N.onChange = function (l) { APP.set({ lang: l, textRev: ++uid }); };
  /* something that takes a moment (a network call): Tune → Network slows it */
  // MOCK(delay): a fixed wait standing in for a network call; production awaits the real request (Tune → Network: slow triples it)
  /* Loan history (history, a loan's record, cancel my loan → return it → cancelled) may not ship (owner, 2026-11-20): kept, but off unless
     Tune → Loan history is on. Off, nothing opens it: Home's payment card and "Your payments" go to the Pay tab, and Account has no "Loan history" row. */
  // MOCK(tune): whether loan history ships is a product decision (or P1 features.loanHistory), not a Tune switch
  APP.hasHistory = function () { return T.history === 'on'; };
  /* Messages (inbox, a message) isn't built yet (owner, 2026-12-23): kept, but off unless Tune → Messages is on. Off, nothing opens it. */
  // MOCK(tune): whether messages ship is a product decision (or P1 features.messages), not a Tune switch
  APP.hasMessages = function () { return T.messages === 'on'; };
  /* The social accounts at Account's foot are hidden for now (owner, 2026-12-29): kept, but off unless Tune → Social accounts is on. */
  // MOCK(tune): whether they show is a product decision, not a Tune switch
  APP.hasSocial = function () { return T.social === 'on'; };
  APP.wait = function (ms) { return new Promise(function (r) { setTimeout(r, (ms || 900) * (T.net === 'slow' ? 3 : 1)); }); };

  /* a page's first data: a content-shaped skeleton the first time it opens in this visit (Tune → Network: slow makes it longer; "Stuck loading"
     (net=hold) keeps every skeleton on screen, for the owner and Dev Mode — it wins over ?fast=1) */
  var loaded = {};
  // MOCK(delay): a fixed skeleton time; production shows the skeleton until the page's first call returns (?fast=1 and net=hold are demo-only;
  // production also waits ~200 ms before showing it and keeps it at least ~400 ms once shown, so a fast reply does not flash)
  APP.useLoad = function (id, ms) {
    var hold = T.net === 'hold', st = R.useState(!hold && (!!loaded[id] || q.has('fast'))), ready = st[0];
    R.useEffect(function () { if (ready || hold) return; var t = setTimeout(function () { loaded[id] = true; st[1](true); }, (ms || 700) * (T.net === 'slow' ? 3 : 1)); return function () { clearTimeout(t); }; }, []);
    return ready;
  };

  function Missing(p) {   /* a page not built yet: Figma's "page missing" (screens-more.js) */
    if (APP.screens['system-missing']) return h(APP.screens['system-missing'], p);
    return h(CS.Page, { top: h(CS.NavBar, { title: p.name, onBack: APP.back }) },
      h('div', { style: { padding: '4rem 1rem' } }, h(CS.EmptyState, { art: 'page-missing', title: 'Not in the demo yet', body: 'This page (' + p.name + ') is still being built from Figma.' })));
  }
  /* the three tabs (CS.TabViews): all three have the brand top and the white sheet, so they change in place, the sheet moving */
  function Tabs(p) {
    var Tab = APP.tabs[p.s.tab] || APP.tabs.home || Missing;
    /* a tab that changes under a page (logging in → Home, "Try again" → Pay) is simply there when the page slides off: no crossfade beside it */
    var was = R.useRef(false), covered = was.current; was.current = p.s.stack.length > 0;
    return h(CS.Page, { bottom: h(CS.BottomNav, { on: p.s.tab, onChange: APP.tab }), className: 'cs-tabs-page' },
      h(CS.TabViews, { k: p.s.tab + p.s.user, still: covered }, h(Tab, { key: p.s.lang + p.s.textRev, s: p.s })));
  }

  function App() {
    var st = R.useState(S0), s = st[0]; setRef = st[1]; APP.S = s;
    R.useEffect(function () { applyTheme(s.theme); }, [s.theme]);
    R.useEffect(function () { CS.tintTop(); }, [s.stack, s.tab, s.user, s.reward]);
    R.useEffect(function () { CS.keyboardMoved(); }, [s.stack, s.sheet]);
    R.useEffect(function () { if (!s.busy) return; CS.tintTop(1); return function () { CS.tintTop(-1); }; }, [!!s.busy]);   /* the phone's bar above the page follows its top */
    R.useEffect(function () { var f = function (e) { if (e.key === 'Escape' && !APP.S.reward) APP.back(); }; window.addEventListener('keydown', f); return function () { window.removeEventListener('keydown', f); }; }, []);
    var entries = [{ key: 'tabs', el: h(Tabs, { s: s }) }].concat(s.stack.map(function (e) {
      var Sc = APP.screens[e.name] || function () { return h(Missing, { name: e.name }); };
      return { key: e.key, fade: Sc.fade, morph: Sc.morph, el: h(Sc, { key: s.lang + s.textRev, s: s, params: e.params }) };
    }));
    /* the sheet: the one that is closing stays mounted (open: false) until its close animation has played, then it goes — closing a
       sheet always animates (owner, 2026-11-18; it used to vanish at once because it was unmounted with the state) */
    var lastSheet = R.useRef(null), gone = R.useState(0);
    if (s.sheet) lastSheet.current = s.sheet;
    var cur = lastSheet.current, Sh = cur && (APP.sheets[cur.name] || null);
    var exited = function () { if (!APP.S.sheet && lastSheet.current) { lastSheet.current = null; gone[1](function (n) { return n + 1; }); } };
    return h(CS.Shell, null,
      h(CS.Pages, { entries: entries }),
      Sh ? h(Sh, { s: s, params: cur.params, open: !!s.sheet, onExited: exited, key: 'sheet-' + cur.name }) : null,
      h(CS.AP, null, s.busy ? h(CS.m.div, { key: 'busy', className: 'cs-scrim', style: { display: 'grid', placeItems: 'center', zIndex: 45 },   /* fades in and out (owner, 2026-11-18) */
        initial: { opacity: 0 }, animate: { opacity: 1, transition: CS.MT.SCRIM_IN }, exit: { opacity: 0, transition: CS.MT.SCRIM_OUT } }, h(CS.Spinner)) : null),
      s.reward ? h(CS.StepReward, Object.assign({}, s.reward.show, { key: s.reward.key, onCover: s.reward.cover,
        onDone: function () { var f = s.reward.done; APP.set({ reward: null }); if (f) f(); } })) : null,
      h(CS.Toasts, { list: s.toasts }),
      h(CS.TuneButton));
  }
  /* a sheet screen: APP.sheets[name] = APP.sheet(function (props) { return { header, footer, body } }) */
  APP.sheet = function (render) {
    return function SheetScreen(p) {
      var o = render(p) || {};
      return h(CS.Sheet, { open: p.open !== false, onExited: p.onExited, onClose: o.onClose || APP.close, header: o.header, footer: o.footer, size: o.size }, o.body);
    };
  };

  APP.start = function () {
    try { var saved = localStorage.getItem('pococash.theme'); if (saved && !q.has('theme')) S0.theme = saved; } catch (e) {}
    applyTheme(S0.theme);
    if (q.get('toast') === 'sent') setTimeout(function () { APP.toast(tx('app.loanRequestSentWellUpdate')); history.replaceState(null, '', location.pathname); }, 400);
    var root = document.getElementById('root');
    window.ReactDOM.createRoot(root).render(h(App));
  };
})();
