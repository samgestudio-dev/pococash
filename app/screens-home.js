/* @handoff reference (behaviour) · mock (data) — data from API A1, B1, B2, C1, D1, E1, M2, P1, P2 */
/* CashSaya app — the Home tab (Home A: the dashboard; Home B was binned on 2026-11-18 — ordering is the Borrow page, screens-borrow.js),
   and the ordering sheets the Borrow page opens: payment schedule, verify it's you, enter code, enter amount. Figma: Screens · Core →
   "Home A · dashboard" (125:8301) and the Borrow row (318:27852 …). Pages only place shared components (shared/cs-ui). */
(function () {
  'use strict';
  var tx = window.CS_I18N.tx;   /* every text a person reads is a string: shared/strings/en.js, tl.js */
  var R = window.React, CS = window.CS, h = CS.h, T = CS.Text, D = window.CSD, APP = window.APP;
  var P = D.peso, P2 = D.peso2;

  /* what the home top says in each account / loan state (Figma's copy, numbers from data.js) */
  /* Home is two fixed modules (owner, 2026-12-22): borrowing on top, payments first in the sheet — in every state
     once the application is approved; logged out, before it is sent, while it is checked and when a first application isn’t approved there is nothing to pay, so no payments card */
  function headerFor(s) {
    var u = s.user, L = D.loan, pend = D.pending;
    var base = { appName: 'PocoCash', onContact: function () { APP.go('contact'); } };
    if (u === 'guest') return Object.assign(base, { type: 'welcome', title: tx('home.borrowUp', { amount: P(D.LIMIT) }), body: tx('home.applyAbout5MinutesNo'), cta: tx('common.logSignUp'), onCta: function () { APP.go('login'); } });
    // MOCK(tune): whether kyc-estimate shows comes from P1 features.loanEstimate
    if (u === 'new') return Object.assign(base, { type: 'welcome', title: tx('home.seeHowMuchYouCan'), body: tx('home.tellUsAboutYourselfVerify'), cta: tx('home.getStarted'), onCta: function () { APP.go((window.CS_TUNE || {}).estimate === 'on' ? 'kyc-estimate' : 'kyc-info'); } });
    // MOCK(B1): the dates below (reapply, expired, unlock) come from B1 declined / expired / hold, not typed here
    if (u === 'review') return Object.assign(base, { type: 'status', label: tx('common.inReview'), title: tx('home.applicationProgress'), body: tx('home.wereCheckingYourDetailsThis'), steps: { filled: 3, of: 4, note: tx('home.checkingYourDetails') } });
    if (u === 'declined') return Object.assign(base, { type: 'status', label: tx('common.notApproved'), title: tx('home.applicationWasntApproved'), body: tx('home.youCanApplyAgainWe', { date: 'Dec 12, 2026' }) });
    if (u === 'expired') return Object.assign(base, { type: 'status', label: tx('home.approvalExpired'), title: tx('home.reapplyKeepBorrowing'), body: tx('home.yourApprovalEndedReapplyingTakes', { date: 'Nov 10, 2026' }), cta: tx('home.reapplyNow'), onCta: function () { APP.go('kyc-reapply'); } });
    /* frozen for 30 days (owner, 2026-12-22; it was "Limit paused"): the days left where the amount is, and Borrow off in its usual place */
    if (u === 'hold') return Object.assign(base, { type: 'offer', label: tx('home.borrowingPaused'), amount: tx.n('common.days', D.FREEZE_DAYS), meta: tx('home.youCanBorrowAgain', { date: D.date(D.add(D.today, D.FREEZE_DAYS)) }), metaIcon: false, cta: tx('common.borrow'), ctaDisabled: true });
    /* everything about borrowing is said here and nowhere else, one state at a time (owner, 2026-12-23): the transfer that failed takes Borrow's place … */
    if (pend && pend.state === 'failed') return Object.assign(base, { type: 'status', label: tx('home.transferFailed'), title: tx('common.weCouldntSendYourMoney'), body: tx('home.didntGoThroughChangeYour', { amount: P(pend.amount), account: pend.method.split(' ')[0] }),
      cta: tx('common.changeAccount'), onCta: function () { APP.go('borrow-method', { fix: true }); } });
    /* … a loan in review or on its way says so, and its line opens Loan details … */
    if (pend) return Object.assign(base, { type: 'offer', label: pend.state === 'review' ? tx('home.loanReview') : tx('home.beingSentYou'), amount: P(pend.amount), meta: pend.state === 'review' ? tx('home.wellUpdateYouWithin2') : tx('common.sendingTo', { account: pend.method }), metaIcon: false,
      onMeta: function () { APP.go('loan', { id: 'pending' }); }, cta: tx('common.borrow'), ctaDisabled: true });
    /* … and a loan being paid says how much was borrowed, with Borrow off (owner, 2026-12-22: one at a time) */
    if (!D.canBorrow) return Object.assign(base, { type: 'offer', label: tx('home.amountBorrowed'), amount: P(L.principal), meta: tx('home.payOffThisLoanBorrow'), metaIcon: false, cta: tx('common.borrow'), ctaDisabled: true });
    return Object.assign(base, { type: 'offer', label: tx('common.youCanBorrowUp'), amount: P(D.credit.available), meta: tx('home.anyAmountFrom', { amount: P(D.MIN) }), metaIcon: false, cta: tx('common.borrow'), onCta: function () { APP.go('borrow'); } });
  }

  /* "Pay now" on Home (owner 2026-11-20): Choose how to pay for what the card shows (the overdue amount, or the next payment); a method opens its pay page */
  APP.payNow = function () { var L = D.loan; if (!L) return; var od = APP.payments().filter(function (x) { return x.overdue; }), x = od[0] || APP.payments()[0];
    APP.open('pay-methods', { amount: L.overdue ? L.dueNow : x.amount, n: 1, due: +x.row.date }); };
  /* the payments card: the overdue or next payment, or "No payments due", always in the same place */
  function LoanCard(p) {
    var L = D.loan, pend = D.pending;
    if (L) return h(CS.LoanStatusCard, { state: L.overdue ? 'overdue' : 'active', title: L.overdue ? tx('common.overdueAmount') : tx('common.nextPayment'), amount: P2(L.dueNow),   /* overdue: with the late fee; either way less any coupon (H1) */
      badge: L.overdue ? [tx.n('common.overdueDays', L.daysLate), 'negative'] : [L.daysLeft <= 0 ? tx('common.dueToday') : tx.n('common.dueDays', L.daysLeft), 'neutral'],
      dueDate: D.date(L.next.date), action: tx('common.payNow'),
      /* owner 2026-11-20: the card opens the Pay tab's list; "Pay now" opens Choose how to pay for the amount shown, then that method's pay page */
      onClick: function () { APP.tab('repay'); }, onAction: function () { APP.payNow(); } });
    /* nothing to pay yet: a loan in review, on its way or not sent is told in the top, never here */
    return h(CS.LoanStatusCard, { state: 'none', body: pend ? tx('home.yourFirstPaymentWillShow') : null });
  }

  /* the bits of home under the dark top */
  function Why() {
    return h(CS.Section, { title: tx('home.whyPococash'), gap: '0', pad: false },
      h('div', null, [['shield-check', tx('home.registeredSec'), tx('home.secRegNo', { number: D.COMPANY.sec })], ['lock', tx('home.yourDataStaysPrivate'), tx('home.encryptedNeverSold')], ['receipt', tx('home.feesShownUpFront'), tx('home.youSeeTotalBeforeYou')]]
        .map(function (r) { return h(CS.ListRow, { key: r[1], icon: r[0], title: r[1], sub: r[2], trailing: 'none' }); })));
  }
  /* For you: the banner. The partner offers (CS.PartnerCard) and the ratings (CS.RatingSummary, CS.ReviewPost) are off Home (owner, 2026-12-22);
     the components stay in the library */
  function ForYou(p) { return h(CS.Section, { title: tx('home.forYou'), gap: 500 }, h(CS.Banner, { loading: p.loading })); }
  /* not approved: a web page of other loan offers, last on the page (owner, 2026-12-22) */
  function Offers() {
    // MOCK(T2): in the app onOpen calls the bridge, browser.open: the phone's own browser, once, the link unchanged
    return h('div', { className: 'cs-pad' }, h(CS.WebEmbed, { src: D.OFFERS_URL, title: tx('home.otherLoanOffers'), onOpen: function () { APP.toast(tx('home.opensYourBrowser')); } }));
  }
  /* "Your payments": only the payment card in one of its states, always with the same title (owner, 2026-12-23); the arrow opens the Pay tab's list */
  function Payments(p) {
    return h(CS.Section, { title: tx('home.yourPayments'), action: 'arrow-right', onAction: function () { APP.tab('repay'); } },
      p.loading ? h(CS.SkLoanCard, { state: 'due' }) : /approved|expired|hold/.test(p.user) ? h(LoanCard) : h(CS.LoanStatusCard, { state: 'none' }));
  }

  /* Home A (dashboard) — every state in Figma 125:8301 */
  function HomeA(p) {
    // MOCK(delay): the top's numbers and the loan card are a skeleton until B2 returns (logged out: nothing to load)
    var s = p.s, ready = APP.useLoad('home') || /guest|new/.test(s.user);
    var hd = headerFor(s), u = s.user;
    /* a "Questions about …" notice (Chat) is always first in the sheet (owner, 2026-12-23), then the payments, then the rest */
    var pay = h(Payments, { key: 'y', user: u, loading: !ready }), legalNote = h(CS.Legal, { key: 'l', text: D.legal }), forYou = h(ForYou, { key: 'f', loading: !ready }), sheet;
    var ask = function (text) { return h('div', { key: 'n', className: 'cs-pad' }, h(CS.Notice, { text: text, action: tx('home.chat'), onAction: function () { APP.go('chat'); } })); };
    if (u === 'guest' || u === 'new') sheet = [h(Why, { key: 'w' }), legalNote];   /* guest, new, review and declined: no payments card (owner, 2026-12-22) */
    else if (u === 'review') sheet = [ask(tx('home.questionsAboutYourApplicationChat')), forYou, legalNote];
    else if (u === 'declined') sheet = [ask(tx('home.questionsAboutThisDecisionChat')), forYou, h(Offers, { key: 'o' }), legalNote];
    else if (u === 'hold') sheet = [ask(tx('home.questionsAboutPauseChatOur')), pay, forYou, legalNote];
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
      return { label: r.final ? tx('home.final', { date: day(r.date) }) : tx('home.payment', { n: r.n, date: day(r.date) }), amount: P2(r.principal),
        parts: [[tx('common.interest'), P2(r.interest), P2(D.was(r.interest))], [tx('common.serviceFee'), P2(r.service), P2(D.was(r.service))]] };
    });
    return { size: 'tall', header: { title: tx('home.paymentSchedule') }, footer: { buttons: [{ label: tx('common.gotIt'), onClick: APP.close }] },
      body: h(CS.PaymentSchedule, { intro: tx('home.paymentsEvery15DaysThen', { n: term ? pl.n : 3, day: D.TERM_DAYS }),
        promo: tx('home.enjoy100WaiverFinalPayments'), rows: rows }) };   /* every term (8 payments 318:29368 shows it too) */
  });
  APP.sheets.verify = APP.sheet(function (p) {
    // MOCK(tune): A1 (purpose borrow) returns SEND_FAILED; Tune → Verification code fakes it
    var fail = window.CS_TUNE.otp === 'fail' && !APP._sent;
    return { header: { title: tx('common.verifyItsYou') }, footer: { buttons: [{ label: p.params.failed ? tx('common.tryAgain') : tx('home.getVerificationCode'), onClick: function () {
      if (fail) { APP._sent = true; APP.open('verify', Object.assign({}, p.params, { failed: true })); return; } APP.open('code', p.params); } }] },
      body: h(CS.Stack, { pad: true, gap: 600, style: { padding: 'var(--space-300) var(--cs-page-x) var(--space-600)' } },
        h(T, { t: 'paragraph-medium' }, tx('home.confirmYourLoanWellSend', { phone: D.phone })),
        /* SMS failed (318:29891): the notice, and the link still under it */
        p.params.failed ? h(CS.Notice, { tone: 'negative', text: tx('home.weCouldntSendCodeCheck') }) : null,
        h('button', { type: 'button', className: 'cs-t-label-small', style: { alignSelf: 'flex-start' }, onClick: function () { APP.go('phone-old'); } }, tx('common.useDifferentNumber'))) };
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
    return { header: { title: tx('home.enterCode') },
      body: h(CS.Stack, { gap: 600, style: { padding: 'var(--space-300) var(--cs-page-x) var(--space-800)' } },
        h(T, { t: 'paragraph-medium' }, tx('home.weSent', { phone: D.phone })),
        h(CS.OTP, { value: code, onChange: change, state: err ? 'error' : 'normal', autoFocus: true }),
        err ? h(T, { t: 'paragraph-small', style: { color: 'var(--content-negative)' } }, tx('common.incorrectCodePleaseTryAgain')) : null,
        h(T, { t: 'paragraph-xsmall', style: { color: 'var(--content-tertiary)' } }, sec ? tx('common.resendCode', { time: '0:' + String(sec).padStart(2, '0') }) : h('button', { type: 'button', className: 'cs-t-label-small', style: { color: 'var(--content-primary)' }, onClick: function () { left[1](59); APP.toast(tx('common.weSentNewCode')); } }, tx('home.resendCode')))) };
  });
  APP.sheets.amount = APP.sheet(function (p) {
    var max = p.params.max || Math.floor(D.credit.available / D.STEP) * D.STEP, a = R.useState(String(APP.S.order.amount)), val = a[0], n = +val.replace(/\D/g, '') || 0;
    // MOCK(C1): min, max and the chips come from C1 amount
    var range = n < D.MIN || n > max, odd = !range && n % D.STEP !== 0, bad = range || odd, chips = [5000, 10000, 20000].filter(function (x) { return x <= max; });
    var err = bad && val !== '';
    /* Figma's Amount field (318:28732): the amount in Mono/DisplayMedium with no box, typed into straight (AmountField's typed mode) */
    return { header: { title: tx('home.enterAmount') }, footer: { buttons: [{ label: tx('common.confirm'), disabled: bad, onClick: function () { APP.set({ order: Object.assign({}, APP.S.order, { amount: n }) }); APP.close(); } }] },
      body: h(CS.Stack, { gap: 600, style: { padding: 'var(--space-300) var(--cs-page-x) var(--space-600)' } },
        h(CS.AmountField, { label: tx('home.howMuchDoYouNeed'), value: val ? P(n) : '', placeholder: '₱0', autoFocus: true, error: err,
          onChange: function (x) { a[1](x.replace(/\D/g, '').replace(/^0+/, '').slice(0, 7)); },
          range: err && odd ? tx('home.useStepsLike', { step: P(D.STEP), amount: P(Math.floor(n / D.STEP) * D.STEP) }) : err ? tx('home.enterAmountFrom', { min: P(D.MIN), max: P(max) }) : tx('home.borrowSteps', { min: P(D.MIN), max: P(max), step: P(D.STEP) }) }),
        h('div', { className: 'cs-chips' }, chips.map(function (x) { return h(CS.Chip, { key: x, label: P(x), on: n === x, onClick: function () { a[1](String(x)); } }); }),
          h(CS.Chip, { label: tx('home.max'), on: n === max, onClick: function () { a[1](String(max)); } }))) };
  });

})();
