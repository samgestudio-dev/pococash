/* @handoff reference (behaviour) · the licence's numbers come from the page (data.js; API M2) */
/* PocoCash UI — LicenceCard (owner, 2026-12-28: like a bank card, black, with a glow in the brand's lime whose edges split into the rainbow; its grain fine, and one that answers
   to the light like a normal map, never a picture laid on top; the app's own logo; the big symbol a mirror, one piece, without the rainbow; one lamp for both: the streak in the mirror runs
   along the light on the card; the card stays still and the light follows the phone's gyroscope).
   The metal (HoloGlow) is WebGL, lit by one lamp at the top right. The card is matt: fine blasted grain, each grain leaning its own way, so they light up one after the other as the lamp
   goes by. The app's symbol is cut into it and polished: there the same light is one sharp streak. Where the words are the metal stays black.
   Which way everything leans is in two maps, made once on the phone's own graphics chip; a picture then costs two look-ups a pixel. 30 pictures a second at most, only while the light moves
   and the card is on screen, its page on top and the app in front. The light follows the phone as it is turned from the way it was held when the card opened, or drifts by itself where the phone can't
   tell, and comes to a finger or a pointer. Reduced motion: one still picture. No WebGL: a still CSS glow. Every time is MT.HOLO. */
(function () {
  'use strict';
  var R = window.React, CS = window.CS, h = CS.h, T = CS.Text, MT = CS.MT;

  var FINE = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  var VERT = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';   /* v: 0–1 across and down */

  /* 1 · the grain, once: red and green = which way a grain leans, blue = chance. Noise with its coarse part taken out, so it is even and fine. s: a grain's size in the screen's pixels */
  var GRAIN = FINE + 'uniform float s,n;' +
    'vec3 chance(vec2 p){p=mod(p,n);vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}' +
    'void main(){vec2 p=floor(gl_FragCoord.xy);vec3 near=vec3(0.),wide=vec3(0.);float a=0.,b=0.;' +
    'for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 o=vec2(float(i),float(j));vec3 k=chance(p+o)-.5;float d=dot(o,o)/(2.*s*s),x=exp(-d),y=exp(-d*.25);near+=k*x;a+=x*x;wide+=k*y;b+=y;}' +
    'gl_FragColor=vec4(clamp((near/sqrt(a)-wide/b*1.2).xy*.9+.5,0.,1.),chance(p+91.).z,1.);}';

  /* 2 · the symbol, once: its file (the brand's) → which way its edges lean, outwards; blue = polished here */
  var CUT = FINE + 'varying vec2 v;uniform sampler2D file;uniform float e;' +
    'float on(vec2 p){return texture2D(file,p).a;}' +
    'void main(){vec2 rim=vec2(on(v+vec2(e,0.))-on(v-vec2(e,0.)),on(v+vec2(0.,e))-on(v-vec2(0.,e)));gl_FragColor=vec4(clamp(rim*.4+.5,0.,1.),on(v),1.);}';

  /* 3 · the card. px: its size and at, side: the symbol's place, in the screen's pixels · d: those in one CSS px · l: the lamp, 0–1 across and down · way: the way its light runs · t: how it bends · rad: the corners ·
     w: where the words in the top left corner end, where those under them end and how far down these start. The light is measured in a bank card's height, so a taller card (big text)
     doesn't get more of it */
  var METAL = FINE + 'varying vec2 v;uniform vec2 px,at,l,way;uniform float d,side,rad,t;uniform vec3 brand,w;uniform sampler2D grain,cut;' +
    /* the light by how far from its heart: pale, the brand's colour, and only where it fades the rainbow, weaker and paler, into black */
    'vec3 light(float s){float x=(s-.4)*1.667;' +
    'vec3 c=mix(vec3(1.,1.,.62),brand,smoothstep(0.,.25,s));c=mix(c,vec3(.10,.80,.24),smoothstep(0.,.25,x));c=mix(c,vec3(.02,.58,.66),smoothstep(.18,.45,x));' +
    'c=mix(c,vec3(.05,.22,1.),smoothstep(.40,.68,x));c=mix(c,vec3(.46,.10,.85),smoothstep(.65,.92,x));c=mix(c,vec3(.85,.08,.36),smoothstep(.92,1.3,x));' +
    'float e=smoothstep(0.,.5,x);return mix(c,vec3(dot(c,vec3(.25,.6,.15))),.3*e)*(1.-.6*e)*(1.5*exp(-3.*pow(s,1.7))+.9*exp(-14.*s*s));}' +
    'float across(vec2 a){return a.y+.09*sin(a.x*2.1+t)+.035*sin(a.x*4.3-t*.7);}' +   /* how far from the middle of the light, a band that bends a little */
    'void main(){float u=min(px.y,px.x*.631);vec2 f=v*px,p=f/u,L=l*px/u,to=L-p,dir=to/(length(to)+.25);' +
    'vec3 g=texture2D(grain,f/512.).xyz,c=texture2D(cut,vec2(0.,1.)+vec2(1.,-1.)*(f-at)/side).xyz;vec2 k=g.xy*2.-1.,n=c.xy*2.-1.004;' +
    /* one lamp lights both metals. The card is matt: there it is a wide, soft band, clean lime only close to the lamp and much darker farther off, so the mirror is what shines. Dark where
       the words are, on the left and at the foot: the lamp gets farther there, so on its way into black it still goes through the rainbow */
    'vec2 z=mix(w.x+vec2(-.22,.15),w.y+vec2(-.12,.12),smoothstep(w.z-.2,w.z+.08,p.y));float h=smoothstep(z.x,z.y,v.x),j=smoothstep(.4,.8,p.y),near=exp(-5.*dot(to,to));' +
    'mat2 R=mat2(way.x,way.y,-way.y,way.x);vec2 a=R*(p-L+k*.012);' +
    'vec3 lit=light(.3-.16*near+length(vec2(a.x*.7,across(a)*2.5))+.2*(1.-h)+.1*j)*(.5+.35*near)*mix(.15,1.,h)*(1.-.9*j);' +
    'vec3 bare=vec3(1.,1.,.96)*(.009+.02*exp(-1.9*dot(to,to)));' +   /* the black metal itself */
    'vec3 o=(bare+lit)*max(1.+dot(k,dir)*.3+dot(n,dir)*3.,.3)+lit*smoothstep(.985,1.,g.z)*smoothstep(.1,.7,dot(k,dir));' +   /* a few grains flash */
    /* the symbol is a mirror: no grain and no rainbow, the same lamp seen sharp. Its streak is the middle line of the light on the card, bend for bend, with edges only a little soft; the rest
       of the mirror is dark, a shade lighter beside the streak */
    'float m=across(R*(p-L+n*.02)),hot=exp(-2200.*m*m);' +
    'vec3 mir=vec3(.007,.0075,.008)+vec3(.026,.028,.030)*exp(-5.*abs(m))+mix(brand,vec3(1.,1.,.62),.5*hot)*(1.45+.9*hot)*(1.-smoothstep(.031,.055,abs(m)));' +
    'o=mix(o,mir,smoothstep(.5,1.,c.z));' +
    /* the rim: one CSS px, bright where it faces the lamp */
    'vec2 y=f-px*.5,q=abs(y)-px*.5+rad;float edge=length(max(q,0.))+min(max(q.x,q.y),0.)-rad,face=.5+.5*dot(y/(length(y)+1.),dir);' +
    'o=mix(o,vec3(.022)+lit*.9*face*face+.1*exp(1.-sqrt(1.+6.*dot(to,to))),smoothstep(-d-.6,-d+.4,edge));' +
    'gl_FragColor=vec4(pow(1.-exp(-1.15*o),vec3(.4545)),1.);}';

  function rgb(css) {   /* a token's colour, as the page has it → light, 0–1 */
    var s = document.createElement('span'); s.style.color = css; document.body.appendChild(s);
    var m = getComputedStyle(s).color.match(/[\d.]+/g) || [0, 0, 0]; s.remove(); return [0, 1, 2].map(function (i) { return Math.pow(m[i] / 255, 2.2); });
  }
  function start(cv, box, mark) {
    var gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) return null;
    function program(fs, names) {
      var pr = gl.createProgram(), u = { pr: pr };
      [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); gl.attachShader(pr, o); });
      gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
      gl.useProgram(pr); names.forEach(function (k) { u[k] = gl.getUniformLocation(pr, k); }); return u;
    }
    function texture(unit, wrap, filter) {
      gl.activeTexture(gl.TEXTURE0 + unit); var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
      [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]].forEach(function (o) { gl.texParameteri(gl.TEXTURE_2D, o[0], o[1]); }); return x;
    }
    var H = MT.HOLO, N = 512, G = program(GRAIN, ['s', 'n']), C = program(CUT, ['file', 'e']), M = program(METAL, ['px', 'at', 'l', 'way', 'd', 'side', 'rad', 't', 'w', 'brand', 'grain', 'cut']); if (!G || !C || !M) return null;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    var grain = texture(0, gl.REPEAT, gl.NEAREST), cut = texture(1, gl.CLAMP_TO_EDGE, gl.LINEAR), file = texture(2, gl.CLAMP_TO_EDGE, gl.LINEAR), fb = gl.createFramebuffer(), img = null, was = '', words = [].slice.call(box.children, 1);
    function into(unit, tex, side, pr) {   /* a map, drawn into its texture */
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, side, side, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.viewport(0, 0, side, side); gl.useProgram(pr);
    }
    function done() { gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    gl.useProgram(M.pr); gl.uniform3fv(M.brand, rgb('var(--bg-brand)')); gl.uniform1i(M.grain, 0); gl.uniform1i(M.cut, 1); gl.useProgram(C.pr); gl.uniform1i(C.file, 2);
    var raf = 0, wait = 0, seen = false, last = 0, n = 0, clock = 0, light = H.REST.slice(), to = null, rect = null, lost = false, turn = null, held = null, down = null, late = 1, felt = 0, feels = false, drawn = '';
    /* One pixel of the picture is one of the screen's, or the grain would blur: the picture is cut to whole pixels, not stretched (the glow's own box hides what is over).
       The symbol stands in the top right corner, as far in as the words and as high as the logo's letters (0.22rem), and is as big as the words leave room for: 0.5rem clear of
       each, beside it or above it; none under 3rem. In its own file it reaches from 42 to 213.5 across and from 31.8 to 247.3 down */
    function size() {
      var css = getComputedStyle(box), rem = parseFloat(getComputedStyle(document.documentElement).fontSize), w = box.offsetWidth, hh = box.offsetHeight, d = Math.min(window.devicePixelRatio || 1, 4);
      var right = w - parseFloat(css.paddingRight), top = parseFloat(css.paddingTop) + 0.22 * rem, gap = 0.5 * rem;
      var big = img ? Math.min.apply(null, words.map(function (o) { return Math.max(right - o.offsetLeft - o.offsetWidth - gap, (o.offsetTop - gap - top) / 1.257); })) : 0; if (big < 3 * rem) big = 0;
      var key = [w, hh, d, big].join(); if (lost || !w || !hh || key === was) return; was = key;
      cv.width = Math.ceil(w * d); cv.height = Math.ceil(hh * d); cv.style.width = cv.width / d + 'px'; cv.style.height = cv.height / d + 'px';
      into(0, grain, N, G.pr); gl.uniform1f(G.s, Math.max(d * 0.2, 0.4)); gl.uniform1f(G.n, N); done();
      var k = big * d / 171.5, side = Math.max(1, Math.round(256 * k)), pic = document.createElement('canvas'); pic.width = pic.height = side;
      if (big) pic.getContext('2d').drawImage(img, 0, 0, side, side);
      gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
      into(1, cut, side, C.pr); gl.uniform1f(C.e, d * 0.55 / side); done();
      gl.useProgram(M.pr); gl.uniform2f(M.px, cv.width, cv.height); gl.uniform1f(M.d, d); gl.uniform1f(M.side, side); gl.uniform1f(M.rad, parseFloat(css.borderTopLeftRadius) * d);
      var a = words[0], b = words[1] || a, ends = function (o) { return (o.offsetLeft + o.offsetWidth) / w; }; if (a) gl.uniform3f(M.w, ends(a), ends(b), b.offsetTop / Math.min(hh, w * 0.631));
      gl.uniform2f(M.at, Math.round(right * d - 213.5 * k), Math.round(top * d - 31.8 * k)); draw();
    }
    /* light: where its lamp is on the card (0–1 across, 0–1 down), the way it runs (degrees), how it bends */
    function draw() {
      if (!was) return; drawn = light.map(function (v) { return v.toFixed(4); }).join(); var q = light[2] * Math.PI / 180;
      gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(M.pr); gl.uniform2f(M.l, light[0], light[1]); gl.uniform2f(M.way, Math.cos(q), Math.sin(q)); gl.uniform1f(M.t, light[3]); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    /* The phone in the hand moves the light, never the card (owner, 2026-12-28). The light rests in its place for the way the phone is held when the card opens, each time anew (owner, 2026-12-28:
       most people hold it upright and leaning back, not flat). Turned from there the light goes with it, to the side that comes nearer, and keeps its own way in the room, as a lamp's picture does
       on anything that shines; turned back, it is where it was. A phone that keeps still has a still light. turn: how far the phone is from the way it was held, in degrees, about its short side,
       its long side and like a wheel. The gyroscope tells a turn at once. Gravity (down, against held: down as the card opened) keeps the sum right, and tells it alone on the many low-cost
       phones without a gyroscope; it can't tell a turn about the upright, so that one is slowly forgotten. Neither, or not allowed: the light drifts. They are listened to only while the card is
       seen; nothing is kept or sent */
    function motion(e) {
      var r = e.rotationRate, g = e.accelerationIncludingGravity, s = felt ? Math.min((e.timeStamp - felt) / 1000, 0.1) : 0, gyro = !!r && typeof r.alpha === 'number' && typeof r.beta === 'number';
      var size = g && typeof g.x === 'number' ? Math.hypot(g.x, g.y, g.z) : 0, off = null; felt = e.timeStamp; if (!gyro && !size) return;
      if (size) {
        var a = [g.x, g.y, g.z].map(function (v, i) { return down ? down[i] + (v / size - down[i]) * (1 - Math.exp(-s / H.STEADY)) : v / size; }), m = Math.hypot(a[0], a[1], a[2]) || 1, b;
        down = a.map(function (v) { return v / m; }); b = held = held || down;
        off = [down[1] * b[2] - down[2] * b[1], down[2] * b[0] - down[0] * b[2], down[0] * b[1] - down[1] * b[0]];   /* the turn from held to down: its axis, as long as the angle's sine … */
        var sine = Math.hypot(off[0], off[1], off[2]), deg = Math.atan2(sine, down[0] * b[0] + down[1] * b[1] + down[2] * b[2]) * 180 / Math.PI;
        off = off.map(function (v) { return sine ? v / sine * deg : 0; });   /* … and in degrees */
      }
      if (!gyro) { turn = [off[0], off[1] * held[2] - off[2] * held[1], 0]; return; }
      turn = [r.alpha, r.beta, r.gamma || 0].map(function (v, i) { return (turn ? turn[i] : 0) + v * s; });
      var up = off ? turn[0] * down[0] + turn[1] * down[1] + turn[2] * down[2] : 0, right = 1 - Math.exp(-s / H.TRUST), fade = Math.exp(-s / H.LEVEL);
      turn = turn.map(function (v, i) { return off ? (v - up * down[i]) * (1 - right) + off[i] * right + up * down[i] * fade : v * fade; });
    }
    function feel(on) { if (on === feels) return; feels = on; felt = 0; late = 1; turn = held = down = null; window[on ? 'addEventListener' : 'removeEventListener']('devicemotion', motion); }
    /* how far the light goes for a turn: ever less, never out of an oval around its place, so it stays on the symbol and off the words */
    function reach(x, y) { var r = H.REACH, m = Math.hypot(x / r[x < 0 ? 0 : 1], y / r[y < 0 ? 2 : 3]), k = m ? Math.tanh(m) / m : 1; return [x * k, y * k]; }
    /* another page over this one takes its taps away (CS.Pages, CS.TabViews): then look again now and then, without drawing */
    function covered() { return document.hidden || getComputedStyle(box).pointerEvents === 'none' || getComputedStyle(box).visibility === 'hidden'; }
    function tick(now) {
      raf = 0; if (!seen || lost) { feel(false); return; }
      if (n++ % 30 === 0 && covered()) { n = 0; feel(false); wait = setTimeout(go, H.LOOK * 1000); return; }
      feel(true);
      var dt = (now - last) / 1000;
      if (dt >= 1 / H.FPS - 0.004) {
        last = now; dt = Math.min(dt, 0.1);
        var goal, lag;
        if (turn) {
          late *= Math.exp(-dt / H.BACK); lag = H.FEEL + (H.BACK - H.FEEL) * late;
          var far = reach(-turn[1] * H.TILT, -turn[0] * H.TILT); goal = [H.REST[0] + far[0] * 0.631, H.REST[1] + far[1], H.REST[2] - H.LEAN * Math.tanh(turn[2] / H.LEAN), H.REST[3]];
        } else { clock += dt * H.DRIFT; lag = H.BACK; goal = H.REST.map(function (v, i) { return v + H.SWAY[i] * Math.sin(clock * [0.8, 0.55, 0.35, 0.7][i]); }); }
        if (to) { goal = [to[0], to[1], H.REST[2], H.REST[3]]; lag = H.FOLLOW; }
        light = light.map(function (v, i) { return v + (goal[i] - v) * (1 - Math.exp(-dt / lag)); });
        if (drawn !== light.map(function (v) { return v.toFixed(4); }).join()) draw();
      }
      raf = requestAnimationFrame(tick);
    }
    function go() { wait = 0; if (!raf && seen && !lost) raf = requestAnimationFrame(tick); }
    function show() { size(); if (!lost) cv.dataset.on = ''; }
    if (mark) { var f = new Image(); f.onload = function () { img = f; show(); }; f.onerror = show; f.src = CS.asset('brand/pococash-symbol-white.svg'); } else show();
    var ro = window.ResizeObserver ? new ResizeObserver(size) : null; if (ro) [box].concat(words).forEach(function (el) { ro.observe(el); });
    function gone() { lost = true; delete cv.dataset.on; }
    cv.addEventListener('webglcontextlost', gone);
    /* gone from the page: its memory back at once, a browser keeps only a few of these */
    function end() { lost = true; if (ro) ro.disconnect(); var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    if (CS.reduce) return end;
    var io = new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen && !wait) go(); }); io.observe(box);
    function point(e) { if (!rect || e.type !== 'pointermove') rect = box.getBoundingClientRect(); to = [(e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height]; }
    function leave() { to = rect = null; late = 1; }   /* back in H.BACK, not in one go */
    /* Safari on an iPhone tells its turns only after the person said yes, and only a tap may ask: the first one on the card. A yes from before counts at once. In the real app the native side
       says yes for them, no question (API.md, Native bridge) */
    var DM = window.DeviceMotionEvent, ask = DM && DM.requestPermission ? function () { DM.requestPermission().then(function () { feel(false); }, function () {}); } : null;
    if (ask) { ask(); box.addEventListener('click', ask, { once: true }); }
    var on = { pointerenter: point, pointerdown: point, pointermove: point, pointerleave: leave, pointercancel: leave };
    Object.keys(on).forEach(function (k) { box.addEventListener(k, on[k], { passive: true }); });
    return function () { seen = false; feel(false); cancelAnimationFrame(raf); clearTimeout(wait); io.disconnect(); end(); if (ask) box.removeEventListener('click', ask); Object.keys(on).forEach(function (k) { box.removeEventListener(k, on[k]); }); };
  }
  /* HoloGlow: the lit metal, behind the content of a black surface that is position: relative with its own radius and padding · mark (the app's symbol cut into its
     top right corner) */
  CS.HoloGlow = function HoloGlow(p) {
    var cv = R.useRef(null);
    /* once a card comes near the screen: most people never scroll to it */
    R.useEffect(function () {
      var box = cv.current.parentNode.parentNode, stop = null;
      var io = new IntersectionObserver(function (e) { if (!e[e.length - 1].isIntersecting) return; io.disconnect(); stop = start(cv.current, box, p.mark); }, { rootMargin: '200px' });
      io.observe(box); return function () { io.disconnect(); if (stop) stop(); };
    }, []);
    return h('span', { className: 'cs-holo', 'aria-hidden': true }, h('canvas', { ref: cv, className: 'cs-holo__light' }));
  };
  /* LicenceCard (Home for new and logged-out people): the licence as a bank card, the same in Light and Dark · title · company · main [label, number] · side [label, number] · onClick */
  CS.LicenceCard = function LicenceCard(p) {
    var pair = function (r) { return h('span', { className: 'cs-licence__pair' }, h(T, { t: 'paragraph-xsmall', className: 'cs-licence__soft' }, r[0]), h(T, { t: 'label-xsmall', className: 'cs-licence__no' }, r[1])); };
    return h(p.onClick ? CS.m.button : 'div', Object.assign({ className: CS.cx('cs-licence', p.className) }, p.onClick ? Object.assign({ type: 'button', onClick: p.onClick }, CS.press()) : {}),
      h(CS.HoloGlow, { mark: true }),
      h(CS.BrandLogo, { className: 'cs-licence__logo', h: 'var(--space-900)' }),
      h('span', { className: 'cs-licence__title' }, h(T, { t: 'label-large' }, p.title), p.onClick ? h(CS.Icon, { name: 'chevron-right', size: 16, className: 'cs-licence__soft' }) : null),
      h(T, { t: 'paragraph-small', className: 'cs-licence__soft' }, p.company),
      h('span', { className: 'cs-licence__foot' }, pair(p.main), pair(p.side)));
  };
})();
