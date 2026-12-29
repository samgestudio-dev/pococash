/* The website's animations, window.BITS. Adapted from React Bits (https://reactbits.dev), Copyright (c) 2026 David Haz, MIT + Commons Clause: licence-react-bits.txt stays with this file.
   Theirs are React components, some with GSAP or a frame loop that never ends. These are the same ideas in plain JavaScript, made for the cheap Android phones most people here have: only
   transform and opacity move, nothing is measured while scrolling, nothing runs out of view, and none of it is a background.
     split    Split Text      a heading's words rise out of a line, one after the other, once
     rise     (goes with it)  a block comes up as it comes into view, blocks that come together follow each other
     digits   Counter         each digit is a column that rolls to its number
     loop     Logo Loop       the logos go round; under the mouse they slow down, so a name can be read
     say      Scroll Reveal   a sentence's words come up with the scroll, and Lime runs under the ones in <mark>
     edge     Border Glow     a light on a card's edge under the mouse, which reaches the next card too
     stack    Scroll Stack    cards that stay and lie down on each other
   The seventh, Tilted Card, is the SEC card's (shared/cs-ui/licence.js, hover). Reduced motion: everything is simply there. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, B = window.BITS = { reduce }, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const each = (els, f) => Array.from(typeof els === 'string' ? document.querySelectorAll(els) : els).forEach(f);

  /* f(element) once, when it comes into view */
  B.seen = (els, f, margin = '0px 0px -12% 0px') => { const io = new IntersectionObserver(l => l.filter(e => e.isIntersecting).forEach((e, i) => { io.unobserve(e.target); f(e.target, i); }), { rootMargin: margin }); each(els, el => io.observe(el)); };

  /* what follows the scroll: at most once per frame, only while its part of the page is near. measure() reads the layout, at the start and when the width or the page's height changes; paint(y) only writes */
  const parts = []; let raf = 0;
  const run = () => { raf = 0; const y = window.scrollY; parts.forEach(p => { if (p.near) p.paint(y); }); }, ask = () => { if (!raf) raf = requestAnimationFrame(run); };
  const follow = (el, measure, paint) => {
    const p = { near: true, paint, measure }; parts.push(p); measure();
    if (parts.length === 1) { addEventListener('scroll', ask, { passive: true }); new ResizeObserver(() => { parts.forEach(x => x.measure()); parts.forEach(x => x.paint(window.scrollY)); }).observe(document.body); }
    new IntersectionObserver(l => { p.near = l[l.length - 1].isIntersecting; paint(window.scrollY); }, { rootMargin: '50% 0px' }).observe(el);
  };

  /* every word of el's own text and of what is in it, made with make(word); the spaces stay, so lines break where they did */
  const words = (el, make) => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), texts = [], out = []; while (walk.nextNode()) texts.push(walk.currentNode);
    texts.forEach(t => { const f = document.createDocumentFragment(); t.data.split(/(\s+)/).forEach(w => { if (!w) return; if (!w.trim()) return f.append(w); const s = make(w, out.length); out.push(s); f.append(s); }); t.replaceWith(f); });
    return out;
  };
  const span = (cls, inner) => { const s = document.createElement('span'); if (cls) s.className = cls; s.append(inner); return s; };

  B.split = els => { if (reduce) return; each(els, el => { words(el, (w, i) => { const s = span('s-w', span('', w)); s.style.setProperty('--i', i); return s; }); el.classList.add('is-off'); }); B.seen(els, el => el.classList.remove('is-off')); };
  B.rise = els => { if (reduce) return; each(els, el => el.classList.add('is-off')); B.seen(els, (el, i) => { el.style.setProperty('--j', i); el.classList.remove('is-off'); }); };

  /* n digits (site.css: .s-digit); the function that comes back sets the number, with zeros in front */
  B.digits = (el, n) => { const d = Array.from({ length: n }, () => { const s = document.createElement('i'); s.className = 's-digit'; s.style.setProperty('--d', 0); el.append(s); return s; }); return v => String(v).padStart(n, '0').split('').forEach((c, i) => d[i].style.setProperty('--d', c)); };

  B.loop = els => each(els, box => {
    if (reduce || !box.animate) return;   /* then it is a row to push with the finger */
    const row = box.firstElementChild, track = document.createElement('div'); track.className = 's-loop__track'; box.append(track); track.append(row); box.classList.add('is-on');
    const w = row.offsetWidth, n = Math.ceil(Math.max(innerWidth, screen.width) / w); for (let i = 0; i < n; i++) { const c = row.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.append(c); }
    const a = track.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-w}px)` }], { duration: w / 0.042, iterations: Infinity });   /* 42 px a second, run by the browser and not by this script */
    let rate = 1, goal = 1, on = 0, last = 0;
    const ease = now => { const dt = Math.min(now - last, 100); last = now; rate += (goal - rate) * (1 - Math.exp(-dt / 250)); on = Math.abs(goal - rate) > 0.01 ? requestAnimationFrame(ease) : 0; a.playbackRate = on ? rate : goal; }, to = v => { goal = v; if (!on) { last = performance.now(); on = requestAnimationFrame(ease); } };
    box.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') to(0.2); }); box.addEventListener('pointerleave', () => to(1));
    new IntersectionObserver(l => (l[l.length - 1].isIntersecting ? a.play() : a.pause())).observe(box);
  });

  B.say = els => each(els, el => {
    if (reduce) return;
    const SPAN = 5, w = words(el, x => span('s-say__w', x)), was = []; el.classList.add('is-split'); let from = 0, way = 1;   /* SPAN words are on their way at a time */
    const all = w.map((s, i) => [s, i, SPAN]).concat(Array.from(el.querySelectorAll('mark'), m => { const own = w.filter(s => m.contains(s)); return [m, w.indexOf(own[0]), own.length + SPAN - 1]; }));   /* element, the word it starts with, how many words it takes */
    follow(el, () => { const r = el.getBoundingClientRect(), y = r.top + window.scrollY; from = y - innerHeight * 0.82; way = r.height + innerHeight * 0.34; },
      y => { const at = clamp((y - from) / way) * (w.length + SPAN); all.forEach(([s, i, n], k) => { const t = Math.round(clamp((at - i) / n) * 100) / 100; if (t !== was[k]) { was[k] = t; s.style.setProperty('--t', t); } }); });
  });

  B.edge = els => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    each(els, grid => {
      const cards = Array.from(grid.children); let at = null, spot = null, on = 0;
      const paint = () => { on = 0; if (at) cards.forEach((c, i) => { c.style.setProperty('--px', spot[0] - at[i][0] + 'px'); c.style.setProperty('--py', spot[1] - at[i][1] + 'px'); }); };
      const lit = v => cards.forEach(c => c.style.setProperty('--lit', v));
      grid.addEventListener('pointerenter', () => { at = cards.map(c => { const r = c.getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY]; }); lit(1); });
      grid.addEventListener('pointermove', e => { spot = [e.pageX, e.pageY]; if (!on) on = requestAnimationFrame(paint); });
      grid.addEventListener('pointerleave', () => lit(0));
    });
  };

  B.stack = els => each(els, list => {
    if (reduce) return;
    const items = Array.from(list.children), cards = items.map(li => li.firstElementChild), was = []; let stay = [], high = 1, on = false;   /* stay: how far the page is scrolled when each card stops */
    follow(list, () => {
      on = getComputedStyle(items[0]).position === 'sticky'; const top = items.map(li => parseFloat(getComputedStyle(li).top) || 0);
      list.classList.add('is-flat'); stay = items.map((li, i) => li.getBoundingClientRect().top + window.scrollY - top[i]); high = items[0].offsetHeight; list.classList.remove('is-flat');
    }, y => { const over = stay.map(s => (on ? clamp((y - s + high) / high) : 0)); cards.forEach((c, i) => { let deep = 0; for (let j = i + 1; j < cards.length; j++) deep += over[j]; deep = Math.round(deep * 500) / 500;
      if (deep === was[i]) return; was[i] = deep; c.style.transform = deep ? `scale(${1 - deep * 0.04})` : ''; c.style.setProperty('--shade', deep * 0.05); }); });
  });
})();
