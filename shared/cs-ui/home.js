/* @handoff reference — home and borrow tops, amount slider, term chips, the rising sheet and its gestures */
/* CashSaya UI — home: HomeHeader (Home A dashboard top, 161:618), HomeOrderHeader (the Borrow page's order top, 317:674), AmountSlider, TermChips,
   BorrowHeroCard (128:561), HomeSheet (the sheet that slides over the dark top), QuickActions, ThemeToggle (199:660).
   Home's and Pay's tops are brand tops (bgBrandSurface: yellow in Light, black in Dark — owner 2026-11-21) and follow the theme. */
(function () {
  'use strict';
  var tx = window.CS_I18N.tx;   /* every text a person reads is a string: shared/strings/en.js, tl.js */
  var CS = window.CS, R = window.React, M = window.Motion, h = CS.h, T = CS.Text, MT = CS.MT;

  /* the App bar (Figma "Home header · dark" Bar=Home | Bar=Back, 317:674): the logo + Contact us (owner 2026-12-23: the headset, a plain white icon, always;
     Messages is on Account), or (bar: 'back') a back button in a circle, the title centred (Label/Large) and an empty slot of the same size on the right */
  function Bar(p) {
    if (p.bar === 'back') return h('div', { className: 'cs-hhead__bar cs-hhead__bar--back' },
      h(CS.m.button, Object.assign({ type: 'button', className: 'cs-hhead__icon', 'aria-label': tx('ui.back'), onClick: p.onBack }, CS.press(true)), h(CS.Icon, { name: 'arrow-left' })),
      h(T, { t: 'label-large', as: 'b' }, p.title || ''), h('i', { className: 'cs-hhead__slot' }));
    return h('div', { className: 'cs-hhead__bar' }, h(CS.AppName, { name: p.appName }),
      p.right || h(CS.CircleButton, { icon: 'headset', look: 'onbrand', label: tx('common.contactUs'), onClick: p.onContact }));
  }
  /* HomeHeader (Home A, Figma Home header · dashboard 161:618): type: offer | status | welcome · label · amount · meta · metaIcon · title · body · cta (button label; primary) · onCta · onContact
     · steps ({ filled, of, note }: a steps bar with its line under the body — the application being checked; owner 2026-12-22) · appName · art (welcome: the hero picture) · loading (owner 2026-11-21: until B2 returns — the App bar real; the label, the amount, the line
     under it and the button area are skeleton blocks in the theme's own colours; one "Loading" region) */
  /* BrandHeader (Figma Pay · Top, owner 2026-11-21): the yellow top for a HomeStage — the title stays put (as Home's App bar: the sheet rises
     to just under it) and the content under it (children) follows a pull, like Home's. On bgBrandSurface: yellow in Light, black in Dark.
     12 above the 40 title row (as Home's, so the logo and the buttons keep their place from tab to tab), 16 between items, 40 under (24 to the resting sheet + the sheet's 16 overlap). · title · action (a button at the
     title's right, e.g. the Pay calendar's; an array for several; CircleButton look 'onbrand': plain white icons, Contact us always at the edge) · appName (owner 2026-11-23: the title row as Home's App bar —
     the app name in Heading/XSmall instead of a page title; Figma Pay "Title row": App name + Contact us + Calendar) · bare (nothing under the title row: the sheet rests 16 under
     the logo, as much as above it; owner 2026-12-23) · children */
  CS.BrandHeader = function BrandHeader(p) {
    return h('div', { className: CS.cx('cs-bhead', p.bare && 'cs-bhead--bare', p.className) },   /* Ink with Paper text in Light, near-black in Dark (PocoCash VI) */
      h('div', { className: 'cs-hhead__bar' }, p.appName ? h(CS.AppName, { name: p.appName })
        : h(T, { t: 'heading-large', as: 'h1', style: { margin: 0, flex: '1 1 auto' } }, p.title), p.action || null),
      p.children ? h('div', { className: 'cs-hhead__content' }, p.children) : null);
  };
  /* TransferRoute: the money's way from PocoCash to the person's account, for the Ink top (owner, 2026-12-28: in the button's place while a loan is on its way). A soft neon light runs along
     the line; the logo it reaches answers with a ring. It says nothing that the text doesn't, so a screen reader only gets the note · name (the wallet or bank: its logo, CS.logoFor) · kind
     (bank: a bank icon when we have no logo; else a wallet) · note (how long it takes, over the line) */
  CS.TransferRoute = function TransferRoute(p) {
    var i = function (cls) { return h('i', { className: 'cs-route__' + cls }); };
    return h('div', { className: CS.cx('cs-route', p.className) },
      h('span', { className: 'cs-route__tile cs-route__tile--from', 'aria-hidden': true }, h(CS.BrandLogo, { kind: 'symbol-color-on-ink', alt: '' })),
      h('div', { className: 'cs-route__way' }, p.note ? h(T, { t: 'paragraph-xsmall', className: 'cs-route__note' }, p.note) : null,
        h('div', { className: 'cs-route__line', 'aria-hidden': true }, h('div', { className: 'cs-route__lane' }, h('div', { className: 'cs-route__run' },
          i('glow cs-route__glow--far'), i('glow cs-route__glow--near'), i('halo'), i('beam'), i('spot'))))),
      h('span', { className: 'cs-route__tile cs-route__tile--to' }, h(CS.LogoTile, { name: p.name, kind: p.kind })));
  };
  /* HomeHeader: Home's brand top · route ({ name, kind, note }: a TransferRoute in the button's place, while a loan is on its way) */
  CS.HomeHeader = function HomeHeader(p) {
    var type = p.type || 'offer';
    /* owner 2026-11-21: the brand top — yellow with black text in Light, black with white text in Dark (bgBrandSurface); it follows the theme,
       so the skeleton blocks are the theme's own */
    var cls = CS.cx('cs-hhead', 'cs-hhead--brand', p.className);
    if (p.loading) return h('header', { className: cls }, h(Bar, p),
      h(CS.Placeholders, { className: 'cs-hhead__content' },
        /* the shape of what comes: a status (in review, not approved) has a title, two or three lines and maybe a steps bar, and a button only with cta, so the sheet doesn't move when it loads */
        type === 'status' ? h('div', { className: 'cs-stack cs-gap-300', style: p.cta ? { paddingBottom: 'var(--space-100)' } : null }, h(CS.SkText, { t: 'label-xsmall', w: '30%', dark: true }), h(CS.SkText, { t: 'heading-small', w: '78%', dark: true }), h(CS.SkLines, { t: 'paragraph-medium', n: p.cta || p.steps ? 2 : 3, dark: true }),
          p.steps ? h('div', { className: 'cs-hhead__steps' }, h(CS.Sk, { h: 'var(--space-100)', r: 'full', dark: true }), h(CS.SkText, { t: 'paragraph-xsmall', w: '45%', dark: true })) : null)
          : h('div', { className: 'cs-hhead__amount' }, h(CS.SkText, { t: 'label-xsmall', w: '38%', dark: true }), h(CS.SkText, { t: 'mono-display-large', w: '62%', dark: true }),
          h(CS.SkText, { t: 'paragraph-small', w: '50%', dark: true })),
        type === 'status' && !p.cta ? null : h(CS.Sk, { h: 'var(--space-1400)', r: 'full', dark: true })));   /* the button area: the Button's 56, a pill */
    return h('header', { className: cls },
      h(Bar, p),   /* every type has the App bar — Welcome too (Figma Home header · dashboard Type=Welcome: App bar wrap above the picture; owner, 2026-11-19) */
      type === 'welcome' ? h(CS.Art, { name: p.art || 'hero-borrow', className: 'cs-hhead__art' }) : null,
      h('div', { className: 'cs-hhead__content', style: type === 'offer' ? null : { gap: 'var(--space-300)' } },
        type === 'offer' ? h('div', { className: 'cs-hhead__amount' },
          h(T, { t: 'label-xsmall', className: 'cs-hhead__label' }, p.label || tx('common.youCanBorrowUp')),
          h('div', { className: 'cs-hhead__row' }, h(T, { t: 'mono-display-large', num: true }, p.amount)),
          p.meta ? h('div', { className: 'cs-hhead__meta' }, p.metaIcon !== false ? h(CS.Icon, { name: p.metaIcon || 'info' }) : null, h(T, { t: 'paragraph-small' }, p.meta)) : null)
          : h(R.Fragment, null,
            p.label && type === 'status' ? h(T, { t: 'label-xsmall', className: 'cs-hhead__label' }, p.label) : null,
            h(T, { t: type === 'welcome' ? 'heading-large' : 'heading-small', as: 'h1', className: 'cs-hhead__title' }, p.title),
            p.body ? h(T, { t: 'paragraph-medium', as: 'p', className: 'cs-hhead__body' }, p.body) : null,
            p.steps ? h('div', { className: 'cs-hhead__steps' }, h(CS.ProgressSteps, { filled: p.steps.filled, of: p.steps.of }),
              p.steps.note ? h(T, { t: 'paragraph-xsmall', className: 'cs-hhead__meta' }, p.steps.note) : null) : null,
            p.cta ? h('div', { style: { height: 'var(--space-300)' } }) : null),   /* the 8 spacer only sits above a CTA (Figma: no CTA → body is last) */
        p.route ? h(CS.TransferRoute, p.route) : p.cta ? h(CS.Button, { variant: 'onbrand', label: p.cta,   /* Lime with Ink text on the Ink top (PocoCash VI: lime on ink) */ disabled: p.ctaDisabled, onClick: p.onCta }) : null,
        p.children));
  };

  /* AmountSlider: value · min · max · step · onChange(value) · onEnd(value) (once, when the finger lifts or the drag is cut off) — the knob
     follows the finger at once (numbers that follow a slider never animate).
     Light on slow phones: the track is measured once when the finger goes down (not on every move); onChange is called only when the
     amount actually changes step; the fill and the knob move by transform, so nothing is re-laid out while dragging. The fill is a full-width
     bar slid along inside the rounded rail (the rail clips it), so both ends stay round; the knob rides a track-wide layer slid by the same
     share, inside a clip that is half a knob wider than the track on each side (so the layer never makes the page wider). */
  /* + light (on a light page — the loan estimate 58:3505: rail background tertiary, fill brand strong, an ink knob) · ends (false: no
     min / max labels under it, as on the estimate) · minLabel · maxLabel (the end labels' words; default the pesos, e.g. maxLabel
     "₱50,000 incl. ₱10,000 temporary credit") */
  CS.AmountSlider = function AmountSlider(p) {
    var ref = R.useRef(null), min = p.min || 0, max = p.max || 1, step = p.step || 100;
    var share = Math.max(0, Math.min(1, (p.value - min) / (max - min || 1)));
    var latest = R.useRef(p); latest.current = p;                         /* the newest props, for a drag that started a few renders ago */
    var stop = R.useRef(null);                                             /* ends the drag in progress */
    R.useEffect(function () { return function () { if (stop.current) stop.current(); }; }, []);   /* never leave listeners behind */
    function down(e) {
      if (stop.current) stop.current();
      var el = ref.current, r = el.getBoundingClientRect(), left = r.left, width = r.width || 1, id = e.pointerId, last = p.value;
      var at = function (ev) {
        var q = latest.current, lo = q.min || 0, hi = q.max || 1, st = q.step || 100;
        var v = Math.min(hi, lo + Math.round(Math.max(0, Math.min(1, (ev.clientX - left) / width)) * (hi - lo) / st) * st);
        if (v !== last) { last = v; q.onChange && q.onChange(v); }
      };
      var end = function () {
        if (stop.current !== end) return; stop.current = null;
        el.removeEventListener('pointermove', at); el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end); el.removeEventListener('lostpointercapture', end);
        try { if (el.hasPointerCapture && el.hasPointerCapture(id)) el.releasePointerCapture(id); } catch (x) {}
        var q = latest.current; q.onEnd && q.onEnd(last);
      };
      stop.current = end;
      el.addEventListener('pointermove', at); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
      try { el.setPointerCapture(id); } catch (x) {}                      /* the finger keeps driving the slider when it leaves the track */
      at(e);
    }
    return h('div', { className: CS.cx('cs-slider', p.light && 'cs-slider--light', p.className) },
      h('div', { className: 'cs-slider__track', ref: ref, onPointerDown: down, role: 'slider', 'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': p.value },
        h('i', { className: 'cs-slider__rail' }, h('i', { className: 'cs-slider__fill', style: { transform: 'translateX(' + (share - 1) * 100 + '%)' } })),
        h('i', { className: 'cs-slider__knobs' }, h('i', { className: 'cs-slider__run', style: { transform: 'translateX(' + share * 100 + '%)' } }, h('i', { className: 'cs-slider__knob' })))),
      p.ends === false ? null : h('div', { className: 'cs-slider__ends' }, h(T, { t: 'paragraph-xsmall' }, p.minLabel || CS.peso(min)), h(T, { t: 'paragraph-xsmall' }, p.maxLabel || CS.peso(max))));
  };
  /* TermChips: items [label…] · on (index) · onChange(i) — the yellow pill is the one picked */
  CS.TermChips = function TermChips(p) {
    return h('div', { className: CS.cx('cs-terms', p.className) }, (p.items || []).map(function (x, i) {
      return h(CS.m.button, Object.assign({ key: i, type: 'button', className: CS.cx('cs-term', i === p.on && 'is-on', 'cs-t-label-small'), onClick: function () { p.onChange && p.onChange(i); } }, CS.press()), x);
    }));
  };
  /* HomeOrderHeader (the Borrow page's dark top, 317:639; was Home B): amount · min · max · onAmount(value) · onAmountEnd(value) (the slider let go)
     · onEdit · terms [labels] · term · onTerm · label
     · bar ('back': back button + title, no Contact us) · title · onBack · onContact · appName · locked (no slider) · maxLabel (the slider's right label,
     e.g. "₱50,000 incl. ₱10,000 temporary credit" — Figma 318:28355 with temporary credit) */
  CS.HomeOrderHeader = function HomeOrderHeader(p) {
    /* the brand top too (owner 2026-11-21, Figma Home header · dark 317:674 now on bgBrandSurface): ink slider and term chips */
    return h('header', { className: CS.cx('cs-hhead', 'cs-hhead--brand', p.className) }, h(Bar, p),
      h('div', { className: 'cs-hhead__content' },
        h('div', { className: 'cs-hhead__amount' }, h(T, { t: 'label-xsmall', className: 'cs-hhead__label' }, p.label || tx('common.disbursementAmount')),
          h('div', { className: 'cs-hhead__row' }, h(T, { t: 'mono-display-large', num: true }, CS.peso(p.amount)),
            p.onEdit ? h(CS.m.button, Object.assign({ type: 'button', className: 'cs-hhead__icon cs-hhead__icon--plain', 'aria-label': tx('ui.changeAmount'), onClick: p.onEdit }, CS.press(true)), h(CS.Icon, { name: 'pencil' })) : null)),
        p.locked ? null : h(CS.AmountSlider, { value: p.amount, min: p.min, max: p.max, step: p.step, onChange: p.onAmount, onEnd: p.onAmountEnd, maxLabel: p.maxLabel }),
        p.terms ? h(CS.TermChips, { items: p.terms, on: p.term, onChange: p.onTerm }) : null, p.children));
  };
  /* BorrowHeroCard (128:561): amount · limit (text) · chips [labels] · chip (index) · onChip · onEdit · perPayment · note */
  CS.BorrowHeroCard = function BorrowHeroCard(p) {
    return h('div', { className: CS.cx('cs-bhero', p.className), 'data-theme': 'light' },
      h('div', { className: 'cs-bhero__top' }, h(T, { t: 'label-medium' }, p.label || tx('ui.youllReceive')), h(T, { t: 'paragraph-small' }, p.limit)),
      h('div', { className: 'cs-hhead__row' }, h(T, { t: 'mono-display-large', num: true }, CS.peso(p.amount)),
        h(CS.m.button, Object.assign({ type: 'button', className: 'cs-hhead__icon', style: { background: 'var(--bg-inverse-secondary)' }, 'aria-label': tx('ui.changeAmount'), onClick: p.onEdit }, CS.press(true)), h(CS.Icon, { name: 'pencil' }))),
      p.chips ? h(CS.TermChips, { items: p.chips, on: p.chip, onChange: p.onChip }) : null,
      h('i', { className: 'cs-bhero__rule' }),
      h('div', { className: 'cs-bhero__sum' }, h('div', { className: 'cs-bhero__sum-row' }, h(T, { t: 'paragraph-medium' }, p.perLabel || tx('ui.youPayEvery15Days')), h(T, { t: 'label-large', as: 'b' }, p.perPayment)),
        p.note ? h(T, { t: 'paragraph-small' }, p.note) : null));
  };
  /* HomeSheet: the white sheet that slides over a dark home top (grab handle, rounded top) · children */
  CS.HomeSheet = function HomeSheet(p) {
    return h('div', { className: CS.cx('cs-hsheet', p.className) }, h('div', { className: 'cs-hsheet__grab' }, h('i')), p.children);
  };
  /* HomeStage (owner, 2026-11-18): Home A's top (and the Borrow page's) stays put and the sheet moves over it.
     · header (the HomeHeader / HomeOrderHeader element) · foot (the legal note: pinned to the bottom of the sheet when the content is short)
     · children (the sheet)
     The sheet rests just under the top (its top overlaps it by space-600). It rises until its top is space-300 under the App bar, covering
     the top, when you drag the Handle row up or drag / swipe up anywhere on it (no tap: owner). Drag / swipe down (from the handle, or
     anywhere while its content is scrolled to the top) → back to rest; at rest a pull down gives and springs back.
     Smoothness (owner: it felt slow and jerky): a new drag stops the running spring at once (they used to fight); the browser is told up
     front that the sheet owns vertical drags at rest (touch-action: none), so there is no wait before it follows; nothing re-lays out
     while it moves — the legal note moves by transform; the content can scroll as soon as the sheet heads up (not after the spring's
     long tail); the finger's speed is handed to the spring.
     The sheet comes first (owner, 2026-12-29): a drag reaches it whatever it starts on (words, a button, the licence card) and never ends in a tap; the mouse does what a finger does.
     It belongs to the finger that began it: another one on the phone (a thumb at its edge, a second one that lands half-way) neither stops it nor takes it over.
     While a drag moves the sheet, the content moves with it — it never scrolls on its own at the same time (owner). At rest the content
     does not scroll; once risen it scrolls normally and bounces past its bottom end, short content too (owner, 2026-11-19: lists bounce —
     cs-ui.css adds the 1px float only when not at rest; at the top a pull down still takes the sheet back, the 1px counting as the top).
     When the whole sheet fits at rest (short content, owner) it never rises: a drag or a quick swipe (handle or content) gives a little
     and it springs back.
     The black top (owner, 2026-11-20 — "按住主页的黑色区域可以过度滑动但是仅限Art和Content"): at rest a drag down on it pulls the sheet down with
     the same give, and the top's Art and Content move down with it by the same amount; the App bar stays. Let go → it springs back. A drag up
     there does nothing (only a pull past the end), nor a sideways drag or one that starts on the amount slider; a tap still taps.
     Only a pull from the top moves Art and Content (one transform each, from the sheet's position, until the sheet is back at rest); a pull
     on the white sheet moves the sheet alone, as before (owner, 2026-11-20: "按住白色区域的时候还是只滑动白色区域").
     Springs: CS.MT.SHEET.
     Opt-in (owner 2026-11-23, the Pay list): riseShort — a short sheet rises too (drag / swipe up as for long content) instead of only
     giving; restKey — when it changes, a risen sheet springs back to rest (the Pay list ↔ calendar switch). The page's bottom bar
     (CS.Page bottom, e.g. the Pay bar) drags the sheet as its content does: at rest a vertical drag moves the sheet; risen, a drag down
     with the content at its top moves the sheet, any other vertical drag scrolls the content (with a short glide on release); a tap on its
     buttons still taps.
     A top with only its title row (BrandHeader bare, owner 2026-12-23) leaves the sheet no room to rise (`flat`: under space-300): its content scrolls
     at rest, as if risen; only a pull down at the content's top moves the sheet. */
  CS.HomeStage = function HomeStage(p) {
    var stage = R.useRef(null), head = R.useRef(null), scroller = R.useRef(null), content = R.useRef(null), footRef = R.useRef(null), y = M.useMotionValue(0);
    var st = R.useState({ rest: 0, open: 0, ready: false, fits: false }), pos = st[0], posRef = R.useRef(pos); posRef.current = pos;
    var on = R.useState(false), open = on[0], setOpen = on[1];            /* `open`: the layout (scroll, padding) — switched once the spring settles */
    var openRef = R.useRef(false);                                         /* where the sheet is going: read by the gestures at once */
    var anim = R.useRef(null);
    var drag = R.useRef(null), dragEnd = R.useRef(0), fitsRef = R.useRef(false), slack = M.useMotionValue(0);
    var winOff = R.useRef(null);   /* takes off the window listeners of a handle / mouse drag in progress (also when the page goes away mid-drag) */
    /* opt-in (owner 2026-11-21, the Pay calendar): onPullDown fires when a pull down on the resting sheet is let go past 72px; springRest makes
       the sheet spring to its new resting place when the top changes height (instead of jumping); onPullUp fires on a drag up from rest (48px
       or a quick swipe) instead of raising the sheet. Read through refs: the listeners are set once. */
    var pullRef = R.useRef(null); pullRef.current = p.onPullDown; var pullUpRef = R.useRef(null); pullUpRef.current = p.onPullUp;   /* onPullUp: a drag up past 48px from rest, instead of raising the sheet */ var springRef = R.useRef(false); springRef.current = p.springRest && typeof p.springRest === 'object' ? p.springRest : !!p.springRest; var lastRest = R.useRef(null);
    var riseRef = R.useRef(false); riseRef.current = !!p.riseShort;
    var isFlat = function (q) { return q.ready && q.rest - q.open < 8; }, flat = isFlat(pos);
    /* whose is a vertical drag that starts on the content (or the bottom bar): the sheet's, or the content's scroll */
    var sheetTakes = R.useRef(null); sheetTakes.current = function (top, dy) { return !openRef.current && !isFlat(posRef.current) ? true : top <= 1 && dy > 0; };
    /* the legal note sits at the visible bottom of the sheet and moves with it — a transform driven by the sheet's own position, so it
       never jumps when the sheet settles (owner, 125:8358). It rises by the part of the sheet that is below the screen, but never above
       the end of the content (`slack`: the empty space the note was pushed down by). */
    /* what is drawn never goes above the risen position: a fast swipe's spring would otherwise overshoot and lift the sheet's bottom
       edge off the screen (a gap flashing under it) */
    var yView = M.useTransform(y, function (v) { return Math.max(v, posRef.current.open); });
    var footY = M.useTransform([yView, slack], function (v) { return -Math.min(Math.max(v[0] - posRef.current.open, 0), v[1]); });   /* slack is a motion value: content that grows later (the offers page) moves the note at once */
    /* the top's Art and Content follow the sheet while a pull that started on the top is out (the App bar never moves) */
    var pulled = R.useRef([]), headPull = R.useRef(false);
    R.useEffect(function () {
      var last = 0;
      return yView.on('change', function (v) {
        var d = posRef.current.ready && headPull.current ? Math.max(0, v - posRef.current.rest) : 0; if (d < 0.5) d = 0;
        if (!d && !drag.current) headPull.current = false;                     /* back at rest: the next pull decides again */
        if (d === last) return; last = d;
        if (!pulled.current.length || !pulled.current[0].isConnected) pulled.current = head.current ? Array.prototype.slice.call(head.current.querySelectorAll('.cs-hhead__art, .cs-hhead__content')) : [];
        var t = d ? 'translate3d(0, ' + d + 'px, 0)' : '';
        pulled.current.forEach(function (n) { n.style.transform = t; });
      });
    }, []);
    var go = function (o, v, cfg) {
      openRef.current = o;
      var to = o ? posRef.current.open : posRef.current.rest;
      if (anim.current) anim.current.stop();
      /* the content can scroll as soon as the sheet is going up, not when the spring has settled: the spring's tail is long (over a
         second), and the content would not scroll in that time (owner: "the sheet won't scroll for a second or two"). Switching
         overflow / touch-action changes no size, so it costs no layout while the sheet moves (Safari lays the words out once: cs-ui.css). */
      setOpen(o);
      if (CS.reduce) { y.set(to); return; }
      v = Math.max(-3000, Math.min(3000, v || 0));                         /* a very fast flick must not fling the spring */
      var c = anim.current = M.animate(y, to, Object.assign({}, cfg || MT.SHEET, v ? { velocity: v } : null));
      c.then(function () { if (anim.current === c) anim.current = null; });
    };
    R.useLayoutEffect(function () {
      var measure = function () {
        var hd = head.current; if (!hd) return;
        var rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        var bar = hd.querySelector('.cs-hhead__bar');
        var rest = hd.offsetHeight - rem;                                          /* overlap: space-600 */
        var openTop = (bar ? bar.offsetTop + bar.offsetHeight : 0) + rem / 2;     /* space-300 under the App bar */
        var grab = stage.current.querySelector('.cs-hstage__grab'), sh = stage.current.offsetHeight;
        var natural = (content.current ? content.current.offsetHeight : 0) + (footRef.current ? footRef.current.offsetHeight : 0);
        var fits = natural <= sh - rest - (grab ? grab.offsetHeight : 0) + 1;
        fitsRef.current = fits;
        slack.set(footRef.current && content.current ? Math.max(0, footRef.current.offsetTop - (content.current.offsetTop + content.current.offsetHeight)) : 0);
        st[1](function (o) { if (o.rest === rest && o.open === openTop && o.ready && o.fits === fits) return o; return { rest: rest, open: openTop, ready: true, fits: fits }; });
        posRef.current = { rest: rest, open: openTop, ready: true, fits: fits };
        if (fits && !riseRef.current && openRef.current && !drag.current) { openRef.current = false; setOpen(false); }
        /* the screen can change size in the middle of a swipe (the phone's browser bars come and go): never jump the sheet — a running
           spring is sent on to the new place with its speed; a drag keeps going; only a sheet at rest is moved straight there */
        if (drag.current) return;
        var moved = lastRest.current != null && lastRest.current !== rest; lastRest.current = rest;
        /* springRest: true → the sheet spring; an object → that spring (the Pay switch uses MT.MORPH, the same spring as its content) */
        if (anim.current || (moved && springRef.current)) { go(openRef.current, anim.current ? y.getVelocity() : 0, moved && typeof springRef.current === 'object' ? springRef.current : null); return; }
        var cur = openRef.current ? openTop : rest; y.set(cur === y.get() ? cur + 0.001 : cur); y.set(cur);   /* (re-runs the note's transform) */
      };
      measure();
      var ro = window.ResizeObserver ? new ResizeObserver(measure) : null;
      if (ro) { ro.observe(head.current); ro.observe(stage.current); if (content.current) ro.observe(content.current); }
      return function () { ro && ro.disconnect(); };
    }, []);

    /* where the sheet rests now, for a page change that carries the sheet over (PageMorph in layout.js) */
    R.useLayoutEffect(function () { stage.current.csRest = function () { return openRef.current ? posRef.current.open : posRef.current.rest; }; }, []);

    /* a finger that lands while a page change is still moving the sheet (PageMorph) takes it from where it is drawn */
    var grabMorph = function () {
      var el = stage.current.querySelector('.cs-hstage__sheet'), a = el.csMorph; el.csMorph = null;
      if (!a || a.playState !== 'running') return;
      var at = new DOMMatrix(getComputedStyle(el).transform).m42; a.cancel(); y.set(at);
    };

    /* one drag of the sheet, from the handle or from the content: the sheet follows the finger (with resistance past its ends) */
    var begin = function (y0, fromTop) { headPull.current = !!fromTop || (headPull.current && y.get() > posRef.current.rest);   /* (caught mid-spring: no jump) */ if (CS.gesture) CS.gesture(); if (anim.current) { anim.current.stop(); anim.current = null; } y.stop(); grabMorph(); drag.current = { start: y0, from: y.get(), moved: false, s: [[y0, performance.now()]] }; };
    var move = function (y1) {
      var d = drag.current; if (!d) return; var P = posRef.current, dy = y1 - d.start, t = d.from + dy;
      if (Math.abs(dy) > 4) d.moved = true;
      if (d.head && t < Math.min(d.from, P.rest)) t = Math.min(d.from, P.rest);   /* from the black top: only a pull down (never a jump, even mid-spring) */
      else if (fitsRef.current && !riseRef.current && t < P.rest) t = P.rest - (P.rest - t) * 0.35;      /* nothing more to show: it gives, then comes back */
      else if (t < P.open) t = P.open - (P.open - t) * 0.3;
      if (t > P.rest) t = P.rest + (t - P.rest) * 0.35;
      y.set(t); d.s.push([y1, performance.now()]); if (d.s.length > 5) d.s.shift();
    };
    var end = function (y1, tapToggles) {
      var d = drag.current; if (!d) return; if (y1 != null) move(y1); drag.current = null; dragEnd.current = Date.now();
      var a = d.s[0], b = d.s[d.s.length - 1], v = b[1] > a[1] ? (b[0] - a[0]) / (b[1] - a[1]) * 1000 : 0, dy = b[0] - d.start;   /* px / s */
      if (!d.moved) { go(openRef.current); return; }                         /* no tap interaction (owner): stay where it is */
      if (!openRef.current && dy > 72 && pullRef.current) { go(false, 0); pullRef.current(); return; }   /* a long pull down at rest (opt-in) */
      if (!openRef.current && (dy < -48 || v < -400) && pullUpRef.current) { go(false, 0); pullUpRef.current(); return; }   /* a drag up at rest (opt-in) */
      if (d.head) { go(false, Math.max(v, 0) * 0.35); return; }                /* the black top: always back to rest */
      if (fitsRef.current && !riseRef.current) { go(false, v * 0.35); return; }   /* (riseShort: a short sheet rises as a long one) */                    /* short content: a drag or a quick swipe gives, then always back to rest */
      go(openRef.current ? !(dy > 16 || v > 200) : (dy < -48 || v < -400), v); /* from the top, any pull down goes back to rest */
    };
    /* A drag is heard until it is let go, in one of two ways. The mouse, or a finger on the handle or the bottom bar: on the window (a mouse let go where the page can't hear it, over a menu,
       comes back with no button down). mv(event) · up(where it was let go; null: not known) */
    var taken = function (e) { return e.button || (drag.current && !e.isPrimary); };   /* not the main button, or another finger has the sheet */
    var hold = function (e, mv, up) {
      if (winOff.current) winOff.current();
      var kinds = ['pointermove', 'pointerup', 'pointercancel'];
      var hear = function (ev) {
        if (ev.pointerId !== e.pointerId) return;
        if (ev.type === 'pointermove' && (ev.pointerType !== 'mouse' || ev.buttons)) { mv(ev); return; }
        off(); up(ev.type === 'pointerup' ? ev.clientY : null);
      };
      var off = function () { kinds.forEach(function (k) { window.removeEventListener(k, hear); }); if (winOff.current === off) winOff.current = null; };
      kinds.forEach(function (k) { window.addEventListener(k, hear); }); winOff.current = off;
    };
    /* The fingers on the content or the black top (el), each from where it landed: native listeners, not passive, so a drag of the sheet can stop the browser from scrolling. What a finger
       landed on may go away under it (the skeleton gives way to the page), and its events come to that element only: they are heard there too.
       land(touch) → what to know of it (null: not ours) · step(touch, that, event, how many are on el) · lift(that, where; null: not known) */
    var fingers = function (el, land, step, lift) {
      var on = {}, listen = function (node, f, way) { ['touchmove', 'touchend', 'touchcancel'].forEach(function (k) { node[way + 'EventListener'](k, f, { passive: false }); }); };
      var each = function (e, f) { Array.prototype.slice.call(e.changedTouches).forEach(f); };
      var hear = function (e) {
        each(e, function (t) {
          var g = on[t.identifier]; if (e.type === 'touchmove') { if (g) step(t, g, e, Object.keys(on).length); return; }
          delete on[t.identifier]; if (t.target !== el) listen(t.target, lost, 'remove'); if (g) lift(g, e.type === 'touchend' ? t.clientY : null);
        });
      };
      var lost = function (e) { if (!el.contains(e.currentTarget)) hear(e); };
      var start = function (e) {
        if (e.touches.length === e.changedTouches.length) { on = {}; drag.current = null; }   /* nothing else is on the phone: nothing is left over from before */
        each(e, function (t) { on[t.identifier] = land(t); if (t.target !== el) listen(t.target, lost, 'add'); });
      };
      el.addEventListener('touchstart', start, { passive: true }); listen(el, hear, 'add');
      return function () { on = {}; el.removeEventListener('touchstart', start); listen(el, hear, 'remove'); };
    };
    /* Which way a drag goes: how far along (up −, down +) once that is clear, 0 before. A finger never starts off quite straight and a thumb swipes in a curve, and nothing on the sheet
       goes sideways: only a drag twice as far across as along waits, and is asked again from where it is, so one that turns is taken from there. g: { x0, y0 } where it began */
    var along = function (g, x, y, min) {
      var dx = Math.abs(x - g.x0), dy = y - g.y0, across = dx > 2 * Math.abs(dy);
      if (across && dx > 10) { g.x0 = x; g.y0 = y; }
      return across || Math.abs(dy) < min ? 0 : dy;
    };
    /* the handle: mouse or finger */
    var handleDown = function (e) {
      if (taken(e)) return; e.preventDefault(); begin(e.clientY);
      hold(e, function (ev) { move(ev.clientY); }, function (y1) { end(y1, true); });
    };
    /* a sheet drag from content left on the bounce pixel: put it back at 0 (once, as the drag starts), so the sheet never rests 1px scrolled */
    var snap = function () { var el = scroller.current, t = el.scrollTop; if (t > 0 && t <= 1) el.scrollTop = 0; };
    /* a drag of the content with the mouse, or of the bottom bar: the sheet's, or the content scrolls with it, as under a finger, and glides on a little when let go */
    var track = function (e) {
      var el = scroller.current, g = { x0: e.clientX, y0: e.clientY }, last = 0, mode = null, s = [[e.clientY, performance.now()]];
      hold(e, function (ev) {
        var cy = ev.clientY;
        if (!mode) {
          var dy = along(g, ev.clientX, cy, 6);
          if (CS.gesture && (dy || (ev.pointerType === 'mouse' && Math.abs(ev.clientX - e.clientX) > 6))) CS.gesture();   /* the click that ends the drag is dropped (a finger's tap on the bar may slip sideways) */
          if (!dy) return;
          mode = sheetTakes.current(el.scrollTop, dy) ? 'sheet' : 'scroll'; last = g.y0;
          if (mode === 'sheet') { snap(); begin(g.y0); }
        }
        if (mode === 'sheet') move(cy);
        else if (mode === 'scroll') { el.scrollTop -= cy - last; s.push([cy, performance.now()]); if (s.length > 5) s.shift(); }
        last = cy;
      }, function (y1) {
        if (mode === 'sheet') end(y1, false);
        else if (mode === 'scroll' && y1 != null && !CS.reduce) { var a = s[0], t = performance.now() - a[1], v = t ? (y1 - a[0]) / t : 0; if (Math.abs(v) > 0.2) el.scrollBy({ top: -v * 220, behavior: 'smooth' }); }   /* the glide: px/ms × 220 */
      });
    };
    /* the content: at rest every vertical drag moves the sheet; risen, a drag down with the content at its top moves it, anything else
       scrolls the content */
    R.useEffect(function () {
      var el = scroller.current; if (!el) return;
      var off = fingers(el, function (t) { return { x0: t.clientX, y0: t.clientY, top: el.scrollTop, mode: null }; }, function (t, g, e, n) {
        var cy = t.clientY, rest = !openRef.current && !isFlat(posRef.current);
        if (!g.mode) {
          var dy = along(g, t.clientX, cy, rest ? 2 : 6); if (!dy) return;     /* at rest the sheet owns every vertical drag: follow at once */
          if (drag.current || (!rest && n > 1)) { g.mode = 'none'; return; }   /* another finger has it; two fingers zoom */
          g.mode = sheetTakes.current(Math.max(g.top, el.scrollTop), dy) ? 'sheet' : 'scroll';   /* (≤ 1: the bounce pixel still counts as the top) */
          if (g.mode === 'sheet') { snap(); begin(g.y0); }
        }
        /* at rest touch-action keeps the browser out (cs-ui.css). Stopping it here as well would cost the tap of a finger that slips a little: Safari sends no click after a preventDefault */
        if (g.mode === 'sheet') { if (!rest && e.cancelable) e.preventDefault(); move(cy); }
      }, function (g, y1) { if (g.mode === 'sheet') end(y1, false); });
      var md = function (e) { if (e.pointerType === 'mouse' && !e.button) track(e); };
      el.addEventListener('pointerdown', md);
      return function () { off(); el.removeEventListener('pointerdown', md); };
    }, []);
    /* the black top: at rest, a drag down pulls (see above). Touch: native listeners (a pull stops the page from doing anything else); a click
       that ends a pull is dropped (CS.gesture), so the CTA under the finger doesn't fire */
    R.useEffect(function () {
      var el = head.current; if (!el) return;
      /* not from a control that drags on its own (the Borrow page's amount slider), and not when the sheet is up */
      var start = function (x0, y0, t) { return openRef.current || (t && t.closest && t.closest('[role="slider"], input, textarea')) ? null : { x0: x0, y0: y0, mode: null }; };
      var step = function (g, cx, cy, e) {
        var dy = cy - g.y0, dx = cx - g.x0;
        if (!g.mode) {
          if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
          g.mode = dy <= 0 || Math.abs(dx) > Math.abs(dy) || drag.current ? 'none' : 'sheet';
          if (g.mode === 'sheet') { begin(g.y0, true); drag.current.head = true; }
        }
        if (g.mode === 'sheet') { if (e.cancelable) e.preventDefault(); move(cy); }
      };
      var stop = function (g, y1) { if (g.mode === 'sheet') end(y1, false); };
      var off = fingers(el, function (t) { return start(t.clientX, t.clientY, t.target); }, function (t, g, e) { step(g, t.clientX, t.clientY, e); }, stop);
      var md = function (e) {
        var g = e.pointerType === 'mouse' && !e.button ? start(e.clientX, e.clientY, e.target) : null;
        if (g) hold(e, function (ev) { step(g, ev.clientX, ev.clientY, ev); }, function (y1) { stop(g, y1); });
      };
      el.addEventListener('pointerdown', md);
      return function () { off(); el.removeEventListener('pointerdown', md); };
    }, []);
    /* restKey changed (e.g. the Pay list ↔ calendar): a risen sheet goes back to rest, on the springRest spring */
    var restKey = R.useRef(p.restKey);
    R.useEffect(function () {
      if (restKey.current === p.restKey) return; restKey.current = p.restKey;
      if (openRef.current && !drag.current) { go(false, 0, typeof springRef.current === 'object' ? springRef.current : null);
        var sc = scroller.current; if (sc && sc.scrollTop) sc.scrollTo({ top: 0, behavior: CS.reduce ? 'auto' : 'smooth' }); }   /* at rest the content starts at its top */
    }, [p.restKey]);
    /* no longer flat (Pay's list → calendar): a list scrolled at rest goes back to its top, once the sheet has stopped scrolling (is-rest) */
    R.useEffect(function () { var sc = scroller.current; if (!flat && !openRef.current && sc && sc.scrollTop) sc.scrollTo({ top: 0, behavior: CS.reduce ? 'auto' : 'smooth' }); }, [flat]);
    /* the page's bottom bar drags the sheet too (see above). One pointer listener on the page (the bar is CS.Page's `bottom`, a sibling of
       the stage, and may be swapped); the bar has touch-action: none (cs-ui.css), so the browser leaves its drags to us. */
    R.useEffect(function () {
      var pg = stage.current && stage.current.closest('.cs-page'); if (!pg) return;
      var down = function (e) {
        var bar = !taken(e) && e.target.closest && e.target.closest('.cs-bottombar'); if (bar && bar.parentElement === pg) track(e);
      };
      pg.addEventListener('pointerdown', down);
      return function () { pg.removeEventListener('pointerdown', down); };
    }, []);
    /* the page goes away mid-drag: take off the window listeners and stop the spring */
    R.useEffect(function () { return function () { if (winOff.current) winOff.current(); if (anim.current) anim.current.stop(); }; }, []);
    return h('div', { className: CS.cx('cs-hstage', p.className), ref: stage },
      h('div', { className: 'cs-hstage__head', ref: head }, p.header),
      h(CS.m.div, { className: 'cs-hstage__sheet', style: { y: yView, height: 'calc(100% - ' + pos.open + 'px)', visibility: pos.ready ? 'inherit' : 'hidden' } },
        h('div', { className: 'cs-hstage__grab', onPointerDown: handleDown, role: 'button', 'aria-label': open ? tx('ui.showTop') : tx('ui.expand') }, h('i')),
        h('div', { className: CS.cx('cs-hstage__scroll', !open && !flat && 'is-rest'), ref: scroller },
          h('div', { className: 'cs-hstage__body' },
            h('div', { ref: content }, p.children), p.foot ? h(CS.m.div, { className: 'cs-hstage__foot', ref: footRef, style: { y: footY } }, p.foot) : null))));
  };
  /* QuickActions: two QuickActionCards side by side · items [{ title, caption, art, onClick }] */
  CS.QuickActions = function QuickActions(p) {
    return h('div', { className: CS.cx('cs-pad', p.className), style: { display: 'flex', gap: 'var(--space-300)' } }, (p.items || []).map(function (x, i) { return h(CS.QuickActionCard, Object.assign({ key: i }, x)); }));
  };
  /* ThemeToggle (199:660): the Account header's light / dark switch (owner, replaces the bell) · dark (the mode now) · onChange(dark)
     Shows the moon in Light (tap → Dark) and the sun in Dark (tap → Light): just the white icon, no circle.
     The icon never swaps (owner 2026-12-23): it is one drawing that turns from one into the other, on a GSAP timeline (times and curves:
     MT.THEME). After web.dev's theme switch: a disc, a bite that slides over it, and rays, the bite only once the disc has grown.
     Strokes of 2, as heavy and as large as the headset and the calendar beside it (owner 2026-12-23; the ends are icons/moon.svg and sun.svg): the crescent is the outline of a disc with a second
     disc cut out of it. GSAP moves the numbers in one object and draw() writes them once per frame; a tap half-way turns round from there. */
  var SUN = { r: 4, off: 0, bite: 18, turn: -45 }, MOON = { r: 9, off: 1, bite: 8.3, turn: 0 };   /* disc radius · disc off the middle (0–1) · how far the bite's middle is · turn (eight rays: 45° looks the same) */
  var BITE_R = 9, OFF = [0.4, -0.4], RAD = Math.PI / 180;
  function outline(v) {   /* the disc, less the bite */
    var x = 12 + OFF[0] * v.off, y = 12 + OFF[1] * v.off, r = v.r, b = BITE_R, d = v.bite, n = function (q) { return q.toFixed(3); };
    if (d >= r + b) return 'M' + n(x - r) + ' ' + n(y) + 'a' + n(r) + ' ' + n(r) + ' 0 1 1 ' + n(2 * r) + ' 0a' + n(r) + ' ' + n(r) + ' 0 1 1 ' + n(-2 * r) + ' 0Z';
    var a = Math.acos(Math.max(-1, Math.min(1, (d * d + r * r - b * b) / (2 * d * r)))), t = -45 * RAD;
    var p = function (g) { return n(x + r * Math.cos(g)) + ' ' + n(y + r * Math.sin(g)); };
    return 'M' + p(t + a) + 'A' + n(r) + ' ' + n(r) + ' 0 ' + (a < Math.PI / 2 ? 1 : 0) + ' 1 ' + p(t - a) + 'A' + b + ' ' + b + ' 0 ' + (d * d + b * b < r * r ? 1 : 0) + ' 0 ' + p(t + a) + 'Z';
  }
  CS.ThemeToggle = function ThemeToggle(p) {
    var dark = !!p.dark, svg = R.useRef(null), st = R.useRef(null), tl = R.useRef(null);
    if (!st.current) st.current = { v: Object.assign({}, dark ? SUN : MOON), rays: [0, 1, 2, 3, 4, 5, 6, 7].map(function () { return { k: dark ? 1 : 0 }; }), dark: dark };
    function draw() {
      var g = svg.current && svg.current.firstChild, s = st.current; if (!g) return;
      g.setAttribute('transform', 'rotate(' + s.v.turn.toFixed(2) + ' 12 12)');
      g.firstChild.setAttribute('d', outline(s.v));
      s.rays.forEach(function (r, i) {
        var el = g.childNodes[i + 1];
        el.setAttribute('y1', (12 - (6 + 2 * r.k)).toFixed(3)); el.setAttribute('y2', (12 - (6 + 4 * r.k)).toFixed(3));
        el.setAttribute('stroke-opacity', Math.max(0, Math.min(1, (r.k - 0.3) * 2.5)).toFixed(3));
      });
    }
    R.useLayoutEffect(function () {
      var s = st.current, G = window.gsap, Q = MT.THEME;
      if (s.dark === dark) { draw(); return; }
      s.dark = dark; if (tl.current) tl.current.kill();
      var t = tl.current = G.timeline({ onUpdate: draw });
      if (dark) t.to(s.v, { turn: SUN.turn, duration: Q.TURN, ease: Q.EASE_TURN }, 0)
        .to(s.v, { bite: SUN.bite, duration: Q.BITE_OUT, ease: Q.EASE_IN }, 0)
        .to(s.v, { r: SUN.r, off: SUN.off, duration: Q.SHRINK, ease: Q.EASE }, Q.SHRINK_AT)
        .to(s.rays, { k: 1, duration: Q.RAYS_OUT, ease: Q.EASE_RAYS, stagger: Q.RAY_STEP }, Q.RAYS_AT);
      else t.to(s.v, { turn: MOON.turn, duration: Q.TURN, ease: Q.EASE_TURN }, 0)
        .to(s.rays, { k: 0, duration: Q.RAYS_IN, ease: Q.EASE_IN }, 0)
        .to(s.v, { r: MOON.r, off: MOON.off, duration: Q.GROW, ease: Q.EASE }, Q.GROW_AT)
        .to(s.v, { bite: MOON.bite, duration: Q.BITE_IN, ease: Q.EASE }, Q.BITE_AT);
      if (CS.reduce) t.progress(1); else t.timeScale(1 / MT.SLOW);   /* reduced motion: the end at once · ?slow=10 for checking */
    }, [dark]);
    R.useEffect(function () { return function () { if (tl.current) tl.current.kill(); }; }, []);
    return h(CS.m.button, Object.assign({ type: 'button', className: 'cs-circle cs-circle--onbrand', 'aria-label': dark ? tx('ui.switchLightMode') : tx('ui.switchDarkMode'), onClick: function () { p.onChange && p.onChange(!dark); } }, CS.press(true)),
      h('svg', { ref: svg, className: 'cs-sunmoon', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('g', null, h('path', null), st.current.rays.map(function (r, i) { return h('line', { key: i, x1: 12, x2: 12, transform: 'rotate(' + i * 45 + ' 12 12)' }); }))));
  };
})();
