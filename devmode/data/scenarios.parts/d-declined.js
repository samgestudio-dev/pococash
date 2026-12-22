  /* ================= Declined & limit on hold (d-declined) ================= */
  /* notes used on more than one step here */
  var NDecl = {
    forYou: dev('被拒的首页在 For you 下面嵌入一个网页（其他贷款选择，CS.WebEmbed，负责人 2026-12-22）：网页用 postMessage 报高度，点产品时让 App 打开链接。对方服务器目前只允许 mx-web5-hk.starklotus.com 嵌入，放行我们的域名之前演示里是灰色占位，正式 App 里不显示。首页 For you 只有横幅；LoadCash 合作方卡片已隐藏（负责人 2026-12-22）。', 'Not approved: a web page of other loan offers sits under For you (CS.WebEmbed, owner, 2026-12-22); it reports its height with postMessage and asks the app to open a tapped offer. Its server only lets mx-web5-hk.starklotus.com embed it: until our address is allowed the demo shows a grey box and the real app shows nothing. Home’s For you holds only the banner; the LoadCash partner card is hidden (owner, 2026-12-22).'),
    dates: dev('MOCK(B1)：顶部的日期（可重新申请日、到期日、解锁日）来自 B1 的 declined / expired / hold，不写在页面里。', 'MOCK(B1): the dates in the top (reapply, expired, unlock) come from B1 declined / expired / hold, never typed into the screen.'),
    questionsFirst: dev('"Your payments" 总在面板最上面，"Questions about …" 提示紧跟其后（负责人 2026-12-22，原来在第一项）；"Chat" 打开在线客服。', '"Your payments" is always first in Home’s sheet and the "Questions about …" notice comes right after it (owner, 2026-12-22; it used to be first); "Chat" opens the chat.'),
    payNow: dev('"Pay now" 打开 Choose how to pay，金额是卡片上那一期，选一种方式进它的还款页（负责人 2026-11-20）。', '"Pay now" opens Choose how to pay for the amount the card shows; a method opens its pay page (owner 2026-11-20).'),
    card: dev('点 "Your payments" 卡片或标题旁的箭头进还款页的列表（负责人 2026-11-20）。', 'The "Your payments" card and the arrow by its title open the Pay tab’s list (owner 2026-11-20).'),
    limitWords: ask('"Credit limit expired" / "Your limit …" 都是额度说法。PRODUCT.md 说这个状态暂时保留（Kept for now），文案要不要改？', '"Credit limit expired" / "Your limit …" are credit-line words. PRODUCT.md keeps this state for now: should the copy change?')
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
          notes: [dev('顶部 "Limit expired" · "Credit limit expired" · "Your limit ended on Nov 10, 2026. Reapply to keep borrowing. It takes about 5 minutes."，按钮 "Reapply now"；面板里有 "Your payments" 和 For you。',
            'The top: "Limit expired" · "Credit limit expired" · "Your limit ended on Nov 10, 2026. Reapply to keep borrowing. It takes about 5 minutes.", button "Reapply now"; the sheet has "Your payments" and For you.'),
            NDecl.dates, NDecl.forYou, NDecl.limitWords] },
        { id: 'reapply', page: 'kyc-info', state: 'Reapply', cost: { inputs: 0 }, action: tap('Reapply now'),
          notes: [dev('标题 "Reapply"，提示 "We kept your details from last time. Update anything that changed, then continue."，邮箱和婚姻状况按上次的填好。MOCK(I2)：上次的答案来自 I2 previous。',
            'Titled "Reapply", with "We kept your details from last time. Update anything that changed, then continue."; email and marital status are filled in from last time. MOCK(I2): last time’s answers come from I2 previous.')] },
        { id: 'id', page: 'kyc-id', state: 'Empty', cost: { inputs: 3 }, action: tap('Next'),
          notes: [pain(1, '基本信息保留了，证件却要重新选类型、重新拍正反面。', 'The basic information is kept, but the ID has to be picked and photographed again, front and back.')] },
        { id: 'contact', page: 'kyc-contact', state: 'Empty', cost: { inputs: 4 }, action: t('拍证件、核对信息、自拍（每一步见「申请额度」）', 'Add the ID, check the details, take the selfie (each step in the application scenarios)') },
        { id: 'account', page: 'kyc-account', state: 'Empty', cost: { inputs: 1 }, action: t('填好两位联系人，点 "Next"', 'Fill in both contacts, tap "Next"') },
        { id: 'account-check', page: 'kyc-account', state: 'Confirm account', cost: { inputs: 1 }, action: tap('Submit application', '（账户已填好）', ' (with the account filled in)') },
        { id: 'review', page: 'home', state: 'Application in review', cost: { inputs: 0, wait: true }, action: tap('Confirm and submit') },
        { id: 'pay', page: 'pay-methods', from: 'home', cost: { inputs: 1 }, action: tap('Pay now', '（"Your payments" 卡片上）', ' (on the "Your payments" card)'), notes: [NDecl.payNow] },
        { id: 'list', page: 'repay', state: 'Paying', from: 'home', cost: { inputs: 0 }, action: t('点 "Your payments" 卡片', 'Tap the "Your payments" card'), notes: [NDecl.card] }] },

    { id: 'frozen-30-days', group: 'declined',
      title: t('冷冻 30 天', 'Frozen for 30 days'),
      who: t('借款被冷冻的用户', 'A user whose borrowing is frozen'),
      goal: t('知道哪天能再借，照常还款，有问题找客服', 'Learn when they can borrow again, keep paying, ask support if needed'),
      na: [{ exception: 'declined', why: t('这条路径只有找客服和还款，不提交任何需要审批的申请。', 'This path is only the chat and paying; nothing is sent for approval.') }],
      steps: [
        { id: 'home', page: 'home', state: 'Frozen for 30 days', cost: { inputs: 0 },
          notes: [dev('冷冻状态（负责人 2026-12-22，代替 "Limit paused"）：顶部 "Borrowing paused for · 30 days" · "You can borrow again on Dec 12, 2026."，"Borrow" 在原位但不能点；下面 "Your payments" 照常。',
            'Frozen (owner, 2026-12-22, replaces "Limit paused"): the top reads "Borrowing paused for · 30 days" · "You can borrow again on Dec 12, 2026." with "Borrow" in its place but off; "Your payments" below works as usual.'),
            NDecl.dates, NDecl.forYou, NDecl.questionsFirst,
            ask('什么情况会冷冻 30 天？到期后有没有通知？', 'What freezes an account for 30 days? Is there a message when it ends?')] },
        { id: 'chat', page: 'chat', action: tap('Chat', '（"Questions about the pause?" 提示里）', ' (in the "Questions about the pause?" notice)') },
        { id: 'paying', page: 'home', state: 'Frozen · paying', from: 'home', cost: { inputs: 0 }, action: t('冷冻时还有一笔在还', 'Frozen while a loan is still being paid') },
        { id: 'pay', page: 'pay-methods', from: 'paying', cost: { inputs: 1 }, action: tap('Pay now', '（"Your payments" 卡片上）', ' (on the "Your payments" card)'), notes: [NDecl.payNow] },
        { id: 'list', page: 'repay', state: 'Paying', from: 'paying', cost: { inputs: 0 }, action: t('点 "Your payments" 卡片', 'Tap the "Your payments" card'), notes: [NDecl.card] }] }
  );
