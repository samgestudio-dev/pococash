/* @handoff reference (behaviour) · the amounts come from the page (data.js; the server's in production) */
/* PocoCash UI — StepReward (owner 2026-12-22, option B "圆环满屏"): an applying step is done and the amount grows. Ink fills the screen, the
   ring gains one of its five pieces, the amount in the middle rolls to the new one, then it leaves by itself. The next page is put in place
   underneath (onCover), so there is no page turn to see. Only transform and opacity move (a piece is an arc that turns into its own wedge, not
   a stroke being drawn), every time is MT.REWARD, and with reduced motion it only fades. Colours from the tokens, always the Ink brand top. */
(function () {
  'use strict';
  var R = window.React, CS = window.CS, h = CS.h, T = CS.Text, MT = CS.MT;
  var SIZE = 176, C = SIZE / 2, RAD = 80, W = 12;   // the ring's artwork (viewBox units = design px)
  function at(deg, r) { var a = (deg - 90) * Math.PI / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; }
  function n2(x) { return x.toFixed(2); }
  /* one piece, from the top: its share of the circle less a 5° gap and the round ends */
  function arc(of) {
    var m = 2.5 + (W / 2) / RAD * 180 / Math.PI, a = at(m, RAD), b = at(360 / of - m, RAD);
    return 'M' + n2(a[0]) + ' ' + n2(a[1]) + ' A' + RAD + ' ' + RAD + ' 0 0 1 ' + n2(b[0]) + ' ' + n2(b[1]);
  }
  /* the wedge a piece may show in (percent of the ring's box; it reaches past the box) */
  function wedge(of) {
    var s = 360 / of, p = [[C, C]]; [0, s / 2, s].forEach(function (d) { p.push(at(d, SIZE)); });
    return 'polygon(' + p.map(function (x) { return n2(x[0] / SIZE * 100) + '% ' + n2(x[1] / SIZE * 100) + '%'; }).join(',') + ')';
  }
  function svg(props, kids) { return h('svg', Object.assign({ viewBox: '0 0 ' + SIZE + ' ' + SIZE, 'aria-hidden': 'true' }, props), kids); }

  /* StepReward · step (the one just done, 1–of) · of (5) · from, to (the amounts as text) · add ("+₱500") · title
     ("Details added") · note ("Final amount after review") · onCover() once: the screen is covered, change the page underneath · onDone() once: it
     has faded out · still (the end state, stays). A tap, Enter, Space or Esc skips. The last step closes the ring, with one ripple. */
  CS.StepReward = function StepReward(p) {
    var box = R.useRef(null), last = R.useRef(p), run = R.useRef({}), of = p.of || 5, end = p.step >= of;
    last.current = p;
    function cover() { var u = run.current; if (u.covered) return; u.covered = true; if (last.current.onCover) last.current.onCover(); }
    function leave() {
      var u = run.current; if (u.leaving || last.current.still) return;
      u.leaving = true; clearTimeout(u.t1); clearTimeout(u.t2);
      if (!u.covered) { cover(); }
      var now = getComputedStyle(box.current).opacity;   // skipped while it was still coming in: go out from there
      u.list.push(u.out = box.current.animate([{ opacity: now }, { opacity: 0 }], { duration: MT.REWARD.OUT * MT.SLOW, easing: 'linear', fill: 'forwards' }));
      u.out.onfinish = function () { if (last.current.onDone) last.current.onDone(); };
    }
    R.useLayoutEffect(function () {
      if (p.still) return;
      var u = run.current = { list: [] }, V = MT.REWARD, E = CS.bezier(MT.EASE), k = MT.SLOW;
      function play(sel, frames, dur, delay, ease, fill) {
        var el = sel ? box.current.querySelector(sel) : box.current; if (!el) return;
        u.list.push(el.animate(frames, { duration: dur * k, delay: (delay || 0) * k, easing: ease || E, fill: fill || 'both' }));
      }
      play(null, [{ opacity: 0 }, { opacity: 1 }], V.IN, 0, 'linear');
      if (!CS.reduce) {
        play('.cs-reward__ring', [{ transform: 'scale(0.92)' }, { transform: 'scale(1)' }], V.RING);
        play('.cs-reward__new', [{ transform: 'rotate(' + -360 / of + 'deg)' }, { transform: 'rotate(0deg)' }], V.FILL, V.FILL_AT);
        play('.cs-reward__from', [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-100%)', opacity: 0 }], V.ROLL, V.ROLL_AT);
        play('.cs-reward__to', [{ transform: 'translateY(100%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], V.ROLL, V.ROLL_AT);
        play('.cs-reward__add', [{ transform: 'translateY(' + CS.rem(MT.RISE_Y * 2) + ')', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], V.ROLL, V.ROLL_AT);
        if (end) {
          play('.cs-reward__full', [{ opacity: 0 }, { opacity: 1 }], V.IN, V.FILL_AT + V.FILL, 'linear');
          play('.cs-reward__ripple', [{ transform: 'scale(1)', opacity: 0.6 }, { transform: 'scale(1.7)', opacity: 0 }], V.RIPPLE, V.FILL_AT + V.FILL, null, 'forwards');   /* hidden until it starts */
        }
      }
      box.current.focus({ preventScroll: true });
      u.t1 = setTimeout(cover, V.IN * k);
      u.t2 = setTimeout(leave, (end ? V.HOLD_LAST : V.HOLD) * k);
      return function () { clearTimeout(u.t1); clearTimeout(u.t2); if (u.out) u.out.onfinish = null; u.list.forEach(function (x) { x.cancel(); }); };
    }, []);
    function key(e) { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); leave(); } }

    var d = arc(of), clip = wedge(of), s = 360 / of, all = [], on = [];
    for (var i = 0; i < of; i++) {
      all.push(h('path', { key: i, d: d, strokeWidth: W, transform: 'rotate(' + i * s + ' ' + C + ' ' + C + ')' }));
      if (i < p.step) on.push(h('div', { key: i, className: 'cs-reward__piece', style: { clipPath: clip, transform: 'rotate(' + i * s + 'deg)' } },
        svg({ className: i === p.step - 1 ? 'is-lime cs-reward__new' : 'is-lime' }, h('path', { d: d, strokeWidth: W }))));
    }
    return h('div', { ref: box, className: CS.cx('cs-reward', p.className), 'data-theme': 'light', tabIndex: -1, onClick: leave, onKeyDown: key },
      h('div', { className: 'cs-reward__say', role: 'status' }, p.title + '. ' + p.add + ', ' + p.to + ' so far. ' + p.note + '.'),
      h('div', { className: 'cs-reward__ring', 'aria-hidden': true },
        svg({ className: 'cs-reward__track' }, all), on,
        end ? svg({ className: 'is-lime cs-reward__ripple' }, h('circle', { cx: C, cy: C, r: RAD, strokeWidth: W / 4 })) : null,
        end ? svg({ className: 'is-lime cs-reward__full' }, h('circle', { cx: C, cy: C, r: RAD, strokeWidth: W })) : null,
        h('div', { className: 'cs-reward__mid' },
          h('div', { className: 'cs-reward__roll' }, h(T, { t: 'heading-large', num: true, className: 'cs-reward__to' }, p.to),
            h(T, { t: 'heading-large', num: true, className: 'cs-reward__from' }, p.from)))),
      h('div', { className: 'cs-reward__text', 'aria-hidden': true }, h(T, { t: 'label-medium', num: true, className: 'cs-reward__add' }, p.add),
        h(T, { t: 'heading-xsmall', className: 'cs-reward__title' }, p.title), h(T, { t: 'paragraph-small', className: 'cs-reward__note' }, p.note)));
  };
})();
