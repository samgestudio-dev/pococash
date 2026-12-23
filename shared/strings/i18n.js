/* @handoff reference (behaviour) — every text a person reads is a string with an id; port the tables (en.js, tl.js), the fallback and the rules, use the platform's own string resources */
/* The app's languages (owner, 2026-12-23: English and Taglish). Loaded before every component and page.
     tx('pay.total')                                   the text in the language on screen; none there = the English one
     tx('home.borrowUp', { amount: '₱40,000' })        a whole sentence with {variables}, never joined from pieces: the word order is the translator's.
                                                       A variable may be an element (a link): the result is then a fragment
     tx.n('common.days', n, vars)                      common.days_one / common.days_other, {n} is the number
     tx.each(fn)                                       runs fn now and again when the language changes: for tables built once (var TABS = [tx(…)])
   Dates, amounts, names of banks and e-wallets are not strings. What Dev Mode knows about each string (where it shows, its kind, notes): devmode/data/strings.js.
   Languages: en · tl (Taglish; <html lang="fil">) · pseudo (a test: accents, 40% longer, in brackets — what is still plain English was never made a string, what is cut off
   won't fit a longer language).
   Address / Tune: ?lang=en|tl|pseudo · ?strings=1 marks each text with its id in characters nobody sees, so Dev Mode finds it on the page. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), KEY = 'pococash.lang', T = {}, over = {}, runs = [], ids = null, at = {}, made = {};
  var I = window.CS_I18N = { LANGS: [{ id: 'en', name: 'English', html: 'en' }, { id: 'tl', name: 'Taglish', html: 'fil' }], tables: T, mark: q.get('strings') === '1' };
  function saved() { if (window.CS_STAGE) return null; try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  var tune = q.get('lang') || (window.CS_TUNE || {}).lang;
  function known(l) { return l === 'pseudo' || I.LANGS.some(function (x) { return x.id === l; }); }
  I.saved = function () { return known(saved()) ? saved() : null; };
  I.forced = known(tune);   /* the address or Tune says which: nothing else picks one */
  /* Dev Mode → Strings draws this page in a frame: the reviewed texts are there from the first draw (the same shape as I.preview) */
  if (I.mark && window.parent !== window) try { over = window.parent.DM_STRINGS_PREVIEW || over; } catch (e) {}
  I.lang = known(tune) ? tune : known(saved()) ? saved() : 'en';
  /* the phone's own language, for the choice already ticked on the first opening */
  // MOCK(T5): in the app the bridge says which languages the phone prefers
  I.phone = function () { return /^(fil|tl)\b/i.test(navigator.language || '') ? 'tl' : 'en'; };
  I.add = function (lang, table) { T[lang] = Object.assign(T[lang] || {}, table); ids = null; };
  function index() { if (!ids) { ids = Object.keys(T.en || {}); ids.forEach(function (k, i) { at[k] = i; }); } return ids; }

  /* the test language: vowels doubled until the text is 40% longer (nothing to read as a real word), accents, brackets; {variables} stay as they are */
  var ACC = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú', n: 'ñ', c: 'ç' };
  function pseudo(s) {
    var left = Math.ceil(s.replace(/\{\w+\}/g, '').length * 0.4);
    return '[' + s.split(/(\{\w+\})/).map(function (x) { return x[0] === '{' ? x : x.replace(/[aeiouAEIOUnc]/g, function (c) { var d = left > 0 && /[aeiou]/.test(c) ? (left--, 2) : 1; return ACC[c] + (d > 1 ? ACC[c] : ''); }); }).join('') + ']';
  }
  function pick(lang, id) { var o = over[lang]; return o && o[id] != null ? o[id] : (T[lang] || {})[id]; }
  /* Taglish joins with hyphens (i-copy, mag-loan): never broken over two lines there (a word joiner after the hyphen) */
  function keep(t) { return t.replace(/([A-Za-z]-)(?=[A-Za-z])/g, '$1\u2060'); }
  I.text = function (id, lang) { if (lang === 'pseudo') return pseudo(pick('en', id) || id); var t = pick(lang, id); if (t != null) return lang === 'tl' ? keep(t) : t; t = pick('en', id); return t == null ? id : t; };

  /* the id in invisible characters: U+2060, then six of U+2061–2064 (its number in the English table, base 4) */
  function tag(id) { index(); var n = at[id], s = ''; if (n == null) return ''; for (var i = 0; i < 6; i++) { s = String.fromCharCode(0x2061 + n % 4) + s; n = Math.floor(n / 4); } return '\u2060' + s; }
  var MARK = /\u2060([\u2061-\u2064]{6})/g;
  I.idsIn = function (text) { var o = [], m, l = index(); MARK.lastIndex = 0; while ((m = MARK.exec(text || ''))) { var n = 0; for (var i = 0; i < 6; i++) n = n * 4 + m[1].charCodeAt(i) - 0x2061; if (l[n] && o.indexOf(l[n]) < 0) o.push(l[n]); } return o; };
  I.plain = function (text) { return String(text == null ? '' : text).replace(MARK, '').replace(/\u2060/g, ''); };
  /* the English of a text on screen (Dev Mode's page scripts find buttons by their English words, in every language) */
  I.source = function (text) { var t = I.plain(text).trim(); return made[t] || t; };

  function fill(t, vars) { return t.replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] != null ? vars[k] : m; }); }
  function tx(id, vars) {
    var t = I.text(id, I.lang), k, rich = false;
    if (vars) for (k in vars) if (vars[k] && typeof vars[k] === 'object') rich = true;
    if (rich) return window.React.createElement.apply(null, [window.React.Fragment, null].concat(t.split(/(\{\w+\})/).map(function (x) {
      var m = /^\{(\w+)\}$/.exec(x); return m ? (vars[m[1]] != null ? vars[m[1]] : x) : x && I.mark ? x + tag(id) : x; })));
    var out = fill(t, vars);
    if (I.lang !== 'en' || I.mark || over.en) { var en = {}; for (k in vars || {}) en[k] = typeof vars[k] === 'string' ? I.source(vars[k]) : vars[k]; made[I.plain(out).trim()] = fill((T.en || {})[id] || id, en); }
    return I.mark && out ? out + tag(id) : out;
  }
  tx.n = function (id, n, vars) { return tx(id + (n === 1 ? '_one' : '_other'), Object.assign({ n: n }, vars)); };
  tx.each = function (fn) { runs.push(fn); fn(); };
  I.tx = tx;

  function html() { var l = I.LANGS.filter(function (x) { return x.id === I.lang; })[0]; document.documentElement.lang = l ? l.html : 'en'; }
  function again() { made = {}; html(); runs.forEach(function (f) { f(); }); if (I.onChange) I.onChange(I.lang); }
  /* change the language; keep: remember it on this phone */
  I.set = function (lang, keep) { if (!known(lang)) return; if (keep) try { localStorage.setItem(KEY, lang); } catch (e) {} if (lang === I.lang) return; I.lang = lang; again(); };
  /* Dev Mode → Strings: a reviewer's texts over the app's own, only on this page: { en: { id: text }, tl: { … } } */
  I.preview = function (o) { over = o || {}; again(); };
  html();
})();
