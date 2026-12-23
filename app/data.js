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
  /* a second loan (owner, 2026-12-23, as the FAQs): after a payment is posted we reassess, and the person may borrow again with a loan still open */
  // MOCK(tune, C1): canBorrow after a posted payment comes from C1
  var again = loanState === 'active' && T.again !== 'no' && T.again || '';
  var pendState = /review|sending|failed/.test(loanState) ? loanState : again === 'review' ? 'review' : '';
  /* the open loan being paid. Each: [id, principal, taken how many days ago, overdue, payments already made].
     A loan taken 18 days ago has its first payment 3 days late; 10 days ago → due in 5 days; 3 days ago → due in 12 days. */
  var OPEN = { active: [again ? ['current', 5000, 18, false, 1] : ['current', 5000, 3, false]], today: [['current', 5000, 0, false]], overdue: [['current', 5000, 18, true]] }[loanState] || [];
  D.loans = OPEN.map(function (x) {
    var start = D.add(TODAY, -x[2]), pl = D.plan(x[1], start), paid = x[4] || 0, next = pl.rows[paid], overdue = x[3];
    // MOCK(H1): lateFee, daysLate, daysLeft and dueNow come from H1 / G2 (the server applies the late fee of the loan offer)
    var late = overdue ? Math.round(next.amount * 0.025 * 100) / 100 : 0;
    // MOCK(H1, tune "discount"): a coupon off the next payment and a waived late fee come from H1 (coupon, lateFeeWas); the server applies them
    var coupon = T.discount === 'coupon' || T.discount === 'waiver' ? 25 : 0, was = T.discount === 'waiver' && late ? late : 0; if (was) late = 0;
    return { id: x[0], state: overdue ? 'overdue' : 'active', principal: x[1], plan: pl, start: start, next: next, paid: paid, overdue: overdue, lateFee: late, lateFeeWas: was, coupon: coupon,
      canCancel: TODAY - start < 864e5,   /* MOCK(G2): a loan can be cancelled only within 24 hours of the order (owner 2026-11-21) */
      dueNow: next.amount + late - coupon, daysLate: overdue ? Math.round((TODAY - next.date) / 864e5) : 0, daysLeft: Math.round((next.date - TODAY) / 864e5), method: 'GCash · 0917 ••• 4057' };
  });
  D.anyOverdue = D.loans.some(function (l) { return l.overdue; });
  /* the one payment Home shows (owner, 2026-11-18): the one due soonest; if any is overdue, the one most days late */
  D.loan = D.loans.slice().sort(function (a, b) { return D.anyOverdue ? b.daysLate - a.daysLate : a.next.date - b.next.date; })[0] || null;
  D.loanById = function (id) { return D.loans.filter(function (l) { return l.id === id; })[0] || null; };
  /* can a new loan be ordered: none on its way, and none open unless a reassessment allows it (owner, 2026-12-23) */
  // MOCK(C1): canBorrow / blockReason come from C1
  D.canBorrow = !pendState && (!D.loans.length || again === 'yes');
  D.FREEZE_DAYS = 30;   /* a frozen account can borrow again after 30 days (owner, 2026-12-22) */

  /* credit: the approved limit, what is on loan, what is left. No temporary credit (owner, 2026-12-22): TEMP is 0 */
  // MOCK(C1): min, max and step come from C1, and so does what is available
  D.LIMIT = 40000; D.TEMP = 0;
  D.MIN = 500; D.STEP = 100;   /* owner 2026-12-23: loans go up in steps of ₱100 (₱12,200, never ₱12,222) */
  // MOCK(I2): what each finished applying step adds (owner, 2026-12-22: ₱500, from ₱0); the server sends the amounts
  D.STEP_ADD = 500;
  /* the web page under Home when an application isn't approved (owner, 2026-12-22): a list of other loan offers */
  // MOCK(P1): the address comes from the server: one link per app and per environment, from CredFlux. The demo shows a sample page in their layout, with the same messages
  D.OFFERS_URL = '../shared/embed-sample.html';
  var onLoan = D.loans.reduce(function (t, l) { return t + l.principal; }, pendState ? 10000 : 0);
  D.credit = { limit: D.LIMIT, temp: D.TEMP, total: D.LIMIT + D.TEMP, onLoan: onLoan };
  D.credit.available = Math.max(0, D.credit.total - onLoan);
  D.credit.tempLeft = Math.max(0, D.credit.temp - onLoan);

  /* a loan just applied for (review / sending / failed): ₱10,000 to GCash; ref = the loan reference support asks for (G2) */
  D.pending = pendState ? { state: pendState, ref: 'PC-1112-004821', amount: 10000, plan: D.plan(10000), method: loanState === 'sending' ? 'Maya ••• 2201' : 'GCash · 0917 ••• 4057' } : null;

  /* the order on the Borrow page: amount picked (default ₱10,000, never more than available) */
  D.defaultAmount = Math.min(10000, D.credit.available || 10000);
  D.wallet = { name: 'GCash', number: '0917 ••• 4057' };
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
    if (D.pending) list.unshift({ id: D.loans.length ? 'pending' : 'current', state: { review: 'review', sending: 'disbursing', failed: 'failed' }[D.pending.state], amount: D.pending.amount, date: TODAY, plan: D.pending.plan, method: D.pending.method });
    function past(id, state, amount, date, extra) { var dd = new Date(date); list.push(Object.assign({ id: id, state: state, amount: amount, date: dd, plan: D.plan(amount, dd), method: 'GCash · 0917 ••• 4057' }, extra || {})); }
    past('oct25', 'declined', 5000, '2026-10-25T00:00:00');
    past('oct02', 'paid', 3000, '2026-10-02T00:00:00', { closed: new Date(2026, 9, 18) });
    past('sep14', 'cancelled', 2000, '2026-09-14T00:00:00', { closed: new Date(2026, 8, 15) });
    return list;
  })();
  D.STATUS = { active: 'Active', overdue: 'Overdue', review: 'Under review', disbursing: 'Sending', failed: 'Action needed', paid: 'Paid off', cancelled: 'Cancelled', declined: 'Not approved' };

  /* help centre (Figma 61:5769): topics → articles. The owner's official FAQs, word for word (2026-12-23, 028PocoCash-FAQs文案.docx):
     don't reword them here. Where they differ from the app: PRODUCT.md "Still to look at". */
  // MOCK(L1): help topics and articles come from L1 / L2 (a CMS)
  D.help = [
    { id: 'apply', title: 'Eligibility & application', icon: 'id-card', articles: [
      { id: 'requirements', title: 'What are the requirements to use PocoCash?', body: [
        'PocoCash is available to Filipino applicants of legal age who hold a valid government-issued ID and have a steady source of income. We may request additional information or carry out additional checks during the application process.'] },
      { id: 'apply', title: 'How do I complete my application?', body: [
        'Everything is completed inside the PocoCash app. After reviewing and accepting the required permissions, register using your mobile number and complete your personal profile, ID capture, face verification, two emergency contacts, and payout account setup.',
        'Each completed step is saved so you can return later. Completing a step is not the same as final approval; the app will show what to do next or display the review result.'] },
      { id: 'approved', title: 'How will I know whether my application was approved?', body: [
        'Your latest application status is available in the PocoCash app. After you pass final review, the request moves into disbursement and we will update you through the app and any notification channels you have enabled.',
        'Pre-approval only means a loan product or offer is available for you to review; it does not mean the funds have already been approved for release or paid out.'] },
      { id: 'declined', title: 'Why was my application declined?', body: [
        'An application may be declined after our risk assessment. If that happens, you may submit again after a few days. When a waiting period applies, the app may show a specific reapplication date or a general try-again-later message.'] },
      { id: 'declined-next', title: 'What should I do if my application was declined?', body: [
        'You can try again after a few days. Take time to make sure the details you provide are complete, accurate, and belong to you. Making repayments on time may also help your eligibility for future applications, although approval is never guaranteed and depends on the current review.',
        'Submitting again before the waiting period ends will not make your application eligible sooner.'] }] },
    { id: 'borrow', title: 'Credit limit', icon: 'hand-coins', articles: [
      { id: 'how-much', title: 'How much can I borrow?', body: [
        'The amount available to you is based on our eligibility assessment and may differ between applicants. Once pre-approval is complete, PocoCash may show a loan offer with its proposed amount, applicable costs, available terms, and expiry date.',
        'Any amount displayed before final review is an estimate. The final approved amount is confirmed only after your application completes final review.'] },
      { id: 'again', title: 'Can I apply for another loan before my current loan is fully repaid?', body: [
        'Yes. You may become eligible to apply for another loan before your existing PocoCash loan is fully settled. Your eligibility is reassessed after a repayment is posted and depends on your current assessment and outstanding balances.',
        'Open the app to see whether another application is currently available to you.'] },
      { id: 'limit-same', title: 'Why hasn’t my credit limit increased?', body: [
        'Your available credit limit reflects our current assessment of your eligibility, the information you provided, and your repayment history. It may remain unchanged when the assessment does not yet support a higher amount.',
        'Completing an application step may update your estimated credit limit, but it is still only an estimate before final approval and is not a guarantee of a higher final limit. Even when borrowing is restricted, your Repay section remains available so you can still make any payment due.'] },
      { id: 'limit', title: 'How can I increase my credit limit?', body: [
        'Complete each application step accurately and keep your details up to date. When a step is successfully saved, the app may show a completion message and update your estimated available credit. Each step is counted only once per application, so retrying or signing in again will not earn an additional credit update.',
        'After your loan is active, repaying on time can help your eligibility for future offers. The final limit is still decided by the current assessment, and any pre-approval estimate may differ from the approved amount.'] },
      { id: 'products', title: 'When can I see the loan product details?', body: [
        'Once your pre-approval is complete, PocoCash will show the loan products or offers available to you, including the proposed amount, costs, repayment terms, and validity period.',
        'You can review these details and decide whether to proceed before placing your order. While an offer remains valid, you do not need another pre-approval. Your order will still go through final review before funds are released.'] }] },
    { id: 'money', title: 'Getting your money', icon: 'wallet', articles: [
      { id: 'receive', title: 'How will I receive my loan?', body: [
        'After approval, you can receive your loan only through an E-Wallet or an Online Bank transfer. PocoCash will show the options available to you; choose one and confirm that the receiving account belongs to you and the details are correct.',
        'Any applicable wallet or bank provider fee may be deducted from the final approved amount. The expected payout and costs are shown in your Loan Disclosure Statement.'] },
      { id: 'wrong-details', title: 'What should I do if I entered the wrong payout details?', body: [
        'Review your E-Wallet or Online Bank account carefully before submitting the request. Once a payout account is linked, you can manage your payout information in the app. If a request is already being processed, updating your saved account will not automatically change where that payout is sent. Contact support immediately if you notice a mistake.',
        'Payouts sent using incomplete or incorrect wallet or bank details may be delayed or may fail. Have your loan reference ready when you contact support so the team can check the status quickly.'] },
      { id: 'failed', title: 'What happens if my disbursement fails?', body: [
        'If a payout cannot be completed, PocoCash will notify you on the home screen or contact you using the details registered to your account. A failed payout does not mean the funds have been sent; the app will show the latest status.',
        'Follow the retry instructions provided by our support team. If you need to check or update your receiving account, do so before submitting a new attempt.'] },
      { id: 'when', title: 'How long does it take to receive the funds after approval?', body: [
        'Once final approval is complete, we begin the payout. In ordinary cases, funds reach the selected account within about 10 minutes. Payment channel issues, network fluctuations, bank cut-off times, or clearing delays may extend the waiting time. The Loan Agreement also allows a reasonable processing period for electronic transfers during banking and clearing hours.',
        'You can follow the latest status in the app. We will let you know when the payout is completed or if the attempt fails.'] },
      { id: 'not-arrived', title: 'The loan is approved, but the money has not appeared in my account. What should I do?', body: [
        'First, check the latest status shown in PocoCash. Confirm that the receiving e-wallet or bank account shown in the app matches the one you selected. A payout may still be processing for a short time even after approval.',
        'If the status shows that the payout failed, or if the funds have still not arrived after the expected processing time, contact support and provide your loan reference number. Do not submit another application while the current payout status is still being reviewed.'] }] },
    { id: 'repay', title: 'Payments & charges', icon: 'receipt', articles: [
      { id: 'rate', title: 'What daily interest rate applies to my loan?', body: [
        'The daily interest rate is determined by your eligibility and the loan offer shown in PocoCash. The rate and repayment terms may vary by customer and loan offer.',
        'Before accepting an offer, please review the interest rate, applicable fees, and total amount payable in your loan offer and Loan Disclosure Statement.'] },
      { id: 'miss', title: 'What happens if I pay after the due date?', body: [
        'A late-payment penalty may be charged if an installment is not paid in full by its due date. The amount depends on the terms of your loan offer and Loan Disclosure Statement.',
        'To avoid additional charges, please pay the full installment amount on or before the due date.'] },
      { id: 'how', title: 'How do I make a repayment?', body: [
        'Open Payments in PocoCash to see the amount due, due date, reference details, and available repayment options. Repayment options are grouped into four categories: QR code, Bills Payment, Bank transfer, and Offline Payment. The providers available under each category are displayed in the app. Choose an option, follow its instructions, and check the amount and reference before confirming.',
        'After paying, return to the app to check whether the payment has been credited to your account. If it is not reflected, contact support with your receipt or transaction reference.'] },
      { id: 'early', title: 'Can I repay before the due date?', body: [
        'Yes. You may pay the current installment before its scheduled due date. Paying early can help you stay current and may help build a positive repayment history.',
        'The first version of PocoCash does not support partial repayment of an installment or an extension of the due date. When paying early, please pay the full amount shown for that installment.'] },
      { id: 'amount-due', title: 'What amount must I pay on each due date?', body: [
        'Your loan offer sets the number of payable installments, N. On the order screen, the installment selector will show N payable installments. A small-installment tail may appear after them, but it is shown for illustration only. It is not an amount you owe, will not produce a bill, and is not used for overdue charges or reminders.',
        'After disbursement, only N actual bills are created. If you choose 3 payable installments, the loan is settled after the third is paid in full and no other balance remains. The Loan Agreement states a 180-calendar-day term from disbursement, with the last payable installment due on day 180.',
        'Pay the full amount shown for each installment by its due date. Paying late may lead to penalty charges and may affect your credit record.'] }] },
    { id: 'account', title: 'Account & security', icon: 'shield-check', articles: [
      { id: 'one-account', title: 'Can I register more than one PocoCash account under my name?', body: [
        'No. PocoCash maintains a one-person, one-account policy so that identity records, loans and repayments stay accurate.',
        'If you start using a new mobile number, update the registered number through Account settings after verification. A number change does not create a second PocoCash account.'] },
      { id: 'protected', title: 'How is my PocoCash account protected?', body: [
        'PocoCash uses verification steps such as one-time codes, device checks, and identity or face verification when you sign in or perform sensitive account actions. Depending on the verification method available, a code may be sent by SMS, voice call, Viber, or WhatsApp.',
        'Never share your verification code, password or face verification with another person. If you believe someone else has accessed your account, contact support immediately so the account can be reviewed.'] },
      { id: 'phone', title: 'Can I change my registered mobile number even if I still have an outstanding loan?', body: [
        'Yes. You can start the change from Account settings even if your current loan is not yet fully repaid. For security, confirm your old number, complete a selfie and liveness check, then verify the new number with a one-time code.',
        'If your old number is lost or no longer active, use account recovery or contact support; knowing a new number alone cannot bypass verification. If verification fails, your old number remains registered.',
        'Payout-account changes use provider account checks, and ID replacement uses document and identity-consistency checks. If either check fails, your previous details remain active.'] }] }
  ];

  /* what the phone's contact picker gives back, for the first and the second emergency contact */
  // MOCK(sample): only where the browser has no contact picker (APP.pickContact)
  D.sampleContacts = [{ name: 'Ana Reyes', number: '+63 917 555 0123' }, { name: 'Jose Cruz', number: '0908 555 0111' }];

  /* the licensed company (owner, 2026-12-23): the only place these are written; every page reads them from here */
  // MOCK(M2): the legal entity comes from M2
  D.COMPANY = { name: 'Copperstone Lending Inc.', sec: '2021050012959-04', ca: '3454',
    secUrl: 'https://www.sec.gov.ph/lending-companies-and-financing-companies-2/list-of-lending-companies/',   /* the SEC's list of lending companies with a Certificate of Authority */
    address: 'Unit 1907, The Trade and Financial Tower, 7th Avenue corner 32nd Street, Bonifacio Global City, Taguig, Metro Manila 1635, Philippines',
    rsn: '044RC20250000010797', birImage: 'brand/bir-registration.jpg',
    birUrl: 'https://verify.bir.gov.ph/correspondence/4592d0b82dc447179188edf117a1360a' };   /* the BIR registration: its seal number, the picture (under shared/cs-ui/assets), the link in the picture's QR code */

  /* legal documents (Figma 63:5850): the page title follows the document */
  // MOCK(M1): legal texts and versions come from M1 (E2 / G4 for a loan's own documents)
  D.docs = {
    terms: { title: 'Terms of Service', updated: 'Nov 1, 2026', sections: [['1. About these terms', 'These terms explain how you can use PocoCash, a lending service of ' + D.COMPANY.name + ' By creating an account you agree to them.'],
      ['2. Your account', 'Keep your phone and security codes private. You are responsible for activity on your account.'], ['3. Loans', 'Each loan has its own agreement and disclosure statement. You see the full cost before you confirm.'],
      ['4. Contact', 'Questions? Reach us through Contact us in the app.']] },
    privacy: { title: 'Privacy & Data Collection Policy', updated: 'Nov 1, 2026', sections: [['1. What we collect', 'Your mobile number, the details in your application, your ID and selfie, and how you use the app.'],
      ['2. Why', 'To check who you are, decide on your loans, send your money and remind you of payments.'], ['3. Your choices', 'You can ask for a copy of your data or delete your account at any time.']] },
    agreement: { title: 'Loan Agreement', updated: 'Nov 1, 2026', sections: [['1. The loan', 'The amount, fees, payment dates and total are shown on the order page and in your loan’s details.'],
      ['2. Paying', 'You agree to pay each payment on its due date. Paying early is always allowed.'], ['3. Late payment', 'A late fee may be charged if a payment isn’t paid in full by its due date. How much it is depends on your loan offer and is in your Loan Disclosure Statement.']] },
    disclosure: { title: 'Loan Disclosure Statement', updated: 'Nov 1, 2026', sections: [['Cost of the loan', 'Daily fee, total interest and fees, and the total you pay back are listed for every loan before you confirm.'],
      ['Under the Truth in Lending Act', 'This statement is provided under Republic Act No. 3765.']] }
  };

  /* sample content (not the user's: the app never shows or asks the person's name — owner) */
  // MOCK(Q1): sample reviews; Q1 returns the real posts
  D.legal = 'PocoCash is operated by ' + D.COMPANY.name + ' SEC Registration No. ' + D.COMPANY.sec + ' · Certificate of Authority No. ' + D.COMPANY.ca + '. All interest and fees are shown before you confirm a loan.';
})();
