/* @handoff reference (behaviour) · mock (data) — data from API A1, E2, G1–G4, H3, H4, I1, L1–L6, M1, M2, O1, O2, P1, P3 */
/* CashSaya app — Loans, Help, Settings and System (Figma sections of the same names):
   Loans: history (61:5035 · empty 61:5197 · all statuses 84:8637) · a loan's record (61:5232 · paid off 84:8739 · sending 84:8854 · overdue 185:5883 ·
     cancelled 185:6001 · not approved 185:6105) · cancel my loan (61:5384 · no reason 61:5576) → return it (Payment · pay · return loan) → cancelled (185:4740)
   Help: FAQs + search (61:5769 · 61:5877 · no results 84:8908) · topic (61:5945) · article (61:5993 · not helpful 84:8976) · chat (187:15104)
   Settings: about (63:5588) · SEC (63:5753) · BIR (63:5803) · legal document (63:5850) · manage account (63:5877) · delete account (63:5971) +
     sheets: can't delete (63:6128), confirm (63:6169), verify (63:6222) → deleted, back to the logged-out home (185:4973)
   System: splash (63:6274) · error (63:6330) · page missing (84:9017) · offline (84:9054) · rating sheets (good 63:6460 · bad 63:6518) */
(function () {
  'use strict';
  var tx = window.CS_I18N.tx;   /* every text a person reads is a string: shared/strings/en.js, tl.js */
  var R = window.React, CS = window.CS, h = CS.h, T = CS.Text, D = window.CSD, APP = window.APP;
  var P = D.peso, P2 = D.peso2;
  function pad(kids, style) { return h('div', { className: 'cs-pad', style: style }, kids); }
  function radioList(items, on, set) { return h('div', null, items.map(function (x, i) { return h(CS.ListRow, { key: x, title: x, trailing: 'radio', on: on === i, divider: i < items.length - 1, onClick: function () { set(i); } }); })); }

  /* ——— Loans ——— */
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function openLoan(x) { if (x.state === 'failed') APP.go('borrow-method', { fix: true }); else APP.go('loan-record', { id: x.id }); }   /* the transfer failed: straight to what helps, another account */
  APP.screens.history = function History(p) {
    // MOCK(delay): the months and loans are a skeleton until G1 returns
    var ready = APP.useLoad('history');
    var list = APP.S.user === 'approved' ? D.history : [], groups = [], by = {};
    list.forEach(function (x) { var k = MONTHS[x.date.getMonth()] + ' ' + x.date.getFullYear(); if (!by[k]) { by[k] = []; groups.push(k); } by[k].push(x); });
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.loanHistory'), onBack: APP.back }) },
      !ready ? h(CS.Placeholders, null, h('div', { style: { padding: 'var(--space-600) var(--cs-page-x) var(--space-100)' } }, h(CS.SkText, { t: 'label-xsmall', w: '35%' })), [0, 1, 2, 3].map(function (i) { return h(CS.SkListRow, { key: i, i: i, icon: 'receipt', titleW: '45%', sub: true, subW: '25%', trailing: 'value', divider: true }); }))
      : !list.length ? h('div', { className: 'cs-center' }, h(CS.EmptyState, { art: 'no-loans', title: tx('more.noLoansYet'), body: tx('more.afterYouBorrowEachLoan') }))
        /* Figma 61:5035: each month label 16 above its text, 4 under it (ListLabel space 'group', 36 high) */
        : h(CS.Stack, { gap: 0, style: { paddingBottom: 'var(--space-800)' } }, groups.map(function (g) {
          return h('div', { key: g }, h(CS.ListLabel, { text: g, space: 'group' }), by[g].map(function (x) {
            return h(CS.ListRow, { key: x.id, icon: 'receipt', title: P2(x.amount), sub: D.short(x.date), value: D.STATUS[x.state], trailing: 'value', valueTone: /overdue|failed/.test(x.state) ? 'negative' : null, divider: true, onClick: function () { openLoan(x); } });
          }));
        })));
  };
  APP.screens['loan-record'] = function LoanRecord(p) {
    // MOCK(delay): the summary, details and payment plan are a skeleton until G2 returns
    var ready = APP.useLoad('loan-record');
    var x = D.history.filter(function (y) { return y.id === (p.params.id || 'current'); })[0] || D.history[0];
    if (!x) return h(APP.screens['system-missing'], p);
    var st = x.state, pl = x.plan, paid = st === 'paid', L = D.loanById(x.id);
    var line = { active: tx('more.activeSent', { account: x.method.replace('GCash · 0917 ', 'GCash ') }), overdue: tx('more.overdueSinceLateFeeAdded', { date: L ? D.short(L.next.date) : '' }), review: tx('common.wellSendItTo', { account: x.method }),
      paid: tx('more.paidOff', { date: D.date(x.closed || x.date) }), cancelled: tx('more.cancelledReturned', { date: D.date(x.closed || x.date) }), declined: tx('more.notApproved', { date: D.date(x.date) }) }[st] || D.STATUS[st];
    var details = [];
    if (!/cancelled|declined/.test(st)) details.push(h(CS.KV, { key: 'r', k: tx('common.totalPayment'), v: P2(pl.total) }));
    details.push(h(CS.KV, { key: 't', k: tx('common.loanTerm'), v: tx('more.daysPayEvery15Days', { n: D.TERM_DAYS }) }), h(CS.KV, { key: 'd', k: st === 'declined' ? tx('more.appliedOn') : tx('common.loanDate'), v: D.date(x.date) }));
    if (st !== 'declined') details.push(h(CS.KV, { key: 'm', k: tx('common.withdrawalMethod'), v: x.method.replace('GCash · 0917 ', 'GCash ') }));
    var docs = h(CS.Section, { title: tx('more.documents'), pad: false, gap: 300 }, h(CS.ListRow, { icon: 'file-text', title: tx('more.loanAgreement'), onClick: function () { APP.go('legal', { doc: 'agreement' }); } }),
      h(CS.ListRow, { icon: 'file-text', title: tx('more.loanDisclosureStatement'), onClick: function () { APP.go('legal', { doc: 'disclosure' }); } }));
    var foot = null;
    if (st === 'overdue' && L) foot = [h(CS.Button, { key: 'b', label: tx('more.payNow', { amount: P2(L.dueNow) }), onClick: function () { APP.tab('repay'); } }), h(T, { key: 'n', t: 'paragraph-xsmall', style: { color: 'var(--content-secondary)', textAlign: 'center' } }, D.canBorrow ? tx('more.lateFeeAddedFromDay') : tx('more.lateFeeAddedFromDay2'))];
    else if (st === 'review' || (st === 'active' && (!L || L.canCancel))) foot =   /* cancel only within 24 hours of the order (owner 2026-11-21) */ [h(CS.Button, { key: 'b', label: tx('more.cancelMyLoan'), variant: 'secondary', onClick: function () { APP.go('cancel-loan', { id: x.id }); } }), h(T, { key: 'n', t: 'paragraph-xsmall', style: { color: 'var(--content-secondary)', textAlign: 'center' } }, tx('more.youCanCancelWithin24'))];
    /* loading (owner 2026-11-21): the amount and its status line as bars; Details and Payment plan titles real, the detail labels real and their
       values bars, the plan rows (date + amount) bars; Documents real; the cancel / pay footer waits for the loan's state */
    if (!ready) return h(CS.Page, { top: h(CS.NavBar, { title: D.date(x.date), onBack: APP.back }) },
      h(CS.Stack, { gap: 800, style: { padding: 'var(--space-600) 0 var(--space-800)' } },
        h(CS.Placeholders, { className: 'cs-pad' }, h(CS.SkAmountField, { label: st === 'declined' ? tx('more.requestedAmount') : tx('more.loanAmount') })),
        h(CS.Band), h(CS.Section, { title: tx('common.details'), gap: 500 }, h(CS.KVs, null, h(CS.SkKV, { k: tx('common.totalPayment'), w: 'var(--space-2400)' }), h(CS.SkKV, { k: tx('common.loanTerm'), w: 'var(--space-3200)' }),
          h(CS.SkKV, { k: tx('common.loanDate'), w: 'var(--space-2400)' }), h(CS.SkKV, { k: tx('common.withdrawalMethod'), w: 'var(--space-2800)' }))),
        h(CS.Band), h(CS.Section, { title: tx('more.paymentPlan'), gap: 500 }, h(CS.KVs, null, [0, 1, 2, 3].map(function (i) { return h(CS.SkKV, { key: i, kw: ['42%', '38%', '45%', '50%'][i], w: i < 3 ? 'var(--space-2400)' : 'var(--space-1600)' }); }))),
        h(CS.Band), docs));
    return h(CS.Page, { top: h(CS.NavBar, { title: D.date(x.date), onBack: APP.back }) },
      h(CS.Stack, { gap: 800, style: { padding: 'var(--space-600) 0 var(--space-800)' } },
        pad(h(CS.AmountField, { label: st === 'declined' ? tx('more.requestedAmount') : tx('more.loanAmount'), amount: P(x.amount), range: line, edit: false })),
        h(CS.Band), h(CS.Section, { title: tx('common.details'), gap: 500 }, h(CS.KVs, null, details)),
        /cancelled|declined/.test(st) ? null : [h(CS.Band, { key: 'b' }), h(CS.Section, { key: 's', title: tx('more.paymentPlan'), gap: 500 }, h(CS.KVs, null, pl.rows.map(function (r) {
          return h(CS.KV, { key: r.n, k: r.final ? tx('more.final', { date: D.date(r.date) }) : D.date(r.date), v: paid ? tx('more.paid', { amount: P2(r.amount) }) : P2(r.amount) }); })))],
        st === 'declined' ? null : [h(CS.Band, { key: 'b2' }), h(R.Fragment, { key: 'd' }, docs)],
        foot ? [h(CS.Band, { key: 'b3' }), h(CS.Stack, { key: 'f', pad: true, gap: 300 }, foot)] : null));
  };
  // MOCK(I1): cancel reasons come from I1 cancelReasons (codes stored, labels shown)
  var CANCEL;
  tx.each(function () { CANCEL = [tx('more.iDontNeedMoneyAnymore'), tx('more.iBorrowedMoreThanI'), tx('more.iFoundBetterOffer'), tx('more.paymentsAreTooHigh'), tx('more.iAppliedMistake'), tx('more.otherReason')]; });
  APP.screens['cancel-loan'] = function CancelLoan(p) {
    var r = R.useState(-1), t = R.useState(''), x = D.history.filter(function (y) { return y.id === (p.params.id || 'current'); })[0] || D.history[0] || { amount: 5000 };
    function go() { if (r[0] < 0) { APP.toast(tx('more.pickReasonContinue')); return; } APP.go('pay', { ret: true, kind: 'app', method: 'GCash app', amount: x.amount }); }
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('more.cancelMyLoan'), onBack: APP.back }),
      bottom: h(CS.BottomBar, { buttons: [{ label: tx('more.confirmCancellation'), onClick: go }, { label: tx('more.iChangedMyMind'), variant: 'tertiary', onClick: APP.back }] }) },
      /* Figma 61:5384: Body gap 20; title → first section 16; each section header → its content 16 / 20 */
      h(CS.Stack, { gap: 700, style: { padding: 'var(--space-600) 0 var(--space-800)' } },
        h(CS.Stack, { gap: 600 },
          h(CS.PageHead, { title: tx('more.wantCancelThisLoan') }),
          h(CS.Section, { title: tx('more.whatYouNeedKnow'), gap: 600 }, h(CS.Steps, { marker: 'bullet', items: [tx('more.youllPayBackYouReceived', { amount: P2(x.amount) }), tx('more.payBackWithin24Hours'), tx('more.youCanBorrowAgainOnce')] }))),
        h(CS.Section, { title: tx('more.whyAreYouCancelling'), pad: false, gap: 700 }, radioList(CANCEL, r[0], r[1])),
        pad(h(CS.TextArea, { label: tx('more.tellUsMoreOptional'), value: t[0], placeholder: tx('common.typeYourReason'), max: 500, onChange: t[1] }))));
  };
  APP.screens['loan-cancelled'] = function LoanCancelled(p) {
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('more.cancelMyLoan'), onBack: false }), bottom: h(CS.BottomBar, { buttons: [{ label: tx('common.done'), onClick: function () { APP.home(); } }] }) },
      h('div', { className: 'cs-center' }, h(CS.Result, { art: 'loan-cancelled', title: tx('more.yourLoanCancelled'), body: tx('more.weReceivedNoInterestFees', { amount: P2(p.params.amount || 10000) }) })));
  };

  /* ——— Help ——— */
  function allArticles() { var a = []; D.help.forEach(function (t) { t.articles.forEach(function (x) { a.push(Object.assign({ topic: t }, x)); }); }); return a; }
  function article(id) { return allArticles().filter(function (x) { return x.id === id; })[0] || allArticles()[0]; }
  APP.screens.faqs = function Faqs(p) {
    // MOCK(delay): the topic rows are a skeleton until L1 returns
    var ready = APP.useLoad('faqs');
    var q = R.useState(p.params.q || ''), s = q[0].trim().toLowerCase();
    // MOCK(L3): search runs on the server (L3, debounced)
    var hits = s ? allArticles().filter(function (x) { return (x.title + ' ' + x.body.join(' ') + ' ' + x.topic.title).toLowerCase().indexOf(s) >= 0; }) : null;
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.help'), onBack: APP.back }) },
      // Figma Body (61:5769 · 61:5877 · 84:8908): 16 top / 24 bottom; 16 between blocks, 8 while searching (field → results / empty offset)
      h(CS.Stack, { gap: hits ? 300 : 600, style: { padding: 'var(--space-600) 0 var(--space-800)' } },
        hits ? null : h(CS.PageHead, { title: tx('more.hiHowCanWeHelp') }),
        pad(h(CS.SearchField, { value: q[0], placeholder: tx('more.searchHelpArticles'), onChange: q[1] })),
        hits ? (hits.length ? h('div', null, hits.map(function (x, i) { return h(CS.ListRow, { key: x.id, title: x.title, sub: x.topic.title, divider: i < hits.length - 1, onClick: function () { APP.go('faq', { id: x.id }); } }); }))
            // Figma "Spacer · empty offset" (116:10708): 84 + the two 8 gaps = 100 from the field to the empty state (92 here + the 8 stack gap)
            : h('div', { style: { paddingTop: 'calc(var(--space-2400) - var(--space-100))' } }, h(CS.EmptyState, { art: 'no-articles', title: tx('more.noMatchingArticles'), body: tx('more.tryDifferentWordsContactUs'), action: tx('common.contactUs'), onAction: function () { APP.go('contact'); } })))
          /* loading (owner 2026-11-21): the title, search and "Explore all topics" real; topic rows (icon circle, title, "N articles") as bars */
          : [h(CS.Section, { key: 't', title: tx('more.exploreAllTopics'), pad: false, gap: 600 }, ready ? D.help.map(function (t) { return h(CS.ListRow, { key: t.id, icon: t.icon, title: t.title, sub: tx.n('more.articles', t.articles.length), onClick: function () { APP.go('help-topic', { id: t.id }); } }); })
              : h(CS.Placeholders, { className: 'cs-stack cs-gap-600' }, [0, 1, 2, 3].map(function (i) { return h(CS.SkListRow, { key: i, icon: true, sub: true, i: i, subW: '28%' }); }))),
            pad(h(CS.Notice, { text: tx('more.stillNeedHelpOurTeam'), action: tx('common.contactUs'), onAction: function () { APP.go('contact'); } }), { key: 'n' })]));
  };
  APP.screens['help-topic'] = function HelpTopic(p) {
    // MOCK(delay): the article titles are a skeleton until L1 returns
    var ready = APP.useLoad('help-topic');
    var t = D.help.filter(function (x) { return x.id === p.params.id; })[0] || D.help[2];
    return h(CS.Page, { top: h(CS.NavBar, { title: t.title, onBack: APP.back }) },
      !ready ? h(CS.Placeholders, { style: { padding: 'var(--space-300) 0 var(--space-800)' } }, [0, 1, 2].map(function (i) { return h(CS.SkListRow, { key: i, i: i, divider: i < 2 }); }))
        : h('div', { style: { padding: 'var(--space-300) 0 var(--space-800)' } }, t.articles.map(function (x, i) { return h(CS.ListRow, { key: x.id, title: x.title, divider: i < t.articles.length - 1, onClick: function () { APP.go('faq', { id: x.id }); } }); })));
  };
  APP.screens.faq = function Faq(p) {
    // MOCK(delay): the article is a skeleton until L2 returns
    var ready = APP.useLoad('faq');
    var x = article(p.params.id || 'early'), fb = R.useState(null);
    var related = x.topic.articles.filter(function (y) { return y.id !== x.id; }).slice(0, 2);
    /* loading (owner 2026-11-21): topic line, the title as 2 bars, paragraphs; "Was this article helpful?" and the related articles wait for it */
    if (!ready) return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.help'), onBack: APP.back }) },
      h(CS.SkArticle, { titleSize: 'large', top: 300, paragraphs: [3], sections: 1 }));
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.help'), onBack: APP.back }) },
      h(CS.Article, { meta: x.topic.title, title: x.title, titleSize: 'large', top: 300, paragraphs: x.body, sections: x.more }),
      // Figma Body (61:5993): Article · Helpful · band · Related header · rows, 24 between each (the Article's own 24 bottom padding is the first)
      h(CS.Stack, { gap: 800, style: { paddingBottom: 'var(--space-800)' } },
        pad(h(CS.Feedback, { answered: fb[0], onAnswer: function (a) { fb[1](a); if (a === 'no') APP.toast(tx('more.sorryAboutThatContactUs'), { action: tx('common.contactUs'), onAction: function () { APP.go('contact'); } }); } })),
        related.length ? h(CS.Band) : null,
        related.length ? h(CS.Section, { title: tx('more.relatedArticles'), pad: false, gap: 300 }, h('div', null, related.map(function (y, i) { return h(CS.ListRow, { key: y.id, title: y.title, divider: i < related.length - 1, onClick: function () { APP.go('faq', { id: y.id }); } }); }))) : null));
  };
  // MOCK(L5): sample thread; L5 returns the messages (poll every 3–5 s, or a socket)
  var CHAT0;
  tx.each(function () { CHAT0 = [['in', tx('more.hiImAnaFromPococash')], ['out', tx('more.ifIPayMyLoan')],
    ['in', tx('more.yesSettleEarlyWeWaive')], ['out', tx('more.greatThanks')]]; });
  APP.screens.chat = function Chat(p) {
    // MOCK(delay): the thread is a skeleton until L5 first returns
    var ready = APP.useLoad('chat');
    var m = R.useState(CHAT0), v = R.useState(''), end = R.useRef(null);
    R.useEffect(function () { if (end.current) end.current.scrollIntoView({ block: 'end', behavior: CS.reduce ? 'auto' : 'smooth' }); }, [m[0].length]);
    function send(text) { v[1](''); m[1](function (l) { return l.concat([['out', text]]); });
      // MOCK(L6): the text goes out with L6; replies arrive through L5, not a timer
      setTimeout(function () { m[1](function (l) { return l.concat([['in', tx('more.thanksYourMessageSomeoneFrom')]]); }); }, 1200); }
    /* loading (owner 2026-11-21): the "Today" line real, 5 bubbles as rounded blocks alternating in / out, the composer real but disabled */
    if (!ready) return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.chatUs'), onBack: APP.back }), bottom: h(CS.ChatComposer, { disabled: true }) },
      h(CS.Stack, { pad: true, gap: 500, style: { padding: 'var(--space-600) var(--cs-page-x)' } },
        h(T, { t: 'label-xsmall', style: { color: 'var(--content-tertiary)', textAlign: 'center' } }, tx('more.todayUsuallyRepliesFewMinutes')), h(CS.SkChat)));
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.chatUs'), onBack: APP.back }), bottom: h(CS.ChatComposer, { value: v[0], onChange: v[1], onSend: send }) },
      // Figma Body (187:15104): 16 top, 12 between every item
      h(CS.Stack, { pad: true, gap: 500, style: { padding: 'var(--space-600) var(--cs-page-x)' } },
        h(T, { t: 'label-xsmall', style: { color: 'var(--content-tertiary)', textAlign: 'center' } }, tx('more.todayUsuallyRepliesFewMinutes')),
        m[0].map(function (x, i) { return h(CS.Rise, { key: i, i: i < CHAT0.length ? i : 0, style: { display: 'flex', flexDirection: 'column' } }, h(CS.ChatBubble, { side: x[0] }, x[1])); }), h('div', { ref: end })));
  };

  /* ——— Settings ——— */
  /* About PocoCash (63:5588): the only way to the documents and the SEC / BIR registrations (owner 2026-12-23: not on Account itself).
     The social accounts are at Account's foot */
  APP.screens.about = function About(p) {
    function doc(title, id) { return { icon: 'file-text', title: title, onClick: function () { APP.go('legal', { doc: id }); } }; }
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.aboutPococash'), onBack: APP.back }) },
      h('div', { style: { padding: 'var(--space-600) 0' } }, h(CS.BrandHead, { name: 'PocoCash', sub: tx('more.version', { version: '1.0.0 (100)' }) })),
      h(CS.Band), h(CS.LinkSection, { title: tx('more.legal'), rows: [doc(tx('common.termsService'), 'terms'), doc(tx('common.privacyDataCollectionPolicy'), 'privacy'), doc(tx('common.loanAgreement'), 'agreement')] }),
      h(CS.Band), h(CS.LinkSection, { title: tx('more.registration'), rows: [{ icon: 'shield-check', title: tx('more.secRegistration'), onClick: function () { APP.go('sec'); } },
        { icon: 'receipt', title: tx('more.birRegistration'), onClick: function () { APP.go('bir'); } }] }),
      h(CS.Band), h('div', { style: { padding: 'var(--space-600) 0 var(--space-800)' } }, pad(h(T, { t: 'paragraph-xsmall', style: { display: 'block', color: 'var(--content-tertiary)' } }, '© 2026 ' + D.COMPANY.name))));
  };
  APP.screens.sec = function Sec(p) {
    function copied(what) { return function () { APP.toast(tx('more.copied', { what: what })); }; }
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('more.secRegistration'), onBack: APP.back }), bottom: h(CS.BottomBar, { buttons: [{ label: tx('more.checkSecWebsite'), onClick: function () { window.open(D.COMPANY.secUrl, '_blank', 'noopener'); } }] }) },
      /* owner 2026-12-23 ("页面太乱"): one list, every fact the same way (its label over it, a line between), the two numbers first */
      h(CS.Stack, { gap: 800, style: { padding: 'var(--space-600) 0 var(--space-800)' } },
        h(CS.PageHead, { size: 'small', subSize: 'small', title: tx('more.registeredLendingCompany'), sub: tx('more.pococashRunRegisteredSecuritiesExchange', { company: D.COMPANY.name }) }),
        h(CS.Band),
        pad(h(CS.CopyRows, { plain: true, rows: [{ label: tx('more.secRegistrationNo'), value: D.COMPANY.sec, onCopy: copied(tx('more.registrationNumber')) }, { label: tx('more.certificateAuthorityNo'), value: D.COMPANY.ca, onCopy: copied(tx('more.certificateNumber')) },
          { label: tx('more.company'), value: D.COMPANY.name }, { label: tx('more.licensedUnder'), value: 'Republic Act No. 9474' }, { label: tx('more.headOffice'), value: D.COMPANY.address }] }))));
  };
  APP.screens.bir = function Bir(p) {
    // MOCK(delay): the picture is a skeleton block until M2 returns and it has loaded
    var ready = APP.useLoad('bir');
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('more.birRegistration'), onBack: APP.back }), bottom: h(CS.BottomBar, { buttons: [{ label: tx('more.openBirWebsite'), onClick: function () { window.open(D.COMPANY.birUrl, '_blank', 'noopener'); } }] }) },
      /* owner 2026-12-23: the head, the picture, its number under it, the company; no TIN. The button opens the link in the picture's QR code */
      h(CS.Stack, { gap: 800, style: { padding: 'var(--space-800) 0' } },
        h(CS.PageHead, { size: 'small', subSize: 'small', title: tx('more.birRegistered') }),
        pad(h(CS.Stack, { gap: 500 }, h(CS.ImageSlot, { src: CS.asset(D.COMPANY.birImage), ratio: 1184 / 365, loading: !ready, label: tx('more.birRegistrationRsn', { company: D.COMPANY.name, number: D.COMPANY.rsn }) }),
          h(T, { t: 'paragraph-xsmall', style: { display: 'block', color: 'var(--content-secondary)', textAlign: 'center' } }, tx('more.certificateRegistrationRsn', { number: D.COMPANY.rsn })))),
        pad(h(CS.KVs, null, h(CS.KV, { k: tx('more.company'), v: D.COMPANY.name })))));
  };
  APP.screens.legal = function Legal(p) {
    // MOCK(delay): the document is a skeleton until M1 / E2 / G4 returns
    var ready = APP.useLoad('legal');
    var d = D.docs[p.params.doc] || D.docs.terms;
    /* loading (owner 2026-11-21): the "Last updated" line, then 3 sections of a heading bar and 3 lines (the document's title is the nav bar's) */
    if (!ready) return h(CS.Page, { top: h(CS.NavBar, { title: d.title, onBack: APP.back }) }, h(CS.SkArticle, { titleLines: 0, sections: 3, gap: 600 }));
    return h(CS.Page, { top: h(CS.NavBar, { title: d.title, onBack: APP.back }) }, h(CS.Article, { meta: tx('more.lastUpdated', { date: d.updated }), sections: d.sections, gap: 600, quiet: true }));
  };
  /* Permissions in Account: ARCHIVED (owner, 2026-12-29), kept for the record only. Nothing in the app opens it; look at it with ?page=app-permissions or in Dev Mode. Don't build it.
     What it was (owner, 2026-12-23): notifications (one switch for all of them) and location. They only show what the phone allows: on can't be turned off here, off opens
     the phone's settings. Account had a row for it under "Where we send your loan", with what was off as its value. (The first opening's list is another page, APP.screens.permission.) */
  var ALLOW;
  tx.each(function () { ALLOW = [['push', 'bell', tx('more.notifications'), tx('more.yourPaymentsLoanUpdates')], ['locate', 'map-pin', tx('common.location'), tx('common.confirmYourePhilippines')]]; });
  APP.screens['app-permissions'] = function AppPermissions(p) {
    // MOCK(T3): the bridge says what the phone allows; here params.off is the one that is off ('push' | 'locate')
    var st = R.useState({ push: p.params.off !== 'push', locate: p.params.off !== 'locate' }), ok = st[0];
    // MOCK(T4): the bridge opens the phone's settings and the page reads T3 again when the person is back; the demo takes it as turned on there
    function open(k) { return function () { APP.toast(tx('more.thisOpensYourPhonesSettings')); st[1](function (s) { var n = Object.assign({}, s); n[k] = true; return n; }); }; }
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.permissions'), onBack: APP.back }) },
      h('div', { style: { paddingTop: 'var(--space-300)' } }, ALLOW.map(function (x, i) {
        return h(CS.ListRow, { key: x[0], icon: x[1], title: x[2], sub: ok[x[0]] ? x[3] : tx('more.turnYourPhonesSettings'), trailing: 'toggle', on: ok[x[0]], locked: ok[x[0]], onToggle: open(x[0]), divider: i < ALLOW.length - 1 }); })));
  };
  /* Language (owner, 2026-12-23), from Account: a tap changes the whole app at once, so nothing to save */
  APP.screens['app-language'] = function AppLanguage() {
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.language'), onBack: APP.back }) }, h('div', { style: { paddingTop: 'var(--space-300)' } }, APP.languageRows(APP.setLang)));
  };
  APP.screens.manage = function Manage(p) {
    // MOCK(delay): the masked number is a skeleton until B1 returns
    var ready = APP.useLoad('manage');
    /* loading (owner 2026-11-21): the row icons and labels real, the masked number a bar */
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.manageAccount'), onBack: APP.back }) },
      h('div', { style: { paddingTop: 'var(--space-300)' } },
        ready ? h(CS.ListRow, { icon: 'phone', title: tx('common.changePhoneNumber'), sub: APP.S.phoneMasked || D.phoneMasked, divider: true, onClick: function () { APP.go('phone-old'); } })
          : h(CS.Placeholders, null, h(CS.SkListRow, { icon: 'phone', title: tx('common.changePhoneNumber'), sub: true, subW: '32%', divider: true })),
        h(CS.ListRow, { icon: 'trash-2', title: tx('more.deleteMyAccount'), sub: tx('more.permanentlyRemoveYourAccountData'), onClick: function () { APP.go('delete-account'); } })));
  };
  // MOCK(I1): delete reasons come from I1 deleteReasons
  var DELETE;
  tx.each(function () { DELETE = [tx('more.iDontNeedLoanAnymore'), tx('more.iUseAnotherLoanApp'), tx('more.feesAreTooHigh'), tx('more.iHadProblemApp'), tx('more.imWorriedAboutMyData'), tx('more.otherReason')]; });
  APP.screens['delete-account'] = function DeleteAccount(p) {
    var r = R.useState(-1), t = R.useState('');
    // MOCK(O1): the server decides (O1 allowed / reason)
    function go() { var busy = D.loan || D.pending || APP.S.user === 'review'; APP.open(busy ? 'cant-delete' : 'delete-confirm'); }
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('more.deleteMyAccount'), onBack: APP.back }),
      bottom: h(CS.BottomBar, { buttons: [{ label: tx('common.continue'), onClick: go }, { label: tx('more.iChangedMyMind'), variant: 'tertiary', onClick: APP.back }] }) },
      h(CS.Stack, { gap: 600, style: { padding: 'var(--space-600) 0 var(--space-800)' } },
        h(CS.PageHead, { title: tx('more.whyAreYouDeletingYour'), sub: tx('more.yourAnswerHelpsUsImprove') }),
        // Figma (63:5971): a divider under every reason, the last one too
        h('div', null, DELETE.map(function (x, i) { return h(CS.ListRow, { key: x, title: x, trailing: 'radio', on: r[0] === i, divider: true, onClick: function () { r[1](i); } }); })), pad(h(CS.TextArea, { label: tx('more.tellUsMoreOptional'), value: t[0], placeholder: tx('common.typeYourReason'), max: 500, onChange: t[1] }))));
  };
  APP.sheets['cant-delete'] = APP.sheet(function () {
    return { header: { title: tx('more.unableDeleteAccount') }, footer: { buttons: [{ label: tx('more.iUnderstand'), onClick: APP.close }] },
      body: pad(h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, tx('more.youStillHaveApplicationProgress')), { padding: 'var(--space-300) var(--cs-page-x) var(--space-600)' }) };
  });
  APP.sheets['delete-confirm'] = APP.sheet(function () {
    return { header: { title: tx('more.deleteYourAccount') },
      footer: { buttons: [{ label: tx('more.deleteAccount'), onClick: function () { APP.close(); setTimeout(function () { APP.open('delete-verify'); }, 260); } }, { label: tx('common.cancel'), variant: 'secondary', onClick: APP.close }] },
      body: pad(h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, tx('more.yourLoanHistoryDataAre')), { padding: 'var(--space-300) var(--cs-page-x) var(--space-600)' }) };
  });
  /* the account is gone (owner, 2026-12-23): its feedback page, over Home logged out */
  APP.screens['account-deleted'] = function AccountDeleted() {
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('more.deleteMyAccount'), onBack: false }), bottom: h(CS.BottomBar, { buttons: [{ label: tx('common.close'), onClick: APP.back }] }) },
      h('div', { className: 'cs-center' }, h(CS.Result, { art: 'loan-cancelled', title: tx('more.yourAccountDeleted'), body: tx('more.yourLoanHistoryDataAre2') })));
  };
  APP.sheets['delete-verify'] = APP.sheet(function () {
    var c = R.useState(''), auto = !/[?&]auto=0/.test(location.search);
    // MOCK(sample): types a sample code by itself (?auto=0 stops it); production sends A1 (purpose delete_account) on open and the user types the code
    R.useEffect(function () { if (!auto) return; var i = 0, s = '814270', id = setInterval(function () { i++; c[1](s.slice(0, i)); if (i >= 6) clearInterval(id); }, 280); return function () { clearInterval(id); }; }, []);
    // MOCK(delay): production sends O2 with the code and ends the session on 204
    R.useEffect(function () { if (c[0].length === 6) { var t = setTimeout(function () { APP.close(); APP.set({ user: 'guest', loan: 'none' }); APP.home(); APP.go('account-deleted'); }, 500); return function () { clearTimeout(t); }; } }, [c[0]]);
    return { header: { title: tx('common.verifyItsYou') },
      body: h(CS.Stack, { pad: true, gap: 600, style: { padding: 'var(--space-300) var(--cs-page-x) var(--space-800)' } },
        h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, tx('more.weSent6DigitCode', { phone: D.phoneMasked })),
        h(CS.OTP, { value: c[0], onChange: c[1], autoFocus: !auto }), h(T, { t: 'paragraph-xsmall', style: { color: 'var(--content-tertiary)' } }, tx('common.resendCode', { time: '0:59' }))) };
  });

  /* ——— System ——— */
  APP.screens.splash = function Splash(p) {
    var hold = (window.CS_TUNE || {}).net === 'hold' || !!p.params.loading, ld = R.useState(true);
    // MOCK(delay): the first call (P1) "returns" after 1.2 s (×3 on Tune → Network → Slow, never on Stuck loading); production leaves once
    // P1 has loaded (force update / maintenance first) and the logo is in — until then the logo's ring turns now and then (CS.Splash loading)
    R.useEffect(function () { if (hold) return; var t = setTimeout(function () { ld[1](false); }, 1200 * ((window.CS_TUNE || {}).net === 'slow' ? 3 : 1)); return function () { clearTimeout(t); }; }, []);
    var left = R.useRef(false);
    function leave() { if (p.params.stay || left.current) return; left.current = true; if (APP.S.stack.length > 1) APP.back(); else APP.home(); }   /* the first opening: permissions or Log in wait under it (app.js) */
    /* the app opens here, so it never gets stuck: loaded for 4 s and still here (the browser paused the animation) → Home anyway */
    R.useEffect(function () { if (ld[0]) return; var t = setTimeout(leave, 4000); return function () { clearTimeout(t); }; }, [ld[0]]);
    return h(CS.Page, { bg: 'primary', still: true }, h(CS.Splash, { loading: ld[0], onDone: leave }));
  };
  APP.screens.splash.fade = true;   // it fades out over the page under it instead of sliding away like "back" (CS.Pages)
  function sysPage(art, title, body, btn, act) {
    // MOCK(delay): "Try again" waits 0.9 s; production repeats the call that failed
    return function (p) { return h(CS.Page, { top: h(CS.NavBar, { title: 'PocoCash', onBack: APP.S.stack.length ? APP.back : false }), bottom: h(CS.BottomBar, { buttons: [{ label: btn, onClick: act || function () { APP.wait(900).then(function () { APP.S.stack.length ? APP.back() : APP.home(); }); } }] }) },
      h('div', { className: 'cs-center' }, h(CS.EmptyState, { art: art, title: title, body: body }))); };   /* art 120 (Art/Error, Offline, Page missing) */
  }
  tx.each(function () { APP.screens['system-error'] = sysPage('error', tx('more.somethingWentWrong'), tx('more.checkYourConnectionTryAgain'), tx('common.tryAgain')); });
  tx.each(function () { APP.screens['system-offline'] = sysPage('offline', tx('more.youreOffline'), tx('more.checkYourMobileDataWi'), tx('common.tryAgain')); });
  tx.each(function () { APP.screens['system-missing'] = sysPage('page-missing', tx('more.thisPageIsntAppYet'), tx('more.updatePococashLatestVersionGo'), tx('more.goBack'), function () { APP.S.stack.length ? APP.back() : APP.home(); }); });

  /* Rating (good 63:6460 · bad 63:6518): the question itself is on the loan request's feedback page (borrow-done, owner 2026-12-23) */
  function ratingSheet(title, text, yes, no) {
    return APP.sheet(function () { return { header: { title: title }, footer: { buttons: [yes, Object.assign({ variant: 'secondary' }, no)] },   /* Bottom bar Buttons=Two: Primary + Secondary */
      body: pad(h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, text), { padding: 'var(--space-300) var(--cs-page-x) var(--space-600)' }) }; });   /* Body pad 8 16 16 16 */
  }
  tx.each(function () { APP.sheets['rating-good'] = ratingSheet(tx('more.rateUsGooglePlay'), tx('more.takesFewSecondsHelpsOther'),
    { label: tx('more.rateGooglePlay'), onClick: function () { APP.close(); APP.toast(tx('more.thisOpensGooglePlay')); } }, { label: tx('common.notNow'), onClick: APP.close }); });
  tx.each(function () { APP.sheets['rating-bad'] = ratingSheet(tx('more.sorryHearThat'), tx('more.tellUsWhatWentWrong'),
    { label: tx('common.contactUs'), onClick: function () { APP.close(); APP.go('contact'); } }, { label: tx('common.notNow'), onClick: APP.close }); });
})();
