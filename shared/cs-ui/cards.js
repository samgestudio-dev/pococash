/* @handoff reference — rows, cards and their states (QRCard draws a fake code: see MOCK) */
/* CashSaya UI — rows and cards: ListRow, AccountHead, LinkSection, AccountFoot, LoanStatusCard, InfoCard, Notice, MessageCard, PaymentRow,
   ExpandableCard, EmptyState, Illustration, Banner, PromoTag, FooterStrip, SavingsStrip, Tile, ChatBubble, ReviewCard,
   ReviewPost, RatingSummary, QuickActionCard, WelcomeHero. Depends on core.js (and form.js for Toggle / Radio in rows). */
(function () {
  'use strict';
  var tx = window.CS_I18N.tx;   /* every text a person reads is a string: shared/strings/en.js, tl.js */
  var CS = window.CS, R = window.React, h = CS.h, T = CS.Text, MT = CS.MT;
  function press(p) { return p.onClick ? Object.assign({ type: 'button', onClick: p.onClick }, CS.press()) : {}; }
  function tag(p) { return p.onClick ? CS.m.button : 'div'; }

  /* ListRow (26:94): + valueTone (negative: a status in red, loan history) ·: title · sub · icon · logo (a bank / e-wallet logo, CS.Logo — wins over icon) · logoSize (24: a brand logo in an icon's place) · trailing: chevron | value | toggle | radio | pill | none · value · on (toggle / radio) · pill (label)
     · onPill · locked (the toggle can't be changed, the row stays readable) · divider · plain (no icon: the divider starts at the page margin) · onClick · disabled (State=Disabled: greyed, logo / toggle / radio at 40 %, not tappable) */
  CS.ListRow = function ListRow(p) {
    var tr = p.trailing || 'chevron', off = !!p.disabled, q = off ? {} : p;
    return h(tag(q), Object.assign({ className: CS.cx('cs-row', !p.icon && !p.logo && 'cs-row--plain', off && 'is-disabled', p.className), 'aria-disabled': off ? 'true' : undefined }, press(q)),
      h('span', { className: 'cs-row__lead' }, p.logo ? h(CS.Logo, { name: p.logo, className: p.logoSize === 24 && 'cs-logo--24' }) : p.icon ? h(CS.Icon, { name: p.icon }) : null,
        h('span', { className: 'cs-row__text' }, h(T, { t: 'label-medium', className: 'cs-row__title' }, p.title), p.sub ? h(T, { t: 'paragraph-small', className: 'cs-row__sub' }, p.sub) : null)),
      tr === 'none' ? null : h('span', { className: 'cs-row__trail' },
        tr === 'value' || p.value ? h(T, { t: 'paragraph-medium', className: CS.cx('cs-row__value', p.valueTone && 'cs-row__value--' + p.valueTone) }, p.value) : null,
        tr === 'toggle' ? h(CS.Toggle, { on: p.on, onChange: p.onToggle, label: p.title, locked: p.locked }) : tr === 'radio' ? h(CS.Radio, { on: p.on }) : tr === 'pill' ? h(CS.PillButton, { label: p.pill, onClick: p.onPill, disabled: off })
          : h(CS.Icon, { name: 'chevron-right', size: 16 })),
      p.divider ? h('span', { className: 'cs-row__divider' }) : null);
  };
  /* Account (owner 2026-12-23): AccountHead in the brand top (CS.BrandHeader), then LinkSections split by grey bands (CS.Band) and
     AccountFoot in the white sheet (CS.HomeStage) — the same black top and sheet as Home and Pay; no cards in the sheet.
     AccountHead: who is logged in, on the brand top · title (the masked number — never the person's name, owner; or
     the logged-out welcome) · sub ("Manage account") · onClick (the whole row, with a chevron; none: plain text) · children (under the row:
     the logged-out Log in button) · loading (the title shows a bar; the rest is real) */
  CS.AccountHead = function AccountHead(p) {
    var ld = !!p.loading;
    var text = h('span', { className: 'cs-accthead__text' }, ld ? h(CS.SkText, { t: 'heading-medium', w: '70%', dark: true }) : h(T, { t: 'heading-medium', num: true }, p.title),
      p.sub ? h(T, { t: 'paragraph-small', className: 'cs-accthead__sub' }, p.sub) : null);
    return h(ld ? CS.Placeholders : 'div', { className: CS.cx('cs-accthead', p.className) },
      p.onClick ? h(CS.m.button, Object.assign({ type: 'button', className: 'cs-accthead__row', onClick: p.onClick }, CS.press()), text, h(CS.Icon, { name: 'chevron-right', size: 16 }))
        : h('div', { className: 'cs-accthead__row' }, text),
      p.children);
  };
  /* LinkSection: a list of plain rows on the white sheet — no dividers; sections are split by grey bands (CS.Band), never cards (owner
     2026-12-21) · title (Heading/XSmall; none for a lone row like Log out) · rows [{ title, icon, sub, tone ('negative': the sub in the
     negative colour), value, trailing ('none': no chevron), loading (the sub as a bar), onClick }] */
  CS.LinkSection = function LinkSection(p) {
    return h('section', { className: CS.cx('cs-links', !p.title && 'cs-links--bare', p.className) }, p.title ? h(T, { t: 'heading-xsmall', as: 'h2', className: 'cs-links__title' }, p.title) : null,
      (p.rows || []).map(function (r, i) {
        if (r.loading) return h(CS.Placeholders, { key: r.key || i }, h(CS.SkListRow, { icon: r.icon, title: r.title, sub: true, i: i }));
        return h(CS.ListRow, { key: r.key || i, icon: r.icon, title: r.title, sub: r.sub, value: r.value, trailing: r.trailing || (r.value ? 'value' : 'chevron'),
          onClick: r.onClick, className: CS.cx('cs-links__row', r.tone && 'cs-links__row--' + r.tone) });
      }));
  };
  /* The social accounts (owner 2026-11-20: Instagram, Facebook, YouTube) */
  CS.SOCIAL = [{ logo: 'instagram', label: 'Instagram' }, { logo: 'facebook', label: 'Facebook' }, { logo: 'youtube', label: 'YouTube' }];
  /* AccountFoot: the end of Account (owner 2026-12-23) — the social accounts as one row of logos (24 in a 48 tap area), then the company and
     the app version · onSocial(item) · text */
  CS.AccountFoot = function AccountFoot(p) {
    return h('footer', { className: CS.cx('cs-acctfoot', p.className) },
      h('div', { className: 'cs-acctfoot__social' }, CS.SOCIAL.map(function (x) {
        return h(CS.m.button, Object.assign({ key: x.logo, type: 'button', className: 'cs-acctfoot__link', 'aria-label': tx('ui.pococashOn', { app: x.label }), onClick: function () { p.onSocial && p.onSocial(x); } }, CS.press(true)),
          h(CS.Logo, { name: x.logo, className: 'cs-logo--24' }));
      })),
      p.text ? h(T, { t: 'paragraph-xsmall', className: 'cs-acctfoot__text' }, p.text) : null);
  };

  /* loading: three bars in the same places, for the Ink top (Pay while its payments load) */
  /* AmountSummary (Figma Pay · Overdue summary, owner 2026-11-21): a page-top summary without a card — a label row (icon · label, Label/XSmall
     caps), the amount (Mono/DisplayMedium), the reason (Paragraph/Small, secondary). · icon · tone (negative: the icon in the negative colour) ·
     label · amount · text · rise (owner 2026-11-21: the three lines come in one after another, row by row, when it appears) */
  CS.AmountSummary = function AmountSummary(p) {
    if (p.loading) return h(CS.Placeholders, { className: CS.cx('cs-amtsum', p.className) }, h(CS.SkText, { t: 'label-xsmall', w: '38%', dark: true }), h(CS.SkText, { t: 'mono-display-medium', w: '52%', dark: true }), h(CS.SkText, { t: 'paragraph-small', w: '74%', dark: true }));   /* the same three lines, so nothing moves when the data arrives */
    return h('div', { className: CS.cx('cs-amtsum', p.tone && 'cs-amtsum--' + p.tone, p.rise && 'cs-amtsum--rise', p.className) },
      h('div', { className: 'cs-amtsum__label' }, p.icon ? h(CS.Icon, { name: p.icon, size: 16 }) : null, h(T, { t: 'label-xsmall' }, p.label)),
      h(T, { t: 'mono-display-medium', num: true }, p.amount),
      p.text ? h(T, { t: 'paragraph-small', className: 'cs-amtsum__text' }, p.text) : null);
  };
  /* PartnerCard (Figma Partner card 569:31880, owner 2026-11-21 after 564:32075, in CashSaya style): a partner lender's offer in Home's For you —
     the Loan status card's box. logo (slug in assets/logos) · logoDark (its Dark artwork; shown under [data-theme="dark"]) · name (the logo's
     alt text) · tag (accent badge, e.g. "Best match") · amountLabel ("Borrow up to") · amount · termLabel ("Term up to") · term · cta
     ("Apply now") · onApply */
  CS.PartnerCard = function PartnerCard(p) {
    var src = function (n) { return CS.asset('logos/' + n + '.svg'); };
    return h('div', { className: CS.cx('cs-card cs-partner', p.className) },
      h('div', { className: 'cs-card__top' },
        h('span', { className: CS.cx('cs-partner__logo', p.logoDark && 'cs-partner__logo--duo') },
          h('img', { className: 'cs-partner__img', src: src(p.logo), alt: p.name || '', decoding: 'async', draggable: false }),
          p.logoDark ? h('img', { className: 'cs-partner__img cs-partner__img--dark', src: src(p.logoDark), alt: '', 'aria-hidden': true, decoding: 'async', draggable: false }) : null),
        p.tag ? h(CS.Badge, { label: p.tag, tone: 'accent' }) : null),
      h('div', { className: 'cs-stack cs-gap-100' }, h(T, { t: 'label-medium' }, p.amountLabel || tx('ui.borrowUp')), h(T, { t: 'mono-display-medium', num: true }, p.amount)),
      h(CS.Divider),
      h(CS.KV, { k: p.termLabel || tx('ui.termUp'), v: p.term }),
      h(CS.Button, { label: p.cta || tx('ui.applyNow'), onClick: p.onApply }));
  };
  /* LoanStatusCard (34:263): state: offer | active | overdue | review | paid | none · title · amount · badge · action (pill label) · onAction · onClick
     offer / review / paid: · meta · metaIcon (the line under the amount) — a chevron shows the card opens.
     active (34:190) / overdue (34:207), owner 2026-11-18: label + status badge ("Due in 12 days" / "Overdue 3 days"), the amount (· old: a
     struck-through earlier amount), a divider, then the due date (· dueLabel · dueDate; calendar / triangle-alert) on the left and the
     small primary pill "Pay now" on the right (owner, 2026-12-23: 48 was too tall) (space between). The defaults are Figma's sample words; pages pass their own.
     none (owner, 2026-12-28): nothing to pay, and still this same card, row for row and as tall, so Home never jumps: the label, the words where the amount stands (· title), the
     divider, one line (· body) and a check on black where "Pay now" is. No picture and no coloured ground: it has to look like a card that always lives here. */
  var LS;
  tx.each(function () { LS = { offer: { title: tx('common.youCanBorrowUp'), pill: [tx('common.borrow'), 'brand'] },
    active: { title: tx('common.nextPayment'), badge: ['Due in 12 days', 'neutral'], pill: [tx('common.payNow'), 'primary'], dueLabel: tx('common.dueDate'), dueIcon: 'calendar' },
    overdue: { title: tx('common.overdueAmount'), badge: ['Overdue 3 days', 'negative'], pill: [tx('common.payNow'), 'primary'], dueLabel: tx('ui.wasDue'), dueIcon: 'triangle-alert' },
    review: { title: tx('ui.application'), badge: [tx('common.inReview'), 'accent'] }, paid: { title: tx('ui.allPaid'), badge: [tx('common.paidOff'), 'positive'] } }; });
  CS.LoanStatusCard = function LoanStatusCard(p) {
    var state = p.state || 'offer', d = LS[state] || LS.offer, badge = p.badge !== undefined ? p.badge : d.badge,
      pill = p.action !== undefined ? (p.action ? [p.action, p.actionVariant || (d.pill || [])[1] || 'primary'] : null) : d.pill;
    var act = function (e) { e.stopPropagation(); p.onAction && p.onAction(); };
    if (state === 'none') return h(tag(p), Object.assign({ className: CS.cx('cs-card', 'cs-card--none', p.className) }, press(p)),
      h('div', { className: 'cs-card__top' }, h(T, { t: 'label-medium' }, tx('common.nextPayment'))),
      h('div', { className: 'cs-card__amount' }, h(T, { t: 'heading-medium' }, p.title || tx('ui.noPaymentsDue'))),
      h(CS.Divider),
      h('div', { className: 'cs-card__due' }, h(T, { t: 'paragraph-small', className: 'cs-card__body' }, p.body || tx('ui.yourNextPaymentWillShow')),
        h('span', { className: 'cs-card__check' }, h(CS.Icon, { name: 'check', size: 20 }))));
    if (state === 'active' || state === 'overdue') {
      return h(tag(p), Object.assign({ className: CS.cx('cs-card', 'cs-card--due', p.className) }, press(p)),
        h('div', { className: 'cs-card__top' }, h(T, { t: 'label-medium' }, p.title || d.title), badge ? h(CS.Badge, { label: badge[0] || badge, tone: badge[1] || 'neutral' }) : null),
        h('div', { className: 'cs-card__amount' }, h(T, { t: 'mono-display-medium', num: true }, p.amount), p.old ? h(T, { t: 'paragraph-small', as: 's', className: 'cs-card__old' }, p.old) : null),
        h(CS.Divider),
        h('div', { className: 'cs-card__due' },
          h('div', { className: 'cs-card__duetext' }, h(T, { t: 'paragraph-xsmall', className: 'cs-card__duelabel' }, p.dueLabel || d.dueLabel),
            h('div', { className: CS.cx('cs-card__duedate', state === 'overdue' && 'is-overdue') }, h(CS.Icon, { name: p.dueIcon || d.dueIcon, size: 16 }), h(T, { t: 'label-medium' }, p.dueDate))),
          pill ? h(CS.PillButton, { label: pill[0], variant: pill[1], onClick: act }) : null));
    }
    return h(tag(p), Object.assign({ className: CS.cx('cs-card', p.className) }, press(p)),
      h('div', { className: 'cs-card__top' }, h(T, { t: 'label-medium' }, p.title || d.title), badge ? h(CS.Badge, { label: badge[0] || badge, tone: badge[1] || 'neutral' }) : null, h(CS.Icon, { name: 'chevron-right', size: 16 })),
      h(T, { t: 'mono-display-medium', num: true }, p.amount),
      p.meta ? h('div', { className: 'cs-card__meta' }, h(CS.Icon, { name: p.metaIcon || 'info', size: 16 }), h(T, { t: 'paragraph-small' }, p.meta)) : null,
      pill ? h(CS.PillButton, { label: pill[0], variant: pill[1], onClick: act }) : null);
  };
  /* InfoCard (68:479): title · body · tone: neutral | info | warning | negative (picks the icon and its colour) · icon · action (pill label)
     · actionSize: small (Action=Small: the small secondary pill) | large (Action=Large, owner 2026-11-18: a full-width primary 48 pill —
     the failed-transfer home card 125:8514) · onAction */
  var TONE_ICON = { neutral: 'shield-check', info: 'info', warning: 'triangle-alert', negative: 'circle-x', brand: 'percent', positive: 'circle-check' };
  CS.InfoCard = function InfoCard(p) {
    var tone = p.tone || 'neutral', lg = p.actionSize === 'large';
    return h('div', { className: CS.cx('cs-card', 'cs-card--' + tone, p.className) },
      h('div', { className: 'cs-card__head' }, h('div', { className: 'cs-card__headtext' }, h(T, { t: 'heading-small' }, p.title), p.body ? h(T, { t: 'paragraph-medium', className: 'cs-card__body' }, p.body) : null),
        h(CS.Icon, { name: p.icon || TONE_ICON[tone], className: 'cs-card__icon' })),
      p.action ? h(CS.PillButton, { label: p.action, onClick: p.onAction, variant: lg ? 'primary' : undefined, size: lg ? 'large' : undefined, className: lg ? 'cs-card__cta' : undefined }) : null);
  };
  /* PageDots (Figma Page dots 342:25445): count · on (index) */
  CS.PageDots = function PageDots(p) {
    var n = p.count || 3, out = []; for (var i = 0; i < n; i++) out.push(h('i', { key: i, className: i === p.on ? 'is-on' : null }));
    return h('div', { className: CS.cx('cs-dots', p.className), 'aria-hidden': true }, out);
  };
  /* Pager (owner, 2026-11-20 — "左右滑动不要渐变动效，要直接跟手的滑动"; replaces the 2026-11-18 crossfade): pages [elements] · index ·
     onChange(i) · dots (default true). The pages sit side by side in a horizontal scroller with scroll snap, so the browser moves them under
     the finger (and flings) on the compositor — no JS per frame. When the scroll rests on another page, onChange(i); a new index from outside
     (Next) scrolls there smoothly (at once with reduced motion). A mouse drag moves the scroller by hand, then snaps to the nearest page. */
  CS.Pager = function Pager(p) {
    var pages = p.pages || [], i = p.index || 0, sc = R.useRef(null), st = R.useRef({ auto: null, idx: i }), onChange = R.useRef(p.onChange);
    onChange.current = p.onChange; st.current.idx = i;
    function w() { return sc.current ? sc.current.clientWidth || 1 : 1; }
    function to(j, smooth) {
      var el = sc.current; if (!el) return; st.current.auto = j;
      el.scrollTo({ left: j * w(), behavior: smooth && !CS.reduce ? 'smooth' : 'auto' });
      if (!smooth || CS.reduce) st.current.auto = null;
    }
    R.useLayoutEffect(function () { to(i, false); }, []);
    /* a new index from outside: scroll there, unless the scroll is already on it (the change came from the finger) */
    R.useEffect(function () { var el = sc.current; if (el && Math.round(el.scrollLeft / w()) !== i) to(i, true); }, [i]);
    R.useEffect(function () {
      var el = sc.current, raf = 0, t = 0, drag = null;
      /* snap comes back only once the page has landed: turned back on mid-scroll, it would cancel the smooth scroll and snap to the nearer page */
      function land() { st.current.auto = null; if (!drag) el.classList.remove('is-drag'); }
      function settle() {
        var j = Math.max(0, Math.min(pages.length - 1, Math.round(el.scrollLeft / w())));
        if (j !== st.current.idx && onChange.current) onChange.current(j);
      }
      function onScroll() {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = 0; var a = st.current.auto;
          if (a !== null) { if (Math.abs(el.scrollLeft - a * w()) < 1) land(); return; }   /* our own smooth scroll: wait for it */
          if (!drag) settle();
        });
        clearTimeout(t); t = setTimeout(land, 400);   /* safety: a smooth scroll that never lands exactly */
      }
      function md(e) {
        if (e.pointerType !== 'mouse' || e.button) return;
        drag = { x: e.clientX, left: el.scrollLeft, moved: false }; st.current.auto = null;
        var mv = function (ev) { var dx = ev.clientX - drag.x; if (Math.abs(dx) > 3 && !drag.moved) { drag.moved = true; el.classList.add('is-drag'); if (CS.gesture) CS.gesture(); } if (drag.moved) el.scrollLeft = drag.left - dx; };
        var up = function () {
          window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
          var d = drag; drag = null; if (!d.moved) return;
          var dx = d.left - el.scrollLeft, base = Math.round(d.left / w()), j = base;
          if (Math.abs(dx) > w() * 0.2) j = base + (dx < 0 ? 1 : -1);   /* a short flick past a fifth turns the page */
          j = Math.max(0, Math.min(pages.length - 1, j));
          to(j, true); clearTimeout(t); t = setTimeout(land, 400); if (j !== st.current.idx && onChange.current) onChange.current(j);
        };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
      }
      el.addEventListener('scroll', onScroll, { passive: true }); el.addEventListener('pointerdown', md);
      return function () { cancelAnimationFrame(raf); clearTimeout(t); el.removeEventListener('scroll', onScroll); el.removeEventListener('pointerdown', md); };
    }, [pages.length]);
    return h('div', { className: CS.cx('cs-pager', p.className) },
      h('div', { ref: sc, className: 'cs-pager__track' }, pages.map(function (pg, k) { return h('div', { key: k, className: 'cs-pager__page', 'aria-hidden': k !== i ? true : undefined }, pg); })),
      p.dots === false ? null : h(CS.PageDots, { count: pages.length, on: i }));
  };
  /* the Notice's own icons (Figma Notice 34:310 variants — owner 2026-11-20: the demo used the Info card's, e.g. a shield on the neutral
     "Questions about the pause?" notice): neutral and info = info, negative and warning = triangle-alert */
  var NOTICE_ICON = { neutral: 'info', info: 'info', warning: 'triangle-alert', negative: 'triangle-alert', brand: 'percent', positive: 'circle-check' };
  /* Notice (34:310): text · tone: neutral | brand | negative | info | positive | warning · icon · action (pill label) · onAction */
  CS.Notice = function Notice(p) {
    var tone = p.tone || 'neutral';
    return h('div', { className: CS.cx('cs-notice', tone !== 'neutral' && 'cs-notice--' + tone, p.className), role: tone === 'negative' ? 'alert' : undefined },
      h(CS.Icon, { name: p.icon || NOTICE_ICON[tone] || 'info' }), h(T, { t: 'paragraph-small', className: 'cs-notice__text' }, p.text || p.children),
      p.action ? h(CS.PillButton, { label: p.action, variant: 'primary', onClick: p.onAction }) : null);
  };
  /* NoticeStrip (Figma Notice strip 627:34305, owner 2026-11-21: the scam tip, smaller, always above the Pay bar): one line in a grey box —
     a 16 px icon (tone colours it, like Notice), Paragraph/XSmall text, an underlined Label/XSmall link. text · tone · icon · action · onAction */
  CS.NoticeStrip = function NoticeStrip(p) {
    var tone = p.tone || 'neutral';
    return h('div', { className: CS.cx('cs-nstrip', tone !== 'neutral' && 'cs-nstrip--' + tone, p.className) },
      h(CS.Icon, { name: p.icon || NOTICE_ICON[tone] || 'info', size: 16 }), h(T, { t: 'paragraph-xsmall', className: 'cs-nstrip__text' }, p.text || p.children),
      p.action ? h('button', { type: 'button', className: 'cs-nstrip__act cs-t-label-xsmall', onClick: p.onAction }, p.action) : null);
  };
  /* TextLink (Figma Text link 629:34279, owner 2026-11-21): a small underlined link with a chevron, centred under content (e.g. "Cancel loan"
     in the payment detail). label · onClick · chevron (default on) */
  CS.TextLink = function TextLink(p) {
    return h('div', { className: CS.cx('cs-tlink-row', p.className) }, h('button', { type: 'button', className: 'cs-tlink', onClick: p.onClick },
      h(T, { t: 'label-small', className: 'cs-tlink__label' }, p.label || p.children), p.chevron === false ? null : h(CS.Icon, { name: 'chevron-right', size: 16 })));
  };
  /* MessageCard (39:344): meta · title · body · unread (blue dot, owner) · onClick */
  CS.MessageCard = function MessageCard(p) {
    return h(tag(p), Object.assign({ className: CS.cx('cs-msg', p.className) }, press(p)),
      h('span', { className: 'cs-msg__meta' }, p.unread ? h('i', { className: 'cs-msg__dot' }) : null, h(T, { t: 'label-xsmall' }, p.meta)),
      h(T, { t: 'label-medium' }, p.title), p.body ? h(T, { t: 'paragraph-small', className: 'cs-msg__body' }, p.body) : null);
  };
  /* PaymentRow (39:332, 72 high; 88 when the sub wraps): title · sub · amount · overdue · on (selected) · onClick (tick) · onDetail (the amount
     and a small chevron — owner 2026-11-21 — open the payment's detail; the rest of the row ticks it). The Pay list and the Pay calendar use it. */
  CS.PaymentRow = function PaymentRow(p) {
    var amt = p.onDetail ? h(CS.m.span, Object.assign({ role: 'button', tabIndex: 0, className: 'cs-pay__amt cs-pay__amt--btn', 'aria-label': tx('ui.paymentDetail', { amount: p.amount }),
        onClick: function (e) { e.stopPropagation(); p.onDetail(); } }, CS.press()), h(T, { t: 'label-medium' }, p.amount), h(CS.Icon, { name: 'chevron-right', size: 16, className: 'cs-pay__chev' }))
      : h(T, { t: 'label-medium' }, p.amount);
    return h(tag(p), Object.assign({ className: CS.cx('cs-pay', p.overdue && 'cs-pay--overdue', p.className) }, press(p)),
      h(CS.Check, { on: p.on }), h('span', { className: 'cs-pay__text' }, h(T, { t: 'label-medium' }, p.title), h(T, { t: 'paragraph-small', as: 'small' }, p.sub)), amt);
  };
  /* ExpandableCard (57:329): title · sub · open · onToggle · children (the body when open) */
  CS.ExpandableCard = function ExpandableCard(p) {
    return h('div', { className: CS.cx('cs-expand', p.className) },
      h('div', { className: 'cs-expand__head' }, h('span', { className: 'cs-expand__text' }, h(T, { t: 'label-medium' }, p.title), p.sub ? h(T, { t: 'paragraph-xsmall', as: 'small' }, p.sub) : null),
        h(CS.CircleButton, { icon: p.open ? 'minus' : 'plus', label: p.open ? tx('common.close') : tx('ui.open'), onClick: p.onToggle })),
      h(CS.AP, { initial: false }, p.open ? h(CS.m.div, { key: 'b', className: 'cs-expand__body', initial: { height: 0, opacity: 0 }, animate: { height: 'auto', opacity: 1, transition: MT.PAGE }, exit: { height: 0, opacity: 0, transition: MT.FADE } }, p.children) : null));
  };
  /* EmptyState (34:340): art (Art name) · title · body · action (pill label) · onAction · artSize (96 | 120 | 160 | 200; default 200 since the character scenes, owner 2026-12-21 —
     the scene needs the room; big is the same)  — no invented actions (owner) */
  CS.EmptyState = function EmptyState(p) {
    var as = p.artSize || 200;
    return h('div', { className: CS.cx('cs-empty', p.action && 'cs-empty--action', p.className) },
      p.art ? h(CS.Art, { name: p.art, className: CS.cx('cs-empty__art', as !== 120 && 'cs-empty__art--' + as) }) : null,
      h(T, { t: 'heading-xsmall' }, p.title), p.body ? h(T, { t: 'paragraph-medium', as: 'p' }, p.body) : null,
      p.action ? h(CS.PillButton, { label: p.action, variant: 'primary', onClick: p.onAction }) : null);
  };
  /* Illustration (34:170): a placeholder box for art not drawn yet · size 96 | 120 | hero | card · name (Art to show instead, when there is one) */
  CS.Illustration = function Illustration(p) {
    var s = p.size || 96, st = s === 'hero' ? { width: '100%', aspectRatio: '360 / 200', borderRadius: 0 } : s === 'card' ? { width: '100%', aspectRatio: '328 / 160' } : { width: CS.rem(s), height: CS.rem(s) };
    return p.name ? h(CS.Art, { name: p.name, style: st, className: p.className }) : h('div', { className: CS.cx('cs-illo', p.className), style: st }, h(T, { t: 'label-xsmall' }, 'illo'));
  };
  /* Banner (68:1320): src (image) · alt · onClick — without src it shows the 656×240 placeholder */
  CS.Banner = function Banner(p) {
    if (p.loading) return h('div', { className: CS.cx('cs-banner', p.className), 'aria-hidden': true }, h(CS.Sk, { w: '100%', h: '100%', r: 400 }));
    return h(tag(p), Object.assign({ className: CS.cx('cs-banner', p.className) }, press(p)),
      p.src ? h('img', { src: p.src, alt: p.alt || '', style: { width: '100%', height: '100%', objectFit: 'cover' } }) : h(T, { t: 'label-xsmall' }, 'Banner image · 656×240 @2x'));
  };
  /* WebEmbed (owner, 2026-12-22): a web page shown inside a page (an iframe), as tall as it says it is · src · title (for screen readers) ·
     placeholder (what the grey box says until the page is ready; without it nothing shows) · onOpen(url) (default: a new tab) ·
     look (which of our tokens colours what in the page; EMBED_LOOK unless given).
     The page and we talk with postMessage (CredFlux's embedding note V0.1, 2026-12-23; API.md, "The offers page"). From the page:
     { type: 'diversion:ready' | 'diversion:resize', height } sets the height (0 folds it away); { type: 'diversion:product-click', url } asks us
     to open a link, once and unchanged; { type: 'diversion:hello' } asks for colours. We answer with { type: 'diversion:theme', vars }: the
     whole set in the colours of the theme now on, sent again when Light / Dark changes, so the page follows without reloading. Only messages
     from this iframe and its own address count, only links under the page's own /go/ open, and nothing about the person is ever sent.
     The page's server must allow our address; until then the browser blocks it, it never says ready, and the frame stays folded away.
     The glass: a finger on an iframe belongs to the page inside, so the sheet around it could not be dragged from the cards (owner, 2026-12-23). A clear
     layer over the frame keeps every drag and scroll ours; a tap on it is passed on as { type: 'diversion:tap', x, y } (px in the frame) and the
     page clicks what is there. A page says it can with hello { taps: true }; for one that can't, the glass is only there while the sheet rests
     (.is-rest), so its cards can still be tapped once the sheet is up.
     A page that never says hello has white cards with no line, so it sits on a grey ground; one that takes our colours needs none. */
  var EMBED_LOOK = { '--cf-card': '--bg-secondary', '--cf-text': '--content-primary', '--cf-text-2': '--content-secondary',
    '--cf-btn': '--bg-inverse-primary', '--cf-btn-text': '--content-inverse-primary', '--cf-radius': '--radius-400' };
  CS.WebEmbed = function WebEmbed(p) {
    var ref = R.useRef(null), height = R.useState(null), own = R.useState(false), taps = R.useState(false), live = R.useRef(null), H = height[0];
    live.current = { open: p.onOpen || function (url) { window.open(url, '_blank', 'noopener'); }, look: p.look || EMBED_LOOK };
    R.useEffect(function () {
      var el = ref.current, page = new URL(p.src, location.href), hello = false;
      function paint() {
        var st = getComputedStyle(el), vars = {}, look = live.current.look;
        Object.keys(look).forEach(function (k) {
          var v = st.getPropertyValue(look[k]).trim();
          if (/rem$/.test(v)) v = parseFloat(v) * parseFloat(getComputedStyle(document.documentElement).fontSize) + 'px';   /* the page has its own rem */
          if (v) vars[k] = v;
        });
        el.contentWindow.postMessage({ type: 'diversion:theme', vars: vars }, page.origin);
      }
      function on(e) {
        var d = e.data;
        if (e.source !== el.contentWindow || e.origin !== page.origin || !d) return;
        if (d.type === 'diversion:hello') { hello = true; own[1](true); taps[1](d.taps === true); paint(); }
        else if ((d.type === 'diversion:ready' || d.type === 'diversion:resize') && isFinite(d.height) && d.height >= 0) height[1](Math.min(Math.ceil(d.height), 10000));
        else if (d.type === 'diversion:product-click' && String(d.url).indexOf(page.origin + page.pathname + '/go/') === 0) live.current.open(String(d.url));
      }
      var theme = new MutationObserver(function () { if (hello) paint(); });
      height[1](null); own[1](false); taps[1](false); window.addEventListener('message', on);
      theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      el.src = page.href;   /* only now that someone listens */
      return function () { window.removeEventListener('message', on); theme.disconnect(); };
    }, [p.src]);
    /* a click only comes from a tap: a drag that moved the sheet or scrolled sends none */
    function tap(e) {
      var r = e.currentTarget.getBoundingClientRect();
      if (taps[0]) ref.current.contentWindow.postMessage({ type: 'diversion:tap', x: Math.round(e.clientX - r.left), y: Math.round(e.clientY - r.top) }, new URL(p.src, location.href).origin);
    }
    return h('div', { className: CS.cx('cs-embed', H && 'is-on', own[0] && 'is-themed', taps[0] && 'is-taps', p.className) },
      H === null && p.placeholder ? h('div', { className: 'cs-embed__wait' }, h(T, { t: 'label-xsmall' }, p.placeholder)) : null,
      h('div', { className: 'cs-embed__view' }, h('iframe', { ref: ref, title: p.title, className: 'cs-embed__frame', sandbox: 'allow-scripts allow-same-origin', tabIndex: H ? undefined : -1, 'aria-hidden': H ? undefined : true,
        style: { height: (H || 0) + 'px' } }), H ? h('div', { className: 'cs-embed__glass', 'aria-hidden': true, onClick: tap }) : null));   /* px: the page measures itself in px */
  };
  /* PromoTag (103:11041): text · icon (percent) — the blue tag for the early-settlement waiver (owner) */
  CS.PromoTag = function PromoTag(p) { return h('div', { className: CS.cx('cs-promo', p.className) }, h(CS.Icon, { name: p.icon || 'percent' }), h(T, { t: 'label-small' }, p.text)); };
  /* PromoTicker (Figma Promo ticker 561:31374, owner 2026-11-21): items [{ text, icon }] · interval (ms, 3500) · label — PromoTags in one box
     of fixed height (scale1200 = 48: each line keeps to 2 lines, centred), so nothing below moves. Every interval the next line slides up
     (0.4 s, transform only) and the list loops through a copy of the first line; it waits while the page is hidden; under reduced motion
     the lines swap without sliding. The box sits at the page's side padding. */
  CS.PromoTicker = function PromoTicker(p) {
    var items = p.items || [], n = items.length, ms = p.interval || 3500;
    var st = R.useState(0), i = st[0], set = st[1], sn = R.useState(false), snap = sn[0];
    R.useEffect(function () {
      if (n < 2) return;
      var t = setInterval(function () { if (!document.hidden) set(function (x) { return x >= n ? x : x + 1; }); }, ms);
      return function () { clearInterval(t); };
    }, [n, ms]);
    /* on the copy of the first line, jump back to the real one with no slide once the slide (0.4 s) is over — at once under reduced motion */
    R.useEffect(function () {
      if (i < n || n < 2) return;
      var t = setTimeout(function () { sn[1](true); set(0); }, CS.reduce ? 0 : CS.MT.TICKER.duration * 1000 + 50);
      return function () { clearTimeout(t); };
    }, [i]);
    R.useEffect(function () {
      if (!snap) return;
      var r = requestAnimationFrame(function () { r = requestAnimationFrame(function () { sn[1](false); }); });
      return function () { cancelAnimationFrame(r); };
    }, [snap]);
    var list = n > 1 ? items.concat([items[0]]) : items;
    return h('div', { className: CS.cx('cs-pad', p.className) },
      h('div', { className: 'cs-ticker', role: 'group', 'aria-label': p.label || tx('ui.offers') },
        h('div', { className: CS.cx('cs-ticker__track', snap && 'is-snap'), style: { transform: 'translateY(calc(' + (-i) + ' * var(--cs-ticker-h)))' } },
          list.map(function (x, k) { return h('div', { key: k, className: 'cs-ticker__item', 'aria-hidden': k >= n ? true : undefined }, h(CS.PromoTag, { text: x.text, icon: x.icon })); }))));
  };
  /* FooterStrip (136:67): text · chevron · onClick — the blue strip at a card's foot */
  CS.FooterStrip = function FooterStrip(p) {
    return h(tag(p), Object.assign({ className: CS.cx('cs-footstrip', p.className) }, press(p)), h(T, { t: 'label-small' }, p.text), p.chevron ? h(CS.Icon, { name: 'chevron-right', size: 16 }) : null);
  };
  /* SavingsStrip (34:270): text · icon */
  CS.SavingsStrip = function SavingsStrip(p) { return h('div', { className: CS.cx('cs-savings', p.className) }, h(CS.Icon, { name: p.icon || 'ticket' }), h(T, { t: 'label-small' }, p.text)); };
  /* Tile (30:74): label · icon · onClick */
  CS.Tile = function Tile(p) { return h(tag(p), Object.assign({ className: CS.cx('cs-tile', p.className) }, press(p)), h(CS.Icon, { name: p.icon }), h(T, { t: 'label-medium' }, p.label)); };
  /* (SkeletonRow was replaced by the content-shaped skeletons in skeleton.js, owner 2026-11-21) */
  /* ChatBubble (34:389): side: out | in · children */
  CS.ChatBubble = function ChatBubble(p) { return h('div', { className: CS.cx('cs-chat', p.side === 'in' && 'cs-chat--in', p.className) }, h(T, { t: 'paragraph-medium' }, p.children)); };
  /* Stars: n (of 5) · small */
  CS.Stars = function Stars(p) { var out = []; for (var i = 0; i < 5; i++) out.push(h(CS.Icon, { key: i, name: 'star', style: i < (p.n == null ? 5 : p.n) ? null : { opacity: 0.25 } })); return h('span', { className: CS.cx('cs-stars', p.small && 'cs-stars--sm') }, out); };
  /* ReviewCard (39:276): quote · name (a first name and a city — sample reviews, not the user) */
  CS.ReviewCard = function ReviewCard(p) {
    return h('div', { className: CS.cx('cs-review', p.className) }, h(CS.Stars, { n: p.stars }), h(T, { t: 'paragraph-medium' }, p.quote), h(T, { t: 'label-small', as: 'small' }, p.name));
  };
  /* ReviewPost (167:590): Google Play style · name · initial · date · stars · quote · helpful · vote ('up' | 'down': picked to start with)
     The author row ends with thumbs up / down (owner, 2026-11-18, in place of ⋯): tap one to pick it, tap it again to clear. */
  CS.ReviewPost = function ReviewPost(p) {
    var vs = R.useState(p.vote || null), vote = vs[0];
    var btn = function (k) {
      return h(CS.m.button, Object.assign({ type: 'button', className: CS.cx('cs-post__vote', vote === k && 'is-on'), 'aria-pressed': vote === k, 'aria-label': k === 'up' ? tx('ui.helpful') : tx('ui.notHelpful'),
        onClick: function () { vs[1](vote === k ? null : k); p.onVote && p.onVote(vote === k ? null : k); } }, CS.press(true)), h(CS.Icon, { name: k === 'up' ? 'thumbs-up' : 'thumbs-down', size: 20 }));
    };
    return h('div', { className: CS.cx('cs-post', p.className) },
      h('div', { className: 'cs-post__author' }, h('span', { className: 'cs-post__avatar' }, h(T, { t: 'label-medium' }, p.initial || (p.name || '?')[0])), h(T, { t: 'label-medium', as: 'b' }, p.name),
        h('div', { className: 'cs-post__votes' }, btn('up'), btn('down'))),
      h('div', { className: 'cs-post__rate' }, h(CS.Stars, { n: p.stars, small: true }), h(T, { t: 'paragraph-xsmall' }, p.date)),
      h(T, { t: 'paragraph-medium', as: 'p' }, p.quote), p.helpful ? h(T, { t: 'paragraph-xsmall', as: 'small' }, p.helpful) : null);
  };
  /* RatingSummary (167:610): score · count · bars [5★ share … 1★ share] (0–1) */
  CS.RatingSummary = function RatingSummary(p) {
    // MOCK(Q1): the default bars are sample; pass Q1 bars
    var bars = p.bars || [0.82, 0.1, 0.03, 0.02, 0.03];
    return h('div', { className: CS.cx('cs-rating', p.className) },
      h('div', { className: 'cs-rating__score' }, h(T, { t: 'heading-xlarge' }, p.score), h(CS.Stars, { small: true }), h(T, { t: 'paragraph-xsmall', as: 'small' }, p.count)),
      h('div', { className: 'cs-rating__bars' }, bars.map(function (b, i) {
        return h('div', { key: i, className: 'cs-rating__bar' }, h(T, { t: 'paragraph-xsmall' }, 5 - i), h('span', { className: 'cs-rating__track' }, h('i', { style: { width: Math.round(b * 100) + '%' } })));
      })));
  };
  /* QuickActionCard (166:610): title · caption · art (Art name, e.g. quick-repay) · onClick */
  CS.QuickActionCard = function QuickActionCard(p) {
    return h(CS.m.button, Object.assign({ type: 'button', className: CS.cx('cs-quick', p.className), onClick: p.onClick }, CS.press()),
      h('span', { className: 'cs-quick__top' }, h(CS.Art, { name: p.art }), h(CS.Icon, { name: 'arrow-right' })),
      h('span', { className: 'cs-quick__text' }, h(T, { t: 'label-large' }, p.title), h(T, { t: 'paragraph-xsmall', as: 'small' }, p.caption)));
  };
  /* WelcomeHero (39:290): art · title · body · action (button label) · onAction */
  CS.WelcomeHero = function WelcomeHero(p) {
    return h('div', { className: CS.cx('cs-hero', p.className) }, h(CS.Art, { name: p.art || 'hero-welcome', className: 'cs-hero__art' }),
      h('div', { className: 'cs-hero__content' }, h(T, { t: 'heading-large' }, p.title), h(T, { t: 'paragraph-medium', as: 'p' }, p.body),
        p.action ? h(CS.Button, { variant: 'brand', label: p.action, onClick: p.onAction }) : null));
  };
  /* PageHead: the big title of a secondary page · title · sub · size: large (Heading/Large) | medium | small · children (under the text)
     · gap (token between the lines: 300 = 8 default; 600 = 16 — Withdrawal method 46:2652, log in 43:1095, change phone) */
  CS.PageHead = function PageHead(p) {   /* + icon (a 48 round badge above the title, 12 between: SEC page 63:5753 · Hero) · center · subSize (medium | small) */
    return h('div', { className: CS.cx('cs-pagehead', p.icon && 'cs-pagehead--icon', p.center && 'cs-pagehead--center', p.className), style: p.gap != null ? { gap: 'var(--space-' + p.gap + ')' } : undefined },
      p.icon ? h('span', { className: 'cs-pagehead__icon' }, h(CS.Icon, { name: p.icon })) : null,
      h(T, { t: 'heading-' + (p.size || 'large'), as: 'h1', className: 'cs-pagehead__title' }, p.title),
      p.sub ? h(T, { t: 'paragraph-' + (p.subSize || 'medium'), as: 'p', className: 'cs-pagehead__sub' }, p.sub) : null, p.children);
  };
  /* Tracker: where a loan is · title · sub · tone (negative: the sub in red) · filled (steps done of 4) · steps (the words under the bar) */
  CS.Tracker = function Tracker(p) {
    return h('div', { className: CS.cx('cs-tracker', p.tone === 'negative' && 'is-negative', p.className) },
      h(T, { t: 'heading-small' }, p.title), p.sub ? h(T, { t: 'paragraph-small', className: 'cs-tracker__sub' }, p.sub) : null,
      h(CS.ProgressSteps, { filled: p.filled, of: p.of }), p.steps ? h(T, { t: 'paragraph-xsmall', className: 'cs-tracker__steps' }, p.steps) : null);
  };
  /* SubmittingCard (Borrow · submit · sending): title · rows [[icon, text]] · filled (progress) · note */
  CS.SubmittingCard = function SubmittingCard(p) {
    return h('div', { className: CS.cx('cs-submit', p.className) }, h(T, { t: 'heading-small' }, p.title),
      (p.rows || []).map(function (r, i) { return h('div', { key: i, className: 'cs-submit__row' }, h('span', { className: 'cs-circle cs-circle--filled' }, h(CS.Icon, { name: r[0] })), h(T, { t: 'paragraph-medium' }, r[1])); }),
      h(CS.ProgressSteps, { filled: p.filled, of: p.of }), p.note ? h(T, { t: 'paragraph-xsmall', className: 'cs-submit__note' }, p.note) : null);
  };
  /* Result: a full-page outcome — art · title · body · artSize (200 default since the character scenes, 2026-12-21 | 160: sending code
     43:1259 | 96 | 120) · rows [[key, value]…] (what was done, in a grey block) · children (a question: CS.Feedback). Placed in .cs-center, which centres it between the bars as Figma does. */
  CS.Result = function Result(p) {
    var as = p.artSize || 200;
    return h('div', { className: CS.cx('cs-result', p.rows && 'cs-result--rows', p.className) }, p.art ? h(CS.Art, { name: p.art, className: CS.cx('cs-result__art', as !== 160 && 'cs-result__art--' + as) }) : null,
      h(T, { t: 'heading-small' }, p.title), p.body ? h(T, { t: 'paragraph-medium', as: 'p' }, p.body) : null,
      p.rows ? h('div', { className: 'cs-result__rows' }, h(CS.KVs, null, p.rows.map(function (r) { return h(CS.KV, { key: r[0], k: r[0], v: r[1] }); }))) : null, p.children);
  };
  /* LetterHeader: an A–Z list's letter (Choose your bank) · letter */
  CS.LetterHeader = function LetterHeader(p) { return h(T, { t: 'label-xsmall', className: 'cs-letter' }, p.letter); };

  /* ListLabel: the small caps label over a group of rows ("OVERDUE", "QR CODE") · text · tone (negative) · space: default (8 above, 4 below)
     | group (16 above, 4 below: 36 high — Loan history's month labels) | flush (none: the page's gap spaces it — the Pay tab, 16 / 16) */
  CS.ListLabel = function ListLabel(p) { return h(T, { t: 'label-xsmall', className: CS.cx('cs-listlabel', p.tone && 'cs-listlabel--' + p.tone, p.space && p.space !== 'default' && 'cs-listlabel--' + p.space, p.className) }, p.text); };
  /* ListGroupHeader (441:29136): a group's title inside a list (Choose how to pay) — the list label (caps, tertiary) lined up with the rows · title
     · badge (text right after it, e.g. "Recommended") · badgeTone (brand) */
  CS.ListGroupHeader = function ListGroupHeader(p) {
    return h('div', { className: CS.cx('cs-grouphead', p.className) }, h(T, { t: 'label-xsmall', className: 'cs-grouphead__title' }, p.title),
      p.badge ? h(CS.Badge, { tone: p.badgeTone || 'brand', label: p.badge }) : null);
  };
  /* SideRail (441:29135 Side rail item): a column of categories beside a list · items [{ label, icon, disabled }] · on (index) · onChange(i) · id (for
     the sliding card, when two rails are on one screen). The selected one is an ink card (radius 12, like a chip that is on) — a MaskTrack: it
     slides (MT.LAYOUT) and can be held and dragged; inside it the icon and label are white, outside grey. A disabled one (nothing in it can be
     used) is greyed and can't be tapped or landed on. */
  CS.SideRail = function SideRail(p) {
    return h(CS.MaskTrack, { className: CS.cx('cs-rail', p.className), trackClass: 'cs-rail__track', layerClass: 'cs-rail__layer', axis: 'y', drag: true, label: p.label || tx('ui.categories'),
      items: p.items || [], on: p.on, onChange: p.onChange, disabled: function (it) { return !!it.disabled; }, itemClass: function () { return 'cs-rail__item'; },
      render: function (it) { return [h(CS.Icon, { key: 'i', name: it.icon }), h(T, { key: 't', t: 'label-xsmall', className: 'cs-rail__label' }, it.label)]; } });
  };
  /* RailList (Choose how to pay 48:2981 "Body"): a SideRail beside a scrolling list of groups. Tapping a category scrolls to its first group;
     scrolling selects the category of the group at the top · rail [{ label, icon }] · sections [{ key, title, badge, rail (category index),
     children (rows) }] · empty (shown when there are no sections, e.g. a search with no match) */
  CS.RailList = function RailList(p) {
    var on = R.useState(0), box = R.useRef(null), refs = R.useRef({}), until = R.useRef(0), secs = p.sections || [];
    /* light on slow phones: where each group starts (and the list's heights) are measured once and kept — again when the groups change
       or anything in the list changes size (one ResizeObserver) — so a scroll only reads scrollTop; and the check runs at most once a
       frame, however many scroll events come in */
    var live = R.useRef(null); live.current = { secs: secs, rail: p.rail || [], on: on[0] };   /* the newest props, for the frame callback */
    var tops = R.useRef([]), size = R.useRef({ client: 0, scroll: 0 }), frame = R.useRef(0);
    var sig = secs.map(function (s) { return s.key + ':' + s.rail; }).join('|');
    function measure() {
      var el = box.current; if (!el) return;
      tops.current = live.current.secs.map(function (s) { var n = refs.current[s.key]; return { rail: s.rail, top: n ? n.offsetTop : Infinity }; });
      size.current = { client: el.clientHeight, scroll: el.scrollHeight };
    }
    function spy() {
      var el = box.current, L = live.current; if (!el || !L.secs.length || Date.now() < until.current) return;
      var cur = L.secs[0].rail, top = el.scrollTop;
      var ok = function (i) { return !(L.rail[i] || {}).disabled; };   /* a category with nothing available is never selected */
      tops.current.forEach(function (t) { if (t.top - top <= 8 && ok(t.rail)) cur = t.rail; });
      if (top + size.current.client >= size.current.scroll - 2) tops.current.forEach(function (t) { if (ok(t.rail)) cur = t.rail; });
      if (cur !== L.on) on[1](cur);
    }
    function onScroll() { if (!frame.current) frame.current = requestAnimationFrame(function () { frame.current = 0; spy(); }); }
    R.useEffect(function () {
      measure();
      var el = box.current; if (!el || !window.ResizeObserver) return;
      var ro = new ResizeObserver(measure); ro.observe(el);
      live.current.secs.forEach(function (s) { var n = refs.current[s.key]; if (n) ro.observe(n); });
      return function () { ro.disconnect(); };
    }, [sig]);
    R.useEffect(function () { return function () { if (frame.current) cancelAnimationFrame(frame.current); }; }, []);
    function jump(i) {
      on[1](i); var s = secs.filter(function (x) { return x.rail === i; })[0], el = box.current, n = s && refs.current[s.key]; if (!el || !n) return;
      until.current = Infinity;   /* the tapped category stays selected (even when its group can't reach the top) until the person scrolls the list */
      el.scrollTo({ top: n.offsetTop, behavior: CS.reduce ? 'auto' : 'smooth' });
    }
    function free() { until.current = 0; }
    R.useEffect(spy, [secs.length]);
    return h('div', { className: CS.cx('cs-raillist', p.className) },
      h(CS.SideRail, { items: p.rail, on: on[0], onChange: jump, id: p.id }),
      h('div', { className: 'cs-raillist__list', ref: box, onScroll: onScroll, onTouchStart: free, onWheel: free, onPointerDown: free }, secs.length ? secs.map(function (s) {
        return h('section', { key: s.key, className: 'cs-raillist__group', ref: function (n) { refs.current[s.key] = n; } },
          h(CS.ListGroupHeader, { title: s.title, badge: s.badge }), s.children);
      }) : p.empty));
  };
  /* Steps (48:3202 "How to pay with …"): numbered how-to — a 24 disc with the number (Label/XSmall), the text 12 after it (x 52), 16 between
     steps · items [text…] · marker: number | bullet (Cancel my loan "What you need to know": an 8 dot, the text at x 36). An item { title, sub }: a stage
     of a way (Home "How it works", owner 2026-12-28): a 36 ink disc, a line down to the next one */
  CS.Steps = function Steps(p) {
    var bullet = p.marker === 'bullet';
    var way = !!(p.items && p.items[0] && p.items[0].title);
    return h(bullet ? 'ul' : 'ol', { className: CS.cx('cs-howto', bullet && 'cs-howto--bullet', way && 'cs-howto--way', p.className) }, (p.items || []).map(function (x, i) {
      if (way) return h('li', { key: i, className: 'cs-howto__item' }, h(T, { t: 'label-small', className: 'cs-howto__n' }, String(i + 1)),
        h('div', { className: 'cs-howto__stage' }, h(T, { t: 'label-medium' }, x.title), h(T, { t: 'paragraph-small', className: 'cs-howto__sub' }, x.sub)));
      return h('li', { key: i, className: 'cs-howto__item' },
        bullet ? h('span', { className: 'cs-howto__dot', 'aria-hidden': true }) : h(T, { t: 'label-xsmall', className: 'cs-howto__n' }, String(i + 1)),
        h(T, { t: 'paragraph-medium', className: 'cs-howto__text' }, x));
    }));
  };
  /* Promises (owner 2026-12-28: Home for new and logged-out people, "Why PocoCash"): what we promise, side by side, so it never looks like the steps under it: a small
     picture on a grey tile, one short line under it · items [{ title, art }] · art: total (a bill, its total in lime) | id (one ID, checked) | parts (a calendar, the payments
     evenly apart). The pictures are drawn here from the tokens, so they follow Light and Dark */
  function promiseArt(name) {
    var n = 0, el = function (tag, k, a) { return h(tag, Object.assign({ key: n++, className: 'cs-promises__' + k }, a)); };
    var bar = function (k, x, y, w, t) { t = t || 3; return el('rect', k, { x: x, y: y, width: w, height: t, rx: t / 2 }); }, dot = function (k, x, y, r) { return el('circle', k, { cx: x, cy: y, r: r }); };
    if (name === 'total') return [el('path', 'paper', { d: 'M33 17a6 6 0 0 1 6-6h34a6 6 0 0 1 6 6v59l-5.75-4.5-5.75 4.5-5.75-4.5-5.75 4.5-5.75-4.5-5.75 4.5-5.75-4.5-5.75 4.5z' }),
      bar('line', 41, 21, 14), bar('line', 63, 21, 8), bar('line', 41, 29, 10), bar('line', 61, 29, 10), bar('line', 41, 37, 17), bar('line', 65, 37, 6), el('path', 'cut', { d: 'M41 46.5h30' }), bar('ink', 41, 55.5, 10), bar('lime', 54, 51.5, 17, 11)];
    if (name === 'id') return [el('path', 'paper', { d: 'M26 17h58a7 7 0 0 1 7 7v24.6a13 13 0 0 0-16.4 17.4H26a7 7 0 0 1-7-7V24a7 7 0 0 1 7-7z' }), el('rect', 'photo', { x: 26, y: 25, width: 22, height: 27, rx: 4 }), dot('ink', 37, 34.5, 4.75),
      el('path', 'ink', { d: 'M29 52v-1a8 7.5 0 0 1 16 0v1z' }), bar('ink', 55, 27.5, 22), bar('line', 55, 36, 28), bar('line', 55, 43.5, 16), dot('lime', 87, 61, 10.5), el('path', 'check', { d: 'M82.4 61.3l3.2 3.1 5.9-6.2' })];
    var days = []; for (var i = 0; i < 12; i++) days.push(dot(i % 5 === 1 ? 'lime' : 'line', 41 + i % 4 * 10, 39.5 + Math.floor(i / 4) * 9.75, i % 5 === 1 ? 4.25 : 1.75));
    return [el('path', 'paper', { d: 'M31 27h50v37a7 7 0 0 1-7 7H38a7 7 0 0 1-7-7z' }), el('path', 'ink', { d: 'M38 13h36a7 7 0 0 1 7 7v8H31v-8a7 7 0 0 1 7-7z' }), dot('paper', 44, 20.5, 2), dot('paper', 68, 20.5, 2)].concat(days);
  }
  CS.Promises = function Promises(p) {
    return h('ul', { className: CS.cx('cs-promises', p.className) }, (p.items || []).map(function (x, i) {
      return h('li', { key: i, className: 'cs-promises__item' }, h('span', { className: 'cs-promises__art' }, h('svg', { viewBox: '0 0 112 84', 'aria-hidden': true }, promiseArt(x.art))), h(T, { t: 'label-small', className: 'cs-promises__text' }, x.title));
    }));
  };
  /* QRCard (48:3301): the code to scan, drawn from a seed (prototype) · note (under it) · seed */
  CS.QRCard = function QRCard(p) {
    // MOCK(H3): a fake pattern from a seed; production encodes H3 qr.payload with a real QR encoder
    var n = 25, seed = (p.seed || 7) >>> 0, cells = [];
    function rnd() { seed = (seed * 1103515245 + 12345) >>> 0; return seed >>> 16 & 1; }
    function finder(x, y) { var fx = x < 7 ? x : x >= n - 7 ? x - (n - 7) : -1, fy = y < 7 ? y : y >= n - 7 ? y - (n - 7) : -1;
      if (fx < 0 || fy < 0 || (x >= n - 7 && y >= n - 7)) return null; return fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4); }
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { var f = finder(x, y), on = f === null ? rnd() : f; if (on) cells.push(h('rect', { key: x + '-' + y, x: x, y: y, width: 1.02, height: 1.02 })); }
    return h('div', { className: CS.cx('cs-qr', p.className) },
      h('svg', { className: 'cs-qr__code', viewBox: '-2 -2 ' + (n + 4) + ' ' + (n + 4), role: 'img', 'aria-label': tx('common.qrCode') }, h('rect', { x: -2, y: -2, width: n + 4, height: n + 4, className: 'cs-qr__bg' }), cells),
      p.note ? h(T, { t: 'paragraph-small', className: 'cs-qr__note' }, p.note) : null);
  };
  /* Article (49:3722 message · 61:5993 help article): meta · title · paragraphs [text…] · note (a coloured line: a plain Paragraph/Medium line in
     the tone's colour, as Figma's overdue message) · noteTone (negative) · children */
  CS.Article = function Article(p) {   /* + sections [[heading, text]] (legal documents 63:5850, help 61:5993) · titleSize (large default: message
     and help 32/40 | medium) · gap (token between every line, 500 = 12; legal 600 = 16) · top (token above the meta: 600 = 16 default; help
     article 300 = 8) · quiet (body text in content secondary, as the legal documents 63:5850; message and help text is content primary) */
    var st = {}; if (p.gap) st.gap = 'var(--space-' + p.gap + ')'; if (p.top != null) st.paddingTop = 'var(--space-' + p.top + ')';
    return h('article', { className: CS.cx('cs-article', p.quiet && 'cs-article--quiet', p.className), style: p.gap || p.top != null ? st : undefined },
      p.meta ? h(T, { t: 'label-xsmall', className: 'cs-article__meta' }, p.meta) : null,
      p.title ? h(T, { t: 'heading-' + (p.titleSize || 'large'), as: 'h1' }, p.title) : null,
      (p.paragraphs || []).map(function (x, i) { return h(T, { key: 'p' + i, t: 'paragraph-medium', as: 'p' }, x); }),
      (p.sections || []).map(function (x, i) { return h('section', { key: 's' + i, className: 'cs-article__sec' }, h(T, { t: 'heading-xsmall', as: 'h2' }, x[0]), h(T, { t: 'paragraph-medium', as: 'p' }, x[1])); }),
      p.note ? h(T, { t: 'paragraph-medium', as: 'p', style: { color: 'var(--content-' + (p.noteTone || 'negative') + ')' } }, p.note) : null, p.children);
  };
  /* Splash: shared/cs-ui/splash.js */
  /* BrandHead (63:5588 · App): the app's name and version, left-aligned, 4 between · name · sub */
  CS.BrandHead = function BrandHead(p) {
    return h('div', { className: CS.cx('cs-brandhead', p.className) },
      p.icon === false ? null : h(CS.BrandLogo, { kind: 'app-icon', h: 'var(--space-1600)', alt: '', className: 'cs-brandhead__icon' }), h(T, { t: 'heading-medium' }, p.name), p.sub ? h(T, { t: 'paragraph-small', className: 'cs-brandhead__sub' }, p.sub) : null);
  };
  /* CopyRow (63:5753): a labelled value · label · value · onCopy (a copy button; the value is a number, in Mono) — without it, plain words (an address wraps) */
  CS.CopyRow = function CopyRow(p) {
    return h('div', { className: CS.cx('cs-copyrow', p.className) },
      h('span', { className: 'cs-copyrow__text' }, h(T, { t: 'label-xsmall', className: 'cs-copyrow__label' }, p.label), h(T, { t: p.onCopy ? 'mono-label-medium' : 'paragraph-medium' }, p.value)),
      p.onCopy ? h(CS.CircleButton, { icon: 'copy', label: tx('ui.copy', { what: p.label }), onClick: p.onCopy }) : null);
  };
  /* CopyRows (63:5753 · Registration numbers): CopyRows in one outlined box, a line between · rows [{ label, value, onCopy }] · plain (no box: the rows on the page, SEC registration) */
  CS.CopyRows = function CopyRows(p) {
    var out = []; (p.rows || []).forEach(function (r, i) { if (i) out.push(h('div', { key: 'd' + i, className: 'cs-copyrows__line' })); out.push(h(CS.CopyRow, Object.assign({ key: i }, r))); });
    return h('div', { className: CS.cx('cs-copyrows', p.plain && 'cs-copyrows--plain', p.className) }, out);
  };
  /* ImageSlot: where a picture from the business goes (BIR seal 63:5803 · Certificate: a grey box, the 160 picture centred) · label · ratio (w/h) · icon (optional)
     src: the real picture (label becomes its alt text): the whole width on white in Light and Dark, so a seal and its QR keep their own colours; a skeleton block in its place until it is there (loading: keep it) */
  CS.ImageSlot = function ImageSlot(p) {
    var ref = R.useRef(null), got = R.useState(false), here = got[0] && !p.loading;
    R.useLayoutEffect(function () { got[1](!!(ref.current && ref.current.complete && ref.current.naturalWidth)); }, [p.src]);
    if (p.src) return h('div', { className: CS.cx('cs-imgslot', 'cs-imgslot--photo', !here && 'is-loading', p.className) },
      h('img', { ref: ref, className: 'cs-imgslot__img', src: p.src, alt: p.label || '', style: { aspectRatio: String(p.ratio || 1) }, onLoad: function () { got[1](true); }, onError: function () { got[1](true); } }),
      here ? null : h(CS.Sk, { w: '100%', h: '100%', r: 400, className: 'cs-imgslot__wait' }));
    return h('div', { className: CS.cx('cs-imgslot', p.className) }, h('div', { className: 'cs-imgslot__pic', style: { aspectRatio: String(p.ratio || 1) } },
      p.icon ? h(CS.Icon, { name: p.icon, size: 24 }) : null, h(T, { t: 'label-xsmall' }, p.label)));
  };
  /* Feedback (61:5993): "Was this article helpful?" Yes / No · question · answered (yes | no) · onAnswer(yes|no) */
  CS.Feedback = function Feedback(p) {
    return h('div', { className: CS.cx('cs-feedback', p.className) }, h(T, { t: 'label-medium' }, p.answered ? tx('ui.thanksYourFeedback') : (p.question || tx('ui.wasThisArticleHelpful'))),
      p.answered ? null : h('div', { className: 'cs-feedback__btns' }, h(CS.PillButton, { label: tx('ui.yes'), onClick: function () { p.onAnswer && p.onAnswer('yes'); } }), h(CS.PillButton, { label: tx('ui.no'), onClick: function () { p.onAnswer && p.onAnswer('no'); } })));
  };
})();
