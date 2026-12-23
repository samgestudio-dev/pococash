/* @handoff reference — form components and every state as a prop */
/* CashSaya UI — forms: TextField, SelectField, TextArea, SearchField, OTP, AmountField, Consent, OptionCard, UploadTile, FileRow,
   SelfieViewfinder, ProgressSteps. Depends on core.js. Every state is a prop, so a page (or Tune) can show any of them. */
(function () {
  'use strict';
  var tx = window.CS_I18N.tx;   /* every text a person reads is a string: shared/strings/en.js, tl.js */
  var CS = window.CS, R = window.React, h = CS.h, T = CS.Text, MT = CS.MT;

  /* autoFocus: the cursor goes in as the piece appears, without the browser's own scroll (React's autoFocus scrolls: in a sheet still sliding in it moved the whole app) */
  function useFocus(on) { var ref = R.useRef(null); R.useLayoutEffect(function () { if (on && ref.current) ref.current.focus({ preventScroll: true }); }, []); return ref; }

  /* TextField (18:70): label · value · placeholder · helper · prefix (+63) · state: empty | filled | focused | error | disabled (default from value)
     · type · inputMode · maxLength · onChange(value) · onFocus · onBlur · clear (show ✕ when filled) · autoFocus · readOnly · onClick (a field that opens a picker)
     · row (no box of its own: a line in a grey block that holds several fields, a small label over the text; the line under it shows focus and error — ContactFields)
     Text that does not fit ends in "…" (owner). */
  CS.TextField = function TextField(p) {
    var f = R.useState(false), focus = f[0], ref = useFocus(p.autoFocus);
    var st = p.state || (p.disabled ? 'disabled' : p.error ? 'error' : focus ? 'focused' : p.value ? 'filled' : 'empty');
    var input = p.readOnly || p.onClick
      ? h(T, { t: 'paragraph-medium', className: CS.cx('cs-field__input', !p.value && 'is-placeholder'), style: { lineHeight: 'var(--space-1200)' } }, p.value || p.placeholder)
      : h('input', { ref: ref, className: 'cs-field__input cs-t-paragraph-medium', value: p.value || '', placeholder: p.placeholder, type: p.type || 'text', inputMode: p.inputMode,
          maxLength: p.maxLength, disabled: st === 'disabled', autoComplete: 'off',
          onChange: function (e) { p.onChange && p.onChange(e.target.value); }, onFocus: function () { f[1](true); p.onFocus && p.onFocus(); }, onBlur: function () { f[1](false); p.onBlur && p.onBlur(); } });
    return h('label', { className: CS.cx('cs-field', p.row && 'cs-field--row', 'is-' + st, p.className), onClick: p.onClick },
      p.label ? h(T, { t: p.row ? 'paragraph-small' : 'label-medium', className: 'cs-field__label' }, p.label) : null,
      h('div', { className: 'cs-field__box' },
        p.prefix ? h(T, { t: 'paragraph-medium', className: 'cs-field__prefix' }, p.prefix) : null,
        input,
        p.trailing || (p.clear !== false && p.value && (st === 'filled' || st === 'focused') && !p.readOnly && !p.onClick
          ? h('button', { type: 'button', className: 'cs-field__clear', 'aria-label': tx('ui.clear'), onMouseDown: function (e) { e.preventDefault(); }, onClick: function () { p.onChange && p.onChange(''); } }, h(CS.Icon, { name: 'circle-x' })) : null)),
      p.helper ? h(T, { t: 'paragraph-xsmall', className: 'cs-field__help' }, p.helper) : null);
  };
  /* after a failed check: the first field with an error comes into view, ready to type · root = the form's element (owner, 2026-12-22) · still: only shown, no cursor in it (no keyboard) */
  CS.toFirstError = function (root, still) {
    var el = root && root.querySelector('.cs-field.is-error'); if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: CS.reduce ? 'auto' : 'smooth' }); if (still) return; var i = el.querySelector('input'); if (i) i.focus({ preventScroll: true });
  };
  /* SelectField (57:229): label · value · placeholder (Select) · helper · state: empty | filled | error · onClick (opens the list) */
  CS.SelectField = function SelectField(p) {
    var st = p.state || (p.error ? 'error' : p.value ? 'filled' : 'empty');
    return h('div', { className: CS.cx('cs-field cs-field--select', 'is-' + st, p.className) },
      p.label ? h(T, { t: 'label-medium', className: 'cs-field__label' }, p.label) : null,
      h(CS.m.button, Object.assign({ type: 'button', className: 'cs-field__box', onClick: p.onClick }, CS.press()),
        h(T, { t: 'paragraph-medium', className: CS.cx('cs-field__input', !p.value && 'is-placeholder'), style: { lineHeight: 'var(--space-1200)' } }, p.value || p.placeholder || tx('common.select')),
        h(CS.Icon, { name: p.icon || 'chevron-down' })),
      p.helper ? h(T, { t: 'paragraph-xsmall', className: 'cs-field__help' }, p.helper) : null);
  };
  /* TextArea (57:340): label · value · placeholder · max (counter) · onChange(value) */
  CS.TextArea = function TextArea(p) {
    var max = p.max || 500, v = p.value || '';
    return h('label', { className: CS.cx('cs-field', p.className) },
      p.label ? h(T, { t: 'label-medium', className: 'cs-field__label' }, p.label) : null,
      /* grows with its text (owner 2026-12-23): the text is laid out once more in the same cell (::after), which sets the height; no measuring */
      h('span', { className: 'cs-field__grow cs-t-paragraph-medium', 'data-text': v }, h('textarea', { className: 'cs-field__area cs-t-paragraph-medium', value: v, placeholder: p.placeholder || tx('common.typeYourReason'), maxLength: max, rows: 1, onChange: function (e) { p.onChange && p.onChange(e.target.value); } })),
      h(T, { t: 'paragraph-xsmall', className: 'cs-field__count' }, v.length + '/' + max));
  };
  /* SearchField (18:96): value · placeholder · onChange(value) · autoFocus · action ({ icon, label, onClick, busy } — Figma "Show action": a 20 icon
     button at the right end, e.g. the city picker's locate-fixed; busy dims it while it works) */
  CS.SearchField = function SearchField(p) {
    var ref = useFocus(p.autoFocus);
    return h('label', { className: CS.cx('cs-search', p.className) }, h(CS.Icon, { name: 'search' }),
      h('input', { ref: ref, className: 'cs-t-paragraph-medium', value: p.value || '', placeholder: p.placeholder, onChange: function (e) { p.onChange && p.onChange(e.target.value); } }),
      p.value ? h('button', { type: 'button', className: 'cs-field__clear', 'aria-label': tx('ui.clear'), onClick: function () { p.onChange && p.onChange(''); } }, h(CS.Icon, { name: 'circle-x' })) : null,
      p.action ? h(CS.m.button, Object.assign({ type: 'button', className: CS.cx('cs-search__action', p.action.busy && 'is-busy'), 'aria-label': p.action.label, 'aria-busy': p.action.busy ? 'true' : undefined,
        disabled: !!p.action.busy, onClick: function (e) { e.preventDefault(); p.action.onClick && p.action.onClick(); } }, p.action.busy ? {} : CS.press(true)), h(CS.Icon, { name: p.action.icon })) : null);
  };
  /* OTP (18:77, six OTP cells): value (digits typed) · length (6) · state: normal | error | disabled · onChange(value) · autoFocus
     The cell to type in is Active (caret); a hidden input takes the keyboard. */
  CS.OTP = function OTP(p) {
    var n = p.length || 6, v = (p.value || '').slice(0, n), ref = R.useRef(null), st = p.state || 'normal';
    R.useEffect(function () { if (p.autoFocus && ref.current && st !== 'disabled') ref.current.focus({ preventScroll: true }); }, [st]);
    var cells = []; for (var i = 0; i < n; i++) {
      var active = st === 'normal' && i === v.length;
      cells.push(h('span', { key: i, className: CS.cx('cs-otp__cell cs-t-heading-small', active && 'is-active', st === 'error' && 'is-error', st === 'disabled' && 'is-disabled') },
        st === 'disabled' ? null : v[i] || (active ? h('i', { className: 'cs-otp__caret' }) : null)));
    }
    return h('div', { className: CS.cx('cs-otp', p.className), onClick: function () { ref.current && ref.current.focus(); }, style: { position: 'relative' } }, cells,
      h('input', { ref: ref, value: v, inputMode: 'numeric', autoComplete: 'one-time-code', maxLength: n, disabled: st === 'disabled', 'aria-label': tx('common.verificationCode'),
        style: { position: 'absolute', inset: 0, opacity: 0, width: '100%' }, onChange: function (e) { p.onChange && p.onChange(e.target.value.replace(/\D/g, '').slice(0, n)); } }));
  };
  /* AmountField (34:329): label · amount (number) · range (text under it) · edit (show the pencil) · onEdit
     · onChange(text) (typed: the amount is an input in Mono/DisplayMedium, no box and no pencil — the Enter amount sheet's Amount field) · value
     (the typed text) · placeholder · autoFocus · error (the range line in red) */
  CS.AmountField = function AmountField(p) {
    var typed = !!p.onChange, ref = useFocus(typed && p.autoFocus);
    return h(typed ? 'label' : 'div', { className: CS.cx('cs-amount', typed && 'cs-amount--input', p.error && 'is-error', p.className) },
      h(T, { t: 'label-medium', className: 'cs-amount__label' }, p.label),
      h('div', { className: 'cs-amount__row' }, typed
        ? h('input', { ref: ref, className: 'cs-amount__value cs-amount__input cs-num cs-t-mono-display-medium', value: p.value == null ? '' : p.value, placeholder: p.placeholder, inputMode: 'numeric', autoComplete: 'off',
            'aria-label': p.label, 'aria-invalid': p.error || undefined, onChange: function (e) { p.onChange(e.target.value); } })
        : h(T, { t: 'mono-display-medium', num: true, className: 'cs-amount__value' }, typeof p.amount === 'number' ? CS.peso(p.amount) : p.amount),
        typed || p.edit === false ? null : h(CS.CircleButton, { icon: 'pencil', label: tx('ui.changeAmount'), onClick: p.onEdit })),
      p.range ? h(T, { t: 'paragraph-xsmall', className: 'cs-amount__range' }, p.range) : null);
  };
  /* Consent (34:328): on · onChange(next) · children (the sentence, links included) */
  CS.Consent = function Consent(p) {
    return h('div', { className: CS.cx('cs-consent', p.className) }, h(CS.Check, { on: p.on, onClick: function () { p.onChange && p.onChange(!p.on); } }),
      h(T, { t: 'paragraph-small' }, p.children));
  };
  /* OptionCard (34:319): title · detail · hint (green) · on · onClick */
  CS.OptionCard = function OptionCard(p) {
    return h(CS.m.button, Object.assign({ type: 'button', className: CS.cx('cs-option', p.on && 'is-on', p.className), 'aria-pressed': !!p.on, onClick: p.onClick }, CS.press()),
      h(T, { t: 'label-medium' }, p.title), p.detail ? h(T, { t: 'paragraph-xsmall', as: 'small' }, p.detail) : null, p.hint ? h(T, { t: 'paragraph-xsmall', as: 'em' }, p.hint) : null);
  };
  /* UploadTile (57:241): label · filled · icon (camera) · onClick
     Filled shows a generic image placeholder with a check, never the photo itself: the server sends no thumbnail back (owner, 2026-12-21). */
  CS.UploadTile = function UploadTile(p) {
    return h(CS.m.button, Object.assign({ type: 'button', className: CS.cx('cs-upload', p.filled && 'is-filled', p.className), onClick: p.onClick }, CS.press()),
      p.filled ? h('span', { className: 'cs-upload__photo' }, h(CS.Icon, { name: 'image', className: 'cs-upload__ph' }), h(CS.Icon, { name: 'circle-check', className: 'cs-upload__ok' })) : h(CS.Icon, { name: p.icon || 'camera' }),
      h(T, { t: 'label-small' }, p.label));
  };
  /* FileRow (57:291): name · state: uploading | done | failed · progress (0–1) · size · onAction (cancel / delete / retry) */
  CS.FileRow = function FileRow(p) {
    var st = p.state || 'done';
    return h('div', { className: CS.cx('cs-file', 'is-' + st, p.className) },
      h('span', { className: 'cs-file__thumb' }, h(CS.Icon, { name: 'file-text' })),
      h('div', { className: 'cs-file__text' }, h(T, { t: 'label-small' }, p.name),
        h(T, { t: 'paragraph-xsmall', as: 'small' }, st === 'uploading' ? tx('ui.uploading', { n: Math.round((p.progress || 0) * 100) }) : st === 'failed' ? tx('ui.uploadFailedTapRetry') : p.size),
        st === 'uploading' ? h('div', { className: 'cs-file__bar' }, h(CS.m.i, { animate: { width: Math.round((p.progress || 0) * 100) + '%' } })) : null),
      h(CS.m.button, Object.assign({ type: 'button', 'aria-label': st, onClick: p.onAction }, CS.press(true)), h(CS.Icon, { name: st === 'uploading' ? 'x' : st === 'failed' ? 'refresh-cw' : 'trash-2' })));
  };
  /* SelfieViewfinder (57:374): fill (the ring sits in the middle of the room that is left: step 3's guide) · state: live | uploading | failed · note (the line under the ring) · size: small (a 128 ring, no line: above the tips, step 3's guide) */
  CS.SelfieViewfinder = function SelfieViewfinder(p) {
    var st = p.state || 'live';
    return h('div', { className: CS.cx('cs-selfie', 'is-' + st, p.size === 'small' && 'cs-selfie--small', p.fill && 'cs-selfie--fill', p.className) },
      h(CS.m.div, { className: 'cs-selfie__ring', animate: st === 'uploading' && !CS.reduce ? { opacity: [1, 0.6, 1] } : { opacity: 1 }, transition: st === 'uploading' ? Object.assign({ repeat: Infinity }, CS.MT.PULSE) : MT.FADE }, h(CS.Icon, { name: 'scan-face' })),
      p.size === 'small' ? null : h(T, { t: 'label-small', as: 'small' }, p.note || (st === 'uploading' ? tx('ui.uploading2') : st === 'failed' ? tx('ui.failedTryAgainGoodLight') : tx('ui.fitYourFaceCircle'))));
  };
  /* ProgressSteps (34:372): of (steps, 4) · filled (how many are done) */
  CS.ProgressSteps = function ProgressSteps(p) {
    var n = p.of || 4, out = []; for (var i = 0; i < n; i++) out.push(h('i', { key: i, className: i < (p.filled || 0) ? 'is-on' : '' }));
    return h('div', { className: CS.cx('cs-steps', p.className), role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': n, 'aria-valuenow': p.filled }, out);
  };

  /* StepBar (58:3545 "Steps", owner 2026-11-19: always visible): the applying steps under the nav bar, outside the scroll — ProgressSteps + "Step n of 4 ·
     label" (Paragraph/XSmall) · filled · of (4) · label. Figma Step bar 455:30180: 4 under the nav bar, 60 high (16, steps 4, 8, label 20, 12) */
  CS.StepBar = function StepBar(p) {
    var n = p.of || 4;
    return h('div', { className: CS.cx('cs-stepbar', p.className) }, h(CS.ProgressSteps, { filled: p.filled, of: n }),
      h(T, { t: 'paragraph-xsmall', className: 'cs-stepbar__label' }, p.label ? tx('ui.stepOf', { n: p.filled, of: n, name: p.label }) : tx('ui.stepOf2', { n: p.filled, of: n })));
  };

  /* ChatComposer (187:15104): type a message and send · value · placeholder · onChange · onSend · disabled (while the thread loads: nothing can be
     typed or sent) */
  CS.ChatComposer = function ChatComposer(p) {
    var off = !!p.disabled, empty = off || !String(p.value || '').trim();
    return h('form', { className: CS.cx('cs-composer', p.className), onSubmit: function (e) { e.preventDefault(); if (!empty && p.onSend) p.onSend(p.value); } },
      h('input', { className: 'cs-composer__input cs-t-paragraph-medium', value: p.value || '', placeholder: p.placeholder || tx('ui.typeMessage'), disabled: off, onChange: function (e) { p.onChange && p.onChange(e.target.value); }, enterKeyHint: 'send' }),
      h(CS.CircleButton, { icon: 'send', size: 48, label: tx('ui.send'), disabled: empty, type: 'submit' }));
  };
})();
