/* @handoff reference (behaviour) · mock (data) — data from API B1, H1, H2, H3, H4 */
/* CashSaya app — the Pay tab and paying (Figma "Payment"): logged out (48:2497) · nothing to pay (48:2591) · loading (99:10805) · the list of
   payments to tick (48:2670 · none selected 81:7234 · due today 81:7340) · payment detail sheet (48:2829) · scam tips sheet, 3 pages (48:2903,
   187:15556, 187:15623) · how to pay sheet (48:2960) · paying by app (48:3202), QR (48:3301), transfer (48:3358), returning a loan (81:7430) ·
   the result: processing (185:4643) → received (185:4676) or failed (185:4706). Numbers from app/data.js (CSD.loan). */
(function () {
  'use strict';
  var R = window.React, CS = window.CS, h = CS.h, T = CS.Text, D = window.CSD, APP = window.APP;
  var P2 = D.peso2;

  /* the payments of the loan being repaid: overdue first, each with what is due now */
  function payments() {
    // MOCK(H1): payments, late fees and due dates come from H1 (every open loan); nothing is computed here
    var L = D.loan; if (!L) return [];
    return L.plan.rows.map(function (r, i) {
      var late = i === 0 && L.overdue, days = Math.round((r.date - D.today) / 864e5);
      return { id: r.n, row: r, overdue: late, amount: r.amount + (late ? L.lateFee : 0) - (i === 0 ? L.coupon || 0 : 0), coupon: i === 0 ? L.coupon || 0 : 0,
        title: D.short(r.date) + (r.final ? ' · Final payment' : ''),   /* no "Payment x of 4" (owner 2026-11-21) */
        sub: late ? 'Overdue ' + L.daysLate + ' days · late fee added' : days === 0 ? 'Due today' : 'Due in ' + days + ' days' };
    });
  }
  APP.payments = payments;
  /* pay in order: ticking one ticks every earlier one; unticking one unticks every later one */
  function toggle(sel, i) { return sel[i] ? sel.map(function (x, k) { return k < i ? x : false; }) : sel.map(function (x, k) { return k <= i ? true : x; }); }

  APP.tabs.repay = function Repay(p) {
    // MOCK(delay): the skeleton shows until H1 returns
    var s = p.s, ready = APP.useLoad('repay'), list = payments();
    var sel0 = list.map(function (x, i) { return x.overdue || i === (list[0] && list[0].overdue ? 1 : 0); });
    var st = R.useState(sel0), sel = st[0];
    var picked = list.filter(function (x, i) { return sel[i]; }), total = picked.reduce(function (a, x) { return a + x.amount; }, 0);
    /* owner 2026-11-21 (Figma 48:2670 …): a solid yellow top (BrandHeader: the CashSaya title row — Contact us, calendar — then the overdue summary when something is overdue, then the
       scam tip) and the list in Home's sheet over it (HomeStage: the handle, the drag up / down, the pull at rest), from its first label down */
    /* the payment calendar (owner 2026-11-21, Figma Payment · calendar 616:33332 / 616:33679): the calendar button by the title, or a long pull
       down on the resting sheet, swaps the top for the month calendar (due days black, overdue red, today a ring) and the sheet springs down
       under it with the chosen day's payments (‹ › to the previous / next payment day); the button, now black, goes back to the list */
    var cs = R.useState(false), cal = cs[0], ds = R.useState(null), ms = R.useState(null), dref = R.useRef(null);
    var marks = {}, dates = [];
    list.forEach(function (x) { var k = CS.ymd(x.row.date); if (!marks[k]) dates.push(k); marks[k] = x.overdue ? 'overdue' : (marks[k] || 'due'); });
    dates.sort();
    var day = ds[0] || dates[0] || CS.ymd(D.today), dp = day.split('-').map(Number), dayDate = new Date(dp[0], dp[1] - 1, dp[2]);
    var mon = ms[0] != null ? ms[0] : dp[0] * 12 + dp[1] - 1;
    /* small screens (owner 2026-11-21: at least two payment rows of the day must show): the calendar takes the densest view that still leaves
       room for them under it — the month, then the compact month (32 days, 4 between weeks), then one week (the day header goes; ‹ › and the
       swipe step weeks). In the week view the title (with a chevron) or a pull down on the sheet opens the whole month over the rows; picking
       a day, the title again, or a drag up folds it back (Figma 633:34365 / 633:34615). Measured after layout, again on resize. */
    var fs = R.useState('month'), fit = fs[0], os = R.useState(false), open = os[0], ws = R.useState(null), calRef = R.useRef(null), rz = R.useState(0);
    var anchor = ws[0] || day;
    var view = fit === 'week' ? (open ? 'compact' : 'week') : fit;
    function pick(k) { if (!k) return; var q = k.split('-').map(Number); ds[1](k); ms[1](q[0] * 12 + q[1] - 1); ws[1](k); os[1](false); }
    function stepWeek(d) { var q = anchor.split('-').map(Number), x = new Date(q[0], q[1] - 1, q[2] + 7 * d); ws[1](CS.ymd(x)); ms[1](x.getFullYear() * 12 + x.getMonth()); }
    R.useEffect(function () { var t = 0, f = function () { clearTimeout(t); t = setTimeout(function () { rz[1](function (n) { return n + 1; }); }, 120); };
      window.addEventListener('resize', f); return function () { clearTimeout(t); window.removeEventListener('resize', f); }; }, []);
    R.useLayoutEffect(function () {
      var el = calRef.current; if (!el) return;
      var head = el.closest('.cs-bhead'), pg = el.closest('.cs-page'), bar = pg && pg.querySelector('.cs-bottombar'), grid = el.querySelector('.cs-xf__cur > .cs-mcal__grid');
      var box = el.closest('.cs-hhead__content');
      if (!head || !bar || !grid || !box) return;
      /* the calendar is kept mounted (laid over, hidden, in the list): the top's height with it = the space above the content + the
         calendar without its weeks + the weeks + the space under */
      var r0 = head.getBoundingClientRect(), fixed = (box.getBoundingClientRect().top - r0.top) + (el.offsetHeight - grid.offsetHeight) + (parseFloat(getComputedStyle(head).paddingBottom) || 0), room = bar.getBoundingClientRect().top - r0.top;
      var rowH = 72;   /* two standard Payment rows (a fixed rule, so the view doesn't change from day to day) */
      var y0 = Math.floor(mon / 12), m0 = mon % 12, wks = Math.ceil((new Date(y0, m0, 1).getDay() + new Date(y0, m0 + 1, 0).getDate()) / 7);
      var gridH = { month: wks * 40 + (wks - 1) * 8, compact: wks * 32 + (wks - 1) * 4, week: 40 };
      /* the sheet overlaps the header by 16; its content starts 20 below its top; day header 36 + 16; label 16 + 16; two rows 16 apart */
      var need = function (v) { return fixed + gridH[v] - 16 + 20 + (v === 'week' ? 0 : 52) + 32 + rowH * 2 + 16; };
      var f = need('month') <= room ? 'month' : need('compact') <= room ? 'compact' : 'week';
      if (f !== fit) fs[1](f);
    }, [mon, rz[0], ready, list.length]);   /* not on the switch (the calendar is measured while hidden too) nor on every render: a tap that only ticks a row or switches the view forces no layout */
    /* performance (owner 2026-11-21: "掉帧，深度优化"): every part is built once and reused (useMemo) until its own data changes, so a tap
       on the calendar button re-renders only the button, the two Morphs and the stage — not the list rows or the 42 days. On a slow phone
       the switch's first frame was most of the jank. */
    var listKey = list.map(function (x) { return x.id + ':' + x.amount + ':' + x.overdue + ':' + x.sub; }).join('|'), selKey = sel.join(), marksKey = JSON.stringify(marks);
    var calTop = R.useMemo(function () {
      return h('div', { ref: calRef }, h(CS.MonthCalendar, { intro: false, year: Math.floor(mon / 12), month: mon % 12, marks: marks, today: D.today, selected: day, onSelect: pick,
        view: view, weekOf: anchor, onStep: stepWeek, onToggle: fit === 'week' ? function () { os[1](!open); } : null,
        onMonth: function (d) { ms[1](mon + d); }, onToday: function () { pick(CS.ymd(D.today)); } }));
    }, [mon, day, view, anchor, fit, open, marksKey]);
    function row(x) { var i = list.indexOf(x); return h(CS.PaymentRow, { key: x.id, title: x.title, sub: x.sub, amount: P2(x.amount), overdue: x.overdue, on: sel[i],
      onClick: function () { st[1](toggle(sel, i)); }, onDetail: function () { APP.open('payment-detail', { id: x.id }); } }); }
    var calSheet = R.useMemo(function () {
      var prev = dates.filter(function (k) { return k < day; }).pop(), next = dates.filter(function (k) { return k > day; })[0];
      var onDay = list.filter(function (x) { return CS.ymd(x.row.date) === day; });
      /* a new day slides its title and payments in from the side it came from (later day: from the right) */
      var dayDir = dref.current && day !== dref.current ? (day > dref.current ? 'next' : 'prev') : 'up'; dref.current = day;
      var calDay = [view === 'week' ? null : h(CS.DayHeader, { key: 'dh', title: dayDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
          prevLabel: 'Previous payment day', nextLabel: 'Next payment day', onPrev: prev ? function () { pick(prev); } : null, onNext: next ? function () { pick(next); } : null }),
        h(CS.ListLabel, { key: 'l', text: view === 'week' ? 'Payments on ' + dayDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : 'Payments on this day', space: 'flush' })].concat(onDay.length
          ? onDay.map(function (x) { return row(x); })   /* the same Payment row as the list, ticked from the same selection (owner 2026-11-21) */
          : [h('div', { key: 'e', className: 'cs-pad' }, h(T, { t: 'paragraph-small', style: { color: 'var(--content-secondary)' } }, 'No payments on this day.'))]);
      return h(CS.CrossFade, { k: day, dir: dayDir, innerClass: 'cs-stack cs-gap-600' }, calDay);
    }, [day, view, listKey, selKey]);
    var od = list.filter(function (x) { return x.overdue; }), up = list.filter(function (x) { return !x.overdue; });
    /* Figma 48:2670 / 81:7340: on the yellow, the CashSaya title row, then the overdue summary (when something is overdue; its lines rise in turn); 16 between
       every item in the sheet */
    var listTop = R.useMemo(function () {
      var odSum = od.reduce(function (a, x) { return a + x.amount; }, 0);
      return od.length ? [h('div', { key: 'sum' }, h(CS.AmountSummary, { rise: true, icon: 'triangle-alert', tone: 'negative', label: od.length + (od.length === 1 ? ' payment overdue' : ' payments overdue'),
        amount: P2(odSum), text: 'Pay today to stop the late fee from growing.' }))] : null;
    }, [listKey]);
    var listSheet = R.useMemo(function () {
      return [od.length ? h(CS.ListLabel, { key: 'ol', text: 'Overdue', tone: 'negative', space: 'flush' }) : null].concat(od.map(row),
        [h(CS.ListLabel, { key: 'ul', text: 'Upcoming', space: 'flush' })], up.map(row));
    }, [listKey, selKey]);
    /* the scam tip (owner 2026-11-21, Figma Notice strip 627:34305): small, one line, always above the Pay bar — list, calendar, loading */
    var scam = function () { return h(CS.NoticeStrip, { key: 'scam', tone: 'negative', text: 'We never ask you to pay outside this app.', action: 'Tips', onAction: function () { APP.open('scams'); } }); };
    var listBar = R.useMemo(function () {
      /* the total left, "Pay" right (owner 2026-11-23, Bottom bar Buttons=Total 643:34854): one row — the bar is 36 lower */
      return h(CS.BottomBar, { total: { label: 'Total · ' + picked.length + ' selected', value: P2(total) },
          buttons: [{ label: 'Pay', disabled: !picked.length,   /* black again on the yellow page (owner 2026-11-21) */ onClick: function () { APP.open('pay-methods', { amount: total, n: picked.length, due: picked[0] && picked[0].row.date }); } }] },
        scam());
    }, [listKey, selKey]);
    var emptyTop = R.useMemo(function () { return h('div', { key: 'none' }); }, []);   /* nothing overdue: the top is only the title row (BrandHeader bare), so the sheet rests in the same place in every such state, 16 under the logo (64; owner, 2026-12-23) */
    function page(top, sheet, bottom, withCal) {
      var on = withCal && cal;
      var flip = function (v) { cs[1](v); };
      /* the title row as Home's App bar (owner 2026-11-23: "依旧显示cashsaya和客服入口+calendar。不要pay"): the logo, the calendar, Contact us */
      var action = [withCal ? h(CS.CircleButton, { key: 'k', icon: 'calendar', look: 'onbrand', on: on, label: on ? 'Back to the list' : 'Show the calendar', onClick: function () { flip(!cal); } }) : null,
        h(CS.CircleButton, { key: 'c', icon: 'headset', look: 'onbrand', label: 'Contact us', onClick: function () { APP.go('contact'); } })];   /* Contact us at the edge, in Home's place; the calendar left of it (owner 2026-12-23) */
      /* switching list ↔ calendar (owner 2026-11-21: "参考 perasure 的 morph"): one spring for everything (MT.MORPH 240 / 30). Both views stay
         mounted (CS.Morph panes), so a switch mounts nothing: the old top and sheet content fade out lifting a little, the new ones fade in;
         the calendar doesn't rise — it fades in early and stays still while the sheet slides down on the same spring (springRest: MT.MORPH)
         and uncovers it, row by row. A tap back mid-way turns the same progress round. */
      var mode = on ? 'cal' : 'list';
      return h(CS.Page, { bg: 'brand', className: 'cs-home', still: true, scrollStyle: { overflow: 'hidden' }, bottom: bottom },
        h(CS.HomeStage, { springRest: CS.MT.MORPH,
          riseShort: !on, restKey: mode,   /* the list rises however short (owner 2026-11-23); switching list ↔ calendar lowers a risen sheet */
          onPullDown: withCal && !cal ? function () { flip(true); } : on && fit === 'week' && !open ? function () { os[1](true); } : null,   /* small screens: a pull down opens the whole month */
          onPullUp: on ? function () { if (open) os[1](false); else flip(false); } : null,   /* calendar: a drag up folds the month back, then goes back to the list (owner) */
          header: h(CS.BrandHeader, { appName: 'PocoCash', title: 'Pay', action: action, bare: !on && !top }, withCal ? h(CS.Morph, { k: mode, innerClass: 'cs-stack cs-gap-600', win: [0.22, 0.1, 0.45], rise: [-6, 0],
              panes: { list: top || emptyTop, cal: calTop } }) : h('div', { className: 'cs-stack cs-gap-600' }, top || emptyTop)) },
          withCal ? h(CS.Morph, { k: mode, className: 'cs-pay-sheet', innerClass: 'cs-stack cs-gap-600', win: [0.3, 0.15, 0.6], rise: [-6, 8], panes: { list: sheet, cal: calSheet } })
            : h('div', { className: 'cs-pay-sheet cs-stack cs-gap-600' }, sheet)));
    }
    if (s.user === 'guest') return page(null, h('div', { className: 'cs-center' }, h(CS.EmptyState, { art: 'payments-locked', title: 'Log in to see your payments', body: 'Your due dates and amounts will show here.', action: 'Log in', onAction: function () { APP.go('login'); } })));
    /* loading (owner 2026-11-21): "Upcoming" real, payment rows shaped like PaymentRow; the bottom bar real with "Pay" disabled, the scam tip
       real, "Total" real and the amount a bar */
    // MOCK(H1): Home has read the loan already, so whether something is overdue is known before the payments are; the top keeps its place for it
    if (!ready) return page(od.length ? [h(CS.AmountSummary, { key: 'sum', loading: true })] : null, (od.length ? [h(CS.ListLabel, { key: 'o', text: 'Overdue', tone: 'negative', space: 'flush' }), h(CS.Placeholders, { key: 'op', className: 'cs-stack cs-gap-600' }, od.map(function (x, i) { return h(CS.SkPaymentRow, { key: i, i: i }); }))] : []).concat([
        h(CS.ListLabel, { key: 'u', text: 'Upcoming', space: 'flush' }),
        h(CS.Placeholders, { key: 'p', className: 'cs-stack cs-gap-600' }, [0, 1, 2, 3].slice(od.length).map(function (i) { return h(CS.SkPaymentRow, { key: i, i: i }); }))]),
      h(CS.BottomBar, { total: { label: 'Total', value: null }, buttons: [{ label: 'Pay', disabled: true }] }, scam()));
    if (!list.length) return page(null, h('div', { className: 'cs-center' }, h(CS.EmptyState, { art: 'nothing-to-repay', title: 'Nothing to pay right now', body: 'When you borrow, your installments and due dates will show here.' })));
    return page(listTop, listSheet, listBar, true);
  };

  /* Payment detail (48:2829 · Dark 209:16760 — owner, 2026-11-18: a clearer hierarchy): which payment + its status, the amount big, the due
     date; a divider; the breakdown; a divider; the loan date; for an overdue payment the late-fee notice. */
  APP.sheets['payment-detail'] = APP.sheet(function (p) {
    var x = payments().filter(function (y) { return y.id === p.params.id; })[0] || payments()[0], L = D.loan, r = x.row, n = L.plan.rows.length;
    var days = Math.round((r.date - D.today) / 864e5);
    var badge = x.overdue ? ['Overdue ' + L.daysLate + (L.daysLate === 1 ? ' day' : ' days'), 'negative'] : [days <= 0 ? 'Due today' : 'Due in ' + days + (days === 1 ? ' day' : ' days'), null];
    /* the breakdown (owner 2026-11-21, after the old app's Repayment details; Figma 48:2829 / 209:16760, with a coupon and a waived late fee
       629:34497 / 629:34686): loan date, due date, interest and service fee (no principal), a coupon (positive), the late fee (struck through when waived), days overdue */
    var parts = [['Loan date', D.date(L.start)], ['Due date', D.date(r.date)]].concat(r.final ? [['Interest & fees', P2(r.amount)]] : [['Interest', P2(r.interest)], ['Service fee', P2(r.service)]]);   /* no Principal (owner 2026-11-21) */
    if (x.coupon) parts.push(['Coupon', '−' + P2(x.coupon), null, 'positive']);
    if (x.overdue) parts.push(['Late payment fee', P2(L.lateFee), L.lateFeeWas ? P2(L.lateFeeWas) : null], ['Overdue', L.daysLate + (L.daysLate === 1 ? ' day' : ' days')]);
    return { header: { title: 'Payment detail' }, footer: { buttons: [{ label: 'Got it', onClick: APP.close }] },
      body: h(CS.Stack, { pad: true, gap: 600, style: { padding: 'var(--space-300) var(--cs-page-x) var(--space-600)' } },
        h(CS.Stack, { gap: 300 },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 'var(--space-300)' } },
            r.final ? h(T, { t: 'label-small', style: { color: 'var(--content-secondary)' } }, 'Final payment') : null, h(CS.Badge, { tone: badge[1], label: badge[0] })),   /* no "Payment x of 4" (owner 2026-11-21) */
          h(T, { t: 'mono-display-medium', num: true }, P2(x.amount)),
          h(T, { t: 'paragraph-small', style: { color: 'var(--content-secondary)' } }, (x.overdue ? 'Was due ' : 'Due ') + D.date(r.date))),
        h(CS.Divider),
        h(CS.Stack, { gap: 500 }, h(T, { t: 'label-medium' }, 'Breakdown'), h(CS.KVs, null, parts.map(function (q) { return h(CS.KV, { key: q[0], k: q[0], v: q[1], old: q[2], type: q[3] }); }))),
        x.overdue ? h(CS.Notice, { tone: 'negative', text: 'A late fee is added for each day a payment is overdue. Pay as soon as you can to stop it growing.' }) : null,
        /* Cancel loan (owner 2026-11-21): a small link under it all, to the cancel flow (Want to cancel this loan?) — only within 24 hours of
           the order (Figma 630:34155 / 630:34339; Tune → Loan → "got it today") */
        L.canCancel ? h(CS.TextLink, { label: 'Cancel loan', onClick: function () { APP.close(); APP.go('cancel-loan', { id: L.id }); } }) : null) };
  });

  /* Protect yourself from scams — three pages (48:2903 · 187:15556 · 187:15623): swipe left / right or Next; the pages follow the finger (CS.Pager, owner 2026-11-20) */
  var SCAMS = [['scams', 'We never ask you to pay by chat', 'PocoCash staff will never message you to pay into a personal account.'],
    ['scams', 'Pay only through PocoCash', 'Use the Pay tab, or the bill payment and bank details shown there. Never pay into a personal account.'],
    ['scams', 'Keep your codes to yourself', 'PocoCash will never ask for your one-time code or password, by chat, call or text.']];
  APP.sheets.scams = APP.sheet(function () {
    var st = R.useState(0), i = st[0], last = i === SCAMS.length - 1, x = SCAMS[i];
    return { header: { title: 'Protect yourself from scams' }, footer: { buttons: [{ label: last ? 'Got it' : 'Next', onClick: function () { last ? APP.close() : st[1](i + 1); } }] },
      body: h('div', { style: { padding: 'var(--space-300) 0 var(--space-600)' } },
        h(CS.Pager, { index: i, onChange: st[1], pages: SCAMS.map(function (y) { return h(CS.EmptyState, { art: y[0], title: y[1], body: y[2] }); }) })) };
  });

  /* Choose how to pay (48:2960 · owner 2026-11-19: the side-rail layout, in CashSaya's style) — the usual sheet header, search, categories on the
     left, groups on the right; tapping a method goes straight to its pay page. Some methods can be unavailable (449:30705 — Tune → Payment methods):
     greyed, "Not available right now", not tappable; a category with nothing available is greyed in the rail. */
  // MOCK(H2): categories, groups, methods and badges come from H2
  var RAIL = [{ label: 'QR code', icon: 'qr-code' }, { label: 'Bill payment', icon: 'receipt' }, { label: 'Online transfer', icon: 'smartphone' },
    { label: 'Bank transfer', icon: 'landmark' }, { label: 'Over the counter', icon: 'store' }];
  /* [group, rail category, badge, [[method, kind]…]] — kind: app | qr | bill | transfer (the pay page it opens) */
  var METHODS = [['Pay in app', 0, 'Recommended', [['GCash app', 'app']]], ['QR code', 0, 'Recommended', [['QR Ph', 'qr']]],
    ['Bill payment', 1, null, [['GCash', 'bill'], ['Maya', 'bill'], ['ShopeePay', 'bill']]],
    ['Online transfer', 2, null, [['BDO Online', 'transfer'], ['UnionBank Online', 'transfer']]],
    ['Bank transfer', 3, null, [['BPI', 'transfer'], ['Metrobank', 'transfer'], ['Landbank', 'transfer']]],
    ['Over the counter', 4, null, [['7-Eleven', 'transfer'], ['Cebuana Lhuillier', 'transfer']]]];
  // MOCK(H2): availability is H2 methods[].available / unavailableText; this set only serves Tune → Payment methods
  var UNAVAILABLE = ['Maya', 'BPI', '7-Eleven', 'Cebuana Lhuillier'];   /* the prototype's "some unavailable" set (Figma 449:30705) */
  APP.sheets['pay-methods'] = APP.sheet(function (p) {
    var q = R.useState(''), s = q[0].trim().toLowerCase();
    // MOCK(delay): the method list is a skeleton (rail + rows) until H2 returns; it loads when the sheet opens
    var ready = APP.useLoad('pay-methods');
    // MOCK(tune): H2 methods[].available decides this
    var off = function (m) { return (window.CS_TUNE || {}).payMethods === 'some' && UNAVAILABLE.indexOf(m) >= 0; };
    R.useEffect(function () { CS.preloadLogos([].concat.apply([], METHODS.map(function (g) { return g[3].map(function (x) { return x[0]; }); }))); }, []);
    function go(x) { APP._method = x[0]; APP.close(); APP.go('pay', Object.assign({}, p.params, { method: x[0], kind: x[1] })); }
    var rail = RAIL.map(function (r, i) { var all = [].concat.apply([], METHODS.filter(function (g) { return g[1] === i; }).map(function (g) { return g[3]; }));
      return Object.assign({}, r, { disabled: all.length > 0 && all.every(function (x) { return off(x[0]); }) }); });
    var sections = METHODS.map(function (g) {
      var rows = g[3].filter(function (x) { return !s || x[0].toLowerCase().indexOf(s) >= 0; });
      return rows.length ? { key: g[0], title: g[0], badge: g[2], rail: g[1], children: rows.map(function (x) {
        var no = off(x[0]);
        return h(CS.ListRow, { key: x[0], logo: CS.logoFor(x[0]), icon: x[1] === 'transfer' ? 'landmark' : 'wallet', title: x[0], disabled: no, sub: no ? 'Not available right now' : null,
          trailing: no ? 'none' : 'chevron', onClick: no ? null : function () { go(x); } }); }) } : null;
    }).filter(Boolean);
    return { size: 'full', header: { title: 'Choose how to pay' },   /* fixed height (Figma 48:2960): a search never shrinks it */
      body: h('div', { className: 'cs-sheetfill' },
        h('div', { className: 'cs-sheet__search' }, h(CS.SearchField, { value: q[0], placeholder: 'Search payment method', onChange: q[1] })),
        ready ? h(CS.RailList, { rail: rail, sections: sections,
          empty: h('div', { style: { paddingTop: 'var(--space-1200)' } }, h(CS.EmptyState, { title: 'No matching payment methods', body: 'Check the spelling, or pick a category on the left.' })) })
          : h(CS.SkMethodList, { rail: RAIL.length, groups: [2, 3] })) };
  });

  /* Paying (48:3202 app · 48:3301 QR · 48:3358 transfer · 81:7430 return a loan) */
  function useCountdown(s) { var t = R.useState(s), left = t[0]; R.useEffect(function () { var id = setInterval(function () { t[1](function (v) { return Math.max(0, v - 1); }); }, 1000); return function () { clearInterval(id); }; }, []);
    return Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2); }
  APP.screens.pay = function Pay(p) {
    // MOCK(H3): amount, hold time (holdUntil / qr.expiresAt) and the method's details come from H3, called when this page opens
    // MOCK(delay): the amount, the due line and the payment panel are a skeleton until H3 returns
    var ready = APP.useLoad('pay');
    var a = p.params, ret = !!a.ret, kind = a.kind || 'app', method = a.method || 'GCash app', clock = useCountdown(899), app = method.replace(/ app$/, '');
    var amount = ret ? (D.pending ? D.pending.amount : 10000) : (a.amount || (payments()[0] || {}).amount || 0);
    var head = ret ? h(CS.AmountField, { label: 'Return your loan', amount: P2(amount), range: 'Pay within 24 hours to cancel', edit: false })
      : h(CS.AmountField, { label: 'Total payment', amount: P2(amount), range: 'Due ' + D.date(a.due ? new Date(a.due) : (payments()[0] ? payments()[0].row.date : D.today)) + ' · ' + (a.n || 1) + (a.n > 1 ? ' payments' : ' payment'), edit: false });
    function done() { APP.reset(ret ? 'loan-cancelled' : 'pay-result', { amount: amount, n: a.n || 1, ret: ret, via: kind === 'app' ? app : method }); }
    var body, bottom;
    if (kind === 'qr') {
      body = [h(CS.Section, { key: 's', title: 'Scan to pay', gap: 500 }, h(T, { t: 'paragraph-small', style: { color: 'var(--content-secondary)' } }, 'This code expires in ' + clock + '. Scan it with any bank or e-wallet app.'),
        // MOCK(H3): draw qr.payload and qr.merchant from H3 (the seed draws a fake code)
        h(CS.QRCard, { note: 'Merchant: Payso · PocoCash', seed: Math.round(amount) }))];
      // MOCK(delay): jumps to the result after 1.2 s; production saves the image and the result page polls H4
      bottom = [{ label: 'Save to gallery', variant: 'secondary', onClick: function () { APP.toast('QR code saved to your gallery.'); setTimeout(done, 1200); } }];
    } else if (kind === 'transfer' || kind === 'bill') {
      // MOCK(H3): transfer.referenceNo, biller and steps come from H3
      var no = 'PH7253351234567';
      body = [h(CS.Section, { key: 's', title: 'Transfer details', gap: 500 }, h(CS.KVs, null, h(CS.KV, { k: 'Pay through', v: method }), h(CS.KV, { k: 'Biller', v: 'PocoCash' }),
          h('button', { type: 'button', className: 'cs-kvbtn', onClick: function () { APP.toast('Payment number copied.'); } }, h(CS.KV, { k: 'Payment no.', v: no, type: 'total' }))),
          h(T, { t: 'paragraph-xsmall', style: { color: 'var(--content-tertiary)' } }, 'Tap the payment number to copy it.')),
        h(CS.Band, { key: 'b' }),
        h(CS.Section, { key: 'h', title: 'How to pay with ' + method, gap: 600 }, h(CS.Steps, { items: kind === 'bill'
          ? ['Open ' + method + ' and go to Pay Bills.', 'Choose Loans, then PocoCash.', 'Enter your payment number and the amount.', 'Confirm. Your payment shows within a few minutes.']
          : ['Log in to ' + method + ' and go to Pay bills.', 'Choose PocoCash as the biller.', 'Enter your payment number and the amount.', 'Confirm. Your payment shows within 1 business day.'] }))];
      // MOCK(delay): jumps to the result after 1.2 s; production copies the number and the result page polls H4
      bottom = [{ label: 'Copy payment number', onClick: function () { APP.toast('Payment number copied.'); setTimeout(done, 1200); } }];
    } else {
      body = [h(CS.Section, { key: 'w', title: 'Pay with', pad: false, gap: 800 }, h(CS.ListRow, { icon: 'wallet', logo: CS.logoFor(method), title: method, sub: 'Change payment method', onClick: function () { APP.back(); APP.open('pay-methods', a); } }),
          h('div', { className: 'cs-pad' }, h(CS.Notice, { tone: 'warning', icon: 'triangle-alert', text: ret ? 'Pay within ' + clock + ' to cancel your loan. Once we receive ' + P2(amount) + ', there’s no interest or fees.' : 'Complete the payment within ' + clock + ' to keep this amount.' }))),
        h(CS.Band, { key: 'b' }),
        h(CS.Section, { key: 'h', title: 'How to pay with ' + app, gap: 600 }, h(CS.Steps, { items: ['Tap Open ' + app + ' below.', 'Check the amount and the biller: PocoCash.', 'Confirm with your ' + app + ' MPIN.', 'Come back here. Your payment shows within a few minutes.'] }))];
      // MOCK(H3): opens H3 app.deepLink; the result page polls H4 when the user comes back
      bottom = [{ label: 'Open ' + app, onClick: done }];
    }
    /* loading (owner 2026-11-21): the amount and its due line as bars; the panel by kind — QR: the card with the code as a block · transfer / bill:
       the labels real, the values and the how-to steps as bars · app: the method row real, the hold-time notice a block; section titles real;
       the bottom button disabled */
    if (!ready) {
      var sk = kind === 'qr' ? [h(CS.Section, { key: 's', title: 'Scan to pay', gap: 500 }, h(CS.SkLines, { t: 'paragraph-small', n: 2 }), h(CS.SkQRCard))]
        : kind === 'transfer' || kind === 'bill' ? [h(CS.Section, { key: 's', title: 'Transfer details', gap: 500 }, h(CS.KVs, null, h(CS.SkKV, { k: 'Pay through', w: 'var(--space-2400)' }), h(CS.SkKV, { k: 'Biller', w: 'var(--space-1600)' }), h(CS.SkKV, { k: 'Payment no.', type: 'total', w: 'var(--space-3200)' })),
            h(T, { t: 'paragraph-xsmall', style: { color: 'var(--content-tertiary)' } }, 'Tap the payment number to copy it.')),
          h(CS.Band, { key: 'b' }), h(CS.Section, { key: 'h', title: 'How to pay with ' + method, gap: 600 }, h(CS.SkSteps, { n: 4 }))]
        : [h(CS.Section, { key: 'w', title: 'Pay with', pad: false, gap: 800 }, h(CS.ListRow, { icon: 'wallet', logo: CS.logoFor(method), title: method, sub: 'Change payment method', onClick: function () { APP.back(); APP.open('pay-methods', a); } }),
            h('div', { className: 'cs-pad' }, h(CS.Sk, { h: 'var(--space-1600)', r: 400 }))),
          h(CS.Band, { key: 'b' }), body[2]];
      return h(CS.Page, { top: h(CS.NavBar, { title: 'Payment', onBack: APP.back }), bottom: h(CS.BottomBar, { buttons: bottom.map(function (b) { return Object.assign({}, b, { disabled: true }); }) }) },
        h(CS.Stack, { gap: 800, style: { padding: 'var(--space-600) 0 var(--space-800)' } },
          h(CS.Placeholders, { className: 'cs-pad' }, h(CS.SkAmountField, { label: ret ? 'Return your loan' : 'Total payment' })), sk));
    }
    return h(CS.Page, { top: h(CS.NavBar, { title: 'Payment', onBack: APP.back }), bottom: h(CS.BottomBar, { buttons: bottom }) },
      h(CS.Stack, { gap: 800, style: { padding: 'var(--space-600) 0 var(--space-800)' } }, h('div', { className: 'cs-pad' }, head), body));
  };

  /* The result: processing (185:4643 — owner 2026-11-20: the same look as Borrow · submit · sending: promo page, the big Submitting art, the
     card with the amount, the wait, the steps and a note) → received / failed (Tune → Payment) */
  APP.screens['pay-result'] = function PayResult(p) {
    // MOCK(tune): H4 status (pending | succeeded | failed) decides the result; Tune → Payment result fakes it
    var a = p.params, out = (window.CS_TUNE || {}).pay || 'ok', st = R.useState('wait'), s = st[0], f = R.useState(1), filled = f[0];
    // MOCK(delay): fixed steps and one 2.2 s wait; production polls H4 every 3 s for ~30 s, then stays on "confirming" (steps at 3 of 4)
    R.useEffect(function () {
      var t1 = setTimeout(function () { f[1](2); }, 700), t2 = setTimeout(function () { f[1](3); }, 1500),
        t3 = setTimeout(function () { if (out === 'slow') return; if (out === 'fail') { st[1]('fail'); return; } f[1](4); t4 = setTimeout(function () { st[1]('ok'); }, 400); }, 2200), t4;
      return function () { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); }; }, []);
    var next = payments()[a.n || 1];
    var R0 = { wait: [null, null, null, 'Back to home'],
      ok: ['payment-received', 'Payment received', a.ret ? 'You returned ' + P2(a.amount) + '. Your loan is cancelled, with no interest or fees.' : 'Thank you. We’ve updated your payments.', 'Done',
        a.ret ? null : [['Amount', P2(a.amount)], ['Payments', String(a.n || 1)], ['Paid with', a.via || 'GCash']].concat(next ? [['Next payment', P2(next.amount) + ' · ' + D.short(next.row.date)]] : [])],
      fail: ['error', 'Your payment didn’t go through', 'No money was taken. Try again, or choose another way to pay.', 'Try again'] }[s];
    function act() { if (s === 'fail') { APP.back(); APP.tab('repay'); return; } APP.home(); }
    var wait = s === 'wait';
    return h(CS.Page, { bg: wait ? 'promo' : undefined, className: 'cs-page--fadebg', top: h(CS.NavBar, { title: 'Payment', onBack: false }), bottom: h(CS.BottomBar, { buttons: [{ label: R0[3], onClick: act }] }) },
      h(CS.AP, { mode: 'wait', initial: false }, wait
        ? h(CS.m.div, Object.assign({ key: 'wait', className: 'cs-pinbottom' }, CS.fade()),
            h(CS.Art, { name: 'submitting', style: { width: '100%', maxWidth: '20rem', margin: '0 auto', aspectRatio: '1' } }),
            h(CS.SubmittingCard, { title: 'We’re confirming your payment', rows: [['banknote', P2(a.amount) + ' via ' + (a.via || 'GCash')], ['clock', 'Usually takes a few minutes']],
              filled: filled, note: 'You can leave this page. We’ll text you when it’s done.' }))
        : h(CS.m.div, Object.assign({ key: s, className: 'cs-center' }, CS.fade()), h(CS.Result, { art: R0[0], title: R0[1], body: R0[2], rows: R0[4] }))));
  };
})();
