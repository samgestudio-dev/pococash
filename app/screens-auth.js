/* @handoff reference (behaviour) · mock (data) — data from API A1, A2, A5, A6, M1, M2 */
/* CashSaya app — logging in (Figma "Auth": log in, sending, code, too many tries, permissions) and contact. The flow (owner, 2026-12-23): the first opening →
   permissions → Log in → sending → code → a new user: applying, step 1 · a returning user: Home. Tune → Verification code picks what the code does, Tune → Who logs in, who it is. */
(function () {
  'use strict';
  var I18N = window.CS_I18N, tx = I18N.tx;   /* every text a person reads is a string: shared/strings/en.js, tl.js */
  var R = window.React, CS = window.CS, h = CS.h, T = CS.Text, D = window.CSD, APP = window.APP;
  function onTune(k) { return (window.CS_TUNE || {})[k]; }

  /* Log in (43:1095 · error 43:1151 · consent toast 43:1201) */
  APP.screens.login = function Login(p) {
    var v = R.useState((p.params && p.params.value) || ''), num = v[0], c = R.useState(true), agreed = c[0], e = R.useState(false), err = e[0];
    var digits = APP.mobile(num), fmt = CS.phoneShow(digits);   /* 917 123 4567 or 0917 123 4567 (owner's field list 028) */
    function go() {
      if (!agreed) { APP.toast(tx('login.tickBoxAgreeTermsFirst'), { icon: 'info' }); return; }
      if (!/^0?9\d{9}$/.test(digits)) { e[1](true); return; }
      APP.go('sending', { next: 'otp' });
    }
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.logIn'), onBack: p.s.first ? false : APP.back }),
      bottom: h(CS.BottomBar, { buttons: [{ label: tx('common.continue'), onClick: go }] },
        h(CS.Consent, { on: agreed, onChange: c[1] }, tx('login.iAgree', {
          terms: h('a', { className: 'cs-link', onClick: function (x) { x.stopPropagation(); APP.go('legal', { doc: 'terms' }); } }, tx('common.termsService')),
          privacy: h('a', { className: 'cs-link', onClick: function (x) { x.stopPropagation(); APP.go('legal', { doc: 'privacy' }); } }, tx('common.privacyDataCollectionPolicy')) }))) },
      h(CS.Stack, { gap: 600, style: { padding: 'var(--space-600) 0' } },
        /* the title and the line under it sit straight in Body, 16 apart (43:1095): PageHead gap 600 */
        h(CS.PageHead, { title: tx('common.logSignUp'), sub: tx('login.enterYourMobileNumberWell'), gap: 600 }),
        h('div', { className: 'cs-pad cs-stack cs-gap-600' },
          h(CS.TextField, { label: tx('common.mobileNumber'), prefix: '+63', placeholder: '917 123 4567', value: fmt, inputMode: 'numeric', autoFocus: true, onChange: function (x) { v[1](APP.mobile(x)); e[1](false); },
            error: err, helper: err ? tx('login.enterYourMobileNumberLike') : null }),
          /* owner, 2026-11-20: underlined (Figma 43:1143), and it opens the change-number flow — previous number → selfie → face check → new
             number + code (the Account flow, phone-*); at the end it comes back here with the new number filled in */
          h('button', { type: 'button', className: 'cs-t-label-small', style: { alignSelf: 'flex-start', textDecoration: 'underline' }, onClick: function () { APP.go('phone-old', { from: 'login' }); } }, tx('login.noLongerHaveAccessYour')))));
  };
  /* Sending your code (43:1259): a short wait, then the code page */
  APP.screens.sending = function Sending(p) {
    // MOCK(delay): a fixed 1.6 s; production moves on when A1 returns (and shows its error if it fails)
    R.useEffect(function () { var t = setTimeout(function () { APP.set(function (s) { var st = s.stack.slice(0, -1); return { stack: st.concat([{ name: p.params.next || 'otp', key: 'otp-' + Date.now(), params: {} }]) }; }); }, 1600); return function () { clearTimeout(t); }; }, []);
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.logIn'), onBack: APP.back }) },
      h('div', { className: 'cs-center' }, h(CS.Result, { art: 'sending-code', artSize: 160, title: tx('login.sendingYourCode'), body: tx('login.thisMayTakeFewSeconds') })));
  };
  APP.screens.sending.keyboard = true;   /* the keyboard stays up for the code */
  /* The code is right (owner, 2026-12-23): a new user starts applying at once, with Home behind it; a returning user lands on Home */
  // MOCK(A2): isNewUser says who it is; here the first opening is a new user, any later log in a returning one (Tune → Who logs in decides it).
  // Home's state comes from B1; here it is Tune's account state
  function loggedIn() {
    var who = onTune('who'), isNew = who === 'new' || (who !== 'returning' && APP.S.first), u = onTune('user');
    APP.opened('in');
    APP.set({ first: false, tab: 'home', user: isNew ? 'new' : !u || u === 'guest' || u === 'new' ? 'approved' : u });
    if (isNew) APP.reset(onTune('estimate') === 'on' ? 'kyc-estimate' : 'kyc-info'); else APP.home();   /* the same first page as Home's "Get started" */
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
    var ways = [tx('common.sms'), tx('common.call'), 'Viber', 'WhatsApp'];
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.verificationCode'), onBack: APP.back }) },
      h(CS.Stack, { pad: true, gap: 600, style: { padding: 'var(--space-600) var(--cs-page-x)' } },
        h(T, { t: 'heading-medium', as: 'h1', style: { margin: 0 } }, tx('login.enter6DigitCodeSent', { phone: D.phone })),
        h(CS.OTP, { value: locked ? '' : code, onChange: change, state: locked ? 'disabled' : state, autoFocus: true }),
        locked ? h(T, { t: 'paragraph-small', style: { color: 'var(--content-negative)' } }, tx('login.tooManyTriesYouCan', { time: '10:00' }))
          : state === 'error' ? h(T, { t: 'paragraph-small', style: { color: 'var(--content-negative)' } }, tx('common.incorrectCodePleaseTryAgain')) : null,
        h(T, { t: 'paragraph-xsmall', style: { color: locked ? 'var(--content-state-disabled)' : 'var(--content-tertiary)' } }, tx('common.didntGetResend', { time: locked ? '10:00' : '0:' + String(sec).padStart(2, '0') })),
        h('div', { style: { display: 'flex', gap: 'var(--space-500)' } },
          h(CS.PillButton, { label: tx('common.resend'), size: 'small', disabled: locked || sec > 0, onClick: function () { t[1](59); APP.toast(tx('common.weSentNewCode2', { way: ways[way] })); } }),
          h(CS.PillButton, { label: tx('common.useDifferentNumber'), disabled: locked, onClick: APP.back })),
        h(CS.Stack, { gap: 300 }, h(T, { t: 'label-medium', style: { color: locked ? 'var(--content-state-disabled)' : null } }, tx('common.getCodeAnotherWay')),
          h('div', { className: 'cs-chips' }, ways.map(function (w, i) { return h(CS.Chip, { key: w, label: w, on: !locked && i === way, disabled: locked, onClick: function () { ch[1](i); t[1](59); APP.toast(tx('common.weSentNewCode2', { way: w })); } }); })))));
  };
  /* Choose a language (owner, 2026-12-23): the first page of the first opening, so no back arrow; then Permissions. A tap changes the page at once; the phone's own
     language is ticked to begin with. Later: Account → Language (screens-more.js). The languages' names are never translated. */
  APP.languageRows = function (onPick) {
    return I18N.LANGS.map(function (l, i) { return h(CS.ListRow, { key: l.id, title: l.name, sub: l.id === 'tl' ? tx('common.taglishAbout') : null, trailing: 'radio', on: APP.S.lang === l.id, divider: i < I18N.LANGS.length - 1, onClick: function () { onPick(l.id); } }); });
  };
  APP.screens.language = function Language() {
    R.useEffect(function () { if (!APP._langAsked) { APP._langAsked = true; if (!I18N.forced && !I18N.saved()) I18N.set(I18N.phone()); } }, []);
    function done() { APP.setLang(I18N.lang); APP.opened('lang'); APP.reset('permission'); }
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.language'), onBack: false }), bottom: h(CS.BottomBar, { buttons: [{ label: tx('common.continue'), onClick: done }] }) },
      h(CS.Stack, { gap: 600, style: { padding: 'var(--space-600) 0' } },
        h(CS.PageHead, { title: tx('login.chooseLanguage'), sub: tx('login.changeLanguageAnytime') }),
        h('div', null, APP.languageRows(APP.setLang))));
  };
  /* Permissions (43:1567): the second page of the first opening (owner, 2026-12-23), so no back arrow; then Log in */
  APP.screens.permission = function Permission(p) {
    var c = R.useState(true), on = c[0];
    /* what the app asks for (owner's field list 028, 2026-12-22): location and calendar are needed, the rest can be left off */
    var rows = [['map-pin', tx('common.location'), tx('common.confirmYourePhilippines'), 1], ['calendar', tx('login.calendar'), tx('login.addYourPaymentDates'), 1], ['message-circle', tx('common.sms'), tx('login.checkYourActivityPreventFraud')],
      ['smartphone', tx('login.appUsage'), tx('login.checkFraudRisksYouTurn')], ['camera', tx('login.camera'), tx('login.takePhotosYourIdSelfie')]];
    // MOCK(A5, A6): nobody is logged in yet: production keeps the answer on the phone and sends it once A2 has succeeded; "Agree and continue" opens the system's prompts
    function done() { APP.opened('asked'); APP.set({ first: true }); APP.reset('login'); }
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.permissions'), onBack: false }),
      bottom: h(CS.BottomBar, { buttons: [{ label: tx('login.agreeContinue'), disabled: !on, onClick: done }, { label: tx('common.notNow'), variant: 'tertiary', onClick: done }] },
        h(CS.Consent, { on: on, onChange: c[1] }, tx('login.iAgreeAllowPococashUse', { privacy: h('a', { className: 'cs-link' }, tx('common.privacyDataCollectionPolicy')) }))) },
      h(CS.Art, { name: 'hero-permissions', className: 'cs-hero__art' }),
      h(CS.Stack, { gap: 300, style: { padding: 'var(--space-800) 0 var(--space-300)' } }, h(CS.PageHead, { title: tx('login.permissionsWeNeed'), sub: tx('login.weOnlyUseThemReasons') })),
      rows.map(function (r) { return h(CS.ListRow, { key: r[1], icon: r[0], title: r[1], sub: r[3] ? r[2] : tx('login.optional', { reason: r[2] }), trailing: 'none' }); }));
  };
  /* Contact us (61:6065) — WhatsApp shows its own logo, at icon size so the rows line up (owner 2026-11-20) */
  APP.screens.contact = function Contact() {
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.contactUs'), onBack: APP.back }) },
      h(CS.Stack, { gap: 600, style: { padding: 'var(--space-600) 0' } },
        h(CS.PageHead, { title: tx('login.wereHereHelp'), sub: tx('login.everyDay8Am8') }),
        h('div', null,
          h(CS.ListRow, { icon: 'message-circle', title: tx('common.chatUs'), sub: tx('login.usuallyRepliesFewMinutes'), onClick: function () { APP.go('chat'); } }),
          h(CS.ListRow, { icon: 'phone', title: tx('login.hotline'), sub: tx('login.tapCall'), value: '(02) 8000 0000', trailing: 'value', onClick: function () { APP.toast(tx('login.calling', { number: '(02) 8000 0000' }), { icon: 'phone' }); } }),
          h(CS.ListRow, { icon: 'mail', title: tx('common.email'), sub: tx('login.tapCopy'), value: 'help@pococash.ph', trailing: 'value', onClick: function () { APP.toast(tx('login.emailAddressCopied'), { icon: 'copy' }); } }),
          h(CS.ListRow, { icon: 'whatsapp', title: 'WhatsApp', sub: tx('login.tapOpen'), value: '0917 000 0000', trailing: 'value', onClick: function () { APP.toast(tx('login.opening', { app: 'WhatsApp' }), { icon: 'whatsapp' }); } }))));
  };
})();
