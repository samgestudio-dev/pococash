/* @handoff reference (behaviour) · mock (data) — data from API A1, B1, B2, C1, D1, E1, M2, P1, P2 */
/* CashSaya app — the Home tab (Home A: the dashboard; Home B was binned on 2026-11-18 — ordering is the Borrow page, screens-borrow.js),
   and the ordering sheets the Borrow page opens: payment schedule, verify it's you, enter code, enter amount. Figma: Screens · Core →
   "Home A · dashboard" (125:8301) and the Borrow row (318:27852 …). Pages only place shared components (shared/cs-ui). */
(function () {
  'use strict';
  var R = window.React, CS = window.CS, h = CS.h, T = CS.Text, D = window.CSD, APP = window.APP;
  var P = D.peso, P2 = D.peso2;

  /* what the home top says in each account / loan state (Figma's copy, numbers from data.js) */
  /* Home is two fixed modules (owner, 2026-12-22): borrowing on top, payments first in the sheet — in every state
     once the application is approved; logged out, before it is sent, while it is checked and when a first application isn’t approved there is nothing to pay, so no payments card */
  function headerFor(s) {
    var u = s.user, L = D.loan, pend = D.pending;
    var base = { appName: 'PocoCash', onContact: function () { APP.go('contact'); } };
    if (u === 'guest') return Object.assign(base, { type: 'welcome', title: 'Borrow up to ' + P(D.LIMIT), body: 'Get your limit in about 5 minutes. No collateral, no hidden fees.', cta: 'Log in or sign up', onCta: function () { APP.go('login'); } });
    // MOCK(tune): whether kyc-estimate shows comes from P1 features.loanEstimate
    if (u === 'new') return Object.assign(base, { type: 'welcome', title: 'See your limit in 5 minutes', body: 'Tell us about yourself and verify your ID. Checking won’t affect your credit.', cta: 'Check your limit', onCta: function () { APP.go((window.CS_TUNE || {}).estimate === 'on' ? 'kyc-estimate' : 'kyc-info'); } });
    // MOCK(B1): the dates below (reapply, expired, unlock) come from B1 declined / expired / hold, not typed here
    if (u === 'review') return Object.assign(base, { type: 'status', label: 'In review', title: 'Application in progress', body: 'We’re checking your details. This usually takes a few minutes. We’ll text you when it’s done.', steps: { filled: 3, of: 4, note: 'Checking your details' } });
    if (u === 'declined') return Object.assign(base, { type: 'status', label: 'Not approved', title: 'Application wasn’t approved', body: 'You can apply again on Dec 12, 2026. We can’t share the exact reasons, but our team can help with questions.' });
    if (u === 'expired') return Object.assign(base, { type: 'status', label: 'Limit expired', title: 'Credit limit expired', body: 'Your limit ended on Nov 10, 2026. Reapply to keep borrowing. It takes about 5 minutes.', cta: 'Reapply now', onCta: function () { APP.go('kyc-reapply'); } });
    /* frozen for 30 days (owner, 2026-12-22; it was "Limit paused"): the days left where the amount is, and Borrow off in its usual place */
    if (u === 'hold') return Object.assign(base, { type: 'offer', label: 'Borrowing paused for', amount: D.FREEZE_DAYS + ' days', meta: 'You can borrow again on ' + D.date(D.add(D.today, D.FREEZE_DAYS)) + '.', metaIcon: false, cta: 'Borrow', ctaDisabled: true });
    /* everything about borrowing is said here and nowhere else, one state at a time (owner, 2026-12-23): the transfer that failed takes Borrow's place … */
    if (pend && pend.state === 'failed') return Object.assign(base, { type: 'status', label: 'Transfer failed', title: 'We couldn’t send your money', body: P(pend.amount) + ' to ' + pend.method.split(' ')[0] + ' didn’t go through. Change your account and we’ll send it again.',
      cta: 'Change account', onCta: function () { APP.go('borrow-method', { fix: true }); } });
    /* … a loan in review or on its way says so, and its line opens Loan details … */
    if (pend) return Object.assign(base, { type: 'offer', label: pend.state === 'review' ? 'Loan in review' : 'Being sent to you', amount: P(pend.amount), meta: pend.state === 'review' ? 'We’ll update you within 2 hours' : 'Sending to ' + pend.method, metaIcon: false,
      onMeta: function () { APP.go('loan', { id: 'pending' }); }, cta: 'Borrow', ctaDisabled: true });
    /* … and a loan being paid says how much was borrowed, with Borrow off (owner, 2026-12-22: one at a time) */
    if (!D.canBorrow) return Object.assign(base, { type: 'offer', label: 'Amount borrowed', amount: P(L.principal), meta: 'Pay off this loan to borrow again.', metaIcon: false, cta: 'Borrow', ctaDisabled: true });
    return Object.assign(base, { type: 'offer', label: 'Available to borrow', amount: P(D.credit.available), meta: P(D.LIMIT) + ' limit', metaIcon: false, cta: 'Borrow', onCta: function () { APP.go('borrow'); } });
  }

  /* "Pay now" on Home (owner 2026-11-20): Choose how to pay for what the card shows (the overdue amount, or the next payment); a method opens its pay page */
  APP.payNow = function () { var L = D.loan; if (!L) return; var od = APP.payments().filter(function (x) { return x.overdue; }), x = od[0] || APP.payments()[0];
    APP.open('pay-methods', { amount: L.overdue ? L.dueNow : x.amount, n: 1, due: +x.row.date }); };
  /* the payments card: the overdue or next payment, or "No payments due", always in the same place */
  function LoanCard(p) {
    var L = D.loan, pend = D.pending;
    if (L) return h(CS.LoanStatusCard, { state: L.overdue ? 'overdue' : 'active', title: L.overdue ? 'Overdue amount' : 'Next payment', amount: P2(L.dueNow),   /* overdue: with the late fee; either way less any coupon (H1) */
      badge: L.overdue ? ['Overdue ' + L.daysLate + (L.daysLate === 1 ? ' day' : ' days'), 'negative'] : [L.daysLeft <= 0 ? 'Due today' : 'Due in ' + L.daysLeft + (L.daysLeft === 1 ? ' day' : ' days'), 'neutral'],
      dueDate: D.date(L.next.date), action: 'Pay now',
      /* owner 2026-11-20: the card opens the Pay tab's list; "Pay now" opens Choose how to pay for the amount shown, then that method's pay page */
      onClick: function () { APP.tab('repay'); }, onAction: function () { APP.payNow(); } });
    /* nothing to pay yet: a loan in review, on its way or not sent is told in the top, never here */
    return h(CS.LoanStatusCard, { state: 'none', body: pend ? 'Your first payment will show here once you get your money.' : null });
  }

  /* the bits of home under the dark top */
  function Why() {
    return h(CS.Section, { title: 'Why PocoCash', gap: '0', pad: false },
      h('div', null, [['shield-check', 'Registered with the SEC', 'SEC Reg. No. ' + D.COMPANY.sec], ['lock', 'Your data stays private', 'Encrypted, and never sold'], ['receipt', 'Fees shown up front', 'You see the total before you confirm']]
        .map(function (r) { return h(CS.ListRow, { key: r[1], icon: r[0], title: r[1], sub: r[2], trailing: 'none' }); })));
  }
  /* For you: the banner. The partner offers (CS.PartnerCard) and the ratings (CS.RatingSummary, CS.ReviewPost) are off Home (owner, 2026-12-22);
     the components stay in the library */
  function ForYou(p) { return h(CS.Section, { title: 'For you', gap: 500 }, h(CS.Banner, { loading: p.loading })); }
  /* not approved: a web page of other loan offers, last on the page (owner, 2026-12-22) */
  function Offers() {
    // MOCK(sample): the grey box marks the place in the demo when the real page refuses our address; the real app leaves placeholder out, so nothing shows
    // MOCK(T2): in the app onOpen calls the bridge, browser.open: the phone's own browser, once, the link unchanged
    return h('div', { className: 'cs-pad' }, h(CS.WebEmbed, { src: D.OFFERS_URL, title: 'Other loan offers', placeholder: D.OFFERS_LIVE ? 'Web page · ' + new URL(D.OFFERS_URL).host : null,
      onOpen: D.OFFERS_LIVE ? undefined : function () { APP.toast('Opens in your browser.'); } }));
  }
  /* "Your payments": only the payment card in one of its states, always with the same title (owner, 2026-12-23); the arrow opens the Pay tab's list */
  function Payments(p) {
    return h(CS.Section, { title: 'Your payments', action: 'arrow-right', onAction: function () { APP.tab('repay'); } },
      p.loading ? h(CS.SkLoanCard, { state: 'due' }) : /approved|expired|hold/.test(p.user) ? h(LoanCard) : h(CS.LoanStatusCard, { state: 'none' }));
  }

  /* Home A (dashboard) — every state in Figma 125:8301 */
  function HomeA(p) {
    // MOCK(delay): the top's numbers and the loan card are a skeleton until B2 returns (logged out: nothing to load)
    var s = p.s, ready = APP.useLoad('home') || /guest|new/.test(s.user);
    var hd = headerFor(s), u = s.user;
    /* a "Questions about …" notice (Chat) is always first in the sheet (owner, 2026-12-23), then the payments, then the rest */
    var pay = h(Payments, { key: 'y', user: u, loading: !ready }), legalNote = h(CS.Legal, { key: 'l', text: D.legal }), forYou = h(ForYou, { key: 'f', loading: !ready }), sheet;
    var ask = function (text) { return h('div', { key: 'n', className: 'cs-pad' }, h(CS.Notice, { text: text, action: 'Chat', onAction: function () { APP.go('chat'); } })); };
    if (u === 'guest' || u === 'new') sheet = [h(Why, { key: 'w' }), legalNote];   /* guest, new, review and declined: no payments card (owner, 2026-12-22) */
    else if (u === 'review') sheet = [ask('Questions about your application? Chat with our team, 8 AM – 8 PM.'), forYou, legalNote];
    else if (u === 'declined') sheet = [ask('Questions about this decision? Chat with our team.'), forYou, h(Offers, { key: 'o' }), legalNote];
    else if (u === 'hold') sheet = [ask('Questions about the pause? Chat with our team.'), pay, forYou, legalNote];
    else sheet = [pay, forYou, legalNote]; /* no Pay / History row (owner, 2026-11-18) */
    /* loading (owner 2026-11-21, brought up to date 2026-12-23): the same blocks as the page in the same places. Real: the App bar, the "Questions about …"
       notice, the section titles, the legal note. Skeleton: the top (its shape follows the state: a status has no button), the payment card, the banner.
       Declined: without the web page of offers, which shows when it is ready. New: only fixed words, so nothing to wait for */
    if (!ready) return h(CS.Page, { bg: 'brand', className: 'cs-home', still: true, scrollStyle: { overflow: 'hidden' } },
      h(CS.HomeStage, { header: h(CS.HomeHeader, Object.assign({}, hd, { loading: true })), foot: h(CS.Legal, { text: D.legal }) },
        h('div', { className: 'cs-stack cs-gap-800' }, u === 'declined' ? sheet.slice(0, 2) : sheet.slice(0, -1))));   /* the header holds the page's one "Loading" region */
    /* the top stays put; the sheet rises over it (CS.HomeStage) — the legal note sits at the sheet's bottom when the content is short */
    var legal = sheet.pop();
    return h(CS.Page, { bg: 'brand', className: 'cs-home', still: true, scrollStyle: { overflow: 'hidden' } },   /* the brand top (owner 2026-11-21) */
      h(CS.HomeStage, { header: h(CS.HomeHeader, hd), foot: h(CS.Rise, { i: sheet.length }, legal) },
        h('div', { className: 'cs-stack cs-gap-800' }, sheet.map(function (x, i) { return h(CS.Rise, { key: i, i: i }, x); }))));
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
    var max = p.params.max || Math.floor(D.credit.available / D.STEP) * D.STEP, a = R.useState(String(APP.S.order.amount)), val = a[0], n = +val.replace(/\D/g, '') || 0;
    // MOCK(C1): min, max and the chips come from C1 amount
    var range = n < D.MIN || n > max, odd = !range && n % D.STEP !== 0, bad = range || odd, chips = [5000, 10000, 20000].filter(function (x) { return x <= max; });
    var err = bad && val !== '';
    /* Figma's Amount field (318:28732): the amount in Mono/DisplayMedium with no box, typed into straight (AmountField's typed mode) */
    return { header: { title: 'Enter amount' }, footer: { buttons: [{ label: 'Confirm', disabled: bad, onClick: function () { APP.set({ order: Object.assign({}, APP.S.order, { amount: n }) }); APP.close(); } }] },
      body: h(CS.Stack, { gap: 600, style: { padding: 'var(--space-300) var(--cs-page-x) var(--space-600)' } },
        h(CS.AmountField, { label: 'How much do you need?', value: val ? P(n) : '', placeholder: '₱0', autoFocus: true, error: err,
          onChange: function (x) { a[1](x.replace(/\D/g, '').replace(/^0+/, '').slice(0, 7)); },
          range: err && odd ? 'Use steps of ' + P(D.STEP) + ', like ' + P(Math.floor(n / D.STEP) * D.STEP) + '.' : err ? 'Enter an amount from ' + P(D.MIN) + ' to ' + P(max) + '.' : 'Borrow ' + P(D.MIN) + ' – ' + P(max) + ', in steps of ' + P(D.STEP) + '.' }),
        h('div', { className: 'cs-chips' }, chips.map(function (x) { return h(CS.Chip, { key: x, label: P(x), on: n === x, onClick: function () { a[1](String(x)); } }); }),
          h(CS.Chip, { label: 'Max', on: n === max, onClick: function () { a[1](String(max)); } }))) };
  });

})();
