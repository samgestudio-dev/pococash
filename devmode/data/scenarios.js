/* PocoCash Dev Mode — scenarios: every way into every app page, drawn as UX steps (checked by tools/check-scenarios.mjs).
   Built the PeraSure way (its devmode/data/scenarios.js is the reference; owner, 2026-12-18). The Scenarios and Insights tabs read this.
   This file is made by tools/build-scenarios.mjs from devmode/data/scenarios.parts/*.js — edit the parts, then run
   `node tools/build-scenarios.mjs` (it writes this file and runs the check).
   window.DM_SCENARIOS = {
     exceptions: [ { id, name: { zh, en } } ],            the exception types a scenario should answer for (fail, empty, timeout, offline, declined)
     groups:    [ { id, name: { zh, en }, subs: [ { id, name: { zh, en } } ] } ],   subs optional: sub-groups, small headings inside the group
     scenarios: [ { id, group, sub, title: { zh, en }, who: { zh, en }, goal: { zh, en },
                    na: [ { exception, why: { zh, en } } ],   exceptions that cannot happen in this scenario, with the reason (see below)
                    steps: [ { id,                 unique inside the scenario
                               page,               a page id of devmode/data/pages.js
                               state,              that page's state `en` name; none = the default state (the first)
                               from,               id of an EARLIER step in this scenario; none = the step before it
                               action: { zh, en }, what the user does to get here (every step but the first)
                               cost: { inputs, wait },   what this screen asks of the user (counting rule below)
                               exception,          an exception id: this step shows that exception
                               notes: [ { kind: 'question' | 'dev' | 'pain' | 'opportunity', text: { zh, en },
                                          severity,   required on pain and opportunity, 1 | 2 | 3 (Low, Medium, High); never on dev / question
                                          owner,      who owns it (pain, opportunity and question), a name as text
                                          evidence: [ { label: { zh, en }, url } ],   where the note comes from
                                          status,     question only, 'open' | 'decided'; none = open
                                          decided: { date: 'YYYY-MM-DD', text: { zh, en } } } ] } ] } ],   required when status is 'decided'
     unreachable: [ { page, state?, why: { zh, en } } ]   page states no user can reach on their own; state none = the default state
     notWords: [ 'Limit paused' ]   words in quotes the app does not say, on purpose (_tail.js). Any other quoted English has to be a text of the app: node tools/devmode-live.mjs --check
   }
   The first step of a scenario is its entry (no action). Two steps with the same `from` are a fork.
   Steps only reference pages and states that exist in pages.js: a new state goes into pages.js first.
   Actions use the control's own label from the app code (app/screens-*.js, shared/cs-ui). Notes: `dev` = handoff rules, MOCK markers and
   where the demo differs from the real app; `question` = a decision still open; `pain` = where the user
   struggles; `opportunity` = a chance to do better.
   Only what cannot be computed is written. Steps, sheets (a state `kind`, else a page `kind`, of 'sheet') and page heat come from the
   data; the path, its length and its sheets are never typed in. Only `cost`, `exception` / `na` and the notes are written.
   Counting rule for `cost` (written per step; the scenario's cost is its longest path, the one with the most steps):
     inputs = each field or choice the user must act on to continue on that screen: a text field, a pick, an agreement to tick, a photo
       to take or upload. A verification code counts 1. Prefilled and untouched, or only tapping a button, counts 0.
     wait: true = the user waits for the system to go on: sending a code, review, payout, a "processing" page such as `sending`.
       An automatic hand-off, like the splash, is not a wait.
     Unsure: write no `cost` (a scenario with no cost on any step shows "—", never 0; `cost: { inputs: 0 }` is a real 0).
   `na` only when the code shows the exception cannot happen in that scenario, with the reason; unsure: leave it missing.
     An exception that looks the same everywhere is drawn once: z-answers.js then writes an `na` that names the scenario it is drawn in.
     What is still missing after that has no design yet (`node tools/check-scenarios.mjs --gaps` lists it).
   Dark states are not drawn as steps (owner, 2026-12-18: "dark就不用记入了"): every page's "Dark" state is listed in `unreachable` below. */
window.DM_SCENARIOS = (function () {
  function t(zh, en) { return { zh: zh, en: en }; }
  function dev(zh, en) { return { kind: 'dev', text: t(zh, en) }; }
  function ask(zh, en) { return { kind: 'question', text: t(zh, en) }; }
  function pain(sev, zh, en) { return { kind: 'pain', severity: sev, text: t(zh, en) }; }
  function opp(sev, zh, en) { return { kind: 'opportunity', severity: sev, text: t(zh, en) }; }
  function tap(label, zhMore, enMore) { return t('点 "' + label + '"' + (zhMore || ''), 'Tap "' + label + '"' + (enMore || '')); }
  function tab(label) { return t('点底部 "' + label + '" 标签', 'Tap the "' + label + '" tab'); }
  function auto(zh, en) { return t('自动：' + zh, 'Automatic: ' + en); }

  var exceptions = [
    { id: 'fail', name: t('失败', 'Failure') },
    { id: 'empty', name: t('空状态', 'Empty') },
    { id: 'timeout', name: t('超时 / 一直加载', 'Timeout / stuck loading') },
    { id: 'offline', name: t('断网', 'Offline') },
    { id: 'declined', name: t('被拒', 'Declined') }];

  var groups = [
    { id: 'new', name: t('新用户与登录', 'New users & log in') },
    { id: 'applying', name: t('申请借款', 'Applying') },
    { id: 'borrow', name: t('借款', 'Borrowing') },
    { id: 'declined', name: t('被拒与审批过期', 'Declined & approval expired') },
    { id: 'repay', name: t('还款中 / 逾期', 'Paying / overdue') },
    { id: 'loans', name: t('借款记录（暂停中，可能不上线）', 'Loan history (parked, may not ship)') },
    { id: 'account', name: t('账户与帮助（消息暂未上线）', 'Account & help (messages not built yet)') },
    { id: 'any', name: t('断网和出错（任何页面）', 'Offline and errors (any page)') }];

  var scenarios = [], unreachable = [];


  /* ======== part: a-new.js ======== */
  /* ================= New users & log in (drafted from app/screens-auth.js, app/screens-home.js, app/screens-more.js) ================= */
  /* notes used on more than one step of this part */
  var NEW = {
    splash: dev('直接打开演示地址会先进启动页，再到首页（第一次打开：先选语言，见「第一次打开 App 并登录」）；带 page、tab 等参数的链接会跳过。启动页只有 Logo 和产品名：图形在屏幕中间一笔画出（绿色先出），缩小左移，产品名逐个字母淡入，最后是横版 Logo（约 1.7 秒，含短暂停留，CS.Splash），P1 读完且 Logo 出来后原地淡出，进入首页；演示里 P1 固定 1.2 秒。正式 App 在 P1 读完后离开（先处理强制更新 / 维护）。',
      'The plain demo address opens on the splash, then Home (the first time: choosing a language, see “Open the app for the first time and log in”); links with a page or tab skip it. The splash: only the logo and the product name: the symbol draws in with one sweep in the middle of the screen (lime first), shrinks and slides left, and the name’s letters fade in one after another, ending as the horizontal logo (about 1.7 s with a short hold, CS.Splash); it fades out over Home once P1 has loaded and the logo is in; in the demo P1 takes a fixed 1.2 s. The real app leaves once P1 has loaded (force update / maintenance first).'),
    sending: dev('演示：发送页固定 1.6 秒后进入输入验证码；正式 App 在 A1 返回后进入，发送失败时显示 A1 的错误（还没设计）。',
      'Demo: the sending page moves on after a fixed 1.6 s; the real app moves on when A1 returns, and shows its error if sending fails (not designed yet).'),
    otpMock: dev('演示：服务器校验验证码（A2：WRONG_CODE { triesLeft } / LOCKED { retryIn }）由 Tune → Verification code → Wrong first 或输入 000000 来模拟；第 5 次错误后锁定。',
      'Demo: the server’s code check (A2: WRONG_CODE { triesLeft } / LOCKED { retryIn }) is faked by Tune → Verification code → Wrong first, or by typing 000000; the 5th wrong code locks it.'),
    who: dev('登录后去哪里（负责人 2026-12-23）：新用户直接进填资第 1 步，老用户进首页。正式 App 看 A2 的 isNewUser，首页状态来自 B1；演示里第一次打开算新用户，之后再登录算老用户（Tune → Who logs in 可以指定）。',
      'Where log in ends (owner, 2026-12-23): a new user goes straight to step 1 of applying, a returning user to Home. The real app reads isNewUser from A2 and Home’s state from B1; in the demo the first opening is a new user and any later log in a returning one (Tune → Who logs in decides it).'),
    skeleton: dev('加载中：首页的标签、金额、按钮区和借款卡是骨架块，App 栏和法律说明是真的（负责人 2026-11-21）。骨架对所有账户状态都一样；Dev Mode 的这一帧画在还款中的账户上。Tune → Network → Stuck loading 可以一直停在这里。',
      'Loading: the top’s label, amount, button area and a loan card are skeleton blocks; the app bar and the legal note are real (owner, 2026-11-21). The skeleton is the same for every account state; Dev Mode’s frame draws it over a paying account. Tune → Network → Stuck loading keeps it on screen.')
  };

  scenarios.push(
    { id: 'pc-first-open-log-in', group: 'new',
      title: t('第一次打开 App 并登录', 'Open the app for the first time and log in'),
      who: t('刚下载 App、还没有账户的人', 'Someone who has just installed the app and has no account'),
      goal: t('选好语言，看完权限说明，用手机号登录，直接开始填资', 'Choose a language, see what the permissions are for, log in with a mobile number and start applying at once'),
      na: [
        { exception: 'empty', why: t('这条路上没有从服务器读的列表：权限页的四行是写死的，所以不会出现空状态。', 'Nothing on this path is a list read from the server: the four permission rows are fixed, so there is no empty state.') },
        { exception: 'declined', why: t('登录只是验证手机号，不提交需要批准的申请，不会被拒。', 'Logging in only confirms the phone number; nothing is sent for approval, so nothing can be declined.') }],
      steps: [
        { id: 'splash', page: 'splash', cost: { inputs: 0 }, notes: [NEW.splash] },
        { id: 'lang', page: 'language', state: 'English', cost: { inputs: 1 }, action: auto('启动页之后（只在第一次打开时）', 'after the splash, the first time only'),
          notes: [dev('App 的第一页（负责人 2026-12-23）：English 或 Taglish，点了整页马上变，没有返回箭头。手机语言是 Tagalog / Filipino 时先勾 Taglish（T5），否则勾 English。以后在 Account → Language 里改。',
            'The first page of the app (owner, 2026-12-23): English or Taglish; a tap changes the page at once; no back arrow. Taglish is ticked to begin with when the phone is in Tagalog or Filipino (T5), else English. Changed later in Account → Language.')] },
        { id: 'lang-tl', page: 'language', state: 'Taglish', from: 'lang', cost: { inputs: 1 }, action: tap('Taglish') },
        { id: 'perm', page: 'permission', from: 'lang', cost: { inputs: 0 }, action: tap('Continue'),
          notes: [dev('四项权限都是必须的（负责人 2026-12-29）：Location、SMS、App usage、Camera，每项只写用来做什么，不标可选；不要日历权限。App usage 在 Android 上要到系统设置里打开。',
            'All four permissions are required (owner, 2026-12-29): Location, SMS, App usage and Camera, each with only what it is for; nothing is marked as optional, and the calendar isn’t asked for. App usage is turned on in Android’s settings.'),
            dev('第一次打开的第二页，没有返回箭头。同意勾默认已勾；取消勾时 "Agree and continue" 不能点。这时还没登录：同意结果先存在手机里，A2 成功后再发 A5 / A6。',
            'The second page of the first opening, so no back arrow. The consent box starts ticked; unticked, "Agree and continue" is off. Nobody is logged in yet: keep the answer on the phone and send A5 / A6 once A2 has succeeded.'),
            ask('"Not now" 和 "Agree and continue" 现在做的事一样，都到登录页。四项权限都是必须的，正式 App 里 "Not now" 之后什么时候再向用户要？',
              '"Not now" does the same as "Agree and continue" today: both go to Log in. All four permissions are required: in the real app, when are they asked for again after "Not now"?')] },
        { id: 'login-later', page: 'login', from: 'perm', cost: { inputs: 1 }, action: tap('Not now'),
          notes: [dev('之后第一次在 “Your ID” 点照片框时，会弹 “Allow camera access” 再问一次相机权限。', 'The first photo tile tap on “Your ID” asks for the camera again with “Allow camera access”.')] },
        { id: 'login', page: 'login', from: 'perm', cost: { inputs: 1 }, action: tap('Agree and continue'),
          notes: [dev('第一次打开时登录页没有返回箭头，必须先登录；关掉再打开，启动页之后直接到这页，不再问语言和权限（负责人 2026-12-23）。演示用 ?open=first 或 Tune → Opening the app 再看一次。',
            'On the first opening Log in has no back arrow: people log in first. Closed and opened again, the splash leads straight here; the language and the permissions are not asked again (owner, 2026-12-23). See it again in the demo with ?open=first or Tune → Opening the app.'),
            dev('同意条款的勾默认已勾上；取消勾后点 Continue 只弹提示 “Tick the box to agree to the terms first.”。可以填 9 开头的 10 位，也可以填 09 开头的 11 位（负责人的 028 字段表，2026-12-22）；不对时栏位下显示 “Enter your mobile number”。',
            'The terms box starts ticked; untick it and Continue only shows the toast “Tick the box to agree to the terms first.”. It takes 10 digits starting with 9 or 11 starting with 09 (owner’s field list 028, 2026-12-22); anything else shows “Enter your mobile number” under the field.')] },
        { id: 'terms', page: 'legal', state: 'Terms', from: 'login', cost: { inputs: 0 }, action: tap('Terms of Service', '（勾选框旁的链接）', ' (the link beside the box)') },
        { id: 'old', page: 'phone-old', from: 'login', cost: { inputs: 1 }, action: tap('No longer have access to your number?'),
          notes: [dev('走换手机号的流程（旧号码 → 自拍 → 人脸核验 → 新号码 + 验证码），结束后回到登录页并填好新号码（负责人 2026-11-20）。',
            'Opens the change-number flow (old number → selfie → face check → new number + code); at the end it comes back to Log in with the new number filled in (owner, 2026-11-20).')] },
        { id: 'sending', page: 'sending', from: 'login', cost: { inputs: 0, wait: true }, action: t('输入手机号，保持条款已勾，点 "Continue"', 'Type the mobile number, keep the terms ticked, tap "Continue"'), notes: [NEW.sending] },
        { id: 'otp', page: 'otp', state: 'Typing', cost: { inputs: 1 }, action: auto('验证码发出后进入', 'once the code is sent'),
          notes: [NEW.otpMock, dev('重发按钮在收码方式下面靠右：先显示 "Resend in 0:59" 倒计时、不能点，到 0 变成 "Resend"（负责人 2026-12-25）；"Get the code another way" 可以改用 SMS、Call、Viber 或 WhatsApp，点了立刻重发并重新倒计时。',
            'The resend button sits under the ways to get the code, on the right: it counts down in its label, "Resend in 0:59", and can’t be tapped until it says "Resend" (owner, 2026-12-25); "Get the code another way" switches to SMS, Call, Viber or WhatsApp, which resends at once and restarts the countdown.')] },
        { id: 'back-login', page: 'login', from: 'otp', cost: { inputs: 1 }, action: t('号码填错了：点左上角返回箭头', 'Wrong number: tap the back arrow at the top') },
        { id: 'apply', page: 'kyc-info', state: 'Empty', from: 'otp', cost: { inputs: 2 }, action: t('输入正确的 6 位验证码（输满自动校验）', 'Type the right 6-digit code (it checks itself once all 6 are in)'), notes: [NEW.who] },
        { id: 'home-new', page: 'home', state: 'New user', cost: { inputs: 0 }, action: t('点左上角返回箭头', 'Tap the back arrow at the top'),
          notes: [dev('填资下面就是首页，返回回不到验证码页；从 "Get started" 可以再进来。', 'Home is right under applying, so Back cannot return to the code page; "Get started" opens applying again.')] },
        { id: 'badnumber', page: 'login', state: 'Number not valid', from: 'login', exception: 'fail', cost: { inputs: 1 }, action: t('号码没填对，点 "Continue"', 'Type a number that isn’t valid, tap "Continue"'),
          notes: [dev('只在点 Continue 时检查；一改动就回到正常样式。', 'Checked only on Continue; any change brings back the normal look.')] }] },

    { id: 'pc-log-in-returning', group: 'new',
      title: t('老用户再次登录', 'A returning user logs in again'),
      who: t('有账户、退出过登录的人', 'Someone with an account who had logged out'),
      goal: t('用手机号登录，回到自己的首页', 'Log in with the mobile number and get back to their own Home'),
      na: [
        { exception: 'empty', why: t('登录这几页没有列表，不会出现空状态。', 'The log in pages have no list, so there is no empty state.') },
        { exception: 'declined', why: t('登录只是验证手机号，不提交需要批准的申请，不会被拒。', 'Logging in only confirms the phone number; nothing is sent for approval, so nothing can be declined.') }],
      steps: [
        { id: 'home', page: 'home', state: 'Logged out', cost: { inputs: 0 } },
        { id: 'login', page: 'login', cost: { inputs: 1 }, action: tap('Log in or sign up') },
        { id: 'sending', page: 'sending', cost: { inputs: 0, wait: true }, action: t('输入手机号，点 "Continue"', 'Type the mobile number, tap "Continue"'), notes: [NEW.sending] },
        { id: 'otp', page: 'otp', state: 'Typing', cost: { inputs: 1 }, action: auto('验证码发出后进入', 'once the code is sent') },
        { id: 'in', page: 'home', state: 'Can borrow · no loan', cost: { inputs: 0 }, action: t('输入正确的 6 位验证码', 'Type the right 6-digit code'), notes: [NEW.who] },
        { id: 'wrong', page: 'otp', state: 'Wrong code', from: 'otp', cost: { inputs: 1 }, exception: 'fail', action: t('输入错误的 6 位验证码', 'Type a wrong 6-digit code') }] },

    { id: 'pc-log-in-wrong-code', group: 'new',
      title: t('输错验证码，或尝试过多被锁', 'Wrong code, or too many tries'),
      who: t('正在登录、验证码输错的人', 'Someone logging in who types a wrong code'),
      goal: t('输对验证码继续，或知道什么时候能再试', 'Get the code right, or know when they can try again'),
      na: [
        { exception: 'empty', why: t('验证码页没有列表，不会出现空状态。', 'The code page has no list, so there is no empty state.') },
        { exception: 'declined', why: t('只是验证手机号，不提交需要批准的申请，不会被拒。', 'Only the phone number is checked; nothing is sent for approval, so nothing can be declined.') }],
      steps: [
        { id: 'login', page: 'login', cost: { inputs: 1 } },
        { id: 'sending', page: 'sending', cost: { inputs: 0, wait: true }, action: t('输入手机号，点 "Continue"', 'Type the mobile number, tap "Continue"'), notes: [NEW.sending] },
        { id: 'otp', page: 'otp', state: 'Typing', cost: { inputs: 1 }, action: auto('验证码发出后进入', 'once the code is sent') },
        { id: 'wrong', page: 'otp', state: 'Wrong code', cost: { inputs: 1 }, exception: 'fail', action: t('输入错误的 6 位验证码', 'Type a wrong 6-digit code'),
          notes: [NEW.otpMock, dev('栏位变红，下方显示 “Incorrect code. Please try again.”；一改动就回到正常样式。', 'The boxes turn red with “Incorrect code. Please try again.” under them; any change brings back the normal look.'),
            opp(1, 'A2 返回剩余次数（triesLeft），但页面不显示。提示 “还能试 2 次” 能让用户在被锁前停下来改用别的方式收码。',
              'A2 returns the tries left (triesLeft), but the page doesn’t show it. Saying “2 tries left” would let people stop and get the code another way before they are locked out.')] },
        { id: 'again', page: 'otp', state: 'Typing', from: 'wrong', cost: { inputs: 1 }, action: t('在 "Get the code another way" 里点 "Viber"（立刻重发，重新倒计时）', 'Tap "Viber" under "Get the code another way" (resends at once and restarts the countdown)') },
        { id: 'apply', page: 'kyc-info', state: 'Empty', from: 'wrong', cost: { inputs: 2 }, action: t('改成正确的验证码', 'Type the right code'), notes: [NEW.who] },
        { id: 'locked', page: 'otp', state: 'Too many tries', from: 'wrong', cost: { inputs: 0, wait: true }, exception: 'fail', action: t('继续输错，第 5 次错误后锁定', 'Keep getting it wrong: the 5th wrong code locks it'),
          notes: [dev('锁定：验证码框、重发按钮（"Resend in 10:00"）和所有收码方式都不能点，显示 “Too many tries. You can try again in 10:00.”；演示里 10:00 不会倒数。',
            'Locked: the code boxes, the resend button ("Resend in 10:00") and every way to get the code are off, with “Too many tries. You can try again in 10:00.”; in the demo the 10:00 does not count down.'),
            pain(2, '锁定后页面上能点的只剩返回箭头，也没有说明返回后能不能换号码或联系客服。',
              'Once locked, the only thing left to tap is the back arrow, and nothing says whether going back lets them use another number or reach support.'),
            ask('锁定 10 分钟是按这个号码还是按这台手机？返回登录页换一个号码能不能马上再收码？',
              'Is the 10-minute lock on the number or on the phone? Can they go back to Log in and get a code for another number straight away?')] },
        { id: 'back', page: 'login', cost: { inputs: 1 }, action: t('点左上角返回箭头', 'Tap the back arrow at the top') }] },

    { id: 'pc-open-app-new-user', group: 'new',
      title: t('已登录、还没申请的人再次打开 App', 'Open the app again, logged in but not applied yet'),
      who: t('登录过但还没申请借款的新用户', 'A new user who has logged in but not applied yet'),
      goal: t('回到首页，开始申请', 'Get back to Home and start applying'),
      na: [{ exception: 'declined', why: t('只是打开首页，没有提交任何需要批准的东西，不会被拒。', 'Only Home opens; nothing is sent for approval, so nothing can be declined.') }],
      steps: [
        { id: 'splash', page: 'splash', cost: { inputs: 0 }, notes: [NEW.splash] },
        { id: 'loading', page: 'home', state: 'Loading', cost: { inputs: 0, wait: true }, action: auto('启动页之后进入首页，等待账户状态（B1 / B2）', 'Home after the splash, waiting for the account state (B1 / B2)'), notes: [NEW.skeleton] },
        { id: 'home', page: 'home', state: 'New user', cost: { inputs: 0 }, action: auto('数据读到后，骨架换成新用户首页', 'once the data is in, the skeleton gives way to the new-user Home'),
          notes: [dev('新用户首页的标题是 “See how much you can borrow”，白卡里依次是 “Why PocoCash”（横排三张小图，各一句话）、“How it works” 三步、“Safe with us”（SEC 牌照卡，像一张磨砂炫光的银行卡，点开是牌照页；联系人、数据、客服）、再一次 “Get started” 和法律说明；未登录时内容相同，按钮是 “Log in or sign up”。不放费用例子（负责人 2026-12-28）。没提交申请前不显示 “Your payments”，也没有 For you（负责人 2026-12-22）。', 'The new-user top says “See how much you can borrow”; the sheet has, in this order, “Why PocoCash” with three small pictures side by side and one line each, three steps under “How it works”, “Safe with us” (the SEC licence as a frosted, glowing bank card that opens its page; contacts, data, support), “Get started” once more and the legal note; logged out it is the same with “Log in or sign up”. No example of what a loan costs (owner, 2026-12-28). “Your payments” does not show before the application is sent, and there is no For you (owner, 2026-12-22).')] },
        { id: 'apply', page: 'kyc-info', state: 'Empty', cost: { inputs: 2 }, action: tap('Get started', '（申请的每一步见「申请借款」）', ' (each step of the application in “Apply to borrow”)') },
        { id: 'stuck', page: 'home', state: 'Loading', from: 'loading', cost: { inputs: 0, wait: true }, exception: 'timeout', action: t('网络很慢：骨架一直不消失', 'A very slow network: the skeleton never goes away'),
          notes: [ask('首页一直加载时多久算超时？超时后显示 “Something went wrong” 页，还是在首页里给重试？现在没有设计。',
            'How long can Home stay loading before it counts as a timeout? After that, the “Something went wrong” page, or a retry on Home itself? Not designed yet.')] },
        { id: 'slow', page: 'splash', state: 'Still loading', from: 'splash', cost: { inputs: 0, wait: true }, exception: 'timeout', action: t('网络慢：Logo 出来时 P1 还没读完', 'A slow network: P1 has not loaded when the logo is in'),
          notes: [dev('Logo 出来后，图形的圆环每隔一会儿慢慢转一圈，直到 P1 读完，把当前这圈转完再进入首页（Tune → Network → Slow / Stuck loading 可看）。',
            'Once the logo is in, the symbol’s ring makes a slow full turn now and then until P1 has loaded; the turn under way finishes, then Home opens (Tune → Network → Slow / Stuck loading shows it).'),
            ask('启动页最多等多久算超时？超时后进 “Something went wrong” 页还是断网页？现在没有设计。', 'How long can the splash wait before it counts as a timeout? After that, the “Something went wrong” page or the offline page? Not designed yet.')] },
        { id: 'offline', page: 'system-offline', from: 'splash', cost: { inputs: 0 }, exception: 'offline', action: t('打开 App 时没有网络', 'No connection when the app opens'),
          notes: [dev('演示里断网页只能用地址打开（?page=system-offline），App 不会自己进入；"Try again" 等 0.9 秒后回到上一页或首页。正式 App 重做失败的请求。',
            'In the demo the offline page only opens from the address (?page=system-offline), never by itself; "Try again" waits 0.9 s, then goes back or to Home. The real app repeats the call that failed.')] },
        { id: 'retry', page: 'home', state: 'New user', cost: { inputs: 0 }, action: tap('Try again', '（网络恢复后）', ' (once the connection is back)') },
        { id: 'account', page: 'account', state: 'New user', from: 'home', cost: { inputs: 0 }, action: tab('Account'),
          notes: [dev('还没申请过，所以没有 "Where we send your loan" 这一行；申请提交后才出现。', 'Nothing applied for yet, so there is no "Where we send your loan" row; it appears once the application is sent.')] }] });


  /* ======== part: b-applying.js ======== */
  /* ================= Applying (drafted from app/screens-apply.js, app/screens-home.js) ================= */
  /* notes used on more than one step of this part */
  var APPLY = {
    idCheck: dev('演示：照片的 id 发给 I5 核验，用 0.9 秒的等待加 Tune → ID check（Passes / ID already in use / Fails）代替；等待时 "Next" 不能点，连点只算一次。',
      'Demo: the photo ids go to I5 for the check, faked by a 0.9 s wait and Tune → ID check (Passes / ID already in use / Fails); "Next" is off while it runs, so a double tap sends one check.'),
    camera: dev('证件相机固定是深色，横着拿手机，标题和说明转 90°；没有预览，每张一拍就保留（MOCK：演示不拍真照片，只标记这一面已拍）。',
      'The ID camera is always dark and held sideways, so the title and instruction are turned 90°; there is no preview, each shot is kept at once (MOCK: the demo takes no real photo, it only marks the side as taken).'),
    camPreview: ask('演示拍完没有预览 / 重拍，但 API.md I4 写的是 “Use photo”。到底要不要预览？只用手动快门，还是做边缘检测自动拍？',
      'The demo has no preview / retake after a shot, but API.md I4 says “Use photo”. Which is it? Manual shutter only, or auto-capture with edge detection?'),
    selfieMock: dev('演示：自拍和活体检测发给 I7，用 1.5 秒的等待加 Tune → Selfie check（Fails first：这次访问第一次核验失败）代替。活体 SDK 还没选，可能自带相机页面。',
      'Demo: the selfie and liveness go to I7, faked by a 1.5 s wait and Tune → Selfie check (Fails first: the visit’s first check fails). The liveness SDK is not chosen yet and may bring its own camera screen.'),
    submit: dev('提交后（I8）账户变成审核中，填过的答案清空，页面栈重置到首页，返回回不到表单；圆环变成对勾，写 “Your application is in” · “We’ll let you know within 2 hours”，停住直到点 Done（负责人 2026-12-23）。连点只提交一次。',
      'After submitting (I8) the account is in review, the answers are cleared and the stack resets to Home, so Back cannot return to the form; the ring turns into a check with “Your application is in” · “We’ll let you know within 2 hours” and stays until Done (owner, 2026-12-23). A double tap submits once.'),
    account: dev('收款账户从借款时移到这里（负责人 2026-12-22）：和 “Withdrawal method” 是同一个表单，电子钱包和银行卡都叫 “Account number”；电子钱包默认带入本人手机号，银行卡号 8–16 位。借款页仍显示这个账户，也能改。点 “Submit application” 直接提交，不弹确认；之后更改账户才会弹窗核对，并要过活体识别（负责人 2026-12-22）。',
      'The account moved here from borrowing (owner, 2026-12-22): the same form as “Withdrawal method”; e-wallets and banks both ask for an “Account number”; an e-wallet’s starts with the person’s own mobile number, a bank’s is 8–16 digits. Borrow still shows the account and can change it. “Submit application” sends it at once, with no confirmation; only changing the account later asks, and needs a face check (owner, 2026-12-22).'),
    contacts: dev('两个联系人在同一页：各填姓名和手机号，填好一位标题旁出现绿勾。号码 10–12 位（0 开头要正好 11 位），两个号码不能相同（0917… 和 917… 算同一个）。点 "Next" 一次标出所有错误，并滚到第一个。',
      'Two contacts on one page: a name and a mobile number each, with a green check by the title once one is complete. A number has 10–12 digits (exactly 11 when it starts with 0) and the two must differ (0917… and 917… are the same). "Next" flags every error at once and scrolls to the first.')
  };

  scenarios.push(
    { id: 'pc-apply-for-limit', group: 'applying',
      title: t('申请借款（完整流程）', 'Apply to borrow'),
      who: t('登录了、还没申请的新用户', 'A new user, logged in, not applied yet'),
      goal: t('填完 5 步申请，提交审核', 'Fill in the 5 steps and send the application for review'),
      steps: [
        { id: 'home', page: 'home', state: 'New user', cost: { inputs: 0 } },
        { id: 'info', page: 'kyc-info', state: 'Empty', from: 'home', cost: { inputs: 2 }, action: tap('Get started'),
          notes: [dev('只有邮箱和婚姻状况两栏，工作和收入已去掉（负责人 2026-12-22）。导航栏和 “Step 1 of 5 · About you” 固定在顶部不随内容滚动（负责人 2026-11-19）。每个选择栏打开对应的选项表（见「填写第 1 步」）。',
            'Only email and marital status; work and income were removed (owner, 2026-12-22). The nav bar and “Step 1 of 5 · About you” stay fixed above the scroll (owner, 2026-11-19). Each select field opens its sheet (see “Fill in step 1”).')] },
        { id: 'reward', page: 'step-reward', state: 'Step 1', cost: { inputs: 0 }, action: t('填好，点 "Next"', 'Fill it in, tap "Next"'),
          notes: [dev('五步每完成一步都出现一次：圆环多一段，金额加 ₱500（₱0 → ₱2,500），约 2 秒后自己进入下一步，点一下跳过；退回去再点 Next 不会重复出现（负责人 2026-12-22）。下面第 2、3、4 步的动画相同，不再画。',
            'Shown once after each of the five steps: the ring gains a piece and the amount grows by ₱500 (₱0 → ₱2,500). It goes on by itself after about 2 s, a tap skips it, and going back and tapping Next again doesn’t show it twice (owner, 2026-12-22). Steps 2, 3 and 4 look the same and aren’t drawn again.')] },
        { id: 'id', page: 'kyc-id', state: 'Empty', cost: { inputs: 1 }, action: auto('动画结束，进入第 2 步', 'the ring leaves and step 2 is there'),
          notes: [dev('还没选证件类型：只有类型栏和提示，没有照片框，"Next" 不能点。', 'No ID type yet: only the type field and the notice, no photo tiles, "Next" off.')] },
        { id: 'type', page: 'pick', state: 'ID type', cost: { inputs: 1 }, action: tap('ID type', ' 栏', ' field') },
        { id: 'chosen', page: 'kyc-id', state: 'Chosen', cost: { inputs: 2 }, action: t('选 "PhilSys National ID"（选完自动关闭）', 'Pick "PhilSys National ID" (the sheet closes by itself)'),
          notes: [dev('护照以外的证件都要拍 “Front side” 和 “Back side” 两张，并排显示；两张都拍好 "Next" 才能点。', 'Every ID but a passport needs “Front side” and “Back side”, side by side; "Next" turns on once both are in.')] },
        { id: 'source', page: 'kyc-id', state: 'Photo source', cost: { inputs: 1 }, action: tap('Front side'),
          notes: [dev('点照片框先选照片来源（负责人 2026-12-18）：“Take a photo” 用相机，“Choose from gallery” 从相册选一张，不需要相机权限，选好直接填进照片框（MOCK：正式 App 打开手机的相册选择器）。',
            'A tile tap first asks where the photo comes from (owner, 2026-12-18): “Take a photo” uses the camera; “Choose from gallery” picks a photo already on the phone, needs no camera access, and fills the tile (MOCK: the real app opens the phone’s photo picker).')] },
        { id: 'access', page: 'kyc-id', state: 'Camera access', cost: { inputs: 0 }, action: tap('Take a photo', '（还没允许相机）', ' (camera not allowed yet)'),
          notes: [dev('只有允许之后才记住相机权限；点 "Not now" 后，下次点照片框会再问（MOCK：正式 App 读系统的权限状态）。', 'The camera permission is remembered only once allowed; after "Not now" the next tile tap asks again (MOCK: the real app reads the phone’s permission state).')] },
        { id: 'notnow', page: 'kyc-id', state: 'Chosen', from: 'access', cost: { inputs: 2 }, action: tap('Not now') },
        { id: 'front', page: 'kyc-camera', state: 'Front', from: 'access', cost: { inputs: 1 }, action: tap('Open Settings'),
          notes: [APPLY.camera, dev('演示里 "Open Settings" 直接算允许并打开相机；正式 App 跳到手机设置里的 App 权限，用户要自己回来。',
            'In the demo "Open Settings" counts as allowed and opens the camera; the real app deep-links to the app’s settings and the person has to come back by themselves.')] },
        { id: 'onein', page: 'kyc-id', state: 'Front added', cost: { inputs: 1 }, action: t('点快门（"Take photo"）：正面拍好，回到 “Your ID”', 'Tap the shutter ("Take photo"): the front is in, back to “Your ID”'),
          notes: [dev('一张一张拍（负责人 2026-12-28）：相机不会自己接着拍反面，由人再点 “Back side”；先拍哪一面都行。连点两下快门也只拍一张，第二下不会点到别的按钮。', 'One photo at a time (owner, 2026-12-28): the camera doesn’t go on to the back by itself, the person taps “Back side”; either side can come first. A double tap on the shutter is one photo, and the second tap presses nothing else.')] },
        { id: 'back', page: 'kyc-camera', state: 'Back', cost: { inputs: 1 }, action: tap('Back side', '，再点 "Take a photo"（相机已允许，不再问）', ', then "Take a photo" (the camera is allowed by now and isn’t asked for again)') },
        { id: 'added', page: 'kyc-id', state: 'Added', cost: { inputs: 0, wait: true }, action: t('点快门：两面都拍好，回到 “Your ID”', 'Tap the shutter: both sides in, back to “Your ID”'), notes: [APPLY.idCheck] },
        { id: 'details', page: 'kyc-details', state: 'Read from ID', cost: { inputs: 0 }, action: tap('Next', '（证件核验通过）', ' (the ID check passes)'),
          notes: [dev('从证件读出的栏位已填好（MOCK：FROM_ID 样例，正式用 I5 的 OCR 结果），保留用户选的证件类型。"Next" 检查证件号（至少 4 位字母、数字或横线）、出生日期和满 18 岁。',
            'The fields read from the ID arrive filled (MOCK: the FROM_ID sample; production uses I5’s OCR), keeping the ID type the person chose. "Next" checks the ID number (at least 4 letters, numbers or dashes), the date of birth and age 18 or older.'),
            dev('演示按 18 × 365.25 天算年龄；服务器要按日历日期判断。', 'The demo counts 18 × 365.25 days; the server must check by calendar date.'),
            ask('性别、地址和城市是必填吗？演示不检查。', 'Are gender, address and city required? The demo does not check them.')] },
        { id: 'guide', page: 'kyc-selfie-guide', cost: { inputs: 1 }, action: tap('Next'),
          notes: [dev('打开相机前的引导页（负责人 2026-12-22）：步骤条第 3 步，说明为什么要自拍，加 4 条拍摄技巧。', 'A guide before the camera (owner, 2026-12-22): step 3 on the step bar, why a selfie is needed, and four tips.')] },
        { id: 'selfie', page: 'kyc-selfie', state: 'Take', cost: { inputs: 0 }, action: tap('Open camera') },
        { id: 'review', page: 'kyc-selfie', state: 'Review', cost: { inputs: 0 }, action: t('点快门（"Take photo"）', 'Tap the shutter ("Take photo")'),
          notes: [dev('连点两下快门只算一次（负责人 2026-12-28）：停在这一步，照片还在，等人点 “Next” 或 “Take again”。', 'A double tap on the shutter counts once (owner, 2026-12-28): it stays on this step with the photo, and “Next” and “Take again” wait.')] },
        { id: 'checking', page: 'kyc-selfie', state: 'Checking', cost: { inputs: 0, wait: true }, action: tap('Next'), notes: [APPLY.selfieMock] },
        { id: 'contact', page: 'kyc-contact', state: 'Empty', cost: { inputs: 4 }, action: auto('自拍核验通过后进入第 4 步', 'step 4 opens once the selfie passes'),
          notes: [APPLY.contacts, dev('点 "From contacts" 直接打开手机系统的联系人选择器（负责人 2026-12-22），App 不画自己的列表；选中后填好姓名和号码，还能再改。不用申请通讯录权限，App 只拿到选中的那一位；不要读取或上传整个通讯录：Google Play 不允许贷款类 App 这样做。演示在安卓 Chrome（https）里打开真的选择器，其他浏览器直接填一个示例联系人。',
            '"From contacts" opens the phone’s own (system) contact picker (owner, 2026-12-22); the app draws no list. The chosen name and number fill the block and can still be changed. No contacts permission: the app gets only the chosen contact. Never read or upload the whole list: Google Play does not allow it for loan apps. The demo opens the real picker in Chrome on Android (https); other browsers get a sample contact.'),
            ask('要不要加 “关系” 栏？', 'Is a relationship field needed?')] },
        { id: 'contact-err', page: 'kyc-contact', state: 'Errors', cost: { inputs: 4 }, exception: 'fail', action: tap('Next', '（还没填）', ' (nothing filled in)') },
        { id: 'contact-same', page: 'kyc-contact', state: 'Same number', from: 'contact', cost: { inputs: 1 }, exception: 'fail', action: t('两位填同一个号码，点 "Next"', 'Give both the same number, tap "Next"') },
        { id: 'account', page: 'kyc-account', state: 'Empty', from: 'contact', cost: { inputs: 1 }, action: t('填好两位联系人，点 "Next"', 'Fill in both contacts, tap "Next"'), notes: [APPLY.account] },
        { id: 'reward5', page: 'step-reward', state: 'Step 5', cost: { inputs: 0 }, action: tap('Submit application', '（账户已填好）', ' (with the account filled in)'),
          notes: [dev('最后一步：圆环合拢，金额到 ₱2,500。', 'The last step closes the ring at ₱2,500.')] },
        { id: 'submitted', page: 'step-reward', state: 'Submitted', cost: { inputs: 0 }, action: auto('圆环合拢后', 'once the ring has closed'), notes: [APPLY.submit] },
        { id: 'sent', page: 'home', state: 'Application in review', cost: { inputs: 0, wait: true }, action: tap('Done') }] },

    { id: 'pc-apply-step-1', group: 'applying',
      title: t('填写第 1 步：邮箱和婚姻状况', 'Fill in step 1: email and marital status'),
      who: t('在申请第 1 步的新用户', 'A new user on step 1 of the application'),
      goal: t('填好两栏，进入证件这一步', 'Fill in the two fields and reach the ID step'),
      na: [{ exception: 'declined', why: t('第 1 步只在手机上检查格式，不提交审核，不会被拒。', 'Step 1 only checks the format on the phone and sends nothing for review, so nothing can be declined.') }],
      steps: [
        { id: 'info', page: 'kyc-info', state: 'Empty', cost: { inputs: 2 },
          notes: [dev('邮箱输入 “@” 和域名开头后，下面出现 gmail.com、yahoo.com 等建议，点一下就填好。', 'Once “@” and the start of a domain are typed in Email, suggestions (gmail.com, yahoo.com …) show under it; a tap fills it.')] },
        { id: 'marital', page: 'pick', state: 'Marital status', from: 'info', cost: { inputs: 1 }, action: tap('Marital status', ' 栏', ' field'),
          notes: [dev('所有固定列表共用一个选项表：点一项保存，约 0.16 秒后关闭；下滑或点遮罩不改动直接关闭（MOCK：列表来自 I1，存代码、显示文字）。',
            'Every fixed list uses one sheet: a tap saves and closes after about 0.16 s; a swipe down or the scrim closes with no change (MOCK: the lists come from I1, store the code, show the label).')] },
        { id: 'errors', page: 'kyc-info', state: 'Errors', from: 'info', cost: { inputs: 1 }, exception: 'fail', action: t('邮箱漏了 “@”，点 "Next"', 'Leave the “@” out of the email, tap "Next"'),
          notes: [dev('邮箱标红并写明原因（“Enter an email like name@gmail.com”），弹出 “Check the highlighted fields.”；一改，红色马上消失。',
            'Email turns red with the reason (“Enter an email like name@gmail.com”) and the toast “Check the highlighted fields.”; changing it clears the error at once.')] },
        { id: 'id', page: 'kyc-id', state: 'Empty', cost: { inputs: 1 }, action: t('改好邮箱，点 "Next"', 'Fix the email, tap "Next"') },
        { id: 'suggest', page: 'kyc-info', state: 'Email suggestions', from: 'info', cost: { inputs: 1 }, action: t('在 "Email" 里输入到 “@g”', 'Type the email up to “@g”'),
          notes: [dev('打出 @ 后给出常用邮箱后缀，点一下就补全。', 'Once there is an @, common mail domains are offered; a tap completes the address.')] }] },

    { id: 'pc-apply-id-details', group: 'applying',
      title: t('核对证件信息：性别、生日、城市', 'Check the ID details: gender, birth date, city'),
      who: t('证件读出的信息需要改的申请人', 'An applicant who needs to fix what was read from the ID'),
      goal: t('改好信息，进入自拍', 'Fix the details and reach the selfie'),
      na: [{ exception: 'declined', why: t('这一步只核对信息，还没提交审核。', 'This step only checks the details; nothing is sent for review yet.') }],
      steps: [
        { id: 'details', page: 'kyc-details', state: 'Read from ID', cost: { inputs: 0 } },
        { id: 'gender', page: 'pick', state: 'Gender', from: 'details', cost: { inputs: 1 }, action: tap('Gender', ' 栏', ' field') },
        { id: 'dob', page: 'pick-date', from: 'details', cost: { inputs: 1 }, action: tap('Date of birth', ' 栏', ' field'),
          notes: [dev('没选日期时 "Confirm" 不能点。点月份或年份打开滚轮。未满 18 岁点 "Next" 会提示。', '"Confirm" is off until a day is picked. Tapping the month or year opens a wheel. Under 18, "Next" says so.')] },
        { id: 'city', page: 'pick-city', state: 'Regions', from: 'details', cost: { inputs: 1 }, action: tap('City / province', ' 栏', ' field'),
          notes: [dev('搜索栏里的定位图标找当前城市（MOCK：0.9 秒后找到 Pampanga 的 San Fernando City；Tune → Location → Location off 时提示 “Location is off…”，选择表不关）。输入 2 个字以上搜全部城市。',
            'The locate icon in the search field finds the current city (MOCK: San Fernando City, Pampanga after 0.9 s; with Tune → Location → Location off a toast says “Location is off…” and the sheet stays). From 2 characters, search looks through every city.')] },
        { id: 'cities', page: 'pick-city', state: 'Cities', cost: { inputs: 1 }, action: t('点一个大区，再点一个省份（例如 Central Luzon → Pampanga）', 'Tap a region, then a province (e.g. Central Luzon → Pampanga)'),
          notes: [dev('点一个城市，保存为 “City, Province” 并关闭；点顶部更前面的标签回到那一层。', 'A city saves “City, Province” and closes; tapping an earlier tab at the top goes back to that level.')] },
        { id: 'guide', page: 'kyc-selfie-guide', from: 'details', cost: { inputs: 1 }, action: tap('Next') },
        { id: 'errors', page: 'kyc-details', state: 'Errors', from: 'details', exception: 'fail', cost: { inputs: 2 }, action: t('证件号太短或未满 18 岁，点 "Next"', 'With an ID number too short or an age under 18, tap "Next"'),
          notes: [dev('出错的栏位变红并各自说明原因，顶部提示 “Check the highlighted fields.”；改了哪一栏，哪一栏就恢复。', 'Each wrong field turns red with its own reason, and a toast says “Check the highlighted fields.”; a field goes back to normal as soon as it changes.')] },
        { id: 'month', page: 'pick-date', state: 'Month', from: 'dob', cost: { inputs: 1 }, action: t('点月份', 'Tap the month') },
        { id: 'year', page: 'pick-date', state: 'Year', from: 'dob', cost: { inputs: 1 }, action: t('点年份', 'Tap the year') },
        { id: 'nocity', page: 'pick-city', state: 'No results', from: 'city', exception: 'empty', cost: { inputs: 1 }, action: t('搜一个找不到的城市', 'Search for a place that isn’t there') },
        { id: 'nolocation', page: 'pick-city', state: 'Location off', from: 'city', exception: 'fail', cost: { inputs: 1 }, action: t('点搜索框右边的定位图标，但手机定位没开', 'Tap the location icon beside the search, with the phone’s location off'),
          notes: [dev('提示 “Location is off. …”，列表照常可以手动选。演示：Tune → Location → denied。', 'A toast says “Location is off. …”; the list still works by hand. Demo: Tune → Location → denied.')] }] },

    { id: 'pc-apply-passport', group: 'applying',
      title: t('用护照申请', 'Apply with a passport'),
      who: t('在第 2 步、用护照的申请人', 'An applicant on step 2 who uses a passport'),
      goal: t('拍好护照照片页，进入核对信息', 'Photograph the passport’s photo page and reach the details check'),
      steps: [
        { id: 'id', page: 'kyc-id', state: 'Empty', cost: { inputs: 1 } },
        { id: 'type', page: 'pick', state: 'ID type', cost: { inputs: 1 }, action: tap('ID type', ' 栏', ' field') },
        { id: 'passport', page: 'kyc-id', state: 'Passport', cost: { inputs: 1 }, action: t('选 "Passport"', 'Pick "Passport"'),
          notes: [dev('护照只有一个照片框 “Photo page”（负责人 2026-11-19）；拍好这一张 "Next" 就能点。', 'A passport has one tile, “Photo page” (owner, 2026-11-19); "Next" turns on once it is in.')] },
        { id: 'cam', page: 'kyc-camera', state: 'Passport', cost: { inputs: 1 }, action: tap('Photo page', '（相机已允许）', ' (camera already allowed)'), notes: [APPLY.camera, APPLY.camPreview] },
        { id: 'closed', page: 'kyc-id', state: 'Passport', from: 'cam', cost: { inputs: 1 }, action: t('点右上角 ×（"Close camera"），不拍照返回', 'Tap × at the top ("Close camera"): back with no photo') },
        { id: 'added', page: 'kyc-id', state: 'Passport added', from: 'cam', cost: { inputs: 0, wait: true }, action: t('点快门（"Take photo"）：拍好照片页，回到 “Your ID”', 'Tap the shutter ("Take photo"): the photo page is in, back to “Your ID”'),
          notes: [APPLY.idCheck, dev('点已拍好的照片框会重拍这一张。', 'Tapping a filled tile retakes that photo.')] },
        { id: 'details', page: 'kyc-details', state: 'Read from ID', cost: { inputs: 0 }, action: tap('Next', '（证件核验通过）', ' (the ID check passes)'),
          notes: [dev('核验通过后只用读出的证件号、性别、生日、地址和城市，证件类型保留 “Passport”，不被样例覆盖。', 'After the check only the number, gender, birth date, address and city are read back; the ID type stays “Passport”, not the sample’s.')] },
        { id: 'retype', page: 'pick', state: 'ID type', from: 'added', cost: { inputs: 1 }, action: tap('ID type', ' 栏（拍好之后改主意）', ' field (a change of mind after the photo)') },
        { id: 'chosen', page: 'kyc-id', state: 'Chosen', cost: { inputs: 2 }, action: t('改选 "UMID"：照片页被清掉，要拍正反两面', 'Pick "UMID" instead: the photo page is cleared, both sides are needed'),
          notes: [dev('换证件类型会清掉已拍的照片，选回同一个类型则保留（负责人 2026-11-19）。', 'Changing the ID type clears the photos; picking the same type keeps them (owner, 2026-11-19).')] }] },

    { id: 'pc-apply-id-problems', group: 'applying',
      title: t('证件核验失败或证件已被使用', 'ID check failed, or the ID is already in use'),
      who: t('在第 2 步点了 Next 的申请人', 'An applicant who tapped Next on step 2'),
      goal: t('换一种方式过证件这一步', 'Get past the ID step another way'),
      na: [{ exception: 'empty', why: t('这几个弹层和页面都没有列表，不会出现空状态。', 'None of these sheets and pages holds a list, so there is no empty state.') }],
      steps: [
        { id: 'added', page: 'kyc-id', state: 'Added', cost: { inputs: 0, wait: true }, notes: [APPLY.idCheck] },
        { id: 'failed', page: 'kyc-id', state: 'ID failed', cost: { inputs: 0 }, exception: 'fail', action: tap('Next', '（证件核验失败，Tune → ID check → Fails）', ' (the ID check fails: Tune → ID check → Fails)'),
          notes: [dev('“We couldn’t verify your ID”：文字按证件类型说 “Retake both sides” 或 “Retake the photo page”，下面三条重拍提示（图标行，不能点），只有一个按钮 “Retake photos”（负责人 2026-12-18 去掉了 “Enter details myself”）。', '“We couldn’t verify your ID”: the text says “Retake both sides” or “Retake the photo page”, then three retake tips (icon rows, not tappable) and one button, “Retake photos” (owner, 2026-12-18: “Enter details myself” removed).'),
            pain(1, '只说 “照片可能模糊或被裁掉”，没说是哪一面、哪里有问题，用户只能两面都重拍。', 'It only says the photo “may be blurry or cut off”, not which side or what is wrong, so people retake both sides.')] },
        { id: 'retake', page: 'kyc-id', state: 'Chosen', cost: { inputs: 2 }, action: tap('Retake photos'),
          notes: [dev('清掉照片，保留证件类型。', 'Clears the photos, keeps the ID type.')] },
        { id: 'inuse', page: 'kyc-id', state: 'ID in use', from: 'added', cost: { inputs: 0 }, exception: 'fail', action: tap('Next', '（证件已绑定别的账户，Tune → ID check → ID already in use）', ' (the ID is linked to another account: Tune → ID check → ID already in use)'),
          notes: [dev('“This ID is already in use”：一句说明，下面三行选项（图标、标题、说明、箭头），没有底部按钮（负责人 2026-12-18）：登录那个账户 · 无法使用那个号码（去换手机号）· 用别的证件。', '“This ID is already in use”: one line, then three rows (icon, title, sub, chevron), no footer buttons (owner, 2026-12-18): log in to that account · can’t access that number (Change phone number) · use a different ID.')] },
        { id: 'login', page: 'login', cost: { inputs: 1 }, action: tap('Log in to that account'),
          notes: [ask('"Log in" 会先让现在这个新账户退出吗？现在只是打开登录页，新账户还登录着。', 'Does "Log in" first log the new account out? Today it only opens Log in, with the new account still logged in.')] },
        { id: 'nonumber', page: 'phone-old', from: 'inuse', cost: { inputs: 1 }, action: tap('I can’t access that number'),
          notes: [dev('进入换手机号：旧号码 → 自拍核验 → 新号码和验证码，然后回到登录页并填好新号码。', 'Opens Change phone number: old number → selfie check → new number and code, then back to Log in with the new number filled in.')] },
        { id: 'other', page: 'kyc-id', state: 'Empty', from: 'inuse', cost: { inputs: 1 }, action: tap('Use a different ID'),
          notes: [dev('清掉证件类型和所有照片。', 'Clears the ID type and every photo.')] }] },

    { id: 'pc-apply-selfie', group: 'applying',
      title: t('自拍核验：重拍和失败', 'The selfie: retaking and failing'),
      who: t('在第 3 步自拍的申请人', 'An applicant taking the selfie on step 3'),
      goal: t('自拍通过，进入第 4 步', 'Pass the selfie and reach step 4'),
      na: [{ exception: 'empty', why: t('自拍相机没有列表，不会出现空状态。', 'The selfie camera holds no list, so there is no empty state.') }],
      steps: [
        { id: 'details', page: 'kyc-details', state: 'Read from ID', cost: { inputs: 0 } },
        { id: 'guide', page: 'kyc-selfie-guide', cost: { inputs: 1 }, action: tap('Next'),
          notes: [dev('打开相机前的引导页（负责人 2026-12-22）：步骤条第 3 步，说明为什么要自拍，加 4 条拍摄技巧。', 'A guide before the camera (owner, 2026-12-22): step 3 on the step bar, why a selfie is needed, and four tips.')] },
        { id: 'take', page: 'kyc-selfie', state: 'Take', cost: { inputs: 0 }, action: tap('Open camera'),
          notes: [dev('全屏人脸相机，两种主题都是深色：左上返回、标题 “Confirm your identity”、椭圆框，下方提示 “Keep your face inside the oval”。提示是 live region，每个状态都会读出来。',
            'A full-screen face camera, dark in both themes: back at the top left, “Confirm your identity”, the oval, and “Keep your face inside the oval” under it. The hint is a live region, so each state is read out.')] },
        { id: 'review', page: 'kyc-selfie', state: 'Review', cost: { inputs: 0 }, action: t('点快门（"Take photo"）', 'Tap the shutter ("Take photo")') },
        { id: 'again', page: 'kyc-selfie', state: 'Take', from: 'review', cost: { inputs: 1 }, action: tap('Take again') },
        { id: 'checking', page: 'kyc-selfie', state: 'Checking', from: 'review', cost: { inputs: 0, wait: true }, action: tap('Next'),
          notes: [APPLY.selfieMock, dev('检查中两个按钮都不能点，显示 “Checking your photo…”，椭圆框闪动（减少动态效果时不闪）；这时返回会丢弃结果。',
            'While checking both buttons are off, with “Checking your photo…” and the oval pulsing (no pulse with reduced motion); Back now drops the result.')] },
        { id: 'failed', page: 'kyc-selfie', state: 'Failed', cost: { inputs: 1 }, exception: 'fail', action: auto('核验没通过', 'the check fails'),
          notes: [dev('椭圆框变红，提示 “We couldn’t confirm it’s you. Try again in good light, without glasses or a mask.”；快门重新拍。', 'The oval turns red with “We couldn’t confirm it’s you. Try again in good light, without glasses or a mask.”; the shutter takes a new photo.'),
            opp(2, '失败时只有一行提示。加一个回到引导页 4 条技巧的入口，用户第二次更容易通过。', 'A failed check shows one line only. A way back to the guide’s four tips would help the second try pass.'),
            ask('失败几次之后停止，或转人工审核？', 'How many failed tries before the person is stopped or sent to manual review?')] },
        { id: 'review2', page: 'kyc-selfie', state: 'Review', cost: { inputs: 0 }, action: t('点快门（"Take photo"）重拍', 'Tap the shutter ("Take photo") to take it again') },
        { id: 'checking2', page: 'kyc-selfie', state: 'Checking', cost: { inputs: 0, wait: true }, action: tap('Next') },
        { id: 'contact', page: 'kyc-contact', state: 'Empty', cost: { inputs: 4 }, action: auto('第二次核验通过，进入第 4 步', 'the second check passes, step 4 opens') }] },

    { id: 'pc-reapply', group: 'applying',
      title: t('审批过期后重新申请', 'Reapply after the approval expires'),
      who: t('审批已过期的老用户', 'A returning user whose approval has expired'),
      goal: t('用上次的资料重新申请', 'Apply again, starting from last time’s answers'),
      steps: [
        { id: 'expired', page: 'home', state: 'Approval expired', cost: { inputs: 0 } },
        { id: 'reapply', page: 'kyc-info', state: 'Reapply', cost: { inputs: 0 }, action: tap('Reapply now'),
          notes: [dev('同一个第 1 步，标题改成 “Reapply”，栏位填好上次的答案，上方提示 “We kept your details from last time. Update anything that changed, then continue.”（MOCK：上次的答案写在 screens-apply.js 的 LAST，正式来自 I2 previous）。',
            'The same step 1 titled “Reapply”, filled with last time’s answers under “We kept your details from last time. Update anything that changed, then continue.” (MOCK: last time’s answers are LAST in screens-apply.js; production uses I2 previous).'),
            ask('只有 “Approval expired” 能重新申请。“Not approved” 到了可再申请的日期后，要不要也给入口？', 'Only “Approval expired” offers Reapply. Should “Not approved” offer it once the reapply date has passed?')] },
        { id: 'id', page: 'kyc-id', state: 'Empty', cost: { inputs: 1 }, action: t('核对后点 "Next"', 'Check the answers, tap "Next"'),
          notes: [pain(2, '第 1 步保留了上次的资料，但证件、核对信息、自拍和联系人都从头再来，虽然这个人上次已经核验过。', 'Step 1 keeps last time’s answers, but the ID, the details, the selfie and the contact all start from scratch, though this person was verified last time.')] },
        { id: 'contact', page: 'kyc-contact', state: 'Empty', cost: { inputs: 4 }, action: t('重新拍证件、核对信息、自拍（同「申请借款」）', 'Photograph the ID, check the details and take the selfie again (as in “Apply to borrow”)') },
        { id: 'account', page: 'kyc-account', state: 'Empty', cost: { inputs: 1 }, action: t('填好两位联系人，点 "Next"', 'Fill in both contacts, tap "Next"'), notes: [APPLY.account] },
        { id: 'submitted', page: 'step-reward', state: 'Submitted', cost: { inputs: 0 }, action: tap('Submit application', '（账户已填好）', ' (with the account filled in)'), notes: [APPLY.submit] },
        { id: 'sent', page: 'home', state: 'Application in review', cost: { inputs: 0, wait: true }, action: tap('Done') }] },

    { id: 'pc-wait-for-review', group: 'applying',
      title: t('提交后等待审核结果', 'Wait for the review after applying'),
      who: t('刚提交申请的人', 'Someone who has just sent their application'),
      goal: t('知道申请在审核中，之后看到结果', 'Know the application is in review, then see the outcome'),
      steps: [
        { id: 'account', page: 'kyc-account', state: 'Empty', cost: { inputs: 1 } },
        { id: 'submitted', page: 'step-reward', state: 'Submitted', cost: { inputs: 0 }, action: tap('Submit application', '（账户已填好）', ' (with the account filled in)') },
        { id: 'review', page: 'home', state: 'Application in review', cost: { inputs: 0, wait: true }, action: tap('Done'),
          notes: [APPLY.submit, dev('审核中的首页：状态 “In review · Application in progress”，进度条和 “Checking your details” 在黑色顶部的文字下面；白色窗口里是 “Questions about your application?” 提示和 "Chat"，然后 For you。审核中不显示 “Your payments”（负责人 2026-12-22）。',
            'Home in review: “In review · Application in progress”; the progress steps and “Checking your details” sit in the black top under the text; the sheet has the “Questions about your application?” notice with "Chat", then For you. No “Your payments” while in review (owner, 2026-12-22).'),
            ask('提交后的完成页说 “within 2 hours”，审核中的首页说 “a few minutes”，以哪个为准？', 'The page after submitting says “within 2 hours”; Home in review says “a few minutes”. Which is right?')] },
        { id: 'chat', page: 'chat', from: 'review', cost: { inputs: 1 }, action: tap('Chat', '（“Questions about your application?” 提示里）', ' (in the “Questions about your application?” notice)') },
        { id: 'splash', page: 'splash', from: 'review', cost: { inputs: 0 }, action: t('关掉 App，过一会儿再打开', 'Close the app and open it again later'), notes: [NEW.splash] },
        { id: 'loading', page: 'home', state: 'Loading', cost: { inputs: 0, wait: true }, action: auto('启动页之后读账户状态', 'the account state is read after the splash'), notes: [NEW.skeleton] },
        { id: 'stuck', page: 'home', state: 'Loading', from: 'loading', cost: { inputs: 0, wait: true }, exception: 'timeout', action: t('网络很慢：骨架一直不消失', 'A very slow network: the skeleton never goes away') },
        { id: 'still', page: 'home', state: 'Application in review', from: 'loading', cost: { inputs: 0, wait: true }, action: auto('还在审核中', 'still in review') },
        { id: 'declined', page: 'home', state: 'Not approved', from: 'still', cost: { inputs: 0 }, exception: 'declined', action: auto('审核结束，没有通过', 'the review ends: not approved'),
          notes: [dev('“Application wasn’t approved”，写明可以再申请的日期（MOCK：日期来自 B1 declined，演示写死 Dec 12, 2026）；接下来见「被拒与审批过期」。', '“Application wasn’t approved”, with the date they can apply again (MOCK: the date comes from B1 declined; the demo types Dec 12, 2026); what follows is in “Declined & approval expired”.')] },
        { id: 'approved', page: 'home', state: 'Can borrow · no loan', from: 'still', cost: { inputs: 0 }, action: auto('审核通过，首页显示可借金额', 'approved: Home shows the amount to borrow'),
          notes: [ask('结果出来时怎么通知？首页说 “We’ll text you when it’s done”，要不要同时发 App 推送和 Inbox 消息？', 'How is the outcome told? Home says “We’ll text you when it’s done”; should a push and an Inbox message go out too?')] }] },

    { id: 'pc-apply-contacts', group: 'applying',
      title: t('填写第 4 步：两位联系人', 'Fill in step 4: two trusted contacts'),
      who: t('自拍通过、要留两位联系人的人', 'Someone whose selfie has passed and who now adds two contacts'),
      goal: t('用打字或手机通讯录填好两位联系人', 'Fill in two contacts, typed or from the phone’s contacts'),
      na: [
        { exception: 'empty', why: t('页面上没有列表；通讯录由手机系统自己显示。', 'The page has no list; the phone itself draws the contact picker.') },
        { exception: 'declined', why: t('这一步只填联系人，审核在提交之后。', 'This step only takes the contacts; the review comes after submitting.') },
        { exception: 'timeout', why: t('页面不读数据，联系人在最后提交时才一起发送（I8）。', 'The page reads nothing; the contacts are only sent with the final submit (I8).') }],
      steps: [
        { id: 'empty', page: 'kyc-contact', state: 'Empty', cost: { inputs: 4 } },
        { id: 'filled', page: 'kyc-contact', state: 'Filled', cost: { inputs: 2 }, action: t('每位联系人点 "From contacts"，在手机的通讯录里选一个人（或直接打字）', 'Tap "From contacts" for each one and pick a person in the phone’s list (or type)'),
          notes: [dev('直接打开手机系统的联系人选择器，只拿到选中的那一位；不要通讯录权限，也不读整个通讯录（负责人 2026-12-22）。', 'Opens the phone’s own contact picker and gets only the chosen person; never ask for the contacts permission or read the whole list (owner, 2026-12-22).')] },
        { id: 'landline', page: 'kyc-contact', state: 'Not a mobile number', from: 'empty', exception: 'fail', cost: { inputs: 1 }, action: t('点 "From contacts"，选到只有座机号码的人', 'Tap "From contacts" and pick someone who only has a landline') },
        { id: 'errors', page: 'kyc-contact', state: 'Errors', from: 'empty', exception: 'fail', cost: { inputs: 4 }, action: tap('Next', '（没填完）', ' (not all filled in)') },
        { id: 'same', page: 'kyc-contact', state: 'Same number', from: 'filled', exception: 'fail', cost: { inputs: 1 }, action: t('两位联系人用了同一个号码，点 "Next"', 'Use the same number for both, tap "Next"') },
        { id: 'account', page: 'kyc-account', state: 'Empty', from: 'filled', cost: { inputs: 2 }, action: tap('Next') }] },

    { id: 'pc-apply-account', group: 'applying',
      title: t('填写第 5 步：收款账户（电子钱包或银行）', 'Fill in step 5: the account the loan goes to'),
      who: t('走到最后一步、要留收款账户的人', 'Someone on the last step, adding the account for their loan'),
      goal: t('填好收款账户并提交申请', 'Add the account and submit the application'),
      na: [
        { exception: 'declined', why: t('审核结果在提交之后，见「提交后等待审核结果」。', 'The review’s answer comes after submitting; see “Wait for the review”.') }],
      steps: [
        { id: 'wallet', page: 'kyc-account', state: 'Empty', cost: { inputs: 2 }, notes: [APPLY.account] },
        { id: 'bank', page: 'kyc-account', state: 'Bank', cost: { inputs: 2 }, action: tap('Online bank') },
        { id: 'banks', page: 'banks', state: 'All banks', cost: { inputs: 1 }, action: tap('Bank name', ' 栏', ' field') },
        { id: 'nobank', page: 'banks', state: 'No results', exception: 'empty', cost: { inputs: 1 }, action: t('搜一个列表里没有的银行', 'Search for a bank that isn’t listed') },
        { id: 'errors', page: 'kyc-account', state: 'Errors', from: 'bank', exception: 'fail', cost: { inputs: 2 }, action: tap('Submit application', '（没选银行、没填账号）', ' (no bank, no number)') },
        { id: 'reward', page: 'step-reward', state: 'Step 5', from: 'banks', cost: { inputs: 1 }, action: t('选好银行，填账号，点 "Submit application"', 'Pick the bank, type the number, tap "Submit application"') },
        { id: 'submitted', page: 'step-reward', state: 'Submitted', cost: { inputs: 0 }, action: auto('圆环合拢后', 'once the ring has closed'), notes: [APPLY.submit] },
        { id: 'sent', page: 'home', state: 'Application in review', cost: { inputs: 0, wait: true }, action: tap('Done') }] });

  unreachable.push(
    { page: 'kyc-estimate', why: t('草稿，仅存档（负责人 2026-12-25）：填资里不展示，App 里没有入口，代码和设计留底，不用开发。', 'A draft, archived (owner, 2026-12-25): not shown while applying and nothing in the app opens it. The code and the design are kept; don’t build it.') },
    { page: 'kyc-details', state: 'Manual', why: t('识别失败弹层去掉了 “Enter details myself”（负责人 2026-12-18），手动填写页暂时没有入口，代码保留，等以后决定。', 'The ID failed sheet lost “Enter details myself” (owner, 2026-12-18), so the manual details page has no way in for now; the code stays for a later decision.') });


  /* ======== part: c-borrow.js ======== */
  /* ================= Borrowing (c-borrow) ================= */
  /* notes used on more than one borrowing step */
  var NBorrow = {
    order: dev('借款页：深色顶部（金额、滑杆每档 ₱100、期数 "3 payments" / "6 payments" / "8 payments"）不动，白色面板升上来。每个期数的 Order details 都是同样几行：Loan term 180 days、First payment（日期），再下面是 "View payment schedule"，每期金额在里面看；下面一个固定高度的 PromoTicker 轮播两句（负责人 2026-11-21、2026-12-23）。',
      'Borrow: the dark top (amount, a slider in ₱100 steps, the term chips "3 payments" / "6 payments" / "8 payments") stays put and the white sheet rises over it. Every term shows the same Order details: Loan term 180 days and First payment (its date), then "View payment schedule", where the amount of each payment is; under them one fixed-height PromoTicker takes turns with two lines (owner 2026-11-21, 2026-12-23).'),
    quote: dev('MOCK(D1)：订单的几行由 D1 报价算出，松开滑杆或换期数时重新报价；"Get" 永远不能用过期的报价（QUOTE_EXPIRED → 重新报价）。',
      'MOCK(D1): the order rows come from a D1 quote, re-quoted when the slider is released or the term changes; "Get" never uses a stale quote (QUOTE_EXPIRED → re-quote).'),
    otp: dev('演示：任意 6 位都通过；Tune → Verification code 可以让第一次输错（格子变红，"Incorrect code. Please try again."，再输入就清掉）。"Resend code in 0:59" 倒数到 0 后变成 "Resend code"。',
      'Demo: any 6 digits pass; Tune → Verification code can make the first code wrong (red boxes, "Incorrect code. Please try again.", cleared by typing). "Resend code in 0:59" counts down, then becomes "Resend code".'),
    submit: dev('第 6 位输完就发 E1 POST /loans（带 Idempotency-Key，绝不会生成两笔）。提交页没有返回箭头；演示按固定计时约 2.1 秒进入已提交，正式 App 等 E1 返回。E1 在这里失败（断网、CANNOT_BORROW）要显示什么还没设计。',
      'The 6th digit sends E1 POST /loans (with an Idempotency-Key, never two loans). Submitting has no back arrow; the demo moves on after a fixed ~2.1 s, the real app when E1 returns. What to show if E1 fails here (network, CANNOT_BORROW) is still to design.'),
    done: dev('5 秒后自动回首页，倒计时写在按钮里（负责人 2026-12-28）。评分弹窗、联系客服开着或切到别的 App 时停住，回来从 5 秒重新数。MOCK(tune)：演示把 loan=sending 写进 Tune 并重新加载到首页；正式 App 刷新 B2。',
      'Home by itself after 5 seconds, counted in the button (owner, 2026-12-28). It waits while the rating pop-up or Contact us is open or another app is in front, and starts again from 5. MOCK(tune): the demo writes loan=sending into Tune and reloads on Home; the real app refreshes B2.'),
    tick: t('勾选 "I’ve read and agree to the Loan Agreement and the Loan Disclosure Statement."，点 "Get ₱10,000"', 'Tick "I’ve read and agree to the Loan Agreement and the Loan Disclosure Statement.", tap "Get ₱10,000"'),
    code: t('输入 6 位验证码（第 6 位输完自动提交）', 'Type the 6-digit code (the 6th digit sends it)'),
    oneLoan: dev('一次只能有一笔借款（负责人 2026-12-22）：审核、还款中，首页顶部显示这笔的金额，还清后才能再借。还款中 "Apply" 还在原位但不能点；审核中没有按钮，原位是这笔钱从 PocoCash 到收款账户的路线（负责人 2026-12-28）。',
      'One loan at a time (owner, 2026-12-22): while one is in review or being paid, Home’s top shows its amount, and nobody can borrow until it is paid off. Being paid: "Apply" stays in its place but is off. In review: no button, the money’s way from PocoCash to the account stands there (owner, 2026-12-28).'),
    declinedLoan: ask('下单后首页显示借款审核中（负责人 2026-12-28）。如果审核没通过，首页要显示什么还没设计。',
      'After ordering, Home says the loan is in review (owner, 2026-12-28). What Home shows if it is declined is not designed yet.'),
    resend: dev('保存后（负责人 2026-11-20、2026-12-23）：成功页写明新账户、金额，以及审核后会重新放款；回到首页，顶部是 "Loan in review"、"We’ll send it to <新账户>"（负责人 2026-12-28）。MOCK(F3/F4)：正式 App 先 F3 保存账户再 F4 重发，然后重读 B2。',
      'After Save (owner 2026-11-20, 2026-12-23): the feedback page shows the new account, the amount and that we review it and send the money again; back on Home the top says "Loan in review" and "We’ll send it to <new account>" (owner, 2026-12-28). MOCK(F3/F4): the real app saves the account with F3, retries with F4, then re-reads B2.'),
    noEmpty: { exception: 'empty', why: t('这条路径上没有列表：借款页、验证码和提交页都是固定内容，还款计划至少有 4 行。', 'Nothing on this path is a list: Borrow, the code sheets and Submitting are fixed content, and a schedule always has at least 4 rows.') }
  };

  scenarios.push(
    { id: 'borrow-first', group: 'borrow',
      title: t('借一笔', 'Borrow'),
      who: t('审核通过、没有借款的用户', 'An approved user with no loan'),
      goal: t('选好金额，同意协议，验证后提交借款', 'Pick an amount, agree, confirm with a code and send the loan'),
      na: [NBorrow.noEmpty],
      steps: [
        { id: 'home', page: 'home', state: 'Can borrow · no loan', cost: { inputs: 0 },
          notes: [dev('首页固定两块（负责人 2026-12-22）：上面借款，下面 "Your payments"；没有要还的就显示 "No payments due"，还是同一张卡，位置和高度不变，点它一样打开还款页（负责人 2026-12-28）。', 'Home has two fixed parts (owner, 2026-12-22): borrowing on top, "Your payments" below; with nothing to pay it is the same card in the same place at the same height, saying "No payments due", and a tap opens Pay all the same (owner, 2026-12-28).')] },
        { id: 'borrow', page: 'borrow', state: 'Default', cost: { inputs: 1 }, action: tap('Apply'),
          notes: [NBorrow.order, NBorrow.quote] },
        { id: 'agreement', page: 'legal', state: 'Loan Agreement', from: 'borrow', cost: { inputs: 0 }, action: tap('Loan Agreement', '（协议那句里的链接）', ' (the link in the agreement line)') },
        { id: 'disclosure', page: 'legal', state: 'Disclosure', from: 'borrow', cost: { inputs: 0 }, action: tap('Loan Disclosure Statement', '（协议那句里的链接）', ' (the link in the agreement line)') },
        { id: 'nudge', page: 'borrow', state: 'Agreement nudge', from: 'borrow', cost: { inputs: 1 }, action: tap('Get ₱10,000', '（还没勾选协议）', ' (agreement not ticked)'),
          notes: [dev('没勾协议时按钮仍可点，点了在勾选框下显示红字 "Please tick the box to agree first."，勾上就消失。', 'The button stays on before the tick; tapping it shows "Please tick the box to agree first." under the box in red, and ticking clears it.'),
            ask('离开借款页再回来，勾选要不要保留？演示在这次打开期间保留。', 'Should the tick stay if the person leaves Borrow and comes back? The demo keeps it for the visit.')] },
        { id: 'verify', page: 'verify', state: 'Default', from: 'borrow', cost: { inputs: 0 }, action: NBorrow.tick,
          notes: [dev('"To confirm your loan, we’ll send a 6-digit code to +63 ••• ••• 6789."，只显示打码的号码。A1 POST /auth/otp/send（purpose borrow）。', '"To confirm your loan, we’ll send a 6-digit code to +63 ••• ••• 6789.": only the masked number. A1 POST /auth/otp/send (purpose borrow).'),
            opp(1, '先弹一个只有 "Get verification code" 的验证页，再弹输入验证码页：两层弹窗才开始输码。可以考虑点 "Get ₱x" 就直接发码。',
              'A sheet with only "Get verification code", then a second sheet for the code: two sheets before typing. "Get ₱x" could send the code straight away.')] },
        { id: 'code', page: 'code', cost: { inputs: 1, wait: true }, action: tap('Get verification code'), notes: [NBorrow.otp] },
        { id: 'submitting', page: 'borrow-submitting', cost: { inputs: 0, wait: true }, action: NBorrow.code, notes: [NBorrow.submit] },
        { id: 'done', page: 'borrow-done', cost: { inputs: 0 }, action: auto('约 2 秒后进入已提交（不能返回提交页）', 'after about 2 seconds, Submitted (Back can’t return to Submitting)'),
          notes: [dev('"Your loan request is in"，明细是刚下单的金额、收款账户和第一期还款（负责人 2026-12-23）；下面问 "Enjoying PocoCash?"，只有 P1 rating.askAfterBorrow 为真时才问。', '"Your loan request is in" with the amount, account and first payment just ordered (owner 2026-12-23); under it "Enjoying PocoCash?", only when P1 rating.askAfterBorrow says so.')] },
        { id: 'home-sending', page: 'home', state: 'Loan in review', cost: { inputs: 0, wait: true }, action: auto('5 秒后自动回首页（按钮从 "Done (5s)" 数到 1），点按钮马上回', 'Home by itself after 5 seconds (the button counts from "Done (5s)" to 1); a tap on it goes at once'), notes: [NBorrow.done, NBorrow.oneLoan] }] },

    { id: 'borrow-amount-term', group: 'borrow',
      title: t('改金额和期数，看还款计划', 'Change the amount and the term, check the schedule'),
      who: t('在借款页上比较不同金额和期数的用户', 'A user on Borrow comparing amounts and terms'),
      goal: t('输入准确金额，换期数，看每期要付多少', 'Type an exact amount, switch the term and see each payment'),
      na: [{ exception: 'empty', why: t('还款计划至少有 4 行，金额弹窗的快捷金额至少有 "Max"，这条路径上没有可能为空的列表。', 'A schedule always has at least 4 rows and the amount sheet always has "Max": nothing on this path can be empty.') },
        { exception: 'declined', why: t('这里只是报价和看计划，不提交任何借款，没有可被拒的东西。', 'This path only quotes and shows plans; nothing is sent, so nothing can be declined.') }],
      steps: [
        { id: 'borrow', page: 'borrow', state: 'Default', cost: { inputs: 1 } },
        { id: 'slow', page: 'borrow', state: 'Loading', from: 'borrow', exception: 'timeout', cost: { inputs: 0, wait: true }, action: auto('报价和收款账户还没读出来（D1、F2）', 'the quote and the account are still loading (D1, F2)'),
          notes: [dev('骨架屏：顶部的金额、滑杆、期数是真的；Order details 的标签是真的、值是色块；"Get" 不能点。', 'Skeleton: the top (amount, slider, terms) is real; Order details’ labels are real with bars for values; "Get" is off.')] },
        { id: 'amount', page: 'amount', from: 'borrow', cost: { inputs: 1 }, action: t('点金额旁的铅笔（"Change amount"）', 'Tap the pencil next to the amount ("Change amount")'),
          notes: [dev('"How much do you need?"，打开时是当前金额并弹出键盘；"Borrow ₱500 – ₱40,000"；超出范围变红 "Enter an amount from ₱500 to ₱40,000."，不是 ₱100 的整数倍变红 "Use steps of ₱100, like ₱12,200."，"Confirm" 都不能点；快捷金额 ₱5,000 · ₱10,000 · ₱20,000（只显示不超过上限的）和 "Max"。',
            '"How much do you need?" opens on the current amount with the keyboard; "Borrow ₱500 – ₱40,000"; out of range it turns red, "Enter an amount from ₱500 to ₱40,000."; off the ₱100 step, "Use steps of ₱100, like ₱12,200."; "Confirm" is off in both; chips ₱5,000 · ₱10,000 · ₱20,000 (only those up to the max) and "Max".')] },
        { id: 'back', page: 'borrow', state: 'Default', cost: { inputs: 1 }, action: t('输入金额或点 "₱20,000" / "Max"，点 "Confirm"', 'Type an amount or tap "₱20,000" / "Max", tap "Confirm"'),
          notes: [dev('拖滑杆时金额、几行和按钮一起实时变，松手才保存金额；金额永远不超过上限（拖动时只重画这一页）。', 'Dragging updates the amount, rows and button live; the amount is saved when the finger lifts and never goes above the max (only this page re-draws while dragging).')] },
        { id: 'sched3', page: 'schedule', state: '3 payments', from: 'back', cost: { inputs: 0 }, action: tap('View payment schedule'),
          notes: [dev('上面没有说明文字了（负责人 2026-12-25），第一行就是提前结清免息那句；每行是本金，下面是 Interest 和 Service fee，旁边划掉的是折扣前价格。代码里每个期数都显示提前结清免息那句（交接说明写只在 3 期显示）。',
            'No intro line any more (owner, 2026-12-25): the early-settlement waiver comes first; each row shows its principal, with Interest and Service fee under it beside their struck price before the discount. The code shows the early-settlement waiver line on every term (the handoff says 3 payments only).'),
            ask('真的有“折扣前价格”吗？演示是凭空加 25%（MOCK D.was），划掉的价格必须是真的。', 'Is there a real price before the discount? The demo invents +25% (MOCK D.was), and a struck price must be true.')] },
        { id: 'term8', page: 'borrow', state: 'Default', from: 'back', cost: { inputs: 2 }, action: tap('8 payments', '（期数）', ' (the term chip)'),
          notes: [dev('换期数时 Order details 的行不变（Loan term 一律 180 天），只有日期和金额跟着新报价变（负责人 2026-11-21）。', 'Switching the term keeps the same Order details rows (Loan term is always 180 days); only the dates and amounts follow the new quote (owner 2026-11-21).'),
            ask('每个期数都是 180 天、第 180 天有一笔小额尾款（负责人 2026-11-21）；3 / 6 / 8 期这个选项本身定了吗？', 'Every term is 180 days with a small final payment on day 180 (owner 2026-11-21); is the 3 / 6 / 8 list itself final?')] },
        { id: 'sched8', page: 'schedule', state: '8 payments', cost: { inputs: 0 }, action: tap('View payment schedule') },
        { id: 'range', page: 'amount', state: 'Out of range', from: 'amount', exception: 'fail', cost: { inputs: 1 }, action: t('输入 ₱50,000（超过上限）', 'Type ₱50,000 (over the most they can borrow)'),
          notes: [dev('“Enter an amount from … to …”，"Confirm" 不能点。', '“Enter an amount from … to …”, and "Confirm" is off.')] },
        { id: 'odd', page: 'amount', state: 'Not in ₱100 steps', from: 'amount', exception: 'fail', cost: { inputs: 1 }, action: t('输入 ₱12,222', 'Type ₱12,222'),
          notes: [dev('金额只能是 ₱100 的倍数（负责人 2026-12-23）；提示里给出最接近的较小金额。', 'Amounts go up in steps of ₱100 (owner, 2026-12-23); the message gives the nearest lower amount.')] }] },

    { id: 'borrow-sms-failed', group: 'borrow',
      title: t('验证码发不出去', 'The code can’t be sent'),
      who: t('借款时手机信号不好的用户', 'A user ordering a loan with a weak signal'),
      goal: t('重新发验证码，完成借款', 'Get the code sent again and finish the loan'),
      na: [NBorrow.noEmpty],
      steps: [
        { id: 'borrow', page: 'borrow', state: 'Default', cost: { inputs: 1 } },
        { id: 'verify', page: 'verify', state: 'Default', cost: { inputs: 0 }, action: NBorrow.tick },
        { id: 'failed', page: 'verify', state: 'SMS failed', exception: 'fail', cost: { inputs: 0 }, action: tap('Get verification code', '（短信没发出去）', ' (the SMS doesn’t go out)'),
          notes: [dev('红色提示 "We couldn’t send the code. Check your signal and try again."，按钮变成 "Try again"，下面仍有 "Use a different number"。演示：Tune → Verification code 选短信失败，只有这次打开的第一次发送失败（APP._sent）。',
            'The red notice "We couldn’t send the code. Check your signal and try again.", the button becomes "Try again", and "Use a different number" stays under it. Demo: Tune → Verification code → SMS fails makes only the visit’s first send fail (APP._sent).'),
            dev('A1 返回 LOCKED（发太多次）时显示什么时候能再试：还没设计。', 'A1 LOCKED (too many sends): show when to try again; still to design.')] },
        { id: 'code', page: 'code', cost: { inputs: 1, wait: true }, action: tap('Try again'), notes: [NBorrow.otp] },
        { id: 'submitting', page: 'borrow-submitting', cost: { inputs: 0, wait: true }, action: NBorrow.code, notes: [NBorrow.submit] },
        { id: 'phone', page: 'phone-old', from: 'failed', cost: { inputs: 1 }, action: tap('Use a different number'),
          notes: [ask('"Use a different number" 会离开借款、半路去换手机号。真的要这样吗？', 'Should "Use a different number" really leave the order half-way for the phone change?')] }] },

    { id: 'borrow-wrong-code', group: 'borrow',
      title: t('借款验证码输错', 'Wrong code while borrowing'),
      who: t('确认借款时输错验证码的用户', 'A user who types a wrong code to confirm the loan'),
      goal: t('改对验证码，完成借款', 'Get the code right and finish the loan'),
      na: [NBorrow.noEmpty,
        { exception: 'declined', why: t('验证码通过后才提交借款，审核在那之后。', 'The loan is only sent once the code passes; the review comes after that.') }],
      steps: [
        { id: 'verify', page: 'verify', state: 'Default', cost: { inputs: 0 } },
        { id: 'code', page: 'code', state: 'Typing', cost: { inputs: 1, wait: true }, action: tap('Get verification code'), notes: [NBorrow.otp] },
        { id: 'wrong', page: 'code', state: 'Wrong code', exception: 'fail', cost: { inputs: 1 }, action: t('输入错误的 6 位验证码', 'Type a wrong 6-digit code'),
          notes: [dev('输错太多次被锁时显示什么还没设计（登录的验证码有「Too many tries」）。', 'What to show after too many wrong codes is still to design (the log in code has “Too many tries”).')] },
        { id: 'submitting', page: 'borrow-submitting', cost: { inputs: 0, wait: true }, action: t('改成正确的验证码', 'Type the right code'), notes: [NBorrow.submit] },
        { id: 'done', page: 'borrow-done', cost: { inputs: 0 }, action: auto('提交成功', 'the loan request is in') }] },

    { id: 'borrow-face-check', group: 'borrow',
      title: t('超过 30 天再借：人脸识别', 'Borrowing after more than 30 days: a face check'),
      who: t('超过 30 天后再借款的用户', 'A user who borrows after more than 30 days'),
      goal: t('用人脸识别代替验证码，完成借款', 'Confirm with a face check in place of a code and finish the loan'),
      na: [NBorrow.noEmpty],
      steps: [
        { id: 'borrow', page: 'borrow', state: 'Default', cost: { inputs: 1 } },
        { id: 'verify', page: 'verify', state: 'Face check', cost: { inputs: 0 }, action: NBorrow.tick,
          notes: [dev('超过 30 天下单弹的是人脸识别，不是验证码（负责人 2026-12-28）：“It’s been a while. Take a quick selfie to confirm your loan.”，按钮 “Open camera”。用哪种由 D1 的 check 决定（code 或 face），手机不算天数。演示：Tune → Check when ordering。',
            'After more than 30 days the pop-up asks for a face check, not a code (owner, 2026-12-28): “It’s been a while. Take a quick selfie to confirm your loan.” with “Open camera”. D1 says which one (check: code or face); the phone never counts the days. Demo: Tune → Check when ordering.'),
            ask('30 天从哪天算起：上次人脸识别、上次借款，还是上次登录？下单前刚换过收款账户、已经做过人脸识别的，还要再做一次吗？', 'What are the 30 days counted from: the last face check, the last loan or the last log in? Someone who has just changed the account, with a face check, before ordering: do they need a second one?')] },
        { id: 'take', page: 'borrow-face', state: 'Take', cost: { inputs: 0 }, action: tap('Open camera'),
          notes: [dev('和填资第三步同一个相机，直接打开，不经过引导页。返回回到借款页，金额和勾选都保留。', 'The camera of applying step 3, opened at once, with no guide page. Back returns to Borrow with the amount and the tick kept.')] },
        { id: 'review', page: 'borrow-face', state: 'Review', cost: { inputs: 0 }, action: t('点快门（"Take photo"）', 'Tap the shutter ("Take photo")') },
        { id: 'checking', page: 'borrow-face', state: 'Checking', cost: { inputs: 0, wait: true }, action: tap('Next'),
          notes: [dev('E3 上传自拍和活体，通过后带着 faceToken 发 E1（不带验证码）。没有通过的检查，服务器必须拒绝 E1。', 'E3 takes the selfie and liveness; once it passes, E1 goes out with the faceToken (no code). The server must refuse E1 without a passed check.')] },
        { id: 'failed', page: 'borrow-face', state: 'Failed', cost: { inputs: 1 }, exception: 'fail', action: auto('人脸识别没通过', 'the face check fails'),
          notes: [ask('连续几次不通过后怎么办：停止下单，还是改用验证码？还没设计。', 'What happens after several failed tries: stop the order, or fall back to a code? Not designed yet.')] },
        { id: 'submitting', page: 'borrow-submitting', from: 'checking', cost: { inputs: 0, wait: true }, action: auto('人脸识别通过', 'the face check passes'), notes: [NBorrow.submit] },
        { id: 'done', page: 'borrow-done', cost: { inputs: 0 }, action: auto('提交成功', 'the loan request is in') }] },

    { id: 'payout-not-supported', group: 'borrow',
      title: t('原来的收款账户不能用了', 'The saved account no longer works'),
      who: t('想借款、但保存的钱包或银行已停用的用户', 'A user ready to borrow whose saved e-wallet or bank is no longer supported'),
      goal: t('换一个收款账户，继续借款', 'Choose another account and go on borrowing'),
      na: [
        { exception: 'declined', why: t('这里只换收款账户，不提交借款。', 'Only the account changes here; no loan is sent.') }],
      steps: [
        { id: 'borrow', page: 'borrow', state: 'Account not supported', exception: 'fail', cost: { inputs: 0 },
          notes: [dev('红色提示和 “Choose where we send your money” 在白卡的收款那一段：390×844 首屏能看到红色提示，下面那行要往下滚；更小的手机两个都要滚。演示：Tune → Withdrawal account → 不再支持；正式 App 看 F2 的 supported。', 'The red notice and “Choose where we send your money” sit in the sheet’s “Send money to” part: at 390×844 the notice shows at once and the row takes a scroll; smaller phones scroll for both. Demo: Tune → Withdrawal account → no longer supported; the real app reads F2 supported.'),
            pain(2, '小屏手机的第一屏看不到账户有问题：订单详情在最上面，用户点 “Get” 才被弹窗拦下。', 'On small phones nothing on the first screen says the account has a problem: Order details comes first, so people only find out when “Get” is stopped by the sheet.')] },
        { id: 'sheet', page: 'payout', cost: { inputs: 0 }, action: tap('Get ₱10,000') },
        { id: 'method', page: 'borrow-method', state: 'Form', cost: { inputs: 2 }, action: tap('Change account') },
        { id: 'check', page: 'borrow-method', state: 'Confirm account', cost: { inputs: 0 }, action: t('填好新账户，点 "Save"', 'Fill in the new account, tap "Save"') },
        { id: 'guide', page: 'method-selfie-guide', cost: { inputs: 0 }, action: t('确认账户正确', 'Confirm the account is right') },
        { id: 'checking', page: 'method-selfie', state: 'Checking', cost: { inputs: 1, wait: true }, action: t('打开相机，拍照，点 "Next"', 'Open the camera, take the photo, tap "Next"') },
        { id: 'changed', page: 'method-done', state: 'Changed', cost: { inputs: 0 }, action: auto('活体识别通过', 'the face check passes') },
        { id: 'back', page: 'borrow', state: 'Default', cost: { inputs: 1 }, action: tap('Done') },
        { id: 'later', page: 'borrow', state: 'Account not supported', from: 'sheet', cost: { inputs: 0 }, action: tap('Not now') },
        { id: 'account', page: 'account', state: 'Account not supported', from: 'borrow', cost: { inputs: 0 }, action: t('返回，点底部 "Account" 标签', 'Go back, tap the "Account" tab'),
          notes: [dev('收款账户那一行变成红字 “Choose a new account”。', 'The account row turns red: “Choose a new account”.')] }] },

    { id: 'borrow-change-method', group: 'borrow',
      title: t('借款前换收款账户', 'Change where the money goes before borrowing'),
      who: t('想把钱收到别的电子钱包或银行的用户', 'A user who wants the money in another e-wallet or bank'),
      goal: t('选好收款账户，回到借款页', 'Choose the account and get back to Borrow'),
      na: [{ exception: 'declined', why: t('只是保存收款账户（F3），不提交借款，没有审批。', 'Only the account is saved (F3); no loan is sent, so there is no approval.') }],
      steps: [
        { id: 'borrow', page: 'borrow', state: 'Default', cost: { inputs: 1 } },
        { id: 'method', page: 'borrow-method', state: 'Form', cost: { inputs: 2 }, action: t('点 "Send money to" 下的账户行（"Tap to change where we send your money"）', 'Tap the account row under "Send money to" ("Tap to change where we send your money")'),
          notes: [dev('"Where should we send your money?"，E-wallet | Online bank 切换（切换清掉错误）。电子钱包：Maya、GCash、Coins.ph、GrabPay、ShopeePay、Omnipay，GCash 和号码预先选好；栏位也叫 "Account number"（负责人 2026-12-22），默认带入本人手机号，9 开头 10 位或 09 开头 11 位，错了显示 "Enter the mobile number of your <wallet> account, like 09171234567."。',
            '"Where should we send your money?" with E-wallet | Online bank (switching clears errors). E-wallets: Maya, GCash, Coins.ph, GrabPay, ShopeePay, Omnipay, with GCash and its number preselected; the field is an "Account number" too (owner, 2026-12-22), starting with the person’s own mobile number: 10 digits from 9 or 11 from 09, else "Enter the mobile number of your <wallet> account, like 09171234567."'),
            ask('只保存一个账户还是一个列表（API.md Q7）？保存是改默认账户，还是只用于这笔借款？', 'One saved account or a list (API.md Q7)? Does Save change the default or only this loan?'),
            ask('Coins.ph 写着 "Supports loans of ₱50,000 and up"，但现在最高只能借 ₱40,000，这个钱包永远用不上。要不要隐藏？', 'Coins.ph says "Supports loans of ₱50,000 and up", but the most anyone can borrow is now ₱40,000, so it can never be used. Hide it?')] },
        { id: 'check-wallet', page: 'borrow-method', state: 'Confirm account', from: 'method', cost: { inputs: 1 }, action: t('选一个电子钱包（如 Maya），填手机号，点 "Save"', 'Pick an e-wallet (e.g. Maya), type its number, tap "Save"'),
          notes: [dev('先弹窗核对账户（负责人 2026-12-22）："Is this account correct?"，显示完整号码。点 "Confirm" 进入活体识别，"Edit" 回到表单，内容不变。', 'The account is read back first (owner, 2026-12-22): "Is this account correct?" with the whole number. "Confirm" goes on to the selfie; "Edit" goes back to the form as it was.')] },
        { id: 'wallet-guide', page: 'method-selfie-guide', cost: { inputs: 1 }, action: tap('Confirm'),
          notes: [dev('更改账户要过活体识别，和填资第 3 步一样：引导页 → 相机（负责人 2026-12-22）。通过才保存（F5，再 F3）；中途返回不保存。', 'A changed account needs a liveness check, the same as step 3 of applying: guide → camera (owner, 2026-12-22). It is saved only once the check passes (F5, then F3); leaving early saves nothing.')] },
        { id: 'wallet-take', page: 'method-selfie', state: 'Take', cost: { inputs: 0 }, action: tap('Open camera') },
        { id: 'wallet-review', page: 'method-selfie', state: 'Review', cost: { inputs: 0 }, action: t('点快门（"Take photo"）', 'Tap the shutter ("Take photo")') },
        { id: 'wallet-checking', page: 'method-selfie', state: 'Checking', cost: { inputs: 0, wait: true }, action: tap('Next') },
        { id: 'wallet-failed', page: 'method-selfie', state: 'Failed', cost: { inputs: 1 }, exception: 'fail', action: auto('活体识别没通过', 'the face check fails'),
          notes: [dev('椭圆框变红，快门重新拍；账户还没有保存。', 'The oval turns red and the shutter takes a new photo; the account is not saved yet.')] },
        { id: 'changed-wallet', page: 'method-done', state: 'Changed', from: 'wallet-checking', cost: { inputs: 0 }, action: auto('活体识别通过', 'the face check passes'),
          notes: [dev('成功页（负责人 2026-12-23，不再只用 toast）："Your account is changed" 和打码的新账户。MOCK(F3)：演示只把账户存进订单。', 'A feedback page (owner 2026-12-23, no longer only a toast): "Your account is changed" with the new account, masked. MOCK(F3): the demo only keeps it in the order.')] },
        { id: 'saved-wallet', page: 'borrow', state: 'Default', cost: { inputs: 0 }, action: tap('Done'),
          notes: [dev('回到借款页，"Send money to" 显示新账户。', 'Back on Borrow; "Send money to" shows the new account.')] },
        { id: 'banks', page: 'banks', from: 'method', cost: { inputs: 1 }, action: t('点 "Online bank"，再点 "Bank name"', 'Tap "Online bank", then "Bank name"'),
          notes: [dev('全高弹窗，"Search bank name" 不分大小写搜全部 43 家银行，按 A–Z 分组；搜不到时显示 "No matching banks found"（这个空状态不在 pages.js 的状态里）。头 12 行随弹窗升起画出，其余升到顶后再画。',
            'A full-height sheet; "Search bank name" searches all 43 banks, ignoring case, under A–Z letters; no match shows "No matching banks found" (that empty state is not a state in pages.js). The first 12 rows draw while the sheet rises, the rest once it is up.')] },
        { id: 'method-bank', page: 'borrow-method', state: 'Form', cost: { inputs: 1 }, action: t('点一家银行（回到收款方式，"Bank name" 已填好）', 'Tap a bank (back on Withdrawal method with "Bank name" filled)') },
        { id: 'check-bank', page: 'borrow-method', state: 'Confirm account', cost: { inputs: 1 }, action: t('填 "Account number"（8–16 位），点 "Save"', 'Type the "Account number" (8–16 digits), tap "Save"'),
          notes: [dev('没选银行显示 "Choose your bank."，账号不对显示 "Enter your account number (8–16 digits)."，"Save" 不离开页面。', 'No bank shows "Choose your bank.", a bad number "Enter your account number (8–16 digits).", and "Save" stays on the page.')] },
        { id: 'bank-guide', page: 'method-selfie-guide', cost: { inputs: 1 }, action: tap('Confirm') },
        { id: 'bank-take', page: 'method-selfie', state: 'Take', cost: { inputs: 0 }, action: tap('Open camera') },
        { id: 'bank-review', page: 'method-selfie', state: 'Review', cost: { inputs: 0 }, action: t('点快门（"Take photo"）', 'Tap the shutter ("Take photo")') },
        { id: 'bank-checking', page: 'method-selfie', state: 'Checking', cost: { inputs: 0, wait: true }, action: tap('Next') },
        { id: 'changed-bank', page: 'method-done', state: 'Changed', cost: { inputs: 0 }, action: auto('活体识别通过', 'the face check passes') },
        { id: 'saved-bank', page: 'borrow', state: 'Default', cost: { inputs: 0 }, action: tap('Done') },
        { id: 'bank-tab', page: 'borrow-method', state: 'Bank', from: 'method', cost: { inputs: 2 }, action: tap('Online bank') },
        { id: 'bank-errors', page: 'borrow-method', state: 'Errors', from: 'bank-tab', exception: 'fail', cost: { inputs: 2 }, action: tap('Save', '（没选银行、没填账号）', ' (no bank, no number)') },
        { id: 'nobank', page: 'banks', state: 'No results', from: 'banks', exception: 'empty', cost: { inputs: 1 }, action: t('搜一个列表里没有的银行', 'Search for a bank that isn’t listed') }] },

    { id: 'cannot-borrow-yet', group: 'borrow',
      title: t('还有一笔在还，暂时不能再借', 'A loan is open: can’t borrow yet'),
      who: t('有一笔正在还的用户', 'A user paying a loan'),
      goal: t('知道借了多少、还清后才能再借，先付下一期', 'See how much was borrowed, that borrowing opens again once it is paid off, and pay the next payment'),
      na: [NBorrow.noEmpty],
      steps: [
        { id: 'home', page: 'home', state: 'Paying', cost: { inputs: 0 },
          notes: [NBorrow.oneLoan, dev('顶部 "Available credit limit ₱5,000" · "You’re eligible to apply for another loan."；下面 "Your payments" 是下一期和 "Pay now"。', 'The top: "Available credit limit ₱5,000" · "You’re eligible to apply for another loan."; below, "Your payments" holds the next payment with "Pay now".')] },
        { id: 'methods', page: 'pay-methods', state: 'All available', cost: { inputs: 1 }, action: tap('Pay now') },
        { id: 'list', page: 'repay', state: 'Paying', from: 'home', cost: { inputs: 0 }, action: t('点 "Your payments" 卡片或箭头', 'Tap the "Your payments" card or the arrow') }] },

    { id: 'loan-in-review', group: 'borrow',
      title: t('等借款审核和放款', 'Wait for the loan to be reviewed and sent'),
      who: t('刚提交借款、在等钱到账的用户', 'A user who has just sent a loan request'),
      goal: t('看钱放到哪个账户、什么时候到', 'See which account the money goes to and when it comes'),
      steps: [
        { id: 'home', page: 'home', state: 'Loan in review', cost: { inputs: 0, wait: true },
          notes: [dev('下单以后要看的都在首页顶部："Loan in review"、金额、"We’ll send it to GCash ••• 4057"。从下单到钱到账都是这一个状态，不单独显示放款中，文案和样子也和填资的审核等待页不同（负责人 2026-12-28）。这一行只是文字，点不动，也没有单独的详情页。再下面是从 PocoCash 到 GCash 的路线，写着 "Usually within 2 hours"：大概多久和账户的 logo 都由 B2 给。下面的 "Your payments" 是 "No payments due"。', 'Everything after the order is in Home’s top: "Loan in review", the amount, "We’ll send it to GCash ••• 4057". It is this one state from the order until the money has arrived, with no “being sent” of its own, in other words and another look than the wait for the application (owner, 2026-12-28). That line is only text, nothing to tap, and there is no page of details. Under it, the way from PocoCash to GCash with "Usually within 2 hours": how long and the account’s logo come with B2. "Your payments" below says "No payments due".'),
            NBorrow.oneLoan, NBorrow.declinedLoan] },
        { id: 'loading', page: 'home', state: 'Loading', from: 'home', exception: 'timeout', cost: { inputs: 0, wait: true }, action: t('离开后再打开 App（网络慢，B2 还没返回）', 'Leave the app and open it again (slow network, B2 not back yet)'),
          notes: [dev('首页先是骨架，读到 B2 的 pendingLoan 后变成借款审核中、放款失败或已到账（还款中）。App 回到前台时要重读一次。演示：Tune → Network → Stuck loading（net=hold）一直停在这里。',
            'Home is a skeleton first, then what B2 pendingLoan says: in review, transfer failed, or arrived (paying). Read it again whenever the app comes back to the front. Demo: Tune → Network → Stuck loading (net=hold) keeps it here.')] },
        { id: 'failed', page: 'home', state: 'Transfer failed', from: 'home', exception: 'fail', cost: { inputs: 0 }, action: auto('钱没打进账户', 'the money doesn’t get into the account'),
          notes: [dev('首页顶部换成放款失败和 "Change account"，后面的步骤见「放款失败：换收款账户重新放款」。', 'Home’s top turns into the failed transfer with "Change account"; the rest is in “Transfer failed: change the withdrawal method”.')] },
        { id: 'account', page: 'account', state: 'Loan in review', from: 'home', cost: { inputs: 0 }, action: tab('Account'),
          notes: [dev('收款账户那一行写 “Next loan: …”：审核中的这一笔用它自己的账户，现在改只影响下一笔。', 'The account row says “Next loan: …”: the loan in review keeps its own account, so a change is for the next one.')] },
        { id: 'pay', page: 'repay', state: 'Nothing to pay · loan in review', from: 'home', exception: 'empty', cost: { inputs: 0 }, action: t('点 "Your payments" 卡片', 'Tap the "Your payments" card'),
          notes: [dev('"Nothing to pay right now" · "Your first payment will show here once you get your money."：和首页那张卡同一句，放款失败时也一样（负责人 2026-12-28）。', '"Nothing to pay right now" · "Your first payment will show here once you get your money.": the same line as Home’s card, also when the transfer failed (owner, 2026-12-28).')] }] },

    { id: 'transfer-failed', group: 'borrow',
      title: t('放款失败：换收款账户重新放款', 'Transfer failed: change the withdrawal method'),
      who: t('借款批了但钱没打进账户的用户', 'A user whose loan was approved but the money didn’t arrive'),
      goal: t('换一个能收款的账户，让钱重新打过来', 'Switch to an account that works and get the money sent again'),
      steps: [
        { id: 'home', page: 'home', state: 'Transfer failed', exception: 'fail', cost: { inputs: 0 },
          notes: [dev('放款失败占用顶部 Borrow 的位置："Transfer failed" · "Please try applying again." · "We couldn’t send ₱10,000 to GCash ••• 4057. It may be a payment issue or wrong account details. Please change your account and try again."，按钮 "Change account"。下面的 "Your payments" 仍是还款卡片（"No payments due"）。金额和账户来自这笔借款（G2）。',
            'The failed transfer takes Borrow’s place in the top: "Transfer failed" · "Please try applying again." · "We couldn’t send ₱10,000 to GCash ••• 4057. It may be a payment issue or wrong account details. Please change your account and try again." with "Change account". "Your payments" below stays the payment card ("No payments due"). The amount and account are the loan’s (G2).'),
            NBorrow.oneLoan] },
        { id: 'method', page: 'borrow-method', state: 'Form', cost: { inputs: 2 }, action: tap('Change account'),
          notes: [pain(2, '修复模式打开时预先填的是刚失败的那个账户，不改任何东西点 "Save" 也能保存，又往同一个账户重发。',
            'Fix mode opens on the account that just failed, and "Save" goes through with nothing changed, sending to the same account again.')] },
        { id: 'check', page: 'borrow-method', state: 'Confirm account', cost: { inputs: 1 }, action: t('换一个电子钱包或填新号码，点 "Save"', 'Pick another e-wallet or type a new number, tap "Save"') },
        { id: 'home-guide', page: 'method-selfie-guide', cost: { inputs: 1 }, action: tap('Confirm') },
        { id: 'home-take', page: 'method-selfie', state: 'Take', cost: { inputs: 0 }, action: tap('Open camera') },
        { id: 'home-review', page: 'method-selfie', state: 'Review', cost: { inputs: 0 }, action: t('点快门（"Take photo"）', 'Tap the shutter ("Take photo")') },
        { id: 'home-checking', page: 'method-selfie', state: 'Checking', cost: { inputs: 0, wait: true }, action: tap('Next') },
        { id: 'home-changed', page: 'method-done', state: 'After a failed transfer', cost: { inputs: 0 }, action: auto('活体识别通过', 'the face check passes') },
        { id: 'home-sending', page: 'home', state: 'Loan in review', cost: { inputs: 0, wait: true }, action: tap('Done'), notes: [NBorrow.resend] },
        { id: 'bank', page: 'borrow-method', state: 'Bank', from: 'method', cost: { inputs: 1 }, action: tap('Online bank', '（改收到银行账户）', ' (to a bank account instead)') },
        { id: 'banks', page: 'banks', cost: { inputs: 1 }, action: tap('Bank name', ' 栏', ' field') },
        { id: 'check2', page: 'borrow-method', state: 'Confirm account', cost: { inputs: 1 }, action: t('选银行，填 "Account number"，点 "Save"', 'Pick the bank, type the "Account number", tap "Save"'),
          notes: [dev('后面和换电子钱包一样：自拍、活体识别，通过后回首页。', 'From here as with an e-wallet: the selfie, the face check, then Home.')] }] }
  );


  /* ======== part: d-declined.js ======== */
  /* ================= Declined & approval expired (d-declined) ================= */
  /* notes used on more than one step here */
  var NDecl = {
    forYou: dev('被拒的首页在 For you 下面嵌入 CredFlux 的网页（其他贷款选择，CS.WebEmbed）：网页报高度（0 就收起）、点产品时由 App 用外部浏览器打开一次（T2）；它发 diversion:hello 时 App 回 diversion:theme，带上当前深浅色的整套颜色，切换深浅色会再发一次。规则和颜色对照见 API.md “The offers page”。演示用 shared/embed-sample.html：真实页面的布局、我们的字号，示例产品。',
      'Under For you, the not-approved Home embeds CredFlux’s page of other loan offers (CS.WebEmbed): the page reports its height (0 folds it away) and asks the app to open a tapped offer once in the phone’s browser (T2); when it says diversion:hello the app answers with diversion:theme, the whole set of colours for the theme now on, and again when Light / Dark changes. Rules and the colour table: API.md, “The offers page”. The demo shows shared/embed-sample.html: the real page’s layout in our text sizes, with sample offers.'),
    dates: dev('MOCK(B1)：顶部的日期（可重新申请日、到期日）来自 B1 的 declined / expired，不写在页面里。', 'MOCK(B1): the dates in the top (reapply, expired) come from B1 declined / expired, never typed into the screen.'),
    payNow: dev('"Pay now" 打开 Choose how to pay，金额是卡片上那一期，选一种方式进它的还款页（负责人 2026-11-20）。', '"Pay now" opens Choose how to pay for the amount the card shows; a method opens its pay page (owner 2026-11-20).'),
    card: dev('点 "Your payments" 卡片或标题旁的箭头进还款页的列表（负责人 2026-11-20）。', 'The "Your payments" card and the arrow by its title open the Pay tab’s list (owner 2026-11-20).')
  };

  scenarios.push(
    { id: 'not-approved', group: 'declined',
      title: t('申请没通过', 'Application not approved'),
      who: t('申请被拒的用户', 'A user whose application wasn’t approved'),
      goal: t('知道结果和什么时候能再申请，有问题找客服', 'Learn the result and when to apply again, ask support if needed'),
      steps: [
        { id: 'home', page: 'home', state: 'Not approved', exception: 'declined', cost: { inputs: 0 },
          notes: [dev('顶部 "Not approved" · "Application wasn’t approved" · "You can apply again on Dec 12, 2026. We can’t share the exact reasons, but our team can help with questions."，没有按钮；面板里先是 "Questions about this decision? Chat with our team."，再是 For you。首贷被拒不显示 "Your payments"（负责人 2026-12-22）。',
            'The top: "Not approved" · "Application wasn’t approved" · "You can apply again on Dec 12, 2026. We can’t share the exact reasons, but our team can help with questions.", no button; the sheet starts with "Questions about this decision? Chat with our team.", then For you. No "Your payments" when a first application is declined (owner, 2026-12-22).'),
            NDecl.dates, NDecl.forYou,
            opp(2, '到了可以重新申请的日期，首页没有任何入口（重新申请页只从 "Approval expired" 的 "Reapply now" 进）。到期那天可以把顶部换成 "Apply again" 按钮。',
              'When the reapply date comes, Home has no way in (the reapply page opens only from "Reapply now" on "Approval expired"). On that date the top could offer an "Apply again" button.')] },
        { id: 'chat', page: 'chat', action: tap('Chat', '（"Questions about this decision?" 提示里）', ' (in the "Questions about this decision?" notice)'),
          notes: [dev('"Chat with us"，"Today · Usually replies in a few minutes"。MOCK(L5/L6)：演示 1.2 秒后自动回一句。', '"Chat with us", "Today · Usually replies in a few minutes". MOCK(L5/L6): the demo answers with one line after 1.2 s.')] },
        { id: 'chat-loading', page: 'chat', state: 'Loading', from: 'home', exception: 'timeout', action: tap('Chat', '（对话还没读出来）', ' (the thread hasn’t loaded yet)'),
          notes: [dev('骨架屏："Today" 那行是真的，5 个气泡是左右交替的色块，输入框是真的但不能用。演示：Tune → Network → Stuck loading（net=hold）。', 'Skeleton: the "Today" line real, 5 bubbles as blocks alternating in / out, the composer real but disabled. Demo: Tune → Network → Stuck loading (net=hold).')] }] },

    { id: 'limit-expired', group: 'declined',
      title: t('审批过期，重新申请', 'Approval expired: reapply'),
      who: t('审批过期、还有一笔在还的用户', 'A user whose approval expired, with a loan still being paid'),
      goal: t('重新申请以便继续借款，同时照常还款', 'Reapply to keep borrowing, and keep paying the open loan'),
      steps: [
        { id: 'home', page: 'home', state: 'Approval expired', cost: { inputs: 0 },
          notes: [dev('顶部 "Approval expired" · "Reapply for a credit limit" · "Your approval ended on Nov 10, 2026. Reapplying takes about 5 minutes."，按钮 "Reapply now"；面板里有 "Your payments" 和 For you。',
            'The top: "Approval expired" · "Reapply for a credit limit" · "Your approval ended on Nov 10, 2026. Reapplying takes about 5 minutes.", button "Reapply now"; the sheet has "Your payments" and For you.'),
            NDecl.dates, NDecl.forYou] },
        { id: 'reapply', page: 'kyc-info', state: 'Reapply', cost: { inputs: 0 }, action: tap('Reapply now'),
          notes: [dev('标题 "Reapply"，提示 "We kept your details from last time. Update anything that changed, then continue."，邮箱和婚姻状况按上次的填好。MOCK(I2)：上次的答案来自 I2 previous。',
            'Titled "Reapply", with "We kept your details from last time. Update anything that changed, then continue."; email and marital status are filled in from last time. MOCK(I2): last time’s answers come from I2 previous.')] },
        { id: 'id', page: 'kyc-id', state: 'Empty', cost: { inputs: 3 }, action: tap('Next'),
          notes: [pain(1, '基本信息保留了，证件却要重新选类型、重新拍正反面。', 'The basic information is kept, but the ID has to be picked and photographed again, front and back.')] },
        { id: 'contact', page: 'kyc-contact', state: 'Empty', cost: { inputs: 4 }, action: t('拍证件、核对信息、自拍（每一步见「申请借款」）', 'Add the ID, check the details, take the selfie (each step in the application scenarios)') },
        { id: 'account', page: 'kyc-account', state: 'Empty', cost: { inputs: 1 }, action: t('填好两位联系人，点 "Next"', 'Fill in both contacts, tap "Next"') },
        { id: 'submitted', page: 'step-reward', state: 'Submitted', cost: { inputs: 0 }, action: tap('Submit application', '（账户已填好）', ' (with the account filled in)') },
        { id: 'review', page: 'home', state: 'Application in review', cost: { inputs: 0, wait: true }, action: tap('Done') },
        { id: 'pay', page: 'pay-methods', from: 'home', cost: { inputs: 1 }, action: tap('Pay now', '（"Your payments" 卡片上）', ' (on the "Your payments" card)'), notes: [NDecl.payNow] },
        { id: 'list', page: 'repay', state: 'Paying', from: 'home', cost: { inputs: 0 }, action: t('点 "Your payments" 卡片', 'Tap the "Your payments" card'), notes: [NDecl.card] }] }
  );


  /* ======== part: e-repay.js ======== */
  /* ================= Paying / overdue (group 'repay') — app/screens-repay.js, app/screens-home.js ================= */
  /* notes used on more than one step */
  var NR = {
    oneCard: dev('首页只显示一期：离今天最近的那一期；有逾期时显示逾期的那一期；没有要还的就显示 "No payments due"（负责人 2026-12-22）。',
      'Home shows one payment only: the one due soonest; if one is overdue, that one; with nothing to pay, "No payments due" (owner, 2026-12-22).'),
    cardTo: dev('首页的 "Your payments" 卡片和标题旁的 → 箭头打开还款页列表；"Pay now" 直接打开 Choose how to pay，金额是卡片上那一期，算 1 期（APP.payNow，负责人 2026-11-20）。',
      'Home’s "Your payments" card and its arrow open the Pay tab’s list; "Pay now" opens Choose how to pay for the amount the card shows, as 1 payment (APP.payNow, owner 2026-11-20).'),
    payTop: dev('还款页（负责人 2026-11-21 / 11-23）：纯黑色顶部，标题行和首页 App bar 一样（PocoCash、日历、Contact us 在最右，都是白色图标不带圆圈，不写 "Pay"；负责人 2026-12-23）；有逾期时顶部是逾期汇总；防骗提示条一行，始终在底部栏上方；底部栏一行：左边 "Total · n selected" 和金额，右边 "Pay"。',
      'Pay tab (owner 2026-11-21 / 11-23): a solid black top with Home’s App bar row (PocoCash, the calendar, Contact us at the edge, plain white icons with no circle; no "Pay"; owner 2026-12-23), the overdue summary on it when something is overdue; the one-line scam strip always above the bottom bar; the bottom bar one row: "Total · n selected" and the amount left, "Pay" right.'),
    order: dev('按顺序付：勾一期会把它之前的都勾上，取消一期会把它之后的都取消，不能跳过某一期。默认勾选所有逾期的；没有逾期就勾下一期。合计永远等于勾选的金额之和。',
      'Pay in order: ticking a payment ticks every earlier one, unticking one unticks every later one; no payment can be skipped. By default every overdue payment is ticked; with none overdue, the next one. The total always equals the ticked rows.'),
    methods: dev('Choose how to pay：全高 sheet，左边分类、右边方式，顶部搜索；点分类滚到那一组，滚动列表时分类跟着变（scroll spy）。点一个方式就关掉 sheet，打开对应的付款页（app · qr · bill · transfer）。MOCK(H2)：分类和方式来自 H2。',
      'Choose how to pay: a full-height sheet, categories left, methods right, search on top; tapping a category scrolls to it, scrolling moves the selection (scroll spy). Tapping a method closes the sheet and opens its pay page (app · qr · bill · transfer). MOCK(H2): categories and methods come from H2.'),
    hold: ask('15 分钟的保留时间是真的吗？"Open GCash" 用的是收银台链接吗？二维码商户 "Payso" 是哪个支付通道？（API.md 未决问题 8）',
      'Is the 15-minute hold real? Does "Open GCash" use a checkout link? Which gateway is the QR Ph merchant "Payso"? (API.md open question 8)'),
    back: dev('没有确认中页，也没有成功页（负责人 2026-12-23）：从钱包 App 回来就在还款列表；正式版这时重新读 H1，并查一次 H4，付款失败才打开失败页。',
      'No confirming and no received page (owner, 2026-12-23): back from the e-wallet, the person is on the Pay list. Production then reads H1 again and H4 once; only a failed payment opens the failed page.'),
    tune: dev('演示：付款结果由 Tune → Payment result 决定（Goes through / Fails）；付完款演示里的借款状态不会变。',
      'Demo: Tune → Payment result decides the outcome (Goes through / Fails); paying changes no loan state in the demo.'),
    skel: dev('加载中是按内容形状画的骨架（负责人 2026-11-21）：文字标题和按钮保持真实，按钮禁用；Tune → Network → Stuck loading 可以一直停在这里。',
      'Loading is a content-shaped skeleton (owner 2026-11-21): static words and buttons stay real, the button disabled; Tune → Network → Stuck loading keeps it on screen.'),
    noApprove: { exception: 'declined', why: t('付款不需要任何审批，没有可被拒的步骤；付款没成功算失败（fail）。', 'Paying asks nobody to approve anything, so nothing can be declined; a payment that doesn’t go through is a failure (fail).') }
  };

  scenarios.push(
    { id: 'pay-next', group: 'repay',
      title: t('用 App 付下一期', 'Pay the next payment in an e-wallet app'),
      who: t('正在还款、没有逾期的用户', 'A user paying a loan, nothing overdue'),
      goal: t('在 GCash 里付掉下一期', 'Pay the next payment in GCash'),
      na: [NR.noApprove],
      steps: [
        { id: 'home', page: 'home', state: 'Paying', cost: { inputs: 0 }, notes: [NR.oneCard] },
        { id: 'methods', page: 'pay-methods', state: 'All available', cost: { inputs: 1 }, action: tap('Pay now', '（"Your payments" 卡片上）', ' (on the "Your payments" card)'), notes: [NR.cardTo, NR.methods] },
        { id: 'app', page: 'pay', state: 'App', cost: { inputs: 0 }, action: t('在 "Pay in app" 下点 "GCash app"', 'Tap "GCash app" under "Pay in app"'),
          notes: [dev('页头是金额和 "Due <日期> · 1 payment"；15 分钟倒计时、步骤、按钮 "Open GCash"（deep link）。MOCK(H3)：金额、保留时间和 deep link 来自 H3。', 'The head shows the amount and "Due <date> · 1 payment"; a 15-minute countdown, the steps, the button "Open GCash" (deep link). MOCK(H3): amount, hold time and deep link come from H3.'),
            dev('待设计：倒计时到 0:00 时禁用按钮并提供 "Get a new code"；没装 GCash 时打开应用商店；连点只生成一笔付款（Idempotency-Key）。', 'To design: when the hold runs out (0:00), disable the button and offer "Get a new code"; GCash not installed: open its store page; a double tap makes one payment only (Idempotency-Key).'),
            NR.hold] },
        { id: 'back', page: 'repay', state: 'Paying', cost: { inputs: 0 }, action: tap('Open GCash', '，在 GCash 里付款后回到 PocoCash', ', pay in GCash, come back to PocoCash'), notes: [NR.back, NR.tune] },
        { id: 'list', page: 'repay', state: 'Paying', from: 'home', cost: { inputs: 0 }, action: t('点 "Your payments" 卡片（或标题旁的 → 箭头）', 'Tap the "Your payments" card (or the → arrow by its title)'), notes: [NR.payTop, NR.order] },
        { id: 'list-load', page: 'repay', state: 'Loading', from: 'home', cost: { inputs: 0, wait: true }, exception: 'timeout', action: t('点底部 "Pay" 标签（H1 还没返回）', 'Tap the "Pay" tab (H1 not back yet)'),
          notes: [NR.skel, ask('列表加载失败时怎么办？目前每个标签都没有单独设计，交接文档说先用 System · Error 加重试。', 'What if the list fails to load? No tab has its own design yet; the handoff says use System · Error with Retry for now.')] },
        { id: 'change', page: 'pay-methods', state: 'All available', from: 'app', cost: { inputs: 1 }, action: t('点 "GCash app" 那一行（"Change payment method"）', 'Tap the "GCash app" row ("Change payment method")'),
          notes: [dev('先退回上一页，再用同样的金额和期数重新打开 Choose how to pay。', 'Goes back a page, then reopens Choose how to pay with the same amount and count.')] },
        { id: 'app-load', page: 'pay', state: 'Loading · App', from: 'methods', cost: { inputs: 0, wait: true }, exception: 'timeout', action: t('点 "GCash app"（H3 还没返回）', 'Tap "GCash app" (H3 not back yet)'),
          notes: [dev('金额和到期行是条块；"Pay with GCash app" 那一行是真的，保留时间提示是色块；"Open GCash" 禁用。', 'The amount and due line are bars; the "Pay with GCash app" row is real, the hold notice a block; "Open GCash" disabled.')] }] },

    { id: 'pay-other-ways', group: 'repay',
      title: t('用二维码、转账或柜台付款', 'Pay by QR, transfer or over the counter'),
      who: t('正在还款、不用 GCash app 付的用户', 'A user paying a loan without the GCash app'),
      goal: t('选一种别的方式把这一期付掉', 'Pick another way and pay this payment'),
      na: [NR.noApprove],
      steps: [
        { id: 'list', page: 'repay', state: 'Paying', cost: { inputs: 0 }, notes: [NR.payTop] },
        { id: 'methods', page: 'pay-methods', state: 'All available', cost: { inputs: 1 }, action: tap('Pay', '（底部栏，下一期已默认勾选）', ' (bottom bar; the next payment is ticked already)'), notes: [NR.methods] },
        { id: 'qr', page: 'pay', state: 'QR code', cost: { inputs: 0 }, action: t('在 "QR code" 下点 "QR Ph"', 'Tap "QR Ph" under "QR code"'),
          notes: [dev('QR Ph 码 15:00 后过期，按钮 "Save to gallery"。MOCK(H3)：二维码是按种子画的假图，正式版画 H3 的 qr.payload。保存需要相册权限，被拒时要说明怎么打开（待设计）。存好后只有提示，留在这一页（负责人 2026-12-23）。', 'A QR Ph code that expires in 15:00, button "Save to gallery". MOCK(H3): the code is a seeded drawing; production draws H3 qr.payload. Saving needs photo permission; if refused, show how to allow it (to design). Saving only shows a toast; the page stays (owner, 2026-12-23).'),
            pain(2, '页面写 "用任何银行或电子钱包 App 扫码"，可用户就在这台手机上：只能先存到相册，再去银行 App 里从相册上传，页面没讲这一步。', 'The page says scan it with any bank or e-wallet app, but the person is on this very phone: they must save it and upload it from the gallery in their bank app, and the page doesn’t say how.')] },
        { id: 'transfer', page: 'pay', state: 'Transfer', from: 'methods', cost: { inputs: 0 }, action: t('在 "Online transfer"、"Bank transfer" 或 "Over the counter" 里点一个（如 "BDO Online"）', 'Tap one under "Online transfer", "Bank transfer" or "Over the counter" (e.g. "BDO Online")'),
          notes: [dev('付款渠道、收款方 PocoCash 和付款号（点一下复制，提示 "Payment number copied."）；下面是这个渠道的步骤。"Bill payment" 里的 GCash、Maya、ShopeePay 打开同一个页面，步骤换成缴费版。复制后留在这一页（负责人 2026-12-23）。MOCK(H3)：付款号和步骤来自 H3。', 'The channel, the biller PocoCash and the payment number (tap to copy, toast "Payment number copied."), then that channel’s steps. GCash, Maya and ShopeePay under "Bill payment" open the same page with bill steps. After copying, the page stays (owner, 2026-12-23). MOCK(H3): the number and steps come from H3.')] },
        { id: 'some', page: 'pay-methods', state: 'Some unavailable', from: 'list', cost: { inputs: 1 }, action: tap('Pay', '（部分方式暂时不可用）', ' (some methods are down)'),
          notes: [dev('不可用的方式变灰、写 "Not available right now"、不能点；一个分类全不可用时，左栏的分类也变灰（演示里 Maya、BPI、7-Eleven、Cebuana Lhuillier；Tune → Payment methods）。MOCK(H2)：由 methods[].available 决定。', 'An unavailable method is greyed, says "Not available right now" and can’t be tapped; a category with none available is greyed in the rail (demo: Maya, BPI, 7-Eleven, Cebuana Lhuillier; Tune → Payment methods). MOCK(H2): methods[].available decides.')] },
        { id: 'm-load', page: 'pay-methods', state: 'Loading', from: 'list', cost: { inputs: 0, wait: true }, exception: 'timeout', action: tap('Pay', '（H2 还没返回）', ' (H2 not back yet)'),
          notes: [NR.skel, ask('方式列表加载失败时：在 sheet 里显示错误和重试（交接文档写 "待设计"）。', 'If the methods fail to load: an error with Retry inside the sheet (the handoff says "to design").')] },
        { id: 'qr-load', page: 'pay', state: 'Loading · QR code', from: 'methods', cost: { inputs: 0, wait: true }, exception: 'timeout', action: t('点 "QR Ph"（H3 还没返回）', 'Tap "QR Ph" (H3 not back yet)') },
        { id: 'tr-load', page: 'pay', state: 'Loading · Transfer', from: 'methods', cost: { inputs: 0, wait: true }, exception: 'timeout', action: t('点 "BDO Online"（H3 还没返回）', 'Tap "BDO Online" (H3 not back yet)') },
        { id: 'bill', page: 'pay', state: 'Bill payment', from: 'methods', cost: { inputs: 0 }, action: t('在 "Bill payment" 下点 "Maya"', 'Tap "Maya" under "Bill payment"') },
        { id: 'nomethod', page: 'pay-methods', state: 'No results', from: 'methods', exception: 'empty', cost: { inputs: 1 }, action: t('搜一个没有的付款方式', 'Search for a way to pay that isn’t there') }] },

    { id: 'pay-off-loan', group: 'repay',
      title: t('一次付几期，或提前还清', 'Pay several payments, or pay off the loan'),
      who: t('手头有钱、想提前多付的用户', 'A user with spare money who wants to pay ahead'),
      goal: t('一次付掉几期，最后看到没有待还', 'Pay several at once and end with nothing to pay'),
      na: [NR.noApprove],
      steps: [
        { id: 'list', page: 'repay', state: 'Paying', cost: { inputs: 0 }, notes: [NR.order] },
        { id: 'tick', page: 'repay', state: 'Paying', cost: { inputs: 1 }, action: t('点 "Final payment" 那一期（它之前的几期一起勾上）', 'Tap the "Final payment" row (every earlier payment is ticked with it)'),
          notes: [opp(2, '提前还清能免掉最后一期的利息和费用（PRODUCT.md），但还款页一个字都没提，也没有 "全部还清" 的快捷方式。', 'Settling early waives the final payment’s interest and fees (PRODUCT.md), but the Pay tab never says so and has no "pay off this loan" shortcut.'),
            ask('全部勾上时，合计里是否已扣掉最后一期免掉的利息和费用？演示是原价相加。', 'With every payment ticked, does the total already leave out the waived final interest and fees? The demo adds the full amounts.')] },
        { id: 'untick', page: 'repay', state: 'Nothing selected', from: 'tick', cost: { inputs: 1 }, action: t('再点第一行，全部取消勾选（取消一期，之后的几期一起取消）', 'Tap the first row again to untick them all (unticking one unticks every later one)'),
          notes: [dev('一期都没选时合计 ₱0.00，"Pay" 不能点。', 'With nothing ticked the total is ₱0.00 and "Pay" is off.')] },
        { id: 'methods', page: 'pay-methods', state: 'All available', from: 'tick', cost: { inputs: 1 }, action: tap('Pay', '（"Total · 4 selected"）', ' ("Total · 4 selected")') },
        { id: 'app', page: 'pay', state: 'App', cost: { inputs: 0 }, action: t('在 "Pay in app" 下点 "GCash app"', 'Tap "GCash app" under "Pay in app"'),
          notes: [dev('页头写 "Due <第一期日期> · 4 payments"。', 'The head says "Due <first date> · 4 payments".')] },
        { id: 'back', page: 'repay', state: 'Nothing to pay', cost: { inputs: 0 }, action: tap('Open GCash', '，在 GCash 里付款后回到 PocoCash', ', pay in GCash, come back to PocoCash'), notes: [NR.back, NR.tune] },
        { id: 'home', page: 'home', state: 'Can borrow · no loan', cost: { inputs: 0 }, action: tab('Home') },
        { id: 'empty', page: 'repay', state: 'Nothing to pay', cost: { inputs: 0 }, exception: 'empty', action: tab('Pay'),
          notes: [dev('"Nothing to pay right now"，没有按钮（空状态不加自造的操作，负责人规则）。', '"Nothing to pay right now", no button (no invented actions on empty states, owner’s rule).')] }] },

    { id: 'pay-overdue', group: 'repay',
      title: t('付逾期的那一期', 'Pay an overdue payment'),
      who: t('有一期逾期、借款已暂停的用户', 'A user with an overdue payment, borrowing paused'),
      goal: t('尽快付掉，别让滞纳金再涨，恢复借款', 'Pay it before the late fee grows, and borrow again'),
      na: [NR.noApprove],
      steps: [
        { id: 'home', page: 'home', state: 'Overdue', cost: { inputs: 0 },
          notes: [dev('顶部 "Available credit limit ₱5,000" · "You’re eligible to apply for another loan."，"Apply" 不能点；"Your payments" 卡片是逾期金额（含滞纳金）和 "Pay now"。前 3 天没有滞纳金，第 4 天起每天加（PRODUCT.md）。', 'The top says "Available credit limit ₱5,000" · "You’re eligible to apply for another loan." with "Apply" off; the "Your payments" card shows the overdue amount with the fee and "Pay now". No late fee for 3 days, then one each day from day 4 (PRODUCT.md).'), NR.oneCard] },
        { id: 'methods', page: 'pay-methods', state: 'All available', cost: { inputs: 1 }, action: tap('Pay now', '（"Your payments" 卡片上）', ' (on the "Your payments" card)'), notes: [NR.cardTo] },
        { id: 'app', page: 'pay', state: 'App', cost: { inputs: 0 }, action: t('在 "Pay in app" 下点 "GCash app"', 'Tap "GCash app" under "Pay in app"') },
        { id: 'back', page: 'repay', state: 'Paying', cost: { inputs: 0 }, action: tap('Open GCash', '，在 GCash 里付款后回到 PocoCash', ', pay in GCash, come back to PocoCash'), notes: [NR.back] },
        { id: 'list', page: 'repay', state: 'Overdue', from: 'home', cost: { inputs: 0 }, action: t('点 "Your payments" 卡片', 'Tap the "Your payments" card'),
          notes: [dev('顶部是逾期汇总（"1 payment overdue"、金额、"Pay today to stop the late fee from growing."，逐行升起）；列表先是红色的 "Overdue"，再是 "Upcoming"；逾期的默认勾上。', 'The top holds the overdue summary ("1 payment overdue", the amount, "Pay today to stop the late fee from growing.", lines rising in turn); the list shows the red "Overdue" first, then "Upcoming"; overdue payments are ticked by default.')] },
        { id: 'detail', page: 'payment-detail', cost: { inputs: 0 }, action: t('点逾期那一期的金额（带 ›）', 'Tap the amount (with ›) on the overdue payment'),
          notes: [dev('徽标 "Overdue n days"；明细：借款日、到期日、利息、服务费、优惠券（有时）、滞纳金（减免时划掉旧值）、逾期天数；不显示本金；最后一期合并为 "Interest & fees"。点 "Got it" 或下滑关闭，不改变勾选。', 'Badge "Overdue n days"; breakdown: loan date, due date, interest, service fee, coupon (when one applies), late payment fee (old value struck through when waived), days overdue; no principal; the final payment shows "Interest & fees". "Got it" or a swipe down closes it; the selection doesn’t change.')] },
        { id: 'waived', page: 'payment-detail', state: 'Late fee waived', from: 'list', cost: { inputs: 0 }, action: t('免掉滞纳金时，点逾期那一期的金额', 'When the late fee is waived, tap the amount on the overdue payment'),
          notes: [dev('原来的滞纳金划掉，后面写 ₱0.00；优惠券单独一行。演示：Tune → Discount；正式 App 由 H1 返回。', 'The old late fee is struck through beside ₱0.00; a coupon has its own line. Demo: Tune → Discount; the real app gets both from H1.')] }] },

    { id: 'pay-calendar', group: 'repay',
      title: t('看还款日历、某一期的明细和防骗提示', 'Check the calendar, a payment’s detail and the scam tips'),
      who: t('想知道哪天要付多少的用户', 'A user who wants to know what is due when'),
      goal: t('看清每个还款日，安全地付款', 'See every due day and pay safely'),
      na: [NR.noApprove],
      steps: [
        { id: 'list', page: 'repay', state: 'Overdue', cost: { inputs: 0 }, notes: [NR.payTop] },
        { id: 'cal', page: 'repay', state: 'Calendar', cost: { inputs: 0 }, action: t('点耳机左边的日历图标（或在静止的列表上往下拉）', 'Tap the calendar icon (left of the headset), or pull the resting sheet down'),
          notes: [dev('日历（负责人 2026-11-21）：顶部换成月历（‹ › 换月、Today；到期日黑色、逾期红色、今天一个圈、选中的日子白底加点），列表弹到下面，只列那一天的几期；‹ › 跳到上一个 / 下一个还款日。切换时用同一个弹簧，内容淡入，不硬切。', 'Calendar (owner 2026-11-21): the top becomes the month (‹ › months, Today; due days black, overdue red, today a ring, the chosen day white with a dot), the sheet springs down under it with that day’s payments; ‹ › jump to the previous / next payment day. One spring for the switch; content fades in, no hard cut.'),
            dev('小屏：日历选能在底部栏上方留出两行 72 px 的最密视图：月 → 紧凑月 → 一周（360×800、390×844 是一周视图，412×915 是月视图）；一周视图里点月份标题或下拉列表展开整月。', 'Small screens: the calendar takes the densest view that leaves two 72-px rows above the bottom bar: month → compact month → one week (360×800 and 390×844 get the week, 412×915 the month); in the week view the title or a pull down opens the whole month.')] },
        { id: 'detail', page: 'payment-detail', cost: { inputs: 0 }, action: t('点当天那一期的金额（带 ›）', 'Tap the amount (with ›) on a payment that day') },
        { id: 'pay', page: 'pay-methods', state: 'All available', from: 'cal', cost: { inputs: 1 }, action: t('勾选当天那一期，点 "Pay"', 'Tick a payment that day, tap "Pay"'),
          notes: [dev('日历里的行和列表是同一个 Payment row，共用同一份勾选。', 'The day’s rows are the same Payment row as the list, ticked from the same selection.')] },
        { id: 'back', page: 'repay', state: 'Overdue', from: 'cal', cost: { inputs: 0 }, action: t('再点日历按钮（现在是绿色），或把列表往上拖', 'Tap the calendar button again (lime now), or drag the sheet up') },
        { id: 'scams', page: 'scams', from: 'list', cost: { inputs: 0 }, action: tap('Tips', '（提示条 "We never ask you to pay outside this app."）', ' (on the strip "We never ask you to pay outside this app.")'),
          notes: [dev('3 页，跟手滑动并吸附到页（CS.Pager，负责人 2026-11-20）；"Next" 翻页，最后一页 "Got it" 关闭。文案是静态的（或放 P1 配置）。', 'Three pages that follow the finger and snap (CS.Pager, owner 2026-11-20); "Next" moves on, the last page’s "Got it" closes. Static copy (or P1 config).')] },
        { id: 'contact', page: 'contact', from: 'list', cost: { inputs: 0 }, action: t('点右上角的耳机按钮（"Contact us"）', 'Tap the headset button (top right, "Contact us")') },
        { id: 'noday', page: 'repay', state: 'Calendar · no payment', from: 'cal', exception: 'empty', cost: { inputs: 0 }, action: tap('Today', '（今天没有要还的）', ' (nothing is due today)') },
        { id: 'upcoming', page: 'payment-detail', state: 'Upcoming', from: 'list', cost: { inputs: 0 }, action: t('点还没到期那一期的金额（带 ›）', 'Tap the amount (with ›) on a payment that isn’t due yet') },
        { id: 'coupon', page: 'payment-detail', state: 'Coupon', from: 'list', cost: { inputs: 0 }, action: t('有优惠券时，点下一期的金额（带 ›）', 'With a coupon, tap the amount (with ›) on the next payment') }] },

    { id: 'payment-not-through', group: 'repay',
      title: t('付款没成功，或还没到账', 'A payment that fails or hasn’t arrived yet'),
      who: t('付了款但结果不顺利的用户', 'A user whose payment doesn’t go smoothly'),
      goal: t('知道钱有没有扣，再试一次或等结果', 'Know whether money was taken, then try again or wait'),
      na: [NR.noApprove],
      steps: [
        { id: 'list', page: 'repay', state: 'Paying', cost: { inputs: 0 } },
        { id: 'methods', page: 'pay-methods', state: 'All available', cost: { inputs: 1 }, action: tap('Pay') },
        { id: 'app', page: 'pay', state: 'App', cost: { inputs: 0 }, action: t('在 "Pay in app" 下点 "GCash app"', 'Tap "GCash app" under "Pay in app"') },
        { id: 'fail', page: 'pay-result', cost: { inputs: 0 }, exception: 'fail', action: tap('Open GCash', '，付款没成功，回到 PocoCash', ', the payment doesn’t go through, come back to PocoCash'),
          notes: [NR.back, NR.tune, dev('"Your payment didn’t go through" · "No money was taken. Try again, or choose another way to pay."，按钮 "Try again"。', '"Your payment didn’t go through" · "No money was taken. Try again, or choose another way to pay.", button "Try again".')] },
        { id: 'retry', page: 'repay', state: 'Paying', cost: { inputs: 0 }, action: tap('Try again'),
          notes: [pain(1, '"Try again" 回到还款页列表，而不是 Choose how to pay：要再点一次 "Pay"，勾选也恢复成默认。', '"Try again" goes back to the Pay tab’s list, not Choose how to pay: one more "Pay" tap, and the ticks are back to the default.')] },
        { id: 'help', page: 'contact', cost: { inputs: 0 }, action: t('点右上角的耳机按钮（"Contact us"）', 'Tap the headset button (top right, "Contact us")') },
        { id: 'again', page: 'repay', state: 'Paying', from: 'app', cost: { inputs: 0 }, exception: 'timeout', action: tap('Open GCash', '，付完回来，但钱还没到账', ', pay and come back before the money has arrived'),
          notes: [pain(3, '首页和还款页仍然把这一期显示成待付、可以再勾选，看不出有一笔正在确认，用户可能再付一次。', 'Home and the Pay tab still show the payment as due and tickable, with nothing saying one is being confirmed: the person may pay twice.'),
            dev('待设计（交接文档）：正在处理的付款显示为 "Confirming"，不能再勾选。', 'To design (handoff): a payment in progress shows as "Confirming" and can’t be ticked again.')] }] },

    { id: 'pay-logged-out', group: 'repay',
      title: t('没登录时打开还款页', 'Open Pay while logged out'),
      who: t('还没登录的人', 'Someone not logged in'),
      goal: t('登录后看自己的还款', 'Log in to see their payments'),
      na: [NR.noApprove],
      steps: [
        { id: 'home', page: 'home', state: 'Logged out', cost: { inputs: 0 } },
        { id: 'pay', page: 'repay', state: 'Logged out', cost: { inputs: 0 }, action: tab('Pay'),
          notes: [dev('空状态 "Log in to see your payments" · "Your due dates and amounts will show here."，按钮 "Log in"；没有日历按钮，没有底部栏。', 'Empty state "Log in to see your payments" · "Your due dates and amounts will show here.", button "Log in"; no calendar button, no bottom bar.')] },
        { id: 'login', page: 'login', cost: { inputs: 1 }, action: tap('Log in') },
        { id: 'sending', page: 'sending', cost: { inputs: 0, wait: true }, action: t('输入手机号，点 "Continue"', 'Type the mobile number, tap "Continue"') },
        { id: 'otp', page: 'otp', state: 'Typing', cost: { inputs: 1 }, action: auto('验证码发出后进入输入页', 'once the code is sent, the code page') },
        { id: 'in', page: 'home', state: 'Paying', cost: { inputs: 0 }, action: t('输入 6 位验证码', 'Type the 6-digit code'),
          notes: [dev('老用户登录后进首页（负责人 2026-12-23），也包括从还款页去登录的；还款在首页的 “Your payments” 卡片和 Pay 里。', 'A returning user lands on Home (owner, 2026-12-23), also when they logged in from Pay; their payments are in the “Your payments” card and on Pay.')] }] },

    { id: 'return-loan', group: 'repay',
      title: t('24 小时内退还借款（从还款明细）', 'Return a loan within 24 hours (from payment detail)'),
      who: t('借款后不到 24 小时就改变主意的用户', 'A user who changes their mind within 24 hours of the loan'),
      goal: t('退回借到的钱，不付利息和费用', 'Give the money back with no interest or fees'),
      na: [NR.noApprove],
      steps: [
        { id: 'home', page: 'home', state: 'Paying', cost: { inputs: 0 },
          notes: [dev('演示：Tune → Loan → "Paying · got it today (can cancel)"；借款超过 24 小时（loan=active）就没有取消入口（MOCK(G2) canCancel）。', 'Demo: Tune → Loan → "Paying · got it today (can cancel)"; after 24 hours (loan=active) there is no way to cancel (MOCK(G2) canCancel).')] },
        { id: 'list', page: 'repay', state: 'Paying', cost: { inputs: 0 }, action: t('点 "Your payments" 卡片', 'Tap the "Your payments" card') },
        { id: 'detail', page: 'payment-detail', state: 'Can cancel', cost: { inputs: 0 }, action: t('点第一期的金额（带 ›）', 'Tap the amount (with ›) on the first payment'),
          notes: [dev('"Cancel loan" 是最下面的小链接，只在下单后 24 小时内显示（负责人 2026-11-21）。', '"Cancel loan" is a small link at the bottom, only within 24 hours of the order (owner 2026-11-21).')] },
        { id: 'cancel', page: 'cancel-loan', cost: { inputs: 1 }, action: tap('Cancel loan'),
          notes: [ask('取消流程原属于搁置的借款记录（CLAUDE.md：关掉时没有任何入口），但还款明细里的 "Cancel loan" 在借款记录关闭时也能打开它。取消功能是否跟借款记录分开上线？', 'The cancel flow belongs to the parked loan history (CLAUDE.md: off, nothing links to it), yet Payment detail’s "Cancel loan" opens it with history off. Does cancelling ship without loan history?')] },
        { id: 'return', page: 'pay', state: 'Return a loan', cost: { inputs: 0 }, action: t('选一个原因，点 "Confirm cancellation"', 'Pick a reason, tap "Confirm cancellation"'),
          notes: [dev('页头 "Return your loan · Pay within 24 hours to cancel"，提示 "Pay within <倒计时> to cancel your loan. Once we receive …, there’s no interest or fees."。演示问题：金额没用取消页传来的金额，而是待审核借款的金额或 ₱10,000（screens-repay.js），和取消页写的 ₱5,000 对不上。', 'Head "Return your loan · Pay within 24 hours to cancel", notice "Pay within <countdown> to cancel your loan. Once we receive …, there’s no interest or fees.". Demo bug: the amount ignores the one passed from Cancel my loan and shows the pending loan’s amount or ₱10,000 (screens-repay.js), so it disagrees with the ₱5,000 on the cancel page.')] },
        { id: 'done', page: 'loan-cancelled', cost: { inputs: 0 }, action: tap('Open GCash', '，在 GCash 里付款', ', pay in GCash'),
          notes: [pain(2, '退还借款没有 "确认中"，也没有失败页：一点 "Open GCash" 就显示 "Your loan is cancelled · We received …"，钱其实还没到。', 'Returning a loan has no confirming step and no failure page: as soon as "Open GCash" is tapped it says "Your loan is cancelled · We received …", before any money has arrived.')] },
        { id: 'stay', page: 'repay', state: 'Paying', from: 'cancel', cost: { inputs: 0 }, action: tap('I changed my mind') }] });


  /* ======== part: f-loans.js ======== */
  /* ================= Loan history (group 'loans', parked: off unless Tune → Loan history is on) — app/screens-more.js ================= */
  /* notes used on more than one step */
  var NL = {
    parked: dev('借款记录可能不上线（负责人 2026-11-20）：保留，但在 Figma 里单独放着，演示里默认关；Tune → Loan history: On 才有入口（APP.hasHistory）。关掉时我的页没有 "Loan history" 这一行，消息里的 "View loan" 去还款页。',
      'Loan history may not ship (owner 2026-11-20): kept, parked on its own Figma page, off in the demo; only Tune → Loan history: On links to it (APP.hasHistory). Off, Account has no "Loan history" row, and a message’s "View loan" opens the Pay tab.'),
    ships: ask('借款记录（列表、单笔详情、取消 → 退还 → 已取消）到底上不上线？', 'Does loan history (the list, a loan’s record, cancel → return → cancelled) ship at all?'),
    list: dev('按月分组，每行：金额、日期、状态（Active · Overdue · Under review · Sending · Action needed · Paid off · Cancelled · Not approved），逾期和失败是红色。', 'Grouped by month; each row: amount, date, status (Active · Overdue · Under review · Sending · Action needed · Paid off · Cancelled · Not approved), overdue and failed in red.'),
    cancel24: dev('"Cancel my loan" 和 "You can cancel within 24 hours of getting the money." 只在拿到钱 24 小时内显示（负责人 2026-11-21，MOCK(G2) canCancel）；之后这块没有了。', '"Cancel my loan" and "You can cancel within 24 hours of getting the money." show only within 24 hours (owner 2026-11-21, MOCK(G2) canCancel); after that the block is gone.'),
    noApprove: { exception: 'declined', why: t('只是查看借款记录和付款，不提交任何需要审批的申请，不会被拒。', 'Only looking at loans and paying: nothing is sent for approval, so nothing can be declined.') }
  };

  scenarios.push(
    { id: 'browse-history', group: 'loans',
      title: t('查看借款记录', 'Look through loan history'),
      who: t('有逾期、也有过往借款的用户（借款记录打开）', 'A user with an overdue loan and past loans (loan history on)'),
      goal: t('看每笔借款的状态，付掉逾期的那一期', 'See each loan’s status and pay the overdue payment'),
      steps: [
        { id: 'home', page: 'home', state: 'Overdue', cost: { inputs: 0 }, notes: [NL.parked] },
        { id: 'acc', page: 'account', state: 'Logged in', cost: { inputs: 0 }, action: tab('Account') },
        { id: 'hist', page: 'history', state: 'With loans', cost: { inputs: 0 }, action: tap('Loan history', '（收款账户下面）', ' (under the payout account)'), notes: [NL.list, NL.ships] },
        { id: 'od', page: 'loan-record', state: 'Overdue', cost: { inputs: 0 }, action: t('点标着 "Overdue" 的那一笔', 'Tap the loan marked "Overdue"'),
          notes: [dev('金额下写 "Overdue since <日期> · late fee added"；底部 "Pay ₱1,886.00 now" 和 "A late fee is added from day 4. Borrowing is paused until this is paid."。', 'Under the amount: "Overdue since <date> · late fee added"; at the foot "Pay ₱1,886.00 now" and "A late fee is added from day 4. Borrowing is paused until this is paid."')] },
        { id: 'pay', page: 'repay', state: 'Overdue', cost: { inputs: 0 }, action: tap('Pay ₱1,886.00 now'),
          notes: [dev('打开还款页列表（逾期的已勾上），不是 Choose how to pay。', 'Opens the Pay tab’s list (overdue ticked), not Choose how to pay.')] },
        { id: 'load', page: 'loan-record', state: 'Loading', from: 'hist', cost: { inputs: 0, wait: true }, exception: 'timeout', action: t('点一笔借款（G2 还没返回）', 'Tap a loan (G2 not back yet)'),
          notes: [dev('金额和状态行是条块；Details、Payment plan 的标题和标签是真的，值是条块；Documents 是真的；底部的取消 / 付款按钮等状态出来再显示。', 'The amount and status line are bars; the Details and Payment plan titles and labels are real, the values bars; Documents real; the cancel / pay foot waits for the loan’s state.')] },
        { id: 'paid', page: 'loan-record', state: 'Paid off', from: 'hist', cost: { inputs: 0 }, action: t('点标着 "Paid off" 的那一笔（10 月 2 日）', 'Tap the loan marked "Paid off" (Oct 2)'),
          notes: [dev('"Paid off · <结清日期>"；还款计划每一行后面写 "· Paid"。', '"Paid off · <closed date>"; every plan row ends in "· Paid".')] },
        { id: 'doc', page: 'legal', state: 'Loan Agreement', cost: { inputs: 0 }, action: tap('Loan agreement'),
          notes: [dev('MOCK(M1)：这笔借款自己的协议正式版来自 E2 / G4，演示打开通用文本。', 'MOCK(M1): production opens this loan’s own agreement (E2 / G4); the demo opens the general text.')] },
        { id: 'canc', page: 'loan-record', state: 'Cancelled', from: 'hist', cost: { inputs: 0 }, action: t('点标着 "Cancelled" 的那一笔', 'Tap the loan marked "Cancelled"'),
          notes: [dev('"Cancelled · returned <日期>"；没有 Total payment，没有还款计划，有 Documents。', '"Cancelled · returned <date>"; no Total payment, no payment plan; Documents stay.')] },
        { id: 'dec', page: 'loan-record', state: 'Not approved', from: 'hist', cost: { inputs: 0 }, exception: 'declined', action: t('点标着 "Not approved" 的那一笔', 'Tap the loan marked "Not approved"'),
          notes: [dev('"Requested amount"、"Not approved · <日期>"、"Applied on"；没有收款方式、还款计划和 Documents。', '"Requested amount", "Not approved · <date>", "Applied on"; no withdrawal method, payment plan or Documents.'),
            opp(1, '被拒的这一笔没有任何下一步；首页被拒时有 "Questions about this decision? Chat with our team."，这里可以放同一句。', 'The declined record offers no next step; Home’s declined state has "Questions about this decision? Chat with our team.", which would fit here too.')] }] },

    { id: 'cancel-from-history', group: 'loans',
      title: t('从借款记录取消借款', 'Cancel a loan from loan history'),
      who: t('今天刚拿到钱、想退回的用户（借款记录打开）', 'A user who got the money today and wants to give it back (loan history on)'),
      goal: t('选原因，退回本金，借款取消', 'Give a reason, return the money, the loan is cancelled'),
      na: [NL.noApprove],
      steps: [
        { id: 'home', page: 'home', state: 'Paying', cost: { inputs: 0 },
          notes: [dev('演示：Tune → Loan → "Paying · got it today (can cancel)"，再打开 Loan history。', 'Demo: Tune → Loan → "Paying · got it today (can cancel)", with Loan history on.')] },
        { id: 'acc', page: 'account', state: 'Logged in', cost: { inputs: 0 }, action: tab('Account') },
        { id: 'hist', page: 'history', state: 'With loans', cost: { inputs: 0 }, action: tap('Loan history', '（收款账户下面）', ' (under the payout account)'), notes: [NL.parked] },
        { id: 'rec', page: 'loan-record', state: 'Active', cost: { inputs: 0 }, action: t('点标着 "Active" 的那一笔（今天借的）', 'Tap the loan marked "Active" (taken today)'),
          notes: [NL.cancel24, dev('"Active · sent to GCash ••• 4057"；Details、Payment plan、Documents。', '"Active · sent to GCash ••• 4057"; Details, Payment plan, Documents.')] },
        { id: 'cancel', page: 'cancel-loan', cost: { inputs: 1 }, action: tap('Cancel my loan'),
          notes: [dev('"Want to cancel this loan?"、三条须知、必选一个原因（MOCK(I1) cancelReasons）、"Tell us more (optional)" 随内容变高，最多 500 字。没选原因点确认：提示 "Pick a reason to continue."。', '"Want to cancel this loan?", three things to know, one reason required (MOCK(I1) cancelReasons), "Tell us more (optional)" up to 500 characters. Confirming without a reason: toast "Pick a reason to continue."')] },
        { id: 'return', page: 'pay', state: 'Return a loan', cost: { inputs: 0 }, action: t('选一个原因，点 "Confirm cancellation"', 'Pick a reason, tap "Confirm cancellation"'),
          notes: [dev('默认用 GCash app 退还；"Change payment method" 可换成二维码或转账，仍是退还模式。演示问题：金额显示 ₱10,000，不是取消页的 ₱5,000。', 'Returns by GCash app by default; "Change payment method" can switch to QR or transfer, still in return mode. Demo bug: the amount shows ₱10,000, not the ₱5,000 on the cancel page.')] },
        { id: 'done', page: 'loan-cancelled', cost: { inputs: 0 }, action: tap('Open GCash', '，在 GCash 里付款', ', pay in GCash'),
          notes: [dev('"Your loan is cancelled · We received … No interest or fees were charged."，按钮 "Done" 回首页；没有返回箭头。没有确认中和失败（见还款组 "24 小时内退还借款"）。', '"Your loan is cancelled · We received … No interest or fees were charged.", "Done" goes Home; no back arrow. No confirming and no failure (see "Return a loan within 24 hours" in Paying).')] },
        { id: 'home2', page: 'home', state: 'Can borrow · no loan', cost: { inputs: 0 }, action: tap('Done') },
        { id: 'stay', page: 'loan-record', state: 'Active', from: 'cancel', cost: { inputs: 0 }, action: tap('I changed my mind') }] },

    { id: 'history-in-review', group: 'loans',
      title: t('借款审核中时看借款记录', 'Loan history while a loan is in review'),
      who: t('刚提交借款、正在等放款的用户（借款记录打开）', 'A user waiting for a new loan’s money (loan history on)'),
      goal: t('看这笔借款到哪一步了', 'See where the loan is'),
      steps: [
        { id: 'home', page: 'home', state: 'Loan in review', cost: { inputs: 0 } },
        { id: 'acc', page: 'account', state: 'Logged in', cost: { inputs: 0 }, action: tab('Account') },
        { id: 'hist', page: 'history', state: 'Loan in review', cost: { inputs: 0 }, action: tap('Loan history', '（收款账户下面）', ' (under the payout account)'), notes: [NL.list] },
        { id: 'loan', page: 'loan-record', state: 'Loan in review', cost: { inputs: 0, wait: true }, action: t('点标着 "In review" 的那一笔', 'Tap the loan marked "In review"'),
          notes: [dev('打开这一笔的记录：金额下写 "We’ll send it to GCash ••• 4057"。放款失败的那一笔（"Action needed"）不打开记录，直接去换账户（openLoan）。', 'Opens this loan’s record: "We’ll send it to GCash ••• 4057" under the amount. A loan whose transfer failed ("Action needed") opens no record but goes straight to changing the account (openLoan).')] }] },

    { id: 'history-empty', group: 'loans',
      title: t('还没借过款时的借款记录', 'Loan history before the first loan'),
      who: t('刚注册、还没借款的用户（借款记录打开）', 'A new user with no loan yet (loan history on)'),
      goal: t('看看自己有没有借款', 'Check whether they have any loans'),
      na: [NL.noApprove],
      steps: [
        { id: 'home', page: 'home', state: 'New user', cost: { inputs: 0 } },
        { id: 'acc', page: 'account', state: 'Logged in', cost: { inputs: 0 }, action: tab('Account') },
        { id: 'hist', page: 'history', state: 'Empty', cost: { inputs: 0 }, exception: 'empty', action: tap('Loan history', '（收款账户下面）', ' (under the payout account)'),
          notes: [dev('"No loans yet" · "After you borrow, each loan and its status will show here."，没有按钮（负责人：空状态不加自造的操作）。借款记录关掉时，点 0 笔什么也不发生。', '"No loans yet" · "After you borrow, each loan and its status will show here.", no button (owner: no invented actions). With loan history off, tapping 0 loans does nothing.')] },
        { id: 'apply', page: 'kyc-info', state: 'Empty', action: t('返回，点底部 "Home" 标签，再点 "Get started"', 'Go back, tap the "Home" tab, then "Get started"') }] });


  /* ======== part: g-account.js ======== */
  /* ================= Account, inbox & help (group 'account') ================= */
  /* notes used on more than one step */
  var NC = {
    skel: dev('加载中显示和内容同形的骨架屏（负责人 2026-11-21）：静态文字、标签和底部按钮是真的，只有数据换成灰条。演示用 Tune → Network → Stuck loading（net=hold）一直停在这里；正式 App 等第一个请求返回。',
      'Loading shows a content-shaped skeleton (owner, 2026-11-21): static words, tabs and the bottom button stay real, only the data is grey bars. Tune → Network → Stuck loading (net=hold) keeps it in the demo; the real app waits for the first call to return.'),
    noEnd: ask('骨架屏没有尽头：请求一直不回或失败时，多久后换成 "Something went wrong" / "You’re offline" 页（两页都画了，App 里没有任何地方打开它们）？',
      'Nothing ends the skeleton: if the call never returns or fails, after how long does it give way to "Something went wrong" / "You’re offline"? Both pages are drawn, but nothing in the app opens them.'),
    contactDemo: dev('演示：Hotline、Email、WhatsApp 只弹提示，不会真的拨打、复制或打开；正式 App 的号码、邮箱和营业时间来自 M2。',
      'Demo: Hotline, Email and WhatsApp only show a toast; nothing is called, copied or opened. In the real app the numbers, email and hours come from M2.'),
    email: ask('联系页的邮箱 help@pococash.ph、热线和 WhatsApp 都是占位。PocoCash 的正式联系方式是什么？',
      'Contact us shows help@pococash.ph, a hotline and WhatsApp, all placeholders. What are PocoCash’s real contact details?'),
    face: dev('人脸核验和申请里的自拍是同一个相机（FaceCheck）：拍 → 确认（Take again / Next）→ 检查中 → 通过或失败。演示等 1.5 秒；正式 App 把自拍和活体上传给 N2，按它的结果走。',
      'The face check is the same camera as the application selfie (FaceCheck): take → review (Take again / Next) → checking → pass or fail. The demo waits 1.5 s; the real app uploads the selfie and liveness to N2 and follows its result.'),
    faceFail: dev('演示：Tune → Selfie check: Fails first 只让本次打开 App 后的第一次核验失败（计数在页面之间共用），之后都通过。',
      'Demo: Tune → Selfie check: Fails first fails only the first check since the app was opened (the count is shared between visits); every later one passes.'),
    newCode: dev('新号码格式不对时提示 "Enter your 10-digit mobile number, starting with 9."；和旧号码一样时提示 "This is your previous number. Enter the new one."（N3 SAME_AS_OLD）。演示自动输入验证码 427815（?auto=0 时不会）。',
      'A badly formed new number: "Enter your 10-digit mobile number, starting with 9."; the same as the old one: "This is your previous number. Enter the new one." (N3 SAME_AS_OLD). The demo types the code 427815 by itself (not with ?auto=0).'),
    inUse: ask('N3 还有 IN_USE（新号码已被别的账户使用），N1 有 NO_MATCH（旧号码对不上），演示都没有画出来。这两种情况页面怎么说？',
      'N3 can also return IN_USE (the new number belongs to another account) and N1 NO_MATCH (the old number doesn’t match); the demo draws neither. What do the pages say then?'),
    faqPhone: ask('帮助文章 "How do I change my phone number?" 说 "用旧号码确认，没有旧号码时用自拍"，但流程总是要自拍、从不给旧号码发验证码。哪个对？',
      'The help article "How do I change my phone number?" says you confirm "with your old number, or with a selfie if you no longer have it", but the flow always asks for a selfie and never texts the old number. Which is right?')
  };

  scenarios.push(
    { id: 'inbox-messages', group: 'account',
      title: t('看消息，按消息去下一步', 'Read the inbox and act on a message'),
      who: t('登录了、有借款在还的用户（消息打开）', 'A logged-in user with a loan being paid (messages on)'),
      goal: t('看新消息，按消息里的按钮去该去的地方', 'Read new messages and follow a message’s button'),
      na: [{ exception: 'declined', why: t('看消息和标为已读不需要任何批准，不会被拒。', 'Reading messages and marking them read needs no approval, so nothing can be declined.') }],
      steps: [
        { id: 'home', page: 'home', state: 'Paying', cost: { inputs: 0 },
          notes: [dev('站内信还没有做（负责人 2026-12-23）：页面保留，默认关，App 里没有任何入口；Tune → Messages: On 时我的页才多一行 "Messages"（APP.hasMessages）。', 'Messages aren’t built yet (owner, 2026-12-23): kept, off by default, nothing in the app opens them; only with Tune → Messages: On does Account get a "Messages" row (APP.hasMessages).')] },
        { id: 'acc', page: 'account', state: 'Logged in', cost: { inputs: 0 }, action: tab('Account') },
        { id: 'acc-slow', page: 'account', state: 'Loading', from: 'home', exception: 'timeout', cost: { inputs: 0 },
          action: t('点底部 "Account" 标签（网络慢）', 'Tap the "Account" tab (slow network)'),
          notes: [NC.skel, dev('我的页加载中：黑顶的打码手机号和 "Where we send your loan" 的账户是灰条；其余都是真的。',
            'Account loading: the masked number on the black top and the account under "Where we send your loan" are bars; the rest is real.'), NC.noEnd] },
        { id: 'inbox', page: 'inbox', state: 'Unread', from: 'acc', cost: { inputs: 0 },
          action: tap('Messages', '（白卡里的一行，右边写着未读条数）', ' (a row in the sheet, with the unread count on the right)'),
          notes: [dev('Unread / Read 两个标签固定在导航栏下，只有消息列表回弹（负责人 2026-11-20）。消息由 K1 / K2 给；演示在手机上用借款数字拼出两条示例（Tune → Inbox）。',
            'The Unread / Read tabs stay still under the bar; only the list bounces (owner, 2026-11-20). Messages come from K1 / K2; the demo builds two samples on the phone from the loan’s numbers (Tune → Inbox).')] },
        { id: 'approved', page: 'message', state: 'With action', cost: { inputs: 0 },
          action: tap('Your loan is approved', '（打开就算已读）', ' (opening it marks it read)'),
          notes: [dev('"View loan" 去哪里：有在还的借款 → 还款页；没有借款 → 首页（借款记录关着时）。借款审核中时还没有这条消息；放款失败时没有这个按钮：状态都在首页，没有单独的页面（负责人 2026-12-28）。正式 App 由 K2 的 action.target 决定。',
            'Where "View loan" goes: a loan being paid → the Pay tab; no loan → Home (with loan history off). While a loan is in review this message isn’t there yet; when its transfer failed there is no button: Home says it all, there is no page about it (owner, 2026-12-28). In the real app K2’s action.target decides.')] },
        { id: 'view', page: 'repay', state: 'Paying', cost: { inputs: 0 }, action: tap('View loan', '（有在还的借款：进入还款页）', ' (a loan being paid: the Pay tab)') },
        { id: 'view-none', page: 'home', state: 'Can borrow · no loan', from: 'approved', cost: { inputs: 0 },
          action: tap('View loan', '（没有借款：直接回首页）', ' (no loan: straight back to Home)'),
          notes: [dev('演示里每个消息中心都有 "Your loan is approved"，没有借款也有，所以会走到这里；正式消息来自服务端。', 'In the demo every inbox has "Your loan is approved", even with no loan, so this happens; real messages come from the server.'),
            ask('借款已经还清或取消后，旧消息的 "View loan" 应该打开什么？', 'Once that loan is paid off or cancelled, what should an old message’s "View loan" open?')] },
        { id: 'due', page: 'message', state: 'No action', from: 'inbox', cost: { inputs: 0 }, action: tap('Payment due in 3 days'),
          notes: [opp(2, '提醒说 "You can pay from the Pay tab."，但页面底部没有按钮，用户要自己返回再找还款页。K2 已支持 "Pay now"（target pay），可以加上。',
            'The reminder says "You can pay from the Pay tab." but has no button, so the user goes back and finds the tab themselves. K2 already allows "Pay now" (target pay); add it.')] },
        { id: 'od', page: 'message', state: 'Overdue · borrowing paused', from: 'inbox', cost: { inputs: 0 }, action: t('有逾期时，点 "Your loan is approved"', 'With an overdue payment, tap "Your loan is approved"'),
          notes: [dev('逾期且暂停借款时，这条消息底部加一行红字（"You have an overdue payment, so borrowing is paused. Pay … to borrow again."），按钮从 "View loan" 换成 "Pay now"。', 'While overdue and paused, the message ends with a red line ("You have an overdue payment, so borrowing is paused. Pay … to borrow again.") and its button turns from "View loan" into "Pay now".'),
            pain(2, '逾期的提醒只挂在几周前那条 "Your loan is approved" 消息里；收件箱没有一条专门说逾期的消息，"Payment due in 3 days" 说的还是下一期。', 'The overdue warning only hangs off the weeks-old "Your loan is approved" message; no inbox message is about the overdue payment, and "Payment due in 3 days" is about the next one.')] },
        { id: 'od-pay', page: 'repay', state: 'Overdue', cost: { inputs: 0 }, action: tap('Pay now'),
          notes: [dev('消息里的 "Pay now" 打开还款页列表；首页的 "Pay now" 直接打开 Choose how to pay。', 'The message’s "Pay now" opens the Pay tab’s list; Home’s "Pay now" opens Choose how to pay directly.')] },
        { id: 'read', page: 'inbox', state: 'All read', from: 'inbox', cost: { inputs: 0 },
          action: tap('Mark all read', '（浮在列表上；提示 “All messages marked as read.”）', ' (floating over the list; “All messages marked as read.”)'),
          notes: [dev('全部已读后 Unread 标签显示 "You’re all caught up"，消息都在 Read 下（K4）。', 'With everything read, the Unread tab shows "You’re all caught up" and the messages are under Read (K4).')] },
        { id: 'inbox-slow', page: 'inbox', state: 'Loading', from: 'acc', exception: 'timeout', cost: { inputs: 0 },
          action: tap('Messages', '（网络慢）', ' (slow network)'),
          notes: [NC.skel, dev('消息中心加载中：标签是真的（还没有数字），消息卡片是骨架，没有 "Mark all read"。', 'Inbox loading: the tabs are real (no count yet), the message cards are skeletons, no "Mark all read".')] },
        { id: 'msg-slow', page: 'message', state: 'Loading', from: 'inbox', exception: 'timeout', cost: { inputs: 0 },
          action: t('点一条消息（网络慢）', 'Tap a message (slow network)'),
          notes: [dev('消息加载中：标题两条灰条，两段正文；底部按钮等消息说明是哪个再出现。', 'Message loading: the title as 2 bars, then 2 paragraphs; no bottom button until the message says which.')] },
        { id: 'empty', page: 'inbox', state: 'No messages', from: 'acc', exception: 'empty', cost: { inputs: 0 },
          action: tap('Messages', '（还没收到过消息的账号，不显示数字）', ' (an account with no messages yet; no number shown)'),
          notes: [dev('空状态："No messages yet"；Read 标签没有消息时是 "No read messages"。', 'Empty: "No messages yet"; the Read tab with nothing read says "No read messages".')] }] },

    { id: 'account-log-out', group: 'account',
      title: t('退出登录', 'Log out'),
      who: t('登录了的用户', 'A logged-in user'),
      goal: t('退出这个账号，之后还能找到帮助或重新登录', 'Log out, then still find help or log back in'),
      na: [{ exception: 'declined', why: t('退出登录不需要任何批准，不会被拒。', 'Logging out needs no approval, so nothing can be declined.') }],
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in', cost: { inputs: 0 } },
        { id: 'sheet', page: 'logout', cost: { inputs: 0 }, action: tap('Log out', '（页面最下面单独一段的那一行）', ' (the lone row at the end of the page)'),
          notes: [dev('我的页只放常用功能，看一次就够的信息页不单独占一行（负责人 2026-12-23）：Where we send your loan、Permissions、Language、Contact us、Help、About PocoCash，隔一条 band 是 Log out（没有箭头），再隔一条 band 是一排社媒标志、公司名和版本号。', 'Account holds only the functions people come back for; a page read once gets no row (owner, 2026-12-23): Where we send your loan, Permissions, Language, Contact us, Help, About PocoCash, a band, Log out (no chevron), a band, then one row of social logos with the company and version.')] },
        { id: 'out', page: 'account', state: 'Logged out', cost: { inputs: 0 },
          action: tap('Log out', '（留在我的页，提示 “You’re logged out.”）', ' (stays on Account, with “You’re logged out.”)'),
          notes: [dev('正式 App 调 A4 结束会话；演示只把用户换成未登录（Tune 里的借款状态不变）。', 'The real app sends A4 and ends the session; the demo only switches the user to logged out (the loan state in Tune stays).')] },
        { id: 'stay', page: 'account', state: 'Logged in', from: 'sheet', cost: { inputs: 0 }, action: tap('Cancel') },
        { id: 'login', page: 'login', from: 'out', cost: { inputs: 0 }, action: tap('Log in') },
        { id: 'help', page: 'contact', from: 'out', cost: { inputs: 0 },
          action: tap('Contact us', '（白卡里的一行）', ' (a row in the sheet)') },
        { id: 'home', page: 'home', state: 'Logged out', from: 'out', cost: { inputs: 0 }, action: tab('Home') },
        { id: 'guest-help', page: 'contact', cost: { inputs: 0 }, action: t('点首页右上角的耳机图标（"Contact us"）', 'Tap the headset at the top of Home ("Contact us")'),
          notes: [dev('首页右上角固定是客服（负责人 2026-12-23），未登录也在。', 'The top right of Home is always Contact us (owner, 2026-12-23), logged out too.')] }] },

    { id: 'help-find-answer', group: 'account',
      title: t('在帮助中心找答案', 'Find an answer in Help'),
      who: t('有疑问的用户', 'A user with a question'),
      goal: t('按主题找到帮助文章，没解决就联系客服', 'Find the help article by topic, or contact us if it doesn’t help'),
      na: [{ exception: 'declined', why: t('看帮助文章不需要任何批准，不会被拒。', 'Reading help needs no approval, so nothing can be declined.') }],
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in', cost: { inputs: 0 } },
        { id: 'faqs', page: 'faqs', state: 'Topics', cost: { inputs: 0 }, action: tap('Help'),
          notes: [dev('主题和文章来自 L1 / L2（公开，不用登录）；未登录时我的页也有 Help。', 'Topics and articles come from L1 / L2 (public, no login needed); Account has Help when logged out too.')] },
        { id: 'topic', page: 'help-topic', cost: { inputs: 0 }, action: t('在 "Explore all topics" 里点一个主题（例如 "Payments"）', 'Tap a topic under "Explore all topics" (e.g. "Payments")') },
        { id: 'article', page: 'faq', state: 'Default', cost: { inputs: 0 }, action: t('点一个问题（例如 "Can I pay early?"）', 'Tap a question (e.g. "Can I pay early?")'),
          notes: [dev('"Was this article helpful?" 的回答发给 L4，之后显示 "Thanks for your feedback."。', 'The answer to "Was this article helpful?" goes to L4, then "Thanks for your feedback." shows.')] },
        { id: 'related', page: 'faq', state: 'Default', cost: { inputs: 0 }, action: t('在 "Related articles" 里点另一篇（叠在这篇上面，返回回到这篇）', 'Tap another under "Related articles" (it opens on top; Back returns to this one)') },
        { id: 'nothelpful', page: 'faq', state: 'Not helpful', from: 'article', cost: { inputs: 1 }, action: t('在 "Was this article helpful?" 点 "No"', 'Tap "No" under "Was this article helpful?"') },
        { id: 'no', page: 'contact', from: 'nothelpful', cost: { inputs: 0 },
          action: t('在 "Was this article helpful?" 点 "No"，再点提示里的 "Contact us"', 'Tap "No" under "Was this article helpful?", then "Contact us" in the toast'),
          notes: [pain(1, '"Contact us" 只在一条 2.6 秒后消失的提示里；错过了，文章页上就没有别的联系入口，只能返回。', '"Contact us" is only in a toast that goes after 2.6 s; miss it and the article has no other way to contact us, only Back.')] },
        { id: 'notice', page: 'contact', from: 'faqs', cost: { inputs: 0 }, action: tap('Contact us', '（"Still need help?" 提示里）', ' (in the "Still need help?" notice)') },
        { id: 'limit', page: 'faq', state: 'Default', from: 'faqs', cost: { inputs: 0 }, action: t('进 "Borrowing"，点 "How to borrow more"', 'Open "Borrowing", tap "How to borrow more"') },
        { id: 'faqs-slow', page: 'faqs', state: 'Loading', from: 'acc', exception: 'timeout', cost: { inputs: 0 }, action: tap('Help', '（网络慢）', ' (slow network)'),
          notes: [NC.skel, dev('帮助中心加载中：标题、搜索框和 "Explore all topics" 是真的，主题行是骨架。', 'Help loading: the title, the search field and "Explore all topics" are real; the topic rows are skeletons.')] },
        { id: 'topic-slow', page: 'help-topic', state: 'Loading', from: 'topic', exception: 'timeout', cost: { inputs: 0 }, action: t('点一个主题（网络慢）', 'Tap a topic (slow network)') },
        { id: 'article-slow', page: 'faq', state: 'Loading', from: 'topic', exception: 'timeout', cost: { inputs: 0 }, action: t('点一个问题（网络慢）', 'Tap a question (slow network)'),
          notes: [dev('文章加载中："Was this article helpful?" 和相关文章等文章加载完再出现。', 'Article loading: "Was this article helpful?" and the related articles wait for the article.'), NC.noEnd] }] },

    { id: 'help-search', group: 'account',
      title: t('搜索帮助文章（含没有结果）', 'Search help articles (and find nothing)'),
      who: t('知道自己要问什么的用户', 'A user who knows what to ask'),
      goal: t('输入关键词直接找到文章，找不到就联系客服', 'Type a few words to find the article, or contact us when nothing matches'),
      na: [{ exception: 'declined', why: t('搜索帮助不需要任何批准，不会被拒。', 'Searching help needs no approval, so nothing can be declined.') }],
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in', cost: { inputs: 0 } },
        { id: 'faqs', page: 'faqs', state: 'Topics', cost: { inputs: 0 }, action: tap('Help') },
        { id: 'search', page: 'faqs', state: 'Search', cost: { inputs: 1 }, action: t('在 "Search help articles" 输入（例如 "pay early"）', 'Type in "Search help articles" (e.g. "pay early")'),
          notes: [dev('正式 App 边输入边搜（L3，防抖）；演示在手机上按标题、正文和主题名找包含这串字的文章。', 'The real app searches as the user types (L3, debounced); the demo looks for the words in titles, text and topic names on the phone.')] },
        { id: 'hit', page: 'faq', state: 'Default', cost: { inputs: 0 }, action: t('点一个结果', 'Tap a result') },
        { id: 'none', page: 'faqs', state: 'No results', from: 'faqs', exception: 'empty', cost: { inputs: 1 },
          action: t('输入没有匹配的词（例如 "refund fee"）', 'Type words that match nothing (e.g. "refund fee")'),
          notes: [dev('空状态："No matching articles"、"Try different words, or contact us and we’ll help."，按钮 "Contact us"。', 'Empty: "No matching articles", "Try different words, or contact us and we’ll help.", with a "Contact us" button.'),
            opp(1, '没有结果时只给 "Contact us"：可以同时列出常见问题或主题，用户不用重新想关键词。', 'With no results the only way on is "Contact us": showing popular articles or the topics too would save thinking of new words.')] },
        { id: 'contact', page: 'contact', cost: { inputs: 0 }, action: tap('Contact us', '（空状态里的按钮）', ' (the empty state’s button)') }] },

    { id: 'contact-and-chat', group: 'account',
      title: t('联系客服并在线聊天', 'Contact us and chat with the team'),
      who: t('需要人工帮助的用户', 'A user who needs a person to help'),
      goal: t('找到客服，在 App 里发消息问问题', 'Reach customer service and ask in the in-app chat'),
      na: [{ exception: 'declined', why: t('联系客服和发消息不需要任何批准，不会被拒。', 'Contacting us and sending a message need no approval, so nothing can be declined.') }],
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in', cost: { inputs: 0 } },
        { id: 'top', page: 'contact', cost: { inputs: 0 }, action: tap('Contact us', '（白卡里的一行）', ' (a row in the sheet)'),
          notes: [NC.contactDemo, NC.email] },
        { id: 'pay', page: 'repay', state: 'Paying', from: 'acc', cost: { inputs: 0 }, action: tab('Pay') },
        { id: 'pay-top', page: 'contact', cost: { inputs: 0 }, action: t('点还款页右上角耳机图标（"Contact us"）', 'Tap the headset at the top of Pay ("Contact us")') },
        { id: 'chat', page: 'chat', state: 'Default', from: 'top', cost: { inputs: 1 }, action: tap('Chat with us', '（写着 "Usually replies in a few minutes"）', ' ("Usually replies in a few minutes")'),
          notes: [dev('消息由 L5 给（开着时每 3–5 秒刷新或用 socket），发送用 L6；演示是一段示例对话，发出 1.2 秒后自动回复 "Someone from our team will reply here in a few minutes."。首页 "Questions about …" 提示（审核中、被拒）的 "Chat" 也进这里。',
            'Messages come from L5 (refreshed every 3–5 s while open, or a socket) and go out with L6; the demo shows a sample thread and answers 1.2 s after sending with "Someone from our team will reply here in a few minutes." Home’s "Questions about …" notice (review, declined) opens this too with "Chat".'),
            ask('客服只在 8 AM – 8 PM 在线，聊天页却总写 "Usually replies in a few minutes"。下班时间聊天页怎么说？', 'The team is there 8 AM – 8 PM, but the chat always says "Usually replies in a few minutes". What does it say out of hours?')] },
        { id: 'chat-slow', page: 'chat', state: 'Loading', from: 'top', exception: 'timeout', cost: { inputs: 0 }, action: tap('Chat with us', '（网络慢）', ' (slow network)'),
          notes: [NC.skel, dev('聊天加载中："Today" 那行是真的，5 个气泡是骨架，输入框在但不能用。', 'Chat loading: the "Today" line is real, 5 bubbles are blocks, the composer is there but off.'), NC.noEnd] },
        { id: 'sent', page: 'chat', state: 'Message sent', from: 'chat', cost: { inputs: 1 }, action: t('打字，点发送', 'Type a message, tap send'),
          notes: [dev('演示 1.2 秒后自动回一句；正式 App 用 L6 发送、L5 收回复。发送失败怎么显示还没设计。', 'The demo answers by itself after 1.2 s; the real app sends with L6 and reads replies through L5. What a message that fails to send looks like is still to design.')] }] },

    { id: 'help-logged-out', group: 'account',
      title: t('没登录时找帮助', 'Get help without logging in'),
      who: t('还没登录、登不进去或还没账户的人', 'Someone not logged in, who can’t log in or has no account yet'),
      goal: t('不登录也能看帮助、联系客服', 'Read help and reach customer service without logging in'),
      na: [{ exception: 'declined', why: t('看帮助和联系客服不需要任何批准，不会被拒。', 'Reading help and contacting us need no approval, so nothing can be declined.') }],
      steps: [
        { id: 'acc', page: 'account', state: 'Logged out', cost: { inputs: 0 },
          notes: [dev('未登录的我的页：黑顶是欢迎标题和 "Log in"；白卡里只有 Contact us、Help、About PocoCash 和最底部的社媒，没有收款账户和 Log out（负责人 2026-12-23）。',
            'Account logged out: the black top has the welcome title and "Log in"; the sheet has only Contact us, Help, About PocoCash and the foot (social), with no payout account or Log out (owner, 2026-12-23).')] },
        { id: 'faqs', page: 'faqs', state: 'Topics', cost: { inputs: 0 }, action: tap('Help') },
        { id: 'topic', page: 'help-topic', cost: { inputs: 0 }, action: t('点主题 "Your account"', 'Tap the topic "Your account"') },
        { id: 'article', page: 'faq', state: 'Default', cost: { inputs: 0 }, action: tap('How do I change my phone number?'), notes: [NC.faqPhone] },
        { id: 'contact', page: 'contact', from: 'acc', cost: { inputs: 0 }, action: tap('Contact us') },
        { id: 'chat', page: 'chat', state: 'Default', cost: { inputs: 1 }, action: tap('Chat with us'),
          notes: [ask('没登录也能进在线客服：客服怎么知道对方是谁、能不能谈借款？要先验证手机号吗？', 'The chat opens without logging in: how does the team know who they’re talking to, and can they discuss a loan? Should it ask for the number first?')] },
        { id: 'about', page: 'about', from: 'acc', cost: { inputs: 0 }, action: tap('About PocoCash') }] },

    { id: 'about-and-legal', group: 'account',
      title: t('关于 PocoCash、协议和注册信息', 'About PocoCash, the agreements and the registrations'),
      who: t('想看公司信息或协议的用户', 'A user who wants the company details or an agreement'),
      goal: t('看服务条款、隐私政策、借款协议和披露，SEC 与 BIR 注册信息', 'Read the terms, privacy policy, loan agreement and disclosure, and the SEC and BIR registration'),
      na: [{ exception: 'empty', why: t('这条路上都是固定的文件和信息页，没有可能为空的列表。', 'Every page on this path is a fixed document or details page; there is no list that could be empty.') },
        { exception: 'declined', why: t('看文件不需要任何批准，不会被拒。', 'Reading documents needs no approval, so nothing can be declined.') }],
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in', cost: { inputs: 0 } },
        { id: 'about', page: 'about', cost: { inputs: 0 }, action: tap('About PocoCash', '（Help 下面）', ' (under Help)'),
          notes: [dev('SEC、BIR 和协议只在 About 页，不直接放在我的页（负责人 2026-12-23）；社媒在我的页最底部。', 'SEC, BIR and the documents are only on About, not on Account itself (owner, 2026-12-23); the social accounts are at Account’s foot.'),
            opp(1, '这里有借款协议，却没有借款披露（Loan Disclosure Statement），只能在下单页的勾选框里打开。', 'It lists the Loan Agreement but not the Loan Disclosure Statement, which only opens from the order page’s tick box.')] },
        { id: 'terms', page: 'legal', state: 'Terms', cost: { inputs: 0 }, action: tap('Terms of Service'),
          notes: [dev('文件全文和 "Last updated" 来自 M1；演示是几段示例。登录页勾选框里的两个链接也打开服务条款和隐私政策。', 'The full text and "Last updated" come from M1; the demo shows a few sample sections. The two links in log in’s tick box open the terms and the privacy policy too.')] },
        { id: 'privacy', page: 'legal', state: 'Privacy', from: 'about', cost: { inputs: 0 }, action: tap('Privacy & Data Collection Policy') },
        { id: 'agreement', page: 'legal', state: 'Loan Agreement', from: 'about', cost: { inputs: 0 }, action: tap('Loan Agreement') },
        { id: 'sec', page: 'sec', from: 'about', cost: { inputs: 0 }, action: tap('SEC registration'),
          notes: [dev('点号码旁的复制提示 "Registration number copied."；"Check on the SEC website" 在新标签页打开 SEC 官网的贷款公司名单。', 'Copying a number says "Registration number copied."; "Check on the SEC website" opens the SEC’s list of lending companies in a new tab.'),
            ask('BIR 页不再显示 TIN（负责人给的 BIR 资料里没有）。上线前请确认是否必须展示 TIN。（公司名、SEC 注册号、证书号、总部地址、RSN 和 BIR 图片都已是真的，负责人 2026-12-23。）',
              'BIR no longer shows a TIN (it isn’t in the BIR details from the owner). Does it have to be shown before launch? (The company name, SEC number, certificate number, head office, RSN and BIR picture are real: owner, 2026-12-23.)')] },
        { id: 'bir', page: 'bir', from: 'about', cost: { inputs: 0 }, action: tap('BIR registration'),
          notes: [dev('BIR 图片是真的；"Open BIR website" 在新标签页打开图上二维码里的 BIR 验证链接。', 'The BIR picture is real; "Open BIR website" opens the BIR verification link in the picture’s QR code, in a new tab.')] },
        { id: 'bir-slow', page: 'bir', state: 'Loading', from: 'about', exception: 'timeout', cost: { inputs: 0 }, action: tap('BIR registration', '（网络慢）', ' (slow network)') },
        { id: 'legal-slow', page: 'legal', state: 'Loading', from: 'about', exception: 'timeout', cost: { inputs: 0 }, action: tap('Terms of Service', '（网络慢）', ' (slow network)'),
          notes: [NC.skel, dev('文件加载中："Last updated" 一行和 3 节标题加正文是骨架，文件名在导航栏里是真的。', 'Document loading: the "Last updated" line and 3 sections of heading and lines are skeletons; the title in the nav bar is real.')] },
        { id: 'home', page: 'home', state: 'Can borrow · no loan', from: 'acc', cost: { inputs: 0 }, action: tab('Home') },
        { id: 'borrow', page: 'borrow', state: 'Default', cost: { inputs: 0 }, action: tap('Apply') },
        { id: 'disclosure', page: 'legal', state: 'Disclosure', cost: { inputs: 0 }, action: t('点勾选框里的 "Loan Disclosure Statement" 链接', 'Tap the "Loan Disclosure Statement" link in the tick box') }] },

    { id: 'delete-account', group: 'account',
      title: t('注销账户（可以注销 / 不能注销）', 'Delete the account (allowed or not)'),
      who: t('不想再用 PocoCash 的用户', 'A user who no longer wants PocoCash'),
      goal: t('说明原因，验证身份后注销账户', 'Give a reason, confirm it’s them and delete the account'),
      na: [{ exception: 'empty', why: t('原因列表是固定的 6 项（I1），这条路上没有可能为空的列表。', 'The reasons are a fixed list of 6 (I1); nothing on this path is a list that could be empty.') }],
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in', cost: { inputs: 0 } },
        { id: 'manage', page: 'manage', state: 'Default', cost: { inputs: 0 }, action: tap('Manage account') },
        { id: 'manage-slow', page: 'manage', state: 'Loading', from: 'acc', exception: 'timeout', cost: { inputs: 0 }, action: tap('Manage account', '（网络慢）', ' (slow network)'),
          notes: [NC.skel, dev('账户管理加载中：两行的图标和文字是真的，只有打码的手机号是灰条。', 'Manage account loading: both rows’ icons and labels are real; only the masked number is a bar.')] },
        { id: 'why', page: 'delete-account', state: 'Reasons', from: 'manage', cost: { inputs: 0 },
          action: tap('Delete my account', '（写着 "Permanently remove your account and data"）', ' ("Permanently remove your account and data")'),
          notes: [dev('原因来自 I1，可以不选："Continue" 一直能点；"Tell us more (optional)" 随内容变高，最多 500 字。原因和说明随 O2 一起发出。', 'The reasons come from I1 and are optional: "Continue" always works; "Tell us more (optional)" takes up to 500 characters. Both go out with O2.')] },
        { id: 'confirm', page: 'delete-account', state: 'Confirm', cost: { inputs: 0 },
          action: t('选一个原因（可不选），点 "Continue"（没有借款、没有申请在审核）', 'Pick a reason (optional), tap "Continue" (no loan, no application in review)'),
          notes: [dev('"Continue" 先问 O1 能不能注销；演示看有没有借款、待放款或申请在审核。', '"Continue" asks O1 whether the account can be deleted; the demo checks for a loan, a loan being sent or an application in review.')] },
        { id: 'verify', page: 'delete-account', state: 'Verify', cost: { inputs: 1, wait: true }, action: tap('Delete account'),
          notes: [dev('打开时用 A1（purpose delete_account）发验证码；演示自己输入 814270（?auto=0 时不会）。', 'Opening it sends a code with A1 (purpose delete_account); the demo types 814270 by itself (not with ?auto=0).'),
            ask('"Resend code in 0:59" 在演示里不倒数，也没有 "Resend" 和 "Get the code another way"。注销的验证码要和登录一样能重发、换渠道吗？',
              '"Resend code in 0:59" doesn’t count down in the demo, and there is no "Resend" or "Get the code another way". Should the delete code offer resend and other channels like log in?')] },
        { id: 'gone', page: 'account-deleted', cost: { inputs: 0 },
          action: auto('6 位验证码输完后', 'once the 6 digits are in'),
          notes: [dev('正式 App 发 O2（原因、说明、验证码），返回 204 后结束会话。', 'The real app sends O2 (reason, note, code) and ends the session on 204.')] },
        { id: 'out', page: 'home', state: 'Logged out', cost: { inputs: 0 }, action: tap('Close') },
        { id: 'cancel', page: 'delete-account', state: 'Reasons', from: 'confirm', cost: { inputs: 0 }, action: tap('Cancel') },
        { id: 'stay', page: 'manage', state: 'Default', from: 'why', cost: { inputs: 0 }, action: tap('I changed my mind') },
        { id: 'blocked', page: 'delete-account', state: 'Can’t delete', from: 'why', exception: 'declined', cost: { inputs: 0 },
          action: tap('Continue', '（还有借款要还，或申请在审核中）', ' (with a loan to pay off or an application in review)'),
          notes: [dev('弹窗 "Unable to delete account"："You still have an application in progress or a loan to pay off. Finish these first, then try again."（O1 reason open_loan / application_in_progress）。',
            'Sheet "Unable to delete account": "You still have an application in progress or a loan to pay off. Finish these first, then try again." (O1 reason open_loan / application_in_progress).'),
            pain(2, '选完原因、写完说明、点了 "Continue" 才知道不能注销，弹窗也没说是哪一种原因、还差多少。', 'The user learns they can’t delete only after picking a reason, writing a note and tapping "Continue", and the sheet doesn’t say which case it is or what is left to pay.'),
            opp(2, '有借款或申请在审核时，在 Manage account 的 "Delete my account" 行就说明，并给出去还款的按钮。', 'With a loan or an application in review, say so on Manage account’s "Delete my account" row and offer a way to the Pay tab.')] },
        { id: 'back', page: 'delete-account', state: 'Reasons', cost: { inputs: 0 }, action: tap('I understand') }] },

    { id: 'change-payout', group: 'account',
      title: t('在我的页更换收款账户', 'Change where loans are sent, from Account'),
      who: t('申请过、想换收款账户的用户', 'A user who has applied and wants another account'),
      goal: t('不用下单就能换好收款账户', 'Change the account without placing an order'),
      na: [{ exception: 'empty', why: t('这条路上只有表单、弹窗和相机，没有可能为空的列表。', 'This path has only a form, a sheet and the camera; nothing could be empty.') }],
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in', cost: { inputs: 0 },
          notes: [dev('"Where we send your loan" 显示当前账户（负责人 2026-12-23）。有借款在审核时写 "Next loan: <账户>"，因为换账户只影响下一笔；账户失效时写 "Choose a new account"（红）。还没申请的人看不到这一行。', '"Where we send your loan" shows the account (owner, 2026-12-23). With a loan in review it says "Next loan: <account>", as a change is for the next one; an account that no longer works says "Choose a new account" (red). Someone who hasn’t applied doesn’t see the row.')] },
        { id: 'method', page: 'borrow-method', state: 'Form', cost: { inputs: 2 }, action: tap('Where we send your loan') },
        { id: 'check', page: 'borrow-method', state: 'Confirm account', cost: { inputs: 1 }, action: t('换一个账户，点 "Save"', 'Pick another account, tap "Save"') },
        { id: 'guide', page: 'method-selfie-guide', cost: { inputs: 1 }, action: tap('Confirm') },
        { id: 'take', page: 'method-selfie', state: 'Take', cost: { inputs: 0 }, action: tap('Open camera') },
        { id: 'changed', page: 'method-done', state: 'Changed', cost: { inputs: 0, wait: true }, action: auto('活体识别通过', 'the face check passes') },
        { id: 'done', page: 'account', state: 'Logged in', cost: { inputs: 0 }, action: tap('Done', '（回到我的页，这一行显示新账户）', ' (back on Account, the row shows the new account)') },
        { id: 'failed', page: 'account', state: 'Transfer failed', from: 'acc', exception: 'fail', cost: { inputs: 0 }, action: t('上一次放款失败时打开我的页', 'Open Account after a transfer failed'),
          notes: [dev('这一行变成红字 "Transfer failed. Change account"。从这里换账户和首页卡片一样会重新放款（fix：F3 之后发 F4）。', 'The row turns to a red "Transfer failed. Change account". A change from here also sends the loan again, as Home’s card does (fix: F4 after F3).')] },
        { id: 'fix', page: 'borrow-method', state: 'Form', cost: { inputs: 2 }, action: tap('Where we send your loan') }] },

    { id: 'app-permissions', group: 'account',
      title: t('查看通知和定位权限', 'Check the notification and location permissions'),
      who: t('登录了的用户', 'A logged-in user'),
      goal: t('看到两个权限开没开；没开的，去手机系统设置打开', 'See whether both permissions are on, and turn on a missing one in the phone’s settings'),
      na: [{ exception: 'empty', why: t('开关固定两个，没有可能为空的列表。', 'There are always two switches; no list could be empty.') },
        { exception: 'declined', why: t('看权限不需要任何批准，不会被拒。', 'Looking at permissions needs no approval, so nothing can be declined.') }],
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in', cost: { inputs: 0 } },
        { id: 'on', page: 'app-permissions', state: 'Both on', cost: { inputs: 0 }, action: tap('Permissions'),
          notes: [dev('通知只有一个开关，不分还款和营销；两个开关只显示手机系统的权限（T3），开着时锁住，App 里不能关（负责人 2026-12-23）。', 'One switch for all notifications, not split into payments and offers. Both switches only show the phone’s permission (T3); when on they are locked and can’t be turned off in the app (owner, 2026-12-23).')] },
        { id: 'acc-off', page: 'account', state: 'Permission off', cost: { inputs: 0 },
          action: t('手机系统里关掉了 PocoCash 的通知或定位', 'PocoCash’s notifications or location are off in the phone’s settings') },
        { id: 'push-off', page: 'app-permissions', state: 'Notifications off', cost: { inputs: 0 }, action: tap('Permissions'),
          notes: [dev('点关着的开关用 T4 打开系统设置（从没问过就先弹系统授权）；回到 App 再读一次 T3。', 'Tapping a switch that is off opens the phone’s settings with T4 (never asked before: the system prompt first); back in the app, read T3 again.'),
            ask('用户在系统里关掉通知后，逾期这类重要消息还发短信吗？', 'When the person blocks notifications on the phone, do must-reach messages such as an overdue payment still go out by SMS?')] },
        { id: 'loc-off', page: 'app-permissions', state: 'Location off', from: 'acc-off', cost: { inputs: 0 }, action: tap('Permissions') }] },

    { id: 'change-language', group: 'account',
      title: t('切换语言', 'Change the language'),
      who: t('想用 Taglish 或换回英文的人，没登录也可以', 'Someone who wants Taglish, or English again; also when logged out'),
      goal: t('整个 App 马上换成另一种语言', 'The whole app in the other language, at once'),
      na: [{ exception: 'empty', why: t('语言固定两种，没有可能为空的列表。', 'There are always two languages; no list could be empty.') },
        { exception: 'declined', why: t('换语言不需要任何批准，不会被拒。', 'Changing the language needs no approval, so nothing can be declined.') }],
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in', cost: { inputs: 0 } },
        { id: 'en', page: 'app-language', state: 'English', cost: { inputs: 0 }, action: tap('Language') },
        { id: 'tl', page: 'app-language', state: 'Taglish', cost: { inputs: 1 }, action: tap('Taglish'),
          notes: [dev('点了马上生效，不用保存，存在手机里，并随 A6 告诉服务器。没有译文的文案显示英文；协议类文件等法务给译文（负责人 2026-12-23）。日期、金额、银行和钱包名两种语言一样。',
            'It applies at once with nothing to save, is kept on the phone and goes to the server with A6. A text with no translation shows in English; the legal documents wait for Legal (owner, 2026-12-23). Dates, amounts and the names of banks and e-wallets are the same in both.')] }] },

    { id: 'change-phone', group: 'account',
      title: t('更换手机号（人脸核验通过 / 失败）', 'Change the phone number (face check passes or fails)'),
      who: t('换了手机号、还能登录的用户', 'A user with a new number who can still log in'),
      goal: t('用自拍证明是本人，把账户换到新号码上', 'Prove it’s them with a selfie and move the account to the new number'),
      na: [{ exception: 'empty', why: t('这条路上只有输入框和相机，没有列表。', 'This path has only fields and the camera; there is no list.') }],
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in', cost: { inputs: 0 } },
        { id: 'manage', page: 'manage', state: 'Default', cost: { inputs: 0 }, action: t('点黑顶的手机号（"Manage account"）', 'Tap the number on the black top ("Manage account")') },
        { id: 'old', page: 'phone-old', cost: { inputs: 1 }, action: tap('Change phone number', '（下面显示当前号码）', ' (showing the current number)'),
          notes: [dev('演示预填了 917 123 6789；格式不对时提示 "Enter your 10-digit mobile number, starting with 9."。"Next" 发 N1 核对旧号码。', 'The demo fills in 917 123 6789; a badly formed number: "Enter your 10-digit mobile number, starting with 9." "Next" checks the old number with N1.'),
            pain(1, '已经登录了，App 知道当前号码，却还要用户再输入 "Your previous phone number"。', 'The user is logged in and the app knows the number, yet it asks them to type "Your previous phone number".'), NC.inUse] },
        { id: 'selfie', page: 'phone-selfie', from: 'old', cost: { inputs: 0 }, action: tap('Next'),
          notes: [NC.faqPhone] },
        { id: 'take', page: 'phone-face', state: 'Take', cost: { inputs: 1 }, action: tap('Next'), notes: [NC.face] },
        { id: 'review', page: 'phone-face', state: 'Review', cost: { inputs: 0 }, action: t('点快门（"Take photo"）', 'Tap the shutter ("Take photo")') },
        { id: 'retake', page: 'phone-face', state: 'Take', from: 'review', cost: { inputs: 1 }, action: tap('Take again') },
        { id: 'checking', page: 'phone-face', state: 'Checking', from: 'review', cost: { inputs: 0, wait: true }, action: tap('Next'),
          notes: [dev('检查中两个按钮都不能点，提示 "Checking your photo…"。', 'While checking both buttons are off: "Checking your photo…".')] },
        { id: 'new', page: 'phone-new', state: 'Enter', cost: { inputs: 1 }, action: auto('核验通过后进入新号码页', 'the new number page once the check passes') },
        { id: 'code', page: 'phone-new', state: 'Code', cost: { inputs: 1, wait: true }, action: tap('Send code'), notes: [NC.newCode] },
        { id: 'updated', page: 'phone-done', cost: { inputs: 0 }, action: auto('验证码输完 0.5 秒后', 'half a second after the code') },
        { id: 'done', page: 'manage', state: 'Default', cost: { inputs: 0 }, action: tap('Done'),
          notes: [dev('N4 确认验证码并返回新的打码号码，Manage account 显示它。', 'N4 confirms the code and returns the new masked number, which Manage account shows.')] },
        { id: 'other', page: 'phone-new', state: 'Enter', from: 'code', cost: { inputs: 1 }, action: t('号码填错了：点左上角返回箭头', 'Wrong number: tap the back arrow at the top') },
        { id: 'failed', page: 'phone-face', state: 'Failed', from: 'checking', exception: 'fail', cost: { inputs: 1 },
          action: t('核验没通过（Tune → Selfie check: Fails first）', 'The check fails (Tune → Selfie check: Fails first)'),
          notes: [dev('红色椭圆和提示 "We couldn’t confirm it’s you. Try again in good light, without glasses or a mask."，下面还是快门。', 'A red oval and "We couldn’t confirm it’s you. Try again in good light, without glasses or a mask.", with the shutter below.'), NC.faceFail,
            pain(2, '失败页只有快门：一直通不过的人没有求助入口，也不知道还能试几次。', 'The failed screen offers only the shutter: someone who keeps failing has no way to get help and doesn’t know how many tries are left.'),
            ask('人脸核验最多试几次？用完后怎么办（锁定多久、转人工）？', 'How many face check tries are allowed, and what happens after the last one (locked for how long, hand-off to a person)?')] },
        { id: 'again', page: 'phone-face', state: 'Review', cost: { inputs: 0 }, action: t('再点快门重拍', 'Tap the shutter to take it again') },
        { id: 'recheck', page: 'phone-face', state: 'Checking', cost: { inputs: 0, wait: true }, action: tap('Next', '（这次通过，进入新号码页，同上）', ' (this time it passes and the new number page follows, as above)') },
        { id: 'old-bad', page: 'phone-old', state: 'Number not valid', from: 'old', exception: 'fail', cost: { inputs: 1 }, action: t('旧号码没填对，点 "Next"', 'Type an old number that isn’t valid, tap "Next"') },
        { id: 'same', page: 'phone-new', state: 'Same number', from: 'new', exception: 'fail', cost: { inputs: 1 }, action: t('新号码填成旧号码，点 "Send code"', 'Type the old number as the new one, tap "Send code"') }] },

    { id: 'change-phone-from-login', group: 'account',
      title: t('旧号码用不了时从登录页换号', 'Change the number from log in, without the old one'),
      who: t('旧手机号已经不用了、登录不了的用户', 'A user who no longer has the old number and can’t log in'),
      goal: t('不用旧号码的验证码，用自拍换到新号码，再登录', 'Move the account to the new number with a selfie instead of a code to the old one, then log in'),
      na: [{ exception: 'empty', why: t('这条路上只有输入框和相机，没有列表。', 'This path has only fields and the camera; there is no list.') }],
      steps: [
        { id: 'login', page: 'login', cost: { inputs: 0 } },
        { id: 'old', page: 'phone-old', cost: { inputs: 1 }, action: tap('No longer have access to your number?'),
          notes: [dev('负责人 2026-11-20：这个带下划线的链接打开换号流程（旧号码 → 自拍 → 人脸核验 → 新号码和验证码），结束后回到登录页并填好新号码。API.md 的登录行还写着它去联系客服。',
            'Owner, 2026-11-20: this underlined link opens the change-number flow (old number → selfie → face check → new number and code) and ends back on log in with the new number filled in. API.md’s log in row still says it goes to Contact us.'), NC.inUse] },
        { id: 'selfie', page: 'phone-selfie', cost: { inputs: 0 }, action: tap('Next') },
        { id: 'take', page: 'phone-face', state: 'Take', cost: { inputs: 1 }, action: tap('Next'), notes: [NC.face] },
        { id: 'review', page: 'phone-face', state: 'Review', cost: { inputs: 0 }, action: t('点快门（"Take photo"）', 'Tap the shutter ("Take photo")') },
        { id: 'checking', page: 'phone-face', state: 'Checking', cost: { inputs: 0, wait: true }, action: tap('Next') },
        { id: 'new', page: 'phone-new', state: 'Enter', cost: { inputs: 1 }, action: auto('核验通过后进入新号码页', 'the new number page once the check passes') },
        { id: 'code', page: 'phone-new', state: 'Code', cost: { inputs: 1, wait: true }, action: tap('Send code'), notes: [NC.newCode] },
        { id: 'updated', page: 'phone-done', cost: { inputs: 0 }, action: auto('验证码输完 0.5 秒后', 'half a second after the code') },
        { id: 'back', page: 'login', cost: { inputs: 0 }, action: tap('Done', '（回到登录页，新号码已填好）', ' (Log in with the new number filled in)'),
          notes: [opp(1, '刚用新号码收过验证码，又要在登录页再收一次。换号成功后可以直接登录。', 'The user has just confirmed a code on the new number and must get another one to log in; a successful change could log them straight in.')] },
        { id: 'failed', page: 'phone-face', state: 'Failed', from: 'checking', exception: 'fail', cost: { inputs: 1 },
          action: t('核验没通过（Tune → Selfie check: Fails first）', 'The check fails (Tune → Selfie check: Fails first)'), notes: [NC.faceFail] }] },

    { id: 'rate-app', group: 'account',
      title: t('借款后给 App 评分', 'Rate the app after a loan request'),
      who: t('刚交了借款申请的用户', 'A user who has just sent a loan request'),
      goal: t('说说用得怎么样：满意就去 Google Play 评分，不满意就联系客服', 'Say how it went: rate on Google Play if happy, contact us if not'),
      na: [{ exception: 'empty', why: t('评分的问题和弹窗只有固定的文字和两个按钮，没有列表。', 'The rating question and its sheets are fixed text and two buttons; there is no list.') },
        { exception: 'declined', why: t('评分不需要任何批准，不会被拒。', 'Rating needs no approval, so nothing can be declined.') }],
      steps: [
        { id: 'done', page: 'borrow-done', cost: { inputs: 0 },
          notes: [dev('问题直接在提交成功页上："Enjoying PocoCash?" Yes / No（负责人 2026-12-23，以前是回首页后弹出的弹窗）。选了以后原位变成 "Thanks for your feedback."，页面不动。演示每次都问；正式 App 只在 P1 rating.askAfterBorrow 打开时显示。', 'The question sits on the loan request’s feedback page: "Enjoying PocoCash?" Yes / No (owner 2026-12-23; it used to be a sheet over Home). Once answered it says "Thanks for your feedback." in the same place. The demo always asks; the real app only when P1 rating.askAfterBorrow is on.'),
            ask('Google Play 的应用内评分指南要求评分前不要先问 "你喜欢这个 App 吗？" 这类问题；先问 "Enjoying PocoCash?"、只把满意的人送去 Google Play，需要对照政策确认。',
              'Google Play’s in-app review guidance says not to ask questions like "Do you like the app?" before the rating prompt; asking "Enjoying PocoCash?" first and sending only happy users to Google Play needs checking against the policy.'),
            opp(1, '刚交申请、钱还没到时问 "how it went" 偏早；放款到账或第一次按时还款后再问，评价更准。', 'Asking "how it went" right after the request, before the money arrives, is early; asking after the payout or the first on-time payment would get a truer answer.')] },
        { id: 'good', page: 'rating', state: 'Good', cost: { inputs: 0 }, action: tap('Yes') },
        { id: 'play', page: 'borrow-done', cost: { inputs: 0 }, action: tap('Rate on Google Play', '（演示提示 “This opens Google Play.”）', ' (the demo says “This opens Google Play.”)'),
          notes: [dev('正式 App 打开 P1 rating.storeUrl（或系统的应用内评分）。', 'The real app opens P1 rating.storeUrl (or the in-app review).')] },
        { id: 'home', page: 'home', state: 'Loan in review', cost: { inputs: 0 }, action: auto('评分弹窗关掉后重新数 5 秒，自动回首页，借款审核中；点 "Done (5s)" 马上回', 'once the rating pop-up is closed it counts 5 seconds again, then Home, with the loan in review; "Done (5s)" goes at once') },
        { id: 'later', page: 'borrow-done', from: 'good', cost: { inputs: 0 }, action: tap('Not now') },
        { id: 'bad', page: 'rating', state: 'Bad', from: 'done', cost: { inputs: 0 }, action: tap('No') },
        { id: 'contact', page: 'contact', cost: { inputs: 0 }, action: tap('Contact us'), notes: [NC.contactDemo] },
        { id: 'bad-later', page: 'borrow-done', from: 'bad', cost: { inputs: 0 }, action: tap('Not now') }] });

  /* page states no user can reach on their own. system-error and system-offline are drawn as exception steps elsewhere (the real app shows
     them on a failed call / no connection; the demo only opens them from the address) */
  unreachable.push(
    { page: 'system-missing', why: t('占位页：只在页面栈里出现一个不存在的页面名时显示（app.js 的 Missing），或借款记录找不到那笔借款时（借款记录默认关着，id 都来自同一份数据）。App 里每个打开页面的地方都指向已有的页面，所以用户走不到。API.md 把它和 P1 minVersion 的 "更新 App" 联系在一起，但 App 不检查版本。',
      'Placeholder: shows only when the page stack names a page that doesn’t exist (Missing in app.js), or when a loan record can’t find its loan (loan history is off by default and its ids come from the same data). Every way to open a page in the app points to a real one, so no user gets here. API.md ties it to P1 minVersion ("update the app"), but the app never checks the version.') });


  /* ======== part: z-answers.js ======== */
  /* ================= Offline and errors on any page, and where each exception is drawn (runs last, over every scenario above) ================= */
  scenarios.push(
    { id: 'any-page-no-connection', group: 'any',
      title: t('任何页面断网或读取失败', 'Any page: offline, or it can’t be read'),
      who: t('网络不好、正在用 App 的人', 'Anyone using the app with a poor connection'),
      goal: t('知道是网络的问题，恢复后接着用', 'Know it is the connection, and carry on once it is back'),
      na: [
        { exception: 'empty', why: t('没读到和「没有内容」是两回事：读取失败不能显示成空状态。', 'Not being able to read is not the same as having nothing: a failed read never shows an empty state.') },
        { exception: 'declined', why: t('这里只是读取数据，没有审批。', 'This only reads data; nothing is approved.') }],
      steps: [
        { id: 'page', page: 'home', state: 'Can borrow · no loan', cost: { inputs: 0 } },
        { id: 'loading', page: 'repay', state: 'Loading', exception: 'timeout', cost: { inputs: 0, wait: true }, action: t('打开任何一个要读数据的页面（例：底部 "Pay" 标签），网很慢', 'Open any page that reads data (here the "Pay" tab) on a slow connection'),
          notes: [dev('有数据要读的页面都先显示自己的骨架；各页的骨架在 Pages 里的「加载中」。演示：Tune → Network → Slow / Stuck loading。', 'Every page that reads data shows its own skeleton first; each one is the page’s “Loading” state in Pages. Demo: Tune → Network → Slow / Stuck loading.')] },
        { id: 'error', page: 'system-error', exception: 'fail', cost: { inputs: 0 }, action: auto('服务器出错，没读到', 'the server fails and nothing is read'),
          notes: [dev('只用于「读取」失败。提交失败（Next、Submit、Pay …）要留在原页保留填写内容，那些画面大多还没设计：运行 node tools/check-scenarios.mjs --gaps 可以列出。', 'Only for reads that fail. When sending fails (Next, Submit, Pay …) the person stays on the page with their answers kept; most of those are still to design: node tools/check-scenarios.mjs --gaps lists them.')] },
        { id: 'offline', page: 'system-offline', from: 'page', exception: 'offline', cost: { inputs: 0 }, action: t('手机断网后打开一个页面', 'Open a page with the phone offline'),
          notes: [dev('演示里只能用地址打开（?page=system-offline）；正式 App 看手机的连接状态。', 'In the demo it only opens from the address (?page=system-offline); the real app watches the phone’s connection.')] },
        { id: 'back', page: 'home', state: 'Can borrow · no loan', cost: { inputs: 0 }, action: tap('Try again', '（网络恢复后）', ' (once the connection is back)') }] });

  (function () {
    var BY = {}; scenarios.forEach(function (s) { BY[s.id] = s; });
    /* drawn once, in another scenario: scenario id → { exception: the scenario that draws it } */
    var READ = 'any-page-no-connection', PAYFAIL = 'payment-not-through', REVIEW = 'pc-wait-for-review';
    var SEEN = {
      'pc-first-open-log-in': { timeout: 'pc-open-app-new-user' },
      'pc-open-app-new-user': { fail: READ },
      'pc-apply-for-limit': { declined: REVIEW },
      'pc-apply-passport': { fail: 'pc-apply-id-problems', declined: REVIEW },
      'pc-apply-id-problems': { declined: REVIEW },
      'pc-apply-selfie': { declined: REVIEW },
      'pc-reapply': { fail: 'pc-apply-id-problems', declined: REVIEW },
      'pc-wait-for-review': { fail: READ },
      'borrow-first': { fail: 'borrow-wrong-code', timeout: 'borrow-amount-term' },
      'cannot-borrow-yet': { fail: READ, timeout: 'pay-next' },
      'transfer-failed': { empty: 'borrow-change-method' },
      'payout-not-supported': { empty: 'borrow-change-method' },
      'not-approved': { fail: READ },
      'limit-expired': { fail: 'pc-apply-id-problems', timeout: REVIEW, declined: REVIEW },
      'pay-next': { fail: PAYFAIL, empty: 'pay-off-loan' },
      'pay-other-ways': { fail: PAYFAIL },
      'pay-off-loan': { fail: PAYFAIL, timeout: PAYFAIL },
      'pay-overdue': { fail: PAYFAIL, timeout: PAYFAIL, empty: 'pay-off-loan' },
      'pay-calendar': { fail: READ, timeout: 'pay-next' },
      'payment-not-through': { empty: 'pay-off-loan' },
      'pay-logged-out': { fail: 'pc-log-in-wrong-code' },
      'browse-history': { fail: READ, empty: 'history-empty' },
      'history-in-review': { fail: READ, empty: 'history-empty', timeout: 'browse-history', declined: 'browse-history' },
      'history-empty': { fail: READ, timeout: 'browse-history' },
      'inbox-messages': { fail: READ },
      'help-find-answer': { fail: READ, empty: 'help-search' },
      'help-search': { fail: READ, timeout: 'help-find-answer' },
      'help-logged-out': { fail: READ, empty: 'help-search', timeout: 'help-find-answer' },
      'about-and-legal': { fail: READ }
    };
    scenarios.forEach(function (s) {   /* being offline looks the same everywhere */
      if (s.id !== READ && !s.steps.some(function (x) { return x.exception === 'offline'; })) (SEEN[s.id] = SEEN[s.id] || {}).offline = READ;
    });
    Object.keys(SEEN).forEach(function (id) { Object.keys(SEEN[id]).forEach(function (x) {
      var o = BY[SEEN[id][x]];
      if (!BY[id] || !o || !o.steps.some(function (st) { return st.exception === x; })) throw new Error('z-answers.js: "' + SEEN[id][x] + '" does not draw "' + x + '" for "' + id + '"');
      (BY[id].na = BY[id].na || []).push({ exception: x, why: t('会发生，画面一样，画在「' + o.title.zh + '」里。', 'Can happen and looks the same: drawn in “' + o.title.en + '”.') });
    }); });

    /* cannot happen */
    var FIXED = t('这条路上没有从服务器读的列表，不会出现空状态。', 'Nothing on this path is a list read from the server, so there is no empty state.');
    var NOAPPROVAL = t('这里不提交需要批准的申请，不会被拒。', 'Nothing here is sent for approval, so nothing can be declined.');
    var LATER = t('这条场景停在审核结果之前。', 'This scenario ends before the review’s answer.');
    var NOREAD = t('这些页面不从服务器读数据，没有加载过程。', 'These pages read nothing from the server, so nothing loads.');
    var NA = {
      'pc-open-app-new-user': { empty: FIXED }, 'pc-apply-for-limit': { empty: FIXED }, 'pc-apply-step-1': { empty: FIXED },
      'pc-apply-passport': { empty: FIXED }, 'pc-reapply': { empty: FIXED }, 'pc-wait-for-review': { empty: FIXED },
      'borrow-sms-failed': { declined: LATER }, 'cannot-borrow-yet': { declined: NOAPPROVAL }, 'transfer-failed': { declined: NOAPPROVAL },
      'not-approved': { empty: t('没有可推荐的产品时，下面的网页整块收起，不占位（API.md）。', 'With no offers to show, the web page below folds away and leaves no gap (API.md).') },
      'limit-expired': { empty: FIXED },
      'pay-logged-out': { empty: t('没登录时这一页就是登录提示，不读还款列表。', 'Logged out, the page is the log in prompt; no payments are read.'), timeout: t('没登录时不读数据，没有加载。', 'Logged out nothing is read, so nothing loads.') },
      'return-loan': { empty: FIXED }, 'cancel-from-history': { empty: FIXED },
      'account-log-out': { empty: FIXED, timeout: NOREAD },
      'contact-and-chat': { empty: t('聊天总有一句客服的问候，不会是空的。', 'The chat always opens with a greeting, so it is never empty.') },
      'change-payout': { declined: NOAPPROVAL }, 'change-phone': { declined: NOAPPROVAL }, 'change-phone-from-login': { declined: NOAPPROVAL },
      'rate-app': { fail: t('评分只是可选的反馈（P3），发送失败也不打扰用户。', 'The rating is optional feedback (P3); a failed send never bothers the person.'), timeout: NOREAD }
    };
    Object.keys(NA).forEach(function (id) { Object.keys(NA[id]).forEach(function (x) {
      if (!BY[id]) throw new Error('z-answers.js: no scenario "' + id + '"');
      (BY[id].na = BY[id].na || []).push({ exception: x, why: NA[id][x] });
    }); });
  })();


  /* Dark (owner, 2026-12-18): not drawn as scenario steps — the Dark states stay in Pages to look at, and are listed here */
  [['home', 'Dark'], ['borrow', 'Dark'], ['repay', 'Dark'], ['pay-methods', 'Dark'], ['account', 'Dark']].forEach(function (d) {
    unreachable.push({ page: d[0], state: d[1], why: t('深色模式只是主题变体，不算场景步骤（负责人，2026-12-18）；同一状态的浅色版在场景里。',
      'Dark is a theme of the same state, not a step of its own (owner, 2026-12-18); the Light state is drawn in the scenarios.') });
  });

  /* words in quotes that the app does not say, on purpose: what it said before, a document's title, a rule of Google's, two texts read as one */
  var notWords = ['Enter details myself', 'Limit paused', 'Confirming', 'Use photo', 'The offers page', 'Do you like the app?', 'City, Province', 'Pay with GCash app', 'Apply again'];

  return { exceptions: exceptions, groups: groups, scenarios: scenarios, unreachable: unreachable, notWords: notWords };
})();
