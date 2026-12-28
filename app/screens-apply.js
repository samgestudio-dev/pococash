/* @handoff reference (behaviour) · mock (data) — data from API C2, E3, I1–I8, J1, J2, N1–N4 */
/* CashSaya app — applying (Figma "KYC") and changing the phone number (Figma "Phone").
   Applying (your loan estimate, 58:3453, is an archived draft and not part of it): basic info, step 1 (58:3545 · errors 58:3688 · email suggestions 84:8169 · reapply 186:1166) → your ID,
   step 2 (59:4081 · chosen 476:30521 · passport 476:30600 · passport added 476:30668 · added 59:4161) with the ID camera (59:4437 front · back
   461:31242 · passport 476:31306 · camera access 186:1087) → check the details (59:4587 · manual 84:7762 ·
   errors 84:7891) → selfie, step 3 (the guide with four tips, from 84:8047, then the face camera: 59:4710 · review 463:30975 · uploading 59:4797 · failed 59:4893) → two trusted contacts, step 4 (59:4985 · error 84:7987,
   both drawn with one contact) → the account the loan goes to, step 5 (the Withdrawal method form) → submitted (home, application in review).
   Lists open as sheets (marital status 186:126, gender 186:489, ID type 59:4243), dates in a calendar (58:4173 · 87:9026), places region → province → city (58:4029 · 87:9228 · 87:9407).
   Tune → ID check: passes | ID already in use (59:4482) | fails (59:4542, → enter details myself). Tune → Selfie check: fails the first time.
   Phone: old number (60:4621 · error 84:8470) → selfie (60:4757) → face check (60:4794 · live 84:8513 · failed 186:96) → new number (60:4670 ·
   error 60:4712) → code (186:36) → manage account with the new number (63:5921). */
(function () {
  'use strict';
  var tx = window.CS_I18N.tx;   /* every text a person reads is a string: shared/strings/en.js, tl.js */
  var R = window.React, CS = window.CS, h = CS.h, T = CS.Text, D = window.CSD, APP = window.APP, TU = window.CS_TUNE || {};
  var P = D.peso, P2 = D.peso2;
  var AUTO = !/[?&]auto=0/.test(location.search);
  function pad(kids, style) { return h('div', { className: 'cs-pad', style: style }, kids); }

  /* the application's answers (APP.S.kyc); "reapply" starts from last time's */
  // MOCK(I2): last application's answers for Reapply come from I2 previous
  var LAST = { email: 'maria.santos@gmail.com', marital: 'Single' };
  // MOCK(I5): the fields read from the ID come from I5 (OCR)
  var FROM_ID = { idType: 'PhilSys National ID', idNo: '1234-5678-9012-3456', gender: 'Female', dob: new Date(1995, 2, 14), address: '12 Mabini St., Brgy. San Roque', city: 'Quezon City, Metro Manila' };
  function K() { return APP.S.kyc || {}; }
  /* what the ID check reads back, keeping the ID type the person chose (only the other details come from the sample) */
  function fromId() { return Object.assign({}, FROM_ID, K().idType ? { idType: K().idType } : null); }
  function put(patch) { APP.set(function (s) { return { kyc: Object.assign({}, s.kyc || {}, patch) }; }); }
  // MOCK(I1): marital, gender and ID types come from I1 (codes stored, labels shown)
  var LISTS;
  tx.each(function () { LISTS = {
    marital: [tx('apply.maritalStatus'), ['Single', 'Married', 'Separated', 'Widowed']],
    gender: [tx('apply.gender'), ['Female', 'Male']],
    idType: [tx('apply.idType'), ['PhilSys National ID', 'UMID', 'Driver’s License', 'Passport', 'SSS ID', 'PRC ID', 'Postal ID', 'Voter’s ID', 'TIN ID']]
  }; });
  /* the answers are kept as codes (the English word); what a person reads is the string */
  function shown(x) { return { Single: tx('apply.single'), Married: tx('apply.married'), Separated: tx('apply.separated'), Widowed: tx('apply.widowed'), Female: tx('apply.female'), Male: tx('apply.male'), 'Driver’s License': tx('apply.driversLicense'), Passport: tx('apply.passport'), 'Voter’s ID': tx('apply.votersId') }[x] || x; }
  /* the ID's photos: a passport needs its photo page, every other ID its front and back (owner, 2026-11-19 — 476:30521 · 476:30600) */
  var NO_PHOTOS = { front: false, back: false, passport: false };
  function isPassport(t) { return t === 'Passport'; }
  APP.sheets.pick = APP.sheet(function (p) {
    var L = LISTS[p.params.key], v = K()[p.params.key];
    return { header: { title: L[0] }, body: h('div', { style: { paddingBottom: 'var(--space-600)' } }, L[1].map(function (x, i) {
      return h(CS.ListRow, { key: x, title: shown(x), trailing: 'radio', on: v === x, divider: i < L[1].length - 1, onClick: function () { var o = {}; o[p.params.key] = x;
        if (p.params.key === 'idType' && x !== v) Object.assign(o, NO_PHOTOS);   /* a new ID type needs new photos (owner, 2026-11-19) */
        put(o); setTimeout(APP.close, 160); } }); })) };
  });
  APP.sheets['pick-date'] = APP.sheet(function (p) {
    var key = p.params.key, birth = key === 'dob', v = R.useState(K()[key] || (birth ? new Date(1995, 0, 1) : null)), start = v[0] || D.today;
    var view = R.useState({ y: start.getFullYear(), m: start.getMonth() }), mode = R.useState('days'), wheel = R.useState(null), days = mode[0] === 'days';
    /* the month / year wheel (87:9026 · 461:30765): Confirm applies its choice and goes back to the days. One button only, no Cancel (owner, 2026-12-21): the header's ✕ or a swipe down closes */
    function back() { if (wheel[0] != null) view[1](mode[0] === 'month' ? { y: view[0].y, m: wheel[0] } : { y: wheel[0], m: view[0].m }); mode[1]('days'); }
    return { header: { title: tx('apply.selectDate') }, footer: { buttons: [
        { label: tx('common.confirm'), disabled: days && !v[0], onClick: days ? function () { var o = {}; o[key] = v[0]; put(o); APP.close(); } : back }] },
      body: h('div', { style: { padding: 'var(--space-300) 0 var(--space-600)' } }, h(CS.Calendar, { value: v[0], onPick: v[1], view: view[0], onView: view[1], mode: mode[0], onMode: mode[1],
        wheel: wheel[0], onWheel: wheel[1], min: birth ? new Date(1940, 0, 1) : D.today, max: birth ? D.today : null })) };
  });
  /* Use my current location (owner, 2026-11-19): the prototype finds San Fernando City, Pampanga after a moment (Tune → Location: found | denied) */
  // MOCK(J2): finds San Fernando after 0.9 s; production asks the device for its location, then J2 (or the phone) reverse geocodes (Tune → Location: denied fakes a refusal)
  function locate() {
    return new Promise(function (res) { setTimeout(function () {
      if (TU.location === 'denied') { APP.toast(tx('apply.locationOffTurnYourPhones'), { icon: 'map-pin' }); res(null); return; }
      var hit = null; (window.PH_PLACES || []).forEach(function (r) { r[1].forEach(function (x) { if (!hit && x[0] === 'Pampanga' && x[1].indexOf('San Fernando City') >= 0) hit = { city: 'San Fernando City', province: x[0], region: r[0] }; }); });
      res(hit);
    }, 900); });
  }
  APP.sheets['pick-city'] = APP.sheet(function (p) {
    return { size: 'full', header: { title: tx('apply.selectCityProvince') },   /* fixed height while browsing / searching (Figma 58:4029 · 87:9407) */
      body: h(CS.PlacePicker, { places: window.PH_PLACES || [], start: p.params.start, onLocate: locate, onPick: function (x) { var o = {}; o[p.params.key] = x.city + ', ' + x.province; put(o); APP.close(); } }) };
  });
  /* field errors (58:3688 · 84:7891): an error shows only while the field still holds the value that failed — typing or picking a new value
     brings the field straight back to its filled look (owner, 2026-11-19); Next checks again */
  function useErrs() {
    var s = R.useState({}), k = K();
    return { get: function (key) { var x = s[0][key]; return x && x.v === k[key] ? x.msg : null; },
      set: function (x) { var o = {}; Object.keys(x).forEach(function (key) { o[key] = { msg: x[key], v: K()[key] }; }); s[1](o); },
      add: function (key, msg) { s[1](function (o) { var n = Object.assign({}, o); n[key] = { msg: msg, v: K()[key] }; return n; }); } };
  }
  function fmtDate(d) { return d ? D.date(d) : ''; }
  function select(key, label, err, extra) {
    var v = K()[key], open = LISTS[key] ? function () { APP.open('pick', { key: key }); } : /dob/.test(key) ? function () { APP.open('pick-date', { key: key }); } : function () { APP.open('pick-city', { key: key }); };
    return h(CS.SelectField, Object.assign({ key: key, label: label, value: v instanceof Date ? fmtDate(v) : shown(v), placeholder: /dob/.test(key) ? tx('apply.selectDate2') : tx('common.select'), onClick: open, error: !!err, helper: err || null }, extra));
  }
  function text(key, label, ph, err, extra) {
    return h(CS.TextField, Object.assign({ key: key, label: label, value: K()[key] || '', placeholder: ph, onChange: function (x) { var o = {}; o[key] = x; put(o); }, error: !!err, helper: err || null }, extra));
  }
  /* the nav bar + the steps, fixed above the scroll (owner, 2026-11-19: always visible) — five steps (owner, 2026-12-22): about you → ID → selfie → two trusted contacts → the account the loan goes to */
  var STEPS = 5;
  function stepTop(nav, n, label) { return [R.cloneElement(nav, { key: 'nav' }), h(CS.StepBar, { key: 'steps', filled: n, of: STEPS, label: label })]; }
  /* A finished step adds to the amount (owner, 2026-12-22): once per step in an application (K().earned is the highest step already shown), so going back and
     tapping Next again just goes on. Only a promise until the review, so it says "Final amount after review".
     then: the last step only, what the ring turns into once the application is sent (owner, 2026-12-23) */
  function stepDone(n, title, next, then) {
    if ((K().earned || 0) >= n) { next(); return; }
    APP.reward({ show: { step: n, of: STEPS, from: P((n - 1) * D.STEP_ADD), to: P(n * D.STEP_ADD), add: '+' + P(D.STEP_ADD), title: title, note: tx('apply.finalAmountAfterReview'), then: then },
      cover: function () { put({ earned: n }); next(); } });
  }

  /* Your loan estimate: a draft, kept for the record only (owner, 2026-12-25). Nothing in the app opens it; look at it with ?page=kyc-estimate or in Dev Mode. Don't build it */
  APP.screens['kyc-estimate'] = function Estimate() {
    // MOCK(C2): estimate, range and the sample quote come from C2
    var a = R.useState(12500), amt = a[0], pl = D.plan(amt);
    /* Body (58:3467): notice → amount → slider (58:3505) → loan term → details, 24 apart; the slider moves the estimate (this page only) */
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('apply.yourLoanEstimate'), onBack: APP.back }), bottom: h(CS.BottomBar, { buttons: [{ label: tx('apply.continueApply'), onClick: function () { APP.go('kyc-info'); } }] }) },
      h(CS.Stack, { gap: 800, style: { padding: 'var(--space-600) 0 var(--space-800)' } },
        pad(h(CS.Notice, { tone: 'info', text: tx('apply.thisOnlyEstimateAmountYou') })),
        h(CS.Stack, { pad: true, gap: 800 }, h(CS.AmountField, { label: tx('apply.estimatedAmountYouCanBorrow'), amount: P(amt), range: P(D.MIN) + ' – ' + P(D.LIMIT + D.TEMP), edit: false }),
          h(CS.AmountSlider, { light: true, ends: false, value: amt, min: D.MIN, max: D.LIMIT + D.TEMP, step: D.STEP, onChange: a[1] }),
          h(T, { t: 'paragraph-small', style: { color: 'var(--content-secondary)' } }, tx('apply.dayLoanYouPayEvery', { n: D.TERM_DAYS }))),
        h(CS.OrderDetails, { title: false, plain: true, rows: [[tx('apply.dailyFee'), P2(pl.daily)], [tx('common.loanTerm'), tx.n('common.days', D.TERM_DAYS)], [tx('common.firstPayment'), D.date(pl.first)], [tx('apply.every15Days'), P2(pl.each) + ' × 3'], [tx('apply.finalPayment', { date: D.date(pl.last) }), P2(pl.final)]],
          total: P2(pl.total), onSchedule: function () { APP.open('schedule', { amount: amt }); }, note: tx('apply.theseAreExamplesOnlyYoull') })));
  };

  /* Step 1 · About you: email and marital status (owner, 2026-12-22: the Work and Income sections are gone) */
  var DOMAINS = ['gmail.com', 'yahoo.com', 'outlook.com', 'icloud.com', 'hotmail.com'];
  APP.screens['kyc-info'] = function Info(p) {
    var re = !!p.params.reapply, E = useErrs(), ef = R.useState(false), k = K();
    R.useEffect(function () { if (re && !K().reapplied) put(Object.assign({}, LAST, { reapplied: true, earned: 0 })); }, []);
    var at = (k.email || '').indexOf('@'), sugg = ef[0] && at > 0 && !/\.[a-z]{2,}$/i.test(k.email) ? DOMAINS.filter(function (d) { return d.indexOf(k.email.slice(at + 1).toLowerCase()) === 0; }).map(function (d) { return k.email.slice(0, at + 1) + d; }) : [];
    function next() {
      var x = {};
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(k.email || '')) x.email = tx('apply.enterEmailLikeNameGmail');
      E.set(x); if (Object.keys(x).length) { APP.toast(tx('apply.checkHighlightedFields')); return; }
      stepDone(1, tx('apply.detailsAdded'), function () { APP.go('kyc-id'); });
    }
    return h(CS.Page, { top: stepTop(h(CS.NavBar, { title: re ? tx('apply.reapply') : tx('apply.basicInformation'), onBack: APP.back }), 1, tx('apply.aboutYou')), bottom: h(CS.BottomBar, { buttons: [{ label: tx('common.next'), onClick: next }] }) },
      h(CS.Stack, { gap: 700, style: { padding: 'var(--space-100) 0 var(--space-800)' } }, re ? pad(h(CS.Notice, { tone: 'info', text: tx('apply.weKeptYourDetailsFrom') })) : null,
        h(CS.Stack, { pad: true, gap: 700 },
          h('div', null, text('email', tx('common.email'), 'name@gmail.com', E.get('email'), { type: 'email', inputMode: 'email', onFocus: function () { ef[1](true); }, onBlur: function () { setTimeout(function () { ef[1](false); }, 120); } }),
            h(CS.Suggestions, { items: sugg, onPick: function (x) { put({ email: x }); ef[1](false); } })),
          select('marital', tx('apply.maritalStatus')))));
  };

  APP.screens['kyc-reapply'] = function Reapply(p) { return h(APP.screens['kyc-info'], Object.assign({}, p, { params: Object.assign({ reapply: true }, p.params) })); };

  /* Step 2 · Your ID */
  /* the camera permission is remembered only once it is allowed; after "Not now" the next tile tap asks again */
  // MOCK(sample): production asks the device for camera permission (and reads its state) instead of this flag
  var camAllowed = false;
  function shoot(side) { if (camAllowed) APP.go('kyc-camera', { side: side }); else APP.open('camera-access', { side: side }); }
  /* a photo tile asks where the photo comes from (owner 2026-12-18: the gallery as well as the camera) — Take a photo (the camera, asking for
     access first) · Choose from gallery (the phone's photo picker; no camera access needed) */
  var SIDE;
  tx.each(function () { SIDE = { front: tx('apply.addFrontSide'), back: tx('apply.addBackSide'), passport: tx('apply.addPhotoPage') }; });
  APP.sheets['id-source'] = APP.sheet(function (p) {
    var side = p.params.side || 'front';
    return { header: { title: SIDE[side] }, body: h('div', { style: { paddingBottom: 'var(--space-600)' } },
      h(CS.ListRow, { icon: 'camera', title: tx('apply.takePhoto'), sub: tx('apply.useYourCameraNow'), divider: true,
        onClick: function () { APP.close(); setTimeout(function () { shoot(side); }, 260); } }),
      h(CS.ListRow, { icon: 'image', title: tx('apply.chooseFromGallery'), sub: tx('apply.usePhotoAlreadyYourPhone'),
        // MOCK(sample): no picker opens; production opens the phone's photo picker and uploads the chosen photo with I4
        onClick: function () { var o = {}; o[side] = true; put(o); APP.close(); } })) };
  });
  APP.sheets['camera-access'] = APP.sheet(function (p) {
    return { header: { title: tx('apply.allowCameraAccess') },
      footer: { buttons: [{ label: tx('apply.openSettings'), onClick: function () { camAllowed = true; APP.close(); APP.go('kyc-camera', { side: p.params.side || 'front' }); } }, { label: tx('common.notNow'), variant: 'secondary', onClick: APP.close }] },
      body: pad(h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, tx('apply.weNeedYourCameraTake')), { padding: 'var(--space-300) var(--cs-page-x) var(--space-600)' }) };
  });
  /* KYC · ID 59:4081 (no ID type: no photo tiles, Next off) · chosen 476:30521 (Front side + Back side) · passport 476:30600 (one tile, "Photo page")
     · passport · added 476:30668 · added 59:4161 — Next is on once the photos this ID needs are in */
  /* one run at a time: a second tap during the wait does nothing, and the button is off until the wait ends */
  function useOnce() {
    var b = R.useState(false), ref = R.useRef(false), alive = R.useRef(true);
    R.useEffect(function () { return function () { alive.current = false; }; }, []);
    return { busy: b[0], run: function (job) { if (ref.current) return; ref.current = true; b[1](true);
      job().then(function () { ref.current = false; if (alive.current) b[1](false); }); } };
  }
  APP.screens['kyc-id'] = function Id() {
    var k = K(), pass = isPassport(k.idType), ready = !!k.idType && (pass ? !!k.passport : !!(k.front && k.back)), once = useOnce();
    function next() {
      if (!ready) return;
      // MOCK(I5): sends the photo ids to I5; its result (pass | in_use | failed) and OCR fields replace the wait, TU.kyc and FROM_ID
      once.run(function () { return APP.wait(900).then(function () { var r = TU.kyc || 'pass'; if (r === 'inuse') APP.open('id-inuse'); else if (r === 'failed') APP.open('id-failed'); else { put(fromId()); APP.go('kyc-details'); } }); });
    }
    var tiles = !k.idType ? null : pass
      ? h(CS.UploadTile, { label: tx('apply.photoPage'), filled: !!k.passport, onClick: function () { APP.open('id-source', { side: 'passport' }); } })
      : h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-300)' } },
          h(CS.UploadTile, { label: tx('apply.frontSide'), filled: !!k.front, onClick: function () { APP.open('id-source', { side: 'front' }); } }), h(CS.UploadTile, { label: tx('apply.backSide'), filled: !!k.back, onClick: function () { APP.open('id-source', { side: 'back' }); } }));
    return h(CS.Page, { top: stepTop(h(CS.NavBar, { title: tx('apply.verifyYourIdentity'), onBack: APP.back }), 2, tx('apply.yourId')), bottom: h(CS.BottomBar, { buttons: [{ label: tx('common.next'), disabled: !ready || once.busy, onClick: next }] }) },
      h(CS.Stack, { gap: 700, style: { padding: 'var(--space-100) 0 var(--space-800)' } }, h(CS.Stack, { pad: true, gap: 700 }, select('idType', tx('apply.idType')), tiles,
          h(CS.Notice, { tone: 'info', text: tx('apply.useValidGovernmentIdKeep') }))));
  };
  /* KYC · camera 59:4437 (front) · back 461:31242 · a passport's photo page (ID camera 476:31306): one photo each time it opens, kept at once (the ID camera
     has no preview step), then back to Your ID. The other side of an ID is another tap there, never the camera going on by itself (owner, 2026-12-28) */
  APP.screens['kyc-camera'] = function Camera(p) {
    var side = p.params.side || 'front', taken = R.useRef(false);
    function shot() {
      if (taken.current) return; taken.current = true;   /* a double tap: still one photo and one page back */
      // MOCK(sample): no photo is taken; production captures the camera frame, compresses it and uploads it with I4
      var o = {}; o[side] = true; put(o); APP.back();
    }
    return h(CS.Page, { bg: 'dark', theme: 'dark', still: true, bodyStyle: { height: '100%' } },
      h(CS.CameraView, { mode: 'id', side: side, onShoot: shot, onClose: APP.back }));
  };
  /* ID in use (owner 2026-12-18): three ways out, as rows (icon · title · sub · chevron) — no footer buttons, no art */
  APP.sheets['id-inuse'] = APP.sheet(function () {
    return { header: { title: tx('apply.thisIdAlreadyUse') },
      body: h('div', { style: { paddingBottom: 'var(--space-600)' } },
        pad(h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, tx('apply.itsLinkedAnotherPococashAccount')), { padding: 'var(--space-300) var(--cs-page-x) var(--space-300)' }),
        h(CS.ListRow, { icon: 'user', title: tx('apply.logThatAccount'), sub: tx('apply.useNumberYouSignedUp'), divider: true,
          onClick: function () { APP.close(); APP.go('login'); } }),
        /* no access to that number: Change phone number (old number → selfie → new number), then Log in with the new number */
        h(CS.ListRow, { icon: 'smartphone', title: tx('apply.iCantAccessThatNumber'), sub: tx('apply.changeSelfie'), divider: true,
          onClick: function () { APP.close(); APP.go('phone-old', { from: 'login' }); } }),
        h(CS.ListRow, { icon: 'id-card', title: tx('apply.useDifferentId'), sub: tx('apply.pickAnotherGovernmentId'),
          onClick: function () { put(Object.assign({ idType: null }, NO_PHOTOS)); APP.close(); } })) };
  });
  /* ID failed (owner 2026-12-18): one button — the reason, three tips (icon rows, not tappable), Retake photos; no "Enter details myself", no art */
  var RETAKE_TIPS;
  tx.each(function () { RETAKE_TIPS = [['id-card', tx('apply.keepAllFourCornersView')], ['sun', tx('apply.avoidGlareShadows')], ['eye', tx('apply.makeSureTextSharp')]]; });
  APP.sheets['id-failed'] = APP.sheet(function () {
    return { header: { title: tx('apply.weCouldntVerifyYourId') },
      footer: { buttons: [{ label: tx('apply.retakePhotos'), onClick: function () { put(NO_PHOTOS); APP.close(); } }] },
      body: h(CS.Stack, { pad: true, gap: 600, style: { padding: 'var(--space-300) var(--cs-page-x) var(--space-600)' } },
        h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, isPassport(K().idType) ? tx('apply.photoMayBeBlurryCut') : tx('apply.photoMayBeBlurryCut2')),
        h('div', null, RETAKE_TIPS.map(function (x) { return h(CS.ListRow, { key: x[1], icon: x[0], title: x[1], trailing: 'none' }); }))) };
  });
  APP.screens['kyc-details'] = function Details(p) {
    var manual = !!p.params.manual, E = useErrs(), k = K();
    R.useEffect(function () { if (!manual && !K().idNo) put(fromId()); }, []);
    function next() {
      var x = {};
      if (!/^[A-Za-z0-9-]{4,}$/.test(k.idNo || '')) x.idNo = tx('apply.useAtLeast4Letters');
      if (!k.dob) x.dob = tx('apply.selectYourDateBirth');
      else if (D.add(k.dob, 18 * 365.25) > D.today) x.dob = tx('apply.youNeedBe18Older');
      E.set(x); if (Object.keys(x).length) { APP.toast(tx('apply.checkHighlightedFields')); return; }
      stepDone(2, tx('apply.idAdded'), function () { APP.go('kyc-selfie-guide'); });
    }
    return h(CS.Page, { top: stepTop(h(CS.NavBar, { title: tx('apply.checkDetails'), onBack: APP.back }), 2, tx('apply.yourId')), bottom: h(CS.BottomBar, { buttons: [{ label: tx('common.next'), onClick: next }] }) },
      h(CS.Stack, { gap: 700, style: { padding: 'var(--space-100) 0 var(--space-800)' } }, h(CS.Stack, { pad: true, gap: 700 },
          h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, manual ? tx('apply.weCouldntReadYourId') : tx('apply.weReadTheseFromYour')),
          select('idType', tx('apply.idType')), text('idNo', tx('apply.idNumber'), tx('apply.asShownYourId'), E.get('idNo')), select('gender', tx('apply.gender')), select('dob', tx('apply.dateBirth'), E.get('dob')),
          text('address', tx('apply.houseNoStreetBarangay'), tx('apply.eG12MabiniSt')), select('city', tx('apply.cityProvince')))));
  };

  /* the face camera's flow, shared by the selfie and the phone face check (Face camera 463:30950): take → shutter → review (Take again / Next)
     → Next → checking → onPass, or failed (Tune → Selfie check: fails the first time; the shutter takes it again) */
  function FaceCheck(p) {
    var st = R.useState(p.state || 'take'), s = st[0], alive = R.useRef(true);
    R.useEffect(function () { return function () { alive.current = false; }; }, []);
    function check() {
      st[1]('checking'); p.tries.n++;
      // MOCK(I7): uploads the selfie + liveness to I7 (N2 for the phone change, F5 for the withdrawal account, E3 for an order); its result replaces the wait and TU.selfie
      APP.wait(1500).then(function () { if (!alive.current) return; if (TU.selfie === 'fail' && p.tries.n === 1) st[1]('failed'); else { st[1]('take'); p.onPass(); } });   /* back from the next step finds the camera ready again */
    }
    return h(CS.Page, { bg: 'dark', theme: 'dark', still: true, bodyStyle: { height: '100%' } },
      // MOCK(sample): the shutter only changes the state; production captures the face from the device camera
      h(CS.CameraView, { mode: 'face', state: s, onBack: APP.back, onShoot: function () { st[1]('review'); }, onRetake: function () { st[1]('take'); }, onNext: check }));
  }

  /* Step 3 · the guide before the camera (owner, 2026-12-22): why a selfie, and four tips (they were a sheet, 84:8047, that nothing opened) → the camera */
  var SELFIE_TIPS;
  tx.each(function () { SELFIE_TIPS = [['sun', tx('apply.findGoodLight'), tx('apply.faceWindowLampAvoidLight')], ['scan-face', tx('apply.showYourWholeFace'), tx('apply.takeOffGlassesMasksHats')],
    ['eye', tx('apply.lookStraightAhead'), tx('apply.holdPhoneAtEyeLevel')], ['user', tx('apply.onlyYouPhoto'), tx('apply.makeSureNoOneElse')]]; });
  function selfieGuide(top, why, next, gapTop) {   /* shared with changing the withdrawal account */
    return h(CS.Page, { top: top, bottom: h(CS.BottomBar, { buttons: [{ label: tx('apply.openCamera'), onClick: next }] }) },
      /* owner 2026-12-23: the ring in the middle of the room that is left, the tips on the bottom bar; a short screen keeps the plain order and scrolls */
      h(CS.Stack, { gap: 700, className: 'cs-fillrest', style: { padding: 'var(--space-' + gapTop + ') 0 var(--space-300)' } },
        pad(h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, why)),
        h(CS.SelfieViewfinder, { size: 'small', fill: true }),
        h('div', null, SELFIE_TIPS.map(function (x) { return h(CS.ListRow, { key: x[1], icon: x[0], title: x[1], sub: x[2], trailing: 'none' }); }))));
  }
  APP.screens['kyc-selfie-guide'] = function SelfieGuide() {
    return selfieGuide(stepTop(h(CS.NavBar, { title: tx('apply.takeSelfie'), onBack: APP.back }), 3, tx('apply.selfie')), tx('apply.wellCompareYourFacePhoto'), function () { APP.go('kyc-selfie'); }, 100);
  };

  /* Step 3 · Selfie: KYC · selfie 59:4710 (take) · review 463:30975 · uploading 59:4797 (checking) · failed 59:4893 — the face camera fills the screen
     (the step bar, tips chips and bottom bar went with the old layout) */
  var selfieTries = { n: 0 };
  APP.screens['kyc-selfie'] = function Selfie(p) {
    return h(FaceCheck, { state: { live: 'take', uploading: 'checking' }[p.params.state] || p.params.state, tries: selfieTries, onPass: function () { stepDone(3, tx('apply.selfieAdded'), function () { APP.go('kyc-contact'); }); } });
  };
  /* Changing the withdrawal account (owner, 2026-12-22): "Is this account correct?" → the same guide and face camera as step 3, without the step bar → saved (method-done).
     params: method (the new account) · fix (after a failed transfer: the loan is sent again). Nothing is saved until the check passes. */
  var methodTries = { n: 0 };
  APP.screens['method-selfie-guide'] = function MethodSelfieGuide(p) {
    return selfieGuide(h(CS.NavBar, { title: tx('apply.takeSelfie'), onBack: APP.back }), tx('apply.beforeWeChangeYourAccount'),
      function () { APP.go('method-selfie', p.params); }, 300);
  };
  APP.screens['method-selfie'] = function MethodSelfie(p) {
    return h(FaceCheck, { state: p.params.state, tries: methodTries, onPass: function () { if (p.params.method) APP.keepMethod(p.params.method, p.params.fix); else APP.back(); } });
  };

  /* Ordering after more than 30 days (owner, 2026-12-28): the "Verify it's you" pop-up opens the same camera; a pass sends the loan, and Submitting takes the camera's place */
  var orderTries = { n: 0 };
  APP.screens['borrow-face'] = function BorrowFace(p) {
    return h(FaceCheck, { state: p.params.state, tries: orderTries, onPass: function () { APP.back(); APP.submit({ amount: p.params.amount, term: p.params.term }); } });
  };

  /* Step 4 · Two trusted contacts (owner, 2026-12-22), both on one page. A number has 10 to 12 digits (11 when it starts with 0) and the two differ,
     however they are written; the person's own number is not checked (field list 028). Next shows every error at once and goes to the first one. */
  function badPhone(d) { return !/^\d{10,12}$/.test(d) || (d[0] === '0' && d.length !== 11); }
  /* The phone's own contact picker, never a list of ours (owner, 2026-12-22): { name, number }, or null when it is closed. It needs no permission and gives
     back only the chosen contact. In a browser that is the Contact Picker API (Chrome on Android, https); with several numbers the first mobile one is taken */
  // MOCK(sample): browsers without a picker (iPhone, computers) get a sample contact; production calls iOS CNContactPickerViewController / Android ACTION_PICK on phone numbers
  APP.pickContact = function (i) {
    var api = navigator.contacts;
    if (!api || !api.select || window.top !== window) return Promise.resolve(D.sampleContacts[i - 1]);
    return api.select(['name', 'tel'], { multiple: false }).then(function (l) {
      if (!l || !l.length) return null;
      var tel = l[0].tel || [], no = tel.filter(function (x) { return /^0?9\d{9}$/.test(CS.contactPhone(x)); })[0] || tel[0] || '';
      return { name: (l[0].name || [])[0] || '', number: no };
    });
  };
  APP.screens['kyc-contact'] = function Contact() {
    var k = K(), E = useErrs(), body = R.useRef(null), jump = R.useState(0), pick = R.useState(null), see = R.useState(0);
    var BAD = tx('apply.enter1012DigitsLike'), SAME = tx('apply.useDifferentNumberFromYour'), no = [k.contact1No || '', k.contact2No || ''], same = !badPhone(no[0]) && !badPhone(no[1]) && CS.phoneKey(no[0]) === CS.phoneKey(no[1]);
    function next() {
      var x = {};
      [1, 2].forEach(function (i) {
        if (!(k['contact' + i + 'Name'] || '').trim()) x['contact' + i + 'Name'] = tx('apply.enterYourContactsFullName');
        if (badPhone(no[i - 1])) x['contact' + i + 'No'] = BAD;
      });
      if (same) x.contact2No = SAME;
      E.set(x); if (Object.keys(x).length) { jump[1](function (n) { return n + 1; }); APP.toast(tx('apply.checkHighlightedFields')); return; }
      stepDone(4, tx('apply.contactsAdded'), function () { APP.go('kyc-account'); });
    }
    /* to the first field with an error, ready to type */
    R.useEffect(function () { if (jump[0]) CS.toFirstError(body.current); }, [jump[0]]);
    /* from the phone's contacts (owner, 2026-12-22): fills the name and the number, both can still be changed. A number that can't be used (a landline, or
       the other contact's) says so at once */
    function choose(i) {
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      APP.pickContact(i).then(function (c) { if (!c) return; var o = {}; o['contact' + i + 'Name'] = CS.contactName(c.name); o['contact' + i + 'No'] = CS.contactPhone(c.number); put(o); pick[1]({ i: i }); },
        function () { APP.toast(tx('apply.weCouldntOpenYourContacts')); });
    }
    R.useEffect(function () {
      if (!pick[0]) return; var i = pick[0].i;
      if (badPhone(no[i - 1])) E.add('contact' + i + 'No', no[i - 1].length < 10 || no[i - 1][0] === '0' ? tx('apply.chooseMobileNumberLike0917') : BAD); else if (same) E.add('contact2No', SAME); else return;
      see[1](function (n) { return n + 1; });
    }, [pick[0]]);
    R.useEffect(function () { if (see[0]) CS.toFirstError(body.current, true); }, [see[0]]);   /* seen, but no keyboard: the person didn't type */
    function one(i, title) {
      var nk = 'contact' + i + 'Name', pk = 'contact' + i + 'No', set = function (key) { return function (x) { var o = {}; o[key] = x; put(o); }; };
      return h(CS.ContactFields, { title: title, name: k[nk], phone: k[pk], nameError: E.get(nk), phoneError: i === 2 && !same && !badPhone(no[1]) ? null : E.get(pk), onName: set(nk), onPhone: set(pk), onChoose: function () { choose(i); },
        done: !!(k[nk] || '').trim() && !badPhone(no[i - 1]) && !(i === 2 && same) });
    }
    return h(CS.Page, { top: stepTop(h(CS.NavBar, { title: tx('apply.addTwoContacts'), onBack: APP.back }), 4, tx('apply.trustedContacts')), bottom: h(CS.BottomBar, { buttons: [{ label: tx('common.next'), onClick: next }] }) },
      h('div', { ref: body, className: 'cs-pad cs-stack cs-gap-600', style: { paddingTop: 'var(--space-100)', paddingBottom: 'var(--space-800)' } },
        h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, tx('apply.wellOnlyContactThemIf')),
        h(CS.Stack, { gap: 500 }, one(1, tx('apply.firstContact')), one(2, tx('apply.secondContact'))),
        h(T, { t: 'paragraph-xsmall', style: { color: 'var(--content-tertiary)' } }, tx('apply.secRulesAskUsEmergency'))));
  };

  /* Step 5 · The account the loan is sent to (owner, 2026-12-22: added here, no longer while borrowing) → submitted. The Borrow page shows it and can still change it. */
  APP.screens['kyc-account'] = function Account() {
    var f = APP.useMethodForm(APP.S.order.method), once = useOnce();
    /* sent at once, no confirmation (owner, 2026-12-22): only changing the account later asks (borrow-method) */
    function submit() {
      var m = f.check(); if (!m) return;
      // MOCK(F3, I8): saves the account with F3, then submits the application with I8; userState review comes back from it
      once.run(function () { return APP.wait(1200).then(function () { stepDone(5, tx('apply.all5StepsDone'),
        function () { APP.saveMethod(m); APP.set({ user: 'review', kyc: {} }); APP.home(); }, { title: tx('apply.yourApplication'), note: tx('apply.wellLetYouKnowWithin'), button: tx('common.done') }); }); });
    }
    return h(CS.Page, { top: stepTop(h(CS.NavBar, { title: tx('apply.addYourAccount'), onBack: APP.back }), 5, tx('common.withdrawalMethod')), bottom: h(CS.BottomBar, { buttons: [{ label: once.busy ? tx('apply.submitting') : tx('apply.submitApplication'), disabled: once.busy, onClick: submit }] }) }, f.body);
  };

  /* ——— Change phone number ——— */
  function phoneField(label, val, set, err, extra) {
    var fmt = val.replace(/^(\d{3})(\d{0,3})(\d{0,4}).*/, function (m, a, b, c) { return [a, b, c].filter(Boolean).join(' '); });
    return h(CS.TextField, Object.assign({ label: label, prefix: '+63', placeholder: '917 123 4567', inputMode: 'numeric', value: fmt, onChange: function (x) { set(x.replace(/\D/g, '').slice(0, 10)); }, error: !!err, helper: err }, extra));
  }
  /* the phone pages' Body (60:4635 · 60:4684 · 60:4757): title Heading/Large, then the sub and the field / viewfinder, all one gap apart
     (16 on the old / new number, 20 on the selfie: Figma F5) — PageHead's gap is the same gap, so title → sub → field are equally apart */
  function phoneBody(title, sub, gap, field) {
    return h(CS.Stack, { gap: gap, style: { padding: 'var(--space-600) 0 var(--space-800)' } }, h(CS.PageHead, { title: title, sub: sub, gap: gap }), field);
  }
  APP.screens['phone-old'] = function PhoneOld(p) {
    var v = R.useState(p.params.value || '9171236789'), e = R.useState(null);
    function next() { if (!/^9\d{9}$/.test(v[0])) { e[1](tx('apply.enterYour10DigitMobile')); return; } APP.set({ oldPhone: v[0] }); APP.go('phone-selfie', { from: p.params.from }); }
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.changePhoneNumber'), onBack: APP.back }), bottom: h(CS.BottomBar, { buttons: [{ label: tx('common.next'), onClick: next }] }) },
      phoneBody(tx('apply.yourPreviousPhoneNumber'), tx('apply.enterNumberYouUsedYour'), 600,
        pad(phoneField(tx('apply.previousMobileNumber'), v[0], function (x) { v[1](x); e[1](null); }, e[0]))));
  };
  APP.screens['phone-selfie'] = function PhoneSelfie(p) {
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.changePhoneNumber'), onBack: APP.back }), bottom: h(CS.BottomBar, { buttons: [{ label: tx('common.next'), onClick: function () { APP.go('phone-face', { from: p.params.from }); } }] }) },
      phoneBody(tx('apply.takeSelfie'), tx('apply.protectYourAccountWeNeed'), 700,
        h('div', { style: { display: 'flex', justifyContent: 'center' } }, h(CS.SelfieViewfinder, {}))));
  };
  /* Phone · face check 60:4794 (review) · live 84:8513 (take) · failed 186:96 — the same face camera as the selfie */
  var faceTries = { n: 0 };
  APP.screens['phone-face'] = function PhoneFace(p) {
    return h(FaceCheck, { state: { live: 'take', preview: 'review' }[p.params.state] || p.params.state, tries: faceTries, onPass: function () { APP.go('phone-new', { from: p.params.from }); } });
  };
  APP.screens['phone-done'] = function PhoneDone(p) {
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.changePhoneNumber'), onBack: false }), bottom: h(CS.BottomBar, { buttons: [{ label: tx('common.done'), onClick: APP.back }] }) },
      h('div', { className: 'cs-center' }, h(CS.Result, { art: 'caught-up', title: tx('apply.yourNumberUpdated'), body: tx('apply.useLogFromNow', { phone: p.params.masked || APP.S.phoneMasked || D.phoneMasked }) })));
  };
  APP.screens['phone-new'] = function PhoneNew(p) {
    var v = R.useState(''), e = R.useState(null), sent = R.useState(!!p.params.code), code = R.useState(''), way = R.useState(0), left = R.useState(59), sec = left[0];
    var old = APP.S.oldPhone || '9171236789';
    var first = R.useRef(true); R.useEffect(function () { first.current = false; }, []);
    function send() { if (!/^9\d{9}$/.test(v[0])) { e[1](tx('apply.enterYour10DigitMobile')); return; } if (v[0] === old) { e[1](tx('apply.thisYourPreviousNumberEnter')); return; } left[1](59); sent[1](true); }
    /* Resend counts down from 0:59 once the code is sent, and turns on at 0:00 */
    R.useEffect(function () { if (!sent[0]) return; var id = setInterval(function () { left[1](function (x) { return Math.max(0, x - 1); }); }, 1000); return function () { clearInterval(id); }; }, [sent[0]]);
    var ways = [tx('common.sms'), tx('common.call'), 'Viber', 'WhatsApp'];
    function resend(by) { left[1](59); APP.toast(tx('common.weSentNewCode2', { way: by })); }
    /* the same as the log in code (owner, 2026-12-25): no "Use a different number", so the back arrow goes from the code to the number first */
    function back() { if (sent[0]) { sent[1](false); code[1](''); } else APP.back(); }
    // MOCK(sample): types a sample code by itself (?auto=0 stops it); production sends N3 and the user types the code
    R.useEffect(function () { if (!sent[0] || !AUTO) return; var i = 0, s = '427815', id = setInterval(function () { i++; code[1](s.slice(0, i)); if (i >= 6) clearInterval(id); }, 300); return function () { clearInterval(id); }; }, [sent[0]]);
    R.useEffect(function () {
      if (code[0].length !== 6) return;
      // MOCK(delay): production confirms with N4 and shows the phoneMasked it returns
      var nv = v[0] || '9171231234', masked = '0' + nv.slice(0, 3) + ' ••• ' + nv.slice(-4), t = setTimeout(function () {
        APP.set({ phoneMasked: masked });
        /* the feedback page (owner, 2026-12-23), over the page Done goes back to: from Log in (no access to the old number) Log in with the new number filled in, from Account Manage */
        if (p.params.from === 'login') APP.reset('login', { value: nv }); else APP.reset('manage');
        APP.go('phone-done', { masked: masked }); }, 500);
      return function () { clearTimeout(t); };
    }, [code[0]]);
    var shown = '+63 ••• ••• ' + (v[0] || '9171231234').slice(-4);
    return h(CS.Page, { top: h(CS.NavBar, { title: tx('common.changePhoneNumber'), onBack: back }), bottom: sent[0] ? null : h(CS.BottomBar, { buttons: [{ label: tx('apply.sendCode'), onClick: send }] }) },
      /* code (186:38): one Heading/Medium line, then the code, "another way" (label → chips 8) and Resend on the right, 16 apart */
      /* the number → the code fades in (FADE), at once so the code field can open the keyboard from the tap */
      h(CS.m.div, { key: sent[0] ? 'code' : 'number', initial: first.current ? false : { opacity: 0 }, animate: { opacity: 1, transition: CS.MT.FADE } }, sent[0] ? h(CS.Stack, { gap: 600, style: { padding: 'var(--space-600) 0 var(--space-800)' } },
          h(CS.PageHead, { title: tx('apply.enter6DigitCodeSent', { phone: shown }), size: 'medium' }),
          h(CS.Stack, { pad: true, gap: 600 }, h(CS.OTP, { value: code[0], onChange: code[1], autoFocus: !AUTO }),
            h(CS.Stack, { gap: 300 }, h(T, { t: 'label-medium', style: { color: 'var(--content-primary)' } }, tx('common.getCodeAnotherWay')),
              h('div', { className: 'cs-chips' }, ways.map(function (x, i) { return h(CS.Chip, { key: x, label: x, on: way[0] === i, onClick: function () { way[1](i); resend(x); } }); }))),
            h(CS.PillButton, { label: sec > 0 ? tx('common.resendIn', { time: '0:' + String(sec).padStart(2, '0') }) : tx('common.resend'), disabled: sec > 0, style: { alignSelf: 'flex-end' }, onClick: function () { resend(ways[way[0]]); } })))
        : phoneBody(tx('apply.yourNewPhoneNumber'), tx('apply.wellSendVerificationCodeThis'), 600,
          pad(phoneField(tx('apply.newMobileNumber'), v[0], function (x) { v[1](x); e[1](null); }, e[0], { autoFocus: !AUTO })))));
  };
})();
