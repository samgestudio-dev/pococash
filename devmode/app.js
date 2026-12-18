/* CashSaya in Dev Mode (https://samge.studio/devmode/?app=cashsaya, repo devmode-platform): what the platform needs to know about this repo.
   The platform reads this file, then devmode/data/*.js, and opens the app and the component stage from here. Paths are from the repo's top
   folder. Keep in step with the platform's mcp/apps.mjs (cashsaya). */
window.DM_APP = {
  id: 'cashsaya',
  name: 'CashSaya',
  mark: null,                                  /* no logo file yet: the platform draws the initial on brand */
  brand: '#000000',
  repo: 'samgestudio-dev/CashSaya',
  jira: null,
  figmaDs: '24j0AprGCJZunZCCnZtRfD',           /* CashSaya Core: components and screens in one file */
  ns: 'CS',                                    /* the shared components: window.CS.* */
  entry: 'app/index.html',                     /* the whole app (DM_PAGES.url builds its addresses) */
  stage: 'shared/stage.html',                  /* one state of one component: ?entry=&state= */
  tokens: 'tokens/tokens.css', changelog: null,
  css: 'shared/cs-ui/cs-ui.css', assets: 'shared/cs-ui/assets/', player: null, motionFile: 'shared/cs-ui/core.js',
  textClass: 'cs-t-', srcVar: '--cs-src',      /* text-style classes and the icon variable the inspector reads */
  zmax: 1,                                     /* no zoom: CashSaya fills the phone at 1:1 (owner) */
  skill: null, exComp: 'PaymentRow',
  draft: true                                  /* Figma is not final: changes are not recorded as iterations yet (owner) */
};
