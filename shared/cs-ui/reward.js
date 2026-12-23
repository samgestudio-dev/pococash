/* @handoff reference (behaviour) · the amounts come from the page (data.js; the server's in production) */
/* PocoCash UI — StepReward (owner 2026-12-22, option B "圆环满屏"): an applying step is done and the amount grows. Ink fills the screen, the
   ring gains one of its five pieces, the amount in the middle rolls to the new one, then it leaves by itself. The next page is put in place
   underneath (onCover), so there is no page turn to see. Only transform and opacity move (a piece is an arc that turns out of its own first end, not
   a stroke being drawn), every time is MT.REWARD, and with reduced motion it only fades. Colours from the tokens, always the Ink brand top. */
(function () {
  'use strict';
  var tx = window.CS_I18N.tx;   /* every text a person reads is a string: shared/strings/en.js, tl.js */
  var R = window.React, CS = window.CS, h = CS.h, T = CS.Text, MT = CS.MT;
  var SIZE = 176, C = SIZE / 2, RAD = 80, W = 12;   // the ring's artwork (viewBox units = design px)
  function at(deg, r) { var a = (deg - 90) * Math.PI / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; }
  function n2(x) { return x.toFixed(2); }
  /* one piece, from the top: its share of the circle less a 5° gap and the round ends (edge = where the middle of an end sits) */
  var EDGE = 2.5 + (W / 2) / RAD * 180 / Math.PI;
  function arc(of) {
    var a = at(EDGE, RAD), b = at(360 / of - EDGE, RAD);
    return 'M' + n2(a[0]) + ' ' + n2(a[1]) + ' A' + RAD + ' ' + RAD + ' 0 0 1 ' + n2(b[0]) + ' ' + n2(b[1]);
  }
  /* the window the new piece grows in (percent of the ring's box; it reaches past the box): from the middle of its first end, so what is still
     behind it stays hidden, to the end of its share. A dot on that line keeps the first end round and in place while the arc comes out of it. */
  function wedge(of) {
    var s = 360 / of, p = [[C, C]]; [EDGE, (EDGE + s) / 2, s].forEach(function (d) { p.push(at(d, SIZE)); });
    return 'polygon(' + p.map(function (x) { return n2(x[0] / SIZE * 100) + '% ' + n2(x[1] / SIZE * 100) + '%'; }).join(',') + ')';
  }
  function svg(props, kids) { return h('svg', Object.assign({ viewBox: '0 0 ' + SIZE + ' ' + SIZE, 'aria-hidden': 'true' }, props), kids); }

  /* StepReward · step (the one just done, 1–of) · of (5) · from, to (the amounts as text) · add ("+₱500") · title
     ("Details added") · note ("Final amount after review") · onCover() once: the screen is covered, change the page underneath · onDone() once: it
     has faded out · still (the end state, stays). A tap, Enter, Space or Esc skips. The last step closes the ring, with one ripple.
     then ({ title, note, button }, owner 2026-12-23: the last step, once everything is sent): the amount turns into a check in the ring's lime, the text into
     these two lines, and it stays until the button (or Enter, Space, Esc). A tap before that goes straight to the check, never past it. */
  CS.StepReward = function StepReward(p) {
    var box = R.useRef(null), last = R.useRef(p), run = R.useRef({}), of = p.of || 5, end = p.step >= of, fin = R.useState(!!(p.still && p.then)), then = fin[0];
    last.current = p;
    function cover() { var u = run.current; if (u.covered) return; u.covered = true; if (last.current.onCover) last.current.onCover(); }
    function leave() {
      var u = run.current; if (u.leaving || last.current.still) return;
      u.leaving = true; clearTimeout(u.t1); clearTimeout(u.t2);
      if (!u.covered) { cover(); }
      box.current.classList.add('is-leaving'); CS.tintTop();   // the phone's bar goes with it
      var now = getComputedStyle(box.current).opacity;   // skipped while it was still coming in: go out from there
      u.list.push(u.out = box.current.animate([{ opacity: now }, { opacity: 0 }], { duration: MT.REWARD.OUT * MT.SLOW, easing: 'linear', fill: 'forwards' }));
      u.out.onfinish = function () { if (last.current.onDone) last.current.onDone(); };
    }
    function next() {   /* its time is up, or a tap: on to the check when there is one, otherwise out */
      var u = run.current; if (last.current.still || u.then) return;
      if (!last.current.then) { leave(); return; }
      u.then = true; clearTimeout(u.t2); u.list.forEach(function (a) { a.finish(); }); cover(); fin[1](true);
    }
    var E = CS.bezier(MT.EASE), SOFT = CS.bezier(MT.EASE_SOFT), k = MT.SLOW;
    function play(sel, frames, dur, delay, ease, fill) {
      var el = sel ? box.current.querySelector(sel) : box.current; if (!el) return;
      var a = el.animate(frames, { duration: dur * k, delay: (delay || 0) * k, easing: ease || E, fill: fill || 'both' });
      run.current.list.push(a); return a;
    }
    /* the amount and its text fade out, the check is wiped in from its left end (a window and what is in it move against each other), the two lines and the button rise */
    R.useLayoutEffect(function () {
      if (!then || p.still) return;
      var V = MT.REWARD, up = CS.reduce ? 'none' : 'translateY(' + CS.rem(MT.RISE_Y) + ')', rise = [{ transform: up, opacity: 0 }, { transform: CS.reduce ? 'none' : 'translateY(0)', opacity: 1 }];
      play('.cs-reward__roll', [{ opacity: 1 }, { opacity: 0 }], V.THEN_OUT, 0, 'linear');
      play('.cs-reward__text', [{ opacity: 1 }, { opacity: 0 }], V.THEN_OUT, 0, 'linear');
      if (CS.reduce) play('.cs-reward__wipe', [{ opacity: 0 }, { opacity: 1 }], V.THEN_IN, V.THEN_OUT, 'linear');
      else {
        play('.cs-reward__wipe', [{ transform: 'translateX(-68%)' }, { transform: 'translateX(-30%)' }], V.CHECK, V.THEN_OUT, SOFT);
        play('.cs-reward__check', [{ transform: 'translateX(68%)' }, { transform: 'translateX(30%)' }], V.CHECK, V.THEN_OUT, SOFT);
      }
      play('.cs-reward__then', rise, V.THEN_IN, V.THEN_OUT);
      play('.cs-reward__foot', rise, V.THEN_IN, V.THEN_OUT + V.CHECK / 2);
    }, [then]);
    R.useLayoutEffect(function () {
      if (p.still) return;
      var u = run.current = { list: [] }, V = MT.REWARD, fade;
      fade = play(null, [{ opacity: 0 }, { opacity: 1 }], V.IN, 0, 'linear');
      if (!CS.reduce) {
        play('.cs-reward__ring', [{ transform: 'scale(0.92)' }, { transform: 'scale(1)' }], V.RING);
        play('.cs-reward__piece', [{ opacity: 0 }, { opacity: 1 }], V.DOT, V.FILL_AT, 'linear');
        play('.cs-reward__new', [{ transform: 'rotate(' + -(360 / of - 2 * EDGE) + 'deg)' }, { transform: 'rotate(0deg)' }], V.FILL, V.FILL_AT, SOFT);
        /* 130%: a line (40) and the soft edge of the window (12), so each amount is fully out of sight at its far end */
        play('.cs-reward__from', [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-130%)', opacity: 1 }], V.ROLL, V.ROLL_AT, SOFT);
        play('.cs-reward__to', [{ transform: 'translateY(130%)' }, { transform: 'translateY(0)' }], V.ROLL, V.ROLL_AT, SOFT);
        play('.cs-reward__add', [{ transform: 'translateY(' + CS.rem(MT.RISE_Y * 2) + ')', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], V.ADD, V.ADD_AT);
        if (end) {
          play('.cs-reward__full', [{ opacity: 0 }, { opacity: 1 }], V.IN, V.FILL_AT + V.FILL, 'linear');
          play('.cs-reward__ripple', [{ transform: 'scale(1.08)', opacity: 0.6 }, { transform: 'scale(1.7)', opacity: 0 }], V.RIPPLE, V.FILL_AT + V.FILL, null, 'forwards');   /* hidden until it starts, at the ring's outer edge: never a line across the gaps */
        }
      }
      box.current.focus({ preventScroll: true });
      fade.onfinish = cover;   /* only once nothing shows through; the timer is for a page the phone doesn't draw */
      u.t1 = setTimeout(cover, (V.IN + V.LATE) * k);
      u.t2 = setTimeout(next, (end ? V.HOLD_LAST : V.HOLD) * k);
      return function () { clearTimeout(u.t1); clearTimeout(u.t2); fade.onfinish = null; if (u.out) u.out.onfinish = null; u.list.forEach(function (x) { x.cancel(); }); };
    }, []);
    function key(e) { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (then) leave(); else next(); } }

    var d = arc(of), clip = wedge(of), s = 360 / of, first = at(EDGE, RAD), all = [], on = [];
    for (var i = 0; i < of; i++) {
      var piece = h('path', { key: i, d: d, strokeWidth: W, transform: 'rotate(' + i * s + ' ' + C + ' ' + C + ')' });
      all.push(piece); if (i < p.step - 1) on.push(piece);
    }
    return h('div', { ref: box, className: CS.cx('cs-reward', then && 'is-then', p.className), 'data-theme': 'light', tabIndex: -1, onClick: then ? undefined : next, onKeyDown: key },
      h('div', { className: 'cs-reward__say', role: 'status' }, then ? p.then.title + '. ' + p.then.note + '.' : tx('ui.soFar', { title: p.title, add: p.add, total: p.to, note: p.note })),
      h('div', { className: 'cs-reward__ring', 'aria-hidden': true },
        svg({ className: 'cs-reward__track' }, all), svg({ className: 'is-lime' }, on),
        h('div', { className: 'cs-reward__piece', style: { transform: 'rotate(' + (p.step - 1) * s + 'deg)' } },
          h('div', { className: 'cs-reward__clip', style: { clipPath: clip } }, svg({ className: 'is-lime cs-reward__new' }, h('path', { d: d, strokeWidth: W }))),
          svg({ className: 'is-dot' }, h('circle', { cx: first[0], cy: first[1], r: W / 2 }))),
        end ? svg({ className: 'is-lime cs-reward__ripple' }, h('circle', { cx: C, cy: C, r: RAD, strokeWidth: W / 4 })) : null,
        end ? svg({ className: 'is-lime cs-reward__full' }, h('circle', { cx: C, cy: C, r: RAD, strokeWidth: W })) : null,
        h('div', { className: 'cs-reward__mid' },
          h('div', { className: 'cs-reward__roll' }, h(T, { t: 'heading-large', num: true, className: 'cs-reward__to' }, p.to),
            h(T, { t: 'heading-large', num: true, className: 'cs-reward__from' }, p.from))),
        p.then ? h('div', { className: 'cs-reward__wipe cs-reward__after' }, svg({ className: 'is-lime cs-reward__check' }, h('path', { d: 'M65 90 L82 107 L113 73', strokeWidth: W, strokeLinejoin: 'round' }))) : null),
      h('div', { className: 'cs-reward__texts', 'aria-hidden': true }, h('div', { className: 'cs-reward__text' }, h(T, { t: 'label-medium', num: true, className: 'cs-reward__add' }, p.add),
        h(T, { t: 'heading-xsmall', className: 'cs-reward__title' }, p.title), h(T, { t: 'paragraph-small', className: 'cs-reward__note' }, p.note)),
        p.then ? h('div', { className: 'cs-reward__then cs-reward__after' }, h(T, { t: 'heading-small' }, p.then.title), h(T, { t: 'paragraph-medium', className: 'cs-reward__note' }, p.then.note)) : null),
      p.then ? h('div', { className: 'cs-reward__foot cs-reward__after' }, h(CS.Button, { variant: 'onbrand', label: p.then.button, onClick: leave })) : null);
  };
})();
