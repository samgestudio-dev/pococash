/* @handoff reference — the splash and its motion; pattern and logo shapes come from the brand kit (shared/cs-ui/assets/brand) */
/* PocoCash UI — Splash (owner 2026-12-18):
   1 · the logo is paid in three instalments with a short pause between (owner 2026-12-18): the lime quarter (from 12 o'clock, landing
       with a small pop), the rest of the bowl in one clockwise sweep, then the p's stem drops in as the wordmark rises (one beat) —
       the bowl fills like a pie-chart progress, no track is drawn before. Under it the pattern band turns into place. ~1.6 s.
   2 · while the app is still loading (loading), the band tips back into a floor that runs towards you until loading ends.
   Motion is Web Animations, transform and opacity only (each quarter is uncovered by a rotating half-plane clip); the floor is one
   repeating background (the pattern's 10 × 6 period), so the loop is two composited layers. Reduced motion: the end state at once, no
   floor. The pattern and the logo are artwork: plain px. */
(function () {
  var R = window.React, CS = window.CS, h = CS.h, T = CS.Text;
  var NS = 'http://www.w3.org/2000/svg', XH = 'http://www.w3.org/1999/xhtml', uid = 0;
  // the two quarter rings of one 128 tile (pococash-pattern-ink.svg): one round the top-left corner, one round the bottom-right
  var P_TL = 'M79.79 5.82 Q83.19 5.82 82.89 9.2 A83.39 83.39 0 0 1 9.2 82.89 Q5.82 83.19 5.82 79.79 L5.82 47.65 Q5.82 44.22 9.16 43.65 A44.61 44.61 0 0 0 43.65 9.16 Q44.22 5.82 47.65 5.82 Z';
  var P_BR = 'M48.21 122.18 Q44.81 122.18 45.11 118.8 A83.39 83.39 0 0 1 118.8 45.11 Q122.18 44.81 122.18 48.21 L122.18 80.35 Q122.18 83.78 118.84 84.35 A44.61 44.61 0 0 0 84.35 118.84 Q83.78 122.18 80.35 122.18 Z';
  // the brand pattern's period (6 rows × 10): 0 = TL+BR, 1 = turned 90°; a lime piece: 'a' = the TL one, 'b' = the BR one
  var VI = ['0 0 0b 0a 0 0 1 0 0 1', '1 0a 1 1 1 1 1 0 0b 1', '1 1 1 1a 1 0 0 0a 0 1', '1 1 0 0 0 0a 0 1 1b 1', '0 1ab 0 0a 0b 1 0 0 0 0', '1b 1 1a 1 0 1 0 1 1 1b']
    .map(function (r) { return r.split(' ').map(function (c) { return { o: +c[0], la: c.indexOf('a') > 0, lb: c.indexOf('b') > 0 }; }); });
  // the symbol (pococash-symbol-*.svg, 256 box): the bowl is a ring round (128,106), outer 86 / inner 48 — the pattern's ring
  var SYM = {
    right: 'M210.26 112.25 Q213.77 112.25 213.45 115.73 A86 86 0 0 1 137.73 191.45 Q134.25 191.77 134.25 188.26 L134.25 157.12 Q134.25 153.59 137.7 153.01 A48 48 0 0 0 175.01 115.7 Q175.59 112.25 179.12 112.25 Z',
    left: 'M121.75 188.26 Q121.75 191.77 118.27 191.45 A86 86 0 0 1 118.27 20.55 Q121.75 20.23 121.75 23.74 L121.75 54.88 Q121.75 58.41 118.3 58.99 A48 48 0 0 0 118.3 153.01 Q121.75 153.59 121.75 157.12 Z',
    stem: 'M42 28 A6 6 0 0 1 48 22 L74 22 A6 6 0 0 1 80 28 L80 217 A19 19 0 0 1 42 217 Z',
    lime: 'M134.25 23.74 Q134.25 20.23 137.73 20.55 A86 86 0 0 1 213.45 96.27 Q213.77 99.75 210.26 99.75 L179.12 99.75 Q175.59 99.75 175.01 96.3 A48 48 0 0 0 137.7 58.99 Q134.25 58.41 134.25 54.88 Z'
  };
  var TILE = 56, LOGO_Y = 0.36, WORD_GAP = 16,   // WORD_GAP: extra room between the symbol and the wordmark (owner 2026-12-18)
      BAND = 0.64, STAGE = 0.58, TILT = 64;
  // the bowl's quarters in the order they are paid, clockwise from 12 o'clock, lime first (SVG angles: 0 = 3 o'clock, 90 = 6): [shape, from, to]
  var PAID = [['lime', 270, 360], ['right', 0, 90], ['left', 90, 270]], SWEEP = 300, GAP = 120, START = 350;
  // the beats: which pieces of PAID one sweep uncovers, the angles it sweeps, and its length (the long sweep takes longer, same speed feel)
  var BEATS = [{ parts: [0], from: 270, to: 360, dur: SWEEP }, { parts: [1, 2], from: 0, to: 270, dur: SWEEP * 1.7 }];
  var TURN = 'cubic-bezier(.65,0,.35,1)', OUT = 'cubic-bezier(.2,.9,.1,1)';

  function mk(tag, attrs, parent, css) {
    var e = document.createElementNS(tag === 'div' || tag === 'img' ? XH : NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (css) e.style.cssText = css;
    if (parent) parent.appendChild(e);
    return e;
  }
  function rot(d) { return 'rotate(' + d + 'deg)'; }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }   // ease in-out (cubic)
  function bezier(x1, y1, x2, y2, x) {   // CSS cubic-bezier(x1, y1, x2, y2) at x (bisection on the curve's x)
    function at(p1, p2, u) { return 3 * p1 * u * (1 - u) * (1 - u) + 3 * p2 * u * u * (1 - u) + u * u * u; }
    var lo = 0, hi = 1, u = x;
    for (var i = 0; i < 30; i++) { u = (lo + hi) / 2; if (at(x1, x2, u) < x) lo = u; else hi = u; }
    return at(y1, y2, u);
  }
  function at(r, c) { return VI[((r % 6) + 6) % 6][((c % 10) + 10) % 10]; }
  // the stacked logo placed so its bowl is exactly one ring of a TILE tile (logo kit: symbol at scale 1.72 in a 773.14 × 570.65 box,
  // bowl centre at 395.04, 148.11); V = the bowl's centre on screen
  function geo(W, H) {
    var s = (83.39 / 128 * TILE) / (86 * 1.72), w = 773.14 * s, hh = 570.65 * s, left = W / 2 - w / 2, top = H * LOGO_Y - hh / 2;
    return { w: w, h: hh, left: left, top: top, k: 1.72 * s, Vx: left + 395.04 * s, Vy: top + 148.11 * s };
  }
  // one period of the pattern (10 × 6 tiles) as an image, for the floor's repeating background
  function period(paper, lime) {
    var s = '';
    for (var r = 0; r < 6; r++) for (var c = 0; c < 10; c++) {
      var v = VI[r][c];
      s += '<g transform="translate(' + c * 128 + ' ' + r * 128 + ') rotate(' + v.o * 90 + ' 64 64)"><path fill="' + (v.la ? lime : paper) + '" d="' + P_TL + '"/><path fill="' + (v.lb ? lime : paper) + '" d="' + P_BR + '"/></g>';
    }
    return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 768">' + s + '</svg>');
  }

  function build(box, W, H) {
    var g = geo(W, H), S = { W: W, H: H, anims: [] }, cs = getComputedStyle(box);
    var paper = cs.getPropertyValue('--content-on-brand-surface').trim() || '#f6f7f1', lime = cs.getPropertyValue('--bg-brand').trim() || '#cdf131';
    // the grid is placed so one of its vertices is the bowl's centre
    var c0 = Math.ceil(g.Vx / TILE), r0 = Math.ceil(g.Vy / TILE), x0 = g.Vx - c0 * TILE, y0 = g.Vy - r0 * TILE;
    var cols = Math.ceil((W - x0) / TILE), rows = Math.ceil((H - y0) / TILE), band = Math.ceil((H * BAND - y0) / TILE), bandTop = y0 + band * TILE;
    // the band: its tiles a quarter turn short (a wave puts them right)
    var field = S.field = mk('div', { class: 'cs-splash__layer' }, box);
    S.tiles = []; S.V = { x: g.Vx, y: g.Vy };
    for (var r = band; r < rows; r++) for (var c = 0; c < cols; c++) {
      var v = at(r, c), x = x0 + c * TILE, y = y0 + r * TILE;
      var d = mk('div', { class: 'cs-splash__tile' }, field, 'left:' + x + 'px;top:' + y + 'px;width:' + TILE + 'px;height:' + TILE + 'px;transform:' + rot(v.o * 90 - 90));
      var svg = mk('svg', { viewBox: '0 0 128 128', 'aria-hidden': 'true' }, d);
      mk('path', { d: P_TL, class: v.la ? 'is-lime' : '' }, svg); mk('path', { d: P_BR, class: v.lb ? 'is-lime' : '' }, svg);
      S.tiles.push({ el: d, rot: v.o * 90 - 90, dist: Math.hypot(x + TILE / 2 - W / 2, y + TILE / 2 - g.Vy) / TILE });
    }

    // the mark: the bowl's quarters (each uncovered by a half-plane clip turning round the bowl's centre), the stem
    var m = mk('svg', { viewBox: '0 0 256 256', class: 'cs-splash__mark', 'aria-hidden': 'true' }, box,
      'left:' + (g.Vx - 128 * g.k) + 'px;top:' + (g.Vy - 106 * g.k) + 'px;width:' + 256 * g.k + 'px;height:' + 256 * g.k + 'px');
    var n = ++uid, defs = mk('defs', {}, m);
    S.paid = PAID.map(function (q, i) {
      var cp = mk('clipPath', { id: 'cs-splash-q' + n + '-' + i }, defs);
      // a half-plane through the centre covering the angles [θ − 180, θ]; at θ = from nothing of the quarter shows, at θ = to all of it
      var edge = mk('rect', { x: 128, y: -294, width: 400, height: 800 }, cp, 'transform-box:view-box;transform-origin:128px 106px;transform:rotate(' + (q[1] - 90) + 'deg)');
      var grp = mk('g', { 'clip-path': 'url(#cs-splash-q' + n + '-' + i + ')' }, m, 'transform-box:view-box;transform-origin:128px 106px');
      mk('path', { d: SYM[q[0]], class: q[0] === 'lime' ? 'is-lime' : '' }, grp);
      return { edge: edge, grp: grp, from: q[1], to: q[2] };
    });
    var id = 'cs-splash-stem' + n, cp = mk('clipPath', { id: id }, defs); mk('rect', { x: 30, y: 22, width: 60, height: 220 }, cp);
    S.stem = mk('path', { d: SYM.stem }, mk('g', { 'clip-path': 'url(#' + id + ')' }, m), 'transform-box:view-box;transform:translateY(-220px)');
    // the wordmark: the stacked logo cut to its lower part, so it sits exactly where the lockup puts it
    S.word = mk('div', { class: 'cs-splash__word' }, box, 'left:' + g.left + 'px;top:' + (g.top + WORD_GAP) + 'px;width:' + g.w + 'px;height:' + g.h + 'px;opacity:0');
    mk('img', { src: CS.asset('brand/pococash-stacked-color-on-ink.svg'), alt: 'PocoCash' }, S.word);
    S.logoBottom = g.top + g.h + WORD_GAP;

    // 2 · the floor: the band as one repeating background on a plane that can tip back (same grid, so swapping it in shows nothing)
    // the floor stays in the band's area (owner 2026-12-18: the motion must not spread up the screen): tipped back it is fully bright up
    // to the band's top, and from there a fade painted on the floor takes it into the dark, reaching Ink 2% down the stage (where the
    // plane ends, just above the band), so the horizon has no edge and nothing fixed on the screen dims the floor
    var stTop = Math.round(H * STAGE), stH = H - stTop, dist = stH * 1.1, cs64 = Math.cos(TILT * Math.PI / 180), sn64 = Math.sin(TILT * Math.PI / 180);
    function along(f) { return dist * stH * (1 - f) / (f * stH * sn64 + cs64 * dist); }   // how far up the tipped plane lands f down the stage
    var bandF = (bandTop - stTop) / stH;   // the band's top, as a fraction down the stage
    var plH = Math.max(H - stTop, Math.floor(along(0.02))), fadeH = plH - Math.floor(along(bandF)), plW = Math.round(W * 2.6), plL = -(plW - W) / 2, plTop = H - plH;
    var stage = S.stage = mk('div', { class: 'cs-splash__stage' }, box, 'top:' + stTop + 'px;perspective:' + Math.round(dist) + 'px;visibility:hidden');
    S.plane = mk('div', { class: 'cs-splash__plane' }, stage, 'left:' + plL + 'px;width:' + plW + 'px;height:' + plH + 'px;transform:rotateX(0deg)');
    S.mover = mk('div', { class: 'cs-splash__layer' }, S.plane);
    var url = period(paper, lime), loop = 6 * TILE, pre = new Image();
    pre.src = url; S.decoded = pre.decode ? pre.decode().catch(function () {}) : Promise.resolve();   // drawn before it takes over from the band
    // one floor, from a loop above the plane to its foot, looping with the mover (background placed in screen terms: tile (r, c) of the
    // field sits at x0 + c·T, y0 + r·T)
    mk('div', { class: 'cs-splash__floor' }, S.mover, 'top:' + (-loop) + 'px;height:' + (plH + loop) + 'px;background-image:url("' + url + '");background-size:' +
      10 * TILE + 'px ' + 6 * TILE + 'px;background-position:' + (x0 - plL) + 'px ' + (y0 - plTop + loop) + 'px');
    // what hides the floor above the band: an Ink curtain on the plane (no clipping box, so no bright fringe where it cuts the tiles),
    // and under its edge a fade that grows in as the floor tips; both move by transform along keyframes worked out in floor()
    S.edgeAt = bandTop - plTop; S.curH = plH + 8;
    S.curtain = mk('div', { class: 'cs-splash__curtain' }, S.plane, 'height:' + S.curH + 'px;transform:translateY(' + (S.edgeAt - S.curH) + 'px)');
    S.edge = mk('div', { class: 'cs-splash__edge' }, S.plane, 'height:' + fadeH + 'px;transform:translateY(' + (S.edgeAt - fadeH) + 'px) scaleY(0)');
    S.geo = { stH: stH, stTop: stTop, d: dist, plH: plH, bandTop: bandTop, fadeH: fadeH };
    S.loop = loop;
    return S;
  }

  function play(S, a, frames, o) { var x = a.animate(frames, Object.assign({ fill: 'both' }, o)); S.anims.push(x); return x; }
  // 1 · the entrance; resolves when everything has settled
  function entrance(S) {
    var list = [], at = START;
    function io(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }   // ease in-out (cubic)
    // one sweep over several pieces: each piece's edge follows the same eased angle, held at its own start / end
    BEATS.forEach(function (b) {
      b.parts.forEach(function (i) {
        var q = S.paid[i], kf = [];
        for (var k = 0; k <= 16; k++) kf.push({ transform: rot(Math.min(q.to, Math.max(q.from, b.from + (b.to - b.from) * io(k / 16))) - 90) });
        list.push(play(S, q.edge, kf, { duration: b.dur, delay: at, easing: 'linear' }));
      });
      at += b.dur + GAP;
    });
    var stemAt = at, end = stemAt + SWEEP;   // beat 3: the stem; the lime quarter (the first) lands with a small pop
    list.push(play(S, S.paid[0].grp, [{ transform: 'scale(1)' }, { transform: 'scale(1.1)', offset: 0.4 }, { transform: 'scale(1)' }], { duration: 360, delay: START + SWEEP - 80, easing: 'cubic-bezier(.3,0,.2,1)' }));
    list.push(play(S, S.stem, [{ transform: 'translateY(-220px)' }, { transform: 'translateY(0)' }], { duration: SWEEP + 60, delay: stemAt, easing: OUT }));
    list.push(play(S, S.word, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: SWEEP + 60, delay: stemAt, easing: OUT }));
    if (S.legal) list.push(play(S, S.legal, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: stemAt + 160 }));
    S.tiles.forEach(function (t) {   // the band turns into place, rippling out from the middle while the bowl fills
      list.push(play(S, t.el, [{ transform: rot(t.rot) }, { transform: rot(t.rot + 90) }], { duration: 560, delay: 250 + t.dist * 70, easing: TURN }));
    });
    if (CS.reduce || S.still) list.forEach(function (x) { x.finish(); });
    return Promise.all(list.map(function (x) { return x.finished; }).concat(S.decoded));
  }
  // the field has settled: the band becomes the floor's flat plane (pixel for pixel) and the field goes
  function settle(S) {
    S.stage.style.visibility = 'visible';
    S.anims = S.anims.filter(function (x) { if (S.field.contains(x.effect.target)) { x.cancel(); return false; } return true; });
    S.field.remove();
  }
  // 2 · the floor: tips back and runs towards you, for as long as loading lasts
  function floor(S) {
    if (S.floorOn || CS.reduce || S.still) return;
    S.floorOn = true;
    S.plane.style.willChange = S.mover.style.willChange = 'transform';
    var D = 1200, tip = { duration: D, easing: 'cubic-bezier(.7,0,.15,1)' }, G = S.geo, N = 30, cur = [], edg = [];
    play(S, S.plane, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(' + TILT + 'deg)' }], tip);
    // the floor's bright edge, worked out frame by frame so that on screen it stays at the band's top while the plane tips,
    // eased; at each step the tilt angle is known (the same curve as the plane), so the point on the plane that lands there is solved for
    function proj(L, a) { return (G.stH - L * Math.cos(a)) * G.d / (G.d + L * Math.sin(a)); }   // plane point L above the foot → stage y
    function solve(y, a) { return Math.min(G.plH, Math.max(0, G.d * (G.stH - y) / (y * Math.sin(a) + Math.cos(a) * G.d))); }   // stage y → plane point
    var yE = G.bandTop - G.stTop, yT = proj(G.plH, TILT * Math.PI / 180);   // the bright edge stays at the band's top; the fade's top ends at the plane's far end
    for (var k = 0; k <= N; k++) {
      var t = k / N, a = TILT * Math.PI / 180 * bezier(0.7, 0, 0.15, 1, t);
      var B = G.plH - solve(yE, a), Bt = G.plH - solve(yE + (yT - yE) * ease(t), a);   // plane-local: the edge, and the fade's top (only ever rising on screen)
      cur.push({ transform: 'translateY(' + (Bt - S.curH) + 'px)' });
      edg.push({ transform: 'translateY(' + (B - G.fadeH) + 'px) scaleY(' + Math.max(0, B - Bt) / G.fadeH + ')' });
    }
    play(S, S.curtain, cur, { duration: D, easing: 'linear' });
    play(S, S.edge, edg, { duration: D, easing: 'linear' });
    play(S, S.mover, [{ transform: 'translateY(0)' }, { transform: 'translateY(' + S.loop + 'px)' }], { duration: 4200, delay: 900, iterations: Infinity, easing: 'linear', fill: 'none' });
  }

  /* Splash (63:6274 · PocoCash VI: Ink, the stacked colour logo, the pattern band) · legal (small print under the logo)
     · loading (the app is still loading: after the logo, the band tips back and runs until it is false) · still (the end state, no motion)
     · onReady() once the logo is in (at once with reduced motion or still) */
  CS.Splash = function Splash(p) {
    var box = R.useRef(null), sRef = R.useRef(null), last = R.useRef(p), legal = R.useRef(null);
    last.current = p;
    R.useEffect(function () {
      var el = box.current, alive = true, S = build(el, el.clientWidth, el.clientHeight);
      S.still = !!p.still; S.legal = legal.current; sRef.current = S;
      if (S.legal) { S.legal.style.top = Math.round(S.logoBottom + 24) + 'px'; S.legal.style.opacity = 0; }
      entrance(S).then(function () {
        if (!alive) return;
        settle(S); S.ready = true;
        if (last.current.loading) floor(S);
        if (last.current.onReady) last.current.onReady();
      }, function () {});
      return function () { alive = false; S.anims.forEach(function (x) { x.cancel(); }); Array.prototype.slice.call(el.childNodes).forEach(function (n) { if (n !== legal.current) n.remove(); }); };
    }, []);
    R.useEffect(function () { var S = sRef.current; if (S && S.ready && p.loading) floor(S); }, [p.loading]);
    return h('div', { ref: box, className: CS.cx('cs-splash', p.className), 'data-theme': 'light' },
      p.legal ? h('div', { className: 'cs-splash__legal', ref: legal }, h(T, { t: 'paragraph-xsmall' }, p.legal)) : null);
  };
})();
