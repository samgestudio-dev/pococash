/* @handoff reference — order details, payment schedule, legal block (display only: no money maths) */
/* CashSaya UI — loan pieces used on several pages: OrderDetails (the Borrow page: daily fee, term, payments, total, schedule link and
   the early-settlement strip), PaymentSchedule (the schedule sheet's rows, the first one opened up), Legal (the small print), Section
   (a titled block with the page margin). Numbers come in as props (app/data.js makes them); nothing here computes money. */
(function () {
  'use strict';
  var tx = window.CS_I18N.tx;   /* every text a person reads is a string: shared/strings/en.js, tl.js */
  var CS = window.CS, R = window.React, h = CS.h, T = CS.Text;

  /* Section: title (SectionHeader; null / false / '' = none) · action · onAction · gap (token: 0 | 300 | 500 …; default 300 — 0 really is 0)
     · innerGap (between the children, default = gap) · pad (page margin on the content) · children */
  CS.Section = function Section(p) {
    var gap = p.gap == null || p.gap === '' ? 300 : p.gap, inner = p.innerGap == null ? gap : p.innerGap;
    return h('section', { className: CS.cx('cs-stack', 'cs-gap-' + gap, p.className) },
      p.title ? h(CS.SectionHeader, { title: p.title, sub: p.sub, action: p.action, onAction: p.onAction }) : null,
      p.pad === false ? p.children : h('div', { className: 'cs-pad cs-stack cs-gap-' + inner }, p.children));
  };
  /* Legal: the operator's small print at a page's foot · text — a block line box, so the box is exactly its lines (3 × 20 = 60, not 66) */
  CS.Legal = function Legal(p) { return h('div', { className: 'cs-pad' }, h(T, { t: 'paragraph-xsmall', style: { display: 'block', color: 'var(--content-tertiary)' } }, p.text)); };

  /* OrderDetails (Figma Borrow · order · Order details): rows [[key, value]…] (a value or the total left out: a skeleton bar while it loads) · total (false: no total line) · onSchedule · note (the blue strip) · title (default
     'Order details'; null / false = no header) · plain (the loan estimate 58:3467: Total 12 under the rows, the link 24 under it, the note
     as plain small text 24 under that — no strip) */
  /* Figma "Order details + note" (136:86): the section (header → details: scale500 12) and the note under it (scale600 16) */
  CS.OrderDetails = function OrderDetails(p) {
    var plain = !!p.plain;
    return h('div', { className: CS.cx('cs-stack', plain ? 'cs-gap-800' : 'cs-gap-600') },
      h(CS.Section, { title: p.title === undefined ? tx('ui.orderDetails') : p.title, gap: 500 },
        h(CS.KVs, null, (p.rows || []).map(function (r, i) { return r[1] == null ? h(CS.SkKV, { key: i, k: r[0], type: r[2] }) : h(CS.KV, { key: i, k: r[0], v: r[1], type: r[2] }); })),
        h('div', { className: CS.cx('cs-stack', plain ? 'cs-gap-800' : 'cs-gap-500'), style: plain ? null : { paddingTop: 'var(--space-300)' } },
          p.total === false ? null : p.total == null ? h(CS.SkKV, { k: p.totalLabel || tx('common.totalPayment'), type: 'total', w: 'var(--space-2400)' }) : h(CS.KV, { k: p.totalLabel || tx('common.totalPayment'), v: p.total, type: 'total' }),
          p.onSchedule ? h('button', { type: 'button', className: 'cs-t-label-small', style: { alignSelf: 'flex-start', textDecoration: 'underline', textUnderlineOffset: '3px' }, onClick: p.onSchedule }, p.scheduleLabel || tx('ui.viewPaymentSchedule')) : null)),
      p.note ? h('div', { className: 'cs-pad' }, plain ? h(T, { t: 'paragraph-xsmall', style: { display: 'block', color: 'var(--content-tertiary)' } }, p.note) : h(CS.FooterStrip, { text: p.note })) : null);
  };
  /* CalendarDay (Figma Calendar day 615:33624, owner 2026-11-21): a 40 circle with the day's number · day · state: default | today (ring) |
     due (a payment due: black) | overdue (red) | selected (white with ring) · dot (a payment on the selected day: true, or 'overdue' for a red dot) · onClick · label */
  CS.CalendarDay = function CalendarDay(p) {
    var st = p.state || 'default';
    return h('button', { type: 'button', className: CS.cx('cs-cday', st !== 'default' && 'cs-cday--' + st, p.picked && 'cs-cday--picked'), 'aria-label': p.label, 'aria-pressed': st === 'selected' ? 'true' : undefined, onClick: p.onClick },
      h(T, { t: 'label-medium' }, p.day), p.dot ? h('i', { className: CS.cx('cs-cday__dot', p.dot === 'overdue' && 'cs-cday__dot--negative'), 'aria-hidden': true }) : null);
  };
  /* MonthCalendar (Figma Payment · calendar 616:33332): the month title with ‹ › and Today, the weekday row, the month's days (Sunday first).
     · year · month (0–11) · marks { 'YYYY-MM-DD': 'due' | 'overdue' } · today (Date) · selected ('YYYY-MM-DD') · onSelect(key) · onMonth(+1 | −1)
     · onToday. A selected day with a mark shows the dot; marks win over today's ring.
     Small screens (owner 2026-11-21: "需要保证一天至少可以看到两个row"; Figma small screen 633:34365 / 633:34615): · view: 'month' (default) |
     'compact' (32 days, 4 between weeks) | 'week' (only the week of weekOf; ‹ › and the swipe step weeks through onStep(±1)) · weekOf
     ('YYYY-MM-DD') · onToggle: the title becomes a button with a chevron (down: open the whole month; up when open) · open
     · intro: false — no row-by-row entrance on mount (the Pay tab keeps the calendar mounted; its sheet uncovers the rows instead) */
  var ymd = CS.ymd = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  /* DayHeader (Figma Payment · calendar · Day header): ‹ the day's title › — the Pay calendar's sheet · title · onPrev · onNext (null: that
     arrow is disabled) */
  CS.DayHeader = function DayHeader(p) {
    return h('div', { className: CS.cx('cs-dayhead', p.className) },
      h(CS.CircleButton, { icon: 'chevron-left', label: p.prevLabel || tx('ui.previous'), disabled: !p.onPrev, onClick: p.onPrev }),
      h(T, { t: 'label-large', className: 'cs-dayhead__title', as: 'h2' }, p.title),
      h(CS.CircleButton, { icon: 'chevron-right', label: p.nextLabel || tx('common.next'), disabled: !p.onNext, onClick: p.onNext }));
  };
  CS.MonthCalendar = function MonthCalendar(p) {
    /* motion (owner 2026-11-21): on first show the weeks come in row by row, marked days with their row (intro, then off so a month change
       doesn't replay it); a newly picked day grows to its size; a month change slides the title and the days left or right (CrossFade) */
    var pref = R.useRef(p.selected), picked = pref.current !== p.selected ? p.selected : null; R.useEffect(function () { pref.current = p.selected; });
    var view = p.view || 'month', wk = view === 'week';
    var wd0 = wk && p.weekOf ? (function () { var q = p.weekOf.split('-').map(Number), d = new Date(q[0], q[1] - 1, q[2]); d.setDate(d.getDate() - d.getDay()); return d; })() : null;
    var it = R.useState(!CS.reduce && p.intro !== false), cur = p.year * 12 + p.month, pos = wk ? wd0.getTime() : new Date(p.year, p.month, 1).getTime(), ck = (wk ? 'w' : 'm') + pos;
    var mref = R.useRef({ wk: wk, pos: pos }), dir = mref.current.wk !== wk ? 'up' : pos > mref.current.pos ? 'next' : pos < mref.current.pos ? 'prev' : 'up';
    R.useEffect(function () { mref.current = { wk: wk, pos: pos }; });
    R.useEffect(function () { var t = setTimeout(function () { it[1](false); }, 900); return function () { clearTimeout(t); }; }, []);
    /* swipe left / right on the days for the next / previous month (owner 2026-11-21): the days follow the finger (damped, 40 at most); let go
       past 40 (or flicked) and the month changes — the old days leave from where the finger left them (--cs-xf-x0), the new ones slide in;
       otherwise they spring back. A vertical move is left to the sheet; the tap that ends a swipe doesn't pick a day (CS.gesture). */
    var sw = R.useRef(null), monRef = R.useRef(p.onMonth); monRef.current = wk ? p.onStep : p.onMonth;
    R.useEffect(function () {
      var el = sw.current; if (!el) return;
      var g = null, clr = null;
      var put = function (x, ease) { el.style.transition = ease ? 'transform var(--cs-cross-out) var(--cs-ease)' : 'none'; el.style.transform = x ? 'translateX(' + x + 'px)' : ''; };
      var start = function (x, y) { g = { x0: x, y0: y, on: false, off: 0, t: performance.now(), lx: x, v: 0 }; };
      var step = function (x, y, e) {
        if (!g) return; var dx = x - g.x0, dy = y - g.y0;
        if (!g.on) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; if (Math.abs(dy) >= Math.abs(dx)) { g = null; return; } g.on = true; if (CS.gesture) CS.gesture(); }
        if (e && e.cancelable) e.preventDefault();
        var now = performance.now(); g.v = (x - g.lx) / Math.max(1, now - g.t); g.t = now; g.lx = x;
        g.off = Math.max(-40, Math.min(40, dx * 0.4)); put(g.off, false);
      };
      var stop = function (x) {
        var q = g; g = null; if (!q || !q.on) return;
        var dx = (x == null ? q.lx : x) - q.x0, go = Math.abs(dx) > 40 || Math.abs(q.v) > 0.4 ? (dx < 0 ? 1 : -1) : 0;
        if (!go || !monRef.current) { put(0, true); return; }
        el.style.setProperty('--cs-xf-x0', q.off + 'px'); put(0, false); monRef.current(go);
        clearTimeout(clr); clr = setTimeout(function () { el.style.removeProperty('--cs-xf-x0'); }, CS.MT.CROSS.AT + CS.MT.CROSS.IN + 20);
      };
      var ts = function (e) { if (e.touches.length !== 1) { g = null; return; } start(e.touches[0].clientX, e.touches[0].clientY); };
      var tm = function (e) { step(e.touches[0].clientX, e.touches[0].clientY, e); };
      var te = function (e) { stop(e.changedTouches[0] ? e.changedTouches[0].clientX : null); };
      var md = function (e) {
        if (e.pointerType !== 'mouse' || e.button) return; start(e.clientX, e.clientY);
        var mv = function (ev) { step(ev.clientX, ev.clientY, ev); };
        var up = function (ev) { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); stop(ev.clientX); };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
      };
      el.addEventListener('touchstart', ts, { passive: true }); el.addEventListener('touchmove', tm, { passive: false });
      el.addEventListener('touchend', te); el.addEventListener('touchcancel', te); el.addEventListener('pointerdown', md);
      return function () { clearTimeout(clr); el.removeEventListener('touchstart', ts); el.removeEventListener('touchmove', tm); el.removeEventListener('touchend', te); el.removeEventListener('touchcancel', te); el.removeEventListener('pointerdown', md); };
    }, []);
    var first = new Date(p.year, p.month, 1), n = new Date(p.year, p.month + 1, 0).getDate(), lead = first.getDay(), marks = p.marks || {}, tk = p.today ? ymd(p.today) : '';
    var weeks = [];
    if (wk) { var row = []; for (var j = 0; j < 7; j++) row.push(new Date(wd0.getFullYear(), wd0.getMonth(), wd0.getDate() + j)); weeks.push(row); }
    else { var cells = []; for (var i = 0; i < lead; i++) cells.push(null); for (var d = 1; d <= n; d++) cells.push(new Date(p.year, p.month, d)); while (cells.length % 7) cells.push(null);
      for (var w = 0; w < cells.length; w += 7) weeks.push(cells.slice(w, w + 7)); }
    var title = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    var step = function (k) { var f = wk ? p.onStep : p.onMonth; if (f) f(k); };
    var head = h(CS.CrossFade, { k: cur, dir: dir === 'up' ? 'up' : dir, className: 'cs-mcal__title' }, h(T, { t: 'heading-xsmall', as: 'h2', style: { margin: 0 } }, title));
    return h('div', { className: CS.cx('cs-mcal', it[0] && 'cs-mcal--intro', view !== 'month' && 'cs-mcal--' + view, p.className) },
      h('div', { className: 'cs-mcal__head' }, p.onToggle
          /* the title opens the whole month / folds back to the week (small screens) */
          ? h('button', { type: 'button', className: 'cs-mcal__toggle', 'aria-expanded': !wk, 'aria-label': wk ? tx('ui.showWholeMonth', { month: title }) : tx('ui.showOneWeek', { month: title }), onClick: p.onToggle },
              head, h(CS.Icon, { name: wk ? 'chevron-down' : 'chevron-up', size: 16 }))
          : head,
        /* ‹ › are plain icons, no circle (owner 2026-11-21: smaller), 12 apart; Today a white pill */
        h('button', { type: 'button', className: 'cs-mcal__nav', 'aria-label': wk ? tx('ui.previousWeek') : tx('ui.previousMonth'), onClick: function () { step(-1); } }, h(CS.Icon, { name: 'chevron-left' })),
        h('button', { type: 'button', className: 'cs-mcal__nav', 'aria-label': wk ? tx('ui.nextWeek') : tx('ui.nextMonth'), onClick: function () { step(1); } }, h(CS.Icon, { name: 'chevron-right' })),
        h(CS.PillButton, { label: tx('ui.today'), variant: 'white', onClick: p.onToday })),
      h('div', { className: 'cs-mcal__wd', 'aria-hidden': true }, ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (x) { return h(T, { key: x, t: 'label-xsmall' }, x); })),
      h('div', { ref: sw, className: 'cs-mcal__swipe' }, h(CS.CrossFade, { k: ck, dir: dir }, h('div', { className: 'cs-mcal__grid', role: 'grid', 'aria-label': title }, weeks.map(function (row, wi) {
        return h('div', { key: wi, className: 'cs-mcal__week', role: 'row', style: { '--cs-wk': wi } }, row.map(function (dt, di) {
          if (!dt) return h('span', { key: di, role: 'gridcell' });
          var key = ymd(dt), m = marks[key], sel = key === p.selected;
          var state = sel ? 'selected' : m ? m : key === tk ? 'today' : 'default';
          var lab = dt.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); lab = m === 'overdue' ? tx('ui.paymentOverdue', { date: lab }) : m ? tx('ui.paymentDue', { date: lab }) : lab;
          return h('span', { key: di, role: 'gridcell' }, h(CS.CalendarDay, { picked: key === picked, day: dt.getDate(), state: state, dot: sel && m ? (m === 'overdue' ? 'overdue' : true) : false, label: lab, onClick: function () { p.onSelect && p.onSelect(key); } }));
        }));
      })))));
  };
  /* TimelineMarker (278:645): state: next | later · line (off on the last payment) — the ring + line beside each payment in the schedule */
  CS.TimelineMarker = function TimelineMarker(p) {
    return h('span', { className: CS.cx('cs-tline', p.state === 'next' && 'cs-tline--next', p.className), 'aria-hidden': true },
      h('i', { className: 'cs-tline__ring' }), p.line === false ? null : h('i', { className: 'cs-tline__line' }));
  };
  /* PaymentSchedule (45:2030, owner 2026-11-18): intro · promo · rows [{ label, amount, parts: [[key, value, old]…] }]
     Every payment is open: a timeline marker (the first is "next"), the payment row (its principal) and its breakdown (Detail rows, each
     with an optional struck-through old value). */
  CS.PaymentSchedule = function PaymentSchedule(p) {
    var rows = p.rows || [];
    return h('div', { className: 'cs-pad cs-stack cs-gap-600', style: { padding: 'var(--space-300) var(--cs-page-x) var(--space-600)' } },
      p.intro ? h(T, { t: 'paragraph-small', style: { color: 'var(--content-secondary)' } }, p.intro) : null,
      p.promo ? h(CS.PromoTag, { text: p.promo }) : null,
      h('div', { className: 'cs-sched' }, rows.map(function (r, i) {
        return h('div', { key: i, className: 'cs-sched__item' },
          h(CS.TimelineMarker, { state: i === 0 ? 'next' : 'later', line: i < rows.length - 1 }),
          h('div', { className: 'cs-sched__body' }, h(CS.KV, { k: r.label, v: r.amount }),
            (r.parts || []).map(function (x, j) { return h(CS.KV, { key: j, type: 'detail', k: x[0], v: x[1], old: x[2] }); })));
      })));
  };
})();
