/* @handoff reference — camera screen layout, calendar, suggestions, place picker (no live camera feed) */
/* CashSaya UI — pieces of applying and verifying (Figma "KYC" and "Phone"):
   CameraView (59:4437 ID · 60:4794 face) · Calendar (58:4173 days · 87:9026 month · 461:30765 year) · Suggestions (84:8169 email) · ContactFields · PlacePicker (58:4029 ·
   87:9228 · 87:9407: region → province → city, with search). Tokens only (cs-ui.css), every state a prop; gallery: shared/gallery.js. */
(function () {
  'use strict';
  var tx = window.CS_I18N.tx;   /* every text a person reads is a string: shared/strings/en.js, tl.js */
  var R = window.React, CS = window.CS, h = CS.h, T = CS.Text, MT = CS.MT;

  /* CameraView (owner, 2026-11-19): the full camera screen, fixed dark in both themes (data-theme="dark" on its root — Figma pins it to the Dark
     mode). Two modes:
     · mode 'id' — ID camera 461:30436, the phone held sideways: × (close) top right, the ID frame (ID-1 ratio 1:1.585; 296×469 at 360 wide,
       growing with the width) with the title (20 id-card icon, brand colour, Label/Medium) on one side and the one-line instruction
       (Paragraph/XSmall) on the other, each 4 from the frame, all turned 90° clockwise, the Shutter (461:30366) at the bottom · side front (461:30368) | back (461:30402) | passport (476:31306)
       · title · instruction (override the side's copy) · onShoot · onClose
     · mode 'face' — Face camera 463:30950: back + "Confirm your identity" top bar, the 320×384 oval (same place in every state), a hint under it · state take (463:30802:
       Shutter) | review (463:30829: Take again + Next) | checking (463:30876: both disabled, "Checking your photo…") | failed (463:30923: red oval
       and hint, Shutter) · title · hint (override the state's copy) · onShoot · onBack · onRetake · onNext · retakeLabel · nextLabel
     Old props still work: shape oval = mode face; state live = take, preview = review; onUse = onNext; useLabel = nextLabel.
     Motion: the frame fades in (opacity, CSS) and the checking oval pulses (opacity) — nothing else moves. */
  var CAM_ID;
  tx.each(function () { CAM_ID = {
    front: [tx('ui.frontSideYourId'), tx('ui.makeSureAllDetailsAre')],
    back: [tx('ui.backSideYourId'), tx('ui.makeSureAllDetailsAre')],
    passport: [tx('ui.photoPageYourPassport'), tx('ui.openYourPassportPhotoPage')]
  }; });
  var CAM_FACE;
  tx.each(function () { CAM_FACE = { take: tx('ui.keepYourFaceInsideOval'), review: tx('ui.makeSureYourFaceEyes'), checking: tx('ui.checkingYourPhoto'),
    failed: tx('ui.weCouldntConfirmItsYou') }; });
  function Shutter(p) {   /* Shutter (461:30366): a 56 white button in a 3 px ring. A double tap is one photo and presses nothing that comes up in its place (data-onetap, core.js) */
    return h('div', { className: 'cs-camera__shootrow' },
      h(CS.m.button, Object.assign({ type: 'button', className: 'cs-camera__shutter', 'data-onetap': '', 'aria-label': p.label || tx('ui.takePhoto'), onClick: p.onClick }, CS.press()), h('span', null)));
  }
  CS.CameraView = function CameraView(p) {
    // MOCK(sample): no live feed — the view is empty; production shows the device camera preview behind the frame / oval
    var face = p.mode ? p.mode === 'face' : p.shape === 'oval';
    if (!face) {
      var side = CAM_ID[p.side] ? p.side : 'front', copy = CAM_ID[side];
      return h('div', { className: CS.cx('cs-camera cs-camera--id', p.className), 'data-theme': 'dark' },
        h('div', { className: 'cs-camera__top cs-camera__top--end' }, h(CS.CircleButton, { icon: 'x', size: 48, label: tx('ui.closeCamera'), onClick: p.onClose })),
        h('div', { className: 'cs-camera__view cs-camera__view--id' },
          h('div', { key: side, className: 'cs-camera__land cs-camera__in' },
            h('div', { className: 'cs-camera__title' }, h(CS.Icon, { name: 'id-card', size: 20 }), h(T, { t: 'label-medium', as: 'h1' }, p.title || copy[0])),
            h('div', { className: 'cs-camera__card' }),
            h(T, { t: 'paragraph-xsmall', as: 'p', className: 'cs-camera__note' }, p.instruction || copy[1]))),
        h(Shutter, { label: p.shootLabel, onClick: p.onShoot }));
    }
    var st = { live: 'take', preview: 'review', uploading: 'checking' }[p.state] || p.state || 'take';
    if (!CAM_FACE[st]) st = 'take';
    var taken = st === 'review' || st === 'checking', onNext = p.onNext || p.onUse;
    return h('div', { className: CS.cx('cs-camera cs-camera--face', 'is-' + st, p.className), 'data-theme': 'dark' },
      h('div', { className: 'cs-camera__top' }, h(CS.CircleButton, { icon: 'arrow-left', size: 48, label: tx('ui.back'), onClick: p.onBack }),
        h(T, { t: 'label-large', as: 'h1', className: 'cs-camera__head' }, p.title || tx('ui.confirmYourIdentity')), h('span', { className: 'cs-camera__spacer' })),
      h('div', { className: 'cs-camera__view cs-camera__view--face' },
        h('div', { className: 'cs-camera__oval cs-camera__in' }, taken ? h(CS.Icon, { name: 'user' }) : null),
        h(T, { t: 'label-medium', as: 'p', className: 'cs-camera__hint', role: 'status' }, p.hint || CAM_FACE[st])),
      taken ? h('div', { className: 'cs-camera__btns' },
          h(CS.PillButton, { label: p.retakeLabel || tx('ui.takeAgain'), size: 'large', disabled: st === 'checking', onClick: p.onRetake }),
          h(CS.PillButton, { label: p.nextLabel || p.useLabel || tx('common.next'), variant: 'primary', size: 'large', disabled: st === 'checking', onClick: onNext }))
        : h(Shutter, { label: p.shootLabel, onClick: p.onShoot }));
  };

  /* Calendar (2026-11-19 — Date stepper 461:30267 · Calendar day 461:30266 · Wheel picker Columns=1 461:30342; sheets 58:4173 days ·
     87:9026 month · 461:30765 year): "‹ December ›  ‹ 2026 ›" over the days of the month; ‹ › step the month and the year within min / max;
     tapping the month or the year opens its one-column wheel. Props: value (Date) · min · max (Dates) · onPick(Date) · start (Date: the month
     first shown) · mode days | month | year · onMode · view ({ y, m }: the month shown) · onView · wheel (the wheel's choice, not applied yet:
     a month 0–11 or a year) · onWheel. Each pair is controlled when its on… is given, else kept inside. In a sheet, Confirm applies the
     wheel (onView with the new month / year, then mode days; no Cancel, owner 2026-12-21); tapping the open wheel's name applies it. */
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function sameDay(a, b) { return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function dayNo(d) { return d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate(); }
  function useCtl(val, on, init) { var s = R.useState(init); return on ? [val == null ? init : val, on] : s; }

  /* one wheel column (Wheel column 459:30108): rows 44 (scale1100), the middle one on the backgroundSecondary band; the column is as tall as
     the days (weekdays + six weeks), so opening a wheel never moves the sheet: five rows and a half row above and below. Native
     scroll-snap does the moving; the choice is read once the scroll settles (scrollend, or 120 ms after the last scroll event where
     scrollend is missing), so React never runs per frame and nothing is measured while scrolling. loop: the list repeats (a whole year of
     months: … November, December, January …) and quietly re-centres after each settle. items [{ v, label }] · value · onChange · label
     Wheel feel (owner, 2026-11-19 — "deform like a real wheel; the mask like the pay-methods rail"): the rows sit on a drum — away from the
     band a row tilts back (rotateX), shrinks, closes up and fades; the centre row is flat. The band is a MaskTrack-style window: a copy of the
     list in the selected style (content-primary, heading-xsmall) moves inside it, so a row crossing the band edge is dark inside and grey
     outside. All of it is CSS scroll-driven animation (cs-ui.css .cs-wheel*): each row's drum pose on view(), the copy's translateY and its
     rows' poses on the list's named scroll-timeline — the compositor follows the finger and the fling, no JavaScript per frame. Where
     scroll-driven animations are missing (WHEEL_SDA false) the rows stay flat and one passive scroll listener moves the copy once per frame. */
  var WHEEL_COPIES = 5, WHEEL_SDA = !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: view()'));
  function glide() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'; }
  function CalWheel(p) {
    var ref = R.useRef(null), copyRef = R.useRef(null), n = p.items.length, copies = p.loop ? WHEEL_COPIES : 1, mid = p.loop ? Math.floor(WHEEL_COPIES / 2) * n : 0;
    function find(v) { for (var i = 0; i < n; i++) if (p.items[i].v === v) return i; return 0; }
    var sl = R.useState(function () { return mid + find(p.value); }), sel = sl[0];
    var now = R.useRef(null); now.current = { p: p, n: n, mid: mid, copies: copies, sel: sel };
    /* the row height in exact px, once (offsetHeight rounds: at a phone font size of 18.4 px a row is 50.6 px and a rounded height drifts by rows) */
    function rowH(el) { return el._rowH || (el._rowH = el.firstChild ? parseFloat(getComputedStyle(el.firstChild).height) || 0 : 0); }
    /* follow the value from outside (opening, the ‹ › arrows): scroll to its row unless the wheel already rests on it */
    R.useLayoutEffect(function () {
      var el = ref.current, rh = rowH(el); if (!rh) return;
      var cur = Math.round(el.scrollTop / rh), it = p.items[cur % n];
      if (el._ready && it && it.v === p.value && cur < n * copies) { if (cur !== sel) sl[1](cur); return; }
      var i = mid + find(p.value);
      if (el._ready) el.scrollTo({ top: i * rh, behavior: glide() }); else el.scrollTop = i * rh;
      el._ready = true; sl[1](i);
    }, [p.value, n, p.loop]);
    R.useEffect(function () {
      var el = ref.current, t = 0, hasEnd = 'onscrollend' in window;
      function settle() {
        var L = now.current, rh = rowH(el); if (!rh) return;
        var i = Math.min(L.n * L.copies - 1, Math.max(0, Math.round(el.scrollTop / rh)));
        if (L.copies > 1 && (i < L.mid || i >= L.mid + L.n)) { i = L.mid + i % L.n; el.scrollTop = i * rh; }
        if (i !== L.sel) sl[1](i);
        var v = L.p.items[i % L.n].v; if (v !== L.p.value && L.p.onChange) L.p.onChange(v);
      }
      function onScroll() { clearTimeout(t); t = setTimeout(settle, 120); }
      var type = hasEnd ? 'scrollend' : 'scroll', fn = hasEnd ? settle : onScroll;
      el.addEventListener(type, fn, { passive: true });
      return function () { clearTimeout(t); el.removeEventListener(type, fn); };
    }, []);
    /* fallback only (no scroll-driven animations): the copy follows scrollTop — one passive listener, one transform write per frame */
    R.useEffect(function () {
      if (WHEEL_SDA) return;
      var el = ref.current, c = copyRef.current, raf = 0;
      function frame() { raf = 0; c.style.transform = 'translate3d(0,' + (-el.scrollTop) + 'px,0)'; }
      function onScroll() { if (!raf) raf = requestAnimationFrame(frame); }
      el.addEventListener('scroll', onScroll, { passive: true }); frame();
      return function () { if (raf) cancelAnimationFrame(raf); el.removeEventListener('scroll', onScroll); };
    }, []);
    function tap(e) { var b = e.target.closest && e.target.closest('[data-i]'), el = ref.current; if (b) el.scrollTo({ top: +b.getAttribute('data-i') * rowH(el), behavior: glide() }); }
    var rows = [], copy = [];
    for (var i = 0; i < n * copies; i++) {
      var lab = p.items[i % n].label;
      rows.push(h('button', { key: i, type: 'button', 'data-i': i, role: 'option', 'aria-selected': i === sel, tabIndex: -1, className: CS.cx('cs-wheel__item', i === sel && 'is-on') },
        h('span', { className: 'cs-wheel__pose' }, h(T, { t: 'paragraph-medium' }, lab))));   /* the drum pose sits on __pose, never on the row: a row is a snap target, and Chrome snaps to its transformed box (off-centre stops) */
      copy.push(h('span', { key: i, className: 'cs-wheel__item', style: { '--i': i } }, h('span', { className: 'cs-wheel__pose' }, h(T, { t: 'heading-xsmall' }, lab))));   /* --i: its place on the scroll timeline */
    }
    return h('div', { className: 'cs-wheel', style: { '--cs-wheel-rows': n * copies } },
      h('div', { ref: ref, className: 'cs-wheel__list', role: 'listbox', 'aria-label': p.label, onClick: tap }, rows),
      h('div', { className: 'cs-wheel__win', 'aria-hidden': true }, h('div', { ref: copyRef, className: 'cs-wheel__copy' }, copy)));
  }

  CS.Calendar = function Calendar(p) {
    var start = p.value || p.start || new Date();
    var vw = useCtl(p.view, p.onView, p.view || { y: start.getFullYear(), m: start.getMonth() });
    var md = useCtl(p.mode, p.onMode, p.mode || 'days'), mode = md[0];
    var minM = p.min ? p.min.getFullYear() * 12 + p.min.getMonth() : -Infinity, maxM = p.max ? p.max.getFullYear() * 12 + p.max.getMonth() : Infinity;
    function clamp(y, m) { var k = Math.min(maxM, Math.max(minM, y * 12 + m)); return { y: Math.floor(k / 12), m: k % 12 }; }
    var view = clamp(vw[0].y, vw[0].m);
    var minY = p.min ? p.min.getFullYear() : view.y - 80, maxY = p.max ? p.max.getFullYear() : view.y + 5;
    var wh = useCtl(p.wheel, p.onWheel, mode === 'year' ? view.y : view.m), wheel = wh[0];
    function show(nv) { vw[1](nv); if (mode !== 'days') wh[1](mode === 'year' ? nv.y : nv.m); }   /* an open wheel follows the arrows */
    function open(kind) {
      if (mode === kind) { show(kind === 'month' ? clamp(view.y, wheel) : clamp(wheel, view.m)); md[1]('days'); return; }   /* its name again: apply */
      wh[1](kind === 'year' ? view.y : view.m); md[1](kind);
    }
    var k = view.y * 12 + view.m;
    function half(kind, text, prevOk, nextOk, step) {
      var y = kind === 'year';
      return h('div', { className: 'cs-cal__half' },
        h('button', Object.assign({ type: 'button', className: 'cs-cal__arrow', disabled: !prevOk, 'aria-label': y ? tx('ui.previousYear') : tx('ui.previousMonth'), onClick: function () { step(-1); } }, CS.press('icon')), h(CS.Icon, { name: 'chevron-left' })),
        h('button', Object.assign({ type: 'button', className: 'cs-cal__value', 'aria-expanded': mode === kind, 'aria-label': y ? tx('ui.chooseYear', { value: text }) : tx('ui.chooseMonth', { value: text }), onClick: function () { open(kind); } }, CS.press()), h(T, { t: 'label-large' }, text)),
        h('button', Object.assign({ type: 'button', className: 'cs-cal__arrow', disabled: !nextOk, 'aria-label': y ? tx('ui.nextYear') : tx('ui.nextMonth'), onClick: function () { step(1); } }, CS.press('icon')), h(CS.Icon, { name: 'chevron-right' })));
    }
    var stepper = h('div', { className: 'cs-cal__step' },
      half('month', MON[view.m], k > minM, k < maxM, function (n) { show(clamp(view.y, (mode === 'month' ? wheel : view.m) + n)); }),   /* from the wheel's row when it is open */
      half('year', String(view.y), view.y > minY, view.y < maxY, function (n) { show(clamp((mode === 'year' ? wheel : view.y) + n, view.m)); }));
    var body;
    if (mode === 'month') {
      var ms = []; for (var m = 0; m < 12; m++) { var mk = view.y * 12 + m; if (mk >= minM && mk <= maxM) ms.push({ v: m, label: MON[m] }); }
      body = h(CalWheel, { key: 'month', items: ms, value: wheel, loop: ms.length === 12, onChange: wh[1], label: tx('ui.month') });
    } else if (mode === 'year') {
      var ys = []; for (var yy = minY; yy <= maxY; yy++) ys.push({ v: yy, label: String(yy) });
      body = h(CalWheel, { key: 'year', items: ys, value: wheel, onChange: wh[1], label: tx('ui.year') });
    } else {
      var first = new Date(view.y, view.m, 1).getDay(), days = new Date(view.y, view.m + 1, 0).getDate(), cells = [];
      var lo = p.min ? dayNo(p.min) : 0, hi = p.max ? dayNo(p.max) : Infinity;
      for (var i = 0, n = Math.ceil((first + days) / 7) * 7; i < n; i++) { var dn = i - first + 1; cells.push(dn >= 1 && dn <= days ? new Date(view.y, view.m, dn) : null); }   /* only the weeks the month needs; the grid keeps the height of six weeks and centres them (owner, 2026-11-19: the sheet never changes height; Su–Sa … last day centred) */
      /* the weekday row and the date rows centre together in the six-week box (owner, 2026-11-19 — overrides the review's "weekday row fixed") */
      body = h('div', { className: 'cs-cal__grid' }, h('div', { className: 'cs-cal__wds' }, ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(function (d) { return h(T, { key: d, t: 'label-xsmall', className: 'cs-cal__wd' }, d); })),
        h('div', { className: 'cs-cal__days' }, cells.map(function (d, i) {
          if (!d) return h('span', { key: i, className: 'cs-cal__empty' });   /* Calendar day · Empty */
          var dk = dayNo(d), ok = dk >= lo && dk <= hi, on = sameDay(d, p.value);
          return h('button', { key: i, type: 'button', disabled: !ok, 'aria-pressed': on, className: CS.cx('cs-cal__day', on && 'is-on'), onClick: function () { p.onPick && p.onPick(d); } },
            h('span', { className: 'cs-cal__dot' }, h(T, { t: 'label-medium' }, String(d.getDate()))));
        })));
    }
    return h('div', { className: CS.cx('cs-cal', p.className) }, stepper, body);
  };

  /* Suggestions: a list under a field that finishes what is typed (email domains) · items · onPick */
  CS.Suggestions = function Suggestions(p) {
    if (!p.items || !p.items.length) return null;
    return h(CS.m.div, { className: CS.cx('cs-suggest', p.className), initial: { opacity: 0, y: -4 }, animate: { opacity: 1, y: 0 }, transition: MT.FADE },
      p.items.map(function (x) { return h('button', { key: x, type: 'button', className: 'cs-suggest__item', onMouseDown: function (e) { e.preventDefault(); }, onClick: function () { p.onPick && p.onPick(x); } }, h(T, { t: 'paragraph-medium' }, x)); }));
  };

  /* phone numbers as typed (owner's field list 028, 2026-12-22): digits only, spaced the way people write them — 917 123 4567 · 0917 123 4567 ·
     63 917 123 4567 (up to 12 digits). CS.phoneKey: the same number written another way (09…, 639…, 9…) gives the same key */
  CS.phoneDigits = function (x) { return String(x || '').replace(/\D/g, '').slice(0, 12); };
  CS.phoneShow = function (x) {
    var d = CS.phoneDigits(x), cut = d[0] === '0' ? [4, 3, 4] : d.length > 10 ? [2, 3, 3, 4] : [3, 3, 4], out = [], at = 0;
    cut.forEach(function (n) { if (d.length > at) out.push(d.slice(at, at + n)); at += n; });
    if (d.length > at) out[out.length - 1] += d.slice(at);
    return out.join(' ');
  };
  CS.phoneKey = function (x) { return CS.phoneDigits(x).slice(-10); };

  /* ContactFields (owner, 2026-12-22: two trusted contacts on one page): one contact as one grey block (option B) — a title with a green check once it is complete, the full name and
     the mobile number · title · done · name · phone (digits) · nameError · phoneError · onName(text) · onPhone(digits) ·
     onChoose (shows "From contacts": opens the phone's own contact list). Emojis never get in: CS.contactName cleans a name, CS.contactPhone a number from the phone (+63 917 … → 0917 …). */
  var EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{E0020}-\u{E007F}]/gu;
  CS.contactName = function (x) { return String(x || '').replace(EMOJI, '').replace(/\s+/g, ' ').trim(); };
  CS.contactPhone = function (x) { return CS.phoneDigits(String(x || '').replace(/\D/g, '').replace(/^(?:00)?63(?=9\d{9}$)/, '0')); };
  CS.ContactFields = function ContactFields(p) {
    return h('section', { className: CS.cx('cs-contact', p.className) },
      h('div', { className: 'cs-contact__head' }, h('div', { className: 'cs-contact__title' }, h(T, { t: 'label-large', as: 'h2' }, p.title),
        h('span', { className: CS.cx('cs-contact__check', p.done && 'is-on'), role: 'img', 'aria-label': tx('ui.complete'), 'aria-hidden': !p.done }, h(CS.Icon, { name: 'circle-check', size: 20 }))),
        p.onChoose ? h(CS.PillButton, { variant: 'tertiary', icon: 'users', label: tx('ui.fromContacts'), onClick: p.onChoose }) : null),
      h(CS.TextField, { row: true, label: tx('ui.fullName'), placeholder: tx('ui.eGAnaReyes'), value: p.name || '', error: !!p.nameError, helper: p.nameError || null,
        onChange: function (x) { p.onName && p.onName(x.replace(EMOJI, '')); } }),
      h(CS.TextField, { row: true, label: tx('common.mobileNumber'), placeholder: '0917 123 4567', inputMode: 'numeric', value: CS.phoneShow(p.phone), error: !!p.phoneError, helper: p.phoneError || null,
        onChange: function (x) { p.onPhone && p.onPhone(CS.phoneDigits(x)); } }));
  };

  /* AccountCheck (owner, 2026-12-22: "填完银行卡信息需要有一个确认弹窗"): the account the money goes to, to read back before sending it — the logo, the name, its
     kind, and the whole number, large and in groups (never masked: it is there to be checked) · name · kind: wallet | bank · number (as typed) */
  CS.AccountCheck = function AccountCheck(p) {
    var d = String(p.number || '').replace(/\D/g, ''), logo = CS.logoFor(p.name), bank = p.kind === 'bank';
    return h('div', { className: CS.cx('cs-acheck', p.className) },
      h('div', { className: 'cs-acheck__head' }, logo ? h(CS.Logo, { name: logo }) : h(CS.Icon, { name: bank ? 'landmark' : 'wallet' }),
        h('div', { className: 'cs-acheck__who' }, h(T, { t: 'label-medium' }, p.name), h(T, { t: 'paragraph-small', className: 'cs-acheck__sub' }, bank ? tx('ui.bankAccount') : tx('common.eWallet')))),
      h('div', { className: 'cs-acheck__no' }, h(T, { t: 'paragraph-small', className: 'cs-acheck__sub' }, tx('common.accountNumber')),
        h(T, { t: 'heading-small', num: true }, bank ? d.replace(/(\d{4})(?=\d)/g, '$1 ') : CS.phoneShow(d))));
  };

  /* PlacePicker: region → province → city, or search all cities · places ([[region, [[province, [cities]]]]]) · onPick({ city, province, region })
     · start ({ region, province }: opens on the city list) · onLocate (owner, 2026-11-19 — 58:4029): the locate icon at the right of the search
     field; returns a Promise of { city, province, region } (picked at once) or null (nothing found — the screen says why) */
  CS.PlacePicker = function PlacePicker(p) {
    var P = p.places || [], st = p.start || {};
    var rg = R.useState(st.region || null), pv = R.useState(st.province || null), q = R.useState(''), s = q[0].trim().toLowerCase();
    var tab = !rg[0] ? 0 : !pv[0] ? 1 : 2;
    var busy = R.useState(false);
    function locate() { if (busy[0]) return; busy[1](true); Promise.resolve(p.onLocate()).then(function (x) { busy[1](false); if (x) pick(x.city, x.province, x.region); }, function () { busy[1](false); }); }
    var region = P.filter(function (r) { return r[0] === rg[0]; })[0], prov = region && region[1].filter(function (x) { return x[0] === pv[0]; })[0];
    function pick(city, province, reg) { p.onPick && p.onPick({ city: city, province: province, region: reg }); }
    var body;
    if (s.length >= 2) {
      var hits = [];
      P.forEach(function (r) { r[1].forEach(function (x) { x[1].forEach(function (c) { if (c.toLowerCase().indexOf(s) >= 0 && hits.length < 40) hits.push([c, x[0], r[0]]); }); }); });
      body = hits.length ? [h(CS.ListLabel, { key: 'l', text: tx('ui.citiesMunicipalities') })].concat(hits.map(function (x) { return h(CS.ListRow, { key: x.join(), title: x[0], sub: x[1] + ', ' + x[2], trailing: 'none', onClick: function () { pick(x[0], x[1], x[2]); } }); }))
        : h('div', { style: { paddingTop: 'var(--space-1200)' } }, h(CS.EmptyState, { title: tx('ui.noMatchingPlaces'), body: tx('ui.checkSpellingPickYourRegion') }));
    } else if (tab === 0) body = P.map(function (r) { return h(CS.ListRow, { key: r[0], title: r[0], onClick: function () { rg[1](r[0]); } }); });
    else if (tab === 1) body = region[1].map(function (x) { return h(CS.ListRow, { key: x[0], title: x[0], onClick: function () { pv[1](x[0]); } }); });
    else body = prov[1].map(function (c) { return h(CS.ListRow, { key: c, title: c, trailing: 'radio', on: p.value === c, onClick: function () { pick(c, prov[0], region[0]); } }); });
    return h('div', { className: CS.cx('cs-places', p.className) },
      h('div', { className: 'cs-places__top' }, h('div', { className: 'cs-sheet__search' }, h(CS.SearchField, { value: q[0], placeholder: tx('ui.searchCityProvince'), onChange: q[1],
          action: p.onLocate ? { icon: 'locate-fixed', label: busy[0] ? tx('ui.findingYourLocation') : tx('ui.useMyCurrentLocation'), busy: busy[0], onClick: locate } : null })),
        s.length >= 2 ? null : h(CS.Tabs, { items: [rg[0] || tx('ui.region'), pv[0] || tx('ui.province'), tx('ui.city')], on: tab, onChange: function (i) { if (i === 0) { rg[1](null); pv[1](null); } else if (i === 1 && rg[0]) pv[1](null); } })),
      h('div', { className: CS.cx('cs-places__list', s.length < 2 && 'cs-places__list--tabs') }, body));
  };
})();
