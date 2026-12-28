/* @handoff reference (behaviour) · mock (data) — data from API A4, B1, K1, K2, K3, K4, M2 */
/* CashSaya app — the Account tab (Figma "Account"; rebuilt on the brand top and the white sheet, owner 2026-12-23): logged out · logged in · log out
   sheet (95:9814) · inbox: unread (49:3616), read (81:7529), all caught up (81:7582), no messages (81:7637) · a message (49:3722 · no action
   81:7747 · overdue, borrowing paused 186:5). Tune → Inbox sets the messages. */
(function () {
  'use strict';
  var tx = window.CS_I18N.tx;   /* every text a person reads is a string: shared/strings/en.js, tl.js */
  var R = window.React, CS = window.CS, h = CS.h, T = CS.Text, D = window.CSD, APP = window.APP;
  var P = D.peso, P2 = D.peso2;

  /* the inbox: two sample messages, built from the numbers (Tune → Inbox: unread | read | empty) */
  function messages() {
    // MOCK(K1): sample messages built on the phone; K1 / K2 return them, written by the server (Tune → Inbox picks unread | read | empty)
    var mode = (window.CS_TUNE || {}).inbox || 'unread', L = D.loan, nx = L ? L.plan.rows[L.overdue ? 1 : 0] : null;
    var amt = L ? L.principal : 5000, first = (L ? L.plan : D.plan(amt)).rows[0], wallet = D.wallet.name + ' ••• ' + D.wallet.number.slice(-4);
    if (mode === 'empty') return [];
    var list = [
      /* the message is about the loan, not a limit (owner, 2026-11-18) — its numbers come from the loan Home shows */
      { id: 'approved', kind: tx('account.system'), date: new Date(2026, 10, 6), title: tx('account.yourLoanApproved'), body: tx('account.weApprovedYourLoanIts', { amount: P(amt), wallet: wallet }),
        text: [tx('account.goodNewsWeApprovedYour', { amount: P2(amt) }), tx('account.wereSendingUsuallyArrivesWithin', { wallet: wallet, amount: P2(first.amount), date: D.date(first.date) })], action: tx('account.viewLoan') },
      { id: 'due', kind: tx('account.reminder'), date: D.add(nx ? nx.date : D.add(D.today, 12), -3), title: tx('account.paymentDue3Days'),
        body: tx('account.yourPaymentDuePayEarly', { amount: P2(nx ? nx.amount : 1840), date: D.short(nx ? nx.date : D.add(D.today, 12)) }),
        text: [tx('account.yourPaymentDue', { amount: P2(nx ? nx.amount : 1840), date: D.date(nx ? nx.date : D.add(D.today, 12)) }), tx('account.payTimeAvoidLateFees')] }];
    if (D.pending && D.pending.state === 'review') list.shift();   /* still in review: nothing is approved yet (owner, 2026-12-28) */
    return list.map(function (m) { return Object.assign(m, { unread: mode === 'unread' && !APP._read[m.id] }); });
  }
  APP._read = {};
  APP.unread = function () { return messages().filter(function (m) { return m.unread; }).length; };

  /* the account loans are sent to. The transfer failed: the change also sends the loan again (fix), like Home's card.
     No longer supported: choose a new one. A loan already on its way keeps its own account, so a change is for the next one. */
  function payout() {
    var pend = D.pending && D.pending.state, own = APP.S.order.method;
    var row = function (x) { return Object.assign({ icon: own && own.kind === 'bank' ? 'landmark' : 'wallet', title: tx('common.whereWeSendYourLoan'), onClick: function () { APP.go('borrow-method', pend === 'failed' ? { fix: true } : {}); } }, x); };
    if (pend === 'failed') return row({ sub: tx('account.transferFailedChangeAccount'), tone: 'negative' });
    if (D.payoutUnsupported && !own) return row({ sub: tx('account.chooseNewAccount'), tone: 'negative' });
    return row({ sub: pend ? tx('account.nextLoan', { account: APP.payTo(own).short }) : APP.payTo(own).short });
  }
  /* Account (owner 2026-12-23, "A": the same black top and white sheet as Home and Pay — a tab, so no back button). Top: the logo and the theme
     switch, the masked number (→ Manage account). Sheet: a few plain rows, no titles — where the loan is sent (only
     once they have applied), Permissions, Language, Contact us, Help, About · Log out · the social accounts, the company and the version, split by grey bands (one above and one under Log out — owner).
     Logged out: a welcome with Log in; no payout account, Permissions or Log out. Messages (the inbox) isn't built yet: its row shows only with Tune → Messages on (APP.hasMessages). */
  APP.tabs.account = function Account(p) {
    // MOCK(delay): the masked number and the payout account are a skeleton until B1 returns
    var s = p.s, dark = s.theme === 'dark', ready = APP.useLoad('account'), guest = s.user === 'guest', ok = s.allowed, unread = !guest && APP.hasMessages() ? APP.unread() : 0;
    var go = function (id, params) { return function () { APP.go(id, params); }; };
    var head = guest ? h(CS.AccountHead, { title: tx('account.welcomePococash') }, h(CS.Button, { variant: 'onbrand', label: tx('common.logIn'), onClick: go('login') }))
      : h(CS.AccountHead, { loading: !ready, title: s.phoneMasked || D.phoneMasked, sub: tx('common.manageAccount'), onClick: go('manage') });
    /* only what people come back to do (owner 2026-12-23): anything read once — FAQs, scam tips, how to borrow more — is inside Help, and the
       documents, SEC and BIR are on About */
    var rows = [!guest && s.user !== 'new' ? (ready ? payout() : { icon: 'wallet', title: tx('common.whereWeSendYourLoan'), loading: true }) : null,
      !guest && s.user !== 'new' && APP.hasHistory() ? { icon: 'history', title: tx('common.loanHistory'), onClick: go('history') } : null,
      !guest && APP.hasMessages() ? { icon: 'mail', title: tx('account.messages'), value: unread ? tx('account.new', { n: unread }) : null, onClick: go('inbox') } : null,
      guest ? null : { icon: 'shield-check', title: tx('common.permissions'), value: ok.push && ok.locate ? null : !ok.push && !ok.locate ? tx('account.off', { n: 2 }) : ok.push ? tx('account.locationOff') : tx('account.notificationsOff'), onClick: go('app-permissions') },   /* owner, 2026-12-23 */
      { icon: 'globe', title: tx('common.language'), value: (window.CS_I18N.LANGS.filter(function (l) { return l.id === s.lang; })[0] || {}).name, onClick: go('app-language') },   /* owner, 2026-12-23 */
      { icon: 'headset', title: tx('common.contactUs'), onClick: go('contact') },
      { icon: 'circle-help', title: tx('common.help'), onClick: go('faqs') }, { icon: 'info', title: tx('common.aboutPococash'), onClick: go('about') }].filter(Boolean);
    var list = [h(CS.LinkSection, { key: 'do', rows: rows }),
      guest ? null : h(CS.LinkSection, { key: 'out', rows: [{ icon: 'log-out', title: tx('account.logOut'), trailing: 'none', onClick: function () { APP.open('logout'); } }] }),
      h(CS.AccountFoot, { key: 'foot', text: D.COMPANY.name + ' · v1.0.0', onSocial: function (x) { APP.toast(tx('common.thisOpens', { app: x.label })); } })].filter(Boolean);
    return h(CS.Page, { bg: 'brand', className: 'cs-home', still: true, scrollStyle: { overflow: 'hidden' } },
      h(CS.HomeStage, { header: h(CS.BrandHeader, { appName: 'PocoCash', title: tx('common.account'), action: h(CS.ThemeToggle, { dark: dark, onChange: function (d) { APP.setTheme(d ? 'dark' : 'light'); } }) }, head) },
        h('div', { className: 'cs-acctlist' }, list.reduce(function (out, k, i) { return out.concat(i ? [h(CS.Band, { key: 'b' + i }), k] : [k]); }, []))));
  };

  APP.sheets.logout = APP.sheet(function () {
    return { header: { title: tx('account.logOut2') },
      footer: { buttons: [{ label: tx('account.logOut'), onClick: function () { APP.close(); APP.set({ user: 'guest' }); APP.toast(tx('account.youreLoggedOut')); } }, { label: tx('common.cancel'), variant: 'secondary', onClick: APP.close }] },
      body: h('div', { className: 'cs-pad', style: { padding: 'var(--space-300) var(--cs-page-x) var(--space-600)' } }, h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, tx('account.youllNeedYourMobileNumber'))) };
  });

  /* Inbox */
  APP.screens.inbox = function Inbox(p) {
    // MOCK(delay): message cards are a skeleton until K1 returns
    var ready = APP.useLoad('inbox');
    var tb = R.useState(0), f = R.useState(0), all = messages(), tab = tb[0];
    var unread = all.filter(function (m) { return m.unread; }), read = all.filter(function (m) { return !m.unread; }), list = tab ? read : unread;
    function readAll() { unread.forEach(function (m) { APP._read[m.id] = true; }); f[1](f[0] + 1); APP.toast(tx('account.allMessagesMarkedAsRead')); }
    var empty = !all.length ? ['no-messages', tx('account.noMessagesYet'), tx('account.whenTheresNewsAboutYour')]
      : !list.length ? (tab ? ['no-messages', tx('account.noReadMessages'), tx('account.messagesYouveOpenedWillShow')] : ['caught-up', tx('account.youreAllCaughtUp'), tx('account.whenWeSendYouLoan')]) : null;
    /* the Unread / Read tabs sit under the bar, outside the list: a pull past the ends bounces only the messages (owner, 2026-11-20) */
    /* loading (owner 2026-11-21): the tabs real (no count yet), message cards shaped like MessageCard; no "Mark all read" */
    return h(CS.Page, { bg: 'canvas', top: [h(CS.NavBar, { key: 'n', title: tx('account.inbox'), onBack: APP.back }),
        h('div', { key: 't', style: { background: 'var(--bg-primary)', flex: 'none' } }, h(CS.Tabs, { items: [ready && all.length ? tx('account.unread', { n: unread.length }) : tx('account.unread2'), tx('account.read')], on: tab, onChange: tb[1] }))],
      over: ready && !tab && unread.length ? h(CS.FloatingPill, { label: tx('account.markAllRead'), icon: 'check', onClick: readAll }) : null },
      !ready ? h(CS.Placeholders, { className: 'cs-stack cs-gap-300 cs-pad', style: { padding: 'var(--space-600) var(--cs-page-x) 6rem' } }, [0, 1, 2, 3].map(function (i) { return h(CS.SkMessageCard, { key: i, i: i }); }))
      /* empty (81:7582 · 81:7637): tabs → 16 + a 106 spacer + 8 → the art */
      : empty ? h('div', { style: { paddingTop: 'calc(var(--space-600) + 6.625rem + var(--space-300))' } }, h(CS.EmptyState, { art: empty[0], title: empty[1], body: empty[2] }))
        : h(CS.Stack, { pad: true, gap: 300, style: { padding: 'var(--space-600) var(--cs-page-x) 6rem' } },
          list.map(function (m, i) { return h(CS.Rise, { key: m.id, i: i }, h(CS.MessageCard, { unread: m.unread, meta: m.kind + ' · ' + D.short(m.date), title: m.title, body: m.body,
            onClick: function () { APP._read[m.id] = true; APP.go('message', { id: m.id }); } })); }),
          h(T, { t: 'paragraph-xsmall', style: { color: 'var(--content-tertiary)', textAlign: 'center' } }, tx('account.youveReachedEnd'))));
  };
  APP.screens.message = function Message(p) {
    // MOCK(delay): the article is a skeleton until K2 returns
    var ready = APP.useLoad('message');
    var m = messages().filter(function (x) { return x.id === p.params.id; })[0] || messages()[0] || {}, L = D.loan, paused = m.id === 'approved' && L && L.overdue && !D.canBorrow;
    /* "View loan" opens the loan's record (with loan history off: the Pay tab for a loan being paid, or Home). A loan on its way has no page, so no button (owner, 2026-12-28) */
    var view = function () { if (L && !APP.hasHistory()) APP.tab('repay'); else if (L) APP.go('loan-record', { id: L.id }); else if (APP.hasHistory()) APP.go('history'); else APP.home(); };
    var action = paused ? { label: tx('common.payNow'), onClick: function () { APP.tab('repay'); } } : m.action && !(m.id === 'approved' && !L && D.pending) ? { label: m.action, onClick: m.id === 'approved' ? view : function () { APP.home(); } } : null;
    /* loading (owner 2026-11-21): meta line, the title as 2 bars, then 2 paragraphs; no bottom button until the message says which */
    if (!ready) return h(CS.Page, { top: h(CS.NavBar, { title: tx('account.message'), onBack: APP.back }) },
      h(CS.SkArticle, { titleSize: 'large', gap: 300, spacer: true, paragraphs: [3, 4] }));
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('account.message'), onBack: APP.back }), bottom: action ? h(CS.BottomBar, { buttons: [action] }) : null },
      /* Body (49:3722 · 186:7): lines 8 apart, an 8 spacer after the Heading/Large title; the overdue note is a plain red line */
      h(CS.Article, { meta: m.kind + ' · ' + (m.date ? D.date(m.date) : ''), title: m.title, titleSize: 'large', gap: 300 },
        h('div', { key: 'sp', style: { height: 'var(--space-300)' } }),
        (m.text || []).map(function (x, i) { return h(T, { key: 'p' + i, t: 'paragraph-medium', as: 'p' }, x); }),
        paused ? h(T, { key: 'n', t: 'paragraph-medium', as: 'p', style: { color: 'var(--content-negative)' } }, tx('account.youHaveOverduePaymentSo', { amount: P2(L.dueNow) })) : null));
  };
})();
