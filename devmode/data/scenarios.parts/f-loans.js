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
