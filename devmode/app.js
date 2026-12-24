/* PocoCash in Dev Mode (https://samge.studio/devmode/?app=pococash, repo devmode-platform): what the platform needs to know about this repo.
   The platform reads this file, then devmode/data/*.js, and opens the app and the component stage from here. Paths are from the repo's top
   folder. Keep in step with the platform's mcp/apps.mjs (pococash). */
window.DM_APP = {
  id: 'pococash',
  name: 'PocoCash',
  mark: 'shared/cs-ui/assets/brand/pococash-symbol-white.svg',   /* drawn white on brand (Ink) */
  brand: '#121212',
  repo: 'samgestudio-dev/pococash',
  jira: null,
  figmaDs: 'D7nkGbnCp7G8ShqjtLW5qu',           /* no PocoCash Figma file yet: "CashSaya Core · Orange", the file this copy started from */
  ns: 'CS',                                    /* the shared components: window.CS.* */
  entry: 'app/index.html',                     /* the whole app (DM_PAGES.url builds its addresses) */
  stage: 'shared/stage.html',                  /* one state of one component: ?entry=&state= */
  tokens: 'tokens/tokens.css', changelog: null,
  css: 'shared/cs-ui/cs-ui.css', assets: 'shared/cs-ui/assets/', player: null, motionFile: 'shared/cs-ui/core.js',
  textClass: 'cs-t-', srcVar: '--cs-src',      /* text-style classes and the icon variable the inspector reads */
  zmax: 1,                                     /* no zoom: PocoCash fills the phone at 1:1 (owner) */
  skill: null, exComp: 'PaymentRow',
  draft: true,                                 /* not final (owner) */
  changes: true,                               /* devmode/data/changes.js: changes recorded like GitHub pull requests instead of iterations (owner, 2026-12-23) */
  strings: true,                               /* devmode/data/strings.js: every text of the app in each language, for the Strings tab (owner, 2026-12-23) */
  scenarios: true                              /* devmode/data/scenarios.js: Scenarios with its overview. Dev Mode shows each of the three as soon as its file is there; only versions of it before 2027 need these lines */
};
