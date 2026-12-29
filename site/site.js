/* The website's own script: starts the animations (bits.js), the ring of payments, and the app's SEC card. Without it the page is complete, it just stands still. */
(() => {
  'use strict';
  const B = window.BITS, $ = q => document.querySelector(q);
  B.split('[data-split]'); B.rise('[data-rise]'); B.loop('[data-loop]'); B.say('[data-say]'); B.edge('[data-edge]'); B.stack('[data-stack]');

  /* The ring: the bowl of the logo's p, which is a loan cut into its payments (the logo kit), here into 3, 6 or 8 and the small last one. Clockwise from 12. This payment is Lime, the paid
     ones are white. It goes round once when it comes into view and when another number is chosen; then the mouse or a finger on a piece shows its day. Never an amount: that would be an example of
     what a loan costs. The days are the app's (data.js EVERY, TERM_DAYS) */
  const EVERY = 15, LAST = 180, R = 86, r = 48, GAP = 10, CORNER = 3.5, SMALL = 27, NS = 'http://www.w3.org/2000/svg';   /* the logo's own measures, a little more room in the middle for the words; SMALL: degrees of the last piece */
  const xy = (q, a) => `${(q * Math.sin(a)).toFixed(2)} ${(-q * Math.cos(a)).toFixed(2)}`;
  /* a piece of the ring between two cuts (radians). The cuts are as wide outside as inside, as in the logo */
  const piece = (a, b) => {
    const off = q => Math.asin(GAP / 2 / q), A = q => a + off(q), Z = q => b - off(q), c = CORNER;
    return `M${xy(R - c, A(R - c))}Q${xy(R, A(R))} ${xy(R, A(R) + c / R)}A${R} ${R} 0 ${Z(R) - A(R) > Math.PI ? 1 : 0} 1 ${xy(R, Z(R) - c / R)}Q${xy(R, Z(R))} ${xy(R - c, Z(R - c))}L${xy(r + c, Z(r + c))}Q${xy(r, Z(r))} ${xy(r, Z(r) - c / r)}A${r} ${r} 0 ${Z(r) - A(r) > Math.PI ? 1 : 0} 0 ${xy(r, A(r) + c / r)}Q${xy(r, A(r))} ${xy(r + c, A(r + c))}Z`;
  };
  const box = $('[data-ring]');
  if (box) {
    const make = (tag, cls, where) => { const e = document.createElement(tag); e.className = cls; where.append(e); return e; };
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '-88 -88 176 176'); svg.setAttribute('aria-hidden', 'true'); box.append(svg);
    const mid = make('div', 's-ring__mid', box); mid.setAttribute('aria-hidden', 'true');
    make('span', 's-ring__day', mid).textContent = 'Day'; const no = make('span', 's-ring__no', mid), set = B.digits(no, 3), what = make('span', 's-ring__what', mid);
    let n = 3, pieces = [], timer = 0, seen = false;
    const show = k => {
      pieces.forEach((p, i) => p.setAttribute('class', i < k ? 'is-paid' : i === k ? 'is-now' : ''));
      const day = k === n ? LAST : EVERY * (k + 1); set(day); no.classList.toggle('is-two', day < 100); what.textContent = k === n ? 'Final payment' : `Payment ${k + 1} of ${n}`;
    };
    const play = () => { clearTimeout(timer); if (B.reduce) return show(n); let k = 0; const step = Math.max(380, 2600 / n); const next = () => { show(k); if (k++ < n) timer = setTimeout(next, step); }; next(); };
    const build = () => {
      const last = SMALL * Math.PI / 180, one = (2 * Math.PI - last) / n; svg.replaceChildren(); svg.classList.add('is-off');
      pieces = Array.from({ length: n + 1 }, (_, i) => {
        const a = i * one, b = i === n ? 2 * Math.PI : a + one, m = (a + b) / 2, p = document.createElementNS(NS, 'path'); p.setAttribute('d', piece(a, b));
        p.style.setProperty('--k', i); p.style.setProperty('--x', -10 * Math.sin(m) + 'px'); p.style.setProperty('--y', 10 * Math.cos(m) + 'px');
        const here = () => { if (seen) { clearTimeout(timer); show(i); } }; p.addEventListener('pointerenter', here); p.addEventListener('click', here); svg.append(p); return p;
      });
      const days = Array.from({ length: n }, (_, i) => EVERY * (i + 1)).join(', '); $('[data-ring-text]').textContent = `${n} payments, on days ${days}, then the final payment on day ${LAST}.`;
      show(0); void svg.getBoundingClientRect(); if (seen) svg.classList.remove('is-off');
    };
    svg.addEventListener('pointerleave', e => { if (seen && e.pointerType === 'mouse') { clearTimeout(timer); timer = setTimeout(() => show(n), 500); } });
    document.querySelectorAll('[name="n"]').forEach(i => { i.addEventListener('change', () => { n = +i.value; build(); play(); }); if (i.checked) n = +i.value; });   /* a reload keeps what was chosen */
    build(); B.seen([box], () => { seen = true; svg.classList.remove('is-off'); timer = setTimeout(play, B.reduce ? 0 : 350); }, '0px 0px -25% 0px');
  }

  /* The SEC card is the app's own component, with hover: what is changed there is changed here. React and Motion come only for it, so not before somebody gets near; until then, and if they
     don't come, the same card stands there without the moving light */
  const place = $('[data-licence]'), load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  if (place) B.seen([place], async () => {
    try {
      for (const f of ['vendor/react@18.3.1/react.production.min.js', 'vendor/react-dom@18.3.1/react-dom.production.min.js', 'vendor/motion@14.4.0/motion-react.js', 'shared/strings/i18n.js', 'shared/cs-ui/core.js', 'shared/cs-ui/licence.js']) await load('../' + f);
      const text = q => Array.from(place.querySelectorAll(q), e => e.textContent), pairs = Array.from(place.querySelectorAll('.cs-licence__pair'), p => Array.from(p.children, e => e.textContent));
      window.ReactDOM.createRoot(place).render(window.React.createElement(window.CS.LicenceCard, { hover: true, title: text('.cs-licence__title')[0], company: text('.cs-licence__soft')[0], main: pairs[0], side: pairs[1] }));
    } catch (e) { console.warn('The SEC card stands still: ' + (e.message || 'one of its files did not come')); }
  }, '1200px 0px');
})();
