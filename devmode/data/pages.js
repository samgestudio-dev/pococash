/* PocoCash Dev Mode — the app's pages: how each one is opened in the canvas, grouped like the Figma sections.
   q: Tune / URL settings for the app (added to BASE) · page: a screen opened by ?page= · tab: home | repay | account
   params: the page's params (?params=) · js: run in the app once it has started (opens a sheet, a state) · states: other states of the page.
   The component list, file, lines and Figma nodes of each page come from devmode/data/index.js (tools/devmode-index.py).
   Figma is not final (owner): add a page here when it is built, but no iteration is recorded for changes yet.
   A page, a sheet or a setting of the app that is missing here stops the merge (node tools/devmode-live.mjs --check). What is none on purpose is said in notPages and notStates. */
window.DM_PAGES = (function () {
  var BASE = 'tune=0&fast=1&user=approved&loan=none&theme=light&otp=ok&kyc=pass&selfie=pass&inbox=unread&net=normal&pay=ok&history=off&messages=off&lang=en';
  var A = 'user=approved&loan=active', O = 'user=approved&loan=overdue';
  function sheet(name, params) { return "APP.open('" + name + "'" + (params ? ', ' + JSON.stringify(params) : '') + ')'; }
  /* what a person types or taps to reach a state: run in the app, each part once the one before has been drawn */
  function type(sel, text, n) { return "var e=document.querySelectorAll('" + sel + "')[" + (n || 0) + "];Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'" + text + "');e.dispatchEvent(new Event('input',{bubbles:true}));"; }
  /* text: the button's English words, in any language on screen */
  function click(sel, text) { return "[].filter.call(document.querySelectorAll('" + sel + "'),function(e){return !e.disabled" + (text ? "&&CS_I18N.source(e.textContent)==='" + text + "'" : '') + "})[0].click();"; }
  /* an icon button by the start of its English label */
  function tap(label) { return "[].filter.call(document.querySelectorAll('[aria-label]'),function(e){return CS_I18N.source(e.getAttribute('aria-label')).indexOf('" + label + "')===0})[0].click();"; }
  function then() { return [].map.call(arguments, function (js, i) { return 'setTimeout(function(){' + js + '},' + (400 + i * 250) + ')'; }).join(';'); }
  function reward(n, title, then) { return "APP.reward({show:{step:" + n + ",of:5,from:'₱" + ((n - 1) * 500).toLocaleString('en-US') + "',to:'₱" + (n * 500).toLocaleString('en-US') + "',add:'+₱500',title:CS_I18N.tx('apply." + title + "'),note:CS_I18N.tx('apply.finalAmountAfterReview'),still:true" + (then ? ",then:{title:CS_I18N.tx('apply.yourApplication'),note:CS_I18N.tx('apply.wellLetYouKnowWithin'),button:CS_I18N.tx('common.done')}" : '') + "}})"; }
  var NEXT = click('.cs-page .cs-bottombar .cs-btn');
  var SECTIONS = [
    { id: 'start', name: '启动与登录', en: 'Start & log in', pages: [
      { id: 'login', name: '登录', en: 'Log in', q: 'user=guest', page: 'login', states: [
        { name: '默认', en: 'Default', q: 'user=guest' },
        { name: '号码不对', en: 'Number not valid', q: 'user=guest', js: then(type('.cs-page input[inputmode=numeric]', '12345'), NEXT) }] },
      { id: 'sending', name: '发送验证码', en: 'Sending code', q: 'user=guest', page: 'sending', note: '约 2 秒后进入输入验证码', noteEn: 'Moves on to the code after about 2 seconds' },
      { id: 'otp', name: '输入验证码', en: 'Verification code', q: 'user=guest', page: 'otp', states: [
        { name: '输入中', en: 'Typing', q: 'user=guest' },
        { name: '验证码错误', en: 'Wrong code', q: 'user=guest', params: { state: 'error' } },
        { name: '尝试过多', en: 'Too many tries', q: 'user=guest', params: { state: 'locked' } }] },
      { id: 'language', name: '选择语言', en: 'Choose a language', q: 'user=guest', page: 'language', note: '第一次打开 App 时，启动页之后就是这页，然后是权限说明', noteEn: 'The first time the app opens this comes right after the splash, then Permissions', states: [
        { name: 'English', en: 'English', q: 'user=guest' }, { name: 'Taglish', en: 'Taglish', q: 'user=guest&lang=tl' }] },
      { id: 'permission', name: '权限说明', en: 'Permissions', q: 'user=guest', page: 'permission', note: '第一次打开 App 时，选完语言就是这页，然后是登录', noteEn: 'The first time the app opens this comes right after choosing a language, then Log in' },
      { id: 'contact', name: '联系我们', en: 'Contact us', page: 'contact' }] },
    { id: 'home', name: '首页', en: 'Home', pages: [
      { id: 'home', name: '首页', en: 'Home', tab: 'home', states: [
        { name: '可以借款 · 未借款', en: 'Can borrow · no loan' },
        { name: '还款中', en: 'Paying', q: A },
        { name: '逾期', en: 'Overdue', q: O },
        { name: '放款中', en: 'Being sent', q: 'loan=sending' },
        { name: '重新放款中', en: 'Sending again', q: 'loan=resending' },
        { name: '放款失败', en: 'Transfer failed', q: 'loan=failed' },
        { name: '未登录', en: 'Logged out', q: 'user=guest' },
        { name: '新用户', en: 'New user', q: 'user=new' },
        { name: '申请审核中', en: 'Application in review', q: 'user=review' },
        { name: '申请未通过', en: 'Not approved', q: 'user=declined' },
        { name: '审批已过期', en: 'Approval expired', q: 'user=expired&loan=active' },
        { name: '深色', en: 'Dark', q: 'theme=dark' },
        { name: '加载中', en: 'Loading', q: A + '&net=hold' }] },
    ] },
    { id: 'borrow', name: '借款', en: 'Borrow', pages: [
      { id: 'borrow', name: '下单页', en: 'Borrow · order', page: 'borrow', states: [
        { name: '默认', en: 'Default' },
        { name: '加载中', en: 'Loading', q: 'net=hold' },
        { name: '收款账户停用', en: 'Account not supported', q: 'payout=unsupported' },
        { name: '未勾选协议', en: 'Agreement nudge', js: "APP.set({ order: Object.assign({}, APP.S.order, { nudge: true }) })" },
        { name: '深色', en: 'Dark', q: 'theme=dark' }] },
      { id: 'schedule', name: '还款计划', en: 'Payment schedule', kind: 'sheet', page: 'borrow', js: sheet('schedule', { amount: 10000 }), states: [
        { name: '3 期', en: '3 payments', js: sheet('schedule', { amount: 10000 }) },
        { name: '8 期', en: '8 payments', js: sheet('schedule', { amount: 10000, term: 2 }) }] },
      { id: 'amount', name: '修改金额', en: 'Change amount', kind: 'sheet', page: 'borrow', js: sheet('amount', { max: 40000 }), states: [
        { name: '默认', en: 'Default' },
        { name: '超出范围', en: 'Out of range', js: sheet('amount', { max: 40000 }) + ';' + then(type('.cs-sheet input', '50000')) },
        { name: '不是 ₱100 的倍数', en: 'Not in ₱100 steps', js: sheet('amount', { max: 40000 }) + ';' + then(type('.cs-sheet input', '12222')) }] },
      { id: 'payout', name: '先换收款账户', en: 'Choose a new account first', kind: 'sheet', q: 'payout=unsupported', page: 'borrow', js: sheet('payout') },
      { id: 'verify', name: '验证身份', en: 'Verify it’s you', kind: 'sheet', page: 'borrow', js: sheet('verify', { amount: 10000 }), states: [
        { name: '短信验证码', en: 'Default', js: sheet('verify', { amount: 10000 }) },
        { name: '短信发送失败', en: 'SMS failed', q: 'otp=fail', js: sheet('verify', { amount: 10000 }) },
        { name: '超过 30 天 · 人脸识别', en: 'Face check', q: 'check=face', js: sheet('verify', { amount: 10000 }) }] },
      { id: 'code', name: '验证 · 输入验证码', en: 'Verify · enter code', kind: 'sheet', page: 'borrow', js: sheet('code', { amount: 10000 }), states: [
        { name: '输入中', en: 'Typing' },
        { name: '验证码错误', en: 'Wrong code', q: 'otp=wrong', js: sheet('code', { amount: 10000 }) + ';' + then(type('.cs-sheet input', '814270')) }] },
      { id: 'borrow-face', name: '验证 · 人脸识别', en: 'Verify · face check', page: 'borrow-face', params: { amount: 10000 }, note: '超过 30 天下单时代替短信验证码', noteEn: 'In place of the code when ordering after more than 30 days', states: [
        { name: '拍摄', en: 'Take', params: { amount: 10000 } },
        { name: '确认照片', en: 'Review', params: { amount: 10000, state: 'review' } },
        { name: '检查中', en: 'Checking', params: { amount: 10000, state: 'checking' } },
        { name: '失败', en: 'Failed', params: { amount: 10000, state: 'failed' } }] },
      { id: 'borrow-submitting', name: '提交中', en: 'Submitting', page: 'borrow-submitting', note: '约 2 秒后进入已提交', noteEn: 'Moves on after about 2 seconds' },
      { id: 'borrow-done', name: '已提交', en: 'Submitted', page: 'borrow-done', params: { amount: 10000 }, note: '下单后 5 秒自动回首页；从这里打开停在 5 秒', noteEn: 'After an order it goes Home by itself in 5 seconds; opened here it stays at 5' },
      { id: 'loan', name: '借款详情', en: 'Loan details', q: 'loan=sending', page: 'loan', states: [
        { name: '放款中', en: 'Being sent', q: 'loan=sending' },
        { name: '放款失败', en: 'Transfer failed', q: 'loan=failed' },
        { name: '重新放款中', en: 'Sending again', q: 'loan=resending' },
        { name: '加载中', en: 'Loading', q: 'loan=sending&net=hold' }] },
      { id: 'borrow-method', name: '收款方式', en: 'Withdrawal method', page: 'borrow-method', states: [
        { name: '填写', en: 'Form' },
        { name: '银行', en: 'Bank', js: then(click('.cs-page button', 'Online bank')) },
        { name: '有错误', en: 'Errors', js: then(click('.cs-page button', 'Online bank'), NEXT) },
        { name: '确认账户', en: 'Confirm account', js: sheet('account-check', { method: { kind: 'bank', name: 'BDO Unibank', no: '001234567890' } }) }] },
      { id: 'method-selfie-guide', name: '更改账户 · 自拍引导', en: 'Change account · selfie guide', page: 'method-selfie-guide' },
      { id: 'method-selfie', name: '更改账户 · 活体识别', en: 'Change account · face check', page: 'method-selfie', states: [
        { name: '拍摄', en: 'Take' },
        { name: '确认照片', en: 'Review', params: { state: 'review' } },
        { name: '检查中', en: 'Checking', params: { state: 'checking' } },
        { name: '失败', en: 'Failed', params: { state: 'failed' } }] },
      { id: 'method-done', name: '更改账户 · 已完成', en: 'Change account · done', page: 'method-done', states: [
        { name: '已更改', en: 'Changed', params: { method: { kind: 'wallet', name: 'Maya', no: '9171234567' } } },
        { name: '重新放款', en: 'Sending again', q: 'loan=failed', params: { method: { kind: 'wallet', name: 'Maya', no: '9171234567' }, fix: true } }] },
      { id: 'banks', name: '选择银行', en: 'Choose your bank', kind: 'sheet', js: sheet('banks'), states: [
        { name: '全部', en: 'All banks' },
        { name: '搜不到', en: 'No results', js: sheet('banks') + ';' + then(type('.cs-sheet input', 'zzz')) }] }] },
    { id: 'repay', name: '还款', en: 'Pay', pages: [
      { id: 'repay', name: '还款', en: 'Pay', q: O, tab: 'repay', states: [
        { name: '逾期', en: 'Overdue', q: O },
        { name: '还款中', en: 'Paying', q: A },
        { name: '日历', en: 'Calendar', q: O, js: then(tap('Show the calendar')), note: '点耳机左边的日历图标，或把停住的白卡往下拉', noteEn: 'Tap the calendar icon (left of the headset), or pull the resting sheet down' },
        { name: '日历 · 当天无还款', en: 'Calendar · no payment', q: O, js: then(tap('Show the calendar'), click('.cs-page button', 'Today')) },
        { name: '一期都没选', en: 'Nothing selected', q: A, js: then(click('.cs-pay-sheet .cs-pay')) },
        { name: '无待还', en: 'Nothing to pay', q: 'loan=none' },
        { name: '无待还 · 放款中', en: 'Nothing to pay · loan on its way', q: 'loan=sending' },
        { name: '未登录', en: 'Logged out', q: 'user=guest' },
        { name: '深色', en: 'Dark', q: O + '&theme=dark' },
        { name: '加载中', en: 'Loading', q: A + '&net=hold' }] },
      { id: 'payment-detail', name: '还款明细', en: 'Payment detail', kind: 'sheet', q: O, tab: 'repay', js: sheet('payment-detail', { id: 1 }), states: [
        { name: '逾期', en: 'Overdue', q: O },
        { name: '未到期', en: 'Upcoming', q: A },
        { name: '24 小时内可取消', en: 'Can cancel', q: 'user=approved&loan=today' },
        { name: '有优惠券', en: 'Coupon', q: A + '&discount=coupon' },
        { name: '逾期 · 免滞纳金', en: 'Late fee waived', q: O + '&discount=waiver' }] },
      { id: 'scams', name: '防骗提示', en: 'Scam tips', kind: 'sheet', q: O, tab: 'repay', js: sheet('scams') },
      { id: 'pay-methods', name: '还款方式', en: 'Choose how to pay', kind: 'sheet', q: O, tab: 'repay', js: sheet('pay-methods', { amount: 3726, n: 2 }), states: [
        { name: '全部可用', en: 'All available', q: O, js: sheet('pay-methods', { amount: 3726, n: 2 }) },
        { name: '部分不可用', en: 'Some unavailable', q: O + '&payMethods=some', js: sheet('pay-methods', { amount: 3726, n: 2 }) },
        { name: '搜不到', en: 'No results', q: O, js: sheet('pay-methods', { amount: 3726, n: 2 }) + ';' + then(type('.cs-sheet input', 'zzz')) },
        { name: '深色', en: 'Dark', q: O + '&theme=dark', js: sheet('pay-methods', { amount: 3726, n: 2 }) },
        { name: '加载中', en: 'Loading', q: O + '&net=hold', js: sheet('pay-methods', { amount: 3726, n: 2 }) }] },
      { id: 'pay', name: '去还款', en: 'Pay', q: O, page: 'pay', params: { kind: 'app', method: 'GCash app', amount: 3726, n: 2 }, states: [
        { name: 'App', en: 'App', q: O, params: { kind: 'app', method: 'GCash app', amount: 3726, n: 2 } },
        { name: '二维码', en: 'QR code', q: O, params: { kind: 'qr', method: 'QR Ph', amount: 3726, n: 2 } },
        { name: '转账', en: 'Transfer', q: O, params: { kind: 'transfer', method: 'BDO Online', amount: 3726, n: 2 } },
        { name: '账单缴费', en: 'Bill payment', q: O, params: { kind: 'bill', method: 'Maya', amount: 3726, n: 2 } },
        { name: '退还借款', en: 'Return a loan', q: 'loan=sending', params: { ret: true, kind: 'app', method: 'GCash app' } },
        { name: '加载中 · App', en: 'Loading · App', q: O + '&net=hold', params: { kind: 'app', method: 'GCash app', amount: 3726, n: 2 } },
        { name: '加载中 · 二维码', en: 'Loading · QR code', q: O + '&net=hold', params: { kind: 'qr', method: 'QR Ph', amount: 3726, n: 2 } },
        { name: '加载中 · 转账', en: 'Loading · Transfer', q: O + '&net=hold', params: { kind: 'transfer', method: 'BDO Online', amount: 3726, n: 2 } }] },
      { id: 'pay-result', name: '还款失败', en: 'Payment failed', q: A + '&pay=fail', page: 'pay-result' }] },
    { id: 'account', name: '我的', en: 'Account', pages: [
      { id: 'account', name: '我的', en: 'Account', tab: 'account', states: [
        { name: '已登录', en: 'Logged in', q: A },
        { name: '未登录', en: 'Logged out', q: 'user=guest' },
        { name: '新用户', en: 'New user', q: 'user=new' },
        { name: '放款中', en: 'Being sent', q: 'loan=sending' },
        { name: '放款失败', en: 'Transfer failed', q: 'user=approved&loan=failed' },
        { name: '收款账户停用', en: 'Account not supported', q: 'payout=unsupported' },
        { name: '有权限没开', en: 'Permission off', q: A + '&push=off' },
        { name: '深色', en: 'Dark', q: A + '&theme=dark' },
        { name: '加载中', en: 'Loading', q: A + '&net=hold' }] },
      { id: 'logout', name: '退出登录', en: 'Log out', kind: 'sheet', tab: 'account', js: sheet('logout') },
      { id: 'inbox', name: '消息（未上线）', en: 'Inbox (off: not built yet)', page: 'inbox', states: [
        { name: '未读', en: 'Unread', q: 'messages=on&inbox=unread' },
        { name: '已读', en: 'All read', q: 'messages=on&inbox=read' },
        { name: '无消息', en: 'No messages', q: 'messages=on&inbox=empty' },
        { name: '加载中', en: 'Loading', q: 'messages=on&net=hold' }] },
      { id: 'message', name: '消息详情', en: 'Message', page: 'message', params: { id: 'approved' }, states: [
        { name: '有操作', en: 'With action', q: 'messages=on', params: { id: 'approved' } },
        { name: '无操作', en: 'No action', q: A + '&messages=on', params: { id: 'due' } },
        { name: '逾期 · 暂停借款', en: 'Overdue · borrowing paused', q: O + '&messages=on', params: { id: 'approved' } },
        { name: '加载中', en: 'Loading', q: 'messages=on&net=hold', params: { id: 'approved' } }] }] }];
  SECTIONS.splice(4, 0,
    { id: 'apply', name: '申请', en: 'Apply', pages: [
      { id: 'kyc-info', name: '基本信息 · 第 1 步', en: 'Basic info · step 1', q: 'user=new', page: 'kyc-info', states: [
        { name: '空白', en: 'Empty', q: 'user=new' },
        { name: '有错误', en: 'Errors', q: 'user=new', js: "APP.set({kyc:{email:'name.gmail.com',marital:'Single'}}); setTimeout(function(){document.querySelector('.cs-bottombar .cs-btn').click()},300)" },
        { name: '邮箱补全', en: 'Email suggestions', q: 'user=new', js: then("document.querySelector('.cs-page input[type=email]').focus();" + type('.cs-page input[type=email]', 'maria@g')) },
        { name: '重新申请', en: 'Reapply', q: 'user=declined', params: { reapply: true } }] },
      { id: 'pick', name: '选项列表', en: 'Option list', kind: 'sheet', q: 'user=new', page: 'kyc-info', js: sheet('pick', { key: 'marital' }), states: [
        { name: '婚姻状况', en: 'Marital status', q: 'user=new', js: sheet('pick', { key: 'marital' }) },
        { name: '证件类型', en: 'ID type', q: 'user=new', js: sheet('pick', { key: 'idType' }) },
        { name: '性别', en: 'Gender', q: 'user=new', js: sheet('pick', { key: 'gender' }) }] },
      { id: 'pick-date', name: '选择日期', en: 'Select date', kind: 'sheet', q: 'user=new', page: 'kyc-details', js: sheet('pick-date', { key: 'dob' }), states: [
        { name: '日期', en: 'Days' },
        { name: '选月份', en: 'Month', js: sheet('pick-date', { key: 'dob' }) + ';' + then(tap('Choose the month')) },
        { name: '选年份', en: 'Year', js: sheet('pick-date', { key: 'dob' }) + ';' + then(tap('Choose the year')) }] },
      { id: 'pick-city', name: '选择城市', en: 'Select city', kind: 'sheet', q: 'user=new', page: 'kyc-details', js: sheet('pick-city', { key: 'city' }), states: [
        { name: '大区', en: 'Regions', q: 'user=new', js: sheet('pick-city', { key: 'city' }) },
        { name: '城市', en: 'Cities', q: 'user=new', js: sheet('pick-city', { key: 'city', start: { region: 'Central Luzon', province: 'Pampanga' } }) },
        { name: '搜不到', en: 'No results', q: 'user=new', js: sheet('pick-city', { key: 'city' }) + ';' + then(type('.cs-sheet input', 'zzz')) },
        { name: '定位没开', en: 'Location off', q: 'user=new&location=denied', js: sheet('pick-city', { key: 'city' }) + ';' + then(tap('Use my current location')) }] },
      { id: 'kyc-id', name: '上传证件 · 第 2 步', en: 'Your ID · step 2', q: 'user=new', page: 'kyc-id', states: [
        { name: '空白', en: 'Empty', q: 'user=new' },
        { name: '已选证件', en: 'Chosen', q: 'user=new', js: "APP.set({kyc:{idType:'PhilSys National ID'}})" },
        { name: '正面已添加', en: 'Front added', q: 'user=new', js: "APP.set({kyc:{idType:'PhilSys National ID',front:true}})" },
        { name: '护照', en: 'Passport', q: 'user=new', js: "APP.set({kyc:{idType:'Passport'}})" },
        { name: '护照 · 已添加', en: 'Passport added', q: 'user=new', js: "APP.set({kyc:{idType:'Passport',passport:true}})" },
        { name: '已添加', en: 'Added', q: 'user=new', js: "APP.set({kyc:{idType:'PhilSys National ID',front:true,back:true}})" },
        { name: '证件已被使用', en: 'ID in use', q: 'user=new', js: sheet('id-inuse') },
        { name: '识别失败', en: 'ID failed', q: 'user=new', js: sheet('id-failed') },
        { name: '选择照片来源', en: 'Photo source', q: 'user=new', js: "APP.set({kyc:{idType:'PhilSys National ID'}});" + sheet('id-source', { side: 'front' }) },
        { name: '相机权限', en: 'Camera access', q: 'user=new', js: sheet('camera-access') }] },
      { id: 'kyc-camera', name: '拍摄证件', en: 'ID camera', q: 'user=new', page: 'kyc-camera', params: { side: 'front' }, states: [
        { name: '正面', en: 'Front', q: 'user=new', params: { side: 'front' } },
        { name: '反面', en: 'Back', q: 'user=new', params: { side: 'back' } },
        { name: '护照', en: 'Passport', q: 'user=new', params: { side: 'passport' } }] },
      { id: 'kyc-details', name: '核对证件信息', en: 'Check the details', q: 'user=new', page: 'kyc-details', states: [
        { name: '已识别', en: 'Read from ID', q: 'user=new' },
        { name: '有错误', en: 'Errors', q: 'user=new', js: "APP.set({kyc:{idType:'PhilSys National ID',idNo:'12',gender:'Female',dob:new Date(2012,4,8)}});" + then(NEXT) },
        { name: '手动填写', en: 'Manual', q: 'user=new', params: { manual: true } }] },
      { id: 'kyc-selfie-guide', name: '自拍引导 · 第 3 步', en: 'Selfie guide · step 3', q: 'user=new', page: 'kyc-selfie-guide' },
      { id: 'kyc-selfie', name: '自拍相机 · 第 3 步', en: 'Selfie camera · step 3', q: 'user=new', page: 'kyc-selfie', states: [
        { name: '拍摄', en: 'Take', q: 'user=new' },
        { name: '确认照片', en: 'Review', q: 'user=new', params: { state: 'review' } },
        { name: '检查中', en: 'Checking', q: 'user=new', params: { state: 'checking' } },
        { name: '失败', en: 'Failed', q: 'user=new', params: { state: 'failed' } }] },
      { id: 'kyc-contact', name: '两个紧急联系人 · 第 4 步', en: 'Two trusted contacts · step 4', q: 'user=new', page: 'kyc-contact', states: [
        { name: '空白', en: 'Empty', q: 'user=new' },
        { name: '有错误', en: 'Errors', q: 'user=new', js: "setTimeout(function(){document.querySelector('.cs-bottombar .cs-btn').click()},300)" },
        { name: '填好了', en: 'Filled', q: 'user=new', js: "APP.set({kyc:{contact1Name:'Maria Santos',contact1No:'09175550123',contact2Name:'Jose Cruz',contact2No:'09185550199'}})" },
        { name: '选到座机', en: 'Not a mobile number', q: 'user=new', js: "CSD.sampleContacts[0]={name:'Maria Santos',number:'8123 4567'};" + then(click('.cs-page button', 'From contacts')) },
        { name: '号码重复', en: 'Same number', q: 'user=new', js: "APP.set({kyc:{contact1Name:'Maria Santos',contact1No:'09175550123',contact2Name:'Jose Cruz',contact2No:'9175550123'}}); setTimeout(function(){document.querySelector('.cs-bottombar .cs-btn').click()},300)" }] },
      { id: 'kyc-account', name: '收款账户 · 第 5 步', en: 'Your account · step 5', q: 'user=new', page: 'kyc-account', states: [
        { name: '填写', en: 'Empty', q: 'user=new' },
        { name: '银行', en: 'Bank', q: 'user=new', js: then(click('.cs-page button', 'Online bank')) },
        { name: '有错误', en: 'Errors', q: 'user=new', js: then(click('.cs-page button', 'Online bank'), NEXT) }] },
      { id: 'step-reward', name: '每步完成 · 金额增加', en: 'Step done · amount grows', code: 'kyc-info', q: 'user=new', page: 'kyc-info', note: '真实 App 里约 2 秒后自己进入下一步，点一下跳过；这里停住给人看', noteEn: 'In the app it goes on by itself after about 2 seconds, a tap skips it; held still here', js: reward(1, 'detailsAdded'), states: [
        { name: '第 1 步', en: 'Step 1', js: reward(1, 'detailsAdded') },
        { name: '第 5 步 · 圆环合拢', en: 'Step 5', js: reward(5, 'all5StepsDone') },
        { name: '已提交', en: 'Submitted', js: reward(5, 'all5StepsDone', true) }] },
      { id: 'kyc-estimate', name: '借款估算（草稿 · 仅存档，不上线）', en: 'Your loan estimate (draft · archived, not shipping)', q: 'user=new', page: 'kyc-estimate', note: '填资里没有这一页，App 里没有入口，只在这里留底', noteEn: 'Not part of applying: nothing in the app opens it, it is only kept here' }] },
    { id: 'loans', name: '借款记录（搁置 · 可能不上，Tune 默认关）', en: 'Loans (parked · may not ship; off in Tune by default)', pages: [
      { id: 'history', name: '借款记录', en: 'Loan history', q: 'history=on', page: 'history', states: [
        { name: '有记录', en: 'With loans', q: A + '&history=on' },
        { name: '放款中', en: 'Being sent', q: 'loan=sending&history=on' },
        { name: '空', en: 'Empty', q: 'user=new&history=on' }] },
      { id: 'loan-record', name: '借款详情', en: 'Loan record', page: 'loan-record', q: A + '&history=on', params: { id: 'current' }, states: [
        { name: '还款中', en: 'Active', q: A + '&history=on', params: { id: 'current' } },
        { name: '逾期', en: 'Overdue', q: O + '&history=on', params: { id: 'current' } },
        { name: '已还清', en: 'Paid off', q: 'history=on', params: { id: 'oct02' } },
        { name: '已取消', en: 'Cancelled', q: 'history=on', params: { id: 'sep14' } },
        { name: '未通过', en: 'Not approved', q: 'history=on', params: { id: 'oct25' } },
        { name: '加载中', en: 'Loading', q: A + '&history=on&net=hold', params: { id: 'current' } }] },
      { id: 'cancel-loan', name: '取消借款', en: 'Cancel my loan', q: A + '&history=on', page: 'cancel-loan', params: { id: 'current' } },
      { id: 'loan-cancelled', name: '借款已取消', en: 'Loan cancelled', q: 'history=on', page: 'loan-cancelled', params: { amount: 5000 } }] },
    { id: 'help', name: '帮助', en: 'Help', pages: [
      { id: 'faqs', name: '帮助中心', en: 'Help centre', page: 'faqs', states: [
        { name: '首页', en: 'Topics' },
        { name: '搜索', en: 'Search', params: { q: 'pay early' } },
        { name: '无结果', en: 'No results', params: { q: 'refund fee' } },
        { name: '加载中', en: 'Loading', q: 'net=hold' }] },
      { id: 'help-topic', name: '主题', en: 'Topic', page: 'help-topic', params: { id: 'repay' }, states: [
        { name: '默认', en: 'Default' }, { name: '加载中', en: 'Loading', q: 'net=hold' }] },
      { id: 'faq', name: '文章', en: 'Article', page: 'faq', params: { id: 'early' }, states: [
        { name: '默认', en: 'Default' }, { name: '没帮上忙', en: 'Not helpful', js: then(click('.cs-feedback button', 'No')) }, { name: '加载中', en: 'Loading', q: 'net=hold' }] },
      { id: 'chat', name: '在线客服', en: 'Chat', page: 'chat', states: [
        { name: '默认', en: 'Default' }, { name: '发了消息', en: 'Message sent', js: then(type('.cs-composer input', 'When will I get my money?'), click('.cs-composer button')) }, { name: '加载中', en: 'Loading', q: 'net=hold' }] }] },
    { id: 'settings', name: '设置', en: 'Settings', pages: [
      { id: 'about', name: '关于', en: 'About', page: 'about' },
      { id: 'sec', name: 'SEC 注册', en: 'SEC registration', page: 'sec' },
      { id: 'bir', name: 'BIR 注册', en: 'BIR registration', page: 'bir', states: [
        { name: '默认', en: 'Default' }, { name: '加载中', en: 'Loading', q: 'net=hold' }] },
      { id: 'legal', name: '法律文件', en: 'Legal document', page: 'legal', params: { doc: 'terms' }, states: [
        { name: '服务条款', en: 'Terms', params: { doc: 'terms' } }, { name: '隐私政策', en: 'Privacy', params: { doc: 'privacy' } },
        { name: '借款协议', en: 'Loan Agreement', params: { doc: 'agreement' } }, { name: '借款披露', en: 'Disclosure', params: { doc: 'disclosure' } },
        { name: '加载中', en: 'Loading', q: 'net=hold', params: { doc: 'terms' } }] },
      { id: 'app-permissions', name: '权限设置', en: 'Permissions (settings)', page: 'app-permissions', states: [
        { name: '都已打开', en: 'Both on' }, { name: '通知已关', en: 'Notifications off', q: 'push=off' }, { name: '定位已关', en: 'Location off', q: 'locate=off' }] },
      { id: 'app-language', name: '语言', en: 'Language', page: 'app-language', states: [
        { name: 'English', en: 'English' }, { name: 'Taglish', en: 'Taglish', q: 'lang=tl' }] },
      { id: 'manage', name: '账户管理', en: 'Manage account', page: 'manage', states: [
        { name: '默认', en: 'Default' }, { name: '加载中', en: 'Loading', q: 'net=hold' }] },
      { id: 'delete-account', name: '注销账户', en: 'Delete account', page: 'delete-account', states: [
        { name: '原因', en: 'Reasons' },
        { name: '无法注销', en: 'Can’t delete', q: A, js: sheet('cant-delete') },
        { name: '确认', en: 'Confirm', js: sheet('delete-confirm') },
        { name: '验证', en: 'Verify', q: 'auto=0', js: sheet('delete-verify') }] },
      { id: 'account-deleted', name: '账户已注销', en: 'Account deleted', q: 'user=guest', page: 'account-deleted' },
      { id: 'phone-old', name: '换手机号 · 旧号码', en: 'Change phone · old number', page: 'phone-old', states: [
        { name: '默认', en: 'Default' }, { name: '号码不对', en: 'Number not valid', js: then(type('.cs-page input', '12345'), NEXT) }] },
      { id: 'phone-selfie', name: '换手机号 · 自拍', en: 'Change phone · selfie', page: 'phone-selfie' },
      { id: 'phone-face', name: '换手机号 · 人脸核验', en: 'Change phone · face check', page: 'phone-face', states: [
        { name: '拍摄', en: 'Take' }, { name: '确认照片', en: 'Review', params: { state: 'review' } }, { name: '检查中', en: 'Checking', params: { state: 'checking' } },
        { name: '失败', en: 'Failed', params: { state: 'failed' } }] },
      { id: 'phone-new', name: '换手机号 · 新号码', en: 'Change phone · new number', page: 'phone-new', states: [
        { name: '输入', en: 'Enter' }, { name: '和旧号码一样', en: 'Same number', q: 'auto=0', js: then(type('.cs-page input', '9171236789'), NEXT) }, { name: '验证码', en: 'Code', q: 'auto=0', params: { code: true } }] },
      { id: 'phone-done', name: '换手机号 · 已完成', en: 'Change phone · done', page: 'phone-done', params: { masked: '0917 ••• 1234' } }] },
    { id: 'system', name: '系统', en: 'System', pages: [
      { id: 'splash', name: '启动页', en: 'Splash', page: 'splash', params: { stay: 1 }, states: [
        { name: '打开', en: 'Opening' }, { name: '还在加载', en: 'Still loading', params: { stay: 1, loading: 1 } }] },
      { id: 'system-error', name: '出错了', en: 'Error', page: 'system-error' },
      { id: 'system-offline', name: '断网', en: 'Offline', page: 'system-offline' },
      { id: 'system-missing', name: '页面不存在', en: 'Page missing', page: 'system-missing' },
      { id: 'rating', name: '评分', en: 'Rating', kind: 'sheet', page: 'borrow-done', params: { amount: 10000 }, js: sheet('rating-good'), states: [
        { name: '满意', en: 'Good', js: sheet('rating-good') },
        { name: '不满意', en: 'Bad', js: sheet('rating-bad') }] }] });
  /* Handoff per page (owner, 2026-11-19): what developers and QA need beyond the pixels — Dev Mode shows it as "Handoff" on the page, and the
     MCP's get_page returns it. Fields (all optional): purpose · entry · rules · states [[name, how to reach it]] · data (ids from API.md) · edge ·
     a11y · boundary (what in the demo is mock) · accept (acceptance checklist) · deviation. Written from the demo's code; keep it in step. */
  var TUNE = 'Tune (or the address): ';
  var HANDOFF = {
    repay: {
      purpose: 'Shows every payment still due on the open loan(s) and lets the person pay one or more, oldest first.',
      entry: ['Bottom nav → Pay', 'Home payment card (tap the card) or the "Your payments" arrow', 'Inbox → View loan (messages are off for now)', 'Notifications / inbox links (later)'],
      rules: [
        'On open: a skeleton until the list loads (scam notice and "Upcoming" real, 4 payment rows shaped like PaymentRow, "Pay" disabled, the total a bar; Tune → Network → Stuck loading keeps it); then overdue payments first (red label + red info card), then upcoming.',
        'Calendar (owner 2026-11-21, Figma Payment · calendar 616:33332 / 616:33679): the calendar icon (left of the headset), or a pull down past 72px on the resting sheet, swaps the top for the month calendar (‹ › months, Today; due days black, overdue red, today a ring, the chosen day white with a dot) and the sheet springs down under it with that day\'s payments (‹ › to the previous / next payment day; a row opens the payment detail). Back to the list: the icon (now lime) or a drag up on the sheet. The new content rises in while the sheet springs (no hard cut).',
        'Calendar on small screens (owner 2026-11-21: two payment rows of the day must always fit above the bottom bar): the calendar takes the densest view that leaves room for two 72-px rows — the month (40-px days), then the compact month (32-px days, 4 between weeks), then one week (no day header; ‹ › and the swipe step weeks; the label reads "Payments on Tue, Nov 24"). In the week view the month title (with a chevron) or a pull down on the sheet opens the whole month over the rows; picking a day, the title, or a drag up folds it back. Re-measured on resize. Rough guide: 360×800 and 390×844 get the week, 412×915 the month (5 weeks) or compact (6 weeks). At 360×640 only one row fits even in the week view (the bottom bar and tabs take 232 px).',
        'Default selection: every overdue payment; if none is overdue, the next one.',
        'Pay in order: ticking a payment also ticks every earlier one; unticking one also unticks every later one. The person can never skip a payment.',
        'The bottom bar is one row (owner 2026-11-23, Figma Bottom bar Buttons=Total 643:34854): "Total · n selected" and the amount on the left, the "Pay" button on the right; with nothing ticked the button is disabled.',
        'Tapping a row ticks it; the row\'s info button opens Payment detail (sheet) without changing the selection.',
        'Pay → opens "Choose how to pay" with the total, the count and the first due date.',
        'The scam notice\'s "Tips" opens the 3-page scam tips sheet.'],
      states: [['Overdue', TUNE + 'user=approved&loan=overdue'], ['Paying (nothing overdue)', TUNE + 'loan=active'], ['Nothing to pay (empty)', TUNE + 'loan=none'], ['Nothing to pay, a loan on its way', TUNE + 'loan=sending, resending or failed: the line of Home\'s payment card'],
        ['Logged out', TUNE + 'user=guest — empty state with Log in'], ['Loading', TUNE + 'net=hold (Stuck loading: the skeleton stays)']],
      data: ['H1 GET /payments/due — rows, amounts, late fee, days late, due dates (server does all the maths; the demo computes them in data.js)', 'B1 account state for logged out', 'B2 pendingLoan: is a loan on its way (the empty page\'s line)'],
      edge: ['List fails to load: show the system error state with Retry (not designed per tab yet — use System · Error).', 'Amounts change while the page is open (a payment lands): refresh on return to the tab.',
        'A payment already in progress (pending): show it as "Confirming" and don\'t let it be ticked again (to design).'],
      a11y: ['Each row is one button: label = date, payment n of 4, amount, status; state = checked / not checked.', 'Overdue is not shown by colour alone: the "Overdue" label and badge text carry it.', 'Long amounts (₱100,000.00) fit at 360 px.'],
      boundary: ['Mock: payments() and the late fee come from app/data.js (CSD.loan) — replace with H1.', 'Production-ready: PaymentRow, ListLabel, InfoCard, BottomBar, KV (shared/cs-ui).'],
      accept: ['Overdue payments are listed first and pre-selected.', 'Ticking payment 3 ticks 1–3; unticking 2 leaves only 1.', 'The total and the button amount always equal the sum of ticked rows.',
        'With nothing ticked the button is disabled and says "Pay".', 'Empty, logged-out and loading states match Dev Mode.', 'Light and Dark match.'],
      deviation: ['Spacing ±2 px; type and colours exactly the tokens.'] },
    'payment-detail': {
      purpose: 'Explains one payment: amount, due date, the breakdown and, if overdue, the late fee; a loan under 24 hours old can be cancelled from here.',
      rules: ['Opens from a row\'s chevron on the Pay tab; "Got it" or a swipe down closes it.', 'Badge: "Overdue n days" (negative) · "Due today" · "Due in n days".',
        'Breakdown: Loan date, Due date, Interest, Service fee, Coupon (when one applies, positive), Late payment fee (when overdue; struck-through old value when waived), Overdue n days. No principal. The final payment shows "Interest & fees" in place of interest and service fee.',
        '"Cancel loan" (a small link) shows only within 24 hours of the order and opens Cancel my loan.'],
      data: ['H1 (the same row: interest, serviceFee, coupon, lateFee, lateFeeWas, dueDate, loanDate)', 'G2 canCancel (the 24-hour window)'],
      accept: ['Overdue shows the late-fee and Overdue rows and the red notice; upcoming doesn\'t.', 'A waived late fee shows the old value struck through and ₱0.00.', 'Cancel loan is hidden after 24 hours.'] },
    scams: {
      purpose: 'Three short tips against payment scams.',
      rules: ['Swipe left / right or Next; the last page says "Got it" and closes.', 'Pages slide under the finger and snap to a page (CS.Pager, native scroll snap; owner 2026-11-20). Next scrolls to the next page; with reduced motion it jumps.'],
      data: ['None (static copy) — or P1 config if the copy should change without an app update.'],
      accept: ['Swipe and Next both move one page; the dots follow.'] },
    'pay-methods': {
      purpose: 'Pick how to pay: categories on the left, methods on the right, with search.',
      entry: ['Pay tab → Pay <total>', 'Home loan card → Pay now (owner 2026-11-20: the overdue amount or the next payment the card shows, 1 payment)', 'Payment → Change payment method'],
      rules: [
        'Full-height sheet; search at the top filters methods by name (the categories stay).',
        'Tapping a category scrolls the list to it and keeps it selected until the person scrolls by hand; scrolling the list moves the selection (scroll spy).',
        'The selection box can also be dragged along the rail.',
        'Tapping a method closes the sheet and opens the pay page for its kind (app · qr · bill · transfer).',
        'An unavailable method is greyed, says "Not available right now" and can\'t be tapped; a category whose methods are all unavailable is greyed in the rail.',
        'No search match: "No matching payment methods".'],
      states: [['All available', TUNE + 'payMethods=all'], ['Some unavailable', TUNE + 'payMethods=some'], ['No match', 'type "zzz" in search']],
      data: ['H2 GET /payment-methods?amount= — categories, groups, methods (code, name, logoUrl, kind, available, unavailableText, badge)'],
      edge: ['Methods fail to load: keep the sheet, show an error with Retry inside it (to design).', 'Logo missing: the icon fallback (wallet / landmark) is used.'],
      a11y: ['Rail is a tab list; methods are buttons; disabled ones are aria-disabled and announce "Not available right now".'],
      boundary: ['Mock: METHODS / UNAVAILABLE in screens-repay.js — replace with H2.', 'Production-ready: CS.RailList, CS.SideRail (MaskTrack), ListRow, SearchField.'],
      accept: ['Search "gc" shows GCash app and GCash only.', 'Unavailable methods can\'t be tapped.', 'Tapping a category lands on its group; scrolling updates the rail.', 'Light and Dark match.'] },
    pay: {
      purpose: 'Pay through the chosen method: open the e-wallet app, scan a QR, or copy a payment number. Also used to return a loan within 24 hours.',
      rules: [
        'Header: the total and "Due <date> · n payments" (or "Return your loan · Pay within 24 hours to cancel").',
        'App: "Pay with <method>" row (tap = change method), a 15-minute hold countdown, steps, button "Open <app>" (deep link).',
        'QR: a QR Ph code that expires in 15:00, button "Save to gallery".',
        'Bill / transfer: the biller and a payment number (tap to copy), steps for that method, button "Copy payment number".',
        'After the action the app moves to the result page (processing → received / failed).'],
      states: [['App', 'kind=app'], ['QR code', 'kind=qr'], ['Transfer', 'kind=transfer'], ['Return a loan', 'ret=true, ' + TUNE + 'loan=sending']],
      data: ['H3 POST /payments (items or return, methodCode) → paymentId, amount, holdUntil, deep link / QR payload + expiresAt / biller + referenceNo', 'H4 GET /payments/{id} when the app comes back: failed → pay-result, else the Pay list'],
      edge: ['The hold runs out (0:00): disable the action and offer "Get a new code" (to design).', 'The e-wallet app isn\'t installed: open its store page.', 'Saving the QR needs photo permission; if refused, show how to allow it.', 'Double tap on the button: one payment only (Idempotency-Key).'],
      boundary: ['Mock: the countdown, the QR (seeded drawing), the payment number — replace with H3 data.'],
      accept: ['Each kind shows its own body and button.', 'Copying shows the toast "Payment number copied."', 'Return mode says it cancels the loan with no interest or fees.'] },
    'pay-result': {
      purpose: 'Tells the person their payment failed.',
      rules: ['The only result page (owner 2026-12-23): there is no confirming and no received page. A payment that goes through ends on the Pay list, which no longer shows it.', '"No money was taken"; "Try again" goes back to the Pay tab.', 'No back arrow.'],
      states: [['Failed', TUNE + 'pay=fail']],
      data: ['H4 GET /payments/{id}, read once when the app comes back from the e-wallet'],
      accept: ['It shows only after a failed payment.'] },

    /* ——— Applying (KYC) ——— */
    'kyc-estimate': {
      purpose: 'ARCHIVED DRAFT, don\'t build it (owner, 2026-12-25): kept for the record only. It showed a sample loan before applying, so a new user sees roughly how much they could borrow and what it costs.',
      entry: ['None in the app. "Get started" and a new user\'s log in go straight to step 1. To look at it: ?page=kyc-estimate.'],
      exits: ['"Continue to apply" → Basic info (step 1)', '"Payment schedule" link → Payment schedule sheet', 'Back arrow → Home'],
      rules: [
        'A blue notice: "This is only an estimate. The amount you can borrow depends on your application."',
        'The estimated amount (big, no pencil), the range under it, then "180-day loan · you pay every 15 days".',
        'Details: Daily fee, Loan term 180 days, First payment, Every 15 days × 3, Final payment with its date, and the total.',
        'The note under the details says the amounts and dates are examples only.'],
      states: [['Default', '?page=kyc-estimate']],
      data: ['C2 GET /offer/estimate — estimate, range, sample quote (D1 shape).'],
      edge: ['C2 fails: go straight to step 1 rather than block applying (to confirm).', 'Six-figure amounts fit the big amount line at 360 px.'],
      content: ['Fixed: the notice, the 180-day line, the note. Server: every amount and date.', 'Say "amount you can borrow", never "credit limit" (PRODUCT.md).'],
      boundary: ['Mock: the ₱12,500 estimate is typed into the screen; the range is D.MIN to D.LIMIT — replace with C2.', 'Production-ready: Notice, AmountField, OrderDetails.'],
      accept: ['Nothing in the app opens it.', 'The notice and the note are shown.', 'The rows add up to the total and match the schedule sheet.', 'Continue to apply opens step 1; Back returns to Home.', 'Light and Dark match.'],
      deviation: ['Copy and order are fixed; spacing ±2 px.'],
      questions: ['Where does an estimate come from before the person has applied (C2)? Is the range still needed?', 'The ₱12,500 is typed into the screen, which breaks the one-set-of-numbers rule.'] },
    'kyc-info': {
      purpose: 'Step 1 of 5: email and marital status.',
      entry: ['Home (new user) → Get started, or a new user\'s log in', 'Home (approval expired) → "Reapply now" → the same page titled "Reapply" (kyc-reapply)'],
      exits: ['Next (all checks pass) → Your ID, step 2', 'Back arrow → previous page (answers are kept for this visit)', 'Marital status → its option list'],
      rules: [
        'When the step is done the full-screen ring shows "+₱500" and the new total (CS.StepReward, about 1.7 s, a tap skips it; once per step), and the next page is there when it leaves (CSD.STEP_ADD, from I2).',
        'The nav bar ("Basic information", or "Reapply") and the step bar "Step 1 of 5 · About you" stay fixed above the scroll.',
        'Two fields: Email and Marital status. Work and income were removed (owner, 2026-12-22).',
        'Email: once "@" and part of a domain are typed, suggestions (gmail.com, yahoo.com, outlook.com, icloud.com, hotmail.com) show under the field; tapping one fills it.',
        'Next checks the email looks like name@domain.tld: "Enter an email like name@gmail.com", with the toast "Check the highlighted fields."',
        'A field error clears as soon as that value changes (useErrs); Next checks again.',
        'Reapply: the fields start filled with last time\'s answers, under the notice "We kept your details from last time…".'],
      states: [['Empty', TUNE + 'user=new, ?page=kyc-info'], ['Errors', 'Dev Mode state "Errors" (bad email, then Next)'], ['Email suggestions', 'type "maria@g" in Email'],
        ['Reapply', TUNE + 'user=declined + params {reapply: true}; or user=expired → Home → Reapply now']],
      data: ['I1 lists (marital) · I2 draft, and `previous` for Reapply · I3 PUT basic details on Next (field errors come back in `fields`).'],
      edge: ['I3 field errors show on the fields like the local ones, with the same toast.', 'Network / server error on Next: stay, keep every answer, toast with Retry (to design).', 'Double tap on Next: one I3 call; ignore taps while it runs.'],
      content: ['Fixed: labels, placeholders, error copy. Server: option labels (I1) and any I3 error message.'],
      a11y: ['Every field has a visible label; an error is tied to its field and announced.', 'Select fields are buttons that read their value or "Select".', 'Email uses type=email.'],
      boundary: ['Mock: answers live in APP.S.kyc; LAST (reapply) is in screens-apply.js — replace with I2 / I3.', 'Production-ready: TextField, SelectField, Suggestions, StepBar, NavBar, BottomBar.'],
      accept: ['The step bar shows "Step 1 of 5 · About you" and does not scroll away.', 'Only Email and Marital status are there.', '"maria@g" suggests maria@gmail.com; tapping it fills the field.',
        'Next with a bad email flags it, with the toast.', 'Changing a flagged field removes its error at once.', 'Reapply starts filled and shows the notice.', 'A valid form opens Your ID.', 'Errors state matches Dev Mode; Light and Dark match.'],
      deviation: ['Field order and copy are fixed. The suggestion domains may move to config.'],
      questions: ['Is marital status required? The demo checks only the email.', 'Reapply is offered from "Approval expired" only. Should "Not approved" offer it after the reapply date?'] },
    pick: {
      purpose: 'One sheet for every fixed list: marital status, gender, ID type.',
      entry: ['A select field on Basic info, Your ID or Check the details'],
      exits: ['Tapping an option saves it and closes (after about 0.16 s)', 'Swipe down or the scrim closes without a change'],
      rules: ['Title = the field name; one row per option with a radio; the current value is ticked.', 'Picking a different ID type clears the ID photos (a new type needs new photos).', 'Picking the value already chosen just closes.'],
      states: [['Marital status', 'APP.open("pick", {key: "marital"})'], ['ID type', 'key idType'], ['Gender', 'key gender (from Check the details)']],
      data: ['I1 GET /lists — store the code, show the label.'],
      edge: ['Lists not cached yet and offline: spinner and Retry inside the sheet (to design).', 'Long labels wrap at 360 px.'],
      a11y: ['The rows are a radio group named by the title; the ticked one reads "selected".'],
      boundary: ['Mock: LISTS in screens-apply.js — replace with I1.', 'Production-ready: Sheet (handle row + drag), ListRow.'],
      accept: ['Each key shows its list with the current value ticked.', 'Picking closes the sheet and the field shows the new value.', 'Changing the ID type empties the photo tiles on Your ID; picking the same type keeps them.'] },
    'pick-date': {
      purpose: 'A calendar for Date of birth.',
      entry: ['Check the details → Date of birth'],
      exits: ['Confirm saves the day and closes', '✕ or swipe down closes without a change (no Cancel button, owner 2026-12-21)'],
      rules: [
        '"‹ Month › ‹ Year ›" over the days; ‹ › step within the allowed range.',
        'Birth: Jan 1, 1940 to today, opening on January 1995 when empty.',
        'Days outside the range cannot be picked; Confirm is disabled until a day is picked.',
        'Tapping the month or the year opens a one-column wheel: there Confirm applies it and returns to the days; tapping the open wheel\'s name applies it too.'],
      states: [['Birth date', 'APP.open("pick-date", {key: "dob"})'], ['Month / year wheel', 'tap the month or the year']],
      data: ['None. The ranges could move to P1.'],
      edge: ['"Today" is Asia/Manila, not the phone\'s time zone.', 'The wheel reads its value when the scroll settles; a fast flick must not save a half-way value.'],
      a11y: ['Days are buttons labelled with the full date; disabled days are aria-disabled.', 'The wheel works with a screen reader (adjustable) and a keyboard.'],
      boundary: ['Production-ready: CS.Calendar (stepper, days, wheel).'],
      accept: ['Birth cannot be after today.', 'Confirm is off until a day is picked; then the field shows e.g. "Jan 15, 1995".', 'Wheel Confirm changes the month shown.', 'The footer has one button, Confirm; no Cancel.', 'Light and Dark match.'] },
    'pick-city': {
      purpose: 'Pick a city: browse region → province → city, search every city, or use the current location.',
      entry: ['Check the details → City / province'],
      exits: ['A city saves "City, Province" and closes', 'A location hit saves at once and closes', 'Swipe down closes without a change'],
      rules: [
        'Full-height sheet that keeps its height while browsing and searching.',
        'Tabs Region · Province · City show the path; tapping an earlier tab goes back to that level.',
        'Search from 2 characters looks through every city (up to 40 hits, each with "Province, Region"); no hit: "No matching places".',
        'The locate icon in the search field finds the city; while busy it reads "Finding your location".',
        'Location off: toast "Location is off. Turn it on in your phone’s settings, or pick your city below."; the sheet stays open.'],
      states: [['Regions', 'APP.open("pick-city", {key: "city"})'], ['Cities', 'start {region: "Central Luzon", province: "Pampanga"}'], ['Search / no match', 'type "san f" / "zzz"'], ['Location found / off', TUNE + 'location=found / denied']],
      data: ['J1 places file (PSGC; P1 placesVersion) · J2 reverse geocode (optional).'],
      edge: ['Permission refused or timed out: same as Location off.', 'Long names wrap at 360 px.', 'Store the PSGC codes, not only the text.'],
      a11y: ['The tabs are a tab list; the locate button has a label and announces busy.'],
      boundary: ['Mock: locate() (finds San Fernando City, Pampanga after 0.9 s) and app/ph-places.js — replace with the OS location + J2, and J1.', 'Production-ready: CS.PlacePicker, SearchField, Tabs.'],
      accept: ['Region → province → city saves "City, Province".', 'Tapping the Region tab goes back to the regions.', '"san f" lists matching cities with their province; "zzz" shows the empty state.', 'Location found picks and closes; Location off shows the toast and stays.', 'Light and Dark match.'] },
    'kyc-id': {
      purpose: 'Step 2 of 5: choose the ID type and photograph it; the server then checks the ID.',
      entry: ['Basic info → Next', 'The ID in use / ID failed sheets bring the person back here'],
      exits: ['Next → ID check → Check the details (pass), or the ID in use / ID failed sheet', 'A photo tile → Add a photo sheet: Take a photo → camera access sheet (first time) or the ID camera; Choose from gallery → the phone\'s photo picker', 'Back arrow → Basic info'],
      rules: [
        'Nav "Verify your identity", step bar "Step 2 of 5 · Your ID".',
        'No ID type yet: only the ID type field and the notice; no photo tiles; Next disabled.',
        'Passport: one tile "Photo page". Every other type: "Front side" and "Back side" side by side.',
        'A filled tile shows a generic image placeholder (image icon on bgTertiary) with a check in its bottom-right corner, and keeps the same border as an empty tile, never the photo: the server sends no thumbnail back (owner 2026-12-21). Tapping it again retakes that photo. Changing the ID type clears the photos.',
        'Next is enabled once this type\'s photos are in (passport 1, others 2).',
        'A tile tap asks where the photo comes from (sheet "Add the front side" / "Add the back side" / "Add the photo page"): Take a photo (camera icon, "Use your camera now") · Choose from gallery (image icon, "Use a photo already on your phone"; fills the tile).',
        'One photo at a time (owner 2026-12-28): after each photo the person is back here with that tile checked, and taps the other tile for the second side, in either order. The camera never goes on to it by itself.',
        'Take a photo asks for the camera the first time ("Allow camera access": Open Settings / Not now); the gallery needs no camera access.',
        'ID in use (owner 2026-12-18): "It’s linked to another PocoCash account.", then three rows (icon · title · sub · chevron), no footer buttons: Log in to that account (Log in) · I can’t access that number (Change phone number, then Log in with the new number) · Use a different ID (clears the type and photos).',
        'ID failed (owner 2026-12-18): the reason ("Retake the photo page" or "Retake both sides" … "with these in mind:"), three tips (icon rows, not tappable: four corners in view · no glare or shadows · sharp text), and one button "Retake photos" (clears the photos, keeps the type). No "Enter details myself".'],
      states: [['Empty', TUNE + 'user=new, ?page=kyc-id'], ['Chosen (two sides)', 'ID type PhilSys National ID'], ['Front added', 'PhilSys + front'], ['Passport', 'ID type Passport'], ['Passport added', 'Passport + photo page'], ['Added', 'PhilSys + front + back'],
        ['ID in use', TUNE + 'kyc=inuse, then Next'], ['ID failed', TUNE + 'kyc=failed, then Next'], ['Photo source', 'tap a photo tile'], ['Camera access', 'first Take a photo of the visit']],
      data: ['I1 ID types · I4 one upload per photo (side front | back | passport) · I5 POST /kyc/id/check → pass (+ OCR fields) | in_use | failed.'],
      edge: ['Double tap on Next: one I5 call — disable Next and show progress while it runs.', 'Back while I5 runs: drop the result; never open a sheet over another page.', 'An upload fails: the tile shows a retry state (to design).', 'Camera refused at OS level: the access sheet again, Open Settings deep-links to the app settings.'],
      a11y: ['Tiles are buttons labelled with the side and "added" when filled.', 'Disabled Next is aria-disabled; the reason (photos missing) is readable.'],
      boundary: ['Mock: APP.wait(900) + Tune → ID check; FROM_ID sample; camAsked (asked once per visit) — replace with I4 / I5 and the OS permission state.', 'Production-ready: SelectField, UploadTile, Notice, StepBar, Sheet.'],
      accept: ['No ID type: no tiles, Next disabled.', 'Passport shows one "Photo page" tile; other types show Front side + Back side.', 'Next turns on only when the needed photos are in.', 'With one of two photos in, its tile has the check, the other is still empty and the page waits.', 'Changing the type empties the tiles.', 'The first tile tap shows the camera access sheet.',
        'ID in use: each row does what it says; "Use a different ID" empties the form; "I can’t access that number" opens Change phone number.', 'ID failed: one button; Retake keeps the type and empties the tiles.', 'Every Dev Mode state matches; Light and Dark match.'],
      deviation: ['Tile layout and copy are fixed; the ID type list comes from I1.'],
      questions: ['After a passing check the demo writes the sample OCR fields over the chosen type (a passport becomes "PhilSys National ID") — production must keep the chosen type.', '"Log in" in the ID in use sheet: does it log the new account out first?', 'In the demo "Not now" on camera access still counts as asked, so the next tap opens the camera without asking.'] },
    'kyc-camera': {
      purpose: 'The full-screen camera for the ID photos.',
      entry: ['A photo tile on Your ID (after camera access)'],
      exits: ['Shutter keeps the shot and goes back to Your ID, after the first of two sides too', '× closes without a photo'],
      rules: [
        'Fixed dark in both themes; the phone is held sideways, so the title and instruction are turned 90°.',
        'Titles: "Front side of your ID" · "Back side of your ID" · "Photo page of your passport"; the instruction asks to fit the whole ID / page in the frame.',
        'No preview step: each shot is kept at once.',
        'One photo each time it opens (owner 2026-12-28): the other side is another tap on Your ID. A double tap on the shutter is one photo, and its second tap presses nothing on Your ID: a touch within 0.4 s of the shutter doesn’t count.'],
      states: [['Front', TUNE + 'user=new, params {side: "front"}'], ['Back', 'side back'], ['Passport', 'side passport']],
      data: ['I4 POST /kyc/id/photos (multipart: side, idType, image) → photoId.'],
      edge: ['Compress before upload.', 'The tile shows its check only once I4 succeeds; a slow upload shows progress on the tile (to design).', 'Camera busy or missing: back to Your ID with a toast.'],
      a11y: ['× is labelled "Close camera", the shutter "Take photo"; the title is a heading.'],
      motion: ['Only the frame fades in (opacity).'],
      boundary: ['Mock: no real camera; the shutter only marks the side as taken.', 'Production-ready: CS.CameraView mode id (frame, copy, shutter).'],
      accept: ['Each side shows its own title and instruction.', 'The front, the back and a retake each return to Your ID with that tile checked; the other tile stays as it was.', 'A double tap on the shutter takes one photo; after the last one Your ID stays, and Next waits for a tap of its own.', '× returns without changing the tiles.', 'Dark in both themes.'],
      questions: ['No preview / retake after a shot in the demo, but API.md I4 says "Use photo". Which?', 'Manual shutter only, or auto-capture with edge detection?'] },
    'kyc-details': {
      purpose: 'Step 2, continued: check the details read from the ID, or type them in when the ID could not be read.',
      entry: ['Your ID → Next (check passed)', 'Manual: no way in since 2026-12-18 (the ID failed sheet lost "Enter details myself"); kept for a later decision'],
      exits: ['Next (checks pass) → Selfie, step 3', 'Back arrow → Your ID', 'Select fields → their sheets'],
      rules: [
        'When the step is done the full-screen ring shows "+₱500" and the new total (CS.StepReward, about 1.7 s, a tap skips it; once per step), and the next page is there when it leaves (CSD.STEP_ADD, from I2).',
        'Step bar "Step 2 of 5 · Your ID". Intro: "We read these from your ID. Fix anything that’s wrong." — manual: "We couldn’t read your ID. Enter your details exactly as they appear on it."',
        'Read from ID: ID type, ID number, Gender, Date of birth, Address, City arrive filled. Manual: empty except the ID type.',
        'Next checks: ID number at least 4 letters, numbers or dashes · date of birth chosen · 18 or older ("You need to be 18 or older to apply.").',
        'A field error clears as soon as its value changes; a failed Next shows the toast "Check the highlighted fields."'],
      states: [['Read from ID', TUNE + 'user=new, ?page=kyc-details'], ['Manual', 'params {manual: true}'], ['Errors', 'empty the ID number, or pick a birth date under 18, then Next']],
      data: ['I5 OCR fields (prefill) · I1 gender · I6 PUT identity with source ocr | manual (the server checks 18+).'],
      edge: ['The demo counts 18 × 365.25 days; the server must check by calendar date.', 'I6 field errors show on the fields.', 'Double tap on Next: one I6 call.', 'Long addresses wrap at 360 px.'],
      a11y: ['As Basic info: visible labels, errors tied to fields and announced.'],
      boundary: ['Mock: FROM_ID sample in screens-apply.js — replace with I5 fields.', 'Production-ready: TextField, SelectField, StepBar.'],
      accept: ['Read from ID arrives filled with the intro for it; Manual arrives empty with its intro.', 'An ID number of 3 characters, no birth date, or under 18 each shows its error and the toast.', 'Fixing a field removes its error at once.', 'Valid → Selfie.', 'Light and Dark match.'],
      questions: ['Changing the ID type here clears the photos (pick sheet) but Next still goes on to the selfie. Should it send the person back to step 2?', 'Are gender, address and city required? The demo does not check them.'] },
    'kyc-selfie-guide': {
      purpose: 'Step 3 of 5: why a selfie is needed and how to take a good one, before the camera opens.',
      entry: ['Check the details → Next'],
      exits: ['"Open camera" → Selfie camera', 'Back arrow → Check the details'],
      rules: [
        'Owner, 2026-12-22: the selfie starts with a guide instead of opening the camera at once.',
        'Nav "Take a selfie", step bar "Step 3 of 5 · Selfie".',
        '"We’ll compare your face with the photo on your ID to make sure it’s you.", a small selfie ring (CS.SelfieViewfinder size small), then four tips: good light, whole face, look straight ahead, only you.',
        'Shown every time the person comes to step 3, also after going back.'],
      states: [['Default', TUNE + 'user=new, ?page=kyc-selfie-guide']],
      data: ['None: static text.'],
      edge: ['Camera access already refused: ask on "Open camera" (the camera access sheet).', 'Small phones (360 × 640): the tips scroll, the button stays.'],
      a11y: ['The ring is a picture only; the text says the same.'],
      boundary: ['Production-ready.'],
      accept: ['Next on Check the details lands here, with step 3 of 5 on.', '"Open camera" opens the face camera; Back there returns here.', 'Light and Dark match.'],
      questions: ['Should the tips also open from a failed check?'] },
    'kyc-selfie': {
      purpose: 'Step 3 of 5: a selfie with a liveness check.',
      entry: ['Selfie guide → "Open camera"'],
      exits: ['Check passes → Two trusted contacts, step 4', 'Back arrow → Selfie guide'],
      rules: [
        'When the step is done the full-screen ring shows "+₱500" and the new total (CS.StepReward, about 1.7 s, a tap skips it; once per step), and the next page is there when it leaves (CSD.STEP_ADD, from I2).',
        'Full-screen face camera, dark in both themes: back button and "Confirm your identity" on top, an oval, a hint under it. No step bar.',
        'Take: "Keep your face inside the oval" and the shutter. A double tap on it only takes the photo (owner 2026-12-28): "Next" and "Take again" come up in its place and don’t take a touch within 0.4 s of it.',
        'Review: "Make sure your face and eyes are uncovered", "Take again" (back to Take) and "Next".',
        'Checking: both buttons disabled, "Checking your photo…", the oval pulses.',
        'Failed: red oval, "We couldn’t confirm it’s you. Try again in good light, without glasses or a mask."; the shutter takes a new photo (→ Review).'],
      states: [['Take', TUNE + 'user=new, ?page=kyc-selfie'], ['Review', 'params {state: "review"}'], ['Checking', 'params {state: "checking"}'], ['Failed', 'params {state: "failed"}, or ' + TUNE + 'selfie=fail (the first check fails)']],
      data: ['I7 POST /kyc/selfie (image + liveness) → pass | fail, reason.'],
      edge: ['Back during Checking: drop the result.', 'Next is disabled while checking, so a double tap sends one I7.', 'Network fails while checking: back to Review with an error (to design).', 'Camera refused: the camera access sheet.'],
      a11y: ['The hint is a live region (role=status), so each state is read out.', 'Back is labelled "Back", the shutter "Take photo".'],
      motion: ['Only the oval fades in, and pulses (opacity) while checking; no pulse with reduced motion.'],
      boundary: ['Mock: no real camera; the result comes from Tune → Selfie check after 1.5 s (fails only the first check of the visit).', 'Production-ready: CS.CameraView mode face (shared with the phone face check).', 'The liveness SDK is not chosen and may bring its own camera screen.'],
      accept: ['Take → shutter → Review; Take again → Take; Next → Checking → Two trusted contacts.', 'A double tap on the shutter stays on Review, with the photo.', 'Checking disables both buttons.', 'Failed shows the red oval and hint; the shutter goes to Review.', 'Each Dev Mode state matches; dark in both themes.'],
      questions: ['How many failed tries before the person is stopped or sent to manual review?'] },
    'kyc-contact': {
      purpose: 'Step 4 of 5: two trusted contacts, both on one page.',
      entry: ['The selfie check passes'],
      exits: ['Next (all checks pass) → Your account, step 5', 'Back arrow → Selfie'],
      rules: [
        'When the step is done the full-screen ring shows "+₱500" and the new total (CS.StepReward, about 1.7 s, a tap skips it; once per step), and the next page is there when it leaves (CSD.STEP_ADD, from I2).',
        'Nav "Add two contacts", step bar "Step 4 of 5 · Trusted contacts"; intro "We’ll only contact them if we can’t reach you."; small print on SEC rules.',
        'Two grey blocks, one per person (owner, 2026-12-22, option B): "First contact" and "Second contact", each with a full name and a mobile number typed right in the block (no sheet, no extra tap). The two fields are lines split by a divider; the line under a field turns black on focus and red on an error. A green check shows by the title once a block is complete.',
        '"From contacts" by each title opens the phone\'s own (system) contact picker, never a list drawn by the app (owner, 2026-12-22); the chosen name and number fill the block, replacing what was there, and can still be changed. Closing it changes nothing.',
        'A chosen number is tidied (+63 917 … → 0917 …) and emojis leave the name. A landline shows "Choose a mobile number, like 0917 123 4567." at once, the other contact\'s number the "different number" error.',
        'A number has 10 to 12 digits; one that starts with 0 has exactly 11. A pasted +63 is taken off. Emojis are taken out of the name.',
        'The two numbers must differ, however they are written (0917… and 917… are the same): "Use a different number from your first contact."',
        'The person\'s own number is not checked (field list 028).',
        'Next shows every error at once, scrolls to the first one and puts the cursor in it, with the toast "Check the highlighted fields."'],
      states: [['Empty', TUNE + 'user=new, ?page=kyc-contact'], ['Errors', 'Next on the empty page'], ['Same number', 'the same number in both blocks, then Next']],
      data: ['I8 sends both contacts with the application: trustedContacts [{name, mobile}, {name, mobile}].'],
      edge: ['Answers stay while the person goes back and forth in this visit.', 'Long names wrap at 360 px.', 'The picker can’t open: toast "We couldn’t open your contacts. Type the details instead."', 'A contact with several numbers: the system picker lets the person choose one; the browser one doesn’t, so the first mobile number is used.'],
      a11y: ['Each block is a group named by its title; errors are tied to their field and announced.'],
      boundary: ['Mock: answers live in APP.S.kyc — replace with the I2 draft.', 'APP.pickContact: the demo opens the real picker in Chrome on Android (https only); other browsers have none and get a sample contact (CSD.sampleContacts). Production: iOS CNContactPickerViewController, Android ACTION_PICK on phone numbers. The system picker asks for no permission and returns only the chosen contact. Do not request the contacts permission (READ_CONTACTS) or upload the list: Google Play does not allow it for personal loan apps.', 'Production-ready: ContactFields, StepBar, BottomBar.'],
      accept: ['Step bar shows Step 4 of 5.', 'Empty: Next flags all four fields and focuses the first name.', 'The same number twice is blocked, also when one has the leading 0.', 'Choosing from the phone fills both fields; no permission prompt appears.', '6 digits, or a number starting with 0 that is not 11 digits, is blocked.', 'A valid pair opens step 5.', 'Light and Dark match.'],
      questions: ['Is a relationship field needed?'] },
    'kyc-account': {
      purpose: 'Step 5 of 5: the account the loan is sent to, then submit the application.',
      entry: ['Two trusted contacts → Next'],
      exits: ['"Submit application" (valid) → the ring and Your application is in → Done → Home (application in review)', 'Back arrow → Two trusted contacts', 'Bank name → Choose your bank sheet'],
      rules: [
        'A valid account is sent at once, with no confirmation (owner, 2026-12-22); only changing the account later asks (borrow-method).',
        'After I8 succeeds the last ring closes ("All 5 steps done", ₱2,500, about 1.7 s) and turns into a check with "Your application is in" · "We’ll let you know within 2 hours"; it stays until Done (CS.StepReward then; owner, 2026-12-23). A tap before that goes to the check, never past it.',
        'Moved here from borrowing (owner, 2026-12-22). The same form as Withdrawal method: E-wallet | Online bank, see borrow-method.',
        'Nav "Add your account", step bar "Step 5 of 5 · Withdrawal method".',
        'The account is saved for the loan: Borrow shows it under "Send money to" and can still change it.',
        'After submit: account state becomes in review, the answers are cleared, and Done shows Home in review.'],
      states: [['Empty', TUNE + 'user=new, ?page=kyc-account'], ['Errors', 'empty the number, or no bank, then Submit application']],
      data: ['F1 channels · F3 POST account, then I8 POST /kyc/application/submit → userState review; then refresh Home (B2).'],
      edge: ['Double tap on Submit: one F3 and one I8 (Idempotency-Key); the button is off while it runs.', 'Network fails: stay, keep the answers, toast with Retry.', 'After submit Back cannot return to the form (the stack is reset to Home).'],
      a11y: ['As Withdrawal method.'],
      boundary: ['Mock: APP.wait(1200) then APP.set({user: "review"}) — replace with F3 and I8.', 'Production-ready: APP.useMethodForm (shared with Withdrawal method), StepBar, BottomBar.'],
      accept: ['Step bar shows Step 5 of 5.', 'A bad number, no bank, or a short account number shows its error and Submit does not leave.', 'A valid account opens no sheet: Submit ends on Your application is in, and Done lands on Home in review; a double tap submits once.', 'The same account shows on Borrow later.', 'Light and Dark match.'],
      questions: ['The submitted page promises "within 2 hours"; Home in review says "a few minutes". Which?', 'Coins.ph says "Supports loans of ₱50,000 and up", above the ₱40,000 maximum. Hide it?'] },

    /* ——— Change phone number ——— */
    'phone-old': {
      purpose: 'Phone change, step 1: the number the account used.',
      entry: ['Account → the masked number (Manage account) → Change phone number', 'Borrow · Verify sheet → "Use a different number"', 'Log in → "No longer have access to your number?" (underlined; params.from = "login", carried through the flow — owner 2026-11-20)'],
      exits: ['Next (valid) → selfie intro', 'Back arrow'],
      rules: ['"Your previous phone number" · "Enter the number you used for your PocoCash account."', '+63 field, 10 digits starting with 9, shown "917 123 6789".', 'Next checks the format: "Enter your 10-digit mobile number, starting with 9."; the error clears on change.'],
      states: [['Default', '?page=phone-old'], ['Format error', 'delete a digit, then Next']],
      data: ['N1 POST /phone-change {oldPhone} → changeId; error NO_MATCH.'],
      edge: ['NO_MATCH: error on the field (copy to write) and a try limit.', 'Double tap on Next: one N1.'],
      boundary: ['Mock: the number is prefilled (917 123 6789) and any valid format passes.', 'Production-ready: PageHead, TextField.'],
      accept: ['A 9-digit number shows the error; typing clears it.', 'A valid number opens the selfie intro.', 'Light and Dark match.'],
      questions: ['API.md Q6: logged in only, or also for people who lost their number? If logged in, why ask for the old number?', 'NO_MATCH copy and how many tries.'] },
    'phone-selfie': {
      purpose: 'Explains the face check before the camera opens.',
      entry: ['Change phone · old number → Next'],
      exits: ['Next → face check', 'Back arrow'],
      rules: ['"Take a selfie" · "To protect your account, we need to check it’s really you." with a still viewfinder; nothing to fill in.'],
      data: ['None.'],
      boundary: ['Production-ready: PageHead, SelfieViewfinder.'],
      accept: ['Next opens the face camera.', 'Light and Dark match.'],
      questions: ['Keep this page? The KYC selfie opens the camera with no intro.'] },
    'phone-face': {
      purpose: 'A face check that proves the person owns the account before the number changes.',
      entry: ['Selfie intro → Next'],
      exits: ['Check passes → new number', 'Back arrow → selfie intro'],
      rules: ['The same face camera as the KYC selfie: Take → shutter → Review ("Take again" / "Next") → Checking (buttons disabled) → new number, or Failed (red oval; the shutter takes it again).'],
      states: [['Take', '?page=phone-face'], ['Review', 'params {state: "review"}'], ['Checking', 'params {state: "checking"}'], ['Failed', 'params {state: "failed"}, or ' + TUNE + 'selfie=fail']],
      data: ['N2 POST /phone-change/{id}/face (image + liveness) → pass | fail.'],
      edge: ['Back during Checking: drop the result.', 'The change id expires: start again from the old number (to design).', 'Repeated failures: offer Contact us (to design).'],
      a11y: ['As the KYC selfie: the hint is a live region; buttons labelled.'],
      boundary: ['Mock: result from Tune → Selfie check after 1.5 s; its own try counter.', 'Production-ready: CS.CameraView mode face.'],
      accept: ['Each state matches the KYC selfie\'s.', 'A pass opens the new number page.', 'Dark in both themes.'],
      questions: ['How many tries, and what then?'] },
    'phone-new': {
      purpose: 'Phone change, last step: enter the new number and confirm it with a code.',
      entry: ['Face check passes'],
      exits: ['Correct code → Your number is updated (phone-done)', 'Back arrow: from the code back to entering the number, from there back to the page before'],
      rules: [
        'Enter: "Your new phone number" · "We’ll send a verification code to this number."; +63 field; "Send code" checks the format and that it is not the previous number ("This is your previous number. Enter the new one.").',
        'Code: "Enter the 6-digit code sent to your new number +63 ••• ••• 1234", six boxes, the ways to get the code, then on the right the button "Resend in 0:59" (off until it says "Resend"), the same as the log in code (owner, 2026-12-25); no bottom bar.',
        '"Get the code another way": SMS · Call · Viber · WhatsApp; tapping one sends a new code that way (toast "We sent a new code by Viber.").',
        'The 6th digit confirms: the feedback page phone-done, and Manage account shows the new masked number.'],
      states: [['Enter', '?page=phone-new'], ['Same number', 'enter 917 123 6789, then Send code'], ['Code', TUNE + 'auto=0 + params {code: true}']],
      data: ['N3 POST /phone-change/{id}/new-number {newPhone, channel} → otpId, resendIn; SAME_AS_OLD, IN_USE · N4 POST …/confirm {otpId, code} → phoneMasked.'],
      edge: ['Wrong code (N4): red boxes and copy like the borrow code sheet (to design); lock after too many.', 'IN_USE: error on the number field (copy to write).', 'Resend counts down from resendIn and turns on at 0.', 'Double tap on Send code / the channel chips: one N3 each.'],
      boundary: ['Mock: the code types itself (427815) unless auto=0; any 6 digits pass; the countdown text never changes; the masked number always starts "0917".', 'Production-ready: PageHead, TextField, OTP, PillButton, Chip.'],
      accept: ['Bad format and the previous number each show their error.', 'Send code switches to the code view with the masked new number.', 'A channel chip shows its toast.', 'The back arrow on the code returns to the number field, with the number still in it.', 'The 6th digit opens Your number is updated with the new number.', 'Light and Dark match.'],
      questions: ['Copy for a wrong code, a locked code and IN_USE.', 'The feedback page and Manage account show the first 4 and the last 4 digits of the new number.'] },
    'account-deleted': {
      purpose: 'Confirms the account is gone.',
      entry: ['Delete my account → Verify it’s you: the code is right'],
      exits: ['"Close" → Home, logged out'],
      rules: ['Owner, 2026-12-23: a page, not a toast. No back arrow. "Your account is deleted" · "Your loan history and data are removed."'],
      states: [['Default', TUNE + 'user=guest, ?page=account-deleted']],
      data: ['None: static text, shown once O2 answers 204. The session is already over.'],
      edge: ['A back gesture does what Close does.'],
      boundary: ['Production-ready: Result.'],
      accept: ['Close lands on Home, logged out.'] },
    'phone-done': {
      purpose: 'Confirms the new number, the one to log in with.',
      entry: ['Change phone · new number: the code is right'],
      exits: ['"Done" → Manage account with the new number; started from Log in → Log in with the new number filled in'],
      rules: ['Owner, 2026-12-23: a page, not a toast. No back arrow. "Your number is updated" · "Use 0917 ••• 1234 to log in from now on."'],
      states: [['Default', '?page=phone-done']],
      data: ['N4 phoneMasked.'],
      edge: ['A back gesture does what Done does: the code page is gone.'],
      boundary: ['Production-ready: Result.'],
      accept: ['Shows the new masked number.', 'Done lands on Manage account, or on Log in when it started there.'] },

    /* ——— Borrow ——— */
    borrow: {
      purpose: 'Order one new loan: choose the amount, see the cost, agree, and get the money. Each loan stands on its own.',
      entry: ['Home → Borrow (offered only with no loan open or on its way (owner, 2026-12-22: one at a time))'],
      exits: ['"Get ₱x" (agreement ticked) → Verify sheet', 'Pencil → Enter amount sheet', '"Payment schedule" → schedule sheet', '"Send money to" row → Withdrawal method', 'Loan Agreement / Loan Disclosure Statement links → Legal', 'Back arrow → Home'],
      rules: [
        'The dark top stays put: back bar "Borrow", "Disbursement amount", the amount with a pencil, the slider (₱500 to max, step ₱100), the term chips, and the ends of the slider (₱500 and the max, ₱40,000).',
        'The sheet rises over it: Order details, the promo box, Send money to (wallet · masked number), the legal line (owner 2026-12-23). No tabs.',
        'Perks (owner 2026-11-21, every term): one box of fixed height (48, 2 lines, centred) where "Pay on time to borrow a bigger amount next time." shows first and "Settle early and we waive 100% of the final payment’s interest & fees." slides up after 3.5 s, looping; nothing below moves.',
        'Order details, the same rows on every term (owner 2026-11-21, 2026-12-23): Loan term 180 days and First payment (its date), then "View payment schedule", where the amount of each payment is. No first payment amount, no final payment, no loan amount, no Daily fee, no "Every 15 days".',
        'Dragging updates the amount, rows and button live; the order amount is saved when the finger lifts. The amount never goes above the max.',
        'Account no longer supported (generic, never names the old account): a negative Notice "We can’t send money to your current account anymore. Choose a new one to get your loan." and the row "Choose where we send your money" · "Tap to choose an e-wallet or bank". Get opens the sheet "Choose a new account first" (Change account → Withdrawal method, nothing prefilled; Not now closes); no order until a new account is saved.',
        'Button "Get ₱x". Agreement not ticked: tapping it shows "Please tick the box to agree first." under the box; ticking removes it.'],
      states: [['Default', '?page=borrow'], ['Agreement nudge', 'tap Get without ticking'], ['6 / 8 payments', 'tap the term chips'], ['Account no longer supported', TUNE + 'payout=unsupported'], ['Dark', TUNE + 'theme=dark']],
      data: ['C1 GET /offer (min, max, step, default, terms, canBorrow) · D1 POST /quotes on each amount / term change, after the finger lifts · F2 default account · M2 legal line · E2 documents behind the links.'],
      edge: ['D1 slow: keep the old rows, mark them updating; "Get" never uses a stale quote (QUOTE_EXPIRED → re-quote).', 'C1 canBorrow false (a loan open or on its way, account state): do not show the order; show the reason (to design).', 'Offer max below the saved amount: clamp to max.', '₱40,000 and long wallet names fit at 360 px.'],
      content: ['Fixed: labels, the nudge, the two promo lines. Server: amounts, dates, max, legal line.', '"Pay", never "repay"; no credit-line words (see questions).'],
      a11y: ['The slider has role slider, min, max and the value read as pesos, and works with a keyboard.', 'The tick box is a checkbox labelled by the sentence; the two links inside are separate links.', 'Term chips are a single-choice group.'],
      motion: ['The dark top stays still, except a pull down on it: the sheet and the top\'s content move down together with a give and spring back; the App bar never moves. A pull on the white sheet moves only the sheet (owner 2026-11-20). The sheet and its blocks rise in (CS.Rise). While dragging only this page re-draws (perf rule).'],
      boundary: ['Mock: D.plan / D.planFor compute the rows, D.credit gives the max, D.wallet the account — replace with C1 / D1 / F2.', 'Production-ready: HomeStage, HomeOrderHeader, AmountSlider, TermChips, OrderDetails, Consent, BottomBar.'],
      accept: ['The top shows the amount, slider, chips and the ends of the slider.', 'Dragging changes the amount, rows and button together; the slider stops at the max.', 'Every term shows the same two rows and the promo box (the lines take turns, Order details never moves).', 'The first payment date matches the schedule sheet.',
        'Get without the tick shows the nudge; ticking clears it; with the tick Get opens Verify.', 'Send money to opens Withdrawal method; the links open the documents.', 'Every Dev Mode state matches; Light and Dark match.'],
      deviation: ['Order and copy are fixed; the term chips may go (see questions).'],
      questions: ['Terms: every term is 180 days with a final payment on day 180 (owner 2026-11-21); is the 3 / 6 / 8 list itself final?', '"Disbursement amount" is on PRODUCT.md\'s "still to look at" list.',
        'Should the agreement tick stay ticked if the person leaves and comes back? The demo keeps it for the visit.', 'The page opens by link even when borrowing is not allowed — what should it show?'] },
    schedule: {
      purpose: 'Every payment of the quoted loan, with its breakdown.',
      entry: ['Borrow → Payment schedule'],
      exits: ['"Got it" or swipe down closes'],
      rules: ['Tall sheet. No intro line (owner, 2026-12-25): the promo tag comes first, then every payment.',
        'Each row: "Payment n · Nov 27" (or "Final · …"; the year only when not this year) with its principal; under it Interest and Service fee, each next to its struck price before the discount.',
        '3 payments only: "Enjoy a 100% waiver on the final payment’s interest & fees when you settle early."'],
      states: [['3 payments', 'APP.open("schedule", {amount: 10000})'], ['6 payments', 'term 1'], ['8 payments', 'term 2']],
      data: ['D1 payments (date, principal, interest, serviceFee, interestWas, serviceFeeWas, notes.earlySettle) — reuse the Borrow page\'s quote.'],
      a11y: ['A struck price is read as "was ₱x", not as a second amount.'],
      boundary: ['Mock: D.planFor and D.was (+25 %) — replace with D1.', 'Production-ready: PaymentSchedule.'],
      accept: ['Each row\'s principal + interest + fee equals that payment; all payments add up to the Borrow total.', 'The promo shows on 3 payments only.', 'Each term state matches Dev Mode; Light and Dark match.'],
      questions: ['Is there a real "price before the discount"? The demo invents +25 %, and a struck price must be true.'] },
    amount: {
      purpose: 'Type an exact amount instead of dragging.',
      entry: ['Borrow → pencil next to the amount'],
      exits: ['Confirm saves and closes; Borrow takes the new amount', 'Swipe down closes without a change'],
      rules: ['"How much do you need?" with ₱, digits only, starting with the current amount; the keyboard opens.',
        'Helper "Borrow ₱500 – ₱x"; out of range the field turns red with "Enter an amount from ₱500 to ₱x." and Confirm is disabled.',
        'Chips ₱5,000 · ₱10,000 · ₱20,000 (only those up to the max) and Max; the chip equal to the value is on.'],
      states: [['Default', 'APP.open("amount", {max: 40000})'], ['Out of range', 'type 100']],
      data: ['C1 min / max / step / chips. Nothing is sent on Confirm; Borrow re-quotes (D1).'],
      edge: ['Empty field: no red, but Confirm disabled.', 'The keyboard must not cover Confirm.', 'Pasted "₱5,000": digits kept.'],
      boundary: ['Production-ready: TextField, Chip.'],
      accept: ['Opens with the current amount and the keyboard.', '100 and max + 1 show the error and disable Confirm.', 'Chips above the max are hidden; Max fills the max.', 'Confirm updates the Borrow page.'],
      deviation: 'Amounts go up in steps of ₱100 (owner, 2026-12-23): ₱12,222 shows "Use steps of ₱100, like ₱12,200." and Confirm is off.' },
    verify: {
      purpose: 'Confirm the loan with a one-time code, or with a face check after more than 30 days.',
      entry: ['Borrow → "Get ₱x" with the agreement ticked'],
      exits: ['"Get verification code" → Enter code sheet', 'Face check: "Open camera" → Verify · face check (borrow-face)', '"Use a different number" → Change phone number (leaves the order)', 'Swipe down → Borrow'],
      rules: ['"To confirm your loan, we’ll send a 6-digit code to +63 ••• ••• 6789."',
        'After more than 30 days (owner, 2026-12-28): the same pop-up says "It’s been a while. Take a quick selfie to confirm your loan." over the selfie ring, with one button, "Open camera". No code, and no guide page before the camera.', 'Send fails: red notice "We couldn’t send the code. Check your signal and try again." and the button becomes "Try again".'],
      states: [['Default', 'APP.open("verify", {amount: 10000})'], ['SMS failed', TUNE + 'otp=fail, then Get verification code (fails the first time)'], ['Face check', TUNE + 'check=face']],
      data: ['D1 check: code | face says which one shows; the phone never counts the days.', 'B1 masked phone · A1 POST /auth/otp/send purpose borrow → otpId, resendIn; SEND_FAILED, LOCKED.'],
      edge: ['Double tap: one A1.', 'LOCKED: show when to try again (to design).'],
      boundary: ['Mock: APP._sent makes only the first send of the visit fail.'],
      accept: ['The masked number is shown, never the full one.', 'Get verification code opens Enter code.', 'SMS failed shows the notice and "Try again"; the retry works.', 'With check=face the pop-up never asks for a code; "Open camera" opens the camera.'],
      questions: ['Should "Use a different number" really leave the order half-way for the phone change?', 'What are the 30 days counted from: the last face check, the last loan or the last log in?'] },
    'borrow-face': {
      purpose: 'The face check that confirms an order after more than 30 days.',
      entry: ['Verify it’s you (face check) → "Open camera"'],
      exits: ['Check passes → Submitting (in the camera’s place, so Back can’t return to it)', 'Back arrow → Borrow, with the amount and the tick kept'],
      rules: ['Owner, 2026-12-28: ordering after more than 30 days asks for a face check, not a code.', 'The same camera as kyc-selfie: Take, Review (Take again / Next), Checking, Failed (red oval, the shutter takes a new photo).'],
      states: [['Take', '?page=borrow-face'], ['Review', 'params {state: "review"}'], ['Checking', 'params {state: "checking"}'], ['Failed', 'params {state: "failed"}, or ' + TUNE + 'selfie=fail (the first check fails)']],
      data: ['E3 POST /loans/face (image + liveness) → pass | fail and a token; then E1 with faceToken in place of otpId and code.'],
      edge: ['Back during Checking: drop the result, no loan is sent.', 'QUOTE_EXPIRED after the check: back to Borrow with a fresh quote; the passed check still counts (to design).', 'Camera access refused: ask on "Open camera" (the camera access sheet).'],
      a11y: ['As kyc-selfie.'],
      boundary: ['Mock: no real camera; the result comes from Tune → Selfie check after 1.5 s.', 'The server must refuse E1 without a passed check when D1 said face.'],
      accept: ['Failed sends no loan and the shutter takes a new photo.', 'Passed opens Submitting with the amount and term just ordered.', 'Back lands on Borrow with nothing lost.'],
      questions: ['How many failed tries before ordering is stopped, and does a code come instead?'] },
    code: {
      purpose: 'Enter the 6-digit code; the 6th digit submits the loan.',
      entry: ['Verify → Get verification code'],
      exits: ['6th digit, correct → the sheet closes and Submitting opens', 'Swipe down → Borrow'],
      rules: ['"We sent it to +63 ••• ••• 6789."; six boxes; the keyboard opens; SMS autofill (one-time-code).',
        'Wrong code: red boxes and "Incorrect code. Please try again."; typing clears the error.',
        '"Resend code in 0:59" counts down; at 0 "Resend code" sends again (toast "We sent a new code.") and restarts at 0:59.'],
      states: [['Default', 'APP.open("code", {amount: 10000})'], ['Wrong code', TUNE + 'otp=wrong (the first code is wrong)']],
      data: ['E1 POST /loans {quoteId, withdrawalAccountId, agreementVersion, disclosureVersion, otpId, code} on the 6th digit, with an Idempotency-Key → WRONG_CODE, QUOTE_EXPIRED, CANNOT_BORROW · A1 for Resend.'],
      edge: ['WRONG_CODE with triesLeft; LOCKED after too many (copy to design).', 'QUOTE_EXPIRED: back to Borrow with a fresh quote and a toast (to design).', 'Network fails: keep the code, offer Retry; never two loans (same Idempotency-Key).', 'Pasting 6 digits submits once.'],
      a11y: ['One input labelled "Verification code"; the error is announced.'],
      boundary: ['Mock: any 6 digits pass; APP._wrongDone fails only the first code.', 'Production-ready: OTP, Sheet.'],
      accept: ['A correct code opens Submitting.', 'Wrong code shows the red state; typing clears it.', 'The countdown reaches 0 and Resend restarts it with the toast.'] },
    'borrow-submitting': {
      purpose: 'Shows the loan request being sent.',
      entry: ['Enter code → 6th digit', 'Verify · face check → the check passes'],
      exits: ['On its own → Submitted (the stack is replaced, so Back cannot return here)'],
      rules: ['No back arrow. Art, then the card "Submitting your loan request…" with "₱x to <chosen account>" and the chosen term (APP.S.order.term / .method), a progress bar and "Please keep the app open."',
        'The progress fills in steps (about 0.7 s and 1.5 s); Submitted opens at about 2.1 s.', 'The art stays at the top; the card keeps 12 to the screen bottom (owner 2026-11-20); on a short screen they stack and the page scrolls.'],
      states: [['Default', '?page=borrow-submitting']],
      data: ['The E1 call started from the code sheet (or once the face check passed); move on when it returns, not on a timer.'],
      edge: ['E1 fails here (network, CANNOT_BORROW): error with Retry or back to Borrow (to design).', 'The app goes to the background: on return read the loan (G1 / G2), never send E1 again.', 'Hardware back is ignored.'],
      boundary: ['Mock: timers and fixed rows.', 'Production-ready: SubmittingCard, Art.'],
      accept: ['No back arrow; the progress fills; Submitted opens by itself.', 'The rows show the real amount, account and plan.'],
      questions: ['The amount on Loan details and Home still comes from data.js (₱10,000), not the order.'] },
    'borrow-done': {
      purpose: 'Confirms the loan request is in.',
      entry: ['Submitting finishes'],
      exits: ['By itself after 5 seconds, or "Done (5s)" at once → Home with the loan being sent', '"Yes" → Rate us on Google Play? sheet · "No" → Sorry to hear that sheet, both over this page'],
      rules: ['No back arrow. "Your loan request is in" · "We’ll review it and send your money, usually within 2 hours."', 'What was ordered, in a grey block (owner 2026-12-23): Amount, Send to (masked), First payment (amount · date).',
        '"Enjoying PocoCash?" Yes / No sits on the page (it used to be a sheet over Home): once answered it says "Thanks for your feedback." in the same place and nothing moves.',
        'Home by itself after 5 seconds, the count in the button: "Done (5s)" … "Done (1s)" (owner, 2026-12-28). It waits while the rating pop-up or Contact us is open or another app is in front, and starts again from 5.'],
      states: [['Default', '?page=borrow-done, params {amount: 10000}'], ['Counting down', 'order a loan: params {auto: true}']],
      data: ['Amount, account, first payment and ETA from the E1 response · P1 rating.askAfterBorrow decides whether the question shows.'],
      edge: ['A back gesture does what Done does.'],
      boundary: ['Mock: Done writes Tune (loan=sending) and reloads on Home — replace with a Home refresh (B2).', 'Production-ready: Result.'],
      accept: ['Shows the amount, account and first payment just ordered.', 'The question shows only when P1 says so.', 'Done, or 5 seconds, lands on Home with the loan being sent, with no sheet.', 'With a pop-up open the page stays as long as it is open.'] },
    loan: {
      purpose: 'Details of a loan that is being sent, being sent again, or whose transfer failed.',
      entry: ['Home’s top while a loan is being sent: the line under the amount (with a chevron)', 'Loan history → the pending loan (when on)', 'Inbox → View loan (messages are off for now)'],
      exits: ['Back arrow', 'Failed: "Change withdrawal method" → Withdrawal method (fix)', 'An active / overdue loan id opens its Loan record instead'],
      rules: [
        'Status card: badge Sending / Not sent (red), the amount, and "To <account>" (after a fix, the new one) or, when failed, "Applied <date>". No in review state (owner 2026-12-25).',
        'Tracker — being sent: "Sending your money · To <account> · usually within 2 hours", Submitted · Sending · Done. Sending again: "Sending your money again · To <account> · usually within 2 hours". Failed (red): "We couldn’t send your money · Change your withdrawal method to try again".',
        'Details: First payment, Loan term "180 days · pay every 15 days", Loan date, Send to.',
        'A "While you wait" banner, except when failed. The bottom button only when failed.'],
      states: [['Being sent', TUNE + 'loan=sending, ?page=loan'], ['Transfer failed', TUNE + 'loan=failed'], ['Sending again', TUNE + 'loan=resending']],
      data: ['G2 GET /loans/{id} (state, tracker, amount, account, first payment, loan date) · P2 banner (placement loan-waiting).'],
      edge: ['The state changes while open (sent, declined): refresh on return to the app; a declined loan is not designed here.', 'G2 fails: system error with Retry.'],
      boundary: ['Mock: D.pending (its account after a fix comes from the saved order); the tracker copy is in the screen — use G2.', 'Production-ready: LoanStatusCard, Tracker, KVs, Banner.'],
      accept: ['Each state shows its badge, tracker and details as in Dev Mode.', 'Only Failed has the bottom button, and it opens Withdrawal method in fix mode.', 'Only Failed hides the banner.', 'Light and Dark match.'],
      questions: ['Loan term reads "180 days" for every term (owner 2026-11-21).'] },
    'borrow-method': {
      purpose: 'Choose where the loan is sent: an e-wallet or a bank account.',
      entry: ['Borrow → "Send money to" (the account is first added in step 5 of applying: kyc-account)', 'Account → "Where we send your loan" (after a failed transfer: fix)', 'Loan details (failed) or the Home failed card → "Change withdrawal method" (fix)'],
      exits: ['Save (valid) → "Is this account correct?" sheet → "Confirm" → selfie guide → face check passes → Your account is changed (method-done) → Done → the page it was opened from — fix: the loan becomes "sending again" to the new account: Home\'s card shows badge "Sending again" and "Method changed · sending to <account>", Loan details the Sending-again tracker (owner 2026-11-20)', '"Edit", the close button or a drag down → the form, as it was', 'Back arrow without saving', 'Bank name → Choose your bank sheet'],
      rules: [
        '"Where should we send your money?" · "Your loan will be sent to this account."; segmented E-wallet | Online bank (switching clears the errors).',
        'E-wallet: Maya, GCash, Coins.ph ("Supports loans of ₱50,000 and up"), GrabPay, ShopeePay, Omnipay with radios; GCash and its number start selected. Field "Account number" (owner, 2026-12-22: the same label as for a bank, no +63), filled in with the person\'s own mobile number; takes 9… (10 digits) or 09… (11 digits); helper "Use the mobile number linked to your <wallet> account."',
        'Online bank: Bank name (opens the list) and Account number (digits, 8–16: field list 028).',
        'A valid account is read back before it is saved (owner, 2026-12-22): a sheet with the logo, the name, E-wallet or Bank account, and the whole number in groups (CS.AccountCheck), never masked. Then a selfie with a liveness check (method-selfie-guide, method-selfie); the account is saved only once it passes. The same after a failed transfer (fix).',
        'Save checks the visible tab only. Errors: "Enter the mobile number of your <wallet> account, like 09171234567." · "Choose your bank." · the account number\'s own error (8–16 digits). They clear on change.'],
      states: [['E-wallet', '?page=borrow-method'], ['Error', 'empty the number, then Save'], ['Online bank', 'tap Online bank'], ['Confirm account', 'a valid account, then Save'], ['Fix (after a failed transfer)', TUNE + 'loan=failed + params {fix: true}']],
      data: ['F1 channels (cached) · F2 current account (prefill) · F5 face check, then F3 POST account once it passes · F4 retry the transfer right after F3 when opened in fix mode.'],
      edge: ['F3 field errors show on the fields.', 'F4 fails: stay, keep the account, toast with Retry.', 'Double tap on Confirm: one selfie guide opens.', 'Leaving before the check passes: nothing is saved.', 'Long bank names wrap at 360 px.'],
      a11y: ['The segmented control is a tab list; wallets are a radio group.'],
      boundary: ['Mock: WALLETS / BANKS lists; Save writes APP.S.order.method (kept in sessionStorage for the demo, MOCK F3); APP._bank global.', 'Production-ready: Segmented (MaskTrack), ListRow, TextField.'],
      accept: ['Switching tabs clears errors.', 'A bad number, no bank, or a short account number each show their error; Save does not leave.', 'A valid Save opens the sheet with the same name and number; Edit keeps what was typed; Confirm opens the selfie guide; a passed check opens Your account is changed (normal / fix).', 'Fix: back on Home the failed card is replaced by the sending-again card with the new account.', 'Every state matches Dev Mode; Light and Dark match.'],
      questions: ['One saved account or a list (API.md Q7)? Does Save change the default or only this loan?', 'Coins.ph says "loans of ₱50,000 and up", above the ₱40,000 maximum. Hide it?'] },
    'method-selfie-guide': {
      purpose: 'Changing the withdrawal account: why a selfie is needed, before the camera opens.',
      entry: ['Withdrawal method → Save → "Is this account correct?" → "Confirm"'],
      exits: ['"Open camera" → face check', 'Back arrow → Withdrawal method, as it was typed'],
      rules: ['Owner, 2026-12-22: a changed account needs a liveness check, the same as step 3 of applying (kyc-selfie-guide): the ring, the four tips. No step bar.',
        '"Before we change your account, we’ll compare your face with the photo on your ID to make sure it’s you."',
        'Not while applying: step 5 submits with no confirmation and no second selfie.'],
      states: [['Default', '?page=method-selfie-guide']],
      data: ['None: static text.'],
      edge: ['Camera access refused: ask on "Open camera" (the camera access sheet).'],
      a11y: ['The ring is a picture only; the text says the same.'],
      boundary: ['Production-ready.'],
      accept: ['Confirm opens this page once, also on a double tap.', 'Back keeps the typed account and nothing is saved.', 'Light and Dark match.'],
      questions: [] },
    'method-done': {
      purpose: 'Confirms where the money goes from now on.',
      entry: ['Changing the account: the face check passes (method-selfie)'],
      exits: ['"Done" → the page Withdrawal method was opened from: Borrow, Account, Home or Loan details'],
      rules: ['Owner, 2026-12-23: a page, not a toast. No back arrow. "Your account is changed", the new account masked (Send to).',
        'Changed: "We’ll send your next loan here."', 'After a failed transfer (fix): "We’re sending your money again, usually within 2 hours." and the Amount.'],
      states: [['Changed', '?page=method-done'], ['Sending again', TUNE + 'loan=failed + params {fix: true}']],
      data: ['The account F3 returns; after a failed transfer the amount and ETA F4 returns.'],
      edge: ['A back gesture does what Done does: the form, the guide and the camera are gone.'],
      boundary: ['Production-ready: Result.'],
      accept: ['Shows the account just saved.', 'Done lands where the change was started, which shows the new account.'] },
    'method-selfie': {
      purpose: 'The face check that lets a new withdrawal account be saved.',
      entry: ['Selfie guide → "Open camera"'],
      exits: ['Check passes → Your account is changed (method-done)', 'Back arrow → Selfie guide'],
      rules: ['The same camera as kyc-selfie: Take, Review (Take again / Next), Checking, Failed (red oval, the shutter takes a new photo).',
        'Passed: the account is saved, and after a failed transfer the loan is sent again; then method-done.'],
      states: [['Take', '?page=method-selfie'], ['Review', 'params {state: "review"}'], ['Checking', 'params {state: "checking"}'], ['Failed', 'params {state: "failed"}, or ' + TUNE + 'selfie=fail (the first check fails)']],
      data: ['F5 POST /withdrawal/accounts/face (image + liveness) → pass | fail and a token; F3 needs the token; then F4 after a failed transfer.'],
      edge: ['Back during Checking: drop the result, nothing is saved.', 'F3 fails after a pass: back to Withdrawal method with the error (to design).'],
      a11y: ['As kyc-selfie.'],
      boundary: ['Mock: no real camera; the result comes from Tune → Selfie check after 1.5 s.', 'The server must refuse F3 without a passed check.'],
      accept: ['Failed saves nothing.', 'Passed opens Your account is changed with the new account.'],
      questions: ['How many failed tries before the change is stopped?'] },
    banks: {
      purpose: 'Search and pick a bank.',
      entry: ['Withdrawal method → Online bank → Bank name'],
      exits: ['Tapping a bank fills Bank name and closes', 'Swipe down closes without a change'],
      rules: ['Full-height sheet that keeps its height while searching; "Search bank name" filters every bank, ignoring case.', 'A–Z letter headers; logo, name, radio; the chosen bank is ticked.', 'No match: art, "No matching banks found" and "Check the spelling…".'],
      states: [['List', 'APP.open("banks")'], ['No results', 'type "zzz"']],
      data: ['F1 banks (code, name, logoUrl).'],
      edge: ['Missing logo: the landmark icon.', 'Consider ignoring dots and spaces ("B.D.O").'],
      a11y: ['Rows are a radio group; letter headers are skipped by screen readers or marked as headings.'],
      motion: ['The first 12 rows draw while the sheet slides up and the rest once it is up; logos are preloaded when Withdrawal method opens (43 rows at once dropped frames on a phone).'],
      boundary: ['Mock: BANKS in screens-borrow.js — replace with F1.', 'Production-ready: SearchField, LetterHeader, ListRow, EmptyState.'],
      accept: ['All 43 banks are listed under their letters once the sheet is up.', '"bpi" shows BPI and BPI BanKo; "zzz" shows the empty state.', 'Picking fills Bank name and ticks it next time.', 'Light and Dark match.'] }
  };
  var BY = {};
  SECTIONS.forEach(function (s) { s.pages.forEach(function (p) { p.section = s.id; p.kind = p.kind || (p.tab && !p.js ? 'tab' : 'screen'); p.code = p.code || (p.tab && !p.js ? p.tab : p.id); if (HANDOFF[p.id]) p.handoff = HANDOFF[p.id]; BY[p.id] = p; }); });
  /* url(page, state, root): the app's address for a page (root: the app repo's top folder as Dev Mode serves it) */
  function url(p, st, root) {
    var q = new URLSearchParams(BASE);
    new URLSearchParams((st && st.q) || p.q || '').forEach(function (v, k) { q.set(k, v); });
    if (p.page) q.set('page', p.page);
    if (p.tab && p.tab !== 'home') q.set('tab', p.tab);
    var params = (st && st.params) || p.params; if (params) q.set('params', JSON.stringify(params));
    var me = (document.querySelector('script[src*="data/pages.js"]') || {}).src, v = me && /[?&]v=(\w+)/.exec(me);
    var top = window.DM_ROOT || '../';
    if (v && (!root || root === top)) q.set('v', v[1]);
    return (root || top) + 'app/index.html?' + q.toString();
  }
  /* pages of the code that are no page of their own: kyc-reapply is kyc-info with last time's answers, its state "Reapply" */
  var NOT_PAGES = ['kyc-reapply'];
  /* settings of the app no state here needs: the way into something that is a page here (the "ID in use" sheet, a first opening …), and the demo's own tools. A value at a time, so a new one is noticed */
  var NOT_STATES = ['kyc=inuse', 'kyc=failed', 'selfie=fail', 'open=first', 'open=later', 'who=new', 'who=returning', 'net=slow', 'theme=system', 'lang=pseudo', 'keyboard=on', 'spring'];
  return { BASE: BASE, TAB_PARAM: 'tab', notPages: NOT_PAGES, notStates: NOT_STATES, sections: SECTIONS, byId: BY, url: url, js: function (p, st) { return (st && st.js) || p.js || ''; } };
})();
