/* @handoff reference (behaviour) · mock (data) — data from API A4, B1, K1, K2, K3, K4, M2 */
/* CashSaya app — the Account tab (Figma "Account"): logged out (49:3091) · logged in (49:3300, the theme switch in the header — owner; Follow us
   above Log out, owner 2026-11-20) · log out
   sheet (95:9814) · inbox: unread (49:3616), read (81:7529), all caught up (81:7582), no messages (81:7637) · a message (49:3722 · no action
   81:7747 · overdue, borrowing paused 186:5). Tune → Inbox sets the messages. */
(function () {
  'use strict';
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
      { id: 'approved', kind: 'System', date: new Date(2026, 10, 6), title: 'Your loan is approved', body: 'We approved your ' + P(amt) + ' loan. It’s on its way to ' + wallet + '.',
        text: ['Good news! We approved your ' + P2(amt) + ' loan.', 'We’re sending it to ' + wallet + '. It usually arrives within 2 hours. Your first payment is ' + P2(first.amount) + ' on ' + D.date(first.date) + '.'], action: 'View loan' },
      { id: 'due', kind: 'Reminder', date: D.add(nx ? nx.date : D.add(D.today, 12), -3), title: 'Payment due in 3 days',
        body: 'Your ' + P2(nx ? nx.amount : 1840) + ' payment is due on ' + D.short(nx ? nx.date : D.add(D.today, 12)) + '. Pay early to save on interest.',
        text: ['Your ' + P2(nx ? nx.amount : 1840) + ' payment is due on ' + D.date(nx ? nx.date : D.add(D.today, 12)) + '.', 'Pay on time to avoid late fees. You can pay from the Pay tab.'] }];
    return list.map(function (m) { return Object.assign(m, { unread: mode === 'unread' && !APP._read[m.id] }); });
  }
  APP._read = {};
  APP.unread = function () { return messages().filter(function (m) { return m.unread; }).length; };

  APP.tabs.account = function Account(p) {
    // MOCK(delay): the header number and the stat values are a skeleton until B1 returns
    var s = p.s, dark = s.theme === 'dark', ready = APP.useLoad('account');
    var help = { title: 'Help and support', rows: [{ icon: 'book-open', title: 'FAQs', onClick: function () { APP.go('faqs'); } },
      { icon: 'headset', title: 'Contact us', value: '8 AM – 8 PM', onClick: function () { APP.go('contact'); } },
      { icon: 'info', title: 'About CashSaya', value: 'v1.0.0', onClick: function () { APP.go('about'); } }] };
    /* Follow us (owner 2026-11-20: Instagram, Facebook, YouTube — moved here from About) */
    var follow = h(CS.FollowUs, { onOpen: function (x) { APP.toast('This opens ' + x.label + '.'); } });
    if (s.user === 'guest') return h(CS.Page, { gradient: true, bg: 'canvas' },
      /* Body gap 16 (49:3098); "Log in" fills the width under the head (Header: head → button 16) */
      h(CS.Stack, { gap: 600, style: { padding: 'var(--space-600) 0 var(--space-800)' } },
        h(CS.AccountHeader, { big: true, title: 'Welcome to CashSaya', sub: 'Log in to see your limit and loans.', actions: h(CS.Avatar, { size: 64 }) }),
        h('div', { className: 'cs-pad cs-stack' }, h(CS.PillButton, { label: 'Log in', variant: 'primary', size: 'large', onClick: function () { APP.go('login'); } })),
        h('div', { className: 'cs-pad' }, h(CS.GroupCard, help)),
        h('div', { className: 'cs-pad' }, follow)));
    var unread = APP.unread(), loans = D.loan || D.pending ? 1 : 0;
    var actions = [h(CS.CircleButton, { key: 'c', icon: 'headset', look: 'floating', label: 'Contact us', onClick: function () { APP.go('contact'); } }),
      h(CS.ThemeToggle, { key: 't', dark: dark, onChange: function (d) { APP.setTheme(d ? 'dark' : 'light'); } })];
    /* loading (owner 2026-11-21): the masked number and the two stat values are bars; the header actions, the stat labels, the groups, Follow us and Log out stay real */
    return h(CS.Page, { gradient: true, bg: 'canvas' },
      h(CS.Stack, { gap: 600, style: { padding: 'var(--space-600) 0 var(--space-800)' } },
        ready ? h(CS.AccountHeader, { title: D.phoneMasked, actions: actions }) : h(CS.SkAccountHeader, { actions: actions }),
        h('div', { className: 'cs-pad' }, ready ? h(CS.StatCard, { stats: [[String(loans), loans === 1 ? 'Active loan' : 'Active loans'], [String(unread), 'Messages']],
          onStat: function (i) { if (i) APP.go('inbox'); else if (APP.hasHistory()) APP.go('history'); else if (D.loan) APP.tab('repay'); else if (D.pending) APP.go('loan', { id: 'pending' }); }, footer: 'Pay on time to grow your limit', onFooter: function () { APP.go('faq', { id: 'limit' }); } })
          : h(CS.SkStatCard, { labels: [loans === 1 ? 'Active loan' : 'Active loans', 'Messages'], footer: 'Pay on time to grow your limit' })),
        /* Groups (95:9602): the two cards 12 apart */
        h(CS.Stack, { pad: true, gap: 500 }, h(CS.GroupCard, { title: 'Account', rows: [{ icon: 'settings', title: 'Manage account', onClick: function () { APP.go('manage'); } },
          { icon: 'smartphone', title: 'Change phone number', onClick: function () { APP.go('phone-old'); } }] }),
          h(CS.GroupCard, help)),
        /* Bottom (49:3534): Follow us, then Log out — a white block button (95:9734) that fills the width */
        h(CS.Stack, { pad: true, gap: 800 }, follow, h(CS.CardButton, { label: 'Log out', onClick: function () { APP.open('logout'); } }))));
  };

  APP.sheets.logout = APP.sheet(function () {
    return { header: { title: 'Log out?' },
      footer: { buttons: [{ label: 'Log out', onClick: function () { APP.close(); APP.set({ user: 'guest' }); APP.toast('You’re logged out.'); } }, { label: 'Cancel', variant: 'secondary', onClick: APP.close }] },
      body: h('div', { className: 'cs-pad', style: { padding: 'var(--space-300) var(--cs-page-x) var(--space-600)' } }, h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, 'You’ll need your mobile number and a security code to log back in.')) };
  });

  /* Inbox */
  APP.screens.inbox = function Inbox(p) {
    // MOCK(delay): message cards are a skeleton until K1 returns
    var ready = APP.useLoad('inbox');
    var tb = R.useState(0), f = R.useState(0), all = messages(), tab = tb[0];
    var unread = all.filter(function (m) { return m.unread; }), read = all.filter(function (m) { return !m.unread; }), list = tab ? read : unread;
    function readAll() { unread.forEach(function (m) { APP._read[m.id] = true; }); f[1](f[0] + 1); APP.toast('All messages marked as read.'); }
    var empty = !all.length ? ['no-messages', 'No messages yet', 'When there’s news about your loan or a new offer, we’ll message you here.']
      : !list.length ? (tab ? ['no-messages', 'No read messages', 'Messages you’ve opened will show here.'] : ['caught-up', 'You’re all caught up', 'When we send you a loan update or an offer, it will show here.']) : null;
    /* the Unread / Read tabs sit under the bar, outside the list: a pull past the ends bounces only the messages (owner, 2026-11-20) */
    /* loading (owner 2026-11-21): the tabs real (no count yet), message cards shaped like MessageCard; no "Mark all read" */
    return h(CS.Page, { bg: 'canvas', top: [h(CS.NavBar, { key: 'n', title: 'Inbox', onBack: APP.back }),
        h('div', { key: 't', style: { background: 'var(--bg-primary)', flex: 'none' } }, h(CS.Tabs, { items: [ready && all.length ? 'Unread (' + unread.length + ')' : 'Unread', 'Read'], on: tab, onChange: tb[1] }))],
      over: ready && !tab && unread.length ? h(CS.FloatingPill, { label: 'Mark all read', icon: 'check', onClick: readAll }) : null },
      !ready ? h(CS.Placeholders, { className: 'cs-stack cs-gap-300 cs-pad', style: { padding: 'var(--space-600) var(--cs-page-x) 6rem' } }, [0, 1, 2, 3].map(function (i) { return h(CS.SkMessageCard, { key: i, i: i }); }))
      /* empty (81:7582 · 81:7637): tabs → 16 + a 106 spacer + 8 → the art */
      : empty ? h('div', { style: { paddingTop: 'calc(var(--space-600) + 6.625rem + var(--space-300))' } }, h(CS.EmptyState, { art: empty[0], title: empty[1], body: empty[2] }))
        : h(CS.Stack, { pad: true, gap: 300, style: { padding: 'var(--space-600) var(--cs-page-x) 6rem' } },
          list.map(function (m, i) { return h(CS.Rise, { key: m.id, i: i }, h(CS.MessageCard, { unread: m.unread, meta: m.kind + ' · ' + D.short(m.date), title: m.title, body: m.body,
            onClick: function () { APP._read[m.id] = true; APP.go('message', { id: m.id }); } })); }),
          h(T, { t: 'paragraph-xsmall', style: { color: 'var(--content-tertiary)', textAlign: 'center' } }, 'You’ve reached the end.')));
  };
  APP.screens.message = function Message(p) {
    // MOCK(delay): the article is a skeleton until K2 returns
    var ready = APP.useLoad('message');
    var m = messages().filter(function (x) { return x.id === p.params.id; })[0] || messages()[0] || {}, L = D.loan, paused = m.id === 'approved' && L && L.overdue && !D.canBorrow;
    /* "View loan" opens the loan's record (with loan history off: the Pay tab for a loan being paid, the pending loan's details, or Home) */
    var view = function () { if (L && !APP.hasHistory()) APP.tab('repay'); else if (L || D.pending) APP.go('loan', { id: L ? L.id : 'pending' }); else if (APP.hasHistory()) APP.go('history'); else APP.home(); };
    var action = paused ? { label: 'Pay now', onClick: function () { APP.tab('repay'); } } : m.action ? { label: m.action, onClick: m.id === 'approved' ? view : function () { APP.home(); } } : null;
    /* loading (owner 2026-11-21): meta line, the title as 2 bars, then 2 paragraphs; no bottom button until the message says which */
    if (!ready) return h(CS.Page, { top: h(CS.NavBar, { title: 'Message', onBack: APP.back }) },
      h(CS.SkArticle, { titleSize: 'large', gap: 300, spacer: true, paragraphs: [3, 4] }));
    return h(CS.Page, { top: h(CS.NavBar, { title: 'Message', onBack: APP.back }), bottom: action ? h(CS.BottomBar, { buttons: [action] }) : null },
      /* Body (49:3722 · 186:7): lines 8 apart, an 8 spacer after the Heading/Large title; the overdue note is a plain red line */
      h(CS.Article, { meta: m.kind + ' · ' + (m.date ? D.date(m.date) : ''), title: m.title, titleSize: 'large', gap: 300 },
        h('div', { key: 'sp', style: { height: 'var(--space-300)' } }),
        (m.text || []).map(function (x, i) { return h(T, { key: 'p' + i, t: 'paragraph-medium', as: 'p' }, x); }),
        paused ? h(T, { key: 'n', t: 'paragraph-medium', as: 'p', style: { color: 'var(--content-negative)' } }, 'You have an overdue payment, so borrowing is paused. Pay ' + P2(L.dueNow) + ' to borrow again.') : null));
  };
})();
