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
    { id: 'declined', name: t('被拒与暂停借款', 'Declined & borrowing on hold') },
    { id: 'repay', name: t('还款中 / 逾期', 'Paying / overdue') },
    { id: 'loans', name: t('借款记录（暂停中，可能不上线）', 'Loan history (parked, may not ship)') },
    { id: 'account', name: t('账户与帮助（消息暂未上线）', 'Account & help (messages not built yet)') },
    { id: 'any', name: t('断网和出错（任何页面）', 'Offline and errors (any page)') }];

  var scenarios = [], unreachable = [];
