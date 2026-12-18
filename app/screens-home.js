/* @handoff reference (behaviour) · mock (data) — data from API A1, B1, B2, C1, D1, E1, M2, P1, P2, Q1 */
/* CashSaya app — the Home tab (Home A: the dashboard; Home B was binned on 2026-11-18 — ordering is the Borrow page, screens-borrow.js),
   and the ordering sheets the Borrow page opens: payment schedule, verify it's you, enter code, enter amount. Figma: Screens · Core →
   "Home A · dashboard" (125:8301) and the Borrow row (318:27852 …). Pages only place shared components (shared/cs-ui). */
(function () {
  'use strict';
  var R = window.React, CS = window.CS, h = CS.h, T = CS.Text, D = window.CSD, APP = window.APP;
  var P = D.peso, P2 = D.peso2;

  /* what the home top says in each account / loan state (Figma's copy, numbers from data.js) */
  function headerFor(s, o) {
    var c = D.credit, u = s.user, L = D.loan, pend = D.pending;
    var base = { appName: 'PocoCash', onBell: function () { APP.go('inbox'); } };
    if (u === 'guest') return Object.assign(base, { type: 'welcome', title: 'Borrow up to ' + P(D.LIMIT + D.TEMP), body: 'Get your limit in about 5 minutes. No collateral, no hidden fees.', cta: 'Log in or sign up', onCta: function () { APP.go('login'); } });
    // MOCK(tune): whether kyc-estimate shows comes from P1 features.loanEstimate
    if (u === 'new') return Object.assign(base, { type: 'welcome', title: 'See your limit in 5 minutes', body: 'Answer a few questions about you and your income. Checking won’t affect your credit.', cta: 'Check your limit', onCta: function () { APP.go((window.CS_TUNE || {}).estimate === 'on' ? 'kyc-estimate' : 'kyc-info'); } });
    // MOCK(B1): the dates below (reapply, expired, unlock) come from B1 declined / expired / hold, not typed here
    if (u === 'review') return Object.assign(base, { type: 'status', label: 'In review', title: 'Application in progress', body: 'We’re checking your details. This usually takes a few minutes. We’ll text you when it’s done.' });
    if (u === 'declined') return Object.assign(base, { type: 'status', label: 'Not approved', title: 'Application wasn’t approved', body: 'You can apply again on Dec 12, 2026. We can’t share the exact reasons, but our team can help with questions.' });
    if (u === 'expired') return Object.assign(base, { type: 'status', label: 'Limit expired', title: 'Credit limit expired', body: 'Your limit ended on Nov 10, 2026. Reapply to keep borrowing. It takes about 5 minutes.', cta: 'Reapply now', onCta: function () { APP.go('kyc-reapply'); } });
    if (u === 'hold') return Object.assign(base, { type: 'status', label: 'Limit paused', title: 'Credit unlocking soon', body: 'Your limit is paused while we check your account. It should unlock by Nov 14. You can still pay as usual.' });
    /* 共债 (owner, 2026-11-18): up to 2 loans; with 2 open there is no Borrow (Figma 322:23961 · one overdue 322:24086); an overdue
       payment pauses borrowing (125:8558) unless Tune → "Overdue: borrowing" lets it go on (322:23824: the offer top stays) */
    var n = D.loans.length, pay = function () { APP.payNow(); };
    if (n >= D.MAX_LOANS && L && L.overdue) return Object.assign(base, { type: 'status', label: 'Payment overdue', title: 'Pay your overdue payment', body: 'A payment on one of your ' + n + ' loans was due ' + D.short(L.next.date) + ' and a late fee was added. Pay it to stop the fee growing.', cta: 'Pay now', onCta: pay });
    if (n >= D.MAX_LOANS) return Object.assign(base, { type: 'status', label: n + ' loans open', title: 'Pay one off to borrow again', body: 'You can have up to ' + D.MAX_LOANS + ' loans at a time. Once one is paid in full, you can borrow again.' });
    if (L && L.overdue && !D.canBorrow) return Object.assign(base, { type: 'status', label: 'Borrowing paused', title: 'Pay to borrow again', body: 'Your payment was due ' + D.short(L.next.date) + ' and a late fee was added. You can borrow again once it’s paid.', cta: 'Pay now', onCta: pay });
    var meta = c.temp && !c.onLoan ? 'Includes ' + P(c.temp) + ' temporary credit'
      : pend ? P(pend.amount) + (pend.state === 'sending' ? ' being sent' : pend.state === 'failed' ? ' not sent yet' : ' in review') + (c.temp ? ' · bonus used up' : '')
      : L ? P(c.onLoan) + ' on loan' + (c.tempLeft ? ' · ' + P(c.tempLeft) + ' bonus until ' + D.short(D.TEMP_END) : '')
      : P(D.LIMIT) + ' limit';
    return Object.assign(base, { type: 'offer', label: 'Available to borrow', amount: P(c.available), meta: meta, metaIcon: c.temp && !c.onLoan ? 'info' : false,
      onMeta: c.temp && !c.onLoan ? function () { o.tip('temp'); } : undefined, cta: 'Borrow', ctaDisabled: !c.available, onCta: function () { APP.go('borrow'); } });
  }

  /* "Pay now" on Home (owner 2026-11-20): Choose how to pay for what the card shows (the overdue amount, or the next payment); a method opens its pay page */
  APP.payNow = function () { var L = D.loan; if (!L) return; var od = APP.payments().filter(function (x) { return x.overdue; }), x = od[0] || APP.payments()[0];
    APP.open('pay-methods', { amount: L.overdue ? L.dueNow : x.amount, n: 1, due: +x.row.date }); };
  /* the loan card on home ("Your loan"): from the loan being repaid or the one applied for */
  function LoanCard(p) {
    var L = D.loan, pend = D.pending;
    if (L) return h(CS.LoanStatusCard, { state: L.overdue ? 'overdue' : 'active', title: L.overdue ? 'Overdue amount' : 'Next payment', amount: P2(L.dueNow),   /* overdue: with the late fee; either way less any coupon (H1) */
      badge: L.overdue ? ['Overdue ' + L.daysLate + (L.daysLate === 1 ? ' day' : ' days'), 'negative'] : [L.daysLeft <= 0 ? 'Due today' : 'Due in ' + L.daysLeft + (L.daysLeft === 1 ? ' day' : ' days'), 'neutral'],
      dueDate: D.date(L.next.date), action: 'Pay now',
      /* owner 2026-11-20: the card opens the Pay tab's list; "Pay now" opens Choose how to pay for the amount shown, then that method's pay page */
      onClick: function () { APP.tab('repay'); }, onAction: function () { APP.payNow(); } });
    if (pend && pend.state === 'failed') return h(CS.InfoCard, { tone: 'negative', title: 'We couldn’t send your money', body: 'The transfer to GCash didn’t go through. Change your withdrawal method and we’ll send it again.', action: 'Change method', actionSize: 'large', onAction: function () { APP.go('borrow-method', { fix: true }); } });
    /* sending again (owner 2026-11-20: after "Change method" the card says the method was changed and the money is on its way again) */
    if (pend) return h(CS.LoanStatusCard, { state: 'review', badge: pend.state === 'sending' ? ['Sending again', 'accent'] : ['In review', 'accent'], amount: P2(pend.amount),
      meta: pend.state === 'sending' ? 'Method changed · sending to ' + pend.method : 'We’ll update you within 2 hours', onClick: function () { APP.go('loan', { id: 'pending' }); } });
    return null;
  }

  /* the bits of home under the dark top */
  function Reviews() {
    return h(CS.Section, { title: 'Ratings and reviews', gap: 600 },
      // MOCK(Q1): score, count, bars and posts come from Q1
      h(CS.RatingSummary, { score: '4.8', count: '12.4K reviews' }),
      h('div', { className: 'cs-stack cs-gap-800', style: { paddingTop: 'var(--space-300)' } }, D.reviews.map(function (r, i) { return h(CS.ReviewPost, Object.assign({ key: i }, r)); })));
  }
  function Why() {
    return h(CS.Section, { title: 'Why PocoCash', gap: '0', pad: false },
      h('div', null, [['shield-check', 'Registered with the SEC', 'SEC Reg. No. [CS0000000000]'], ['lock', 'Your data stays private', 'Encrypted, and never sold'], ['receipt', 'Fees shown up front', 'You see the total before you confirm']]
        .map(function (r) { return h(CS.ListRow, { key: r[1], icon: r[0], title: r[1], sub: r[2], trailing: 'none' }); })));
  }
  /* header → banner: 12 under a loan ("More from CashSaya"), 8 when declined ("More for you") — as in Figma */
  /* For you (owner 2026-11-21): the partner offers (Figma Partner card 569:31880) above the banner — only when this person can't borrow from
     CashSaya now (review, declined, expired, hold, or approved with borrowing blocked: overdue and paused, 2 loans open); review, expired and
     hold have the section too */
  function ForYou(p) {
    // MOCK(C1): whether borrowing is open comes from B1 userState + C1 canBorrow
    var partners = !(APP.S.user === 'approved' && D.canBorrow) ? D.partners : [];
    return h(CS.Section, { title: 'For you', gap: p.gap || 500 }, partners.map(function (x) {
      return h(CS.PartnerCard, { key: x.id, logo: x.logo, logoDark: x.logoDark, name: x.name, tag: x.tag, amount: D.peso(x.max), term: x.termDays + ' days',
        // MOCK(P4): production opens the partner's link (its page or store listing); the demo only says so
        onApply: function () { APP.toast('This opens ' + x.name + '.'); } });
    }).concat([h(CS.Banner, { key: 'b' })]));
  }
  /* "Your loan" — with 2 open (322:23961): "Your loans" and which payment the card shows */
  function YourLoan() {
    var c = h(LoanCard), two = D.loans.length > 1;
    return D.loan || D.pending ? h(CS.Section, { title: two ? 'Your loans' : 'Your loan', sub: two ? D.loans.length + ' loans · ' + (D.loan.overdue ? 'most overdue' : 'next payment') : null, action: 'arrow-right', onAction: function () { D.loan ? APP.tab('repay') : APP.go('loan', { id: 'pending' }); } }, c) : null;   /* owner 2026-11-20: → the Pay tab's list */
  }

  /* Home A (dashboard) — every state in Figma 125:8301 */
  function HomeA(p) {
    // MOCK(delay): the top's numbers and the loan card are a skeleton until B2 returns (logged out: nothing to load)
    var s = p.s, tp = R.useState(null), tip = tp[0], ready = APP.useLoad('home') || s.user === 'guest';
    var hd = headerFor(s, { tip: function (k) { tp[1](tip === k ? null : k); } }), u = s.user, L = D.loan;
    /* loading (owner 2026-11-21): the App bar real; the top's label, amount, line and button area, and a loan card under a section title, as
       skeleton blocks; the legal note real */
    if (!ready) return h(CS.Page, { bg: 'brand', className: 'cs-home', still: true, scrollStyle: { overflow: 'hidden' } },
      h(CS.HomeStage, { header: h(CS.HomeHeader, { appName: hd.appName, onBell: hd.onBell, loading: true }), foot: h(CS.Legal, { text: D.legal }) },
        h('div', { className: 'cs-stack cs-gap-800', 'aria-hidden': true }, h(CS.SkSection, null, h(CS.SkLoanCard, { state: 'due' })))   /* the header holds the page's one "Loading" region */));
    /* "Your loan" only when there is one: an empty one would still leave its Rise wrapper and a gap above "For you" */
    var sheet, yours = D.loan || D.pending ? h(YourLoan, { key: 'y' }) : null;
    if (u === 'guest' || u === 'new') sheet = [h(Reviews, { key: 'r' }), h(CS.Band, { key: 'b1' }), h(Why, { key: 'w' }), h(CS.Band, { key: 'b2' }), h(CS.Legal, { key: 'l', text: D.legal })];
    /* a "Questions about …" notice always comes first in the sheet (owner 2026-11-21) */
    else if (u === 'review') sheet = [h('div', { key: 'n', className: 'cs-pad' }, h(CS.Notice, { text: 'Questions about your application? Chat with our team, 8 AM – 8 PM.', action: 'Chat', onAction: function () { APP.go('chat'); } })),
      h(CS.Section, { key: 'p', gap: 300 }, h(CS.ProgressSteps, { filled: 3 }), h(T, { t: 'paragraph-xsmall', style: { color: 'var(--content-secondary)' } }, 'Step 3 of 4 · Checking your details')), h(ForYou, { key: 'f' }), h(CS.Legal, { key: 'l', text: D.legal })];
    else if (u === 'declined') sheet = [h('div', { key: 'n', className: 'cs-pad' }, h(CS.Notice, { text: 'Questions about this decision? Chat with our team.', action: 'Chat', onAction: function () { APP.go('chat'); } })), h(ForYou, { key: 'f', gap: 300 }), h(CS.Legal, { key: 'l', text: D.legal })];
    else if (u === 'expired' || u === 'hold') sheet = [u === 'hold' ? h('div', { key: 'n', className: 'cs-pad' }, h(CS.Notice, { text: 'Questions about the pause? Chat with our team.', action: 'Chat', onAction: function () { APP.go('chat'); } })) : null, yours, h(ForYou, { key: 'f' }), h(CS.Legal, { key: 'l', text: D.legal })];
    else sheet = [yours, h(ForYou, { key: 'f' }), h(CS.Legal, { key: 'l', text: D.legal })]; /* no Pay / History row (owner, 2026-11-18) */
    var tipText = tip === 'temp' ? 'Temporary credit is valid until ' + D.short(D.TEMP_END) + '. We use it first when you borrow.' : null;
    /* the top stays put; the sheet rises over it (CS.HomeStage) — the legal note sits at the sheet's bottom when the content is short */
    var legal = sheet.pop();
    return h(CS.Page, { bg: 'brand', className: 'cs-home', still: true, scrollStyle: { overflow: 'hidden' } },   /* the brand top (owner 2026-11-21) */
      h(CS.HomeStage, { header: h(CS.HomeHeader, hd), foot: h(CS.Rise, { i: sheet.length }, legal) },
        h('div', { className: 'cs-stack cs-gap-800' }, sheet.map(function (x, i) { return x ? h(CS.Rise, { key: i, i: i }, x) : null; }))),
      h(CS.AP, null, tipText ? h(CS.Tooltip, { key: 'tip', text: tipText, theme: 'light', style: { left: 'var(--cs-page-x)', top: '11.5rem' }, onClick: function () { tp[1](null); } }) : null));
  }

  APP.tabs.home = function Home(p) { return h(HomeA, p); };   /* Home B is binned (owner, 2026-11-18): ordering is the Borrow page */
  APP.HomeA = HomeA;

  /* ---------------------------------------------------------------- ordering sheets (Figma 138:9738 …) */
  APP.sheets.schedule = APP.sheet(function (p) {
    // MOCK(D1): the rows reuse the Borrow page's D1 quote; no maths on the phone
    var pl = D.planFor(p.params.amount || D.defaultAmount, p.params.term || 0), term = p.params.term || 0;
    /* every payment open (owner, 2026-11-18): the row shows its principal; Interest and Service fee with their price before the discount */
    var day = function (d) { return d.getFullYear() === D.today.getFullYear() ? D.short(d) : D.date(d); };
    var rows = pl.rows.map(function (r) {
      return { label: (r.final ? 'Final' : 'Payment ' + r.n) + ' · ' + day(r.date), amount: P2(r.principal),
        parts: [['Interest', P2(r.interest), P2(D.was(r.interest))], ['Service fee', P2(r.service), P2(D.was(r.service))]] };
    });
    return { size: 'tall', header: { title: 'Payment schedule' }, footer: { buttons: [{ label: 'Got it', onClick: APP.close }] },
      body: h(CS.PaymentSchedule, { intro: (term ? pl.n : 3) + ' payments every 15 days, then a small final payment on day ' + D.TERM_DAYS + '.',
        promo: 'Enjoy a 100% waiver on the final payment’s interest & fees when you settle early.', rows: rows }) };   /* every term (8 payments 318:29368 shows it too) */
  });
  APP.sheets.verify = APP.sheet(function (p) {
    // MOCK(tune): A1 (purpose borrow) returns SEND_FAILED; Tune → Verification code fakes it
    var fail = window.CS_TUNE.otp === 'fail' && !APP._sent;
    return { header: { title: 'Verify it’s you' }, footer: { buttons: [{ label: p.params.failed ? 'Try again' : 'Get verification code', onClick: function () {
      if (fail) { APP._sent = true; APP.open('verify', Object.assign({}, p.params, { failed: true })); return; } APP.open('code', p.params); } }] },
      body: h(CS.Stack, { pad: true, gap: 600, style: { padding: 'var(--space-300) var(--cs-page-x) var(--space-600)' } },
        h(T, { t: 'paragraph-medium' }, 'To confirm your loan, we’ll send a 6-digit code to ' + D.phone + '.'),
        /* SMS failed (318:29891): the notice, and the link still under it */
        p.params.failed ? h(CS.Notice, { tone: 'negative', text: 'We couldn’t send the code. Check your signal and try again.' }) : null,
        h('button', { type: 'button', className: 'cs-t-label-small', style: { alignSelf: 'flex-start' }, onClick: function () { APP.go('phone-old'); } }, 'Use a different number')) };
  });
  APP.sheets.code = APP.sheet(function (p) {
    var v = R.useState(''), code = v[0], e = R.useState(false), err = e[0], left = R.useState(59), sec = left[0];
    R.useEffect(function () { var t = setInterval(function () { left[1](function (x) { return Math.max(0, x - 1); }); }, 1000); return function () { clearInterval(t); }; }, []);
    function change(x) {
      v[1](x); e[1](false);
      if (x.length === 6) {
        // MOCK(tune): E1 checks the code (WRONG_CODE); Tune fakes one wrong try
        if (window.CS_TUNE.otp === 'wrong' && !APP._wrongDone) { APP._wrongDone = true; e[1](true); return; }
        APP.close(); APP.submit(p.params);
      }
    }
    return { header: { title: 'Enter code' },
      body: h(CS.Stack, { gap: 600, style: { padding: 'var(--space-300) var(--cs-page-x) var(--space-800)' } },
        h(T, { t: 'paragraph-medium' }, 'We sent it to ' + D.phone + '.'),
        h(CS.OTP, { value: code, onChange: change, state: err ? 'error' : 'normal', autoFocus: true }),
        err ? h(T, { t: 'paragraph-small', style: { color: 'var(--content-negative)' } }, 'Incorrect code. Please try again.') : null,
        h(T, { t: 'paragraph-xsmall', style: { color: 'var(--content-tertiary)' } }, sec ? 'Resend code in 0:' + String(sec).padStart(2, '0') : h('button', { type: 'button', className: 'cs-t-label-small', style: { color: 'var(--content-primary)' }, onClick: function () { left[1](59); APP.toast('We sent a new code.'); } }, 'Resend code'))) };
  });
  APP.sheets.amount = APP.sheet(function (p) {
    var max = p.params.max || D.credit.available, a = R.useState(String(APP.S.order.amount)), val = a[0], n = +val.replace(/\D/g, '') || 0;
    // MOCK(C1): min, max and the chips come from C1 amount
    var bad = n < D.MIN || n > max, chips = [5000, 10000, 20000].filter(function (x) { return x <= max; });
    var err = bad && val !== '';
    /* Figma's Amount field (318:28732): the amount in Mono/DisplayMedium with no box, typed into straight (AmountField's typed mode) */
    return { header: { title: 'Enter amount' }, footer: { buttons: [{ label: 'Confirm', disabled: bad, onClick: function () { APP.set({ order: Object.assign({}, APP.S.order, { amount: n }) }); APP.close(); } }] },
      body: h(CS.Stack, { gap: 600, style: { padding: 'var(--space-300) var(--cs-page-x) var(--space-600)' } },
        h(CS.AmountField, { label: 'How much do you need?', value: val ? P(n) : '', placeholder: '₱0', autoFocus: true, error: err,
          onChange: function (x) { a[1](x.replace(/\D/g, '').replace(/^0+/, '').slice(0, 7)); },
          range: err ? 'Enter an amount from ' + P(D.MIN) + ' to ' + P(max) + '.' : 'Borrow ' + P(D.MIN) + ' – ' + P(max) }),
        h('div', { className: 'cs-chips' }, chips.map(function (x) { return h(CS.Chip, { key: x, label: P(x), on: n === x, onClick: function () { a[1](String(x)); } }); }),
          h(CS.Chip, { label: 'Max', on: n === max, onClick: function () { a[1](String(max)); } }))) };
  });

})();
