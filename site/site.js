/* The website's own script: starts the animations (bits.js), the bar at the top, the links, the ring of payments and the app's SEC card. Without it every fact is there; only the ring, the film and a phone's menu are not. */
(() => {
  'use strict';
  const B = window.BITS, $ = q => document.querySelector(q);
  B.split('[data-split]'); B.rise('[data-rise]'); B.drift('[data-drift]'); B.dock('[data-drift] ul'); B.say('[data-say]'); B.edge('[data-edge]'); B.stack('[data-stack]'); B.hold('[data-hold]'); B.masked('[data-masked]'); B.pull('.s-actions [data-get]');

  /* the pieces beside the four phones (Animated List): once, when they can be seen */
  const live = document.querySelectorAll('[data-live]'); live.forEach(e => e.classList.toggle('is-off', !B.reduce));
  if (!B.reduce) B.seen(live, e => e.classList.remove('is-off'), '0px 0px -40px 0px');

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
    a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; a.classList.add('is-busy'); setTimeout(idle, 8000); });
  });
  addEventListener('pageshow', idle); document.addEventListener('visibilitychange', idle);
  const isOpen = () => nav.classList.contains('is-open'), open = v => { nav.classList.toggle('is-open', v); menu.setAttribute('aria-expanded', v); };
  menu.addEventListener('click', () => open(!isOpen())); list.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
  nav.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { open(false); menu.focus(); } });
  nav.addEventListener('focusout', e => { if (isOpen() && e.relatedTarget && !nav.contains(e.relatedTarget)) open(false); });
  document.addEventListener('pointerdown', e => { if (isOpen() && !nav.contains(e.target)) open(false); });

  /* The ring: the bowl of the logo's p, which is a loan cut into its payments (the logo kit), here into 3, 6 or 8. Clockwise from 12. This payment is Lime, the paid
     ones are a light green (owner). When it comes into view, and when another number is chosen, a light goes round it once: it lights the payments one after the other, and the day in the middle counts with it. Then the mouse or a finger on a piece shows its day. Never an amount.
     The days are the app's (data.js EVERY); the 180 days of the loan are the small note under it (index.html; owner). It stands in space: it gets up with the scroll, leans to the mouse, and the light goes round it (Comet Dial) */
  const EVERY = 15, R = 86, r = 48, GAP = 10, CORNER = 3.5, NS = 'http://www.w3.org/2000/svg';   /* the logo's own measures, a little more room in the middle for the words */
  const xy = (q, a) => `${(q * Math.sin(a)).toFixed(2)} ${(-q * Math.cos(a)).toFixed(2)}`;
  /* a piece of the ring between two cuts (radians). The cuts are as wide outside as inside, as in the logo */
  const shape = (a, b) => {
    const off = q => Math.asin(GAP / 2 / q), A = q => a + off(q), Z = q => b - off(q), c = CORNER;
    return `M${xy(R - c, A(R - c))}Q${xy(R, A(R))} ${xy(R, A(R) + c / R)}A${R} ${R} 0 ${Z(R) - A(R) > Math.PI ? 1 : 0} 1 ${xy(R, Z(R) - c / R)}Q${xy(R, Z(R))} ${xy(R - c, Z(R - c))}L${xy(r + c, Z(r + c))}Q${xy(r, Z(r))} ${xy(r, Z(r) - c / r)}A${r} ${r} 0 ${Z(r) - A(r) > Math.PI ? 1 : 0} 0 ${xy(r, A(r) + c / r)}Q${xy(r, A(r))} ${xy(r + c, A(r + c))}Z`;
  };
  const box = $('[data-ring]'), terms = $('.s-terms');
  if (box) {
    const make = (tag, cls, where) => { const e = document.createElement(tag); e.className = cls; where.append(e); return e; };
    const chart = make('div', 's-ring__chart', box); box.prepend(chart); chart.setAttribute('aria-hidden', 'true');
    const scene = make('div', 's-ring__scene', chart), draw = cls => { const e = document.createElementNS(NS, 'svg'); e.setAttribute('viewBox', '-88 -88 176 176'); e.setAttribute('class', cls); scene.append(e); return e; };
    const sides = Array.from({ length: B.reduce ? 0 : 9 }, (_, i) => { const e = draw('s-ring__side'); e.style.setProperty('--z', 1 - i / 9); return e; }), svg = draw('s-ring__top'), canvas = make('canvas', 's-ring__light', scene);
    const mid = make('div', 's-ring__mid', scene); make('span', 's-ring__day', mid).textContent = 'Day'; const no = make('span', 's-ring__no', mid), what = make('span', 's-ring__what', mid); B.digits(no, 3); const which = make('b', '', what), many = document.createTextNode(''); what.prepend('Payment '); what.append(many); B.digits(which, 1);
    const win = make('div', 's-terms__win', terms), all = make('div', '', win), radios = Array.from(terms.querySelectorAll('input')); win.setAttribute('aria-hidden', 'true'); radios.forEach(i => all.append(i.nextElementSibling.cloneNode(true)));
    const date = d => { const x = new Date(); x.setDate(x.getDate() + d); return x.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };   /* the day the money comes + 15, 30 …, as in the app */
    let n = 3, one = 120, piece = -1, seen = false, told = false, mine = false; const dayOf = k => EVERY * (k + 1);   /* one: degrees a payment takes; told: the light has set off for the first time; mine: a person has chosen a piece: a mouse stands on it, or a finger has tapped it */
    const paint = k => { if (k !== piece) [svg, ...sides].forEach(e => Array.from(e.children).forEach((p, i) => p.setAttribute('class', i < k ? 'is-paid' : i === k ? 'is-now' : ''))); piece = k; };
    /* The day and the payment stand on wheels. a: where on the ring the number is, in degrees from 12 o'clock, clockwise: the top is day 0, at the end of each piece that payment's 15 days are over, and once round, back at
       the top, is the last payment. The last wheel is the day itself. It takes the tens along while it goes from 9 to 0, as in a car, and the tens the hundred; where that would be over in a blink they begin earlier, a
       sixth of a second before. The payment's wheel turns in the first 24 degrees after a cut. A wheel that is fast is blurred. ms: since the last time; none: at once */
    const wheels = [...no.children, ...which.children].map(el => ({ el, at: 0 })), clip = v => Math.min(1, Math.max(0, v)), soft = v => B.soft(clip(v)), over = a => Math.min(n - 1, Math.max(0, Math.ceil(a / one - 0.001) - 1));
    const put = (a, ms) => {
      const p = Math.max(0, a / one), k = over(a), day = EVERY * p, fast = ms ? Math.abs(day - wheels[2].at) / ms : 0;
      const along = u => { const x = day / u, whole = Math.floor(x + 1e-6); return whole + soft(1 - (whole + 1 - x) * u / Math.min(u, Math.max(1, fast * 160))); }, places = [along(100), along(10), day, k + (k ? soft((p - k) * one / 24) : 1)];
      wheels.forEach((w, j) => { const blur = ms ? Math.min(1, Math.abs(places[j] - w.at) / ms * 10) : 0; w.at = places[j]; w.el.style.setProperty('--d', (w.at % 10).toFixed(3)); w.el.style.setProperty('--b', blur.toFixed(3)); w.el.classList.toggle('is-fast', blur > 0.03); w.el.classList.toggle('is-empty', j < 2 && w.at < 1); });
      no.style.transform = `translateX(${(-100 / 6 * (2 - clip(places[0]) - clip(places[1]))).toFixed(3)}%)`;   /* the empty places of the hundreds and the tens, taken out of the middle */
    };
    /* The light. It goes round once, from the top (owner), on one curve: it sets off softly, is fastest after a third of the way and takes long to arrive; the last piece answers with a ring of light, and the light goes out.
       A piece that is chosen is lit at once, with its ring of light, and both stay for as long as it is chosen; the light comes to the middle of its outer edge, clockwise or the other way, whichever is nearer, and stays there too
       (owner). It goes there on a spring that doesn't swing, with the speed it has. When the mouse has left, it goes to the top, again the nearer way, and out. Its tail is what it has just passed: as long as it is fast.
       The number has a weight (owner). In the story the light turns it: it sets off with it and is as fast as it is. To a piece it goes at the same time and on the same curve as the light, by the days between the two. When it has
       lost more than half of its speed the wheels run on by themselves, slowed down evenly as by friction, and stand on their day as the light gets there: no digit creeps, and none turns at a speed of its own.
       at, num: where the light and the number are, v, w: how fast; free: since when the number runs by itself; tale: the story is the last thing that was asked for */
    const LAP = 2800, S = 0.0095, end = k => (k + 1) * one, rad = a => a * Math.PI / 180, spring = (x, v, to, ms) => { const c = v + S * (x - to), e = Math.exp(-S * ms); return [to + (x - to + c * ms) * e, (v - S * c * ms) * e]; };
    let goal = 0, at = 0, v = 0, tail = 0, num = 0, w = 0, top = 0, free = null, trip = 0, came = 0, lit = 0, edge = [], tale = false, raf = 0, then = 0, wait = 0, light = null;
    const near = () => { const a = mine ? (goal + 0.5) * one : 0; return a + 360 * Math.round((at - a) / 360 + 0.003 * Math.sign(end(goal) - num)); };   /* the place the light has to go to, by the nearer way; when both are as long, clockwise to a later day and back to an earlier one */
    const shine = () => { if (light) { const u = chart.clientWidth / 176; light({ at: rad(at), tail: rad(at - tail), lit: soft(lit), ring: Array.from({ length: 8 }, (_, i) => soft(edge[i] || 0)), one: rad(one), way: 92 * u, form: [r * u, R * u, GAP / 2 * u, CORNER * u], big: Math.min(1.25, Math.max(1, u / 2.2)) }); } };
    const still = () => { trip = v = w = 0; free = null; at = tail = near(); num = end(goal); lit = mine ? 1 : 0; edge = edge.map((_, i) => (mine && i === goal ? 1 : 0)); shine(); paint(goal); put(num); };   /* everything at its end, at once */
    const move = now => {
      const ms = Math.min(40, Math.max(1, now - then)), ramp = (x, by) => clip(x + ms / by), days = end(goal); let k = goal, to = 360; then = now;
      if (trip) { const t = clip((now - trip) / LAP); at = 360 * t ** 3 * (35 - t * (105 - t * (126 - t * (70 - t * 15)))); v = 360 * 105 * t * t * (1 - t) ** 4 / LAP; k = over(at); if (t === 1) trip = 0; }
      else { to = near(); [at, v] = spring(at, v, to, ms); }
      if (free) { const u = clip(1 - (now - free.start) / free.ms); num = days + free.way * u * u; w = -2 * free.way * u / free.ms; }
      else {
        if (trip) { num = at; w = v; } else [num, w] = spring(num, w, days, ms);
        const pace = w * Math.sign(days - num); top = pace > 0 ? Math.max(top, pace) : 0; if (pace > 0 && pace < 0.42 * top) free = { way: num - days, start: now, ms: 2 * Math.abs(num - days) / pace };
      }
      tail += (at - tail) * (1 - Math.exp(-ms / 320)); if (!came && Math.abs(to - at) < 2) came = now;
      lit = ramp(lit, mine || !came || now - came < 120 ? 160 : -500); edge = edge.map((e, i) => ramp(e, i === goal && mine ? 90 : i === goal && tale && came && now - came < 500 ? 160 : tale ? -1260 : -300));
      shine(); paint(k); put(num, ms);   /* the light first: it reads how large it is before anything here is written */
      if (trip || Math.abs(to - at) > 0.02 || Math.abs(at - tail) > 0.3 || Math.abs(days - num) > 0.01 || lit !== (mine ? 1 : 0) || edge.some((e, i) => e !== (mine && i === goal ? 1 : 0))) raf = requestAnimationFrame(move); else { raf = 0; still(); }
    };
    const wake = () => { clearTimeout(wait); came = top = 0; free = null; if (!raf) { then = performance.now(); raf = requestAnimationFrame(move); } };
    const go = (k, own) => { goal = k; mine = own; tale = false; if (B.reduce) return still(); trip = 0; paint(k); wake(); };
    const play = () => { goal = n - 1; mine = false; told = tale = true; if (B.reduce) return still(); at = v = tail = num = w = lit = 0; trip = performance.now(); paint(0); put(0); wake(); };
    const build = () => {
      cancelAnimationFrame(raf); raf = trip = at = num = 0; edge = Array(n).fill(0); one = 360 / n; piece = -1; many.textContent = ` of ${n}`; [svg, ...sides].forEach(e => e.replaceChildren()); scene.classList.add('is-off'); terms.style.setProperty('--at', radios.findIndex(i => +i.value === n));
      for (let i = 0; i < n; i++) {
        const a = rad(i * one), b = rad((i + 1) * one), m = (a + b) / 2, g = document.createElementNS(NS, 'g'), put = (tag, set, words) => { const e = document.createElementNS(NS, tag); for (const k in set) e.setAttribute(k, set[k]); if (words) e.textContent = words; g.append(e); };
        put('path', { d: shape(a, b) }); sides.forEach(e => e.append(g.firstChild.cloneNode())); const x = (R + r) / 2 * Math.sin(m), y = (R + r) / -2 * Math.cos(m), [month, day] = date(dayOf(i)).split(' '); put('text', { x, y: y - 2.5 }, month); put('text', { x, y: y + 7.5 }, day);
        g.style.setProperty('--k', i); g.style.setProperty('--x', -10 * Math.sin(m) + 'px'); g.style.setProperty('--y', 10 * Math.cos(m) + 'px');
        g.addEventListener('pointermove', e => { if (seen && e.pointerType === 'mouse' && (e.movementX || e.movementY) && !(mine && goal === i)) go(i, true); }); g.addEventListener('click', () => go(i, true)); svg.append(g);   /* only a mouse that is moved: the ring that comes under it with the scroll keeps its story, and a finger that scrolls over it changes nothing */
      }
      $('[data-days]').innerHTML = `${n} payments, from day&nbsp;${EVERY} to day&nbsp;${EVERY * n}.*`;
      $('[data-ring-text]').textContent = `If you get your money today: ${n} payments, on ${Array.from({ length: n }, (_, i) => date(dayOf(i))).join(', ')}.`;
      paint(0); put(0); void svg.getBoundingClientRect(); if (seen) scene.classList.remove('is-off');
    };
    /* lying on its side when it comes in, up when its middle is a little under the middle of the screen */
    if (!B.reduce) {
      let up = 0, x = 0, y = 0, from = 0, way = 1, was; const stand = () => { const down = 1 - up; scene.style.transform = `rotateX(${(12 + 56 * down - y * 9).toFixed(2)}deg) rotateY(${(-13 * up + x * 12).toFixed(2)}deg) rotateZ(${(-70 * down).toFixed(2)}deg) scale(${(1 - 0.16 * down).toFixed(3)})`; mid.style.transform = `translate3d(${(0.85 * up * up).toFixed(3)}rem, ${(0.98 * up * up).toFixed(3)}rem, ${(3 * up).toFixed(2)}rem)`; };   /* the number comes forward only as the ring gets up: over a ring that lies down it would stand on the piece behind it. And it goes to the right and down, by what the ring's turn takes away from something that hangs in front of it (3 × the sine of 13° and of 12°) and a little for the sides of the pieces, which show at the left and at the top: so it stands in the middle of the dark a person sees */
      B.follow(chart, () => { const r = chart.getBoundingClientRect(); from = r.top + scrollY - innerHeight * 0.95; way = innerHeight * 0.38 + r.height / 2; }, at => { up = B.soft(Math.min(1, Math.max(0, (at - from) / way))); if (up !== was) { was = up; stand(); } });
      B.lean($('.s-pay'), (a, b) => { x = a; y = b; stand(); });
    }
    svg.addEventListener('pointerenter', () => clearTimeout(wait)); svg.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && mine) wait = setTimeout(() => go(n - 1, false), 500); });
    radios.forEach(i => { i.addEventListener('change', () => { n = +i.value; build(); play(); }); if (i.checked) n = +i.value; });   /* a reload keeps what was chosen */
    /* a tab left open until another day, or a page the browser brings back with another choice: the days and the choice are the ones on the screen */
    let day = new Date().toDateString(); const again = () => { const now = new Date().toDateString(), is = +radios.find(i => i.checked).value; if (now === day && is === n) return; day = now; n = is; mine = false; build(); if (told) { goal = n - 1; still(); } };
    addEventListener('pageshow', again); document.addEventListener('visibilitychange', again);
    build(); if (B.reduce) play();   /* nothing moves: its end stands there from the start */
    B.seen([box], () => { seen = true; scene.classList.remove('is-off'); light = B.light(canvas); }, '0px 0px -6% 0px'); B.seen([box], () => { setTimeout(() => { if (!told && !mine) play(); told = true; }, B.reduce ? 0 : 200); }, '0px 0px -48% 0px');
  }

  /* The film in the first view: three people with their phone and, in one, the real app, without a sound. Made for a slow line (owner, 2026-12-30): each shot is a file of its own, in two weights (img/film: tall for a phone, wide for the rest,
     -light a third of the data). They come one by one when everything else is there. A piece is only played when all of it has come, so the film never stops to wait: it starts with the first one, and the others join
     in when they are there. No film with reduced motion, for somebody who saves data, on a very slow line, or when the phone says no (a low battery): the photo, its first picture, stays */
  const stage = $('[data-film]'), line = navigator.connection || {}, narrow = matchMedia(stage ? $('[data-film] source').media : 'all'), touch = matchMedia('(pointer: coarse)');
  let speed = 0;   /* of this line, in kbit/s, 0: not known. Measured by what the page itself has just brought, all of it together or its fastest larger file. So little can't show how fast a fast line is: above 1000 the browser's own guess counts too (only Chrome has one) */
  addEventListener('load', () => {
    const came = performance.getEntriesByType('resource').filter(e => e.transferSize > 1000), rate = l => l.reduce((n, e) => n + e.transferSize * 8, 0) / Math.max(1, Math.max(...l.map(e => e.responseEnd)) - Math.min(...l.map(e => e.responseStart)));   /* 1000 bytes: less is only the answer that a file hasn't changed */
    const own = came.reduce((n, e) => n + e.transferSize, 0) < 5e4 ? 0 : Math.max(rate(came), ...came.filter(e => e.transferSize > 2e4).map(e => rate([e]))); speed = own && own < 1000 ? own : Math.max(own, (line.downlink || 0) * 1000);
  }, { once: true });
  if (stage && !B.reduce && !line.saveData && !/2g/.test(line.effectiveType)) addEventListener('load', () => {
    if (speed && speed < 300) return;
    const two = Array.from(stage.querySelectorAll('video')), fade = () => parseFloat(getComputedStyle(two[1]).transitionDuration) * 1000, kept = {}, shape = () => narrow.matches ? stage.dataset.phone : stage.dataset.film, first = shape();
    let on = -1, coming = -1, piece = -1, going = false, near = true, busy = false, failed = 0, later = 0, bad = 0, timer = 0;   /* on: which of the two videos is seen. coming: which one has the next shot. going: it has been told to play. piece: the number of the newest of the two */
    const open = () => { const have = kept[shape()]; piece = (piece + 1) % have.length; coming = on ? 0 : 1; two[coming].src = have[piece]; }, start = () => { going = true; two[coming].play().catch(() => {}); };
    /* the upper video fades in over the lower one, or out again so the lower one is seen: the photo never shines through */
    two.forEach((v, k) => v.addEventListener('playing', () => {
      if (k === coming && going) { on = k; coming = -1; going = false; bad = 0; two[0].classList.add('is-on'); two[1].classList.toggle('is-on', k === 1); }
      if (k !== on || going) return;
      const left = () => (v.duration - v.currentTime) * 1000 - fade() - 100;   /* the next shot is opened a second before its turn, so it starts at once; 100: where a browser only opens it when it plays */
      clearTimeout(timer); timer = setTimeout(() => { if (coming < 0) open(); timer = setTimeout(start, left()); }, left() - 1000); more();
    }));
    /* a shot that can't be played (a damaged file): the one after it takes its place. When none can, the last picture stands */
    two.forEach((v, k) => v.addEventListener('error', () => { if (k !== coming || on < 0 || ++bad > stage.dataset.clips) return; const now = going; open(); if (now) start(); }));
    const more = async () => {
      const name = shape(), have = kept[name] = kept[name] || [], n = have.length;
      if (busy || failed > 3 || performance.now() < later || n >= +stage.dataset.clips || n && on < 0 || !near || document.hidden || name !== first && touch.matches) return;   /* the second one only when the first one really runs. A phone turned on its side: the photo is enough, no second film on its data */
      busy = true;
      try {
        const good = `${name}-${n + 1}.mp4`, light = speed < (narrow.matches ? 2700 : n ? 3300 : 5200); let file = !speed && await fetch(good, { cache: 'only-if-cached', mode: 'same-origin' }).catch(() => 0);   /* a second visit in Safari: nothing to measure, but the better one may still be in the browser's own store */
        if (!file || !file.ok) file = await fetch(light ? good.replace('.mp4', '-light.mp4') : good, { priority: 'low' }); if (!file.ok) throw 0;   /* the better one where it comes in about a second and a half; on a computer the later ones only have to be there in time */
        const from = performance.now(), data = await file.arrayBuffer(), took = performance.now() - from, note = performance.getEntriesByName(file.url).pop(); if (took > 8 && !(note && note.transferSize === 0)) speed = data.byteLength * 8 / took;   /* 0: it was in the browser's own store, that says nothing about the line */
        failed = 0; have.push(URL.createObjectURL(new Blob([data], { type: 'video/mp4' })));   /* Safari plays an address only when its server can send parts of a file; this way it always can */
      } catch (e) { const wait = [4e3, 15e3, 6e4][failed++]; if (wait) { later = performance.now() + wait; setTimeout(go, wait + 50); } }   /* three more tries, further and further apart */
      busy = false; if (have.length > n) go();
    };
    const go = () => {
      if (!near || document.hidden) { clearTimeout(timer); two.forEach(v => v.pause()); return; }
      if (on < 0 && coming < 0) { if ((kept[shape()] || []).length) { open(); start(); } } else two[on < 0 || going ? coming : on].play().catch(() => {});
      more();
    };
    narrow.addEventListener('change', () => { clearTimeout(timer); two.forEach(v => { v.classList.remove('is-on'); v.pause(); v.removeAttribute('src'); }); on = coming = piece = -1; going = false; go(); });   /* no src: or the other way's cut would come back with the next scroll */
    addEventListener('pageshow', go); document.addEventListener('visibilitychange', go); addEventListener('online', () => { failed = later = 0; go(); });   /* after "Get the app" and Back it goes on */
    new IntersectionObserver(l => { near = !l[l.length - 1].isIntersecting; go(); }, { rootMargin: '9999% 0px -99% 0px' }).observe($('.s-sheet'));   /* the sheet has reached the top of the screen, or lies above it: at the page's end the black part covers the film */
  }, { once: true });

  B.seen('[data-licence], .cs-route', () => appStyles(), '1200px 0px');   /* the app's styles, for the SEC card and the picture of step 4 (index.html, in the head) */

  /* The SEC card is the app's own component, with hover: what is changed there is changed here. React and Motion come only for it, so not before somebody gets near, and not on a slow line or for somebody who saves
     data. They run while the page stands still, never while it is scrolled; until then, and if they don't come, the same card stands there without the moving light */
  const place = $('[data-licence]'), load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  if (place && !line.saveData) B.seen([place], async () => {
    if (speed && speed < 700 || !await appStyles()) return;   /* 130 KB for a moving light: not on a slow line. And never without its styles: it would grow and grow */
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
