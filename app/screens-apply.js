/* @handoff reference (behaviour) · mock (data) — data from API C2, I1–I8, J1, J2, N1–N4 */
/* CashSaya app — applying (Figma "KYC") and changing the phone number (Figma "Phone").
   Applying: your loan estimate (58:3453) → basic info, step 1 (58:3545 · errors 58:3688 · email suggestions 84:8169 · reapply 186:1166) → your ID,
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
  var R = window.React, CS = window.CS, h = CS.h, T = CS.Text, D = window.CSD, APP = window.APP, TU = window.CS_TUNE || {};
  var P = D.peso, P2 = D.peso2;
  var AUTO = !/[?&]auto=0/.test(location.search);
  function pad(kids, style) { return h('div', { className: 'cs-pad', style: style }, kids); }
  function sec(title) { return h(T, { t: 'heading-xsmall', as: 'h2', style: { margin: 0 } }, title); }   /* the Body's 20 gap above and below (58:3545) */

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
  var LISTS = {
    marital: ['Marital status', ['Single', 'Married', 'Separated', 'Widowed']],
    gender: ['Gender', ['Female', 'Male']],
    idType: ['ID type', ['PhilSys National ID', 'UMID', 'Driver’s License', 'Passport', 'SSS ID', 'PRC ID', 'Postal ID', 'Voter’s ID', 'TIN ID']]
  };
  /* the ID's photos: a passport needs its photo page, every other ID its front and back (owner, 2026-11-19 — 476:30521 · 476:30600) */
  var NO_PHOTOS = { front: false, back: false, passport: false };
  function isPassport(t) { return t === 'Passport'; }
  APP.sheets.pick = APP.sheet(function (p) {
    var L = LISTS[p.params.key], v = K()[p.params.key];
    return { header: { title: L[0] }, body: h('div', { style: { paddingBottom: 'var(--space-600)' } }, L[1].map(function (x, i) {
      return h(CS.ListRow, { key: x, title: x, trailing: 'radio', on: v === x, divider: i < L[1].length - 1, onClick: function () { var o = {}; o[p.params.key] = x;
        if (p.params.key === 'idType' && x !== v) Object.assign(o, NO_PHOTOS);   /* a new ID type needs new photos (owner, 2026-11-19) */
        put(o); setTimeout(APP.close, 160); } }); })) };
  });
  APP.sheets['pick-date'] = APP.sheet(function (p) {
    var key = p.params.key, birth = key === 'dob', v = R.useState(K()[key] || (birth ? new Date(1995, 0, 1) : null)), start = v[0] || D.today;
    var view = R.useState({ y: start.getFullYear(), m: start.getMonth() }), mode = R.useState('days'), wheel = R.useState(null), days = mode[0] === 'days';
    /* the month / year wheel (87:9026 · 461:30765): Confirm applies its choice and goes back to the days. One button only, no Cancel (owner, 2026-12-21): the header's ✕ or a swipe down closes */
    function back() { if (wheel[0] != null) view[1](mode[0] === 'month' ? { y: view[0].y, m: wheel[0] } : { y: wheel[0], m: view[0].m }); mode[1]('days'); }
    return { header: { title: 'Select date' }, footer: { buttons: [
        { label: 'Confirm', disabled: days && !v[0], onClick: days ? function () { var o = {}; o[key] = v[0]; put(o); APP.close(); } : back }] },
      body: h('div', { style: { padding: 'var(--space-300) 0 var(--space-600)' } }, h(CS.Calendar, { value: v[0], onPick: v[1], view: view[0], onView: view[1], mode: mode[0], onMode: mode[1],
        wheel: wheel[0], onWheel: wheel[1], min: birth ? new Date(1940, 0, 1) : D.today, max: birth ? D.today : null })) };
  });
  /* Use my current location (owner, 2026-11-19): the prototype finds San Fernando City, Pampanga after a moment (Tune → Location: found | denied) */
  // MOCK(J2): finds San Fernando after 0.9 s; production asks the device for its location, then J2 (or the phone) reverse geocodes (Tune → Location: denied fakes a refusal)
  function locate() {
    return new Promise(function (res) { setTimeout(function () {
      if (TU.location === 'denied') { APP.toast('Location is off. Turn it on in your phone’s settings, or pick your city below.', { icon: 'map-pin' }); res(null); return; }
      var hit = null; (window.PH_PLACES || []).forEach(function (r) { r[1].forEach(function (x) { if (!hit && x[0] === 'Pampanga' && x[1].indexOf('San Fernando City') >= 0) hit = { city: 'San Fernando City', province: x[0], region: r[0] }; }); });
      res(hit);
    }, 900); });
  }
  APP.sheets['pick-city'] = APP.sheet(function (p) {
    return { size: 'full', header: { title: 'Select city and province' },   /* fixed height while browsing / searching (Figma 58:4029 · 87:9407) */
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
    return h(CS.SelectField, Object.assign({ key: key, label: label, value: v instanceof Date ? fmtDate(v) : v, placeholder: /dob/.test(key) ? 'Select a date' : 'Select', onClick: open, error: !!err, helper: err || null }, extra));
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
    APP.reward({ show: { step: n, of: STEPS, from: P((n - 1) * D.STEP_ADD), to: P(n * D.STEP_ADD), add: '+' + P(D.STEP_ADD), title: title, note: 'Final amount after review', then: then },
      cover: function () { put({ earned: n }); next(); } });
  }

  /* Your loan estimate */
  APP.screens['kyc-estimate'] = function Estimate() {
    // MOCK(C2): estimate, range and the sample quote come from C2
    var a = R.useState(12500), amt = a[0], pl = D.plan(amt);
    /* Body (58:3467): notice → amount → slider (58:3505) → loan term → details, 24 apart; the slider moves the estimate (this page only) */
    return h(CS.Page, { top: h(CS.NavBar, { title: 'Your loan estimate', onBack: APP.back }), bottom: h(CS.BottomBar, { buttons: [{ label: 'Continue to apply', onClick: function () { APP.go('kyc-info'); } }] }) },
      h(CS.Stack, { gap: 800, style: { padding: 'var(--space-600) 0 var(--space-800)' } },
        pad(h(CS.Notice, { tone: 'info', text: 'This is only an estimate. The amount you can borrow depends on your application.' })),
        h(CS.Stack, { pad: true, gap: 800 }, h(CS.AmountField, { label: 'Estimated amount you can borrow', amount: P(amt), range: P(D.MIN) + ' – ' + P(D.LIMIT + D.TEMP), edit: false }),
          h(CS.AmountSlider, { light: true, ends: false, value: amt, min: D.MIN, max: D.LIMIT + D.TEMP, step: D.STEP, onChange: a[1] }),
          h(T, { t: 'paragraph-small', style: { color: 'var(--content-secondary)' } }, D.TERM_DAYS + '-day loan · you pay every 15 days')),
        h(CS.OrderDetails, { title: false, plain: true, rows: [['Daily fee', P2(pl.daily)], ['Loan term', D.TERM_DAYS + ' days'], ['First payment', D.date(pl.first)], ['Every 15 days', P2(pl.each) + ' × 3'], ['Final payment · ' + D.date(pl.last), P2(pl.final)]],
          total: P2(pl.total), onSchedule: function () { APP.open('schedule', { amount: amt }); }, note: 'These are examples only. You’ll see your actual amounts and dates before you confirm a loan.' })));
  };

  /* Step 1 · About you: email and marital status (owner, 2026-12-22: the Work and Income sections are gone) */
  var DOMAINS = ['gmail.com', 'yahoo.com', 'outlook.com', 'icloud.com', 'hotmail.com'];
  APP.screens['kyc-info'] = function Info(p) {
    var re = !!p.params.reapply, E = useErrs(), ef = R.useState(false), k = K();
    R.useEffect(function () { if (re && !K().reapplied) put(Object.assign({}, LAST, { reapplied: true, earned: 0 })); }, []);
    var at = (k.email || '').indexOf('@'), sugg = ef[0] && at > 0 && !/\.[a-z]{2,}$/i.test(k.email) ? DOMAINS.filter(function (d) { return d.indexOf(k.email.slice(at + 1).toLowerCase()) === 0; }).map(function (d) { return k.email.slice(0, at + 1) + d; }) : [];
    function next() {
      var x = {};
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(k.email || '')) x.email = 'Enter an email like name@gmail.com';
      E.set(x); if (Object.keys(x).length) { APP.toast('Check the highlighted fields.'); return; }
      stepDone(1, 'Details added', function () { APP.go('kyc-id'); });
    }
    return h(CS.Page, { top: stepTop(h(CS.NavBar, { title: re ? 'Reapply' : 'Basic information', onBack: APP.back }), 1, 'About you'), bottom: h(CS.BottomBar, { buttons: [{ label: 'Next', onClick: next }] }) },
      h(CS.Stack, { gap: 700, style: { padding: 'var(--space-100) 0 var(--space-800)' } }, re ? pad(h(CS.Notice, { tone: 'info', text: 'We kept your details from last time. Update anything that changed, then continue.' })) : null,
        h(CS.Stack, { pad: true, gap: 700 },
          sec('Contact'),
          h('div', null, text('email', 'Email', 'name@gmail.com', E.get('email'), { type: 'email', inputMode: 'email', onFocus: function () { ef[1](true); }, onBlur: function () { setTimeout(function () { ef[1](false); }, 120); } }),
            h(CS.Suggestions, { items: sugg, onPick: function (x) { put({ email: x }); ef[1](false); } })),
          select('marital', 'Marital status'))));
  };

  APP.screens['kyc-reapply'] = function Reapply(p) { return h(APP.screens['kyc-info'], Object.assign({}, p, { params: Object.assign({ reapply: true }, p.params) })); };

  /* Step 2 · Your ID */
  /* the camera permission is remembered only once it is allowed; after "Not now" the next tile tap asks again */
  // MOCK(sample): production asks the device for camera permission (and reads its state) instead of this flag
  var camAllowed = false;
  function shoot(side) { if (camAllowed) APP.go('kyc-camera', { side: side }); else APP.open('camera-access', { side: side }); }
  /* a photo tile asks where the photo comes from (owner 2026-12-18: the gallery as well as the camera) — Take a photo (the camera, asking for
     access first) · Choose from gallery (the phone's photo picker; no camera access needed) */
  var SIDE = { front: 'Add the front side', back: 'Add the back side', passport: 'Add the photo page' };
  APP.sheets['id-source'] = APP.sheet(function (p) {
    var side = p.params.side || 'front';
    return { header: { title: SIDE[side] }, body: h('div', { style: { paddingBottom: 'var(--space-600)' } },
      h(CS.ListRow, { icon: 'camera', title: 'Take a photo', sub: 'Use your camera now', divider: true,
        onClick: function () { APP.close(); setTimeout(function () { shoot(side); }, 260); } }),
      h(CS.ListRow, { icon: 'image', title: 'Choose from gallery', sub: 'Use a photo already on your phone',
        // MOCK(sample): no picker opens; production opens the phone's photo picker and uploads the chosen photo with I4
        onClick: function () { var o = {}; o[side] = true; put(o); APP.close(); APP.toast('Photo added.'); } })) };
  });
  APP.sheets['camera-access'] = APP.sheet(function (p) {
    return { header: { title: 'Allow camera access' },
      footer: { buttons: [{ label: 'Open Settings', onClick: function () { camAllowed = true; APP.close(); APP.toast('Camera allowed.'); APP.go('kyc-camera', { side: p.params.side || 'front' }); } }, { label: 'Not now', variant: 'secondary', onClick: APP.close }] },
      body: pad(h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, 'We need your camera to take photos of your ID and a selfie. Turn it on in your phone’s Settings, then come back.'), { padding: 'var(--space-300) var(--cs-page-x) var(--space-600)' }) };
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
      ? h(CS.UploadTile, { label: 'Photo page', filled: !!k.passport, onClick: function () { APP.open('id-source', { side: 'passport' }); } })
      : h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-300)' } },
          h(CS.UploadTile, { label: 'Front side', filled: !!k.front, onClick: function () { APP.open('id-source', { side: 'front' }); } }), h(CS.UploadTile, { label: 'Back side', filled: !!k.back, onClick: function () { APP.open('id-source', { side: 'back' }); } }));
    return h(CS.Page, { top: stepTop(h(CS.NavBar, { title: 'Verify your identity', onBack: APP.back }), 2, 'Your ID'), bottom: h(CS.BottomBar, { buttons: [{ label: 'Next', disabled: !ready || once.busy, onClick: next }] }) },
      h(CS.Stack, { gap: 700, style: { padding: 'var(--space-100) 0 var(--space-800)' } }, h(CS.Stack, { pad: true, gap: 700 }, select('idType', 'ID type'), tiles,
          h(CS.Notice, { tone: 'info', text: 'Use a valid government ID. Keep all four corners in view and the text sharp.' }))));
  };
  /* KYC · camera 59:4437 (front) → shutter → · camera · back 461:31242 for a two-sided ID; a passport shoots its photo page once (ID camera 476:31306).
     Each shot is kept at once (the ID camera has no preview step) */
  APP.screens['kyc-camera'] = function Camera(p) {
    var sd = R.useState(p.params.side || 'front'), side = sd[0];
    function shot() {
      // MOCK(sample): no photo is taken; production captures the camera frame, compresses it and uploads it with I4
      var o = {}; o[side] = true; put(o);
      if (side === 'front' && !K().back) sd[1]('back'); else APP.back();
    }
    return h(CS.Page, { bg: 'dark', theme: 'dark', still: true, bodyStyle: { height: '100%' } },
      h(CS.CameraView, { mode: 'id', side: side, onShoot: shot, onClose: APP.back }));
  };
  /* ID in use (owner 2026-12-18): three ways out, as rows (icon · title · sub · chevron) — no footer buttons, no art */
  APP.sheets['id-inuse'] = APP.sheet(function () {
    return { header: { title: 'This ID is already in use' },
      body: h('div', { style: { paddingBottom: 'var(--space-600)' } },
        pad(h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, 'It’s linked to another PocoCash account.'), { padding: 'var(--space-300) var(--cs-page-x) var(--space-300)' }),
        h(CS.ListRow, { icon: 'user', title: 'Log in to that account', sub: 'Use the number you signed up with', divider: true,
          onClick: function () { APP.close(); APP.go('login'); } }),
        /* no access to that number: Change phone number (old number → selfie → new number), then Log in with the new number */
        h(CS.ListRow, { icon: 'smartphone', title: 'I can’t access that number', sub: 'Change it with a selfie', divider: true,
          onClick: function () { APP.close(); APP.go('phone-old', { from: 'login' }); } }),
        h(CS.ListRow, { icon: 'id-card', title: 'Use a different ID', sub: 'Pick another government ID',
          onClick: function () { put(Object.assign({ idType: null }, NO_PHOTOS)); APP.close(); } })) };
  });
  /* ID failed (owner 2026-12-18): one button — the reason, three tips (icon rows, not tappable), Retake photos; no "Enter details myself", no art */
  var RETAKE_TIPS = [['id-card', 'Keep all four corners in view'], ['sun', 'Avoid glare and shadows'], ['eye', 'Make sure the text is sharp']];
  APP.sheets['id-failed'] = APP.sheet(function () {
    return { header: { title: 'We couldn’t verify your ID' },
      footer: { buttons: [{ label: 'Retake photos', onClick: function () { put(NO_PHOTOS); APP.close(); } }] },
      body: h(CS.Stack, { pad: true, gap: 600, style: { padding: 'var(--space-300) var(--cs-page-x) var(--space-600)' } },
        h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, 'The photo may be blurry or cut off. ' + (isPassport(K().idType) ? 'Retake the photo page' : 'Retake both sides') + ' with these in mind:'),
        h('div', null, RETAKE_TIPS.map(function (x) { return h(CS.ListRow, { key: x[1], icon: x[0], title: x[1], trailing: 'none' }); }))) };
  });
  APP.screens['kyc-details'] = function Details(p) {
    var manual = !!p.params.manual, E = useErrs(), k = K();
    R.useEffect(function () { if (!manual && !K().idNo) put(fromId()); }, []);
    function next() {
      var x = {};
      if (!/^[A-Za-z0-9-]{4,}$/.test(k.idNo || '')) x.idNo = 'Use at least 4 letters, numbers or dashes.';
      if (!k.dob) x.dob = 'Select your date of birth.';
      else if (D.add(k.dob, 18 * 365.25) > D.today) x.dob = 'You need to be 18 or older to apply.';
      E.set(x); if (Object.keys(x).length) { APP.toast('Check the highlighted fields.'); return; }
      stepDone(2, 'ID added', function () { APP.go('kyc-selfie-guide'); });
    }
    return h(CS.Page, { top: stepTop(h(CS.NavBar, { title: 'Check the details', onBack: APP.back }), 2, 'Your ID'), bottom: h(CS.BottomBar, { buttons: [{ label: 'Next', onClick: next }] }) },
      h(CS.Stack, { gap: 700, style: { padding: 'var(--space-100) 0 var(--space-800)' } }, h(CS.Stack, { pad: true, gap: 700 },
          h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, manual ? 'We couldn’t read your ID. Enter your details exactly as they appear on it.' : 'We read these from your ID. Fix anything that’s wrong.'),
          select('idType', 'ID type'), text('idNo', 'ID number', 'As shown on your ID', E.get('idNo')), select('gender', 'Gender'), select('dob', 'Date of birth', E.get('dob')),
          text('address', 'House no., street, barangay', 'e.g. 12 Mabini St., San Roque'), select('city', 'City / province'))));
  };

  /* the face camera's flow, shared by the selfie and the phone face check (Face camera 463:30950): take → shutter → review (Take again / Next)
     → Next → checking → onPass, or failed (Tune → Selfie check: fails the first time; the shutter takes it again) */
  function FaceCheck(p) {
    var st = R.useState(p.state || 'take'), s = st[0], alive = R.useRef(true);
    R.useEffect(function () { return function () { alive.current = false; }; }, []);
    function check() {
      st[1]('checking'); p.tries.n++;
      // MOCK(I7): uploads the selfie + liveness to I7 (N2 for the phone change, F5 for the withdrawal account); its result replaces the wait and TU.selfie
      APP.wait(1500).then(function () { if (!alive.current) return; if (TU.selfie === 'fail' && p.tries.n === 1) st[1]('failed'); else { st[1]('take'); p.onPass(); } });   /* back from the next step finds the camera ready again */
    }
    return h(CS.Page, { bg: 'dark', theme: 'dark', still: true, bodyStyle: { height: '100%' } },
      // MOCK(sample): the shutter only changes the state; production captures the face from the device camera
      h(CS.CameraView, { mode: 'face', state: s, onBack: APP.back, onShoot: function () { st[1]('review'); }, onRetake: function () { st[1]('take'); }, onNext: check }));
  }

  /* Step 3 · the guide before the camera (owner, 2026-12-22): why a selfie, and four tips (they were a sheet, 84:8047, that nothing opened) → the camera */
  var SELFIE_TIPS = [['sun', 'Find good light', 'Face a window or a lamp. Avoid light behind you.'], ['scan-face', 'Show your whole face', 'Take off glasses, masks and hats.'],
    ['eye', 'Look straight ahead', 'Hold the phone at eye level and keep still.'], ['user', 'Only you in the photo', 'Make sure no one else is in the frame.']];
  function selfieGuide(top, why, next, gapTop) {   /* shared with changing the withdrawal account */
    return h(CS.Page, { top: top, bottom: h(CS.BottomBar, { buttons: [{ label: 'Open camera', onClick: next }] }) },
      /* owner 2026-12-23: the ring in the middle of the room that is left, the tips on the bottom bar; a short screen keeps the plain order and scrolls */
      h(CS.Stack, { gap: 700, className: 'cs-fillrest', style: { padding: 'var(--space-' + gapTop + ') 0 var(--space-300)' } },
        pad(h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, why)),
        h(CS.SelfieViewfinder, { size: 'small', fill: true }),
        h('div', null, SELFIE_TIPS.map(function (x) { return h(CS.ListRow, { key: x[1], icon: x[0], title: x[1], sub: x[2], trailing: 'none' }); }))));
  }
  APP.screens['kyc-selfie-guide'] = function SelfieGuide() {
    return selfieGuide(stepTop(h(CS.NavBar, { title: 'Take a selfie', onBack: APP.back }), 3, 'Selfie'), 'We’ll compare your face with the photo on your ID to make sure it’s you.', function () { APP.go('kyc-selfie'); }, 100);
  };

  /* Step 3 · Selfie: KYC · selfie 59:4710 (take) · review 463:30975 · uploading 59:4797 (checking) · failed 59:4893 — the face camera fills the screen
     (the step bar, tips chips and bottom bar went with the old layout) */
  var selfieTries = { n: 0 };
  APP.screens['kyc-selfie'] = function Selfie(p) {
    return h(FaceCheck, { state: { live: 'take', uploading: 'checking' }[p.params.state] || p.params.state, tries: selfieTries, onPass: function () { stepDone(3, 'Selfie added', function () { APP.go('kyc-contact'); }); } });
  };
  /* Changing the withdrawal account (owner, 2026-12-22): "Is this account correct?" → the same guide and face camera as step 3, without the step bar → saved (method-done).
     params: method (the new account) · fix (after a failed transfer: the loan is sent again). Nothing is saved until the check passes. */
  var methodTries = { n: 0 };
  APP.screens['method-selfie-guide'] = function MethodSelfieGuide(p) {
    return selfieGuide(h(CS.NavBar, { title: 'Take a selfie', onBack: APP.back }), 'Before we change your account, we’ll compare your face with the photo on your ID to make sure it’s you.',
      function () { APP.go('method-selfie', p.params); }, 300);
  };
  APP.screens['method-selfie'] = function MethodSelfie(p) {
    return h(FaceCheck, { state: p.params.state, tries: methodTries, onPass: function () { if (p.params.method) APP.keepMethod(p.params.method, p.params.fix); else APP.back(); } });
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
    var BAD = 'Enter 10 to 12 digits, like 0917 123 4567.', SAME = 'Use a different number from your first contact.', no = [k.contact1No || '', k.contact2No || ''], same = !badPhone(no[0]) && !badPhone(no[1]) && CS.phoneKey(no[0]) === CS.phoneKey(no[1]);
    function next() {
      var x = {};
      [1, 2].forEach(function (i) {
        if (!(k['contact' + i + 'Name'] || '').trim()) x['contact' + i + 'Name'] = 'Enter your contact’s full name.';
        if (badPhone(no[i - 1])) x['contact' + i + 'No'] = BAD;
      });
      if (same) x.contact2No = SAME;
      E.set(x); if (Object.keys(x).length) { jump[1](function (n) { return n + 1; }); APP.toast('Check the highlighted fields.'); return; }
      stepDone(4, 'Contacts added', function () { APP.go('kyc-account'); });
    }
    /* to the first field with an error, ready to type */
    R.useEffect(function () { if (jump[0]) CS.toFirstError(body.current); }, [jump[0]]);
    /* from the phone's contacts (owner, 2026-12-22): fills the name and the number, both can still be changed. A number that can't be used (a landline, or
       the other contact's) says so at once */
    function choose(i) {
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      APP.pickContact(i).then(function (c) { if (!c) return; var o = {}; o['contact' + i + 'Name'] = CS.contactName(c.name); o['contact' + i + 'No'] = CS.contactPhone(c.number); put(o); pick[1]({ i: i }); },
        function () { APP.toast('We couldn’t open your contacts. Type the details instead.'); });
    }
    R.useEffect(function () {
      if (!pick[0]) return; var i = pick[0].i;
      if (badPhone(no[i - 1])) E.add('contact' + i + 'No', no[i - 1].length < 10 || no[i - 1][0] === '0' ? 'Choose a mobile number, like 0917 123 4567.' : BAD); else if (same) E.add('contact2No', SAME); else return;
      see[1](function (n) { return n + 1; });
    }, [pick[0]]);
    R.useEffect(function () { if (see[0]) CS.toFirstError(body.current, true); }, [see[0]]);   /* seen, but no keyboard: the person didn't type */
    function one(i, title) {
      var nk = 'contact' + i + 'Name', pk = 'contact' + i + 'No', set = function (key) { return function (x) { var o = {}; o[key] = x; put(o); }; };
      return h(CS.ContactFields, { title: title, name: k[nk], phone: k[pk], nameError: E.get(nk), phoneError: i === 2 && !same && !badPhone(no[1]) ? null : E.get(pk), onName: set(nk), onPhone: set(pk), onChoose: function () { choose(i); },
        done: !!(k[nk] || '').trim() && !badPhone(no[i - 1]) && !(i === 2 && same) });
    }
    return h(CS.Page, { top: stepTop(h(CS.NavBar, { title: 'Add two contacts', onBack: APP.back }), 4, 'Trusted contacts'), bottom: h(CS.BottomBar, { buttons: [{ label: 'Next', onClick: next }] }) },
      h('div', { ref: body, className: 'cs-pad cs-stack cs-gap-600', style: { paddingTop: 'var(--space-100)', paddingBottom: 'var(--space-800)' } },
        h(T, { t: 'paragraph-medium', style: { color: 'var(--content-secondary)' } }, 'We’ll only contact them if we can’t reach you.'),
        h(CS.Stack, { gap: 500 }, one(1, 'First contact'), one(2, 'Second contact')),
        h(T, { t: 'paragraph-xsmall', style: { color: 'var(--content-tertiary)' } }, 'SEC rules ask us for emergency contacts. We never share your loan details with them. If you choose from your phone, we only see the contact you pick.')));
  };

  /* Step 5 · The account the loan is sent to (owner, 2026-12-22: added here, no longer while borrowing) → submitted. The Borrow page shows it and can still change it. */
  APP.screens['kyc-account'] = function Account() {
    var f = APP.useMethodForm(APP.S.order.method), once = useOnce();
    /* sent at once, no confirmation (owner, 2026-12-22): only changing the account later asks (borrow-method) */
    function submit() {
      var m = f.check(); if (!m) return;
      // MOCK(F3, I8): saves the account with F3, then submits the application with I8; userState review comes back from it
      once.run(function () { return APP.wait(1200).then(function () { stepDone(5, 'All 5 steps done',
        function () { APP.saveMethod(m); APP.set({ user: 'review', kyc: {} }); APP.home(); }, { title: 'Your application is in', note: 'We’ll let you know within 2 hours', button: 'Done' }); }); });
    }
    return h(CS.Page, { top: stepTop(h(CS.NavBar, { title: 'Add your account', onBack: APP.back }), 5, 'Withdrawal method'), bottom: h(CS.BottomBar, { buttons: [{ label: once.busy ? 'Submitting…' : 'Submit application', disabled: once.busy, onClick: submit }] }) }, f.body);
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
    function next() { if (!/^9\d{9}$/.test(v[0])) { e[1]('Enter your 10-digit mobile number, starting with 9.'); return; } APP.set({ oldPhone: v[0] }); APP.go('phone-selfie', { from: p.params.from }); }
    return h(CS.Page, { top: h(CS.NavBar, { title: 'Change phone number', onBack: APP.back }), bottom: h(CS.BottomBar, { buttons: [{ label: 'Next', onClick: next }] }) },
      phoneBody('Your previous phone number', 'Enter the number you used for your PocoCash account.', 600,
        pad(phoneField('Previous mobile number', v[0], function (x) { v[1](x); e[1](null); }, e[0]))));
  };
  APP.screens['phone-selfie'] = function PhoneSelfie(p) {
    return h(CS.Page, { top: h(CS.NavBar, { title: 'Change phone number', onBack: APP.back }), bottom: h(CS.BottomBar, { buttons: [{ label: 'Next', onClick: function () { APP.go('phone-face', { from: p.params.from }); } }] }) },
      phoneBody('Take a selfie', 'To protect your account, we need to check it’s really you.', 700,
        h('div', { style: { display: 'flex', justifyContent: 'center' } }, h(CS.SelfieViewfinder, {}))));
  };
  /* Phone · face check 60:4794 (review) · live 84:8513 (take) · failed 186:96 — the same face camera as the selfie */
  var faceTries = { n: 0 };
  APP.screens['phone-face'] = function PhoneFace(p) {
    return h(FaceCheck, { state: { live: 'take', preview: 'review' }[p.params.state] || p.params.state, tries: faceTries, onPass: function () { APP.go('phone-new', { from: p.params.from }); } });
  };
  APP.screens['phone-done'] = function PhoneDone(p) {
    return h(CS.Page, { top: h(CS.NavBar, { title: 'Change phone number', onBack: false }), bottom: h(CS.BottomBar, { buttons: [{ label: 'Done', onClick: APP.back }] }) },
      h('div', { className: 'cs-center' }, h(CS.Result, { art: 'caught-up', title: 'Your number is updated', body: 'Use ' + (p.params.masked || APP.S.phoneMasked || D.phoneMasked) + ' to log in from now on.' })));
  };
  APP.screens['phone-new'] = function PhoneNew(p) {
    var v = R.useState(''), e = R.useState(null), sent = R.useState(!!p.params.code), code = R.useState(''), way = R.useState(0), left = R.useState(59), sec = left[0];
    var old = APP.S.oldPhone || '9171236789';
    var first = R.useRef(true); R.useEffect(function () { first.current = false; }, []);
    function send() { if (!/^9\d{9}$/.test(v[0])) { e[1]('Enter your 10-digit mobile number, starting with 9.'); return; } if (v[0] === old) { e[1]('This is your previous number. Enter the new one.'); return; } left[1](59); sent[1](true); }
    /* Resend counts down from 0:59 once the code is sent, and turns on at 0:00 */
    R.useEffect(function () { if (!sent[0]) return; var id = setInterval(function () { left[1](function (x) { return Math.max(0, x - 1); }); }, 1000); return function () { clearInterval(id); }; }, [sent[0]]);
    function resend(by) { left[1](59); APP.toast(by ? 'We sent a new code by ' + by + '.' : 'We sent a new code.'); }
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
    return h(CS.Page, { top: h(CS.NavBar, { title: 'Change phone number', onBack: APP.back }), bottom: sent[0] ? null : h(CS.BottomBar, { buttons: [{ label: 'Send code', onClick: send }] }) },
      /* code (186:38): one Heading/Medium line, then the code, resend line, pills (12 apart) and "another way" (label → chips 8), 16 apart */
      /* the number → the code fades in (FADE), at once so the code field can open the keyboard from the tap */
      h(CS.m.div, { key: sent[0] ? 'code' : 'number', initial: first.current ? false : { opacity: 0 }, animate: { opacity: 1, transition: CS.MT.FADE } }, sent[0] ? h(CS.Stack, { gap: 600, style: { padding: 'var(--space-600) 0 var(--space-800)' } },
          h(CS.PageHead, { title: 'Enter the 6-digit code sent to your new number ' + shown, size: 'medium' }),
          h(CS.Stack, { pad: true, gap: 600 }, h(CS.OTP, { value: code[0], onChange: code[1], autoFocus: !AUTO }),
            h(T, { t: 'paragraph-xsmall', style: { color: 'var(--content-tertiary)' } }, 'Didn’t get it? Resend in 0:' + String(sec).padStart(2, '0')),
            h('div', { style: { display: 'flex', gap: 'var(--space-500)' } }, h(CS.PillButton, { label: 'Resend', disabled: sec > 0, onClick: function () { resend(); } }), h(CS.PillButton, { label: 'Use a different number', onClick: function () { sent[1](false); code[1](''); } })),
            h(CS.Stack, { gap: 300 }, h(T, { t: 'label-medium', style: { color: 'var(--content-primary)' } }, 'Get the code another way'),
              h('div', { className: 'cs-chips' }, ['SMS', 'Call', 'Viber', 'WhatsApp'].map(function (x, i) { return h(CS.Chip, { key: x, label: x, on: way[0] === i, onClick: function () { way[1](i); resend(x); } }); })))))
        : phoneBody('Your new phone number', 'We’ll send a verification code to this number.', 600,
          pad(phoneField('New mobile number', v[0], function (x) { v[1](x); e[1](null); }, e[0], { autoFocus: !AUTO })))));
  };
})();
