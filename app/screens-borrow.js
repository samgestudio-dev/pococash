/* @handoff reference (behaviour) · mock (data) — data from API C1, D1, E1, E2, F1, F2, F3, F4, G2, M2, P1, P2 */
/* CashSaya app — borrowing from Home A (Figma "Borrow"): the Borrow page (Home B's order page, owner 2026-11-18) → verify → code →
   submitting → submitted; the loan details while it is reviewed / sent / failed; the withdrawal method (e-wallet or bank, with the bank
   list). The ordering sheets live in screens-home.js. */
(function () {
  'use strict';
  var tx = window.CS_I18N.tx;   /* every text a person reads is a string: shared/strings/en.js, tl.js */
  var R = window.React, CS = window.CS, h = CS.h, T = CS.Text, D = window.CSD, APP = window.APP;
  var P = D.peso, P2 = D.peso2;
  function max() { return Math.max(D.MIN, Math.floor(D.credit.available / D.STEP) * D.STEP); }   /* always a whole step, so the slider's end and Max can be ordered */
  /* the order's withdrawal method and term (APP.S.order.method / .term, set on the Borrow page and the withdrawal method page). A method is
     { kind: 'wallet' | 'bank', name, no } (no = the digits); with none chosen yet it is D.wallet. */
  function payTo(m) {
    if (!m) return { name: D.wallet.name, long: D.wallet.name + ' · ' + D.wallet.number, short: D.wallet.name + ' ••• ' + D.wallet.number.slice(-4), last: D.wallet.number.slice(-4) };
    var last = m.no.slice(-4);
    return { name: m.name, long: m.name + ' · ' + (m.kind === 'bank' ? '' : '0' + m.no.slice(0, 3) + ' ') + '••• ' + last, short: m.name + ' ••• ' + last, last: last };
  }
  APP.payTo = payTo;   /* Account's "Where we send your loan" */
  function termText(amount, term) {   /* the chosen term chip (D.TERMS: "3 payments" …), its length in days and its plan */
    var pl = D.planFor(amount, term || 0);
    return { label: D.TERMS[term || 0], n: D.TERM_DAYS, plan: pl };
  }
  /* the order just sent, kept for the loan details after borrow-done reloads the app */
  // MOCK(G2): production reads the pending loan (term, account) from G2 / B2; the demo keeps the order in sessionStorage
  var KEEP = 'pococash.order';
  function sent() {
    var s = {}, o = APP.S.order || {}; try { s = JSON.parse(sessionStorage.getItem(KEEP) || 'null') || {}; } catch (e) {}
    return { term: o.term != null ? o.term : (s.term || 0), method: o.method || s.method || null };
  }
  /* the loan just applied for shows the amount that was ordered (Home's loan card, Loan details), not data.js's ₱10,000 */
  // MOCK(G2): the server returns the pending loan with its amount
  (function () { var k = null; try { k = JSON.parse(sessionStorage.getItem(KEEP) || 'null'); } catch (e) {}
    if (D.pending && k && k.amount) { D.pending.amount = k.amount; D.pending.plan = D.plan(k.amount); }
    if (D.pending && /sending/.test(D.pending.state) && k && k.method) D.pending.method = payTo(k.method).short;
    /* the account added while applying is still there after a reload (Tune); an address that sets the account state (Dev Mode) starts clean */
    if (k && k.method && !D.payoutUnsupported && !new URLSearchParams(location.search).has('user')) APP.S.order.method = k.method; })();
  /* the transfer failed and the method was changed (owner 2026-11-20): the loan becomes "sending again" to the new account — Home's card,
     Loan details and the history row follow at once, and Tune → Loan keeps it on a reload */
  // MOCK(F4): production re-reads the pending loan (G2) after F4; the demo changes the sample in place and writes Tune
  function resend(m) {
    var to = payTo(m); if (!D.pending) return;
    D.pending.state = 'resending'; D.pending.method = to.short;
    D.history.forEach(function (x) { if (x.id === 'current') { x.state = 'disbursing'; x.method = to.long; } });
    try { var t = JSON.parse(localStorage.getItem('pococash.app.tune') || '{}'); t.loan = 'resending'; localStorage.setItem('pococash.app.tune', JSON.stringify(t)); } catch (e) {}
    try { var q = new URLSearchParams(location.search); if (q.get('loan')) { q.set('loan', 'resending'); history.replaceState(history.state, '', location.pathname + '?' + q.toString()); } } catch (e) {}
    if (window.CS_TUNE) window.CS_TUNE.loan = 'resending';
    APP.set({ loan: 'resending' });
  }

  /* Borrow (owner, 2026-11-18: Home B's order page becomes its own page; it replaces "amount" + "Review your loan") — Figma Borrow ·
     order 318:27852 (Dark 318:30644) · 6 payments 318:28025 · 8 payments 318:28190 · temporary credit 318:28355 · agreement nudge
     318:28522. The dark top (back bar, amount, slider, terms) stays put and the sheet rises over it (CS.HomeStage); no tabs. Its sheets
     (screens-home.js): amount 318:28689, schedule 318:29103, verify 318:29705, code 318:30085; then submitting → submitted. */
  APP.screens.borrow = function Borrow(p) {
    // MOCK(delay): the dates and amounts of the order and the account are a skeleton until D1 and F2 return (the top is real: Home has its numbers)
    var ready = APP.useLoad('borrow');
    var o = p.s.order, term = o.term || 0, to = payTo(o.method);
    /* the amount while the slider is dragged lives here, so a drag re-draws only this page (not the whole app); it is written to the app
       (APP.S.order.amount, which the amount sheet reads) when the finger lifts. When the app's amount changes (the amount sheet), this
       page takes it. */
    var lv = R.useState({ v: o.amount, from: o.amount }), live = lv[0];
    if (live.from !== o.amount) { live = { v: o.amount, from: o.amount }; lv[1](live); }
    // MOCK(D1): the order rows come from a D1 quote, re-quoted when the slider is released or the term changes
    var mx = max(), amount = Math.min(live.v, mx), pl = D.planFor(amount, term);
    /* the same rows for every term (owner, 2026-11-21: no Daily fee, no "Every 15 days"; 2026-12-23: no final payment, no total line: the top
       and the button show the amount, the schedule what each payment costs) */
    var rows = ready ? [[tx('common.loanTerm'), tx.n('common.days', D.TERM_DAYS)], [tx('common.firstPayment'), D.date(pl.first)]] : [[tx('common.loanTerm')], [tx('common.firstPayment')]];
    var set = function (x) { APP.set({ order: Object.assign({}, o, x) }); };
    /* the saved account no longer works (Figma 566:31069 / 566:31408) until a new one is chosen on Withdrawal method: no order — Get opens
       the sheet that says so again (566:31220 / 566:31553) */
    var bad = D.payoutUnsupported && !o.method;
    var confirm = function () { if (bad) { APP.open('payout'); return; } if (!o.agreed) { set({ nudge: true }); return; } APP.open('verify', { amount: amount, term: term }); };
    return h(CS.Page, { bg: 'brand', className: 'cs-home', still: true, scrollStyle: { overflow: 'hidden' },   /* the brand top (owner 2026-11-21) */
      bottom: h(CS.BottomBar, { confirm: true, buttons: [{ label: tx('borrow.get', { amount: P(amount) }), disabled: !ready, onClick: confirm }] },
        h(CS.Consent, { on: o.agreed, onChange: function (v) { set({ agreed: v, nudge: false }); } },
          tx('borrow.iveReadAgree', {
          agreement: h('a', { className: 'cs-link', onClick: function (e) { e.stopPropagation(); APP.go('legal', { doc: 'agreement' }); } }, tx('common.loanAgreement')),
          disclosure: h('a', { className: 'cs-link', onClick: function (e) { e.stopPropagation(); APP.go('legal', { doc: 'disclosure' }); } }, tx('common.loanDisclosureStatement')) })),
        o.nudge ? h(T, { t: 'paragraph-xsmall', style: { color: 'var(--content-negative)' } }, tx('borrow.pleaseTickBoxAgreeFirst')) : null) },
      h(CS.HomeStage, { header: h(CS.HomeOrderHeader, { bar: 'back', title: tx('common.borrow'), onBack: APP.back, amount: amount, min: D.MIN, max: mx, step: D.STEP,
          onAmount: function (v) { lv[1](function (s) { return { v: v, from: s.from }; }); },
          onAmountEnd: function (v) { if (v !== APP.S.order.amount) APP.set(function (s) { return { order: Object.assign({}, s.order, { amount: v }) }; }); }, onEdit: function () { APP.open('amount', { max: mx }); }, terms: D.TERMS, term: term, onTerm: function (i) { set({ term: i }); }, label: tx('common.disbursementAmount') }),   /* no meta line under the terms: Figma's header is 324 */
        foot: h(CS.Rise, { i: 3 }, h(CS.Legal, { text: D.legal })) }, h('div', { className: 'cs-stack cs-gap-800' },
        /* the order details first, the promo box under them, then where the money goes (owner, 2026-12-23; "Send money to" used to be first) */
        h(CS.Rise, { i: 0 }, h(CS.OrderDetails, { rows: rows, total: false, onSchedule: function () { APP.open('schedule', { amount: amount, term: term }); } })),
        /* Figma Perks · Promo ticker 561:31374 (owner, 2026-11-21): the bigger next loan first, then the waiver, in one fixed-height box, for every term */
        h(CS.Rise, { i: 1 }, h(CS.PromoTicker, { items: [{ icon: 'hand-coins', text: tx('borrow.payTimeBorrowBiggerAmount') },
          { text: tx('borrow.settleEarlyWeWaive100') }] })),
        h(CS.Band),
        h(CS.Rise, { i: 2 }, h(CS.Section, { title: tx('borrow.sendMoney'), pad: false, gap: ready && bad ? 500 : 0 },   /* 12 under the title, like Order details: the row brings its own 12, the notice doesn't */
          !ready ? h(CS.SkListRow, { icon: 'wallet', sub: tx('borrow.tapChangeWhereWeSend') }) : null,
          ready && bad ? h('div', { className: 'cs-pad' }, h(CS.Notice, { tone: 'negative', text: tx('borrow.weCantSendMoneyYour') })) : null,
          !ready ? null : bad ? h(CS.ListRow, { icon: 'wallet', title: tx('borrow.chooseWhereWeSendYour'), sub: tx('borrow.tapChooseEWalletBank'), onClick: function () { APP.go('borrow-method'); } })
            : h(CS.ListRow, { icon: o.method && o.method.kind === 'bank' ? 'landmark' : 'wallet', logo: CS.logoFor(to.name), title: to.long, sub: tx('borrow.tapChangeWhereWeSend'), onClick: function () { APP.go('borrow-method'); } }))))));
  };
  APP.screens.borrow.morph = true;   // Home → Borrow and back: the tops crossfade and the white sheet moves to its place, no page turn (CS.Pages, owner 2026-12-22)
  /* Submitting (46:2132) → submitted (46:2188) — the Borrow page's ordering ends here */
  APP.screens['borrow-submitting'] = function Submitting(p) {
    var amt = p.params.amount || APP.S.order.amount, f = R.useState(1), filled = f[0];
    var term = p.params.term != null ? p.params.term : (APP.S.order.term || 0), tt = termText(amt, term), to = payTo(APP.S.order.method);
    // MOCK(delay): fixed steps; production follows E1 (amount, account and ETA from its response)
    R.useEffect(function () { var t1 = setTimeout(function () { f[1](2); }, 700), t2 = setTimeout(function () { f[1](4); }, 1500), t3 = setTimeout(function () { APP.reset('borrow-done', { amount: amt, term: term, auto: p.params.auto }); }, 2100);
      return function () { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); }; }, []);
    return h(CS.Page, { bg: 'promo', top: h(CS.NavBar, { title: tx('common.borrow'), onBack: false }) },
      h('div', { className: 'cs-pinbottom' },   /* the card keeps its distance to the bottom (owner, 2026-11-20) */
        h(CS.Art, { name: 'submitting', style: { width: '100%', maxWidth: '20rem', margin: '0 auto', aspectRatio: '1' } }),
        h(CS.SubmittingCard, { title: tx('borrow.submittingYourLoanRequest'), rows: [['banknote', tx('borrow.to', { amount: P(amt), account: to.short })], ['calendar', tx('borrow.payEvery15Days', { payments: tt.label })]], filled: filled, note: tx('borrow.pleaseKeepAppOpen') })));
  };
  /* Home by itself after 5 seconds, counted down in the button (owner, 2026-12-28). It waits while something is open over the page (the rating pop-up, Contact us)
     or another app is in front, and starts again from 5. auto: the person has just ordered; an address that opens this page or Submitting (Dev Mode) has none, so the page stays */
  var HOME_IN = 5;
  APP.screens['borrow-done'] = function Done(p) {
    var over = p.s.stack[p.s.stack.length - 1], waits = !p.params.auto || !!p.s.sheet || !over || over.name !== 'borrow-done', left = R.useState(HOME_IN), sec = left[0];
    R.useEffect(function () {
      left[1](HOME_IN); if (waits) return;
      var t = setInterval(function () { if (!document.hidden) left[1](function (x) { return x - 1; }); }, 1000);
      return function () { clearInterval(t); };
    }, [waits]);
    R.useEffect(function () { if (sec === 0) done(); }, [sec]);
    var amt = p.params.amount || APP.S.order.amount || 10000, term = p.params.term != null ? p.params.term : (APP.S.order.term || 0), to = payTo(APP.S.order.method), first = D.planFor(amt, term).rows[0], fb = R.useState(null);
    // MOCK(tune): saves the loan state into Tune and reloads; production refreshes B2 and asks the question only if P1 rating.askAfterBorrow
    function done() { APP.set({ loan: 'sending' }); try { sessionStorage.setItem(KEEP, JSON.stringify({ amount: amt, term: term, method: APP.S.order.method || null })); } catch (e) {} try { var t = JSON.parse(localStorage.getItem('pococash.app.tune') || '{}'); t.loan = 'sending'; localStorage.setItem('pococash.app.tune', JSON.stringify(t)); } catch (e) {} var q = new URLSearchParams(location.search); q.delete('page'); q.delete('params'); q.set('tab', 'home'); q.set('loan', 'sending'); location.replace(location.pathname + '?' + q.toString()); }
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.borrow'), onBack: false }), bottom: h(CS.BottomBar, { buttons: [{ label: sec > 0 ? tx('borrow.doneIn', { n: sec }) : tx('common.done'), onClick: done, style: { fontVariantNumeric: 'tabular-nums' } }] }) },
      h('div', { className: 'cs-center' }, h(CS.Result, { art: 'request-sent', title: tx('borrow.yourLoanRequest'), body: tx('borrow.wellReviewSendYourMoney'),
          rows: [[tx('borrow.amount'), P2(amt)], [tx('borrow.sendTo'), to.short], [tx('common.firstPayment'), P2(first.amount) + ' · ' + D.short(first.date)]] },
        h(CS.Feedback, { question: tx('borrow.enjoyingPococash'), answered: fb[0], onAnswer: function (a) { fb[1](a); APP.open(a === 'yes' ? 'rating-good' : 'rating-bad'); } }))));
  };
  /* the code sheet's success goes to submitting */
  APP.submit = function (o) { APP.go('borrow-submitting', Object.assign({ auto: true }, o)); };

  /* Loan details while it is sent / sent again / failed (46:2215 · failed 46:2305 · sending again 185:4770) */
  APP.screens.loan = function Loan(p) {
    if (D.loanById(p.params.id)) return h(APP.screens['loan-record'] || function () { return null; }, p);
    return h(PendingLoan, p);
  };
  function PendingLoan(p) {
    // MOCK(delay): the status card, the tracker and the detail values are a skeleton until G2 returns
    var ready = APP.useLoad('loan');
    var pend = D.pending || { state: 'sending', amount: 10000, plan: D.plan(10000), method: 'GCash ••• 4057' };
    var st = pend.state, failed = st === 'failed', again = st === 'resending', o = sent(), tt = termText(pend.amount, o.term), to = payTo(o.method);
    /* loading (owner 2026-11-21): the status card (title real, badge pill, amount, meta) and the tracker as bars; Details' labels real, values bars;
       "While you wait" real; the bottom button waits for the state */
    if (!ready) return h(CS.Page, { top: h(CS.NavBar, { title: tx('borrow.loanDetails'), onBack: APP.back }) },
      h(CS.Stack, { gap: 800, style: { padding: 'var(--space-600) 0 var(--space-800)' } },
        h(CS.Placeholders, { className: 'cs-stack cs-gap-800' }, h('div', { className: 'cs-pad' }, h(CS.SkLoanCard, { state: 'review' })), h('div', { className: 'cs-pad' }, h(CS.SkTracker))),
        h(CS.Section, { title: tx('common.details') }, h(CS.KVs, null, h(CS.SkKV, { k: tx('common.firstPayment'), w: 'var(--space-2400)' }), h(CS.SkKV, { k: tx('common.loanTerm'), w: 'var(--space-3200)' }), h(CS.SkKV, { k: tx('common.loanDate'), w: 'var(--space-2400)' }), h(CS.SkKV, { k: tx('borrow.sendTo'), w: 'var(--space-2800)' }))),
        h(CS.Section, { title: tx('borrow.whileYouWait') }, h(CS.Banner))));
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('borrow.loanDetails'), onBack: APP.back }),
      bottom: failed ? h(CS.BottomBar, { buttons: [{ label: tx('borrow.changeWithdrawalMethod'), onClick: function () { APP.go('borrow-method', { fix: true }); } }] }) : null },
      /* "Details" and "While you wait" are Section headers (36 tall, list 8 under them), as in Figma 46:2215 */
      h(CS.Stack, { gap: 800, style: { padding: 'var(--space-600) 0 var(--space-800)' } },
        h('div', { className: 'cs-pad' }, h(CS.LoanStatusCard, { state: 'review', badge: failed ? [tx('borrow.notSent'), 'negative'] : [tx('common.sending'), 'accent'], amount: P2(pend.amount), meta: failed ? tx('borrow.applied', { date: D.date(D.today) }) : tx('borrow.to2', { account: pend.method }) })),
        h('div', { className: 'cs-pad' }, h(CS.Tracker, failed ? { title: tx('common.weCouldntSendYourMoney'), sub: tx('borrow.changeYourWithdrawalMethodTry'), tone: 'negative', filled: 3, steps: tx('borrow.submittedReviewedSendingFailed') }
          : again ? { title: tx('borrow.sendingYourMoneyAgain'), sub: tx('borrow.usuallyWithin2Hours', { account: pend.method }), filled: 2, of: 3, steps: tx('borrow.submittedReviewedSendingAgain') }
          : { title: tx('borrow.sendingYourMoney'), sub: tx('borrow.usuallyWithin2Hours', { account: pend.method }), filled: 2, of: 3, steps: tx('borrow.submittedSendingDone') })),
        h(CS.Section, { title: tx('common.details') }, h(CS.KVs, null,
          h(CS.KV, { k: tx('common.firstPayment'), v: D.date(tt.plan.first) }), h(CS.KV, { k: tx('common.loanTerm'), v: tx('borrow.days', { n: tt.n, payments: tt.label }) }), h(CS.KV, { k: tx('common.loanDate'), v: D.date(D.today) }), h(CS.KV, { k: tx('borrow.sendTo'), v: failed ? to.short : pend.method }))),
        failed ? null : h(CS.Section, { title: tx('borrow.whileYouWait') }, h(CS.Banner))));
  }

  /* Withdrawal method (e-wallet 46:2409 · error 78:7194 · bank 46:2570 · bank list sheet 46:2648 · no results 78:7294) */
  /* every e-wallet and bank (owner, 2026-11-18: the full lists, Figma Borrow · method · wallet / Borrow · sheet · banks) */
  // MOCK(F1): wallets (with notes) and banks come from F1 with logoUrl; the bundled logos stay as a fallback
  var WALLETS;
  tx.each(function () { WALLETS = [['Maya'], ['GCash'], ['Coins.ph', tx('borrow.supportsLoansUp', { amount: '₱50,000' })], ['GrabPay'], ['ShopeePay'], ['Omnipay']]; });
  var BANKS = ['AllBank', 'Asia United Bank', 'Bangko Mabuhay', 'Bank of Commerce', 'BDO Unibank', 'BPI', 'BPI BanKo', 'Cebuana Lhuillier Bank', 'Chinabank', 'Chinabank Savings', 'Chinatrust Bank', 'DCPAY Philippines', 'Dungganon Bank', 'EastWest Bank', 'EastWest Rural Bank', 'Equicom Savings Bank', 'GoTyme Bank', 'HSBC', 'ING Bank', 'ISLA Bank', 'Landbank', 'Malayan Bank', 'Maybank', 'Metrobank', 'Netbank', 'One Network Bank', 'OwnBank', 'Partner Rural Bank', 'PBCOM', 'Philippine Business Bank', 'Philippine Veterans Bank', 'Philtrust Bank', 'PNB', 'PNB Savings Bank', 'PSBank', 'Quezon Capital Rural Bank', 'RCBC', 'Security Bank', 'Sterling Bank', 'Sun Savings Bank', 'UnionBank', 'Wealth Bank', 'Yuanta Savings Bank'];
  /* the account form (e-wallet or bank), shared by applying's last step (kyc-account, screens-apply.js) and Withdrawal method, which changes it later
     (owner, 2026-12-22: the account is added while applying). m0 = the account it opens on, blank = start with no number.
     Returns { body, check } — check() gives the account, or null and shows the errors. Both ask for an "Account number" (owner, 2026-12-22): a bank's is 8–16 digits, an e-wallet's is its
     mobile number, with the person's own filled in (field list 028) */
  APP.useMethodForm = function (m0, blank) {
    var bank0 = m0 && m0.kind === 'bank', wallet0 = m0 && !bank0;
    var sg = R.useState(bank0 ? 1 : 0), seg = sg[0], w = R.useState(wallet0 ? m0.name : 'GCash'), wallet = w[0], n = R.useState(wallet0 ? '0' + m0.no : (blank ? '' : '09171234057')), num = n[0],
      b = R.useState(APP._bank || (bank0 ? m0.name : '')), acct = R.useState(bank0 ? m0.no : ''), err = R.useState(false), root = R.useRef(null), miss = R.useState(0);
    APP._setBank = b[1];
    R.useEffect(function () { CS.preloadLogos(BANKS); }, []);   /* the bank list opens without decoding its logos mid-slide */
    R.useEffect(function () { if (miss[0]) CS.toFirstError(root.current); }, [miss[0]]);   /* the number sits under the list: a wrong one scrolls into view */
    var no = num.replace(/^0/, ''), badNum = !/^9\d{9}$/.test(no), badAcct = !/^\d{8,16}$/.test(acct[0]);
    function check() {
      if (seg === 0 ? badNum : (!b[0] || badAcct)) { err[1](true); miss[1](function (x) { return x + 1; }); return null; }
      return seg === 0 ? { kind: 'wallet', name: wallet, no: no } : { kind: 'bank', name: b[0], no: acct[0] };
    }
    var body = h('div', { ref: root, className: 'cs-stack cs-gap-800', style: { padding: 'var(--space-600) 0 var(--space-800)' } },
        h(CS.PageHead, { title: tx('borrow.whereShouldWeSendYour'), sub: tx('borrow.yourLoanWillBeSent'), gap: 600 }, h('div', null, h(CS.Segmented, { items: [tx('common.eWallet'), tx('borrow.onlineBank')], on: seg, onChange: function (i) { sg[1](i); err[1](false); } }))),
        seg === 0 ? h('div', null, WALLETS.map(function (x) { return h(CS.ListRow, { key: x[0], icon: 'wallet', logo: CS.logoFor(x[0]), title: x[0], sub: x[1], trailing: 'radio', divider: true, on: wallet === x[0], onClick: function () { w[1](x[0]); } }); })) : null,
        h('div', { className: 'cs-pad cs-stack cs-gap-600' }, seg === 0
          ? h(CS.TextField, { label: tx('common.accountNumber'), placeholder: tx('borrow.eG09171234567'), value: num, inputMode: 'numeric', onChange: function (x) { n[1](APP.mobile(x)); err[1](false); },
              error: err[0] && badNum, helper: err[0] && badNum ? tx('borrow.enterMobileNumberYourAccount', { wallet: wallet }) : tx('borrow.useMobileNumberLinkedYour', { wallet: wallet }) })
          : [h(CS.TextField, { key: 'b', label: tx('borrow.bankName'), value: b[0], placeholder: tx('common.select'), onClick: function () { APP.open('banks'); }, trailing: h(CS.Icon, { name: 'chevron-down', size: 20 }), error: err[0] && !b[0], helper: err[0] && !b[0] ? tx('borrow.chooseYourBank') : null }),
            h(CS.TextField, { key: 'a', label: tx('common.accountNumber'), value: acct[0], placeholder: '8–16 digits', inputMode: 'numeric', onChange: function (x) { acct[1](x.replace(/\D/g, '').slice(0, 16)); err[1](false); }, error: err[0] && badAcct, helper: err[0] && badAcct ? tx('borrow.enterYourAccountNumber8') : null })]));
    return { body: body, check: check };
  };
  /* keeps the account for this visit: the Borrow page, submitting, submitted and loan details read APP.S.order.method */
  // MOCK(F3): production saves the account with F3; the demo keeps it in the order and in sessionStorage
  APP.saveMethod = function (m) {
    APP.set(function (s) { return { order: Object.assign({}, s.order, { method: m }) }; });
    try { var k = JSON.parse(sessionStorage.getItem(KEEP) || 'null') || {}; k.method = m; sessionStorage.setItem(KEEP, JSON.stringify(k)); } catch (e) {}
  };
  /* the face check passed: the account is saved and its feedback page takes the place of the form, the guide and the camera (method-selfie, screens-apply.js) */
  APP.keepMethod = function (m, fix) {
    // MOCK(F3, F4): F3 saves the account; opened with fix (the transfer failed), production also sends the loan again with F4
    APP.saveMethod(m); if (fix) resend(m);
    APP.set(function (s) { var i = s.stack.map(function (e) { return e.name; }).lastIndexOf('borrow-method'); return { stack: s.stack.slice(0, Math.max(0, i)), sheet: null }; });
    APP.go('method-done', { method: m, fix: fix });
  };
  /* A changed account's feedback page (owner, 2026-12-23): the new account, and after a failed transfer what is being sent again. Done goes back to the page that opened the form */
  APP.screens['method-done'] = function MethodDone(p) {
    var fix = p.params.fix, to = [tx('borrow.sendTo'), payTo(p.params.method || APP.S.order.method).short];
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.whereWeSendYourLoan'), onBack: false }), bottom: h(CS.BottomBar, { buttons: [{ label: tx('common.done'), onClick: APP.back }] }) },
      h('div', { className: 'cs-center' }, h(CS.Result, { art: 'caught-up', title: tx('borrow.yourAccountChanged'),
        body: fix ? tx('borrow.wereSendingYourMoneyAgain') : tx('borrow.wellSendYourNextLoan'), rows: fix && D.pending ? [[tx('borrow.amount'), P2(D.pending.amount)], to] : [to] })));
  };
  APP.screens['borrow-method'] = function Method(p) {
    /* opens on the account saved so far (APP.S.order.method, or the loan's after a failed transfer) */
    var f = APP.useMethodForm(p.params.fix ? sent().method : APP.S.order.method, D.payoutUnsupported && !p.params.fix);
    /* a changed account is read back (Edit goes back to the form as it was), then the person takes a selfie; only a passed face check saves it (owner, 2026-12-22) */
    function save() {
      var m = f.check(), done; if (!m) return;
      APP.open('account-check', { method: m, onConfirm: function () { if (done) return; done = true; APP.go('method-selfie-guide', { method: m, fix: p.params.fix }); } });   /* once: a double tap must not open two pages */
    }
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.whereWeSendYourLoan'), onBack: APP.back }), bottom: h(CS.BottomBar, { buttons: [{ label: tx('borrow.save'), onClick: save }] }) }, f.body);
  };
  APP.sheets['account-check'] = APP.sheet(function (p) {
    var m = p.params.method || {};
    return { header: { title: tx('borrow.thisAccountCorrect') },
      footer: { buttons: [{ label: tx('common.confirm'), onClick: p.params.onConfirm || APP.close }, { label: tx('borrow.edit'), variant: 'secondary', onClick: APP.close }] },
      body: h(CS.Stack, { pad: true, gap: 600, style: { padding: 'var(--space-300) var(--cs-page-x) var(--space-600)' } },
        h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, tx('borrow.yourLoanWillBeSent2')),
        h(CS.AccountCheck, { name: m.name, kind: m.kind, number: m.kind === 'bank' ? m.no : '0' + String(m.no).replace(/^0/, '') })) };
  });
  /* the saved account no longer works (566:31220 / 566:31553): say it again and send them to change it */
  APP.sheets.payout = APP.sheet(function () {
    return { header: { title: tx('borrow.chooseNewAccountFirst') },
      footer: { buttons: [{ label: tx('common.changeAccount'), onClick: function () { APP.close(); APP.go('borrow-method'); } }, { label: tx('common.notNow'), variant: 'secondary', onClick: APP.close }] },
      body: h('div', { className: 'cs-pad', style: { padding: 'var(--space-300) var(--cs-page-x) var(--space-600)' } }, h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, tx('borrow.weCantSendYourLoan'))) };
  });
  /* the bank list draws its first screen (12 rows) while it slides up and the rest once it is up (owner, 2026-11-18: 43 rows at once
     dropped frames on a phone); a search always looks through all of them */
  var FIRST = 12;
  APP.sheets.banks = APP.sheet(function () {
    var q = R.useState(''), s = q[0].trim().toLowerCase(), all = R.useState(false), last = '';
    R.useEffect(function () { var t = setTimeout(function () { all[1](true); }, CS.MT.SHEET_IN.duration * 1000 + 50); return function () { clearTimeout(t); }; }, []);
    var list = BANKS.filter(function (x) { return x.toLowerCase().indexOf(s) >= 0; });
    if (!all[0] && !s) list = list.slice(0, FIRST);
    return { size: 'full', header: { title: tx('borrow.chooseYourBank2') },   /* fixed height while searching (Figma 46:2648 / no results 78:7294) */
      body: h('div', { style: { paddingBottom: 'var(--space-600)' } },
        h('div', { className: 'cs-sheet__search' }, h(CS.SearchField, { value: q[0], placeholder: tx('borrow.searchBankName'), onChange: q[1] })),
        /* Figma 46:2674: letters and rows 8 apart (a letter is 16 high, no padding) */
        list.length ? h(CS.Stack, { gap: 300 }, list.map(function (x) { var L = x[0], head = L !== last; last = L; return h(R.Fragment, { key: x }, head ? h(CS.LetterHeader, { letter: L }) : null,
          h(CS.ListRow, { icon: 'landmark', logo: CS.logoFor(x), title: x, trailing: 'radio', on: APP._bank === x, onClick: function () { APP._bank = x; APP._setBank && APP._setBank(x); APP.close(); } })); }))
          : h('div', { style: { paddingTop: 'var(--space-1600)' } }, h(CS.EmptyState, { art: 'no-banks', title: tx('borrow.noMatchingBanksFound'), body: tx('borrow.checkSpellingBanksThatMatch') }))) };
  });
})();
