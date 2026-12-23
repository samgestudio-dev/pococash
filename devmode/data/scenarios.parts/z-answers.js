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
        { id: 'page', page: 'home', state: 'Credit ready · no loan', cost: { inputs: 0 } },
        { id: 'loading', page: 'repay', state: 'Loading', exception: 'timeout', cost: { inputs: 0, wait: true }, action: t('打开任何一个要读数据的页面（例：底部 "Pay" 标签），网很慢', 'Open any page that reads data (here the "Pay" tab) on a slow connection'),
          notes: [dev('有数据要读的页面都先显示自己的骨架；各页的骨架在 Pages 里的「加载中」。演示：Tune → Network → Slow / Stuck loading。', 'Every page that reads data shows its own skeleton first; each one is the page’s “Loading” state in Pages. Demo: Tune → Network → Slow / Stuck loading.')] },
        { id: 'error', page: 'system-error', exception: 'fail', cost: { inputs: 0 }, action: auto('服务器出错，没读到', 'the server fails and nothing is read'),
          notes: [dev('只用于「读取」失败。提交失败（Next、Submit、Pay …）要留在原页保留填写内容，那些画面大多还没设计：运行 node tools/check-scenarios.mjs --gaps 可以列出。', 'Only for reads that fail. When sending fails (Next, Submit, Pay …) the person stays on the page with their answers kept; most of those are still to design: node tools/check-scenarios.mjs --gaps lists them.')] },
        { id: 'offline', page: 'system-offline', from: 'page', exception: 'offline', cost: { inputs: 0 }, action: t('手机断网后打开一个页面', 'Open a page with the phone offline'),
          notes: [dev('演示里只能用地址打开（?page=system-offline）；正式 App 看手机的连接状态。', 'In the demo it only opens from the address (?page=system-offline); the real app watches the phone’s connection.')] },
        { id: 'back', page: 'home', state: 'Credit ready · no loan', cost: { inputs: 0 }, action: tap('Try again', '（网络恢复后）', ' (once the connection is back)') }] });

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
      'frozen-30-days': { fail: READ, timeout: REVIEW },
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
      'limit-expired': { empty: FIXED }, 'frozen-30-days': { empty: FIXED },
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
