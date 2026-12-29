/* @handoff reference — page frame, page stack, bars, sheets, toasts and their motion (TuneButton is demo-only) */
/* CashSaya UI — layout: the app frame and everything that frames a page — Shell, Pages (the page stack and its push / back motion), Page,
   NavBar (the Android app's native bar on secondary pages), SheetHeader, SectionHeader, BottomBar, BottomNav, Tabs, Segmented, Sheet,
   Toasts, Tooltip, FloatingPill, PageGradient, TuneButton. Depends on core.js. The app's flow (which page, which sheet) lives in app/app.js. */
(function () {
  'use strict';
  var tx = window.CS_I18N.tx;   /* every text a person reads is a string: shared/strings/en.js, tl.js */
  var CS = window.CS, R = window.React, M = window.Motion, h = CS.h, T = CS.Text, MT = CS.MT;

  /* Shell: Motion (LazyMotion, strict) + the app frame (the phone's whole screen; the layout fills any width, no zoom — owner).
     Motion loads its smaller feature set, domAnimation (animate, exit, tap / hover / focus, in view): nothing in the app uses Motion's
     layout animations (layout / layoutId) or its drag — the sliding bars, the sheet drag and MaskTrack do their own. If one is ever
     needed, switch back to M.domMax, or it silently won't animate.
     MotionConfig reducedMotion 'user': when the phone asks for less motion, Motion makes its x / y / scale moves instant (fades still play).
     The page, sheet and toast slides animate a `transform` string, which Motion does not count there, so they use moveT() below. */
  CS.Shell = function Shell(p) {
    return h(M.LazyMotion, { features: M.domAnimation, strict: true }, h(M.MotionConfig, { reducedMotion: 'user' },
      h('div', { className: CS.cx('cs-app', p.className) }, p.children, h('i', { className: 'cs-edge', 'aria-hidden': true }))));
  };
  /* tintTop(): the phone's own bars above and below the page continue the page (owner 2026-12-23: Safari's top was always white): the top one the
     colour of the page's top (black on the three tabs and Borrow, white or the theme's on the others), the bottom one that of its foot (the
     bottom bar, or an open sheet); both darker under a pop-up's scrim. Called whenever the page, tab, theme, sheet or a page's ground
     changes; at most once a frame, it only reads styles, no layout.
     Browsers differ. Safari up to iOS 18 and Chrome on Android read <meta name="theme-color">. Safari from iOS 26 ignores it and looks at what is
     fixed to the edge of the screen (WebKit's LocalFrameView::fixedContainerEdges), and it follows a change only if that is
     · taller than 10 px: a thinner one counts as a line, is looked at once and its first colour kept (.cs-edge is 16, half of it above the screen);
     · not as big as the screen: that one is looked at once too, so .cs-app has a z-index below 0, which rules it out.
     With nothing fixed at the bottom edge Safari takes the document's own colour there, which does follow. */
  var tint = { raf: 0, sheets: 0, on: false, last: '' };
  function rgba(c) { var m = String(c).match(/[\d.]+/g) || []; return m.length < 3 ? null : { r: +m[0], g: +m[1], b: +m[2], a: m[3] == null ? 1 : +m[3] }; }
  function groundOf(el) { var c = el && rgba(getComputedStyle(el).backgroundColor); return c && c.a > 0.99 ? c : null; }
  function lastOf(el, q) { var a = el ? el.querySelectorAll(q) : []; return a[a.length - 1]; }
  function readTop() {
    tint.raf = 0;
    var app = document.querySelector('.cs-app'), edge = app && app.querySelector(':scope > .cs-edge'), meta = document.querySelector('meta[name="theme-color"]'), html = document.documentElement; if (!edge) return;
    var page = lastOf(lastOf(app, '.cs-pagewrap:not([data-leaving]):not([data-gone])') || app, '.cs-page');
    var reward = groundOf(app.querySelector('.cs-reward:not(.is-leaving)')), whole = reward || groundOf(page && page.querySelector('.cs-splash, .cs-camera'));
    var top = whole || groundOf(page && page.querySelector(':scope > .cs-navbar')) || groundOf(page) || groundOf(app); if (!top) return;
    var foot = whole || groundOf(lastOf(page, '.cs-bnav, .cs-bottombar')) || groundOf(lastOf(page, '.cs-hstage__sheet')) || groundOf(page) || top;
    var o = tint.sheets > 0 && rgba(getComputedStyle(html).getPropertyValue('--bg-overlay')), sheet = o && groundOf(lastOf(app, '.cs-sheet'));
    var css = function (c) { return 'rgb(' + ['r', 'g', 'b'].map(function (k) { return Math.round(o ? c[k] * (1 - o.a) + o[k] * o.a : c[k]); }).join(', ') + ')'; };
    var up = css(top); if (sheet) o = null;   /* a sheet reaches the foot, over the scrim */
    var down = css(sheet || foot), t = tint.move; if (up + down === tint.last) return;
    tint.last = up + down;
    edge.style.transition = html.style.transition = document.body.style.transition = tint.on && t && !CS.reduce ? 'background-color ' + t.duration + 's ' + (t.ease === 'linear' ? 'linear' : CS.bezier(t.ease)) : 'none'; tint.on = true;
    edge.style.backgroundColor = up; html.style.backgroundColor = document.body.style.backgroundColor = down; if (meta) meta.content = up;
  }
  CS.tintTop = function (scrim) {   /* scrim: 1 when a scrim comes over the page, -1 when it goes; nothing: the page itself may have changed */
    if (scrim) { tint.sheets += scrim; tint.move = scrim > 0 ? MT.SCRIM_IN : MT.SCRIM_OUT; }
    else if (!tint.raf) tint.move = MT.PAGE;
    if (!tint.raf) tint.raf = requestAnimationFrame(readTop);
  };

  /* moveT(transition): the transition for a slide written as a `transform` string — as given, or, when the phone asks for less motion,
     the move is instant (opacity in the same transition still fades) */
  function moveT(t) { return CS.reduce ? Object.assign({}, t, { transform: { type: false } }) : t; }

  /* Pages (the page stack): entries [{ key, el }] bottom → top. A new top page slides in from the right over the one below, which moves
     a quarter left; going back is the reverse (MT.PAGE). The slide is a `transform` string, not Motion's x, so Motion hands it to the
     browser (WAAPI) and it runs off the main thread; a page gets its own layer (will-change) only while it moves.
     Pages below the second stay mounted but hidden (not painted, no taps, no exit animation): pushing a third page doesn't touch the
     bottom one, and going back shows it as it was (no remount, same scroll and state).
     A page that takes another's place (APP.reset(name), sending your code → the code, submitting → submitted) plays the same push: the new one
     slides in over the old one, which moves a quarter left and goes (owner 2026-12-22: one look for every page change; it used to slide out to
     the right at the same time, like Back, with the page below showing between the two).
     An entry with fade: true (the splash) doesn't slide away: it fades out where it is, over the page below, which already sits in place.
     An entry with morph: true (Borrow, opened from Home) doesn't slide either: see PageMorph. */
  var PAGE_ON = 'translateX(0%)', PAGE_OFF = 'translateX(100%)', PAGE_UNDER = 'translateX(' + (-MT.PAGE_UNDER * 100) + '%)';
  function PageWrap(p) {   /* one page of the stack: the moving box; will-change on while Motion moves it, off when it stops */
    var ref = R.useRef(null), here = M.useIsPresent();
    var layer = function (on) { if (ref.current) ref.current.style.willChange = on ? 'transform' : ''; };
    return h(CS.m.div, Object.assign({ ref: ref, className: 'cs-pagewrap', 'data-leaving': here ? undefined : '', onAnimationStart: function () { layer(true); }, onAnimationComplete: function () { layer(false); } }, p.motion), p.children);
  }
  /* PageMorph (owner 2026-12-22: Home → Borrow without a page turn — "黑色背景的内容渐隐渐显，然后下面的白色窗口动画到正确位置"; reworked the same day
     after three motion reviews): both pages have a brand top and a white sheet (CS.HomeStage), so the two read as one screen that changes.
     · What both pages have stays: the black, the white sheet and its handle, and the amount — same place, same size, so it is never faded
       out: the new one dissolves over it and only the digits that differ change (when either has no amount, or the lengths differ, it fades).
     · The rest of the old content fades out (MT.SWAP.OUT) and the new page fades in over it, starting just before the old is gone, so the
       screen is never empty.
     · The two sheets move together (MT.SWAP.MOVE / MOVE_BACK, slow in and slow out), from where the old one is to where the new one rests: it
       arrives with the content. (A spring took twice as long for these 32 px: late at first, then a crawl.)
     · The new page's blocks don't rise (cs-ui.css, [data-morph]): they ride the sheet; a lift against it looked like two moves.
     Back (and Home) is the same the other way. Interrupting it carries on from what is on screen: sheet and opacities are read before the old
     animations are dropped. Web Animations on transform and opacity only, everything measured once at the start. Pages pushed over it slide
     as usual. Reduced motion: only the fade. */
  var morphing = [], OLD = '.cs-tip, .cs-hhead__bar, .cs-hhead__art, .cs-hhead__content > :not(.cs-hhead__amount), .cs-hhead__amount > :not(.cs-hhead__row), .cs-hhead__row > :not(:first-child), .cs-hstage__scroll, .cs-bottombar > *, .cs-bnav';
  function stageOf(el) { var a = el ? el.querySelectorAll('.cs-hstage') : [], s = a[a.length - 1]; return s && s.csRest ? { el: s, sheet: s.querySelector('.cs-hstage__sheet'), rest: s.csRest, amount: s.querySelector('.cs-hhead__amount > .cs-hhead__row > :first-child') } : null; }
  function sheetY(s) { var m = getComputedStyle(s.sheet).transform; return m === 'none' ? 0 : new DOMMatrix(m).m42; }
  function opacity(el) { return +getComputedStyle(el).opacity; }
  /* tab: Home ↔ Pay (TabViews): always a new view over the old one. The app bar isn't faded: the logo is the same on both, and the round buttons
     dissolve under the new ones */
  var OLD_TAB = OLD.replace('.cs-hhead__bar, ', '');
  function morph(wrap, back, done, tab) {
    var under = wrap.previousElementSibling, leaving = null, n = MT.SLOW, SW = MT.SWAP;
    /* pages still on their way out don't count, the old page is under them: the last Borrow (opened again at once), or one sliding away */
    while (under && (under.hasAttribute('data-gone') || under.hasAttribute('data-leaving'))) { if (under.hasAttribute('data-gone')) leaving = under; under = under.previousElementSibling; }
    var H = stageOf(under), B = stageOf(wrap), move = H && B && !CS.reduce;
    /* what is on screen now, read before the running animations are dropped */
    var from = move && sheetY(back ? B : H), to = move && (back ? H : B).rest(), shown = back ? opacity(wrap) : 0, half = back && shown < 0.99, seen = leaving ? 1 - opacity(leaving) : tab ? opacity(under) : 1;
    var hold = move && H.amount && B.amount && H.amount.textContent.length === B.amount.textContent.length;
    var parts = !move ? [] : [].slice.call((back && !half ? wrap : under).querySelectorAll(tab ? OLD_TAB : OLD)).concat(hold ? [] : [(back && !half ? B : H).amount]).filter(Boolean).map(function (el) { return { el: el, o: opacity(el) * (back ? 1 : seen) }; });
    morphing.forEach(function (a) { a.cancel(); }); morphing = [];
    if (leaving) leaving.style.visibility = 'hidden';
    var play = function (el, frames, o) { o.duration *= n; o.delay = (o.delay || 0) * n; var a = el.animate(frames, o); morphing.push(a); return a; };
    if (move) {
      var D = back ? SW.MOVE_BACK : SW.MOVE, soft = CS.bezier(SW.FADE);
      [H, B].forEach(function (s) {
        s.sheet.csMorph = play(s.sheet, [{ transform: 'translateY(' + from + 'px)' }, { transform: 'translateY(' + to + 'px)' }], { duration: D, easing: CS.bezier(SW.EASE), fill: back && s === B ? 'forwards' : 'none' });
      });
      parts.forEach(function (x) {
        if (half) play(x.el, [{ opacity: x.o }, { opacity: 1 }], { duration: SW.OUT, easing: soft });                       /* back before Borrow was in: Home's content returns from where it was */
        else play(x.el, [{ opacity: x.o, easing: soft }, { opacity: 0, offset: SW.OUT / D }, { opacity: 0 }], { duration: D, fill: back ? 'forwards' : 'none' });   /* out, and out until the move is over */
      });
    }
    if (tab && !move) play(under, [{ opacity: seen }, { opacity: 0 }], { duration: MT.FADE.duration * 1000, fill: 'forwards' });   /* nothing to carry over: the plain crossfade */
    /* the blocks of the new view are there already: they ride the sheet (blocks that come later, after a skeleton, still rise) */
    if (tab && move) [].forEach.call(wrap.querySelectorAll('.cs-rise, .cs-amtsum--rise > *'), function (el) { el.style.animation = 'none'; });
    var f = tab && !move ? play(wrap, [{ opacity: 0 }, { opacity: 1 }], { duration: MT.FADE.duration * 1000, fill: 'backwards' })
      : back ? play(wrap, [{ opacity: shown }, { opacity: 0 }], { duration: SW.BACK * (half ? shown : 1), delay: move && !half ? SW.AT : 0, easing: CS.bezier(SW.FADE), fill: 'both' })
      : play(wrap, [{ opacity: 0 }, { opacity: 1 }], { duration: SW.IN, delay: move ? SW.AT : 0, easing: CS.bezier(SW.FADE), fill: 'backwards' });
    /* while it fades in, only Back takes taps: a double tap on "Borrow" must not land on a term chip */
    wrap.classList.add('is-morphing');
    f.onfinish = f.oncancel = function () { wrap.classList.remove('is-morphing'); if (done) done(); };
  }
  /* TabViews (owner 2026-12-22: Home ↔ Pay "白色窗口原地移动"; Account too since it has the same top, 2026-12-23): the view of the tab that is on · k (its key) · still (no motion: a page covers it) · children.
     Two views with a brand top and a white sheet (Home, Pay, Account) change like Home → Borrow: the black, the logo and the sheet stay, the sheet moves to
     its place, the rest fades (MT.SWAP). Any other pair crossfades (MT.FADE). The old view stays until the new one is in; switching
     again before that carries on from what is on screen. */
  CS.TabViews = function TabViews(p) {
    var box = R.useRef(null), st = R.useState({ k: p.k, n: 0, old: null }), s = st[0], kids = R.useRef(p.children);
    if (s.k !== p.k) { s = { k: p.k, n: s.n + 1, old: p.still ? null : { n: s.n, el: kids.current } }; st[1](s); }
    kids.current = p.children;
    R.useLayoutEffect(function () {
      if (s.old) morph(box.current.lastElementChild, false, function () { st[1](function (o) { return o.n === s.n && o.old ? { k: o.k, n: o.n, old: null } : o; }); }, true);
    }, [s.n]);
    return h('div', { ref: box, className: 'cs-tabviews' },
      s.old ? h('div', { key: s.old.n, className: 'cs-tabview', 'aria-hidden': true, inert: '' }, s.old.el) : null,
      h('div', { key: s.n, className: 'cs-tabview' }, p.children));
  };
  function PageMorph(p) {
    var ref = R.useRef(null), pr = M.usePresence(), here = pr[0], gone = pr[1], enter = R.useRef(p.enter).current;
    R.useLayoutEffect(function () { if (enter) morph(ref.current, false); }, []);
    R.useLayoutEffect(function () {
      if (here) return; ref.current.setAttribute('data-gone', '');
      if (!p.top) return;
      ref.current.style.pointerEvents = 'none'; morph(ref.current, true, gone);
    }, [here]);
    /* another page is over it: that one slides away and this one goes at once. In an effect, not a layout effect: AnimatePresence only
       starts listening for "gone" in its own layout effect, which runs after this page's, so an earlier call is lost and the page stays */
    R.useEffect(function () { if (!here && !p.top) { ref.current.style.visibility = 'hidden'; gone(); } }, [here]);
    return h(CS.m.div, Object.assign({ ref: ref, className: 'cs-pagewrap', 'data-morph': enter ? '' : undefined }, p.motion), p.children);
  }
  CS.Pages = function Pages(p) {
    var list = p.entries || [], n = list.length;
    var first = R.useRef(true); R.useEffect(function () { first.current = false; }, []);
    /* swap: the key of the old top page when a new one takes its place; kept until the stack changes again (a render mid-way must not turn it round) */
    var seen = R.useRef({ sig: null, keys: [], swap: null }), keys = list.map(function (e) { return e.key; }), sig = keys.join('|');
    if (seen.current.sig !== sig) {
      var was = seen.current.keys, fresh = n > 1 && was.length > 1 && was.indexOf(keys[n - 1]) < 0, old = was[was.length - 1];
      seen.current = { sig: sig, keys: keys, swap: fresh && keys.indexOf(old) < 0 ? old : null };
    }
    return h(CS.AP, { initial: false, custom: { n: n, swap: seen.current.swap } },
      list.map(function (e, i) {
        var depth = n - 1 - i, hidden = depth > 1, under = depth && !list[i + 1].fade && !list[i + 1].morph;
        if (e.morph) return h(PageMorph, { key: e.key, enter: !first.current, top: !depth, motion: { initial: false,
          style: { position: 'absolute', inset: 0, zIndex: 2 * i + 2, pointerEvents: depth ? 'none' : 'auto', visibility: hidden ? 'hidden' : undefined },
          animate: { transform: under ? PAGE_UNDER : PAGE_ON }, transition: moveT(MT.PAGE) } }, e.el);
        return h(PageWrap, { key: e.key, motion: {
          style: { position: 'absolute', inset: 0, zIndex: 2 * i + 2, pointerEvents: depth ? 'none' : 'auto', visibility: hidden ? 'hidden' : undefined },
          initial: i === 0 || CS.reduce ? false : { transform: PAGE_OFF }, animate: { transform: under ? PAGE_UNDER : PAGE_ON },
          exit: 'gone', variants: { gone: function (c) {
            /* a page under the top one that leaves with it (e.g. back to Home from two deep) just goes: only the top page slides, nothing shows beside it
               (opacity: it stays in the page until the top one has left) */
            if (depth) return { opacity: 0, transition: { type: false } };
            if (c && c.swap && c.swap !== e.key) return { opacity: 0, transition: { type: false } };
            if (c && c.swap) return { transform: PAGE_UNDER, zIndex: 2 * c.n - 1, transition: Object.assign({ zIndex: { type: false } }, moveT(MT.PAGE)) };
            return e.fade ? { opacity: 0, transition: MT.FADE, zIndex: 2 * n + 1 } : { transform: PAGE_OFF, transition: moveT(MT.PAGE_BACK), zIndex: 2 * n + 1 };
          } },
          transition: moveT(MT.PAGE) } }, e.el);
      }));
  };

  /* Page: one screen · bg: primary | canvas (grey page behind grouped cards) | dark (fixed-dark: Home top, camera) | promo (cream in Light, the
     normal page in Dark: submitting) · top (NavBar or a header,
     stays put) · bottom (BottomBar / BottomNav, stays put) · gradient (the faint top gradient of tab pages) · scrollRef · still (no pull past the ends: pages with their own gesture —
     Home's sheet, the cameras, the splash; every other page bounces, owner 2026-11-19) · children: the scrolling content */
  CS.Page = function Page(p) {
    R.useEffect(function () { CS.tintTop(); }, [p.bg, p.theme, p.className]);
    return h('section', { className: CS.cx('cs-page', p.bg && p.bg !== 'primary' && 'cs-page--' + p.bg, p.className), 'data-theme': p.theme },
      p.gradient ? h('div', { className: 'cs-page-gradient' }) : null,
      p.top || null,
      h('div', { className: CS.cx('cs-scroll', p.still && 'cs-scroll--still'), ref: p.scrollRef, style: p.scrollStyle }, h('div', { className: 'cs-body', style: p.bodyStyle }, p.children)),
      p.bottom || null, p.over || null);
  };

  /* NavBar (26:121): the native, non-editable bar of every secondary page (owner) · title · onBack · action (text) · actionIcon · onAction */
  CS.NavBar = function NavBar(p) {
    return h('header', { className: CS.cx('cs-navbar', p.className) },
      h('div', { className: 'cs-navbar__side' }, p.onBack === false ? null : h(CS.m.button, Object.assign({ type: 'button', className: 'cs-navbar__btn', 'aria-label': tx('ui.back'), onClick: p.onBack }, CS.press(true)), h(CS.Icon, { name: p.backIcon || 'arrow-left' }))),
      h(T, { t: 'label-large', className: 'cs-navbar__title' }, p.title),
      h('div', { className: 'cs-navbar__side cs-navbar__side--end' },
        p.action ? h('button', { type: 'button', className: 'cs-navbar__btn cs-t-label-medium', onClick: p.onAction }, p.action)
          : p.actionIcon ? h(CS.m.button, Object.assign({ type: 'button', className: 'cs-navbar__btn', 'aria-label': p.actionLabel || p.actionIcon, onClick: p.onAction }, CS.press(true)), h(CS.Icon, { name: p.actionIcon })) : null));
  };
  /* SheetHeader (30:231): title · type: centered | close · onClose. Title Label/Large at bold weight (owner 2026-12-21) */
  CS.SheetHeader = function SheetHeader(p) {
    return h('header', { className: CS.cx('cs-sheethead', p.className) },
      h('div', { className: 'cs-sheethead__side' }, p.type === 'close' ? h(CS.m.button, Object.assign({ type: 'button', 'aria-label': tx('common.close'), onClick: p.onClose }, CS.press(true)), h(CS.Icon, { name: 'x' })) : null),
      h(T, { t: 'label-large', className: 'cs-sheethead__title' }, p.title),
      h('div', { className: 'cs-sheethead__side' }));
  };
  /* SectionHeader (26:136): title · sub · action (icon name for a circle button, e.g. arrow-right) · onAction */
  CS.SectionHeader = function SectionHeader(p) {
    return h('div', { className: CS.cx('cs-secthead', p.className) },
      h('div', { className: 'cs-secthead__text' }, h(T, { t: 'heading-xsmall' }, p.title), p.sub ? h(T, { t: 'paragraph-small', className: 'cs-secthead__sub' }, p.sub) : null),
      p.action ? h(CS.CircleButton, { icon: p.action, label: p.actionLabel, onClick: p.onAction }) : null);
  };
  /* BottomBar (30:250): the page's bottom actions · buttons: [{ label, variant, disabled, onClick }] (one or two, stacked) · note · children (above the buttons:
     Figma "Above bar" — 12 above it, 16 between it and the first button: log in / permission consent, the Pay tab's total)
     · confirm (the Borrow page's "Confirm" footer, Figma 318:27852: 12 above, 12 between the consent and the button, 12 below — scale500)
     · total { label, value } (Buttons=Total 643:34854, owner 2026-11-23: the Pay tab — the total on the left (label 14/20 secondary, amount
       Heading/Small) fills the left, the one button on the right is 128 wide (scale3200, owner 2026-11-23: narrower), 16 apart; one row, so the bar is 36 lower than a total above the button.
       value null: the amount is a bar while loading) */
  CS.BottomBar = function BottomBar(p) {
    var above = p.children != null && p.children !== false && !(Array.isArray(p.children) && !p.children.filter(Boolean).length);
    var btns = (p.buttons || []).map(function (b, i) { return h(CS.Button, Object.assign({ key: i }, b)); });
    return h('footer', { className: CS.cx('cs-bottombar', p.confirm ? 'cs-bottombar--confirm' : above && 'cs-bottombar--above', p.className) },
      p.confirm || !above ? p.children : h('div', { className: 'cs-bottombar__above' }, p.children),
      p.total ? h('div', { className: 'cs-bottombar__row' },
        h('div', { className: 'cs-bottombar__total' },
          h(T, { t: 'paragraph-small', className: 'cs-bottombar__total-k' }, p.total.label),
          p.total.value != null ? h(T, { t: 'heading-small', className: 'cs-bottombar__total-v' }, p.total.value) : h(CS.SkText, { t: 'heading-small', w: CS.rem(96) })),
        btns) : btns,
      p.note ? h(T, { t: 'paragraph-xsmall', className: 'cs-bottombar__note' }, p.note) : null);
  };
  /* BottomNav (30:213): the three tabs (owner: Home, Pay, Account) · on: home | repay | account · onChange(tab)
     Redesigned (owner, 2026-12-29, option A: refined and simple). No pill: a tab that isn't open is a line icon, the open one the very same outline, solid, over a bold label. Green is
     only in the one piece of it that is lit (the door, the clasp, the person); in Dark it is the other way round, the icon Lime and the piece cut out. Each icon is one drawing in a 24 box:
     line (icons/house.svg, icons/wallet.svg; the person in a ring, so that it weighs as much as the two beside it) · solid · from: the middle of its lit piece and how far a circle around it has to
     open to show all of the icon · lit: what the piece is made of, each part as [Light, Dark, how it stands before it settles, the point it settles from]. In Dark it is a little larger, because a dark
     hole in a bright icon looks smaller than a bright spot on a dark one (both sizes are the owner's pick). The colours and the change are in cs-ui.css, its times in MT.TAB. */
  var TAB_ICON = {
    home: { line: 'M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
      solid: 'M2 10a3 3 0 0 1 1.063-2.292l7-5.999a3 3 0 0 1 3.874 0l7 5.999A3 3 0 0 1 22 10v9a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z', from: [12, 17.5, 17.6],
      lit: [['M9.5 22v-7.5A1.5 1.5 0 0 1 11 13h2a1.5 1.5 0 0 1 1.5 1.5V22z', 'M9 22v-8a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v8z', 'scale(.8, .72)', 'bottom']] },
    repay: { line: 'M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4',
      solid: 'M5 2h13a2 2 0 0 1 2 2v2a2 2 0 0 1 2 2v3.27a2 2 0 0 1 1 1.73v2a2 2 0 0 1-1 1.73V20a2 2 0 0 1-2 2H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zm0 2a1 1 0 0 0 0 2h13V4z', from: [18.6, 14, 20.8],
      lit: [['M17.5 12.25h2.25a1.75 1.75 0 0 1 0 3.5H17.5a1.75 1.75 0 0 1 0-3.5z', 'M17.25 11.75h2a2.25 2.25 0 0 1 0 4.5h-2a2.25 2.25 0 0 1 0-4.5z', 'translateX(.6px) scale(.72)', 'center']] },
    account: { line: 'M2.5 12a9.5 9.5 0 0 1 19 0 9.5 9.5 0 0 1-19 0zM9 10a3 3 0 0 1 6 0 3 3 0 0 1-6 0zM6.6 19.5a6 6 0 0 1 10.8 0',
      solid: 'M1.5 12a10.5 10.5 0 0 1 21 0 10.5 10.5 0 0 1-21 0z', from: [12, 9.5, 13.4],
      lit: [['M9.25 9.5a2.75 2.75 0 0 1 5.5 0 2.75 2.75 0 0 1-5.5 0z', 'M8.75 9.5a3.25 3.25 0 0 1 6.5 0 3.25 3.25 0 0 1-6.5 0z', 'translateY(1.2px) scale(.76)', 'center'],
        ['M6.9 17.4a5.9 5.9 0 0 1 10.2 0A7.4 7.4 0 0 1 12 19.4a7.4 7.4 0 0 1-5.1-2z', 'M6.12 18.14a6.25 6.25 0 0 1 11.76 0 8.5 8.5 0 0 1-11.76 0z', 'translateY(1.6px)', 'bottom']] }
  }, TABS;
  tx.each(function () { TABS = [['home', tx('ui.home')], ['repay', tx('common.pay')], ['account', tx('common.account')]]; });
  function tabIcon(d) {
    var pc = function (n) { return Math.round(n / 24 * 1e4) / 100 + '%'; }, f = d.from;
    return h('span', { className: 'cs-bnav__icon', 'aria-hidden': true, style: { '--cs-tab-at': pc(f[0]) + ' ' + pc(f[1]), '--cs-tab-r': pc(f[2]) } },
      h('svg', { className: 'cs-bnav__line', viewBox: '0 0 24 24' }, h('path', { d: d.line })),
      h('svg', { className: 'cs-bnav__solid', viewBox: '0 0 24 24' }, h('g', null, h('path', { d: d.solid, fillRule: 'evenodd' }), d.lit.map(function (l, i) {
        return h('g', { key: i, className: 'cs-bnav__lit', style: { '--cs-tab-from': l[2], transformOrigin: l[3], '--cs-tab-i': i } }, h('path', { className: 'cs-art--light', d: l[0] }), h('path', { className: 'cs-art--dark', d: l[1] }));
      }))));
  }
  CS.BottomNav = function BottomNav(p) {
    return h('nav', { className: CS.cx('cs-bnav', p.className) }, TABS.map(function (t) {
      var on = t[0] === p.on;
      return h('button', Object.assign({ key: t[0], type: 'button', className: CS.cx('cs-bnav__item', on && 'is-on'), 'aria-current': on ? 'page' : undefined, onClick: function () { if (p.onChange) p.onChange(t[0]); } }, CS.press()),
        tabIcon(TAB_ICON[t[0]]), h(T, { t: 'label-xsmall', className: 'cs-bnav__label' }, t[1]));
    }));
  };
  /* Tabs (26:161): items [label…] · on (index) · onChange(i). The underline is one bar for the whole row: the tabs are equal width, so
     it is one tab wide and slides by its own width (--cs-tabs-n / --cs-tabs-on, a CSS transform transition — nothing measured, no
     JavaScript per frame) */
  CS.Tabs = function Tabs(p) {
    var items = p.items || [], n = items.length, at = p.on >= 0 && p.on < n ? p.on : -1;
    return h('div', { className: CS.cx('cs-tabs', p.className), role: 'tablist', style: { '--cs-tabs-n': n || 1, '--cs-tabs-on': at < 0 ? 0 : at } }, items.map(function (label, i) {
      var on = i === p.on;
      return h('button', { key: i, type: 'button', role: 'tab', 'aria-selected': on, className: CS.cx('cs-tab', on && 'is-on', 'cs-t-label-small'), onClick: function () { p.onChange && p.onChange(i); } },
        h('span', { className: 'cs-tab__label' }, label));
    }), at < 0 ? null : h('span', { key: 'bar', className: 'cs-tabs__bar', 'aria-hidden': true }));
  };
  /* Segmented (26:193): items [label…] (2 or 3) · on (index) · onChange(i). The white pill is a MaskTrack: it slides (and can be dragged) and
     a label is dark only inside it. */
  CS.Segmented = function Segmented(p) {
    return h(CS.MaskTrack, { className: CS.cx('cs-seg', p.className), trackClass: 'cs-seg__track', layerClass: 'cs-seg__layer', axis: 'x', drag: true, role: 'tablist', itemRole: 'tab',
      items: p.items || [], on: p.on, onChange: p.onChange, itemClass: function () { return 'cs-seg__item cs-t-label-small'; },
      render: function (label) { return h('span', { className: 'cs-seg__label' }, label); } });
  };

  /* Sheet: a bottom sheet over the page (MT.SHEET_IN / SHEET_OUT) with its scrim · open · onClose (scrim tap, ×, drag down) · header (SheetHeader props or
     null) · footer (BottomBar props) · size: tall (owner, 2026-11-18: a fixed 85 % of the screen; the body scrolls) | full (the searchable lists: a fixed height 56 from
     the top, so a search never shrinks it) · children
     Every sheet has the Handle row (Figma 331:24553 — owner, 2026-11-18: all sheets, the same rule and the same drag as the Home sheet):
     drag the handle or the header — or the content when it is scrolled to the top — down: the sheet follows the finger and the scrim
     fades; let go past a quarter of its height or with a quick flick down → it closes; otherwise it settles back (MT.SHEET_BACK).
     Its list bounces past its other end, short ones too (owner, 2026-11-19 — cs-ui.css; not a body whose list scrolls in its own box, which
     bounces itself, nor the date sheet).
     Opening and closing take a fixed time whatever the sheet's height (MT.SHEET_IN 0.3 s / SHEET_OUT 0.2 s — owner, 2026-11-18). Dragging up gives a little. The drag moves the sheet by `translate` so it never fights the enter / exit motion.
     Opening and closing animate a `transform` string (not Motion's y), so the browser runs them off the main thread; `translate` adds to it.
     The sheet's height is read once when a drag starts (reading it on every move makes the browser lay out each frame), and the sheet
     gets its own layer (will-change) only while it is dragged or settling back. */
  var upMax = 0; function UP_MAX() { return upMax || (upMax = 6 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16)); }   /* 96 design px (= --space-2400) in screen px */
  function SheetPanel(p) {
    var ref = R.useRef(null), body = R.useRef(null), here = M.useIsPresent(), dy = M.useMotionValue(0), close = R.useRef(p.onClose); close.current = p.onClose;
    R.useEffect(function () {
      var el = ref.current, sc = body.current, anim = null, g = null, tall = 0;
      var height = function () { return tall || (tall = el.offsetHeight || 1); };
      var off = dy.on('change', function (v) {
        el.style.translate = v ? '0 ' + v + 'px' : '';
        var s = p.scrim.current; if (s) s.style.opacity = String(Math.max(0, 1 - Math.max(v, 0) / height()));
        if (!v && !g) el.style.willChange = '';   /* back in place: drop the layer */
      });
      /* the content that scrolls under the finger: the nearest scrolling box between the touch and the sheet (a sheet's list can scroll
         in its own box, e.g. Choose how to pay — owner, 2026-11-18: scrolling back up there dragged the sheet down) */
      function scroller(t) {
        for (var n = t; n && n !== el; n = n.parentElement) {
          if (n.scrollHeight > n.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(n).overflowY)) return n;
        }
        return sc;
      }
      function start(y, handle, t, x) { if (anim) { anim.stop(); anim = null; } var box = scroller(t); g = { x0: x || 0, y0: y, base: dy.get(), handle: handle, box: box, top: box.scrollTop, mode: null, s: [[performance.now(), y]] }; }
      function move(y, e, x) {
        if (!g) return; var d = y - g.y0;
        if (!g.mode) {
          var dx = Math.abs((x || 0) - g.x0);
          if (Math.abs(d) < 4 && dx < 4) return;
          if (dx > Math.abs(d)) { g.mode = 'scroll'; return; }   /* mostly sideways (a pager): never the sheet's (owner, 2026-11-20) */
          /* "at the top" allows the 1px that makes a short list bounce (cs-ui.css): a list left scrolled by that pixel still hands a pull down to the sheet */
          g.mode = g.handle || (g.top <= 1 && g.box.scrollTop <= 1 && d > 0) ? 'sheet' : 'scroll';
          if (g.mode === 'sheet') { g.y0 = y; d = 0; tall = el.offsetHeight || 1; el.style.willChange = 'transform, translate'; if (CS.gesture) CS.gesture(); }
        }
        if (g.mode !== 'sheet') return;
        if (e && e.cancelable) e.preventDefault();
        var v = g.base + d; dy.set(v < 0 ? Math.max(v * 0.2, -UP_MAX()) : v);   /* pulled up: a little give, never more than the colour below the sheet (96) */
        g.s.push([performance.now(), y]); if (g.s.length > 6) g.s.shift();
      }
      function end() {
        var x = g; g = null; if (!x || x.mode !== 'sheet') return;
        var a = x.s[0], b = x.s[x.s.length - 1], dt = (b[0] - a[0]) / 1000, vel = dt > 0 ? (b[1] - a[1]) / dt : 0, v = dy.get();
        if (v > height() * 0.25 || (vel > 800 && v > 0)) { close.current && close.current(); return; }   /* closing: keep the layer for the slide out */
        if (!v) { el.style.willChange = ''; return; }
        anim = M.animate(dy, 0, MT.SHEET_BACK);
      }
      var onHandle = function (t) { return !!(t && t.closest && t.closest('.cs-sheet__grab, .cs-sheethead')); };
      var ts = function (e) { start(e.touches[0].clientY, onHandle(e.target), e.target, e.touches[0].clientX); };
      var tm = function (e) { move(e.touches[0].clientY, e, e.touches[0].clientX); };
      var md = function (e) {
        if (e.pointerType !== 'mouse' || e.button) return; start(e.clientY, onHandle(e.target), e.target, e.clientX);
        var mv = function (ev) { move(ev.clientY, ev, ev.clientX); }, up = function () { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); end(); };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
      };
      el.addEventListener('touchstart', ts, { passive: true }); el.addEventListener('touchmove', tm, { passive: false });
      el.addEventListener('touchend', end); el.addEventListener('touchcancel', end); el.addEventListener('pointerdown', md);
      return function () { off(); if (anim) anim.stop(); el.removeEventListener('touchstart', ts); el.removeEventListener('touchmove', tm); el.removeEventListener('touchend', end); el.removeEventListener('touchcancel', end); el.removeEventListener('pointerdown', md); };
    }, []);
    return h(CS.m.div, { ref: ref, className: CS.cx('cs-sheet', p.size === 'tall' && 'cs-sheet--tall', p.size === 'full' && 'cs-sheet--full', p.className), role: 'dialog', 'aria-modal': true, 'data-leaving': here ? undefined : '',
        initial: CS.reduce ? false : { transform: 'translateY(100%)' }, animate: { transform: 'translateY(0%)', transition: moveT(MT.SHEET_IN) },
        exit: { transform: 'translateY(100%)', transition: moveT(MT.SHEET_OUT) } },
      h('div', { className: 'cs-sheet__grab', 'aria-hidden': true }, h('i')),
      p.header ? h(CS.SheetHeader, Object.assign({ type: 'close', onClose: p.onClose }, p.header)) : null,
      h('div', { className: 'cs-sheet__body', ref: body }, p.children),
      p.footer ? h(CS.BottomBar, p.footer) : null);
  }
  CS.Sheet = function Sheet(p) {
    var scrim = R.useRef(null);
    R.useEffect(function () { if (!p.open) return; CS.tintTop(1); return function () { CS.tintTop(-1); }; }, [!!p.open]);   /* the phone's bar above the page darkens with it */
    return h(CS.AP, { onExitComplete: p.onExited }, p.open ? [
      h(CS.m.div, { key: 'scrim', className: 'cs-scrimwrap', initial: { opacity: 0 }, animate: { opacity: 1, transition: MT.SCRIM_IN }, exit: { opacity: 0, transition: MT.SCRIM_OUT }, onClick: p.onClose },
        h('div', { className: 'cs-scrim', ref: scrim })),
      h(SheetPanel, Object.assign({ key: 'sheet', scrim: scrim }, p))
    ] : null);
  };

  /* Toasts (30:214): list [{ id, message, icon, action, onAction }] — the newest drops in from the top and covers the one before.
     The drop and the shrink of the one behind are one `transform` string with the fade (opacity), so the browser runs them, not JavaScript. */
  CS.Toast = function Toast(p) {
    return h('div', { className: CS.cx('cs-toast', p.className), role: 'status' }, h(CS.Icon, { name: p.icon || 'circle-check' }),
      h(T, { t: 'paragraph-medium', className: 'cs-toast__msg' }, p.message),
      p.action ? h('button', { type: 'button', className: 'cs-toast__action cs-t-label-small', onClick: p.onAction }, p.action) : null);
  };
  CS.Toasts = function Toasts(p) {
    var list = (p.list || []).slice(-2);
    return h('div', { className: 'cs-toasts' }, h(CS.AP, null, list.map(function (t, i) {
      var top = i === list.length - 1;
      var scale = top ? 1 : 0.96;   /* the same translateY + scale functions in every state, so the values blend cleanly */
      return h(CS.m.div, { key: t.id, style: { gridArea: '1 / 1', zIndex: i }, initial: { opacity: 0, transform: 'translateY(-16px) scale(1)' },
        animate: { opacity: top ? 1 : 0.6, transform: 'translateY(' + (top ? 0 : 6) + 'px) scale(' + scale + ')', transition: moveT(MT.TOAST) },
        exit: { opacity: 0, transform: 'translateY(-16px) scale(' + scale + ')', transition: moveT(MT.FADE) } }, h(CS.Toast, t));
    })));
  };
  /* Tooltip (86:309): text · arrow: top | bottom · theme: dark | light · style (where it sits) */
  CS.Tooltip = function Tooltip(p) {
    var arrow = h('div', { className: 'cs-tip__arrow', style: p.arrowX != null ? { marginLeft: p.arrowX } : null });
    return h(CS.m.div, { className: CS.cx('cs-tip', p.arrow === 'bottom' && 'cs-tip--bottom', p.theme === 'light' && 'cs-tip--light', p.className), style: p.style, role: 'tooltip',
      initial: { opacity: 0, y: p.arrow === 'bottom' ? 4 : -4 }, animate: { opacity: 1, y: 0, transition: MT.FADE }, exit: { opacity: 0, transition: MT.FADE }, onClick: p.onClick },
      p.arrow === 'bottom' ? null : arrow, h('div', { className: 'cs-tip__bubble' }, h(T, { t: 'paragraph-small' }, p.text)), p.arrow === 'bottom' ? arrow : null);
  };
  /* FloatingPill (175:13766): a large primary pill floating bottom-right with the one shadow (Elevation/floating) · label · icon · onClick */
  CS.FloatingPill = function FloatingPill(p) {
    return h(CS.m.div, { className: CS.cx('cs-fab', p.className), initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0, transition: MT.TOAST } },
      h(CS.PillButton, { variant: 'primary', size: 'large', label: p.label, icon: p.icon, onClick: p.onClick }));
  };
  /* PageGradient (94:307): the faint top gradient of tab pages (Page{gradient} draws it; this is for the stage) */
  CS.PageGradient = function PageGradient() { return h('div', { className: 'cs-page-gradient', style: { position: 'relative', height: '20rem' } }); };
  /* TuneButton: opens the Tune panel (prototype only) */
  CS.TuneButton = function TuneButton() {
    // MOCK(tune): demo-only — do not ship the Tune button
    if (!window.CSTune || /[?&]tune=0/.test(location.search)) return null;
    return h('button', { type: 'button', className: 'cs-tune-btn', onClick: function () { window.CSTune.open(); } }, 'Tune');
  };
})();
