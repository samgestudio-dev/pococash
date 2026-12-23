/* PocoCash Dev Mode — changes since the new-package baseline (iterations.js), recorded like GitHub pull requests (owner, 2026-12-23).
   Rules (tools/changes.mjs checks them):
   · One entry = one change with ONE purpose. Two purposes = two entries, even in the same request or the same push. No version numbers.
   · title says what changed. One type label, one or more area labels (where it is in the app).
   · open = done, not pushed yet: more changes to the same thing before the push go into the same entry.
     merged = pushed: never edited again. A later change to the same thing is a NEW entry with `related: [n]`.
   · Commits name their entry with a line "Change: #n". `node tools/changes.mjs merge` (at a push) turns open into merged: date + commits.
   Newest first. Fields: id · title · type · areas · state · merged · commits · why · verify [] · pages [ids of pages.js] · components [names] ·
   scenarios [ids] · figma [node ids] · api (what the backend / native side must do) · related [ids]. Texts are { zh, en }. */
window.DM_CHANGES = {
  types: [
    { id: 'feature', name: { zh: '新功能', en: 'Feature' }, tone: 'add' },
    { id: 'improvement', name: { zh: '优化', en: 'Improvement' }, tone: 'ui' },
    { id: 'fix', name: { zh: '修复', en: 'Fix' }, tone: 'remove' },
    { id: 'removal', name: { zh: '移除', en: 'Removal' }, tone: 'edit' },
    { id: 'docs', name: { zh: '文档', en: 'Docs' }, tone: '' }],
  areas: [
    { id: 'home', name: { zh: '首页', en: 'Home' } },
    { id: 'login', name: { zh: '登录', en: 'Log in' } },
    { id: 'apply', name: { zh: '填资', en: 'Applying' } },
    { id: 'borrow', name: { zh: '借款', en: 'Borrow' } },
    { id: 'pay', name: { zh: '还款', en: 'Pay' } },
    { id: 'account', name: { zh: '账户', en: 'Account' } },
    { id: 'help', name: { zh: '帮助', en: 'Help' } },
    { id: 'global', name: { zh: '全局', en: 'Whole app' } },
    { id: 'devmode', name: { zh: 'Dev Mode', en: 'Dev Mode' } }],
  items: [
    { id: 3,
      title: { zh: 'Token 分成 Primitive 和引用两层，标出没用到的', en: 'Tokens are split into Primitive and Reference, and unused ones are marked' },
      type: 'improvement', areas: ['devmode'],
      state: 'open',
      why: { zh: '“其它”一类里塞了 100 多个 token，看不出哪些是基础值、谁引用了谁，也看不出紫色整套没用到。', en: '“Other” held over 100 tokens, with no way to tell the base values, what points to what, or that the whole purple ramp is unused.' },
      verify: [
        { zh: '左边分两组：基础值 Primitive、引用；每组按用途分类，色板再按色阶分段', en: 'Two groups on the left, Primitive and Reference, each by purpose; colours have a section per ramp' },
        { zh: '每个引用写明浅色、深色各指向哪个基础值，点一下跳过去；基础值列出被谁引用', en: 'A reference names what it points to in Light and Dark, and a tap goes there; a primitive lists what points to it' },
        { zh: '“只看没用到的”列出 55 个，紫色 11 个全在里面', en: '“Not used only” lists 55, all 11 purples among them' }],
      pages: [], components: [], scenarios: [], related: [] },
    { id: 2,
      title: { zh: '场景覆盖所有页面和状态', en: 'Scenarios cover every page and state' },
      type: 'improvement', areas: ['devmode'],
      state: 'open',
      why: { zh: '有 36 个状态和两个页面 App 里有、Dev Mode 里没登记，所以场景也没画到。', en: 'The app had 36 states and two pages that Dev Mode didn’t list, so no scenario showed them.' },
      verify: [
        { zh: '“场景”里能看到新增的 5 条：填写第 4 步、填写第 5 步、借款验证码输错、原来的收款账户不能用了、任何页面断网或读取失败；原有场景的分支上多了错误画面', en: 'Scenarios has the new ones: step 4, step 5, wrong code while borrowing, the saved account no longer works, any page offline, and the error screens on their branches' },
        { zh: '每条场景的异常要么有画面，要么写了原因；没写的就是还没设计', en: 'Each scenario’s exceptions are drawn or have a reason; the ones with neither have no design yet' }],
      pages: ['login', 'amount', 'payout', 'code', 'borrow', 'borrow-method', 'banks', 'repay', 'payment-detail', 'pay-methods', 'pay', 'kyc-info', 'kyc-details', 'kyc-contact', 'kyc-account', 'pick-date', 'pick-city', 'step-reward', 'faq', 'chat', 'phone-old', 'phone-new', 'account'],
      components: [], scenarios: ['pc-apply-contacts', 'pc-apply-account', 'borrow-wrong-code', 'payout-not-supported', 'any-page-no-connection'], related: [] },
    { id: 1,
      title: { zh: '改动按 GitHub PR 的规则记录', en: 'Changes are recorded like GitHub pull requests' },
      type: 'feature', areas: ['devmode'],
      state: 'merged', merged: '2026-12-23', commits: ['0eef8c6'],
      why: { zh: '按推送写版本号，很难找到某个功能是哪次改的。', en: 'With a version number per push it was hard to find when something changed.' },
      verify: [
        { zh: '“改动”里一条只讲一件事，可以按类型和位置筛选', en: 'In Changes, each entry is about one thing and can be filtered by type and area' },
        { zh: '还没推送的是 Open，推送后是 Merged', en: 'Not pushed yet = Open, pushed = Merged' },
        { zh: '打开一个页面，右侧“改动”只列出改过它的条目', en: 'On a page, the Changes tab on the right lists only the entries that changed it' }],
      pages: [], components: [], scenarios: [], related: [] }
  ]
};
