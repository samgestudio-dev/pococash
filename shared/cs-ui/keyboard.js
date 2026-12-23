/* @handoff reference (behaviour) — native apps have this built in: iOS keyboardLayoutGuide / safeAreaInset, Android WindowInsets.ime (adjustResize) */
/* CashSaya UI — the phone's keyboard never covers what is being typed (owner 2026-12-23: "所有填写框需要做到自动避让输入法"). Written once here, for every
   page and every sheet: a page, a field or a sheet does nothing for it.
   While a text field has the cursor and the keyboard is up, the surface in use (the open sheet, or the top page) ends at the keyboard's
   top edge (data-kb + --cs-kb, a padding at its foot, so its colour still runs on under the keyboard):
     · the nav bar and the steps stay where they are, the bottom bar sits on the keyboard, only the content between them scrolls
     · a sheet goes up as a whole; one already at its tallest gets a shorter list
     · the field scrolls into view with its label and its helper or error, 16 clear of the edges; one that is in view already doesn't move
     · too little room for a whole field (a small phone): the bottom bar stays behind the keyboard (data-kb="tight"), the field wins
   The page never slides up as a whole: a tapped field is focused without the browser's own scroll. Safari still may pan, then the app follows
   (visualViewport.offsetTop). The keyboard goes when a page or a sheet opens (CS.hideKeyboard, called by app.js) and on a tap beside the fields.
   Android Chrome shrinks the page by itself (interactive-widget=resizes-content, app/index.html); the app keeps its full height there, so what
   lies under a sheet does not move. A pinch-zoomed page is left alone. */
(function () {
  'use strict';
  var CS = window.CS, MT = CS.MT, vv = window.visualViewport, html = document.documentElement;
  CS.hideKeyboard = function () { var a = document.activeElement; if (isText(a)) a.blur(); };
  if (!vv) { CS.keyboardMoved = function () {}; return; }   /* no way to know where the keyboard is: the browser scrolls the field into view */

  var MIN = 80;        /* less than this is not a keyboard (the bar above a hardware one, a browser bar) */
  var SETTLE = 400;    /* ms: how long a keyboard may take to leave */
  var K = { full: 0, w: 0, h: 0, el: null, field: null, hold: false, raf: 0, timer: 0, grew: false, box: null };

  function isText(a) { return !!(a && a.matches && a.matches('textarea, input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file])') && !a.disabled && !a.readOnly); }
  function last(el, q) { var a = el.querySelectorAll(q); return a[a.length - 1]; }
  function app() { return document.querySelector('.cs-app'); }
  /* the surface in use: the open sheet, or the top page (not one that is on its way out) */
  function surface(a) {
    return last(a, '.cs-sheet:not([data-leaving])') || last(last(a, '.cs-pagewrap:not([data-leaving]):not([data-gone])') || a, '.cs-page');
  }
  function bar(el) { return el.querySelector(':scope > .cs-bottombar, :scope > .cs-composer'); }
  function block(f) { return f.closest('.cs-field, .cs-search, .cs-otp, .cs-amount') || f; }
  function scroller(f, el) { for (var n = f.parentElement; n && n !== el; n = n.parentElement) if (/(auto|scroll)/.test(getComputedStyle(n).overflowY)) return n; return null; }
  /* the tallest of its fields, not the one in use: the bottom bar must not come and go from field to field */
  function tallest(sc) { return Math.max.apply(null, [].filter.call(sc.querySelectorAll('input, textarea'), isText).map(function (x) { return block(x).offsetHeight - (x.tagName === 'TEXTAREA' ? x.offsetHeight - (parseFloat(getComputedStyle(x).minHeight) || 0) : 0); })); }   /* a text area counts at its smallest: the bar must not go while it grows */
  function rem() { return parseFloat(getComputedStyle(html).fontSize) || 16; }

  /* Layout is read here only: when the keyboard, the cursor or the page changes, never while something moves */
  function measure() {
    K.raf = 0; var a = app(); if (!a || vv.scale > 1.01) return;
    var f = isText(document.activeElement) && a.contains(document.activeElement) ? document.activeElement : null;
    if (html.clientWidth !== K.w) { K.w = html.clientWidth; K.full = 0; K.hold = false; }   /* turned round */
    if (!K.full || (!f && !K.hold) || html.clientHeight > K.full) K.full = html.clientHeight;
    var under = K.full - vv.height, sim = window.CSTune && window.CSTune.keyboard ? window.CSTune.keyboard(!!f && under < MIN) : 0;   // MOCK(tune): a drawn keyboard for a computer (Tune → Keyboard)
    if (under < MIN) under = sim;
    if (f && under) K.hold = true;
    /* Android: the page is as tall as before, so nothing under a sheet moves. Safari panned: the app sits where the person looks */
    var pan = sim ? 0 : Math.max(0, Math.round(vv.offsetTop)), keep = K.hold && under >= MIN;
    if (pan && window.scrollY) window.scrollTo(0, 0);
    if (a.scrollTop) a.scrollTop = 0;   /* a browser that scrolled to the field by itself moved the whole app */
    a.style.top = pan ? pan + 'px' : ''; a.style.height = keep ? K.full + 'px' : ''; a.style.bottom = pan && !keep ? -pan + 'px' : '';
    set(a, f ? Math.round(under) : 0, f);
  }

  function set(a, h, f) {
    var el = h ? surface(a) : null, was = K.el, same = !was || !el || was === el, mover = el || was, wasH = K.h, sheet = mover && mover.classList.contains('cs-sheet');
    if (h === K.h && el === was && f === K.field && !K.grew) return;
    K.grew = false;
    var b = mover && bar(mover), what = sheet ? mover : b, y0 = what ? what.offsetTop : 0;
    if (was && was !== el) was.removeAttribute('data-kb');
    if (el) {
      a.style.setProperty('--cs-kb', h + 'px'); el.setAttribute('data-kb', '');
      var sc = f && scroller(f, el); if (sc && b && sc.clientHeight < tallest(sc) + rem()) el.setAttribute('data-kb', 'tight');
    }
    if (h !== wasH && same && what && mover.isConnected) slide(what, y0 - what.offsetTop);
    var opened = h && !wasH; K.h = h; K.el = el; K.field = f; watch(el && f ? block(f) : null);
    if (el && f && el.contains(f)) reveal(f, el, opened);
  }
  /* an error that appears under the field makes it taller: place it again, so the error is not left behind the bottom bar */
  var size = window.ResizeObserver && new ResizeObserver(function (e) { var n = Math.round(e[0].target.offsetHeight); if (K.box && K.box.el === e[0].target && K.box.h !== n) { K.box.h = n; K.grew = true; soon(); } });
  function watch(b) { if (!size || (K.box && K.box.el === b)) return; size.disconnect(); K.box = b ? { el: b, h: b.offsetHeight } : null; if (b) size.observe(b); }
  /* the bottom bar (or the sheet) goes to its new place with the keyboard: one transform-like move, on its own property, so a sheet that is
     still sliding in, or being dragged, keeps its own */
  function slide(el, d) {
    if (!d || CS.reduce || !el.animate) return;
    var now = parseFloat(String(getComputedStyle(el).translate).split(' ')[1]) || 0; if (el.csKb) el.csKb.cancel(); else now = 0;
    var an = el.csKb = el.animate([{ translate: '0 ' + (d + now) + 'px' }, { translate: '0 0' }], { duration: MT.KEYBOARD.duration * MT.SLOW * 1000, easing: CS.bezier(MT.KEYBOARD.ease) });
    an.onfinish = function () { if (el.csKb === an) el.csKb = null; };
  }
  /* the field with its label and helper, 16 clear of the content's edges; only as far as needed. The chat stays at its last message */
  function reveal(f, el, opened) {   /* also when the text area grew */
    var sc = scroller(f, el);
    if (f.closest('.cs-composer')) { var th = opened && el.querySelector('.cs-scroll'); if (th) th.scrollTop = th.scrollHeight; return; }
    if (!sc) return;
    var r = block(f).getBoundingClientRect(), box = sc.getBoundingClientRect(), gap = Math.min(rem(), Math.max(0, (box.height - r.height) / 2)), d = 0;
    if (r.bottom + gap > box.bottom) d = r.bottom + gap - box.bottom;
    if (r.top - d - gap < box.top) d = f.tagName === 'TEXTAREA' && f.selectionEnd === f.value.length ? f.getBoundingClientRect().bottom + gap / 2 - box.bottom : r.top - gap - box.top;   /* a long text: its last line, where the person types */
    if (Math.abs(d) >= 1) sc.scrollTo({ top: sc.scrollTop + d, behavior: CS.reduce ? 'auto' : 'smooth' });
  }

  function soon() { if (!K.raf) K.raf = requestAnimationFrame(measure); }
  /* app.js calls it when the top page or the sheet changes: a new page that types at once (the code page) ends at the keyboard too */
  CS.keyboardMoved = soon;
  document.addEventListener('focusin', soon);
  document.addEventListener('focusout', function () {
    setTimeout(soon, 0);   /* the next field may take the cursor at once: then nothing goes down and up again */
    clearTimeout(K.timer); K.timer = setTimeout(function () { if (!isText(document.activeElement)) { K.hold = false; if (window.scrollY) window.scrollTo(0, 0); } soon(); }, SETTLE);   /* also puts Safari back where it was (iOS 26 may leave the page shifted) */
  });
  vv.addEventListener('resize', soon); vv.addEventListener('scroll', soon); window.addEventListener('resize', soon);

  /* a tap (not a drag, not a long press): on a field, take the cursor without the browser's own scroll; beside the fields, the keyboard goes */
  var tap = null;
  document.addEventListener('touchstart', function (e) { var t = e.touches[0]; tap = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, at: e.timeStamp } : null; }, { passive: true, capture: true });
  document.addEventListener('touchend', function (e) {
    var s = tap, t = e.changedTouches[0], on = e.target; tap = null;
    if (!s || !on.closest || !on.closest('.cs-app') || Math.abs(t.clientX - s.x) > 10 || Math.abs(t.clientY - s.y) > 10 || e.timeStamp - s.at > 500) return;
    var label = on.closest('label'), f = on.closest('button, a') ? null : on.closest('input, textarea') || (label && label.control) || (on.closest('.cs-otp') && on.closest('.cs-otp').querySelector('input'));
    if (isText(f)) { if (f !== document.activeElement) f.focus({ preventScroll: true }); return; }
    if (!on.closest('button, a, label, [role]:not([role=dialog])')) setTimeout(CS.hideKeyboard, 0);
  }, { passive: true, capture: true });
})();
