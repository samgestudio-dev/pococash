/* PocoCash Dev Mode — changes since the new-package baseline (iterations.js), recorded like GitHub pull requests (owner, 2026-12-23).
   Rules (tools/changes.mjs checks them):
   · One entry = one change with ONE purpose. Two purposes = two entries, even in the same request or the same push. No version numbers.
   · scope = the files the change may touch, written BEFORE the work: a file, a folder/ or a name with *. A commit that touches anything else can't be
     merged. Something else needs fixing too? Tell the owner; it is a change of its own. A scope grows only when the owner asks for more.
   · title says what changed. One type label, one or more area labels (where it is in the app).
   · open = done, not pushed yet: more changes to the same thing before the push go into the same entry.
     merged = pushed: never edited again. A later change to the same thing is a NEW entry with `related: [n]`.
   · One commit = one change: its message ends with a line "Change: #n". `node tools/changes.mjs merge` (at a push) turns open into merged: date + commits.
   Newest first. Fields: id · title · type · areas · scope · state · merged · commits · why · verify [] · pages [ids of pages.js] · components [names] ·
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
    { id: 10,
      title: { zh: '下单页明细：去掉最后一期，底部改成第一期要还的金额', en: 'Borrow order details: no final payment, the foot is what the first payment costs' },
      type: 'improvement', areas: ['borrow'],
      scope: ['app/screens-borrow.js', 'shared/gallery.js', 'devmode/data/pages.js', 'devmode/data/scenarios.parts/c-borrow.js', 'CLAUDE.md'],
      state: 'open',
      why: { zh: '负责人要求。借款金额在顶部和按钮上已经有了；用户更想知道借完下一期要还多少。', en: 'Asked by the owner. The loan amount is already in the top and on the button; what people need is how much the next payment after borrowing is.' },
      verify: [
        { zh: '下单页明细只有 Loan term、First payment 两行，底部是 First payment amount', en: 'Order details has two rows, Loan term and First payment, and First payment amount at the foot' },
        { zh: '拖动金额、切换 3 / 6 / 8 期，金额跟着变，并等于 View payment schedule 里第一期的本金 + 利息 + 服务费', en: 'Drag the amount or change 3 / 6 / 8 payments: it follows, and equals payment 1 in View payment schedule: principal + interest + service fee' }],
      pages: ['borrow'], components: ['OrderDetails'], scenarios: [], related: [] },
    { id: 9,
      title: { zh: '小屏日历展开后，标题旁补上收起箭头', en: 'The open month has its fold arrow on small phones' },
      type: 'fix', areas: ['pay'],
      scope: ['shared/cs-ui/assets/icons/chevron-up.svg'],
      state: 'open',
      why: { zh: '向上箭头的图标文件不存在，所以展开整月后标题旁是空的。', en: 'The chevron-up icon file was missing, so nothing showed beside the title once the month was open.' },
      verify: [{ zh: '320×568 打开 Pay 日历，点月份标题：箭头从向下变成向上，再点收起', en: 'Open the Pay calendar at 320×568 and tap the month title: the arrow turns from down to up; tap again to fold' }],
      pages: ['repay'], components: ['MonthCalendar'], scenarios: [], related: [] },
    { id: 8,
      title: { zh: 'Pay 日历里“今天”的圆圈看不见', en: 'Today’s ring shows in the Pay calendar' },
      type: 'fix', areas: ['pay'],
      scope: ['shared/cs-ui/cs-ui.css'],
      state: 'open',
      why: { zh: '亮色模式下，黑底上的圆圈也是黑色。', en: 'In Light the ring was black on the black top.' },
      verify: [{ zh: '亮色和暗色打开 Pay 日历：今天有一圈白色边', en: 'Open the Pay calendar in Light and Dark: today has a white ring' }],
      pages: ['repay'], components: ['CalendarDay', 'MonthCalendar'], scenarios: [], related: [] },
    { id: 7,
      title: { zh: '小屏 Pay 日历的月份标题看不见', en: 'The month title of the Pay calendar shows on small phones' },
      type: 'fix', areas: ['pay'],
      scope: ['shared/cs-ui/cs-ui.css'],
      state: 'open',
      why: { zh: '屏幕矮时日历用紧凑版，月份标题是黑底黑字。', en: 'On a short screen the calendar is the compact one, and its month title was black on black.' },
      verify: [
        { zh: '320×568 打开 Pay 日历：月份标题和旁边的箭头是白色，点一下能展开整月', en: 'Open the Pay calendar at 320×568: the month title and its arrow are white, and a tap opens the whole month' },
        { zh: '普通屏幕的日历没有变化', en: 'The calendar on normal screens is unchanged' }],
      pages: ['repay'], components: ['MonthCalendar'], scenarios: [], related: [] },
    { id: 6,
      title: { zh: 'Pay 页白卡离 logo 太远', en: 'The white sheet on Pay sits closer to the logo' },
      type: 'fix', areas: ['pay'],
      scope: ['shared/cs-ui/home.js', 'shared/cs-ui/cs-ui.css', 'shared/gallery.js', 'app/screens-repay.js', 'CLAUDE.md'],
      state: 'open',
      why: { zh: '没有逾期时，黑色顶部还留着一行空位，白卡离 logo 有 44。', en: 'With nothing overdue the black top still kept an empty line, so the sheet was 44 below the logo.' },
      verify: [
        { zh: '没有逾期、没有还款、未登录、加载中：白卡都在 logo 下方 16，和 logo 上方的距离一样', en: 'Nothing overdue, nothing to pay, logged out, loading: the sheet is 16 under the logo, the same as above it' },
        { zh: '有逾期时位置不变，金额和白卡之间的距离照旧', en: 'With a payment overdue nothing moves' },
        { zh: '小屏上列表放不下时，上滑直接滚动列表；在顶部往下拉仍会打开日历', en: 'On a small phone a swipe up scrolls the list at once; a pull down at its top still opens the calendar' },
        { zh: '打开日历再返回，白卡平滑移动，不跳', en: 'Open the calendar and go back: the sheet moves smoothly, no jump' }],
      pages: ['repay'], components: ['BrandHeader'], scenarios: [], related: [] },
    { id: 5,
      title: { zh: '删掉没用到的紫色色阶', en: 'The unused purple ramp is gone' },
      type: 'removal', areas: ['global'],
      scope: ['tokens/figma-vars.json', 'tokens/tokens.css', 'tokens/tokens.json', 'DESIGN.md'],
      state: 'merged', merged: '2026-12-23', commits: ['6b607e1', '730a666'],
      why: { zh: '紫色 11 个 token 没有任何页面、组件或别的 token 用到。', en: 'No page, component or other token used any of the 11 purples.' },
      verify: [
        { zh: 'Dev Mode 的 Token → 色板里不再有 purple 一段', en: 'Dev Mode → Tokens → Palette has no purple section' },
        { zh: 'App 的亮色和暗色外观没有变化', en: 'The app looks the same in Light and Dark' }],
      pages: [], components: [], scenarios: [], related: [3] },
    { id: 4,
      title: { zh: '改动超出范围或不合 PR 规范，不能 merge', en: 'A change outside its scope, or not by the PR rules, can’t be merged' },
      type: 'feature', areas: ['devmode'],
      scope: ['tools/changes.mjs', 'CLAUDE.md', 'README.md'],
      state: 'merged', merged: '2026-12-23', commits: ['97f8ba6'],
      why: { zh: 'AI 改一处时容易顺手改别的，规则只写在说明里拦不住。', en: 'An AI asked for one thing tends to change others on the way, and a written rule alone doesn’t stop it.' },
      verify: [
        { zh: '“AI 接入”和“改动”里有一段可以复制给 AI 的规则；“复制给 AI”会自动带上', en: 'AI setup and Changes have rules to copy to an AI; “Copy for AI” adds them by itself' },
        { zh: 'commit 改了 scope 以外的文件、没写编号或一次写两个编号时，node tools/changes.mjs merge 报错并停下', en: 'node tools/changes.mjs merge stops when a commit touches a file outside its scope, names no change, or names two' }],
      pages: [], components: [], scenarios: [], related: [1] },
    { id: 3,
      title: { zh: 'Token 分成 Primitive 和引用两层，标出没用到的', en: 'Tokens are split into Primitive and Reference, and unused ones are marked' },
      type: 'improvement', areas: ['devmode'],
      scope: ['tools/devmode-index.py'],
      state: 'merged', merged: '2026-12-23', commits: ['e931fdf'],
      why: { zh: '“其它”一类里塞了 100 多个 token，看不出哪些是基础值、谁引用了谁，也看不出紫色整套没用到。', en: '“Other” held over 100 tokens, with no way to tell the base values, what points to what, or that the whole purple ramp is unused.' },
      verify: [
        { zh: '左边分两组：基础值 Primitive、引用；每组按用途分类，色板再按色阶分段', en: 'Two groups on the left, Primitive and Reference, each by purpose; colours have a section per ramp' },
        { zh: '每个引用写明浅色、深色各指向哪个基础值，点一下跳过去；基础值列出被谁引用', en: 'A reference names what it points to in Light and Dark, and a tap goes there; a primitive lists what points to it' },
        { zh: '“只看没用到的”列出 55 个，紫色 11 个全在里面', en: '“Not used only” lists 55, all 11 purples among them' }],
      pages: [], components: [], scenarios: [], related: [] },
    { id: 2,
      title: { zh: '场景覆盖所有页面和状态', en: 'Scenarios cover every page and state' },
      type: 'improvement', areas: ['devmode'],
      scope: ['devmode/data/pages.js', 'devmode/data/scenarios.js', 'devmode/data/scenarios.parts/*.js', 'tools/check-scenarios.mjs'],
      state: 'merged', merged: '2026-12-23', commits: ['0eaaa00'],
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
