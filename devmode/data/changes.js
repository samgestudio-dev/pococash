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
