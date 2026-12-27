/* @handoff reference — the splash and its motion; the logo shapes come from the brand kit (shared/cs-ui/assets/brand) */
/* PocoCash UI — Splash (owner 2026-12-22: only the logo and the product name; the pattern band is gone — the PM found it too busy):
   1 · the symbol, alone and large in the middle of the Ink screen, draws in one clockwise sweep from 12 o'clock (lime first); the p's stem
       drops in as the ring closes (earlier, it read as a b for a moment);
   2 · it shrinks and slides left, and the product name follows it in, its letters fading in one after another, so the pair ends as the
       horizontal logo in the middle of the screen (the same logo as Home's App bar). ~1.35 s, then a short hold so the name can be
       read. The name is never clipped (owner 2026-12-22: the h looked cut off while it was being uncovered).
   3 · while the app is still loading (loading), the symbol's ring makes a slow full turn behind the stem, rests, and turns again; when
       loading ends the turn under way finishes at the same speed (owner 2026-12-22: no speeding up), so it always leaves as the logo.
   Motion is Web Animations: transform and opacity only (the ring is uncovered by rotating half-plane clips). Reduced motion: the end state at once; while loading the ring fades in and out instead of
   turning. The logo is artwork: numbers are the kit's units
   (horizontal lockup, 995.74 × 256), drawn in % of the lockup, whose width is in cs-ui.css. */
(function () {
  var R = window.React, CS = window.CS, h = CS.h, uid = 0;
  var tx = window.CS_I18N.tx;   /* every text a person reads is a string: shared/strings/en.js, tl.js */
  // the symbol (pococash-symbol-*.svg, 256 box): the bowl is a ring round (128,106); in the lockup it sits at SYM_AT
  var SYM = {
    right: 'M210.26 112.25 Q213.77 112.25 213.45 115.73 A86 86 0 0 1 137.73 191.45 Q134.25 191.77 134.25 188.26 L134.25 157.12 Q134.25 153.59 137.7 153.01 A48 48 0 0 0 175.01 115.7 Q175.59 112.25 179.12 112.25 Z',
    left: 'M121.75 188.26 Q121.75 191.77 118.27 191.45 A86 86 0 0 1 118.27 20.55 Q121.75 20.23 121.75 23.74 L121.75 54.88 Q121.75 58.41 118.3 58.99 A48 48 0 0 0 118.3 153.01 Q121.75 153.59 121.75 157.12 Z',
    stem: 'M42 28 A6 6 0 0 1 48 22 L74 22 A6 6 0 0 1 80 28 L80 217 A19 19 0 0 1 42 217 Z',
    lime: 'M134.25 23.74 Q134.25 20.23 137.73 20.55 A86 86 0 0 1 213.45 96.27 Q213.77 99.75 210.26 99.75 L179.12 99.75 Q175.59 99.75 175.01 96.3 A48 48 0 0 0 137.7 58.99 Q134.25 58.41 134.25 54.88 Z'
  };
  var SYM_AT = 'translate(-38.52 8.97) scale(0.93)';
  // the product name, in the lockup's units, one path per letter
  var NAME = [   // p o c o c a s h
    'M224.59 64.11C224.59 62.59 225.83 61.35 227.35 61.35H242.99C244.52 61.35 245.75 62.59 245.75 64.11V67.83C252.45 63.37 260.34 60.56 268.85 59.99V79.41C255.83 81.11 245.75 92.97 245.75 107.35C245.75 121.73 255.83 133.59 268.85 135.29V154.71C260.34 154.15 252.45 151.33 245.75 146.87V179.57C245.75 185.41 241.02 190.15 235.17 190.15C229.33 190.15 224.59 185.41 224.59 179.57ZM275.29 135.29C288.3 133.59 298.38 121.73 298.38 107.35C298.38 92.97 288.3 81.11 275.29 79.41V59.99C300 61.64 319.54 82.21 319.54 107.35C319.54 132.49 300 153.06 275.29 154.71V135.29Z',
    'M327.82 107.35C327.82 81.13 349.07 59.88 375.29 59.88C401.51 59.88 422.76 81.13 422.76 107.35C422.76 133.57 401.51 154.82 375.29 154.82C349.07 154.82 327.82 133.57 327.82 107.35ZM348.98 107.35C348.98 122.9 360.76 135.5 375.29 135.5C389.82 135.5 401.6 122.9 401.6 107.35C401.6 91.8 389.82 79.2 375.29 79.2C360.76 79.2 348.98 91.8 348.98 107.35Z',
    'M430.12 107.35C430.12 81.13 451.38 59.88 477.59 59.88C499.6 59.88 518.11 74.85 523.49 95.16H501.32C497.07 85.72 488.04 79.2 477.59 79.2C463.06 79.2 451.28 91.8 451.28 107.35C451.28 122.9 463.06 135.5 477.59 135.5C488.04 135.5 497.07 128.98 501.32 119.54H523.49C518.11 139.85 499.6 154.82 477.59 154.82C451.38 154.82 430.12 133.57 430.12 107.35Z',
    'M531.51 107.35C531.51 81.13 552.76 59.88 578.98 59.88C605.2 59.88 626.45 81.13 626.45 107.35C626.45 133.57 605.2 154.82 578.98 154.82C552.76 154.82 531.51 133.57 531.51 107.35ZM552.67 107.35C552.67 122.9 564.45 135.5 578.98 135.5C593.51 135.5 605.29 122.9 605.29 107.35C605.29 91.8 593.51 79.2 578.98 79.2C564.45 79.2 552.67 91.8 552.67 107.35Z',
    'M633.81 107.35C633.81 81.13 655.06 59.88 681.28 59.88C703.29 59.88 721.79 74.85 727.17 95.16H705.01C700.76 85.72 691.73 79.2 681.28 79.2C666.75 79.2 654.97 91.8 654.97 107.35C654.97 122.9 666.75 135.5 681.28 135.5C691.73 135.5 700.76 128.98 705.01 119.54H727.17C721.79 139.85 703.29 154.82 681.28 154.82C655.06 154.82 633.81 133.57 633.81 107.35Z',
    'M786.81 135.29C799.82 133.59 809.9 121.73 809.9 107.35C809.9 92.97 799.82 81.11 786.81 79.41V59.99C795.31 60.56 803.2 63.37 809.9 67.83V64.11C809.9 62.59 811.13 61.35 812.66 61.35H828.3C829.82 61.35 831.06 62.59 831.06 64.11V150.59C831.06 152.11 829.82 153.35 828.3 153.35H812.66C811.13 153.35 809.9 152.11 809.9 150.59V146.87C803.2 151.33 795.31 154.15 786.81 154.71V135.29ZM736.11 107.35C736.11 82.21 755.65 61.64 780.37 59.99V79.41C767.35 81.11 757.27 92.97 757.27 107.35C757.27 121.73 767.35 133.59 780.37 135.29V154.71C755.65 153.06 736.11 132.49 736.11 107.35Z',
    'M885.17 87.35Q884.31 84.1 880.26 81.96Q875.32 79.36 869.4 80.38Q863.86 81.33 861.07 84.82Q859.06 87.34 859.75 89.99Q860.3 92.09 862.29 93.79L890.11 102.01Q890.49 102.13 890.85 102.27Q891.22 102.41 891.58 102.58Q891.93 102.74 892.27 102.94Q892.62 103.14 892.94 103.36Q904.1 110.96 905.43 123.31Q906.79 135.94 897.11 145.3Q888.34 153.79 875.18 154.73Q862.18 155.65 851.98 148.7Q842.78 142.43 840.17 132.47L859.75 127.35Q860.44 129.97 863.37 131.97Q867.76 134.96 873.75 134.54Q879.56 134.12 883.04 130.76Q885.61 128.27 885.31 125.48Q885.04 122.95 882.64 120.91L854.81 112.69Q854.43 112.57 854.06 112.43Q853.69 112.29 853.34 112.13Q852.98 111.96 852.64 111.76Q852.3 111.57 851.98 111.34Q842.78 105.08 840.17 95.12Q836.9 82.64 845.27 72.18Q852.85 62.7 865.95 60.43Q878.67 58.24 889.71 64.06Q901.64 70.35 904.75 82.23Z',
    'M951.12 79.48C941.47 81.16 934.1 90.28 934.1 101.28V150.59C934.1 152.11 932.86 153.35 931.34 153.35H915.7C914.17 153.35 912.94 152.11 912.94 150.59V23.63C912.94 22.11 914.17 20.87 915.7 20.87H931.34C932.86 20.87 934.1 22.11 934.1 23.63V65.15C939.2 62.29 944.97 60.47 951.12 60V79.48ZM974.58 101.28C974.58 90.28 967.21 81.16 957.56 79.48V60C978.92 61.64 995.74 79.5 995.74 101.28V150.59C995.74 152.11 994.5 153.35 992.98 153.35H977.34C975.81 153.35 974.58 152.11 974.58 150.59Z'
  ];
  var LW = 995.74, LH = 256;
  var BIG = 2;                                   // the symbol alone is twice its size in the logo
  var SX = 80.27, SW = 161;                      // the symbol in the lockup: its middle, its width
  var CX = 80.52, CY = 107.55;                   // the ring's centre in the lockup: the symbol shrinks round this height, so the ring never moves up or down
  var SLIDE = LW / 2 - SX;                       // from the middle of the screen to its place in the logo
  var PUSH = SLIDE + SW / 2 * (BIG - 1);         // how far the symbol's right edge travels; the name keeps its distance to it
  // the ring's pieces, clockwise from 12 o'clock (SVG angles: 0 = 3 o'clock): [shape, from, to, colour, mirrored left to right].
  // RING: the kit's three pieces, for the entrance — the left half is whole, so no cut shows at 9 o'clock before the stem is there (owner
  // 2026-12-22). TURNING: four equal quarters, once the logo is in, so the turning ring is balanced (owner 2026-12-22); at rest the
  // extra cut is behind the stem, and NOTCH, drawn with the stem, fills the sliver of it that would show beside it.
  var RING = [['lime', 270, 360, 'lime'], ['right', 360, 450], ['left', 450, 630]];
  var TURNING = [['lime', 270, 360, 'lime'], ['right', 360, 450], ['right', 450, 540, null, true], ['lime', 540, 630, null, true]];
  var NOTCH = 'M79 95 L81.27 95 A48 48 0 0 0 81.27 117 L79 117 Z';
  // the beats (ms)
  var DRAW_AT = 100, DRAW = 580, STEM_AT = 500, STEM = 280, OPEN_AT = 780, OPEN = 560, LETTER_AT = 900, LETTER = 240, STEP = 30, HOLD = 300, TURN = 1100, REST = 700;
  var OUT = 'cubic-bezier(.2,.9,.1,1)', MOVE = 'cubic-bezier(.6,0,.1,1)', INOUT = 'cubic-bezier(.65,0,.35,1)';
  function pct(n, of) { return (n / of * 100).toFixed(3) + '%'; }
  function rot(d) { return 'rotate(' + d + 'deg)'; }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  /* Splash (63:6274 · PocoCash VI: Ink, the colour logo) · loading (the app is still loading: once the logo is in, its ring turns now and
     then, until it is false) · still (the end state, no motion) · onDone() once: the logo is in and has been shown for a moment, loading has
     ended and the ring is at rest — leave the splash here */
  CS.Splash = function Splash(p) {
    var id = R.useRef(null), box = R.useRef(null), last = R.useRef(p), run = R.useRef({}), st = R.useState(false), ready = st[0];
    if (!id.current) id.current = 'cs-splash' + (++uid);
    last.current = p;
    // 1–2 · the entrance (a layout effect: it starts before the first paint, so the finished logo never flashes)
    R.useLayoutEffect(function () {
      var alive = true, q = function (s) { return box.current.querySelector(s); }, list = [];
      function done() { if (alive) st[1](true); }
      if (CS.reduce || p.still) { done(); return function () { alive = false; }; }
      function play(el, frames, dur, delay, easing) { list.push(el.animate(frames, { duration: dur, delay: delay, easing: easing || 'linear', fill: 'backwards' })); }
      RING.forEach(function (g, i) {   // one sweep: each piece's edge follows the same eased angle, held at its own start / end
        var kf = [];
        for (var k = 0; k <= 24; k++) kf.push({ transform: rot(Math.min(g[2], Math.max(g[1], 270 + 360 * ease(k / 24))) - 90) });
        play(q('[data-edge="' + i + '"]'), kf, DRAW, DRAW_AT);
      });
      play(q('.cs-splash__stem path'), [{ transform: 'translateY(-220px)' }, { transform: 'translateY(0)' }], STEM, STEM_AT, OUT);
      play(q('.cs-splash__symbol'), [{ transform: 'translateX(' + pct(SLIDE, SW * BIG) + ') scale(1)' }, { transform: 'translateX(0%) scale(' + 1 / BIG + ')' }], OPEN, OPEN_AT, MOVE);
      play(q('.cs-splash__name'), [{ transform: 'translateX(' + pct(PUSH, LW) + ')' }, { transform: 'translateX(0%)' }], OPEN, OPEN_AT, MOVE);
      box.current.querySelectorAll('.cs-splash__name path').forEach(function (el, i) { play(el, [{ opacity: 0 }, { opacity: 1 }], LETTER, LETTER_AT + i * STEP, 'ease-out'); });
      var t, end = Promise.all(list.map(function (x) { return x.finished; }));
      end.then(function () { if (alive) t = setTimeout(done, HOLD); }, function () {});
      return function () { alive = false; clearTimeout(t); list.forEach(function (x) { x.cancel(); }); };
    }, []);
    // 3 · still loading: a full turn, a rest, again. When loading ends, the turn under way finishes, at the same speed, then onDone
    R.useEffect(function () {
      if (!ready) return;
      var u = run.current;
      if (u.turn) return;   // its onfinish goes on from here
      clearTimeout(u.t);
      (function next() {
        if (!last.current.loading) { if (!u.done) { u.done = true; if (last.current.onDone) last.current.onDone(); } return; }
        if (p.still) return;
        u.turn = box.current.querySelector('.cs-splash__ring').animate(CS.reduce ? [{ opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }] : [{ transform: rot(0) }, { transform: rot(360) }], { duration: TURN, easing: INOUT });
        u.turn.onfinish = function () { u.turn = null; if (last.current.loading) u.t = setTimeout(next, REST); else next(); };
      })();
    }, [ready, p.loading]);
    R.useEffect(function () { var u = run.current; return function () { clearTimeout(u.t); if (u.turn) { u.turn.onfinish = null; u.turn.cancel(); } }; }, []);

    var ring = ready ? TURNING : RING, sym = { viewBox: '0 0 ' + SW + ' ' + LH, 'aria-hidden': 'true' };
    return h('div', { ref: box, className: CS.cx('cs-splash', p.className), 'data-theme': 'light' },
      h('div', { className: 'cs-splash__status', role: 'status' }, ready && p.loading ? tx('ui.loading') : ''),
      h('div', { className: 'cs-splash__logo', role: 'img', 'aria-label': 'PocoCash' },
        h('svg', { className: 'cs-splash__name', viewBox: '0 0 ' + LW + ' ' + LH, 'aria-hidden': 'true' }, NAME.map(function (d, i) { return h('path', { key: i, d: d }); })),
        // laid out at its big size and scaled down, so it stays sharp when it is large
        h('div', { className: 'cs-splash__symbol', style: { left: pct(SX - SW * BIG / 2, LW), top: pct((1 - BIG) * CY / LH, 1), width: pct(SW * BIG, LW), height: pct(BIG, 1), transformOrigin: '50% ' + pct(CY, LH), transform: 'scale(' + 1 / BIG + ')' } },
          h('svg', Object.assign({ className: 'cs-splash__ring', style: { transformOrigin: pct(CX, SW) + ' ' + pct(CY, LH) } }, sym),
            h('defs', null, ring.map(function (g, i) {   // a half-plane through the ring's centre covering the angles [θ − 180, θ]
              return h('clipPath', { key: i, id: id.current + '-' + i }, h('rect', { 'data-edge': i, x: 128, y: -294, width: 400, height: 800,
                style: { transformBox: 'view-box', transformOrigin: '128px 106px', transform: rot(g[2] - 90) } }));
            })),
            h('g', { transform: SYM_AT }, ring.map(function (g, i) {
              return h('g', { key: i, clipPath: 'url(#' + id.current + '-' + i + ')' }, h('path', { d: SYM[g[0]], className: g[3] ? 'is-' + g[3] : undefined, transform: g[4] ? 'matrix(-1 0 0 1 256 0)' : undefined }));
            }))),
          h('svg', Object.assign({ className: 'cs-splash__stem' }, sym),
            h('defs', null, h('clipPath', { id: id.current + '-stem' }, h('rect', { x: 30, y: 22, width: 60, height: 220 }))),
            h('g', { transform: SYM_AT }, h('g', { clipPath: 'url(#' + id.current + '-stem)' }, h('path', { d: SYM.stem + (ready ? ' ' + NOTCH : '') })))))));
  };
})();
