/* The website's own script: starts the animations (bits.js), the bar at the top, the links, the ring of payments and the app's SEC card. Without it every fact is there; only the ring, the film and a phone's menu are not. */
(() => {
  'use strict';
  const B = window.BITS, $ = q => document.querySelector(q);
  B.split('[data-split]'); B.rise('[data-rise]'); B.drift('[data-drift]'); B.dock('[data-drift] ul'); B.say('[data-say]'); B.edge('[data-edge]'); B.stack('[data-stack]'); B.hold('[data-hold]'); B.masked('[data-masked]'); B.pull('.s-actions [data-get]');

  /* the message in the first view and the pieces beside the four phones (Animated List): once, when they can be seen; in the first view after the headline has come in */
  const live = document.querySelectorAll('[data-live]'); live.forEach(e => e.classList.toggle('is-off', !B.reduce));
  if (!B.reduce) B.seen(live, e => { if (performance.now() < 2000) e.style.setProperty('--late', '1.3s'); e.classList.remove('is-off'); }, '0px 0px -40px 0px');

  /* The bar at the top: open on the first view, a pill further down (is-down); its button turns Lime when no other "Get the app" is in view (is-cta); a dot goes along to the part you are in, a
     light to the link under the mouse; on a phone the links are a panel. Watched, never measured while scrolling */
  const nav = $('.s-nav'), menu = $('.s-nav__menu'), list = $('.s-nav__links'), links = Array.from(list.children);
  const watch = (el, f, margin) => new IntersectionObserver(l => f(l[l.length - 1].isIntersecting), { rootMargin: margin }).observe(el), glide = cls => { const e = document.createElement('span'); e.className = cls; list.append(e); return e; };
  const start = document.createElement('i'); start.className = 's-start'; document.body.prepend(start); watch(start, v => nav.classList.toggle('is-down', !v));
  /* Safari (iOS 26) shows the page behind its bars, under a haze in the document's own colour: black over the white sheet it would be a dirty edge. So the document takes the colour of what is at the top of the screen
     (is-paper: the white sheet, without the black panel of the payments), and the browsers that take one colour for their bar get the same */
  const root = document.documentElement, bar = $('meta[name="theme-color"]'), top = {};
  const tint = () => { const paper = !!top.sheet && !top.pay; root.classList.toggle('is-paper', paper); bar.content = getComputedStyle(root).getPropertyValue(paper ? '--bg-primary' : '--color-ink').trim(); };
  ['sheet', 'pay'].forEach(k => watch($('.s-' + k), v => { top[k] = v; tint(); }, '0px 0px -99% 0px'));
  const shown = new Set(), see = (a, v) => { shown[v ? 'add' : 'delete'](a); nav.classList.toggle('is-cta', !shown.size); };
  document.querySelectorAll('main [data-get]').forEach(a => {
    const hero = a.closest('.is-held'), sheet = $('.s-sheet'); if (!hero) return watch(a, v => see(a, v), '-80px 0px 0px 0px');
    let gone = 0, was; B.follow(hero, () => {   /* where the first view stays, its button is gone when the white sheet is over it, or earlier, on a small phone, when it has gone up behind the bar; on an iPhone it goes up like everything else */
      const r = hero.getBoundingClientRect(), top = a.getBoundingClientRect().top - r.top, stop = Math.max(0, r.height - innerHeight), up = top + a.offsetHeight - 80; gone = up < stop || getComputedStyle(hero).position !== 'sticky' ? up : sheet.getBoundingClientRect().top + scrollY - top + stop;
    }, y => { if (y < gone !== was) see(a, was = y < gone); });
  });
  const dot = glide('s-nav__dot'), glow = glide('s-nav__glow'), inside = new Set(), put = () => { const a = links.find(x => x.hasAttribute('aria-current')); if (a) dot.style.transform = `translateX(${a.offsetLeft + a.offsetWidth / 2}px)`; };
  matchMedia('(min-width: 48rem)').addEventListener('change', put);   /* a phone turned on its side: only now the links stand beside each other */
  links.forEach(a => {
    watch($(a.hash), v => {
      inside[v ? 'add' : 'delete'](a); const now = links.filter(x => inside.has(x)).pop();
      links.forEach(x => (x === now ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current')));
      put(); dot.classList.toggle('is-on', !!now);
    }, '-40% 0px -60% 0px');
    a.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse') return; const on = glow.classList.contains('is-on'); if (!on) glow.style.transition = 'none';
      glow.style.width = a.offsetWidth + 'px'; glow.style.transform = `translateX(${a.offsetLeft}px)`; if (!on) { void glow.offsetWidth; glow.style.transition = ''; } glow.classList.add('is-on');
    });
  });
  list.addEventListener('pointerleave', () => glow.classList.remove('is-on'));
  /* a link to a part more than two screens away: the page is there at once but for the last screen, and that one it scrolls. Nobody flies through ten screens */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const to = a.hash === '#top' ? 0 : $(a.hash).getBoundingClientRect().top + scrollY, way = to - scrollY; if (Math.abs(way) > 2 * innerHeight) scrollTo({ top: to - Math.sign(way) * innerHeight, behavior: 'instant' });
  });
  document.addEventListener('touchstart', () => {}, { passive: true });   /* Safari on the iPhone shows what is pressed (:active) only then */
  /* "Get the app" answers until the next page is there: the ring of the logo turns in it. It stops when the person comes back */
  const gets = document.querySelectorAll('[data-get]'), idle = () => gets.forEach(a => a.classList.remove('is-busy'));
  gets.forEach(a => {
    a.innerHTML = `<span class="s-btn__t">${a.innerHTML}</span><svg class="s-busy" viewBox="0 0 172 172" aria-hidden="true">${[0, 90, 180, 270].map(q => `<use href="#s-quarter" transform="rotate(${q} 86 86)"/>`).join('')}</svg>`;
    a.addEventListener('click', e => { if (e.detail && a.closest('.s-actions')) B.spark(e.clientX, e.clientY); if (e.metaKey || e.ctrlKey || e.shiftKey) return; a.classList.add('is-busy'); setTimeout(idle, 8000); });
  });
  addEventListener('pageshow', idle); document.addEventListener('visibilitychange', idle);
  const isOpen = () => nav.classList.contains('is-open'), open = v => { nav.classList.toggle('is-open', v); menu.setAttribute('aria-expanded', v); };
  menu.addEventListener('click', () => open(!isOpen())); list.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
  nav.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { open(false); menu.focus(); } });
  nav.addEventListener('focusout', e => { if (isOpen() && e.relatedTarget && !nav.contains(e.relatedTarget)) open(false); });
  document.addEventListener('pointerdown', e => { if (isOpen() && !nav.contains(e.target)) open(false); });

  /* The ring: the bowl of the logo's p, which is a loan cut into its payments (the logo kit), here into 3, 6 or 8 and the small last one. Clockwise from 12. This payment is Lime, the paid
     ones are white. When it comes into view, and when another number is chosen, it says three things: the first payment, every 15 days one more, the last day. Then the mouse or a finger on a piece shows its day. Never an amount: that would be an example of
     what a loan costs. The days are the app's (data.js EVERY, TERM_DAYS). It stands in space: it gets up with the scroll, leans to the mouse, and a light goes round it from payment to payment (Comet Dial) */
  const EVERY = 15, LAST = 180, R = 86, r = 48, GAP = 10, CORNER = 3.5, SMALL = 27, NS = 'http://www.w3.org/2000/svg';   /* the logo's own measures, a little more room in the middle for the words; SMALL: degrees of the last piece */
  const xy = (q, a) => `${(q * Math.sin(a)).toFixed(2)} ${(-q * Math.cos(a)).toFixed(2)}`;
  /* a piece of the ring between two cuts (radians). The cuts are as wide outside as inside, as in the logo */
  const piece = (a, b) => {
    const off = q => Math.asin(GAP / 2 / q), A = q => a + off(q), Z = q => b - off(q), c = CORNER;
    return `M${xy(R - c, A(R - c))}Q${xy(R, A(R))} ${xy(R, A(R) + c / R)}A${R} ${R} 0 ${Z(R) - A(R) > Math.PI ? 1 : 0} 1 ${xy(R, Z(R) - c / R)}Q${xy(R, Z(R))} ${xy(R - c, Z(R - c))}L${xy(r + c, Z(r + c))}Q${xy(r, Z(r))} ${xy(r, Z(r) - c / r)}A${r} ${r} 0 ${Z(r) - A(r) > Math.PI ? 1 : 0} 0 ${xy(r, A(r) + c / r)}Q${xy(r, A(r))} ${xy(r + c, A(r + c))}Z`;
  };
  const box = $('[data-ring]'), terms = $('.s-terms');
  if (box) {
    const make = (tag, cls, where) => { const e = document.createElement(tag); e.className = cls; where.append(e); return e; };
    const chart = make('div', 's-ring__chart', box); box.prepend(chart); chart.setAttribute('aria-hidden', 'true');
    const scene = make('div', 's-ring__scene', chart), draw = cls => { const e = document.createElementNS(NS, 'svg'); e.setAttribute('viewBox', '-88 -88 176 176'); e.setAttribute('class', cls); scene.append(e); return e; };
    const sides = Array.from({ length: B.reduce ? 0 : 9 }, (_, i) => { const e = draw('s-ring__side'); e.style.setProperty('--z', 1 - i / 9); return e; }), svg = draw('s-ring__top'), comet = make('i', 's-ring__comet', scene);
    const mid = make('div', 's-ring__mid', scene); const over = make('span', 's-ring__day', mid), no = make('span', 's-ring__no', mid), set = B.digits(no, 3), what = make('span', 's-ring__what', mid);
    const win = make('div', 's-terms__win', terms), all = make('div', '', win), radios = Array.from(terms.querySelectorAll('input')); win.setAttribute('aria-hidden', 'true'); radios.forEach(i => all.append(i.nextElementSibling.cloneNode(true)));
    const date = d => { const x = new Date(); x.setDate(x.getDate() + d); return x.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };   /* the day the money comes + 15, 30 …, + 180, as in the app */
    let n = 3, pieces = [], mids = [], turn = 0, seen = false, dark = 0; const dayOf = k => (k === n ? LAST : EVERY * (k + 1));
    const paint = k => [svg, ...sides].forEach(e => Array.from(e.children).forEach((p, i) => p.setAttribute('class', i < k ? 'is-paid' : i === k ? 'is-now' : ''))), say = (top, day, foot) => { over.textContent = top; set(day); no.classList.toggle('is-two', day < 100); what.textContent = foot; };
    const show = k => { paint(k); say('Day', dayOf(k), k === n ? 'Final payment' : `Payment ${k + 1} of ${n}`); };
    /* the light goes to the middle of payment k and is gone when it has been there a moment */
    const light = (k, ms, ease = 'cubic-bezier(0.3, 0, 0.2, 1)') => { if (B.reduce) return; comet.style.transition = `transform ${ms}ms ${ease}, opacity var(--s-t-change)`; comet.style.transform = `rotate(${mids[k]}deg)`; comet.classList.add('is-lit'); clearTimeout(dark); dark = setTimeout(() => comet.classList.remove('is-lit'), ms + 350); };
    const later = ms => { const me = ++turn; return new Promise(ok => setTimeout(() => ok(me === turn), ms)); };   /* false: something else was asked for in the meantime */
    const play = async () => {
      if (B.reduce) return show(n);
      comet.style.transition = 'none'; comet.style.transform = 'none'; void comet.offsetWidth; show(0); light(0, 700); if (!await later(1100)) return;
      const step = Math.max(190, 1000 / (n - 1)); say('Every', EVERY, 'days'); for (let k = 1; k < n; k++) { paint(k); light(k, step, n === 2 ? 'ease-in-out' : k === 1 ? 'cubic-bezier(0.4, 0, 0.6, 0.6)' : k === n - 1 ? 'cubic-bezier(0.4, 0.4, 0.6, 1)' : 'linear'); if (!await later(step)) return; }
      show(n - 1); if (!await later(900)) return; light(n, 500); if (!await later(380)) return; show(n); if (!await later(120)) return;
      const at = pieces[n].getBoundingClientRect(); if (at.top > 0 && at.bottom < innerHeight) B.spark(at.left + at.width / 2, at.top + at.height * 0.3, 18, Math.min(150, innerWidth * 0.3), true);
    };
    const build = () => {
      const last = SMALL * Math.PI / 180, one = (2 * Math.PI - last) / n; [svg, ...sides].forEach(e => e.replaceChildren()); scene.classList.add('is-off'); mids = []; terms.style.setProperty('--at', radios.findIndex(i => +i.value === n));
      pieces = Array.from({ length: n + 1 }, (_, i) => {
        const a = i * one, b = i === n ? 2 * Math.PI : a + one, m = (a + b) / 2, g = document.createElementNS(NS, 'g'), put = (tag, set, words) => { const e = document.createElementNS(NS, tag); for (const k in set) e.setAttribute(k, set[k]); if (words) e.textContent = words; g.append(e); };
        put('path', { d: piece(a, b) }); mids.push(m * 180 / Math.PI); sides.forEach(e => e.append(g.firstChild.cloneNode())); const x = (R + r) / 2 * Math.sin(m), y = (R + r) / -2 * Math.cos(m), [month, day] = date(dayOf(i)).split(' '); put('text', { x, y: y - 2.5 }, month); put('text', { x, y: y + 7.5 }, day);
        g.style.setProperty('--k', i); g.style.setProperty('--x', -10 * Math.sin(m) + 'px'); g.style.setProperty('--y', 10 * Math.cos(m) + 'px');
        const here = () => { if (seen) { turn++; show(i); light(i, 350); } }; g.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') here(); }); g.addEventListener('click', here);   /* a finger that only scrolls over it changes nothing */ svg.append(g); return g;
      });
      $('[data-days]').innerHTML = `<span>${n} payments, from day&nbsp;${EVERY} to day&nbsp;${EVERY * n}.</span> <span>Final payment on day&nbsp;${LAST}.</span>`;
      $('[data-ring-text]').textContent = `If you get your money today: ${n} payments, on ${Array.from({ length: n }, (_, i) => date(dayOf(i))).join(', ')}, then a small final payment on ${date(LAST)}.`;
      show(0); void svg.getBoundingClientRect(); if (seen) scene.classList.remove('is-off');
    };
    /* lying on its side when it comes in, up when its middle is a little under the middle of the screen */
    if (!B.reduce) {
      let up = 0, x = 0, y = 0, from = 0, way = 1, was; const stand = () => { const down = 1 - up; scene.style.transform = `rotateX(${(12 + 56 * down - y * 9).toFixed(2)}deg) rotateY(${(-13 * up + x * 12).toFixed(2)}deg) rotateZ(${(-70 * down).toFixed(2)}deg) scale(${(1 - 0.16 * down).toFixed(3)})`; mid.style.transform = `translate3d(${(0.85 * up * up).toFixed(3)}rem, ${(0.98 * up * up).toFixed(3)}rem, ${(3 * up).toFixed(2)}rem)`; };   /* the number comes forward only as the ring gets up: over a ring that lies down it would stand on the piece behind it. And it goes to the right and down, by what the ring's turn takes away from something that hangs in front of it (3 × the sine of 13° and of 12°) and a little for the sides of the pieces, which show at the left and at the top: so it stands in the middle of the dark a person sees */
      B.follow(chart, () => { const r = chart.getBoundingClientRect(); from = r.top + scrollY - innerHeight * 0.95; way = innerHeight * 0.38 + r.height / 2; }, at => { up = B.soft(Math.min(1, Math.max(0, (at - from) / way))); if (up !== was) { was = up; stand(); } });
      B.lean($('.s-pay'), (a, b) => { x = a; y = b; stand(); });
    }
    svg.addEventListener('pointerleave', async e => { if (seen && e.pointerType === 'mouse' && await later(500)) show(n); });
    radios.forEach(i => { i.addEventListener('click', e => { if (e.detail) B.spark(e.clientX, e.clientY, 7, 46); }); i.addEventListener('change', () => { n = +i.value; build(); play(); }); if (i.checked) n = +i.value; });   /* a reload keeps what was chosen */
    /* a tab left open until another day, or a page the browser brings back with another choice: the days and the choice are the ones on the screen */
    let day = new Date().toDateString(); const again = () => { const now = new Date().toDateString(), is = +radios.find(i => i.checked).value; if (now === day && is === n) return; day = now; n = is; turn++; build(); show(n); };
    addEventListener('pageshow', again); document.addEventListener('visibilitychange', again);
    build(); B.seen([box], () => { seen = true; scene.classList.remove('is-off'); }, '0px 0px -6% 0px'); B.seen([box], async () => { if (await later(B.reduce ? 0 : 200)) play(); }, '0px 0px -48% 0px');
  }

  /* The film in the first view: four people on an ordinary day, without a sound. It is fetched when everything else is there, whole, so it never stops on a slow line; until then, with reduced motion, and for
     somebody who saves data or has a slow line, the photo stands there. It rests while the white sheet covers it. A phone has its own, cut for a narrow screen */
  const film = $('[data-film]'), line = navigator.connection || {}, narrow = matchMedia('(max-width: 39.99rem)');
  if (film && !B.reduce && !line.saveData && !/2g/.test(line.effectiveType)) addEventListener('load', () => {
    let near = true; const files = {}, go = () => { if (near) film.play().catch(() => {}); else film.pause(); };   /* a phone that saves its battery says no: the photo stays */
    const take = async first => {
      const name = narrow.matches ? film.dataset.phone : film.dataset.src; film.classList.remove('is-on'); film.pause(); film.removeAttribute('src');   /* or the other way's cut would come back with the next scroll */
      if (!files[name]) {
        if (!first && matchMedia('(pointer: coarse)').matches) return;   /* a phone turned on its side: the photo is enough, no second film on its data */
        try { const file = await fetch(name); if (!file.ok) return; files[name] = URL.createObjectURL(new Blob([await file.arrayBuffer()], { type: 'video/mp4' })); } catch (e) { return; }   /* Safari plays an address only when its server can send parts of a file; this way it always can */
        if (name !== (narrow.matches ? film.dataset.phone : film.dataset.src)) return;
      }
      film.src = files[name]; go();
    };
    film.addEventListener('playing', () => film.classList.add('is-on')); take(true); narrow.addEventListener('change', () => take(false));
    const back = () => { if (film.src && !document.hidden) go(); }; addEventListener('pageshow', back); document.addEventListener('visibilitychange', back);   /* after "Get the app" and Back it goes on */
    new IntersectionObserver(l => { near = !l[l.length - 1].isIntersecting; if (film.src) go(); }, { rootMargin: '9999% 0px -99% 0px' }).observe($('.s-sheet'));   /* the sheet has reached the top of the screen, or lies above it: at the page's end the black part covers the film */
  }, { once: true });

  /* The SEC card is the app's own component, with hover: what is changed there is changed here. React and Motion come only for it, so not before somebody gets near, and not for somebody who saves
     data. They run while the page stands still, never while it is scrolled; until then, and if they don't come, the same card stands there without the moving light */
  const place = $('[data-licence]'), load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  if (place && !(navigator.connection || {}).saveData) B.seen([place], async () => {
    let busy = 0; addEventListener('scroll', () => { busy = performance.now() + 200; }, { passive: true });
    const files = ['vendor/react@18.3.1/react.production.min.js', 'vendor/react-dom@18.3.1/react-dom.production.min.js', 'vendor/motion@14.4.0/motion-react.js', 'shared/strings/i18n.js', 'shared/cs-ui/core.js', 'shared/cs-ui/licence.js'].map(f => '../' + f);
    files.forEach(f => { const l = document.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = f; document.head.append(l); });
    window.CS_TUNE = { lang: 'en' };   /* this page is English, whatever language somebody has chosen in the app (i18n.js) */
    try {
      for (const f of files) { while (performance.now() < busy) await new Promise(ok => setTimeout(ok, 100)); await load(f); }
      const text = q => Array.from(place.querySelectorAll(q), e => e.textContent), pairs = Array.from(place.querySelectorAll('.cs-licence__pair'), p => Array.from(p.children, e => e.textContent));
      window.ReactDOM.createRoot(place).render(window.React.createElement(window.CS.LicenceCard, { hover: true, title: text('.cs-licence__title')[0], company: text('.cs-licence__soft')[0], main: pairs[0], side: pairs[1] }));
    } catch (e) { console.warn('The SEC card stands still: ' + (e.message || 'one of its files did not come')); }
  }, '1200px 0px');
})();
