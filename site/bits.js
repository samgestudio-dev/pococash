/* The website's animations, window.BITS. Adapted from React Bits (https://reactbits.dev), Copyright (c) 2026 David Haz, MIT + Commons Clause: licence-react-bits.txt stays with this file.
   Theirs are React components, some with GSAP or three.js. These are the same ideas in plain JavaScript. The website may show off more than the app does (owner, 2026-12-30), but none of it is a background
   (owner), nothing runs out of view, and with reduced motion everything is simply there.
     split    Split Text       a heading's words rise out of a line, one after the other, once
     rise     (goes with it)   a block comes up as it comes into view, blocks that come together follow each other
     digits   Counter          each digit is a column that rolls to its number
     drift    Scroll Velocity  two rows of logos go to the left and to the right with the scroll, and stand still with it
     dock     Dock             the logo under the mouse grows, its neighbours a little less, the others make room
     say      Scroll Reveal    a sentence's words come up with the scroll, and Lime runs under the ones in <mark>
     edge     Border Glow      a light on a card's edge under the mouse, which reaches the next card too
     hold     Curtain          the first view stands still and the white sheet goes over it
     stack    Scroll Stack     cards that stay and lie down on each other; in them turn, from Tilted Card: the phones stand in space, turn to the reader and lean to the mouse
     open     Scroll Expand    a photo starts as a window and opens until it fills its part
     pull     Magnet           a button comes to the mouse when it is near
     spark    Click Spark      pieces of the logo's ring fly off
     masked   Masked Heading   the wordmark is a window, and behind it
     blast    Pixel Blast      squares in one green. A background at React Bits, here only inside the letters (owner)
   In site.js and site.css: Pill Nav and Card Nav (the bar), Animated List (the pieces beside the phones), Stepper, Decrypted Text (your data), Rubber Segment (3, 6 or 8), Status Mark (the checks),
   Glare Hover, Shiny Text (the green words), Comet Dial (the light round the ring). Tilted Card once more is the SEC card's (shared/cs-ui/licence.js, hover). */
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
    if (parts.length === 1) { addEventListener('scroll', ask, { passive: true }); let calm = 0; new ResizeObserver(() => { clearTimeout(calm); calm = setTimeout(() => { parts.forEach(x => x.measure()); parts.forEach(x => x.paint(window.scrollY)); }, 160); }).observe(document.body); }   /* once, when an answer has finished opening */
    new IntersectionObserver(l => { p.near = l[l.length - 1].isIntersecting; paint(window.scrollY); }, { rootMargin: '50% 0px' }).observe(el);
  };

  /* a spring for what goes after the mouse: call what comes back with the place to go to, and f(x, y) is called once a frame until it is there */
  const spring = (f, k = 110, c = 17) => {
    let x = 0, y = 0, u = 0, v = 0, tx = 0, ty = 0, raf = 0, last = 0;
    const tick = now => {
      const h = Math.min(0.033, (now - last) / 1000) / 2; last = now;
      for (let n = 0; n < 2; n++) { u += (k * (tx - x) - c * u) * h; v += (k * (ty - y) - c * v) * h; x += u * h; y += v * h; }
      if (Math.abs(tx - x) + Math.abs(ty - y) + (Math.abs(u) + Math.abs(v)) / 30 < 0.004) { x = tx; y = ty; u = v = raf = 0; } else raf = requestAnimationFrame(tick); f(x, y);
    };
    return (a, b) => { tx = a; ty = b; if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  };
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  /* a place on the page, read once and again after a scroll or another size */
  const placed = el => { let r = null; const off = () => { r = null; }; addEventListener('scroll', off, { passive: true, capture: true }); addEventListener('resize', off); return () => r || (r = el.getBoundingClientRect()); };
  /* where to zone leans, -1 to 1 both ways, for what stands in space: to the mouse over it. Not to a phone turned in the hand: an iPhone asks the person for that first, and nothing here may ask (owner, 2026-12-30). f(x, y) */
  const lean = B.lean = (zone, f) => {
    if (reduce || !mouse) return; const go = spring(f), at = placed(zone);
    zone.addEventListener('pointermove', e => { const r = at(); go(clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1), clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1)); }); zone.addEventListener('pointerleave', () => go(0, 0));
  };
  B.follow = follow; B.soft = t => t * t * (3 - 2 * t);

  /* every word of el's own text and of what is in it, made with make(word); the spaces stay, so lines break where they did. A screen reader gets the sentence in one piece: there a second time, unseen */
  const words = (el, make) => {
    const all = span('s-sr', el.textContent), box = span('', ''); box.setAttribute('aria-hidden', 'true'); box.append(...el.childNodes); el.append(all, box); el = box;
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), texts = [], out = []; while (walk.nextNode()) texts.push(walk.currentNode);
    texts.forEach(t => { const f = document.createDocumentFragment(); t.data.split(/(\s+)/).forEach(w => { if (!w) return; if (!w.trim()) return f.append(w); const s = make(w, out.length); out.push(s); f.append(s); }); t.replaceWith(f); });
    return out;
  };
  const span = (cls, inner) => { const s = document.createElement('span'); if (cls) s.className = cls; s.append(inner); return s; };

  /* after a reload in the middle of the page: what is in view or above it stays as it is, only what is still to come comes in */
  const SOON = '0px 0px 8% 0px';   /* text starts a little before it is in view: it still moves when it gets there, and it is never missing */
  const ahead = els => Array.from(document.querySelectorAll(els)).filter(el => el.getBoundingClientRect().top > innerHeight * 0.8);

  B.split = q => { if (reduce) return; const els = ahead(q); each(els, el => { words(el, (w, i) => { const s = span('s-w', span('', w)); s.style.setProperty('--i', i); return s; }); el.classList.add('is-off'); }); B.seen(els, el => el.classList.remove('is-off'), SOON); };
  B.rise = q => { if (reduce) return; const els = ahead(q); each(els, el => el.classList.add('is-off')); B.seen(els, (el, i) => { el.style.setProperty('--j', i); el.classList.remove('is-off'); }, SOON); };

  /* n digits (site.css: .s-digit); the function that comes back sets the number, with zeros in front */
  B.digits = (el, n) => { const d = Array.from({ length: n }, () => { const s = document.createElement('i'); s.className = 's-digit'; s.style.setProperty('--d', 0); el.append(s); return s; }); return v => String(v).padStart(n, '0').split('').forEach((c, i) => d[i].style.setProperty('--d', c)); };

  B.drift = els => { if (!reduce) each(els, box => {
    const WAY = 180, rows = Array.from(box.querySelectorAll('ul')); let from = 0, way = 1, go = WAY;   /* px a row goes while it is scrolled past; less where all of it fits, so that no name leaves the screen */
    rows.forEach((ul, i) => { ul.parentNode.scrollLeft = WAY / 2 + (i % 2) * WAY / 2; });   /* on a narrow screen both rows start cut off on both sides: there is more */
    follow(box, () => { const r = box.getBoundingClientRect(), free = r.width - Math.max(...rows.map(ul => ul.offsetWidth)); from = r.top + window.scrollY - innerHeight; way = r.height + innerHeight; go = free > 0 ? Math.min(WAY, free * 0.8) : WAY; },
      y => { const x = (0.5 - clamp((y - from) / way)) * go; rows.forEach((ul, i) => { ul.style.transform = `translateX(${(i % 2 ? -x : x).toFixed(1)}px)`; }); });
  }); };

  B.say = els => each(els, el => {
    if (reduce) return;
    const SPAN = 5, w = words(el, x => span('s-say__w', x)), was = []; el.classList.add('is-split'); let from = 0, way = 1;   /* SPAN words are on their way at a time */
    const all = w.map((s, i) => [s, i, SPAN]).concat(Array.from(el.querySelectorAll('mark'), m => { const own = w.filter(s => m.contains(s)); return [m, w.indexOf(own[0]), own.length + SPAN - 1]; }));   /* element, the word it starts with, how many words it takes */
    follow(el, () => { const r = el.getBoundingClientRect(), y = r.top + window.scrollY; from = y - innerHeight * 0.9; way = r.height + innerHeight * 0.16; },
      y => { const at = clamp((y - from) / way) * (w.length + SPAN); all.forEach(([s, i, n], k) => { const t = Math.round(clamp((at - i) / n) * 20) / 20; if (t !== was[k]) { was[k] = t; s.style.setProperty('--t', t); } }); });
  });

  B.edge = els => {
    if (reduce || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    each(els, grid => {
      const cards = Array.from(grid.children); let at = null, spot = null, on = 0;
      const paint = () => { on = 0; if (at) cards.forEach((c, i) => { c.style.setProperty('--px', spot[0] - at[i][0] + 'px'); c.style.setProperty('--py', spot[1] - at[i][1] + 'px'); }); };
      const lit = v => cards.forEach(c => c.style.setProperty('--lit', v));
      grid.addEventListener('pointerenter', () => { at = cards.map(c => { const r = c.getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY]; }); lit(1); });
      grid.addEventListener('pointermove', e => { spot = [e.pageX, e.pageY]; if (!on) on = requestAnimationFrame(paint); });
      grid.addEventListener('pointerleave', () => lit(0));
    });
  };

  /* the first view stays where it is and the white sheet goes over it, as in the app; meanwhile the photo comes a little nearer */
  B.hold = q => each(q, el => {
    if (reduce) return; const pics = el.querySelectorAll('.s-photo img, .s-photo video'); let high = 1, was = 0; el.classList.add('is-held');
    el.addEventListener('focusin', e => { const r = e.target.getBoundingClientRect(), top = el.nextElementSibling.getBoundingClientRect().top; if (r.bottom > top && e.target.matches(':focus-visible')) scrollBy(0, top - r.bottom - 24); });   /* with the Tab key back up to a button the sheet lies on: the sheet goes down */
    follow(el, () => { high = el.offsetHeight; el.style.setProperty('--high', high + 'px'); }, y => { const t = Math.round(clamp((y - Math.max(0, high - innerHeight)) / innerHeight) * 400) / 400; if (t !== was) { was = t; pics.forEach(p => { p.style.scale = 1 + t * 0.1; }); } });
  });

  /* a phone in space: it gets its sides (layers behind each other for the round corners, a plane for each straight side), stands turned away when its card comes in and turns to the reader with the scroll, then leans to the
     mouse. What comes back sets how far: come 0 to 1 until its card stays, late 0 to 1 until the next one lies on it */
  const turn = show => {
    const scene = show.firstElementChild, phone = scene.firstElementChild, edge = span('s-phone__edge', ''), DEEP = 10; for (let i = DEEP; i; i--) { const s = document.createElement('i'); s.style.setProperty('--z', i / DEEP); edge.append(s); }
    edge.append(document.createElement('b'), document.createElement('b')); phone.prepend(edge); show.classList.add('is-deep');
    let far = 1, late = 0, x = 0, y = 0; const paint = () => { const a = -18 - 36 * far * far + 12 * late + x * 13; scene.style.transform = `rotateX(${(3 + 15 * far * far - y * 8).toFixed(2)}deg) rotateY(${a.toFixed(2)}deg) rotateZ(${(4 * far * far).toFixed(2)}deg)`; scene.style.setProperty('--turn', (a / 30).toFixed(3)); };
    lean(show.closest('.s-step__card'), (a, b) => { x = a; y = b; paint(); }); paint();
    return (come, over) => { if (1 - come === far && over === late) return; far = 1 - come; late = over; paint(); };
  };

  B.stack = els => each(els, list => {
    if (reduce) return;
    const items = Array.from(list.children), cards = items.map(li => li.firstElementChild), turns = Array.from(list.querySelectorAll('.s-step__show'), turn), was = []; let stay = [], high = 1, on = false;   /* stay: how far the page is scrolled when each card stops */
    follow(list, () => {
      const tall = items.map(li => li.offsetHeight); items.forEach((li, i) => li.style.setProperty('--high', tall[i] + 'px'));   /* a card higher than the screen stops later (site.css) */
      on = getComputedStyle(items[0]).position === 'sticky'; const top = items.map(li => parseFloat(getComputedStyle(li).top) || 0);
      list.classList.add('is-flat'); stay = items.map((li, i) => li.getBoundingClientRect().top + window.scrollY - top[i]); high = items[0].offsetHeight; list.classList.remove('is-flat');
    }, y => { const over = stay.map(s => (on ? clamp((y - s + high) / high) : 0)); turns.forEach((set, i) => set(clamp((y - stay[i]) / innerHeight + 1), on ? clamp((y - stay[i]) / high) : 0)); cards.forEach((c, i) => { let deep = 0; for (let j = i + 1; j < cards.length; j++) deep += over[j]; deep = Math.round(deep * 500) / 500;
      if (deep === was[i]) return; was[i] = deep; c.style.transform = deep ? `scale(${1 - deep * 0.04})` : ''; c.style.setProperty('--dim', deep * 0.05); }); });
  });

  /* a photo starts as a window and opens until it fills its part of the page, with the scroll (site.css: --open) */
  B.open = q => { if (!reduce) each(q, el => {
    const pic = el.querySelector('picture'); let from = 0, way = 1, was; follow(pic, () => { const r = pic.getBoundingClientRect(); from = r.top + window.scrollY - innerHeight * 0.8; way = Math.min(r.height, innerHeight) * 0.8; }, y => { const t = Math.round(B.soft(clamp((y - from) / way)) * 500) / 500; if (t !== was) { was = t; el.style.setProperty('--open', t); } });
  }); };

  /* Pixel Blast, drawn into box: small squares of one colour, box's own, in clouds that change and pass by. An 8 × 8 pattern says which square of a cell comes first, so a cloud is full in its middle and thins out to
     dots; the thinnest places keep a quarter of them, and where a ring has just been an eighth, or the letters would have holes. Two steps a frame: the clouds, one value for each cell, then the squares. The mouse (or a finger) fills them and clears a ring
     around itself, a tap sends a ring out, now and then one goes by itself; at the start, blown from 0 to 1, they come from the middle. Null without WebGL 2 */
  const TAPS = 6, CORNERS = '#version 300 es\nvoid main() { gl_Position = vec4(vec2(gl_VertexID << 1 & 2, gl_VertexID & 2) * 2. - 1., 0., 1.); }', two = (x, y) => (Math.floor(x) / 2 + Math.floor(y) ** 2 * 0.75) % 1, order = (x, y) => (two(x / 4, y / 4) / 4 + two(x / 2, y / 2)) / 4 + two(x, y);
  const CLOUDS = `#version 300 es
    precision highp float; uniform vec2 size, way, at; uniform float time, cell, wide, on, blown, keep; uniform vec3 taps[${TAPS}]; uniform ivec2 from; uniform sampler2D was; out vec4 o;
    float hash(float n) { return fract(sin(n) * 43758.5453); }
    float noise(vec3 p) {
      vec3 i = floor(p), f = fract(p), w = f * f * f * (f * (f * 6. - 15.) + 10.); float n = dot(i, vec3(1., 57., 113.));
      vec4 a = mix(vec4(hash(n), hash(n + 57.), hash(n + 113.), hash(n + 170.)), vec4(hash(n + 1.), hash(n + 58.), hash(n + 114.), hash(n + 171.)), w.x); vec2 b = mix(a.xz, a.yw, w.y); return mix(b.x, b.y, w.z) * 2. - 1.;
    }
    float ring(float d, float w) { d /= w; return exp(-d * d); }
    void main() {   /* all lengths in heights of the box */
      ivec2 id = ivec2(gl_FragCoord.xy); vec2 p = (vec2(id + from) + .5) * cell / size.y, d = (p * size.y + size * .5 - at) / wide; float v = .8, f = 1.;
      for (int i = 0; i < 5; i++) { v += .5 * noise(vec3((p + way) * 2., time) * f); f *= 1.25; } v = max(v, .25);
      for (int i = 0; i < ${TAPS}; i++) if (taps[i].z >= 0.) { float r = distance(p, taps[i].xy), t = taps[i].z, e = r - .9 * t; v += exp(-1.1 * t - .5 * r) * (1.3 * ring(e, .1) - 1.9 * ring(e + .24, .14)); }
      float a = max(max(exp(-dot(d, d)) * on, texelFetch(was, id, 0).g * keep - 1. / 255.), 0.); v = max(v + 1.4 * smoothstep(.3, .7, a) - .5 * smoothstep(.02, .25, a), .12);
      if (blown < 1.) { float r = length(p), e = r - (1. - pow(1. - blown, 2.4)) * (length(size / size.y) * .5 + .2); v = max(mix(-1., v, smoothstep(.04, -.06, e)), ring(e, .07) * (1. - blown) * 1.4); }
      o = vec4(clamp(v * .5 + .25, 0., 1.), a, 0., 1.);
    }`;
  const SQUARES = `#version 300 es
    precision highp float; uniform vec3 color; uniform vec2 size; uniform float side; uniform ivec2 from, many; uniform sampler2D cells; out vec4 o;
    const float ORDER[64] = float[64](${Array.from({ length: 64 }, (_, i) => order(i % 8, i >> 3).toFixed(6)).join(', ')});
    void main() {
      vec2 p = (gl_FragCoord.xy - floor(size * .5)) / side, id = floor(p), q = abs(p - id - .5); ivec2 k = ivec2(mod(id, 8.)); float v = texture(cells, (p / 8. - vec2(from)) / vec2(many)).r * 2. - .5;
      float reach = .5 * sqrt(smoothstep(-.07, .07, v + ORDER[k.y * 8 + k.x] - 1.)), edge = .5 / side; o = vec4(color, 1.) * (reach > 0. ? 1. - smoothstep(-edge, edge, max(q.x, q.y) - reach) : 0.);
    }`;
  const blast = async box => {
    const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { antialias: false, depth: false }); if (!gl) return null;
    const program = code => { const p = gl.createProgram(), at = {}; [[gl.VERTEX_SHADER, CORNERS], [gl.FRAGMENT_SHADER, code]].forEach(([kind, text]) => { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); }); gl.linkProgram(p); return { p, at: k => at[k] || (at[k] = gl.getUniformLocation(p, k)) }; };
    const clouds = program(CLOUDS), squares = program(SQUARES), both = ask => gl.getProgramParameter(clouds.p, ask) && gl.getProgramParameter(squares.p, ask), beside = gl.getExtension('KHR_parallel_shader_compile');
    if (beside) while (!both(beside.COMPLETION_STATUS_KHR) && !gl.isContextLost()) await new Promise(requestAnimationFrame);   /* the first time they take a sixth of a second: asked for the result any earlier, the page would stand still for it */
    if (!both(gl.LINK_STATUS)) return null;
    const set = (to, kind, all) => Object.keys(all).forEach(k => gl['uniform' + kind](to.at(k), ...[].concat(all[k]))), draw = (target, size, map) => { gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.viewport(0, 0, ...size); gl.bindTexture(gl.TEXTURE_2D, map); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const maps = [0, 1].map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(a => gl.texParameteri(gl.TEXTURE_2D, ...a)); return [t, gl.createFramebuffer()]; });
    const color = getComputedStyle(box).color.match(/[\d.]+/g).slice(0, 3).map(v => v / 255), taps = new Float32Array(TAPS * 3).fill(-1); let w, h, r, size, side, from, many, now = 0, clock = 0, tapped = 0, next = 2.5, on = 0, over = null, x = 0, y = 0, out = 0;
    const tap = (a, b) => { taps.set([(a - w / 2) / h, (h / 2 - b) / h, 0], tapped * 3); tapped = (tapped + 1) % TAPS; };
    const paint = (dt, blown) => {
      clock += dt; out = blown; for (let i = 2; i < taps.length; i += 3) if (taps[i] >= 0 && (taps[i] += dt) > 5) taps[i] = -1;
      if (blown === 1 && !over && (next -= dt) < 0) { next = 3 + Math.random() * 2; tap(w * (0.15 + Math.random() * 0.7), h * (0.3 + Math.random() * 0.4)); }
      if (over) { const go = on < 0.02 ? 1 : 1 - Math.exp(-dt / 0.08); x += (over[0] * r - x) * go; y += (size[1] - over[1] * r - y) * go; } on += ((over ? 1 : 0) - on) * (1 - Math.exp(-dt / 0.2));
      gl.useProgram(clouds.p); set(clouds, '2f', { size, way: [clock * 0.03, clock * 0.017], at: [x, y] }); set(clouds, '1f', { time: 5.4 + clock * 0.06, cell: 8 * side, wide: Math.max(56, w * 0.1) * r, on, blown, keep: Math.exp(-dt / 0.45) }); set(clouds, '2i', { from }); gl.uniform3fv(clouds.at('taps'), taps);
      draw(maps[1 - now][1], many, maps[now][0]); now = 1 - now; gl.useProgram(squares.p); set(squares, '3f', { color }); set(squares, '2f', { size }); set(squares, '1f', { side }); set(squares, '2i', { from, many }); draw(null, size, maps[now][0]);
    };
    const fit = () => {
      w = box.clientWidth; h = box.clientHeight; r = Math.min(devicePixelRatio || 1, 3); size = [w, h].map(v => Math.round(v * r)); [canvas.width, canvas.height] = size; canvas.style.cssText = `width: ${size[0] / r}px; height: ${size[1] / r}px`; side = Math.round(Math.max(2, w / 330) * r);   /* whole pixels of the screen, so the squares are sharp */
      from = size.map(v => Math.floor(-v / 16 / side) - 1); many = size.map((v, i) => Math.floor(v / 16 / side) + 2 - from[i]);
      maps.forEach(([t, f]) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, ...many, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); }); paint(0, out);
    };
    box.append(canvas); fit(); new ResizeObserver(fit).observe(box); return { canvas, paint, tap, over: p => { over = p; } };
  };

  /* the wordmark is a window on it: the letters grow in from the middle outwards while the first ring of squares goes through them, once. Made when the foot of the page is near, and it runs only while it is in view */
  B.masked = q => { if (!window.WebGL2RenderingContext) return; each(q, el => el.classList.add('is-lit')); B.seen(q, async el => {
    const fill = await blast(el.querySelector('div')); if (!fill) return el.classList.remove('is-lit'); fill.canvas.addEventListener('webglcontextlost', () => el.classList.remove('is-lit')); if (reduce) return fill.paint(0, 1);   /* one still picture of them */
    const IN = 1300, NEXT = 190, RING = 1800, at = placed(el), letters = [...el.querySelectorAll('use')].map((u, i, all) => { const b = document.querySelector(u.getAttribute('href')).getBBox(); return [u, b.x + b.width / 2, (Math.abs(i - (all.length - 1) / 2) - 0.5) * NEXT]; });
    const grow = t => letters.forEach(([u, mid, wait]) => { const p = clamp((t - wait) / IN), less = p < 1 ? 2 ** (-10 * p) : 0; u.setAttribute('transform', less ? `translate(${(mid * less).toFixed(2)} ${(94 * less).toFixed(2)}) scale(${Math.max(1 - less, 0.0001).toFixed(4)})` : 'scale(1)'); });   /* 94 is the middle of a small letter */
    let raf = 0, last = 0, start = 0, whole = false, near = false;
    const frame = now => { raf = 0; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0, t = start ? now - start : 0; last = now; if (!whole) { grow(t); whole = t > letters[0][2] + IN; } fill.paint(dt, clamp(t / RING)); if (near) raf = requestAnimationFrame(frame); };
    grow(0);
    new IntersectionObserver(l => { const e = l[l.length - 1]; near = e.isIntersecting; if (e.intersectionRatio >= 0.6 && !start) start = performance.now(); if (near && !raf) { last = 0; raf = requestAnimationFrame(frame); } }, { threshold: [0, 0.6] }).observe(el);
    const place = e => { const r = at(); return [e.clientX - r.left, e.clientY - r.top]; }; ['pointerenter', 'pointermove'].forEach(k => el.addEventListener(k, e => fill.over(place(e)))); ['pointerleave', 'pointercancel'].forEach(k => el.addEventListener(k, () => fill.over(null))); el.addEventListener('pointerdown', e => fill.tap(...place(e)));
  }, '150% 0px'); };

  /* a row that grows under the mouse: the piece under it most, its neighbours less, and all of them make room */
  B.dock = els => { if (mouse && !reduce) each(els, row => {
    const MORE = 0.32, REACH = 300, li = Array.from(row.children), at = placed(row); let rest = [], here = 0;
    const paint = (x, on) => {
      const size = rest.map(([l, w]) => { const d = Math.abs(l + w / 2 - x) / REACH; return 1 + (d < 1 ? MORE * on * Math.cos(d * Math.PI / 2) ** 2 : 0); }); let grown = 0, before = 0;
      rest.forEach(([l, w], i) => { const g = w * (size[i] - 1); before += g * clamp((x - l) / w); grown += g; });   /* what lies left of the mouse goes left by as much as it grew: the piece stays under the mouse */
      let sum = -before; rest.forEach(([, w], i) => { const g = w * (size[i] - 1); li[i].style.transform = on ? `translateX(${(sum + g / 2).toFixed(2)}px) scale(${size[i].toFixed(4)})` : ''; sum += g; });
    };
    const go = spring((x, on) => paint(x * 1000, Math.abs(on) < 0.005 ? 0 : on), 200, 26);
    row.addEventListener('pointerenter', () => { const pad = parseFloat(getComputedStyle(row).paddingLeft); rest = li.map(e => [pad + e.offsetLeft - li[0].offsetLeft, e.offsetWidth]); });
    row.addEventListener('pointermove', e => { here = (e.clientX - at().left) / 1000; go(here, 1); }); row.addEventListener('pointerleave', () => go(here, 0));
  }); };

  /* a button that comes to the mouse when it is near, its words a little more, and goes back with a swing */
  B.pull = els => { if (mouse && !reduce) each(els, a => {
    const NEAR = 72, zone = a.closest('section'), at = placed(a), go = spring((x, y) => { a.style.translate = `${(x * 14).toFixed(2)}px ${(y * 10).toFixed(2)}px`; a.style.setProperty('--px', (x * 6).toFixed(2) + 'px'); a.style.setProperty('--py', (y * 4).toFixed(2) + 'px'); }, 170, 14);
    zone.addEventListener('pointermove', e => { const r = at(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, on = Math.abs(x) < r.width / 2 + NEAR && Math.abs(y) < r.height / 2 + NEAR; go(on ? x / (r.width / 2 + NEAR) : 0, on ? y / (r.height / 2 + NEAR) : 0); }); zone.addEventListener('pointerleave', () => go(0, 0));
  }); };

  /* small pieces of the logo's ring fly off from a place on the screen, turn and fall; up: all of them upwards, like a cork */
  B.spark = (x, y, n = 9, far = 70, up = false) => {
    if (reduce || !document.body.animate) return; const box = span('s-sparks', ''), start = Math.random() * 6.3, any = (a, b) => a + (b - a) * Math.random(); box.setAttribute('aria-hidden', 'true'); box.style.left = x + 'px'; box.style.top = y + 'px';
    box.innerHTML = Array.from({ length: n }, () => '<svg viewBox="86 0 86 86"><use href="#s-quarter"/></svg>').join(''); document.body.append(box);
    Promise.all(Array.from(box.children, (s, i) => {
      const a = up ? any(-2.75, -0.4) : start + i / n * 6.28, d = far * any(0.6, 1.2), turn = any(0, 360), spin = any(-280, 280), size = any(0.6, 1.1);
      return s.animate(Array.from({ length: 13 }, (_, k) => { const t = k / 12, go = 1 - (1 - t) ** 3; return { transform: `translate(${(Math.cos(a) * d * go).toFixed(1)}px, ${(Math.sin(a) * d * go + far * 0.9 * t * t).toFixed(1)}px) rotate(${(turn + spin * go).toFixed(0)}deg) scale(${(size * Math.min(1, 0.3 + t * 6)).toFixed(2)})`, opacity: Math.min(1, (1 - t) / 0.45) }; }), { duration: any(850, 1250), fill: 'both' }).finished;
    })).catch(() => {}).then(() => box.remove());
  };
})();
