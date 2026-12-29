/* @handoff reference — atoms, helpers, motion tokens (CS.MT) and press feedback */
/* CashSaya UI — core: the namespace (window.CS), motion values, helpers and atoms (icon, art, buttons, badge, chip, toggle, radio,
   checkbox, divider, band, avatar, KV row). Load order: react, react-dom, motion-react, then core.js, layout.js, form.js, cards.js, home.js.
   Each file adds components to window.CS. Styles: cs-ui.css (tokens only). No JSX, no build step: CS.h = React.createElement.
   Every component's states are in shared/gallery.js and shown in Dev Mode (samge.studio/devmode/?app=cashsaya → Components).
   Figma: "CashSaya Core" (24j0AprGCJZunZCCnZtRfD), Components page; each component names its Figma node.
   The design is not final: keep every look in a token or a prop so a Figma change is a one-place change (CLAUDE.md). */
(function () {
  'use strict';
  var tx = window.CS_I18N.tx;   /* every text a person reads is a string: shared/strings/en.js, tl.js */
  var R = window.React, M = window.Motion, h = R.createElement;
  var CS = window.CS = window.CS || {};
  /* Dev Mode can slow a page it is comparing (slow motion): it sets its clock here, before anything moves */
  try { if (window.parent !== window && window.parent.DM_CLOCK) window.parent.DM_CLOCK(window); } catch (e) {}

  var me = document.currentScript && document.currentScript.src;
  var BASE = me ? me.replace(/[^/]*(\?.*)?$/, '') : '../shared/cs-ui/';
  CS.base = BASE;
  CS.asset = function (p) { return BASE + 'assets/' + p; };
  CS.rem = function (n) { return typeof n === 'number' ? (n ? n / 16 + 'rem' : 0) : n; };
  CS.h = h; CS.m = M.m; CS.AP = M.AnimatePresence;
  CS.reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  CS.cx = function () { return Array.prototype.filter.call(arguments, Boolean).join(' '); };

  /* ---- motion (owner: direct and clean, like Trading 212 — Motion's ready-made tweens and springs, nothing bounces) ----
     PAGE   a secondary page slides in from the right over the one below (which moves 25 % left), back is the reverse
     SHEET  the Home sheet moves on a critically damped spring
     SHEET_IN / SHEET_OUT / SHEET_BACK  a bottom sheet (pop-up) opens, closes and settles back in a fixed time, whatever its height
            (owner, 2026-11-18: the tall bank list felt slow on the spring); the scrim fades
     FADE   tabs and swapped content crossfade
     RISE   content that arrives on a page lifts 8 px and fades in, one block after another
     PRESS  anything pressable gets a layer of its own text colour while held; nothing shrinks (owner, 2026-12-23)
     TOAST  drops in from the top */
  var EASE = [0.2, 0, 0, 1], EASE_OUT = [0.4, 0, 1, 1],
    EASE_SOFT = [0.22, 0.61, 0.36, 1];                         /* what CSS plays beside the MORPH spring (PeraSure's ENTER curve) */
  /* Springs: react-motion's (github.com/chenglou/react-motion, src/presets.js) — owner, 2026-11-18. Same physics as Motion's spring
     (mass 1, stiffness, damping). noWobble is react-motion's default. Tune → Springs can put every spring on one preset to compare them on a phone.
     When a spring stops: Motion's own rest thresholds (no restDelta / restSpeed given) — it stops a move in pixels within half a pixel at under
     2 px/s, and a small-range value (opacity, scale, rem) within 0.005. The old 0.01 / 0.01 for everything kept sheets and toasts running about
     a third more frames for movement nobody can see (performance pass, 2026-11-19). */
  var RM = { noWobble: [170, 26], gentle: [120, 14], wobbly: [180, 12], stiff: [210, 20] };
  // MOCK(tune): Tune → Springs puts every spring on one preset to compare; production uses the named preset only
  function rm(name) { var force = (window.CS_TUNE || {}).spring, p = RM[force && force !== 'default' ? force : name] || RM.noWobble;
    return { type: 'spring', stiffness: p[0], damping: p[1], mass: 1 }; }
  var MT = CS.MT = {
    RM: RM, spring: rm,
    EASE: EASE, EASE_OUT: EASE_OUT, EASE_SOFT: EASE_SOFT,
    PAGE: { type: 'tween', duration: 0.28, ease: EASE },
    PAGE_BACK: { type: 'tween', duration: 0.24, ease: EASE },
    PAGE_UNDER: 0.25,                                          /* how far the page below moves, of the width */
    SHEET: rm('noWobble'),
    /* MORPH: PeraSure's card morph spring (Smooth: 240 / 30 / 1 — 95 % at ≈ 290 ms, settled ≈ 560 ms; owner 2026-11-21: the Pay list ↔
       calendar switch "参考 perasure 的 morph"). For pixels it stops within 0.378 px at 3.78 px/s (PeraSure's end). */
    MORPH: (function () {   /* ?slow=10 in the URL plays it 10× slower, for checking on a phone (as PeraSure's) */
      var n = Math.max(1, +(new URLSearchParams(location.search).get('slow')) || 1);
      return { type: 'spring', stiffness: 240 / (n * n), damping: 30 / n, mass: 1, restDelta: 0.378, restSpeed: 3.78 / n }; })(),
    SHEET_IN: { type: 'tween', duration: 0.3, ease: EASE },      /* pop-up sheets: fixed times (owner, 2026-11-18) */
    SHEET_OUT: { type: 'tween', duration: 0.2, ease: EASE_OUT },
    SHEET_BACK: { type: 'tween', duration: 0.25, ease: EASE },
    SCRIM_IN: { duration: 0.3, ease: 'linear' },               /* a sheet's scrim: alpha 0 → 100 % with the sheet opening (0.3 s) */
    SCRIM_OUT: { duration: 0.2, ease: 'linear' },              /* … and 100 % → 0 with it closing (0.2 s) — owner, 2026-11-18 */
    FADE: { duration: 0.16, ease: 'linear' },
    /* SWAP (ms): the three tabs and Home ↔ Borrow in place (PageMorph in layout.js). One slow-in, slow-out move for the white sheet (MOVE, on EASE);
       the old content fades out over OUT and the new one in over IN from AT, both on FADE, so they cross while both are faint and the screen is
       never empty. (Until 2026-12-23 the old content was cut in 80 ms and the sheet covered most of its way in the same 80 ms: a jump, then a
       stop — owner: "明显顿感".) BACK, MOVE_BACK: the way back from Borrow */
    SWAP: { MOVE: 340, MOVE_BACK: 300, OUT: 130, AT: 80, IN: 220, BACK: 180, EASE: [0.4, 0, 0.2, 1], FADE: [0.4, 0, 0.6, 1] },
    SLOW: Math.max(1, +(new URLSearchParams(location.search).get('slow')) || 1),   /* ?slow=10: the morphs 10× slower, for checking */
    RISE: { duration: 0.24, ease: EASE, step: 0.03 }, RISE_Y: 8,   /* step: each block after the one before (8 steps at most, CS.rise) */
    /* PRESS (ms, owner 2026-12-23): the layer is there at once and fades out over OUT, on EASE_SOFT. HOLD: how long a quick tap shows it at least.
       WAIT: a finger on something that scrolls may only be starting a scroll, so the layer waits that long (a tap shows it anyway).
       LAYER / LAYER_FILL: how strong it is on the page's ground (rows, cards, icons) and on a filled button. TWICE, NEAR (px): a touch this soon
       after a tap and this close to it is the rest of a double tap when what was tapped is no longer there */
    PRESS: { OUT: 220, HOLD: 90, WAIT: 60, LAYER: 0.08, LAYER_FILL: 0.14, TWICE: 400, NEAR: 48 },
    TOAST: rm('stiff'),
    LAYOUT: rm('noWobble'),                                   /* a toggle's thumb going across */
    COLOR: { duration: 0.15 },                                /* a colour or border that changes state (buttons, chips, fields, dots) */
    STEP: { duration: 0.3 },                                  /* a progress step filling (submitting, confirming a payment) */
    /* CROSS (ms): CS.CrossFade, content that changes in place with a direction (the calendar's month and day): old out, new in from AT; EASE */
    CROSS: { OUT: 200, AT: 40, IN: 280 },
    /* beside the MORPH spring, in CSS: a button's colour (the spring's 95 %), and the calendar's weeks, row after row */
    MORPH_COLOR: { duration: 0.29, ease: EASE_SOFT },
    MORPH_ROWS: { duration: 0.34, ease: EASE_SOFT, delay: 0.055, step: 0.032 },
    PICK: { duration: 0.24, ease: EASE },                     /* a picked calendar day grows to its size, no bounce (owner, 2026-12-22) */
    TICKER: { duration: 0.4, ease: EASE },                    /* the Borrow page's offers: the next line slides up */
    /* REWARD (ms, owner 2026-12-22): an applying step is done and the amount grows (CS.StepReward): the ink fades in, the ring settles, its piece
       grows from its first end (DOT: that end showing), the amount rolls, the + pill rises; LATE: how long the page change waits for a frame that never comes; it leaves at HOLD, 1.7 s in all. The last step's ring closes with a ripple and at HOLD_LAST turns into
       the outcome (owner 2026-12-23): the amount goes (THEN_OUT), the check is wiped in (CHECK), the two lines and the button rise (THEN_IN), and it stays */
    REWARD: { IN: 160, LATE: 300, RING: 320, FILL_AT: 240, DOT: 60, FILL: 480, ROLL_AT: 280, ROLL: 440, ADD_AT: 320, ADD: 280, RIPPLE: 640, HOLD: 1500, HOLD_LAST: 1700, THEN_OUT: 160, THEN_IN: 280, CHECK: 320, OUT: 180 },
    /* THEME (s, owner 2026-12-23): the Account switch's sun ↔ moon (CS.ThemeToggle, a GSAP timeline, so the curves are GSAP's names).
       Sun → moon: the rays pull in, the disc grows, and only then does the bite slide over it. Moon → sun: the bite leaves, the disc shrinks,
       the rays come out one after the other, clockwise. About 0.5 s and 0.6 s; TURN runs under the whole of it */
    THEME: { TURN: 0.45, RAYS_IN: 0.12, GROW_AT: 0.08, GROW: 0.3, BITE_AT: 0.14, BITE_IN: 0.38,
      BITE_OUT: 0.22, SHRINK_AT: 0.03, SHRINK: 0.34, RAYS_AT: 0.2, RAYS_OUT: 0.28, RAY_STEP: 0.018,
      EASE: 'power3.out', EASE_IN: 'power1.in', EASE_TURN: 'power2.out', EASE_RAYS: 'back.out(2)' },
    /* HOLO (owner 2026-12-28): the light on the licence card (CS.HoloGlow): pictures a second · how fast it drifts by itself · where it rests: its lamp (0–1 across, 0–1 down), the way it
       runs (degrees), how it bends · how far it drifts from there · s to get to where it is going · the phone in the hand: how far the light goes for a degree, and at most to the left, right, up
       and down (card heights), how many degrees its way turns at most, s to follow a turn, s to steady which way is down, s for it to put the gyroscope right, s until a turn it can't tell is forgotten, s until the way it is held counts as its default, and a new one when it is held
       so many degrees away from it for so many s · a way too short to be seen (card heights): no new picture for it · s between two looks at whether anything is over the card · s to appear */
    HOLO: { FPS: 30, DRIFT: 0.45, REST: [0.98, 0.07, 32, 1.6], SWAY: [0.09, 0.07, 4, 0.5], BACK: 0.7, TILT: 0.035, REACH: [0.36, 0.2, 0.14, 0.32], LEAN: 12, FEEL: 0.1, STEADY: 0.15, TRUST: 1.5, LEVEL: 30, HOLD: 0.6, FAR: 15, STAY: 3, STILL: 0.0008, LOOK: 0.5, IN: 0.4 },
    /* ROUTE (owner 2026-12-28): the light on the money's way (CS.TransferRoute): LOOP, s for one round (the run, the ring, a rest); EASE, how it speeds up and slows down on
       its run. When it leaves, arrives and goes out within the round: the keyframes cs-route-run and cs-route-ring in cs-ui.css */
    ROUTE: { LOOP: 3.6, EASE: [0.4, 0, 0.2, 1] },
    /* TAB (ms, owner 2026-12-29): the tab bar's icons (CS.BottomNav). The solid icon shows through a circle that opens from the middle of its lit piece (OPEN, on EASE: with the white sheet's
       own move, SWAP.MOVE) and closes into it again when the tab is left (CLOSE, on EASE_SOFT); the piece settles into its size over LIT from LIT_AT, a hair past it and back (POP), a second one STEP after the first */
    TAB: { OPEN: 340, CLOSE: 200, EASE: [0.4, 0, 0.2, 1], LIT: 360, LIT_AT: 50, STEP: 40, POP: [0.34, 1.6, 0.64, 1] },
    THEME_FADE: { duration: 0.36, ease: EASE_SOFT },          /* … while the whole page fades from Light to Dark or back under it (CS.themeFade) */
    KEYBOARD: { duration: 0.25, ease: EASE },                 /* the bottom bar and an open sheet going up and down with the phone's keyboard (keyboard.js) */
    PULSE: { duration: 1.2 }                                  /* the face check breathing, loops */
  };
  CS.bezier = function (e) { return 'cubic-bezier(' + e.join() + ')'; };
  /* the same tokens for cs-ui.css, written from MT so a value lives in one place only: change MT, never a number in the CSS. (Loops that only
     CSS plays — spinner, skeleton band, caret — are named in cs-ui.css; the splash keeps its own set at the top of splash.js.) */
  (function () {
    var s = document.documentElement.style, ms = function (n) { return Math.round(n * 1000) + 'ms'; }, v = {
      'ease': CS.bezier(EASE), 'ease-soft': CS.bezier(EASE_SOFT),
      'dur-slide': ms(MT.PAGE.duration), 'dur-fade': ms(MT.FADE.duration), 'dur-color': ms(MT.COLOR.duration), 'dur-step': ms(MT.STEP.duration),
      'dur-rise': ms(MT.RISE.duration), 'rise-step': ms(MT.RISE.step), 'rise-y': CS.rem(MT.RISE_Y),
      'cross-out': MT.CROSS.OUT + 'ms', 'cross-at': MT.CROSS.AT + 'ms', 'cross-in': MT.CROSS.IN + 'ms',
      'dur-morph-color': ms(MT.MORPH_COLOR.duration), 'dur-rows': ms(MT.MORPH_ROWS.duration), 'rows-at': ms(MT.MORPH_ROWS.delay), 'rows-step': ms(MT.MORPH_ROWS.step),
      'dur-press': MT.PRESS.OUT + 'ms', 'press-layer': MT.PRESS.LAYER, 'press-layer-fill': MT.PRESS.LAYER_FILL,
      'dur-pick': ms(MT.PICK.duration), 'dur-ticker': ms(MT.TICKER.duration), 'dur-theme': ms(MT.THEME_FADE.duration * MT.SLOW), 'dur-pulse': ms(MT.PULSE.duration), 'dur-holo': ms(MT.HOLO.IN),
      'dur-route': ms(MT.ROUTE.LOOP), 'ease-route': CS.bezier(MT.ROUTE.EASE),
      'dur-tab': MT.TAB.OPEN * MT.SLOW + 'ms', 'dur-tab-close': MT.TAB.CLOSE * MT.SLOW + 'ms', 'ease-tab': CS.bezier(MT.TAB.EASE),
      'dur-tab-lit': MT.TAB.LIT * MT.SLOW + 'ms', 'tab-lit-at': MT.TAB.LIT_AT * MT.SLOW + 'ms', 'tab-step': MT.TAB.STEP * MT.SLOW + 'ms', 'ease-tab-pop': CS.bezier(MT.TAB.POP) };
    Object.keys(v).forEach(function (k) { s.setProperty('--cs-' + k, v[k]); });
  })();
  /* themeFade(change): Light ↔ Dark is never a cut (owner 2026-12-23). change() switches the theme at once; the phone keeps a picture of the page
     as it was and the new page fades in over it (View Transitions: one opacity on the compositor, nothing repaints per frame), the sun ↔ moon
     icon live on top (cs-ui.css, .is-theme-fade). A browser without it (iOS before 18): backgrounds and borders ease over instead.
     Reduced motion: at once. */
  var fading = 0;
  CS.themeFade = function (change) {
    var el = document.documentElement, id = ++fading;
    var go = function () { window.ReactDOM.flushSync(change); }, end = function () { if (id === fading) el.classList.remove('is-theme-fade', 'is-theme-ease'); CS.tintTop(); };   /* the colours were still on their way when the phone's bars were set */
    if (CS.reduce) return go();
    if (!document.startViewTransition) { el.classList.add('is-theme-ease'); go(); setTimeout(end, MT.THEME_FADE.duration * MT.SLOW * 1000 + 50); return; }
    el.classList.add('is-theme-fade');
    var v = document.startViewTransition(go);
    v.ready.catch(function () {});   /* skipped (the app in the background, a second tap): the change itself has still run */
    v.finished.then(end, end);
  };
  /* Press (owner 2026-12-23: a layer of colour, nothing shrinks any more): CS.press(icon) only marks the element (data-press, "icon" for icon
     buttons); one listener on the page sets data-pressed on the one under the finger: "on" while held, "off" while the layer fades out, then
     gone. cs-ui.css draws the layer (::after, the element's own text colour at a low opacity, so it darkens a light surface and lightens a dark
     one, in both themes). Only its opacity changes, so the phone's compositor runs it. Only the innermost marked element answers; disabled ones
     don't. The phone's reduced-motion setting keeps the layer and drops the fade. Works on plain elements and on CS.m.* alike; merge it with
     Object.assign. A marked element's ::after belongs to the press: use ::before for anything else. */
  CS.press = function (icon) { return { 'data-press': icon ? 'icon' : '' }; };
  var SCROLLS = '.cs-scroll, .cs-hstage, .cs-sheet__body, .cs-places__list, .cs-raillist__list';
  if (!CS._pressOn && document.addEventListener) {
    CS._pressOn = true;
    var held = null, wait = 0, since = 0;   /* the element being pressed · the timer before its layer shows · when it showed */
    var show = function () { clearTimeout(wait); wait = 0; since = performance.now(); clearTimeout(held._csPress); held.setAttribute('data-pressed', 'on'); };
    /* tap: the finger was lifted on it, so the layer shows even when the tap was shorter than WAIT */
    var release = function (tap) {
      var el = held; if (!el) return;
      if (wait && tap === true) show();
      held = null; el.removeEventListener('pointerleave', release);
      if (wait) { clearTimeout(wait); wait = 0; return; }   /* it was a scroll: nothing was shown */
      el._csPress = setTimeout(function () {
        el.setAttribute('data-pressed', 'off');
        el._csPress = setTimeout(function () { el.removeAttribute('data-pressed'); }, MT.PRESS.OUT);
      }, Math.max(0, MT.PRESS.HOLD - (performance.now() - since)));
    };
    document.addEventListener('pointerdown', function (e) {
      if (e.button > 0 || e.isPrimary === false) return;   /* a second finger leaves the first press alone */
      release(); down = e.timeStamp; again = twice(e);
      if (again || !e.target || !e.target.closest) return;
      var el = e.target.closest('[data-press]');
      if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true' || el.classList.contains('is-disabled')) return;
      held = el; el.addEventListener('pointerleave', release, { passive: true });
      if (e.pointerType === 'touch' && el.closest(SCROLLS)) wait = setTimeout(show, MT.PRESS.WAIT); else show();
    }, { capture: true, passive: true });
    document.addEventListener('pointerup', function () { release(true); }, { capture: true, passive: true });
    document.addEventListener('pointercancel', release, { capture: true, passive: true });
    document.addEventListener('scroll', release, { capture: true, passive: true });
    /* CS.gesture(): call when a drag takes over (a sheet, the Home top, a pager). The pressed layer goes at once, and the click that
       a mouse sends when it is let go over the same button is dropped, so a drag never also taps (a finger that moved sends no click). */
    var dragging = false, swallow = false;
    CS.gesture = function () { release(); dragging = true; };
    document.addEventListener('pointerup', function () { if (!dragging) return; dragging = false; swallow = true; setTimeout(function () { swallow = false; }, 0); }, { capture: true, passive: true });
    document.addEventListener('pointercancel', function () { dragging = false; }, { capture: true, passive: true });
    /* A double tap is one tap (owner, 2026-12-28). A tap often puts something else under the finger (a page, a sheet that opens or closes, Next in the
       shutter's place), and the second tap of a double tap landed on that. A touch within PRESS.TWICE and PRESS.NEAR of the last tap, when what was
       tapped is no longer there, is dropped: no pressed layer, no click, no field that opens. A control that stays (a tab, a day arrow, a switch) takes every tap.
       It is asked at the touch and again at its click, because a busy page hears the second touch before the first click. e.detail is 0 for a click
       from a keyboard or a screen reader: no touch came before it, so it always counts. */
    var last = null, down = 0, again = false;   /* the last tap that counted · when the finger came down · this touch is the rest of a double tap */
    var control = function (t) { return t && t.closest ? t.closest('button, a, label, input, textarea, [data-press], [role="button"], [role="option"], [role="radio"], [role="checkbox"], [role="switch"], [role="tab"]') || t : null; };
    var name = function (el) { return el.getAttribute('aria-label') || el.textContent; };
    var front = function () { var l = document.querySelectorAll('.cs-pagewrap:not([data-leaving]):not([data-gone]), .cs-sheet:not([data-leaving])'); return l[l.length - 1]; };
    var stays = function () {   /* what was tapped is still there: the same page or sheet in front, and on it the same element or its new copy (CS.CrossFade) */
      if (front() !== last.front) return false;
      var el = control(document.elementFromPoint(last.x, last.y));
      return !!el && (el === last.el || (el.nodeName === last.el.nodeName && name(el) === last.name));
    };
    var twice = function (e) {
      return !!last && down > last.at && down - last.at < MT.PRESS.TWICE && Math.abs(e.clientX - last.x) <= MT.PRESS.NEAR && Math.abs(e.clientY - last.y) <= MT.PRESS.NEAR && !stays();
    };
    document.addEventListener('mousedown', function (e) { if (again || twice(e)) e.preventDefault(); }, true);   /* the focus of a field comes with it */
    document.addEventListener('click', function (e) {
      if (swallow || (e.detail && (again || twice(e)))) { swallow = again = false; e.preventDefault(); e.stopPropagation(); return; }
      var el = e.detail ? control(e.target) : null;
      if (el) last = { at: e.timeStamp, x: e.clientX, y: e.clientY, el: el, name: name(el), front: front() };
    }, true);
  }
  /* Rise (performance pass, 2026-11-19): a CSS animation (.cs-rise in cs-ui.css) — 8 px up and fade in over 0.24 s on MT.EASE, each block
     0.03 s after the one before, at most 8 steps (= MT.RISE / MT.RISE_Y). Returns a class and a style, so merge them into the element's own. */
  CS.rise = function (i) { return CS.reduce ? {} : { className: 'cs-rise', style: { '--cs-rise-i': Math.min(i || 0, 8) } }; };
  CS.fade = function () { return { initial: { opacity: 0 }, animate: { opacity: 1, transition: MT.FADE }, exit: { opacity: 0, transition: MT.FADE } }; };

  /* ---- money: ₱ with thousands separators, no ".00" on whole amounts unless asked (owner) ---- */
  CS.peso = function (n, o) {
    o = o || {}; var neg = n < 0; n = Math.abs(+n || 0);
    var dec = o.dec != null ? o.dec : (Math.round(n * 100) % 100 ? 2 : 0);
    return (neg ? '−' : '') + '₱' + n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  };

  /* Icon: one-colour icon from the Figma set (Icon/*, 24 box), drawn with currentColor · name · size (16 | 20 | 24 | 32 | 48 | 64) · className */
  CS.Icon = function Icon(p) {
    return h('i', { className: CS.cx('cs-icon', p.size && p.size !== 24 && 'cs-icon--' + p.size, p.className), 'aria-hidden': true,
      style: Object.assign({ '--cs-src': 'url("' + CS.asset('icons/' + p.name + '.svg') + '")' }, p.style) });
  };
  /* Logo: a bank / e-wallet's logo (Figma Icons page → Logo/*, the owner's export of Perasure-handoff 12674:6975 — no background) · name
     (its slug: gcash, maya, bdo, … — shared/cs-ui/assets/logos) — 32 (scale900, owner 2026-11-18) in the List row's icon slot, its own colours, the same in Light and
     Dark; loaded lazily (a long bank list). CS.logoFor(label) finds the logo for a method's name (or null). */
  /* BrandLogo (PocoCash logo kit v1.1, shared/cs-ui/assets/brand — never rebuilt or retyped, VI "Usage"): kind = the file's name after
     "pococash-" (horizontal-color-on-ink, stacked-color-on-ink, symbol-black, app-icon …) · h (CSS height; the width follows) · alt.
     Lime only on Ink: the "color-on-ink" files go on Ink surfaces only; on white / paper / lime use the "-black" ones. */
  CS.BrandLogo = function BrandLogo(p) {
    return h('img', { className: CS.cx('cs-brandlogo', p.className), src: CS.asset('brand/pococash-' + (p.kind || 'horizontal-color-on-ink') + '.svg'),
      alt: p.alt == null ? 'PocoCash' : p.alt, draggable: false, decoding: 'async', style: Object.assign({ height: p.h || 'var(--space-900)' }, p.style) });
  };
  /* AppName: the app's name in a title row on the Ink brand top — the PocoCash lockup (colour on Ink); any other name stays text */
  CS.AppName = function AppName(p) {
    return !p.name || p.name === 'PocoCash' ? h('b', { className: 'cs-appname' }, h(CS.BrandLogo, { kind: 'horizontal-color-on-ink', h: 'var(--space-900)' }))
      : h(CS.Text, { t: 'heading-xsmall', as: 'b', style: { flex: '1 1 auto' } }, p.name);
  };
  CS.Logo = function Logo(p) {
    return h('img', { className: CS.cx('cs-logo', p.className), src: CS.asset('logos/' + p.name + '.svg'), alt: '', 'aria-hidden': true, draggable: false, loading: 'lazy', decoding: 'async', style: p.style });
  };
  /* every method's logo by its name in the lists (51: 6 e-wallets + 43 banks + 7-Eleven + QR Ph); a payment method's name may add " app" / " Online".
     Each file carries its optical size from Figma (owner, 2026-11-19: they should look the same size; logos on a block are cropped to their
     subject with radius 8) — an outer viewBox, so the img stays 32. */
  var LOGOS = { 'coins.ph': 'coins', 'gcash': 'gcash', 'grabpay': 'grabpay', 'maya': 'maya', 'omnipay': 'omnipay', 'shopeepay': 'shopeepay', 'allbank': 'allbank', 'asia united bank': 'aub', 'bangko mabuhay': 'bangkomabuhay', 'bank of commerce': 'bankcom', 'bdo unibank': 'bdo', 'bpi': 'bpi', 'bpi banko': 'banko', 'cebuana lhuillier bank': 'cebuana', 'chinabank': 'chinabank', 'chinabank savings': 'chinabanksavings', 'chinatrust bank': 'chinatrust', 'dcpay philippines': 'dcpay', 'dungganon bank': 'dungganon', 'eastwest bank': 'eastwest', 'eastwest rural bank': 'eastwestrural', 'equicom savings bank': 'equicom', 'gotyme bank': 'gotyme', 'hsbc': 'hsbc', 'ing bank': 'ing', 'isla bank': 'isla', 'landbank': 'landbank', 'malayan bank': 'malayan', 'maybank': 'maybank', 'metrobank': 'metrobank', 'netbank': 'netbank', 'one network bank': 'onb', 'ownbank': 'ownbank', 'partner rural bank': 'partnerrural', 'pbcom': 'pbcom', 'philippine business bank': 'pbb', 'philippine veterans bank': 'veterans', 'philtrust bank': 'philtrust', 'pnb': 'pnb', 'pnb savings bank': 'pnbsavings', 'psbank': 'psbank', 'quezon capital rural bank': 'quezoncapital', 'rcbc': 'rcbc', 'security bank': 'securitybank', 'sterling bank': 'sterling', 'sun savings bank': 'sunsavings', 'unionbank': 'unionbank', 'wealth bank': 'wealthbank', 'yuanta savings bank': 'yuanta',
    'paymaya': 'maya', 'coins': 'coins', 'bdo': 'bdo', 'cebuana lhuillier': 'cebuana', 'union bank': 'unionbank',
    '7-eleven': '7eleven', 'qr ph': 'qrph' };
  CS.logoFor = function (label) { var k = String(label || '').toLowerCase().replace(/ (app|online)$/, '').replace(/ · .*$/, ''); return LOGOS[k] || null; };
  /* LogoTile: a wallet's or bank's logo as a 48 tile on a dark ground, beside another tile (owner, 2026-12-28). Each logo is fitted by hand, in LOGO_TILE:
     own    it brings its own ground, so it is the tile itself; a number = how much larger it is drawn when its ground doesn't fill the box
     plain  it stands on a tile of ours: white in Light, a soft black gradient in Dark
     dark   the same, and in Dark it takes a second file, <name>-dark.svg, with its black or navy parts white (a ground of its own left out)
     A NEW LOGO needs its place here: look at it on both tiles in Dev Mode (Components → LogoTile → Every logo). Until it has one it stands on white in both themes, so it can always be read.
     name (as in the lists) · kind (bank: a bank icon when there is no logo) */
  var LOGO_TILE = { bankcom: 1, cebuana: 1, chinabanksavings: 1, dungganon: 1, ing: 1.07, isla: 1, ownbank: 1, pbb: 1, pbcom: 1, quezoncapital: 1, sunsavings: 1.02, veterans: 1 };
  'allbank aub bpi chinabank chinatrust coins dcpay eastwest eastwestrural equicom grabpay hsbc landbank malayan maya maybank omnipay partnerrural rcbc securitybank shopeepay sterling unionbank wealthbank yuanta'
    .split(' ').forEach(function (n) { LOGO_TILE[n] = 'plain'; });
  'bangkomabuhay banko bdo gcash gotyme metrobank netbank onb philtrust pnb pnbsavings psbank'.split(' ').forEach(function (n) { LOGO_TILE[n] = 'dark'; });
  CS.LogoTile = function LogoTile(p) {
    var n = CS.logoFor(p.name), look = LOGO_TILE[n], own = typeof look === 'number';
    return h('span', { className: CS.cx('cs-logotile', own && 'cs-logotile--own', n && !look && 'cs-logotile--new', p.className), 'aria-hidden': true },
      !n ? h(CS.Icon, { name: p.kind === 'bank' ? 'landmark' : 'wallet' })
        : look === 'dark' ? [h(CS.Logo, { key: 'light', name: n, className: 'cs-logotile__light' }), h(CS.Logo, { key: 'dark', name: n + '-dark', className: 'cs-logotile__dark' })]
        : h(CS.Logo, { name: n, style: own && look > 1 ? { transform: 'scale(' + look + ')' } : null }));
  };
  CS.LogoTile.names = function () { var seen = { '7eleven': 1, qrph: 1 };   /* one name for each logo money is sent to; those two are only ways to pay */
    return Object.keys(LOGOS).filter(function (k) { return seen[LOGOS[k]] ? false : (seen[LOGOS[k]] = 1); }); };
  /* preloadLogos(names): fetch and decode those methods' logos in idle time, so a sheet that lists them (the bank list) opens without
     decoding 40-odd images during its slide (owner, 2026-11-18: opening the bank list dropped frames) */
  var warmed = {};
  CS.preloadLogos = function (names) {
    var run = function () { (names || []).forEach(function (x) { var s = CS.logoFor(x); if (!s || warmed[s]) return; warmed[s] = 1;
      var i = new Image(); i.decoding = 'async'; i.src = CS.asset('logos/' + s + '.svg'); if (i.decode) i.decode().catch(function () {}); }); };
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 1500 }); else setTimeout(run, 300);
  };
  /* Art: an illustration (owner 2026-12-21: flat character scenes, one bearded man in a purple jacket doing what the screen means;
     never money; DESIGN.md → Illustrations) · name (e.g. no-loans, hero-borrow, quick-repay) · className · alt. The character art is
     one transparent file that works in Light and Dark. Only the older quick-* tiles still have a Dark artwork (<name>-dark.webp): both are
     drawn and the theme shows one (--cs-art-light / --cs-art-dark, so a nested data-theme wins); the hidden one is lazy, so it only loads
     when shown. ART_V changes when the files are redrawn, so a phone that cached the old art loads the new one. */
  var ART_V = '20261221d';
  var ART_DARK = {};
  'quick-history quick-repay'
    .split(' ').forEach(function (n) { ART_DARK[n] = 1; });
  CS.Art = function Art(p) {
    var img = function (n, cls, hide) { return h('img', { key: n, className: CS.cx('cs-art', cls, p.className), src: CS.asset('art/' + n + '.webp?v=' + ART_V), alt: hide ? '' : (p.alt || ''),
      'aria-hidden': hide || undefined, draggable: false, loading: 'lazy', decoding: 'async', style: p.style }); };
    if (!ART_DARK[p.name]) return img(p.name);
    return [img(p.name, 'cs-art--light'), img(p.name + '-dark', 'cs-art--dark', true)];
  };
  /* Text: a text style from Figma (tokens: .cs-t-*) · as (tag) · t (style, e.g. 'label-medium', 'mono-display-large') · className · children */
  CS.Text = function Text(p) {
    return h(p.as || 'span', { className: CS.cx('cs-t-' + (p.t || 'paragraph-medium'), p.num && 'cs-num', p.className), style: p.style }, p.children);
  };
  var T = CS.Text;

  /* Button (Figma 10:42): full width, 56 high · label · variant: primary (Lime, Ink text) | onbrand (on the Ink brand top: Lime, Ink text) | brand | secondary | tertiary · disabled · icon · onClick */
  CS.Button = function Button(p) {
    return h(CS.m.button, Object.assign({ type: 'button', className: CS.cx('cs-btn', 'cs-btn--' + (p.variant || 'primary'), 'cs-t-label-large', p.className),
      disabled: !!p.disabled, onClick: p.disabled ? undefined : p.onClick, style: p.style }, p.disabled ? {} : CS.press()),
      p.icon ? h(CS.Icon, { name: p.icon, size: 20 }) : null, p.label || p.children);
  };
  /* PillButton (10:73): secondary | primary | brand | white (the Pay calendar's Today, on yellow) | tertiary (one grey darker, on a grey block: From contacts) | text (no fill: Account's Log out) · size: small (36) | large (48) · label · icon · disabled · onClick */
  CS.PillButton = function PillButton(p) {
    var lg = p.size === 'large';
    return h(CS.m.button, Object.assign({ type: 'button', className: CS.cx('cs-pill', 'cs-pill--' + (p.variant || 'secondary'), lg && 'cs-pill--large', lg ? 'cs-t-label-medium' : 'cs-t-label-small', p.className),
      disabled: !!p.disabled, onClick: p.disabled ? undefined : p.onClick, style: p.style }, p.disabled ? {} : CS.press()),
      p.icon ? h(CS.Icon, { name: p.icon, size: lg ? 20 : 16 }) : null, p.label || p.children);
  };
  /* CircleButton (10:110): + disabled · type (submit in a form) · icon · look: filled | floating | inverse | onbrand (owner 2026-12-23: the top right of Home, Pay and
     Account — just the white icon 24, no circle, in a 48 tap area, its edge on the page margin) · on (onbrand: a button that stays on, the Pay calendar: Lime)
     · size: 36 | 48 | 56 · label (for screen readers) · onClick */
  CS.CircleButton = function CircleButton(p) {
    var s = p.size || 36;
    return h(CS.m.button, Object.assign({ type: p.type || 'button', disabled: p.disabled, className: CS.cx('cs-circle', 'cs-circle--' + (p.look || 'filled'), s !== 36 && 'cs-circle--' + s, p.on && 'is-on', p.disabled && 'is-disabled', p.className),
      'aria-label': p.label || p.icon, 'aria-pressed': p.on == null ? undefined : !!p.on, onClick: p.onClick, style: p.style }, p.disabled ? {} : CS.press(true)), h(CS.Icon, { name: p.icon }));
  };
  /* Badge (18:126): label · tone: neutral | positive | accent | negative | brand | warning */
  CS.Badge = function Badge(p) {
    return h('span', { className: CS.cx('cs-badge', p.tone && p.tone !== 'neutral' && 'cs-badge--' + p.tone, 'cs-t-label-xsmall', p.className) }, p.label || p.children);
  };
  /* MaskTrack (owner, 2026-11-19): the sliding selection of a group of options — Side rail, Segmented. The options are drawn twice:
     the track in the unselected colours, and a copy in the selected colours inside a window (its fill: layerClass) that sits on the selected
     option — a mask: while it moves, what is inside is in the selected colours and the rest stays unselected, so a label never turns white before
     the box reaches it. Light on purpose (owner: it dropped frames): only transforms move — the window one way, the copy inside it the other —
     so the compositor does the work; a tap is a CSS transition (0.28 s, MT.EASE — no JS per frame), a drag writes one transform per animation
     frame and never re-renders React. With drag, the box can be held and moved with a finger; let go and it settles on the nearest option.
     items · on (index) · onChange(i) · render(item, i, copy) → an option's content · itemClass(item, i) · disabled(item, i) · box (a selector inside
     an option for the box; default the whole option) · axis: y | x · drag · className (the outer box) ·
     trackClass (the options' row / column — on the track and on the copy, so they line up) · layerClass (the window: fill, colours; give it a
     border-radius) · role · itemRole (tab) · label */
  CS.MaskTrack = function MaskTrack(p) {
    var wrap = R.useRef(null), base = R.useRef(null), win = R.useRef(null), copy = R.useRef(null), rects = R.useRef([]), pos = R.useRef(null);
    var drag = R.useRef(null), dragged = R.useRef(false), ready = R.useRef(false), items = p.items || [], y = p.axis !== 'x', onRef = R.useRef(p.on); onRef.current = p.on;
    var dis = function (i) { return !!(p.disabled && p.disabled(items[i], i)); };
    function measure() {   /* offsets only (no getBoundingClientRect per option); runs on mount, on a change and when the track resizes */
      var b = base.current; if (!b) return;
      rects.current = [].map.call(b.children, function (el) {
        var g = (p.box && el.querySelector(p.box)) || el, x = 0, t = 0;
        for (var n = g; n && n !== b; n = n.offsetParent) { x += n.offsetLeft; t += n.offsetTop; }
        return { x: x, y: t, w: g.offsetWidth, h: g.offsetHeight };
      });
      copy.current.style.width = b.offsetWidth + 'px';
    }
    function put(r, anim) {   /* write the window and its copy: one transform each (+ the size, which only changes between options of different sizes) */
      var w = win.current, c = copy.current; if (!w) return;
      w.classList.toggle('is-anim', !!anim && !CS.reduce); w.classList.toggle('is-none', !r);
      if (!r) return; pos.current = r;
      w.style.transform = 'translate3d(' + r.x + 'px,' + r.y + 'px,0)'; c.style.transform = 'translate3d(' + (-r.x) + 'px,' + (-r.y) + 'px,0)';
      if (w.style.width !== r.w + 'px') w.style.width = r.w + 'px'; if (w.style.height !== r.h + 'px') w.style.height = r.h + 'px';
    }
    function settle(i, anim) { put(dis(i) ? null : rects.current[i] || null, anim); }
    R.useLayoutEffect(function () { measure(); settle(p.on, ready.current); ready.current = true; }, [p.on, items.length]);
    R.useEffect(function () {
      if (!window.ResizeObserver) return;
      var ro = new ResizeObserver(function () { measure(); if (!drag.current) settle(onRef.current, false); }); ro.observe(base.current);
      return function () { ro.disconnect(); };
    }, []);
    R.useEffect(function () {
      if (!p.drag) return; var el = wrap.current, raf = 0, last = 0;
      function local(e) { var br = base.current.getBoundingClientRect(); return { x: e.clientX - br.left, y: e.clientY - br.top }; }
      function hit(e) { var r = pos.current, q = local(e); return !!r && q.x >= r.x && q.x <= r.x + r.w && q.y >= r.y && q.y <= r.y + r.h; }
      function guard(e) { if (hit(e.touches[0])) e.stopPropagation(); }   /* holding the box: keep the sheet's drag out of it */
      function down(e) {
        if (e.button || !hit(e)) return; e.stopPropagation(); var r = pos.current, rs = rects.current, first = rs[0], end = rs[rs.length - 1];
        drag.current = { id: e.pointerId, p0: y ? e.clientY : e.clientX, a0: y ? r.y : r.x, lo: y ? first.y : first.x, hi: (y ? end.y + end.h - r.h : end.x + end.w - r.w), r: r, moved: false };
        try { el.setPointerCapture(e.pointerId); } catch (x) { /* not an active pointer (synthetic events) */ }
      }
      function frame() {   /* at most one write per frame */
        raf = 0; var d = drag.current; if (!d) return; var a = Math.max(d.lo, Math.min(d.hi, d.a0 + last));
        put(y ? { x: d.r.x, y: a, w: d.r.w, h: d.r.h } : { x: a, y: d.r.y, w: d.r.w, h: d.r.h }, false);
      }
      function move(e) {
        var d = drag.current; if (!d || e.pointerId !== d.id) return; last = (y ? e.clientY : e.clientX) - d.p0;
        if (!d.moved && Math.abs(last) < 4) return; d.moved = true; if (!raf) raf = requestAnimationFrame(frame);
      }
      function up(e) {
        var d = drag.current; if (!d || e.pointerId !== d.id) return; drag.current = null; if (raf) { cancelAnimationFrame(raf); raf = 0; } if (!d.moved) return;
        dragged.current = true; setTimeout(function () { dragged.current = false; }, 0);
        var r = pos.current, c = y ? r.y + r.h / 2 : r.x + r.w / 2, best = -1, bd = 1e9;
        rects.current.forEach(function (q, i) { if (dis(i)) return; var m = y ? q.y + q.h / 2 : q.x + q.w / 2; if (Math.abs(m - c) < bd) { bd = Math.abs(m - c); best = i; } });
        if (best < 0 || best === onRef.current) settle(onRef.current, true); else if (p.onChange) p.onChange(best);
      }
      el.addEventListener('touchstart', guard, { passive: true }); el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      return function () { if (raf) cancelAnimationFrame(raf); el.removeEventListener('touchstart', guard); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
    }, [p.drag, items.length]);
    var cls = function (it, i) { return CS.cx('cs-mtrack__item', p.itemClass && p.itemClass(it, i), i === p.on && 'is-on', dis(i) && 'is-off'); };
    return h('div', { ref: wrap, className: CS.cx('cs-mtrack', p.drag && 'cs-mtrack--drag', p.className), role: p.role, 'aria-label': p.label },
      h('div', { ref: base, className: CS.cx('cs-mtrack__base', p.trackClass) }, items.map(function (it, i) {
        var a = { key: i, type: 'button', className: cls(it, i), disabled: dis(i), onClick: function () { if (!dragged.current && p.onChange) p.onChange(i); } };
        if (p.itemRole) { a.role = p.itemRole; a['aria-selected'] = i === p.on; } else if (i === p.on) a['aria-current'] = 'true';
        return h('button', a, p.render(it, i, false));
      })),
      h('div', { ref: win, className: CS.cx('cs-mtrack__win is-none', p.layerClass), 'aria-hidden': true },
        h('div', { ref: copy, className: CS.cx('cs-mtrack__copy', p.trackClass) }, items.map(function (it, i) { return h('span', { key: i, className: cls(it, i) }, p.render(it, i, true)); }))));
  };
  /* Chip (18:115): label · on · disabled · icon · caret (a chevron for a menu) · onClick */
  CS.Chip = function Chip(p) {
    return h(CS.m.button, Object.assign({ type: 'button', className: CS.cx('cs-chip', p.on && 'is-on', 'cs-t-label-small', p.className), disabled: !!p.disabled,
      'aria-pressed': !!p.on, onClick: p.disabled ? undefined : p.onClick }, p.disabled ? {} : CS.press()),
      p.icon ? h(CS.Icon, { name: p.icon, size: 16 }) : null, p.label, p.caret ? h(CS.Icon, { name: 'chevron-down', size: 16 }) : null);
  };
  /* Toggle (18:131): on · onChange(next) · label (screen readers) · locked (shown as it is, can't be changed: a permission the app needs) */
  CS.Toggle = function Toggle(p) {
    return h('button', { type: 'button', role: 'switch', 'aria-checked': !!p.on, 'aria-label': p.label, disabled: !!p.locked, className: CS.cx('cs-toggle', p.on && 'is-on', p.className),
      onClick: function (e) { e.stopPropagation(); p.onChange && p.onChange(!p.on); } },
      h(CS.m.span, { className: 'cs-toggle__thumb', animate: { x: p.on ? CS.rem(20) : 0 }, transition: MT.LAYOUT, initial: false }));
  };
  /* Radio (18:135) · Check (18:140): on · onClick */
  CS.Radio = function Radio(p) { return h('span', { role: 'radio', 'aria-checked': !!p.on, className: CS.cx('cs-radio', p.on && 'is-on', p.className), onClick: p.onClick }); };
  CS.Check = function Check(p) {
    return h('span', { role: 'checkbox', 'aria-checked': !!p.on, className: CS.cx('cs-check', p.on && 'is-on', p.className), onClick: p.onClick },
      p.on ? h(CS.Icon, { name: 'check', size: 16 }) : null);
  };
  /* Divider (30:285): inset 0 | 16 | 64 · Band (30:278): the 8 px grey band between page sections */
  CS.Divider = function Divider(p) { return h('div', { className: CS.cx('cs-divider', p.inset && 'cs-divider--' + p.inset, p.className), role: 'separator' }); };
  CS.Band = function Band(p) { return h('div', { className: CS.cx('cs-band', p.className) }); };
  /* Avatar (30:277): size 40 | 48 (Account's profile card) | 64 | 96 · icon (default user) — the app never shows the person's name (owner) */
  CS.Avatar = function Avatar(p) {
    return h('span', { className: CS.cx('cs-avatar', p.size && p.size !== 40 && 'cs-avatar--' + p.size, p.className) }, h(CS.Icon, { name: p.icon || 'user' }));
  };
  /* KV (30:264): k · v · type: default | total | positive | strike (old: the struck value before v) · num (v in the number font) */
  /* KV (KV row 30:264): k · v · old (a struck-through earlier value, before v) · type: total | positive | detail (272:5: the small, lighter
     line of a breakdown — 14/20, key tertiary, value secondary) | long (an address: the label on top, the value under it, wrapping) */
  CS.KV = function KV(p) {
    var total = p.type === 'total', ts = total ? 'label-large' : p.type === 'detail' ? 'paragraph-small' : 'paragraph-medium';
    return h('div', { className: CS.cx('cs-kv', p.type && 'cs-kv--' + p.type, p.className) },
      h(T, { t: ts, className: 'cs-kv__k' }, p.k),
      h('span', { className: 'cs-kv__v' }, p.old ? h(T, { t: ts, className: 'cs-kv__old' }, p.old) : null, h(T, { t: ts }, p.v)));
  };
  CS.KVs = function KVs(p) { return h('div', { className: CS.cx('cs-kvs', p.className) }, p.children); };
  /* Stack: a column of children with a token gap (100 | 300 | 500 | 600 | 700 | 800 | 1000) and the page margin (pad) — layout only */
  CS.Stack = function Stack(p) {
    return h(p.as || 'div', { className: CS.cx('cs-stack', p.gap && 'cs-gap-' + p.gap, p.pad && 'cs-pad', p.className), style: p.style }, p.children);
  };
  /* Spinner (Figma: Loader · Spinner): the brand ring that turns while something loads · size (rem px, 40) */
  CS.Spinner = function Spinner(p) {
    var sz = CS.rem(p.size || 40);
    /* turns with a CSS animation (.cs-spinner in cs-ui.css: one turn per 0.9 s, linear) — the compositor runs it, not JavaScript (2026-11-19) */
    return h('span', { className: 'cs-spinner', style: { width: sz, height: sz }, role: 'progressbar', 'aria-label': tx('ui.loading') });
  };
  /* Rise: children rise in one after another when it appears · i (where this block is in the page's order) */
  /* CrossFade (owner 2026-11-21, the Pay calendar switch): swaps its content when k changes — the old content (kept for a moment, laid over,
     not clickable) fades out moving away while the new one comes in from the other side a beat later. CSS only (transform + opacity), the
     first render does not animate. · k (what is shown) · dir: up (the default: the new rises, the old lifts) | next (from the right) | prev
     (from the left) · className (the box) · innerClass (the content's box, e.g. a stack) · delay (ms, for the new one) */
  CS.CrossFade = function CrossFade(p) {
    var st = R.useState({ k: p.k, n: 0, prev: null, dir: p.dir || 'up' }), s = st[0], kids = R.useRef(p.children);
    if (s.k !== p.k) { s = { k: p.k, n: s.n + 1, prev: kids.current, dir: p.dir || 'up' }; st[1](s); }
    kids.current = p.children;
    R.useEffect(function () {
      if (!s.prev) return;
      var t = setTimeout(function () { st[1](function (o) { return o.n === s.n ? Object.assign({}, o, { prev: null }) : o; }); }, MT.CROSS.AT + MT.CROSS.IN);
      return function () { clearTimeout(t); };
    }, [s.n]);
    return h('div', { className: CS.cx('cs-xf', 'cs-xf--' + s.dir, p.className) },
      s.prev ? h('div', { key: 'o' + s.n, className: CS.cx('cs-xf__out', p.innerClass), 'aria-hidden': true, inert: '' }, s.prev) : null,
      h('div', { key: 'i' + String(p.k), className: CS.cx('cs-xf__cur', s.n > 0 && 'cs-xf__in', p.innerClass), style: p.delay ? { '--cs-xf-delay': p.delay + 'ms' } : null }, p.children));
  };
  /* Morph (owner 2026-11-21, after PeraSure's card morph — samgestudio-dev/Perasure .claude/skills/perasure-card-morph): a keyed swap driven
     by ONE progress k on the MORPH spring (0 = the old content, 1 = the new). Its change event writes the styles straight to the two layers
     (no renders per frame): the old one is gone by win[0] (lifting rise[0]), the new one arrives between win[1] and win[2] (rising
     rise[1]) — smoothstep windows that overlap, so the place is never empty; no blur (owner). A change back mid-way re-targets the same k,
     so the reversal is smooth. Only transform / opacity; will-change only while it runs.
     · k (key) · children (the current key's content) — or panes: { key: element } to keep every pane mounted, each on its own GPU layer
     kept painted (the hidden ones laid over at opacity 0, inert), so a switch mounts nothing, re-renders nothing and repaints nothing —
     on a slow phone it only composites · win [outEnd, inStart, inEnd] (default [0.4, 0.2, 0.75])
     · rise [out, in] px (default [-8, 10]) · className · innerClass */
  function ss(a, b, k) { var t = Math.max(0, Math.min(1, (k - a) / (b - a))); return t * t * (3 - 2 * t); }
  CS.Morph = function Morph(p) {
    var win = p.win || [0.4, 0.2, 0.75], rise = p.rise || [-8, 10];
    var style = function (role, k) {
      if (role === 'out') { var o = ss(0, win[0], k); return { o: 1 - o, y: rise[0] * o }; }
      var e = ss(win[1], win[2], k); return { o: e, y: rise[1] * (1 - e) };
    };
    var mv = M.useMotionValue(0), st = R.useState({ a: p.k, b: null }), s = st[0], kids = R.useRef({}), refs = R.useRef({}), sref = R.useRef(s), anim = R.useRef(null), live = R.useRef(false);
    sref.current = s;
    if (!p.panes) kids.current[p.k] = p.children;
    var paint = function (k) {
      if (!live.current) return;
      var S = sref.current;
      [[S.a, 'out'], [S.b, 'in']].forEach(function (x) {
        var el = refs.current[x[0]]; if (!el) return; var v = style(x[1], k);
        el.style.opacity = v.o; el.style.transform = v.y ? 'translate3d(0,' + v.y.toFixed(2) + 'px,0)' : '';
      });
    };
    R.useEffect(function () { var off = mv.on('change', paint); return function () { off(); if (anim.current) anim.current.stop(); }; }, []);
    var each = function (f) { var S = sref.current; [S.a, S.b].forEach(function (key) { var el = key != null && refs.current[key]; if (el) f(el); }); };
    /* settle: the target becomes the only visible layer (React resets the inline styles), k back to 0 without painting */
    var settle = function (key) { live.current = false; each(function (el) { if (!p.panes) el.style.willChange = ''; }); mv.jump(0); st[1]({ a: key, b: null }); };
    /* the layers' opacity / transform are only ever written here and in paint (never by React's style prop, which would not know what
       paint wrote): at rest the current layer is plain, every other one at opacity 0; a morph about to start shows its first frame */
    R.useLayoutEffect(function () {
      if (live.current) return;
      var S = sref.current;
      Object.keys(refs.current).forEach(function (key) {
        var el = refs.current[key], role = S.b != null ? (key === String(S.a) ? 'out' : key === String(S.b) ? 'in' : null) : null;
        if (role) { var v = style(role, 0); el.style.opacity = v.o; el.style.transform = v.y ? 'translate3d(0,' + v.y + 'px,0)' : ''; }
        else { el.style.opacity = key === String(p.k) && S.b == null ? '' : key === String(S.a) && S.b == null ? '' : '0'; el.style.transform = ''; }
      });
    });
    var run = function (to, key) {
      if (anim.current) anim.current.stop();
      live.current = true; if (!p.panes) each(function (el) { el.style.willChange = 'transform, opacity'; });
      if (CS.reduce) { settle(key); return; }
      var c = anim.current = M.animate(mv, to, Object.assign({}, MT.MORPH, { restDelta: 0.002, restSpeed: 0.02 }));
      c.then(function () { if (anim.current === c) { anim.current = null; settle(key); } });
    };
    R.useLayoutEffect(function () {
      if (!s.b && p.k === s.a) return;
      if (s.b && p.k === s.b) { run(1, p.k); return; }
      if (s.b && p.k === s.a) { run(0, p.k); return; }   /* back mid-way: the same k turns round */
      var from = s.b && mv.get() > 0.5 ? s.b : s.a;
      if (anim.current) { anim.current.stop(); anim.current = null; }
      live.current = false; mv.jump(0); st[1]({ a: from, b: p.k });
    }, [p.k]);
    R.useLayoutEffect(function () { if (s.b != null && p.k === s.b && !anim.current) { live.current = true; paint(0); run(1, s.b); } }, [s.b]);
    var setRef = R.useRef({});   /* one stable ref callback per key (a new one each render would detach and re-attach every time) */
    var refFor = function (key) { return setRef.current[key] || (setRef.current[key] = function (el) { if (el) refs.current[key] = el; else delete refs.current[key]; }); };
    var layer = function (key, content) {
      var cur = key === p.k;
      return h('div', { key: 'k' + String(key), ref: refFor(key),
        className: CS.cx('cs-morph__layer', !cur && 'cs-morph__layer--off', p.innerClass), 'aria-hidden': cur ? undefined : true, inert: cur ? undefined : '' }, content);
    };
    var keys = p.panes ? Object.keys(p.panes) : [s.a].concat(s.b != null ? [s.b] : []);
    return h('div', { className: CS.cx('cs-morph', p.panes && 'cs-morph--panes', p.className) }, keys.map(function (key) {
      return layer(key, p.panes ? p.panes[key] : kids.current[key]);
    }));
  };
  CS.Rise = function Rise(p) {   /* a plain div with the .cs-rise CSS animation (no Motion component to set up per block) · off: no rise */
    var r = p.off ? {} : CS.rise(p.i);
    return h('div', { className: CS.cx(r.className, p.className) || undefined, style: r.style ? Object.assign({}, r.style, p.style) : p.style }, p.children);
  };
})();
