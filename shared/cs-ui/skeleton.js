/* @handoff reference — loading placeholders (skeletons) shaped like the content they stand in for */
/* CashSaya UI — skeletons (owner, 2026-11-21: "目前的太粗糙了" — content-shaped, with a sweep). A loading state is the real screen with only the
   server's data replaced: these pieces reuse the real components' layout classes (cs-pay, cs-msg, cs-row, cs-article, cs-card …), so a
   placeholder takes exactly the space its content will and nothing jumps when the data arrives. Pages keep everything static real (NavBar,
   titles, tabs, section titles, bottom bar with its button disabled) and swap only the data for these.
   Primitives: Sk (a block) · SkText (a bar centred in a text style's line height) · SkLines (a paragraph) · SkCircle · Placeholders (the one
   role="status" region; blocks are aria-hidden). Shapes: SkPaymentRow · SkMessageCard · SkListRow · SkKV · SkArticle · SkChat · SkMethodList ·
   SkLoanCard · SkTracker · SkAccountHeader · SkStatCard · SkAmountField · SkSteps · SkQRCard · SkSection. The look (bgTertiary, the 1.4 s sweep,
   the reduced-motion breathing) is .cs-sk in cs-ui.css. Figma draws the resting state (no sweep). Depends on core.js. */
(function () {
  'use strict';
  var CS = window.CS, h = CS.h, T = CS.Text;
  function S(t) { return 'var(--space-' + t + ')'; }
  function len(v) { return v == null ? undefined : typeof v === 'number' ? CS.rem(v) : v; }

  /* bar heights per text style (spec: XSmall–Small 12 · Medium 14 · Large 16 · Heading XSmall–Small 20 · Heading Medium+ / Display / big amounts 28) */
  var BAR = { 'label-xsmall': S(500), 'label-small': S(500), 'paragraph-xsmall': S(500), 'paragraph-small': S(500),
    'label-medium': 'var(--space-550)', 'paragraph-medium': 'var(--space-550)', 'mono-label-medium': 'var(--space-550)',
    'label-large': S(600), 'paragraph-large': S(600), 'heading-xsmall': S(700), 'heading-small': S(700) };
  CS.skBar = function (t) { return BAR[t] || S(850); };

  /* Sk: one placeholder block · w · h (a number is design px → rem; a string is used as is, e.g. a token var or a %) · r (radius token: 100 …
     600 | 'full'; default 200) · dark (on a fixed-dark surface — Home's top: the block takes Dark's bgTertiary and band) · style · className */
  CS.Sk = function Sk(p) {
    var r = p.r == null ? 200 : p.r;
    return h('span', { className: CS.cx('cs-sk', p.className), 'aria-hidden': true, 'data-theme': p.dark ? 'dark' : undefined,
      style: Object.assign({ width: len(p.w == null ? '100%' : p.w), height: len(p.h), borderRadius: 'var(--radius-' + r + ')' }, p.style) });
  };
  /* SkText: a line of text while it loads — a bar of the style's bar height, centred in the style's line height, so the row keeps its height
     · t (text style, e.g. 'label-medium') · w (bar width: % of the line, or a token) · align (end: the bar sits at the right — a trailing value) · dark */
  CS.SkText = function SkText(p) {
    return h('span', { className: CS.cx('cs-sktext', 'cs-t-' + (p.t || 'paragraph-medium'), p.align === 'end' && 'cs-sktext--end', p.align === 'center' && 'cs-sktext--center', p.className), 'aria-hidden': true, style: p.style },
      h(CS.Sk, { w: p.w == null ? '60%' : p.w, h: CS.skBar(p.t || 'paragraph-medium'), dark: p.dark }));
  };
  /* SkLines: a paragraph · t (text style) · n (lines, default 3) · widths (per line; default 100 %, …, 70 % for the last) */
  CS.SkLines = function SkLines(p) {
    var n = p.n || 3, out = [];
    for (var i = 0; i < n; i++) out.push(h(CS.SkText, { key: i, t: p.t, w: (p.widths && p.widths[i]) || (i === n - 1 && n > 1 ? '70%' : '100%') }));
    return h('span', { className: CS.cx('cs-sklines', p.className), 'aria-hidden': true }, out);
  };
  /* SkCircle: an icon, logo, avatar or round badge · size (token var or px; default 24) */
  CS.SkCircle = function SkCircle(p) { var s = p.size == null ? S(800) : p.size; return h(CS.Sk, { w: s, h: s, r: 'full', dark: p.dark, className: p.className }); };
  /* Placeholders: the loading region — one per region, role="status" "Loading"; what is inside is hidden from screen readers · as · className
     (the real layout class of the region, e.g. 'cs-stack cs-gap-600') · style · label */
  CS.Placeholders = function Placeholders(p) {
    return h(p.as || 'div', { role: 'status', 'aria-label': p.label || 'Loading', 'aria-busy': 'true', className: CS.cx('cs-skregion', p.className), style: p.style },
      h('div', { 'aria-hidden': true, style: { display: 'contents' } }, p.children));
  };

  var W1 = ['62%', '55%', '66%', '58%', '60%'], W2 = ['40%', '36%', '44%', '38%', '42%'];   /* titles 55–65 %, second lines 35–45 %, varied row to row */
  function pick(a, i) { return a[(i || 0) % a.length]; }

  /* SkPaymentRow (like PaymentRow 39:332, 72 high): the check as a 20 circle, title + sub, the amount as a 64 bar · i (row index: varies the widths) */
  CS.SkPaymentRow = function SkPaymentRow(p) {
    return h('div', { className: 'cs-pay' }, h(CS.SkCircle, { size: S(700) }),
      h('span', { className: 'cs-pay__text' }, h(CS.SkText, { t: 'label-medium', w: pick(W1, p.i) }), h(CS.SkText, { t: 'paragraph-small', w: pick(W2, p.i) })),
      h(CS.SkText, { t: 'label-medium', w: S(1600) }));
  };
  /* SkMessageCard (like MessageCard 39:344): meta line, title, two body lines · i */
  CS.SkMessageCard = function SkMessageCard(p) {
    return h('div', { className: 'cs-msg' }, h(CS.SkText, { t: 'label-xsmall', w: pick(['32%', '38%', '28%'], p.i) }), h(CS.SkText, { t: 'label-medium', w: pick(W1, p.i) }),
      h(CS.SkLines, { t: 'paragraph-small', n: 2, widths: ['100%', pick(['70%', '64%', '76%'], p.i)] }));
  };
  /* SkListRow (like ListRow 26:94): icon (true: a 24 circle; a name: the real icon) · logo (a 32 logo block, radius300) · title (text: real;
     none: a bar) · sub (text: real; true: a bar) · trailing: chevron (real) | value (a 64 bar) | none · divider · plain · i */
  CS.SkListRow = function SkListRow(p) {
    var tr = p.trailing || 'chevron';
    var lead = p.logo ? h(CS.Sk, { w: S(900), h: S(900), r: 300 }) : p.icon === true ? h(CS.SkCircle) : p.icon ? h(CS.Icon, { name: p.icon }) : null;
    return h('div', { className: CS.cx('cs-row', !p.icon && !p.logo && 'cs-row--plain') },
      h('span', { className: 'cs-row__lead' }, lead,
        h('span', { className: 'cs-row__text' }, typeof p.title === 'string' ? h(T, { t: 'label-medium', className: 'cs-row__title' }, p.title) : h(CS.SkText, { t: 'label-medium', w: p.titleW || pick(W1, p.i) }),
          typeof p.sub === 'string' ? h(T, { t: 'paragraph-small', className: 'cs-row__sub' }, p.sub) : p.sub ? h(CS.SkText, { t: 'paragraph-small', w: p.subW || pick(W2, p.i) }) : null)),
      tr === 'none' ? null : h('span', { className: 'cs-row__trail' }, tr === 'value' ? h(CS.SkText, { t: 'paragraph-medium', w: S(1600) }) : h(CS.Icon, { name: 'chevron-right', size: 16 })),
      p.divider ? h('span', { className: 'cs-row__divider' }) : null);
  };
  /* SkKV (like KV 30:264): k (the label — a fixed word, real; none: a bar) · kw · w (the value bar, default 64) · type: total | detail (the text
     style, as KV) */
  CS.SkKV = function SkKV(p) {
    var ts = p.type === 'total' ? 'label-large' : p.type === 'detail' ? 'paragraph-small' : 'paragraph-medium';
    return h('div', { className: CS.cx('cs-kv', p.type && 'cs-kv--' + p.type) },
      p.k ? h(T, { t: ts, className: 'cs-kv__k' }, p.k) : h('span', { className: 'cs-kv__k' }, h(CS.SkText, { t: ts, w: p.kw || '45%' })),
      h(CS.SkText, { t: ts, w: p.w || S(1600), className: 'cs-kv__v' }));
  };
  /* SkArticle (like Article 49:3722 / 61:5993 / 63:5850): meta (a bar; default on) · titleLines (bars of the title, 0–2; default 2) · titleSize
     (large | medium) · spacer (an 8 gap after the title: the message) · paragraphs [lines per paragraph] · sections (count: a heading bar + 3
     lines each; their own gap = the article's, as the region wrapper breaks .cs-article__sec's "gap: inherit") · gap · top (tokens, as Article) */
  CS.SkArticle = function SkArticle(p) {
    var st = {}; if (p.gap) st.gap = S(p.gap); if (p.top != null) st.paddingTop = S(p.top);
    var tl = p.titleLines == null ? 2 : p.titleLines, ts = 'heading-' + (p.titleSize || 'large'), kids = [];
    if (p.meta !== false) kids.push(h(CS.SkText, { key: 'm', t: 'label-xsmall', w: '35%' }));
    if (tl) kids.push(h('span', { key: 't', className: 'cs-sklines' }, tl > 1 ? [h(CS.SkText, { key: 0, t: ts, w: '90%' }), h(CS.SkText, { key: 1, t: ts, w: '55%' })] : h(CS.SkText, { t: ts, w: '65%' })));
    if (p.spacer) kids.push(h('div', { key: 'sp', style: { height: S(300) } }));
    (p.paragraphs || []).forEach(function (n, i) { kids.push(h(CS.SkLines, { key: 'p' + i, t: 'paragraph-medium', n: n })); });
    for (var i = 0; i < (p.sections || 0); i++) kids.push(h('div', { key: 's' + i, className: 'cs-article__sec', style: { gap: S(p.gap || 500) } }, h(CS.SkText, { t: 'heading-xsmall', w: pick(['50%', '42%', '56%'], i) }), h(CS.SkLines, { t: 'paragraph-medium', n: 3 })));
    return h(CS.Placeholders, { className: 'cs-article', style: p.gap || p.top != null ? st : undefined }, kids);
  };
  /* SkChat (like ChatBubble 34:389): bubbles as rounded blocks the bubble's shape (radius500), alternating in (left) / out (right) · items
     [[side, lines, width]] (default 5) — one region, the bubbles 12 apart (Chat body 187:15104) */
  var CHAT = [['in', 2, '78%'], ['out', 1, '62%'], ['in', 3, '80%'], ['out', 1, '40%'], ['in', 1, '55%']];
  var BUBBLE_H = { 1: S(1000), 2: S(1600), 3: 'calc(' + S(1600) + ' + ' + S(800) + ')' };   /* 8 + n × 24 + 8: 40 · 64 · 88 */
  CS.SkChat = function SkChat(p) {
    return h(CS.Placeholders, { className: 'cs-stack cs-gap-500' }, (p.items || CHAT).map(function (b, i) {
      return h(CS.Sk, { key: i, w: b[2], h: BUBBLE_H[b[1]] || BUBBLE_H[1], r: 500, className: 'cs-skchat' + (b[0] === 'out' ? ' cs-skchat--out' : '') });
    }));
  };
  /* SkMethodList (like RailList 48:2981 in Choose how to pay): the category rail (a 24 circle + a short bar per item) beside the groups (a group
     title bar, then rows: a 32 logo block, a name bar, the chevron) · rail (items, default 5) · groups [rows per group] (default [2, 3]) */
  CS.SkMethodList = function SkMethodList(p) {
    var rail = []; for (var i = 0; i < (p.rail || 5); i++) rail.push(h('span', { key: i, className: 'cs-rail__item' }, h(CS.SkCircle), h(CS.SkText, { t: 'label-xsmall', w: pick(['80%', '64%', '72%'], i), align: 'center' })));
    return h(CS.Placeholders, { className: 'cs-raillist' },
      h('div', { className: 'cs-rail' }, h('div', { className: 'cs-rail__track' }, rail)),
      h('div', { className: 'cs-raillist__list' }, (p.groups || [2, 3]).map(function (n, g) {
        var rows = []; for (var j = 0; j < n; j++) rows.push(h(CS.SkListRow, { key: j, logo: true, i: g * 3 + j }));
        return h('section', { key: g, className: 'cs-raillist__group' }, h('div', { className: 'cs-grouphead' }, h(CS.SkText, { t: 'label-xsmall', w: pick(['38%', '46%'], g), style: { flex: '1 1 auto' } })), rows);
      })));
  };
  /* SkLoanCard (like LoanStatusCard 34:263): state due (the Home card of a loan being paid: label + badge pill, amount, divider, due label and
     date, the 48 pill) | review (Loan details: title real, badge pill, chevron, amount, the meta line) · title (review: the fixed word) */
  CS.SkLoanCard = function SkLoanCard(p) {
    var pill = h(CS.Sk, { w: S(1600), h: S(700), r: 'full' });
    if (p.state === 'review') return h('div', { className: 'cs-card' },
      h('div', { className: 'cs-card__top' }, h(T, { t: 'label-medium' }, p.title || 'Application'), pill, h(CS.Icon, { name: 'chevron-right', size: 16 })),
      h(CS.SkText, { t: 'mono-display-medium', w: '55%' }),
      h('div', { className: 'cs-card__meta' }, h(CS.SkCircle, { size: S(600) }), h(CS.SkText, { t: 'paragraph-small', w: '50%', style: { flex: '1 1 auto' } })));
    return h('div', { className: 'cs-card cs-card--due' },
      h('div', { className: 'cs-card__top' }, h(CS.SkText, { t: 'label-medium', w: '40%' }), pill),
      h('div', { className: 'cs-card__amount' }, h(CS.SkText, { t: 'mono-display-medium', w: '55%', style: { flex: '1 1 auto' } })),
      h(CS.Divider),
      h('div', { className: 'cs-card__due' },
        h('div', { className: 'cs-card__duetext', style: { flex: '1 1 auto' } }, h(CS.SkText, { t: 'paragraph-xsmall', w: '30%' }), h(CS.SkText, { t: 'label-medium', w: '50%' })),
        h(CS.Sk, { w: S(2400), h: S(1200), r: 'full' })));   /* the Pay now pill: 48 high, about its width */
  };
  /* SkTracker (like Tracker): title, sub, the steps bar as a block, the step words */
  CS.SkTracker = function SkTracker() {
    return h('div', { className: 'cs-tracker' }, h(CS.SkText, { t: 'heading-small', w: '65%' }), h(CS.SkText, { t: 'paragraph-small', w: '45%' }),
      h(CS.Sk, { h: S(100), r: 'full' }), h(CS.SkText, { t: 'paragraph-xsmall', w: '70%' }));
  };
  /* SkAccountHeader (like AccountHeader 49:3300): the masked number as a bar; the actions stay real · actions (nodes) */
  CS.SkAccountHeader = function SkAccountHeader(p) {
    return h('div', { className: 'cs-accthead' }, h('div', { className: 'cs-accthead__text', style: { alignItems: 'stretch' } }, h(CS.SkText, { t: 'heading-small', w: '45%' })),
      p.actions ? h('div', { className: 'cs-accthead__actions' }, p.actions) : null);
  };
  /* SkStatCard (like StatCard 94:308): the values as bars, the labels real · labels [text…] · footer (text: the blue strip, shown still) */
  CS.SkStatCard = function SkStatCard(p) {
    var cells = []; (p.labels || ['', '']).forEach(function (l, i) {
      if (i) cells.push(h('span', { key: 'd' + i, className: 'cs-stat__div' }));
      cells.push(h('div', { key: i, className: 'cs-stat__cell' }, h(CS.SkText, { t: 'heading-xsmall', w: S(900), align: 'center' }), l ? h(T, { t: 'paragraph-xsmall', as: 'small' }, l) : h(CS.SkText, { t: 'paragraph-xsmall', w: '50%', align: 'center' })));
    });
    return h(CS.Placeholders, { className: 'cs-stat' }, h('div', { className: 'cs-stat__row' }, cells),
      p.footer ? h('div', { className: 'cs-stat__foot' }, h(T, { t: 'label-small' }, p.footer), h(CS.Icon, { name: 'chevron-right', size: 16 })) : null);
  };
  /* SkAmountField (like AmountField 34:329, display): label real, the amount as a big bar, the line under it as a bar · label · range (false: none) */
  CS.SkAmountField = function SkAmountField(p) {
    return h('div', { className: 'cs-amount' }, h(T, { t: 'label-medium', className: 'cs-amount__label' }, p.label),
      h('div', { className: 'cs-amount__row' }, h(CS.SkText, { t: 'mono-display-medium', w: '55%', className: 'cs-amount__value' })),
      p.range === false ? null : h(CS.SkText, { t: 'paragraph-xsmall', w: '60%' }));
  };
  /* SkSteps (like Steps 48:3202): the numbered discs as 24 circles, each step a bar · n (default 4) */
  CS.SkSteps = function SkSteps(p) {
    var out = []; for (var i = 0; i < (p.n || 4); i++) out.push(h('li', { key: i, className: 'cs-howto__item' }, h(CS.SkCircle), h(CS.SkText, { t: 'paragraph-medium', w: pick(['85%', '70%', '78%', '90%'], i), className: 'cs-howto__text' })));
    return h('ol', { className: 'cs-howto' }, out);
  };
  /* SkQRCard (like QRCard 48:3301): the card real, the code a 200 block (radius300), the note a bar */
  CS.SkQRCard = function SkQRCard() {
    return h('div', { className: 'cs-qr' }, h(CS.Sk, { w: '12.5rem', h: '12.5rem', r: 300 }), h(CS.SkText, { t: 'paragraph-small', w: '70%', align: 'center' }));   /* the code's artwork size, 200 (.cs-qr__code) */
  };
  /* SkSection (like Section with a SectionHeader 26:136): the title as a bar, then the children with the page margin · gap (token, default 300) */
  CS.SkSection = function SkSection(p) {
    var gap = p.gap || 300;
    return h('section', { className: 'cs-stack cs-gap-' + gap }, h('div', { className: 'cs-secthead' }, h('div', { className: 'cs-secthead__text' }, h(CS.SkText, { t: 'heading-xsmall', w: '35%' }))),
      h('div', { className: 'cs-pad cs-stack cs-gap-' + gap }, p.children));
  };
})();
