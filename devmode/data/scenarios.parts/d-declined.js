  /* ================= Declined & limit on hold (d-declined) ================= */
  /* notes used on more than one step here */
  var NDecl = {
    forYou: dev('首页 For you（负责人 2026-11-21）：只有这个人现在不能在 PocoCash 借时才显示合作方卡片（Partner card，"Borrow up to ₱50,000" · "Term up to 180 days" · "Apply now"），下面是横幅。MOCK(P4)：正式 App 打开合作方的链接，演示只提示 "This opens LoadCash."。',
      'Home’s For you (owner 2026-11-21): the Partner card ("Borrow up to ₱50,000" · "Term up to 180 days" · "Apply now") shows only when the person can’t borrow from PocoCash now, above the banner. MOCK(P4): the real app opens the partner’s link; the demo only says "This opens LoadCash."'),
    dates: dev('MOCK(B1)：顶部的日期（可重新申请日、到期日、解锁日）来自 B1 的 declined / expired / hold，不写在页面里。', 'MOCK(B1): the dates in the top (reapply, expired, unlock) come from B1 declined / expired / hold, never typed into the screen.'),
    questionsFirst: dev('"Questions about …" 提示总是首页面板里的第一项（负责人 2026-11-21）；"Chat" 打开在线客服。', 'A "Questions about …" notice is always the first item in Home’s sheet (owner 2026-11-21); "Chat" opens the chat.'),
    payNow: dev('"Pay now" 打开 Choose how to pay，金额是卡片上那一期，选一种方式进它的还款页（负责人 2026-11-20）。', '"Pay now" opens Choose how to pay for the amount the card shows; a method opens its pay page (owner 2026-11-20).'),
    card: dev('点 "Your loan" 卡片或标题旁的箭头进还款页的列表（负责人 2026-11-20）。', 'The "Your loan" card and the arrow by its title open the Pay tab’s list (owner 2026-11-20).'),
    limitWords: ask('"Credit limit expired" / "Credit unlocking soon" / "Your limit …" 都是额度说法。PRODUCT.md 说这两个状态暂时保留（Kept for now），文案要不要改？', '"Credit limit expired" / "Credit unlocking soon" / "Your limit …" are credit-line words. PRODUCT.md keeps these two states for now: should the copy change?')
  };

  scenarios.push(
    { id: 'not-approved', group: 'declined',
      title: t('申请没通过', 'Application not approved'),
      who: t('申请被拒的用户', 'A user whose application wasn’t approved'),
      goal: t('知道结果和什么时候能再申请，有问题找客服', 'Learn the result and when to apply again, ask support if needed'),
      steps: [
        { id: 'home', page: 'home', state: 'Not approved', exception: 'declined', cost: { inputs: 0 },
          notes: [dev('顶部 "Not approved" · "Application wasn’t approved" · "You can apply again on Dec 12, 2026. We can’t share the exact reasons, but our team can help with questions."，没有按钮；面板里先是 "Questions about this decision? Chat with our team."，再是 For you。',
            'The top: "Not approved" · "Application wasn’t approved" · "You can apply again on Dec 12, 2026. We can’t share the exact reasons, but our team can help with questions.", no button; the sheet starts with "Questions about this decision? Chat with our team.", then For you.'),
            NDecl.dates, NDecl.forYou, NDecl.questionsFirst,
            opp(2, '到了可以重新申请的日期，首页没有任何入口（重新申请页只从 "Limit expired" 的 "Reapply now" 进）。到期那天可以把顶部换成 "Apply again" 按钮。',
              'When the reapply date comes, Home has no way in (the reapply page opens only from "Reapply now" on "Limit expired"). On that date the top could offer an "Apply again" button.')] },
        { id: 'chat', page: 'chat', action: tap('Chat', '（"Questions about this decision?" 提示里）', ' (in the "Questions about this decision?" notice)'),
          notes: [dev('"Chat with us"，"Today · Usually replies in a few minutes"。MOCK(L5/L6)：演示 1.2 秒后自动回一句。', '"Chat with us", "Today · Usually replies in a few minutes". MOCK(L5/L6): the demo answers with one line after 1.2 s.')] },
        { id: 'chat-loading', page: 'chat', state: 'Loading', from: 'home', exception: 'timeout', action: tap('Chat', '（对话还没读出来）', ' (the thread hasn’t loaded yet)'),
          notes: [dev('骨架屏："Today" 那行是真的，5 个气泡是左右交替的色块，输入框是真的但不能用。演示：Tune → Network → Stuck loading（net=hold）。', 'Skeleton: the "Today" line real, 5 bubbles as blocks alternating in / out, the composer real but disabled. Demo: Tune → Network → Stuck loading (net=hold).')] },
        { id: 'inbox', page: 'inbox', from: 'home', action: t('点右上角铃铛', 'Tap the bell at the top'),
          notes: [dev('MOCK(K1)：示例消息是写死的，被拒的人也会看到 "Your loan is approved"；正式 App 由 K1 按账号返回。', 'MOCK(K1): the sample messages are fixed, so a declined person also sees "Your loan is approved"; the real app gets them from K1 for the account.')] }] },

    { id: 'limit-expired', group: 'declined',
      title: t('额度过期，重新申请', 'Limit expired: reapply'),
      who: t('额度过期、还有一笔在还的用户', 'A user whose limit expired, with a loan still being paid'),
      goal: t('重新申请以便继续借款，同时照常还款', 'Reapply to keep borrowing, and keep paying the open loan'),
      steps: [
        { id: 'home', page: 'home', state: 'Limit expired', cost: { inputs: 0 },
          notes: [dev('顶部 "Limit expired" · "Credit limit expired" · "Your limit ended on Nov 10, 2026. Reapply to keep borrowing. It takes about 5 minutes."，按钮 "Reapply now"；面板里有 "Your loan" 和 For you。',
            'The top: "Limit expired" · "Credit limit expired" · "Your limit ended on Nov 10, 2026. Reapply to keep borrowing. It takes about 5 minutes.", button "Reapply now"; the sheet has "Your loan" and For you.'),
            NDecl.dates, NDecl.forYou, NDecl.limitWords] },
        { id: 'reapply', page: 'kyc-info', state: 'Reapply', cost: { inputs: 0 }, action: tap('Reapply now'),
          notes: [dev('标题 "Reapply"，提示 "We kept your details from last time. Update anything that changed, then continue."，工作和收入都按上次的填好。MOCK(I2)：上次的答案来自 I2 previous。',
            'Titled "Reapply", with "We kept your details from last time. Update anything that changed, then continue."; work and income are filled in from last time. MOCK(I2): last time’s answers come from I2 previous.')] },
        { id: 'id', page: 'kyc-id', state: 'Empty', cost: { inputs: 3 }, action: tap('Next'),
          notes: [pain(1, '基本信息保留了，证件却要重新选类型、重新拍正反面。', 'The basic information is kept, but the ID has to be picked and photographed again, front and back.')] },
        { id: 'contact', page: 'kyc-contact', cost: { inputs: 2 }, action: t('拍证件、核对信息、自拍（每一步见「申请额度」）', 'Add the ID, check the details, take the selfie (each step in the application scenarios)') },
        { id: 'review', page: 'home', state: 'Application in review', cost: { inputs: 0, wait: true }, action: tap('Submit application'),
          notes: [pain(2, '重新申请审核中的首页没有 "Your loan"：正在还的那笔从首页消失，只能去还款页找（申请审核中的首页面板不放借款卡片）。',
            'Home while the reapplication is in review has no "Your loan": the loan still being paid drops off Home and can only be found on the Pay tab (the in-review sheet has no loan card).')] },
        { id: 'pay', page: 'pay-methods', from: 'home', cost: { inputs: 1 }, action: tap('Pay now', '（"Your loan" 卡片上）', ' (on the "Your loan" card)'), notes: [NDecl.payNow] },
        { id: 'list', page: 'repay', state: 'Paying', from: 'home', cost: { inputs: 0 }, action: t('点 "Your loan" 卡片', 'Tap the "Your loan" card'), notes: [NDecl.card] }] },

    { id: 'limit-paused', group: 'declined',
      title: t('额度暂停', 'Limit paused'),
      who: t('额度被暂停检查、还有一笔在还的用户', 'A user whose limit is paused for a check, with a loan being paid'),
      goal: t('知道什么时候恢复，照常还款，有问题找客服', 'Learn when it unlocks, keep paying, ask support if needed'),
      na: [{ exception: 'declined', why: t('这条路径只有找客服和还款，不提交任何需要审批的申请。', 'This path is only the chat and paying; nothing is sent for approval.') }],
      steps: [
        { id: 'home', page: 'home', state: 'Limit paused', cost: { inputs: 0 },
          notes: [dev('顶部 "Limit paused" · "Credit unlocking soon" · "Your limit is paused while we check your account. It should unlock by Nov 14. You can still pay as usual."，没有按钮；面板：先 "Questions about the pause? Chat with our team."，再 "Your loan"、For you。',
            'The top: "Limit paused" · "Credit unlocking soon" · "Your limit is paused while we check your account. It should unlock by Nov 14. You can still pay as usual.", no button; the sheet: "Questions about the pause? Chat with our team." first, then "Your loan" and For you.'),
            NDecl.dates, NDecl.forYou, NDecl.questionsFirst, NDecl.limitWords,
            ask('过了 "should unlock by" 的日期还没解锁时，首页显示什么？解锁后有没有通知？', 'What does Home show if the "should unlock by" date passes and it is still paused? Is there a message when it unlocks?')] },
        { id: 'chat', page: 'chat', action: tap('Chat', '（"Questions about the pause?" 提示里）', ' (in the "Questions about the pause?" notice)') },
        { id: 'pay', page: 'pay-methods', from: 'home', cost: { inputs: 1 }, action: tap('Pay now', '（"Your loan" 卡片上）', ' (on the "Your loan" card)'), notes: [NDecl.payNow] },
        { id: 'list', page: 'repay', state: 'Paying', from: 'home', cost: { inputs: 0 }, action: t('点 "Your loan" 卡片', 'Tap the "Your loan" card'), notes: [NDecl.card] }] }
  );
