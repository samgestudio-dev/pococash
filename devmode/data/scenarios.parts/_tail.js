
  /* Dark (owner, 2026-12-18): not drawn as scenario steps — the Dark states stay in Pages to look at, and are listed here */
  [['home', 'Dark'], ['borrow', 'Dark'], ['repay', 'Dark'], ['pay-methods', 'Dark'], ['account', 'Dark']].forEach(function (d) {
    unreachable.push({ page: d[0], state: d[1], why: t('深色模式只是主题变体，不算场景步骤（负责人，2026-12-18）；同一状态的浅色版在场景里。',
      'Dark is a theme of the same state, not a step of its own (owner, 2026-12-18); the Light state is drawn in the scenarios.') });
  });

  /* words in quotes that the app does not say, on purpose: what it said before, a document's title, a rule of Google's, two texts read as one */
  var notWords = ['Enter details myself', 'Limit paused', 'Confirming', 'Use photo', 'The offers page', 'Do you like the app?', 'City, Province', 'Pay with GCash app', 'Apply again'];

  return { exceptions: exceptions, groups: groups, scenarios: scenarios, unreachable: unreachable, notWords: notWords };
})();
