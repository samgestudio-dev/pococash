/* @handoff mock — replaced by API B1, B2, C1, D1, E2, F2, G1, G2, G4, H1, L1, L2, M1, M2, Q1 (numbers are illustrative) */
/* CashSaya app — one set of numbers (owner's rule, as in PeraSure): every amount and date that matters comes from here, never typed into a
   screen. The loan model (owner): every loan is 180 days (owner, 2026-11-21; was 91): paid every 15 days (3, 6 or 8 payments) plus a small final payment
   on day 180; settling early waives the final payment's interest & fees. Sample: ₱10,000 → 3 × ₱3,680 + ₱160 = ₱11,200 (Figma, Borrow · order).
   The account and loan states come from Tune (app/index.html); this file turns them into numbers and words. */
(function () {
  'use strict';
  var D = window.CSD = {};
  var T = window.CS_TUNE || {};
  /* today in the demo, and the calendar helpers */
  var TODAY = new Date(2026, 10, 12);
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  D.today = TODAY;
  D.add = function (d, days) { var x = new Date(d); x.setDate(x.getDate() + days); return x; };
  D.date = function (d, year) { return MON[d.getMonth()] + ' ' + d.getDate() + (year === false ? '' : ', ' + d.getFullYear()); };
  D.short = function (d) { return MON[d.getMonth()] + ' ' + d.getDate(); };
  D.peso = function (n, o) { return window.CS.peso(n, o); };
  D.peso2 = function (n) { return window.CS.peso(n, { dec: 2 }); };

  /* the loan model: total = principal × 1.12; the final payment is 1.6 % of the principal; the three regular payments share the rest.
     Each payment's breakdown (owner's Figma, 2026-11-18; sample numbers — it is a demo): a regular payment is 33 % of the principal plus
     interest (3 %) and the service fee (the rest); the final payment is the principal left (1 %) plus its interest (80 % of the rest) and fee.
     ₱10,000 → 3 × (3,300 + 300 + 80) + (100 + 48 + 12) = ₱11,200. `was` = the price before the discount (sample: 25 % more). */
  // MOCK(D1): rate, final share and term are illustrative; C1 terms + the D1 quote own them, never the phone
  D.TERM_DAYS = 180; D.EVERY = 15; D.RATE = 0.12; D.FINAL = 0.016;
  var r2 = function (x) { return Math.round(x * 100) / 100; };
  // MOCK(D1): the price before the discount is D1 interestWas / serviceFeeWas
  D.was = function (x) { return r2(x * 1.25); };
  // MOCK(D1): the server builds the schedule (D1 payments for a quote; H1 / G2 for a loan already taken)
  D.plan = function (principal, start) {
    start = start || TODAY;
    var total = r2(principal * (1 + D.RATE)), fin = r2(principal * D.FINAL);
    var each = r2((total - fin) / 3), fee = total - principal, p = r2(principal * 0.33), interest = r2(principal * 0.03);
    var rows = [1, 2, 3].map(function (i) {
      return { n: i, date: D.add(start, D.EVERY * i), amount: each, principal: p, interest: interest, service: r2(each - p - interest) };
    });
    var fp = r2(principal - 3 * p), fi = r2((fin - fp) * 0.8);
    rows.push({ n: 4, final: true, date: D.add(start, D.TERM_DAYS), amount: fin, principal: fp, interest: fi, service: r2(fin - fp - fi) });
    return { principal: principal, total: total, each: each, final: fin, fee: fee, daily: r2(fee / D.TERM_DAYS), rows: rows, first: rows[0].date, last: rows[3].date };
  };

  /* the Borrow page's term chips (Figma 318:28025 / 318:28190, were Home B's — the design is still open on terms): 3 payments + final (the model above), 6 payments
     + final (total × 1.12), 8 payments + final (total × 1.16); every term is 180 days */
  D.TERMS = ['3 payments', '6 payments', '8 payments'];
  // MOCK(D1): per-term quote = D1 with termId (terms still open: API.md Part 4)
  D.planFor = function (principal, term) {
    if (!term) return D.plan(principal);
    /* every term ends on day D.TERM_DAYS with a small final payment, like the 3-payment plan (owner, 2026-11-21: all terms 180 days) */
    var n = term === 1 ? 6 : 8, rate = term === 1 ? 0.12 : 0.16, total = r2(principal * (1 + rate)), fin = r2(principal * D.FINAL), each = r2((total - fin) / n);
    var pp = r2(principal * 0.99 / n), pi = r2((each - pp) * 0.8);   /* each payment: an equal share of 99 % of the principal + interest (80 %) + fee */
    var rows = []; for (var i = 1; i <= n; i++) rows.push({ n: i, date: D.add(TODAY, D.EVERY * i), amount: each, principal: pp, interest: pi, service: r2(each - pp - pi) });
    var fp = r2(principal - n * pp), fi = r2((fin - fp) * 0.8);
    rows.push({ n: n + 1, final: true, date: D.add(TODAY, D.TERM_DAYS), amount: fin, principal: fp, interest: fi, service: r2(fin - fp - fi) });
    return { principal: principal, total: total, each: each, final: fin, n: n, days: D.TERM_DAYS, fee: r2(total - principal), daily: r2((total - principal) / D.TERM_DAYS), rows: rows, first: rows[0].date, last: rows[n].date };
  };

  // MOCK(tune): which loans are open comes from B2 / H1 / G1, not Tune → Loan
  var loanState = T.loan || 'none';
  /* open loans being paid (共债, owner 2026-11-18: at most 2 in the demo). Each: [id, principal, taken how many days ago, overdue].
     A loan taken 18 days ago has its first payment 3 days late; 10 days ago → due in 5 days; 3 days ago → due in 12 days. */
  D.MAX_LOANS = 2;
  var OPEN = { active: [['current', 5000, 3, false]], today: [['current', 5000, 0, false]], overdue: [['current', 5000, 18, true]],
    two: [['current', 5000, 3, false], ['current2', 3000, 10, false]],
    'two-overdue': [['current', 5000, 18, true], ['current2', 3000, 10, false]] }[loanState] || [];
  D.loans = OPEN.map(function (x) {
    var start = D.add(TODAY, -x[2]), pl = D.plan(x[1], start), next = pl.rows[0], overdue = x[3];
    // MOCK(H1): lateFee, daysLate, daysLeft and dueNow come from H1 / G2 (the server applies the grace days and the daily fee)
    var late = overdue ? Math.round(next.amount * 0.025 * 100) / 100 : 0;
    // MOCK(H1, tune "discount"): a coupon off the next payment and a waived late fee come from H1 (coupon, lateFeeWas); the server applies them
    var coupon = T.discount === 'coupon' || T.discount === 'waiver' ? 25 : 0, was = T.discount === 'waiver' && late ? late : 0; if (was) late = 0;
    return { id: x[0], state: overdue ? 'overdue' : 'active', principal: x[1], plan: pl, start: start, next: next, paid: 0, overdue: overdue, lateFee: late, lateFeeWas: was, coupon: coupon,
      canCancel: TODAY - start < 864e5,   /* MOCK(G2): a loan can be cancelled only within 24 hours of the order (owner 2026-11-21) */
      dueNow: next.amount + late - coupon, daysLate: overdue ? Math.round((TODAY - next.date) / 864e5) : 0, daysLeft: Math.round((next.date - TODAY) / 864e5), method: 'GCash · 0917 ••• 4057' };
  });
  D.anyOverdue = D.loans.some(function (l) { return l.overdue; });
  /* the one payment Home shows (owner, 2026-11-18): the one due soonest; if any is overdue, the one most days late */
  D.loan = D.loans.slice().sort(function (a, b) { return D.anyOverdue ? b.daysLate - a.daysLate : a.next.date - b.next.date; })[0] || null;
  D.loanById = function (id) { return D.loans.filter(function (l) { return l.id === id; })[0] || null; };
  /* can a new loan be ordered: fewer than 2 open, and an overdue payment pauses borrowing unless Tune → "Overdue: borrowing" says it may */
  // MOCK(C1): canBorrow / blockReason come from C1 (Tune → Overdue: borrowing fakes the overdue rule)
  D.canBorrow = D.loans.length < D.MAX_LOANS && !(D.anyOverdue && T.overdueBorrow !== 'yes');

  /* credit: the approved limit, the temporary credit on top (used first), what is on loan, what is left */
  // MOCK(C1): min, max, step and tempCredit come from C1, and so does what is available (Tune → Temporary credit fakes temp)
  D.LIMIT = 40000; D.TEMP = 10000; D.TEMP_END = new Date(2026, 10, 20);
  D.MIN = 500; D.STEP = 500;
  var temp = String(T.temp) !== '0';
  var onLoan = /review|sending|failed/.test(loanState) ? 10000 : D.loans.reduce(function (t, l) { return t + l.principal; }, 0);
  D.credit = { limit: D.LIMIT, temp: temp ? D.TEMP : 0, total: D.LIMIT + (temp ? D.TEMP : 0), onLoan: onLoan };
  D.credit.available = Math.max(0, D.credit.total - onLoan);
  D.credit.tempLeft = Math.max(0, D.credit.temp - onLoan);

  /* a loan just applied for (review / sending / failed): ₱10,000 to GCash */
  D.pending = /review|sending|failed/.test(loanState) ? { state: loanState, amount: 10000, plan: D.plan(10000), method: loanState === 'sending' ? 'Maya ••• 2201' : 'GCash · 0917 ••• 4057' } : null;

  /* the order on the Borrow page: amount picked (default ₱10,000, never more than available) */
  D.defaultAmount = Math.min(10000, D.credit.available || 10000);
  D.wallet = { name: 'GCash', number: '0917 ••• 4057' };
  /* partner lenders shown in Home's For you (owner 2026-11-21, Figma Partner card 569:31880) */
  // MOCK(P4): production reads them from P4 (inside B2 for Home): name, logo / Dark logo URLs, tag, max amount, max term, link
  D.partners = [{ id: 'loadcash', name: 'LoadCash', logo: 'loadcash', logoDark: 'loadcash-dark', tag: 'Best match', max: 50000, termDays: 180 }];
  /* the saved withdrawal account can no longer receive loans (owner 2026-11-21): generic — the app does not name or reuse the old account */
  // MOCK(F2): production reads it from the default account (F2 supported: false) / C1; Tune → Withdrawal account fakes it
  D.payoutUnsupported = T.payout === 'unsupported';
  D.phone = '+63 ••• ••• 6789';
  D.phoneMasked = '0917 ••• 6789';

  /* loan history (Figma 61:5035): the current loan first (from Tune → Loan), then past loans. state: active | overdue | review | sending |
     failed (action needed) | disbursing | paid | cancelled | declined */
  D.history = (function () {
    var list = [];
    D.loans.slice().sort(function (a, b) { return b.start - a.start; }).forEach(function (l) { list.push({ id: l.id, state: l.state, amount: l.principal, date: l.start, plan: l.plan, method: l.method }); });
    if (D.pending) list.push({ id: 'current', state: { review: 'review', sending: 'disbursing', failed: 'failed' }[D.pending.state], amount: D.pending.amount, date: TODAY, plan: D.pending.plan, method: D.pending.method });
    function past(id, state, amount, date, extra) { var dd = new Date(date); list.push(Object.assign({ id: id, state: state, amount: amount, date: dd, plan: D.plan(amount, dd), method: 'GCash · 0917 ••• 4057' }, extra || {})); }
    past('oct25', 'declined', 5000, '2026-10-25T00:00:00');
    past('oct02', 'paid', 3000, '2026-10-02T00:00:00', { closed: new Date(2026, 9, 18) });
    past('sep14', 'cancelled', 2000, '2026-09-14T00:00:00', { closed: new Date(2026, 8, 15) });
    return list;
  })();
  D.STATUS = { active: 'Active', overdue: 'Overdue', review: 'Under review', disbursing: 'Sending', failed: 'Action needed', paid: 'Paid off', cancelled: 'Cancelled', declined: 'Not approved' };

  /* help centre (Figma 61:5769): topics → articles. Copy is the demo's own until the real articles exist. */
  // MOCK(L1): help topics and articles come from L1 / L2 (a CMS)
  D.help = [
    { id: 'borrow', title: 'Credit limit & borrowing', icon: 'hand-coins', articles: [
      { id: 'limit', title: 'How is my credit limit set?', body: ['We look at your application and how you pay. Paying on time is the best way to grow your limit.'], more: [['How to grow it', 'Pay every payment on or before its due date. We review limits regularly and tell you in the app when yours goes up.']] },
      { id: 'temp', title: 'What is temporary credit?', body: ['Temporary credit is extra credit added to your limit for a short time. It shows its end date on Home, and we use it first when you borrow.'] },
      { id: 'cost', title: 'How much does a loan cost?', body: ['Every loan is 180 days. You pay every 15 days, then a small final payment on day 180. You see every payment before you confirm.'] },
      { id: 'again', title: 'Can I borrow again before my loan is paid off?', body: ['Yes. You can have up to 2 loans at a time, each with its own payments. Once you have 2, pay one off in full to borrow again.'] }] },
    { id: 'money', title: 'Getting your money', icon: 'wallet', articles: [
      { id: 'when', title: 'When will I get my money?', body: ['Most loans are reviewed and sent within 2 hours, 8 AM – 8 PM. We text you when it’s on the way.'] },
      { id: 'method', title: 'Which e-wallets and banks can I use?', body: ['GCash, Maya, Coins.ph, GrabPay, ShopeePay and most Philippine banks. Choose one when you borrow, or change it in the loan’s details.'] },
      { id: 'failed', title: 'What if the transfer fails?', body: ['No money is lost. Check your account details, change your withdrawal method, and we’ll send it again.'] }] },
    { id: 'repay', title: 'Payments', icon: 'receipt', articles: [
      { id: 'how', title: 'How do I pay my loan?', body: ['Go to the Pay tab, tick the payments you want to make, then tap Pay. You can pay by e-wallet, QR, bill payment, bank transfer or over the counter.'] },
      { id: 'miss', title: 'What happens if I miss a payment?', body: ['There’s no late fee for the first 3 days. From day 4 a late fee is added each day, and borrowing may be paused until you pay.'] },
      { id: 'early', title: 'Can I pay early?', body: ['Yes. You can make your next payment early, or pay off the whole loan at any time. You only pay interest for the days you actually borrowed.'],
        more: [['How to pay early', 'Go to the Pay tab, tick the payments you want to make, then tap Pay. Upcoming payments can only be ticked in order.']] }] },
    { id: 'account', title: 'Your account', icon: 'user', articles: [
      { id: 'phone', title: 'How do I change my phone number?', body: ['Go to Account → Change phone number. You’ll confirm with your old number, or with a selfie if you no longer have it.'] },
      { id: 'data', title: 'How is my data protected?', body: ['Your data is encrypted and only used to run your account. We never sell it.'] },
      { id: 'delete', title: 'How do I delete my account?', body: ['Go to Account → Manage account → Delete my account. You can delete it once you have no loan to pay off and no application in progress.'] }] }
  ];

  /* legal documents (Figma 63:5850): the page title follows the document */
  // MOCK(M1): legal texts and versions come from M1 (E2 / G4 for a loan's own documents)
  D.docs = {
    terms: { title: 'Terms of Service', updated: 'Nov 1, 2026', sections: [['1. About these terms', 'These terms explain how you can use PocoCash, a lending service of [Company name], Inc. By creating an account you agree to them.'],
      ['2. Your account', 'Keep your phone and security codes private. You are responsible for activity on your account.'], ['3. Loans', 'Each loan has its own agreement and disclosure statement. You see the full cost before you confirm.'],
      ['4. Contact', 'Questions? Reach us through Contact us in the app.']] },
    privacy: { title: 'Privacy & Data Collection Policy', updated: 'Nov 1, 2026', sections: [['1. What we collect', 'Your mobile number, the details in your application, your ID and selfie, and how you use the app.'],
      ['2. Why', 'To check who you are, decide on your loans, send your money and remind you of payments.'], ['3. Your choices', 'You can ask for a copy of your data or delete your account at any time.']] },
    agreement: { title: 'Loan Agreement', updated: 'Nov 1, 2026', sections: [['1. The loan', 'The amount, fees, payment dates and total are shown on the order page and in your loan’s details.'],
      ['2. Paying', 'You agree to pay each payment on its due date. Paying early is always allowed.'], ['3. Late payment', 'A late fee is added from day 4 after a missed due date.']] },
    disclosure: { title: 'Loan Disclosure Statement', updated: 'Nov 1, 2026', sections: [['Cost of the loan', 'Daily fee, total interest and fees, and the total you pay back are listed for every loan before you confirm.'],
      ['Under the Truth in Lending Act', 'This statement is provided under Republic Act No. 3765.']] }
  };

  /* sample content (not the user's: the app never shows or asks the person's name — owner) */
  // MOCK(Q1): sample reviews; Q1 returns the real posts
  D.reviews = [
    { name: 'Maria Santos', initial: 'M', date: 'Nov 12, 2026', stars: 5, quote: 'Got my money in GCash the same afternoon. The fees were shown before I confirmed.', helpful: '24 people found this helpful' },
    { name: 'Paolo Reyes', initial: 'P', date: 'Nov 8, 2026', stars: 5, quote: 'Paying early lowered my interest. The app reminds me before each due date.', helpful: '17 people found this helpful' },
    { name: 'Liza Cruz', initial: 'L', date: 'Oct 30, 2026', stars: 4, quote: 'Simple steps and clear terms. I knew the total before I borrowed.', helpful: '9 people found this helpful' }
  ];
  D.legal = 'PocoCash is operated by [Company name], Inc. SEC Reg. No. [CS0000000000] · CA No. [0000]. All interest and fees are shown before you confirm a loan.';
})();
