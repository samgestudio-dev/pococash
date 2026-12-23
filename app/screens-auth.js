/* @handoff reference (behaviour) · mock (data) — data from API A1, A2, A5, A6, M1, M2 */
/* CashSaya app — logging in (Figma "Auth": log in, sending, code, too many tries, permissions) and contact. The flow (owner, 2026-12-23): the first opening →
   permissions → Log in → sending → code → a new user: applying, step 1 · a returning user: Home. Tune → Verification code picks what the code does, Tune → Who logs in, who it is. */
(function () {
  'use strict';
  var R = window.React, CS = window.CS, h = CS.h, T = CS.Text, D = window.CSD, APP = window.APP;
  function onTune(k) { return (window.CS_TUNE || {})[k]; }

  /* Log in (43:1095 · error 43:1151 · consent toast 43:1201) */
  APP.screens.login = function Login(p) {
    var v = R.useState((p.params && p.params.value) || ''), num = v[0], c = R.useState(true), agreed = c[0], e = R.useState(false), err = e[0];
    var digits = APP.mobile(num), fmt = CS.phoneShow(digits);   /* 917 123 4567 or 0917 123 4567 (owner's field list 028) */
    function go() {
      if (!agreed) { APP.toast('Tick the box to agree to the terms first.', { icon: 'info' }); return; }
      if (!/^0?9\d{9}$/.test(digits)) { e[1](true); return; }
      APP.go('sending', { next: 'otp' });
    }
    return h(CS.Page, { top: h(CS.NavBar, { title: 'Log in', onBack: p.s.first ? false : APP.back }),
      bottom: h(CS.BottomBar, { buttons: [{ label: 'Continue', onClick: go }] },
        h(CS.Consent, { on: agreed, onChange: c[1] }, 'I agree to the ', h('a', { className: 'cs-link', onClick: function (x) { x.stopPropagation(); APP.go('legal', { doc: 'terms' }); } }, 'Terms of Service'), ' and the ',
          h('a', { className: 'cs-link', onClick: function (x) { x.stopPropagation(); APP.go('legal', { doc: 'privacy' }); } }, 'Privacy & Data Collection Policy'), '.')) },
      h(CS.Stack, { gap: 600, style: { padding: 'var(--space-600) 0' } },
        /* the title and the line under it sit straight in Body, 16 apart (43:1095): PageHead gap 600 */
        h(CS.PageHead, { title: 'Log in or sign up', sub: 'Enter your mobile number and we’ll text you a security code.', gap: 600 }),
        h('div', { className: 'cs-pad cs-stack cs-gap-600' },
          h(CS.TextField, { label: 'Mobile number', prefix: '+63', placeholder: '917 123 4567', value: fmt, inputMode: 'numeric', autoFocus: true, onChange: function (x) { v[1](APP.mobile(x)); e[1](false); },
            error: err, helper: err ? 'Enter your mobile number, like 917 123 4567 or 0917 123 4567.' : null }),
          /* owner, 2026-11-20: underlined (Figma 43:1143), and it opens the change-number flow — previous number → selfie → face check → new
             number + code (the Account flow, phone-*); at the end it comes back here with the new number filled in */
          h('button', { type: 'button', className: 'cs-t-label-small', style: { alignSelf: 'flex-start', textDecoration: 'underline' }, onClick: function () { APP.go('phone-old', { from: 'login' }); } }, 'No longer have access to your number?'))));
  };
  /* Sending your code (43:1259): a short wait, then the code page */
  APP.screens.sending = function Sending(p) {
    // MOCK(delay): a fixed 1.6 s; production moves on when A1 returns (and shows its error if it fails)
    R.useEffect(function () { var t = setTimeout(function () { APP.set(function (s) { var st = s.stack.slice(0, -1); return { stack: st.concat([{ name: p.params.next || 'otp', key: 'otp-' + Date.now(), params: {} }]) }; }); }, 1600); return function () { clearTimeout(t); }; }, []);
    return h(CS.Page, { top: h(CS.NavBar, { title: 'Log in', onBack: APP.back }) },
      h('div', { className: 'cs-center' }, h(CS.Result, { art: 'sending-code', artSize: 160, title: 'Sending your code…', body: 'This may take a few seconds.' })));
  };
  APP.screens.sending.keyboard = true;   /* the keyboard stays up for the code */
  /* The code is right (owner, 2026-12-23): a new user starts applying at once, with Home behind it; a returning user lands on Home */
  // MOCK(A2): isNewUser says who it is; here the first opening is a new user, any later log in a returning one (Tune → Who logs in decides it).
  // Home's state comes from B1; here it is Tune's account state
  function loggedIn() {
    var who = onTune('who'), isNew = who === 'new' || (who !== 'returning' && APP.S.first), u = onTune('user');
    APP.opened('in');
    APP.set({ first: false, tab: 'home', user: isNew ? 'new' : !u || u === 'guest' || u === 'new' ? 'approved' : u });
    if (isNew) APP.reset(onTune('estimate') === 'on' ? 'kyc-estimate' : 'kyc-info'); else APP.home();   /* the same first page as Home's "Check your limit" */
  }
  /* Verification code (43:1275 · error 43:1377 · resent 43:1465 · too many tries 187:1613) */
  APP.screens.otp = function Otp(p) {
    /* the opening state: params.state (Dev Mode: 'error' | 'locked') or the older params.locked */
    var p0 = p.params || {}, s0 = p0.locked || p0.state === 'locked' ? 'locked' : p0.state === 'error' ? 'error' : 'normal';
    var v = R.useState(''), code = v[0], st = R.useState(s0), state = st[0], ch = R.useState(0), way = ch[0], t = R.useState(59), sec = t[0], tries = R.useRef(0);
    R.useEffect(function () { var i = setInterval(function () { t[1](function (x) { return Math.max(0, x - 1); }); }, 1000); return function () { clearInterval(i); }; }, []);
    var locked = state === 'locked';
    function change(x) {
      v[1](x); if (state === 'error') st[1]('normal');
      if (x.length < 6) return;
      // MOCK(A2): the server checks the code (WRONG_CODE { triesLeft }, LOCKED { retryIn }); Tune and '000000' fake it here
      if ((onTune('otp') === 'wrong' && tries.current === 0) || x === '000000') { tries.current++; st[1](tries.current >= 5 ? 'locked' : 'error'); return; }
      loggedIn();
    }
    var ways = ['SMS', 'Call', 'Viber', 'WhatsApp'];
    return h(CS.Page, { top: h(CS.NavBar, { title: 'Verification code', onBack: APP.back }) },
      h(CS.Stack, { pad: true, gap: 600, style: { padding: 'var(--space-600) var(--cs-page-x)' } },
        h(T, { t: 'heading-medium', as: 'h1', style: { margin: 0 } }, 'Enter the 6-digit code sent to ' + D.phone),
        h(CS.OTP, { value: locked ? '' : code, onChange: change, state: locked ? 'disabled' : state, autoFocus: true }),
        locked ? h(T, { t: 'paragraph-small', style: { color: 'var(--content-negative)' } }, 'Too many tries. You can try again in 10:00.')
          : state === 'error' ? h(T, { t: 'paragraph-small', style: { color: 'var(--content-negative)' } }, 'Incorrect code. Please try again.') : null,
        h(T, { t: 'paragraph-xsmall', style: { color: locked ? 'var(--content-state-disabled)' : 'var(--content-tertiary)' } }, 'Didn’t get it? Resend in ' + (locked ? '10:00' : '0:' + String(sec).padStart(2, '0'))),
        h('div', { style: { display: 'flex', gap: 'var(--space-500)' } },
          h(CS.PillButton, { label: 'Resend', size: 'small', disabled: locked || sec > 0, onClick: function () { t[1](59); APP.toast('We sent a new code by ' + ways[way] + '.'); } }),
          h(CS.PillButton, { label: 'Use a different number', disabled: locked, onClick: APP.back })),
        h(CS.Stack, { gap: 300 }, h(T, { t: 'label-medium', style: { color: locked ? 'var(--content-state-disabled)' : null } }, 'Get the code another way'),
          h('div', { className: 'cs-chips' }, ways.map(function (w, i) { return h(CS.Chip, { key: w, label: w, on: !locked && i === way, disabled: locked, onClick: function () { ch[1](i); t[1](59); APP.toast('We sent a new code by ' + w + '.'); } }); })))));
  };
  /* Permissions (43:1567): the first page of the first opening (owner, 2026-12-23), so no back arrow; then Log in */
  APP.screens.permission = function Permission(p) {
    var c = R.useState(true), on = c[0];
    /* what the app asks for (owner's field list 028, 2026-12-22): location and calendar are needed, the rest can be left off */
    var rows = [['map-pin', 'Location', 'To confirm you’re in the Philippines', 1], ['calendar', 'Calendar', 'To add your payment dates', 1], ['message-circle', 'SMS', 'To check your activity and prevent fraud'],
      ['smartphone', 'App usage', 'To check for fraud risks. You turn this on in Settings'], ['camera', 'Camera', 'To take photos of your ID and a selfie']];
    // MOCK(A5, A6): nobody is logged in yet: production keeps the answer on the phone and sends it once A2 has succeeded; "Agree and continue" opens the system's prompts
    function done() { APP.opened('asked'); APP.set({ first: true }); APP.reset('login'); }
    return h(CS.Page, { top: h(CS.NavBar, { title: 'Permissions', onBack: false }),
      bottom: h(CS.BottomBar, { buttons: [{ label: 'Agree and continue', disabled: !on, onClick: done }, { label: 'Not now', variant: 'tertiary', onClick: done }] },
        h(CS.Consent, { on: on, onChange: c[1] }, 'I agree to the ', h('a', { className: 'cs-link' }, 'Privacy & Data Collection Policy'), ' and allow PocoCash to use these permissions.')) },
      h(CS.Art, { name: 'hero-permissions', className: 'cs-hero__art' }),
      h(CS.Stack, { gap: 300, style: { padding: 'var(--space-800) 0 var(--space-300)' } }, h(CS.PageHead, { title: 'Permissions we need', sub: 'We only use them for the reasons below. You can change them anytime in your phone settings.' })),
      rows.map(function (r) { return h(CS.ListRow, { key: r[1], icon: r[0], title: r[1], sub: (r[3] ? '' : 'Optional · ') + r[2], trailing: 'none' }); }));
  };
  /* Contact us (61:6065) — WhatsApp shows its own logo, at icon size so the rows line up (owner 2026-11-20) */
  APP.screens.contact = function Contact() {
    return h(CS.Page, { top: h(CS.NavBar, { title: 'Contact us', onBack: APP.back }) },
      h(CS.Stack, { gap: 600, style: { padding: 'var(--space-600) 0' } },
        h(CS.PageHead, { title: 'We’re here to help', sub: 'Every day, 8 AM – 8 PM' }),
        h('div', null,
          h(CS.ListRow, { icon: 'message-circle', title: 'Chat with us', sub: 'Usually replies in a few minutes', onClick: function () { APP.go('chat'); } }),
          h(CS.ListRow, { icon: 'phone', title: 'Hotline', sub: 'Tap to call', value: '(02) 8000 0000', trailing: 'value', onClick: function () { APP.toast('Calling (02) 8000 0000…', { icon: 'phone' }); } }),
          h(CS.ListRow, { icon: 'mail', title: 'Email', sub: 'Tap to copy', value: 'help@pococash.ph', trailing: 'value', onClick: function () { APP.toast('Email address copied.', { icon: 'copy' }); } }),
          h(CS.ListRow, { icon: 'whatsapp', title: 'WhatsApp', sub: 'Tap to open', value: '0917 000 0000', trailing: 'value', onClick: function () { APP.toast('Opening WhatsApp…', { icon: 'whatsapp' }); } }))));
  };
})();
