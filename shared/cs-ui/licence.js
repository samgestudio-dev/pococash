/* @handoff reference (behaviour) · the licence's numbers come from the page (data.js; API M2) */
/* PocoCash UI — LicenceCard (owner, 2026-12-28: like a bank card, black, with a glow in the brand's lime whose edges split into the rainbow; its grain fine, and one that answers
   to the light like a normal map, never a picture laid on top; the app's own logo; the big symbol a mirror, one piece, without the rainbow; one lamp for both: the streak in the mirror runs
   along the light on the card; the card stays still and the light follows the phone's gyroscope).
   The metal (HoloGlow) is WebGL, lit by one lamp at the top right. The card is matt: fine blasted grain, each grain leaning its own way, so they light up one after the other as the lamp
   goes by. The app's symbol is cut into it and polished: there the same light is one sharp streak. Where the words are the metal stays black.
   Which way everything leans is in two maps, made once on the phone's own graphics chip. It has to run on the cheapest phones (owner, 2026-12-28): the light is worked out small and laid on
   the metal (3 and 4 below), 30 pictures a second at most, none while the light stands still, and nothing at all runs while nobody can see the card: out of view, something over it, the app
   not in front. The light follows the phone as it is turned from the way it was held when the card opened, or drifts by itself where the phone can't
   tell; a finger or the mouse never moves it, the card answers only a tap (owner, 2026-12-29). Reduced motion: one still picture. No WebGL: a still CSS glow. Every time is MT.HOLO.
   One exception, off unless asked for: hover, for the website (owner, 2026-12-29), where no sheet lies under the card. There the mouse turns the card itself (hold, below). */
(function () {
  'use strict';
  var R = window.React, M = window.Motion, CS = window.CS, h = CS.h, T = CS.Text, MT = CS.MT;

  var FINE = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  var VERT = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';   /* v: 0–1 across and down */

  /* 1 · the grain, once: red and green = which way a grain leans, blue = the few that flash. Noise with its coarse part taken out, so it is even and fine. s: a grain's size in the screen's pixels */
  var GRAIN = FINE + 'uniform float s,n;' +
    'vec3 chance(vec2 p){p=mod(p,n);vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}' +
    'void main(){vec2 p=floor(gl_FragCoord.xy);vec3 near=vec3(0.),wide=vec3(0.);float a=0.,b=0.;' +
    'for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 o=vec2(float(i),float(j));vec3 k=chance(p+o)-.5;float d=dot(o,o)/(2.*s*s),x=exp(-d),y=exp(-d*.25);near+=k*x;a+=x*x;wide+=k*y;b+=y;}' +
    'gl_FragColor=vec4(clamp((near/sqrt(a)-wide/b*1.2).xy*.9+.5,0.,1.),smoothstep(.985,1.,chance(p+91.).z),1.);}';

  /* 2 · the symbol, once: its file (the brand's) → which way its edges lean, outwards; blue = polished here */
  var CUT = FINE + 'varying vec2 v;uniform sampler2D file;uniform float e;' +
    'float on(vec2 p){return texture2D(file,p).a;}' +
    'void main(){vec2 rim=vec2(on(v+vec2(e,0.))-on(v-vec2(e,0.)),on(v+vec2(0.,e))-on(v-vec2(0.,e)));gl_FragColor=vec4(clamp(rim*.4+.5,0.,1.),on(v),1.);}';

  /* 3 and 4 are the picture. A light is soft: it has nothing finer than a few pixels. So it is worked out small (3), as the eye sees it, and laid on the metal, which has all the detail (4): that
     costs a third of working it out for every pixel, and looks the same.
     px: the card's size in the screen's pixels · l: the lamp, 0–1 across and down · way: the way its light runs · t: how it bends. Lengths are measured in a bank card's height, so a taller
     card (big text) doesn't get more light. eye: light → what the screen shows; back: the other way round */
  var EYE = 'vec3 eye(vec3 o){return pow(1.-exp(-1.15*o),vec3(.4545));}vec3 back(vec3 c){return -log(1.-pow(min(c,.995),vec3(2.2)))/1.15;}';
  var ACROSS = 'float across(vec2 a){return a.y+.09*sin(a.x*2.1+t)+.035*sin(a.x*4.3-t*.7);}';   /* how far from the middle of the light, a band that bends a little */

  /* 3 · the light on the matt card, one point for every CELL px · w: where the words in the top left corner end, where those under them end and how far down these start · alpha: how much of what
     is seen is the lamp's */
  var CELL = 2.5, LIGHT = FINE + 'varying vec2 v;uniform vec2 px,l,way;uniform float t;uniform vec3 brand,w;' + EYE + ACROSS +
    /* the light by how far from its heart: pale, the brand's colour, and only where it fades the rainbow, weaker and paler, into black */
    'vec3 light(float s){float x=(s-.4)*1.667;' +
    'vec3 c=mix(vec3(1.,1.,.62),brand,smoothstep(0.,.25,s));c=mix(c,vec3(.10,.80,.24),smoothstep(0.,.25,x));c=mix(c,vec3(.02,.58,.66),smoothstep(.18,.45,x));' +
    'c=mix(c,vec3(.05,.22,1.),smoothstep(.40,.68,x));c=mix(c,vec3(.46,.10,.85),smoothstep(.65,.92,x));c=mix(c,vec3(.85,.08,.36),smoothstep(.92,1.3,x));' +
    'float e=smoothstep(0.,.5,x);return mix(c,vec3(dot(c,vec3(.25,.6,.15))),.3*e)*(1.-.6*e)*(1.5*exp(-3.*pow(s,1.7))+.9*exp(-14.*s*s));}' +
    'void main(){float u=min(px.y,px.x*.631);vec2 p=v*px/u,to=l*px/u-p;float q=dot(to,to);' +
    /* one lamp lights both metals. The card is matt: there it is a wide, soft band, clean lime only close to the lamp and much darker farther off, so the mirror is what shines. Dark where
       the words are, on the left and at the foot: the lamp gets farther there, so on its way into black it still goes through the rainbow */
    'vec2 z=mix(w.x+vec2(-.22,.15),w.y+vec2(-.12,.12),smoothstep(w.z-.2,w.z+.08,p.y)),a=mat2(way.x,way.y,-way.y,way.x)*-to;float h=smoothstep(z.x,z.y,v.x),j=smoothstep(.4,.8,p.y),near=exp(-5.*q);' +
    'vec3 lit=light(.3-.16*near+length(vec2(a.x*.7,across(a)*2.5))+.2*(1.-h)+.1*j)*(.5+.35*near)*mix(.15,1.,h)*(1.-.9*j);' +
    'float bare=.009+.02*exp(-1.9*q),b=dot(lit,vec3(.3,.6,.1));' +   /* bare: the black metal itself */
    'gl_FragColor=vec4(eye(lit+vec3(1.,1.,.96)*bare),b/(b+bare));}';

  /* 4 · the metal, every pixel · at, side: the symbol's place, in the screen's pixels · d: those in one CSS px · rad: the corners · HI: numbers that must be exact, the rest may be rough, which
     a phone does twice as fast */
  var METAL = '#ifdef GL_FRAGMENT_PRECISION_HIGH\n#define HI highp\n#else\n#define HI mediump\n#endif\nprecision mediump float;' +
    'varying HI vec2 v;uniform HI vec2 px,at,l,way;uniform HI float side,d,rad,t;uniform sampler2D grain,cut,lamp,streak;' + EYE + ACROSS.replace(/(float|vec2) /g, 'HI $1 ') +
    /* the symbol is a mirror: no grain and no rainbow, the same lamp seen sharp. Its streak is the middle line of the light on the card, bend for bend, with edges only a little soft; the rest
       of the mirror is dark, a shade lighter beside the streak. All that by how far from the middle is worked out once (streak) */
    'vec3 mirror(HI vec2 p){return texture2D(streak,vec2(sqrt(abs(across(mat2(way.x,way.y,-way.y,way.x)*p)))*.8,.5)).rgb;}' +
    'void main(){HI vec2 f=v*px;HI float u=min(px.y,px.x*.631);HI vec2 to=(l*px-f)/u,y=f-px*.5,q=abs(y)-px*.5+rad;vec2 dir=to/(length(to)+.25);' +
    'vec3 g=texture2D(grain,f/256.).xyz,c=texture2D(cut,vec2(0.,1.)+vec2(1.,-1.)*(f-at)/side).xyz;vec2 k=g.xy*2.-1.,n=c.xy*2.-1.004;' +
    'vec4 s=texture2D(lamp,vec2(0.,1.)+vec2(1.,-1.)*(v+k*(.012*u/px)));' +   /* a grain that leans sees the light a little beside it */
    'float kd=dot(k,dir),more=kd*.3+s.a*g.z*clamp(kd*1.67-.17,0.,1.),lean=abs(n.x)+abs(n.y);' +   /* more: what its lean and a flash make of the light */
    'vec3 o=s.rgb*(1.+.4545*more*(1.-.8*s.rgb*s.rgb*s.rgb));' +   /* eye(back(s)*(1.+more)), near enough and far cheaper */
    'if(c.z>.99&&lean<.03)o=mirror(-to);' +
    'else if(lean+c.z>.03||max(q.x,q.y)>rad-3.*d||min(q.x,q.y)>0.){' +   /* the symbol's edges and the card's rim: the whole sum */
    'vec3 e=back(s.rgb),x=mix(e*max(1.+more+dot(n,dir)*3.,.3),back(mirror(n*.02-to)),smoothstep(.5,1.,c.z));' +
    /* the rim: one CSS px, bright where it faces the lamp */
    'HI float edge=length(max(q,0.))+min(max(q.x,q.y),0.)-rad;float face=.5+.5*dot(y/(length(y)+1.),dir);' +
    'o=eye(mix(x,vec3(.022)+e*s.a*.9*face*face+.1*exp(1.-sqrt(1.+6.*dot(to,to))),smoothstep(-d-.6,-d+.4,edge)));}' +
    'gl_FragColor=vec4(o,1.);}';

  function rgb(css) {   /* a token's colour, as the page has it → light, 0–1 */
    var s = document.createElement('span'); s.style.color = css; document.body.appendChild(s);
    var m = getComputedStyle(s).color.match(/[\d.]+/g) || [0, 0, 0]; s.remove(); return [0, 1, 2].map(function (i) { return Math.pow(m[i] / 255, 2.2); });
  }
  /* hover: the mouse has the card in its hand. The side under it comes nearer, on the spring of everything that slides, and the light goes to that side by the rule it follows for a phone (goal,
     below): hand.turn is the card's turn, as a phone would tell it. What listens is the flat place the card lies in, so the card never turns away from under the mouse. A finger doesn't take it: it scrolls */
  function hold(box) {
    var H = MT.HOLO, S = MT.spring('noWobble'), place = box.parentNode, rect = null, hand = { turn: null, moved: null };
    var at = [0, 0, 0].map(function () { return M.springValue(0, S); });   /* degrees about the short side and the long side, and how far it is lifted, 0–1 */
    function pose() {
      var x = at[0].get(), y = at[1].get(), up = at[2].get(), rest = !rect && !at.some(function (v) { return v.isAnimating(); });
      box.style.transform = rest ? '' : 'perspective(' + H.HAND_FAR + 'rem) translateZ(' + up * H.HAND_LIFT + 'rem) rotateX(' + x + 'deg) rotateY(' + y + 'deg)';
      hand.turn = rest ? null : [-x * H.HAND_LIGHT, y * H.HAND_LIGHT, 0]; if (hand.moved) hand.moved();
    }
    function next() { M.frame.render(pose); }
    function to(x, y, up) { [x, y, up].forEach(function (v, i) { at[i].set(v); }); }
    /* measured once, when the mouse comes, on the page and not on the screen: a scroll changes nothing */
    function take(e) {
      if (e.pointerType === 'touch') return;
      if (!rect) { var r = place.getBoundingClientRect(); rect = [r.left + window.scrollX, r.top + window.scrollY, r.width, r.height]; }
      var side = function (v) { return Math.max(-1, Math.min(1, v * 2 - 1)); };
      to(side((e.pageY - rect[1]) / rect[3]) * H.HAND[0], -side((e.pageX - rect[0]) / rect[2]) * H.HAND[1], 1);
    }
    function leave() { if (rect) { rect = null; to(0, 0, 0); } }
    var on = { pointerenter: take, pointermove: take, pointerleave: leave, pointercancel: leave };
    at.forEach(function (v) { v.on('change', next); v.on('animationComplete', next); });
    Object.keys(on).forEach(function (k) { place.addEventListener(k, on[k], { passive: true }); });
    hand.stop = function () { Object.keys(on).forEach(function (k) { place.removeEventListener(k, on[k]); }); at.forEach(function (v) { v.destroy(); }); M.cancelFrame(pose); };
    return hand;
  }
  function start(cv, box, mark, hand) {
    var gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) return null;
    var H = MT.HOLO, N = 256, all = [], beside = gl.getExtension('KHR_parallel_shader_compile');
    function program(fs, names) {
      var pr = gl.createProgram();
      [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); gl.attachShader(pr, o); });
      gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); var u = { pr: pr, names: names }; all.push(u); return u;
    }
    function texture(unit, wrap, filter) {
      gl.activeTexture(gl.TEXTURE0 + unit); var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
      [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]].forEach(function (o) { gl.texParameteri(gl.TEXTURE_2D, o[0], o[1]); }); return x;
    }
    var G = program(GRAIN, ['s', 'n']), C = program(CUT, ['file', 'e']), W = program(LIGHT, ['px', 'l', 'way', 't', 'w', 'brand']), M = program(METAL, ['px', 'at', 'l', 'way', 'd', 'side', 'rad', 't', 'grain', 'cut', 'lamp', 'streak']);
    var grain = texture(0, gl.REPEAT, gl.NEAREST), cut = texture(1, gl.CLAMP_TO_EDGE, gl.LINEAR), file = texture(2, gl.CLAMP_TO_EDGE, gl.LINEAR), lamp = texture(3, gl.CLAMP_TO_EDGE, gl.LINEAR), fb = gl.createFramebuffer();
    var img = null, was = '', words = [].slice.call(box.children, 1), lost = false, small = [1, 1];
    /* the streak in the mirror, as the eye sees it, by how far from its middle (0 to 1.5, finer towards 0): a pale heart in the brand's colour, and the dark mirror beside it */
    function streak(brand) {
      var d = new Uint8Array(1024);
      for (var i = 0; i < 1024; i++) {
        var c = i % 4, m = Math.pow(((i >> 2) + 0.5) / 256 / 0.8, 2), hot = Math.exp(-2200 * m * m), e = Math.min(Math.max((m - 0.031) / 0.024, 0), 1);
        d[i] = c === 3 ? 255 : Math.round(255 * Math.pow(1 - Math.exp(-1.15 * ([0.007, 0.0075, 0.008][c] + [0.026, 0.028, 0.030][c] * Math.exp(-5 * m) +
          (brand[c] + ([1, 1, 0.62][c] - brand[c]) * 0.5 * hot) * (1.45 + 0.9 * hot) * (1 - e * e * (3 - 2 * e)))), 0.4545));
      }
      texture(4, gl.CLAMP_TO_EDGE, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
    }
    function into(unit, tex, ww, hh, pr) {   /* a map, drawn into its texture */
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, ww, hh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.viewport(0, 0, ww, hh); gl.useProgram(pr);
    }
    function paint() { gl.drawArrays(gl.TRIANGLES, 0, 3); }
    var raf = 0, pace = 0, timer = 0, seen = false, live = false, last = 0, clock = 0, light = H.REST.slice(), drawn = [], turn = null, held = null, down = null, late = 1, felt = 0, since = 0, away = 0;
    /* One pixel of the picture is one of the screen's, or the grain would blur: the picture is cut to whole pixels, not stretched (the glow's own box hides what is over).
       The symbol stands in the top right corner, as far in as the words and as high as the logo's letters (0.22rem), and is as big as the words leave room for: 0.5rem clear of
       each, beside it or above it; none under 3rem. In its own file it reaches from 42 to 213.5 across and from 31.8 to 247.3 down */
    function size() {
      var css = getComputedStyle(box), rem = parseFloat(getComputedStyle(document.documentElement).fontSize), w = box.offsetWidth, hh = box.offsetHeight, d = Math.min(window.devicePixelRatio || 1, 4);
      var right = w - parseFloat(css.paddingRight), top = parseFloat(css.paddingTop) + 0.22 * rem, gap = 0.5 * rem;
      var big = img ? Math.min.apply(null, words.map(function (o) { return Math.max(right - o.offsetLeft - o.offsetWidth - gap, (o.offsetTop - gap - top) / 1.257); })) : 0; if (big < 3 * rem) big = 0;
      var key = [w, hh, d, big].join(); if (lost || !w || !hh || key === was) return; was = key;
      cv.width = Math.ceil(w * d); cv.height = Math.ceil(hh * d); cv.style.width = cv.width / d + 'px'; cv.style.height = cv.height / d + 'px';
      into(0, grain, N, N, G.pr); gl.uniform1f(G.s, Math.max(d * 0.2, 0.4)); gl.uniform1f(G.n, N); paint();
      var k = big * d / 171.5, side = Math.max(1, Math.round(256 * k)), pic = document.createElement('canvas'); pic.width = pic.height = side;
      if (big) pic.getContext('2d').drawImage(img, 0, 0, side, side);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, file); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
      into(1, cut, side, side, C.pr); gl.uniform1f(C.e, d * 0.55 / side); paint();
      small = [Math.ceil(w / CELL), Math.ceil(hh / CELL)]; into(3, lamp, small[0], small[1], W.pr); gl.uniform2f(W.px, cv.width, cv.height);
      var a = words[0], b = words[1] || a, ends = function (o) { return (o.offsetLeft + o.offsetWidth) / w; }; if (a) gl.uniform3f(W.w, ends(a), ends(b), b.offsetTop / Math.min(hh, w * 0.631));
      gl.useProgram(M.pr); gl.uniform2f(M.px, cv.width, cv.height); gl.uniform1f(M.d, d); gl.uniform1f(M.side, side); gl.uniform1f(M.rad, parseFloat(css.borderTopLeftRadius) * d);
      gl.uniform2f(M.at, Math.round(right * d - 213.5 * k), Math.round(top * d - 31.8 * k)); draw();
    }
    /* light: where its lamp is on the card (0–1 across, 0–1 down), the way it runs (degrees), how it bends. First small (fb holds the lamp's map since size), then the metal */
    function draw() {
      if (!was) return; drawn = light; var q = light[2] * Math.PI / 180;
      [[W, fb, small[0], small[1]], [M, null, cv.width, cv.height]].forEach(function (x) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, x[1]); gl.viewport(0, 0, x[2], x[3]); gl.useProgram(x[0].pr);
        gl.uniform2f(x[0].l, light[0], light[1]); gl.uniform2f(x[0].way, Math.cos(q), Math.sin(q)); gl.uniform1f(x[0].t, light[3]); paint();
      });
    }
    /* The phone in the hand moves the light, never the card (owner, 2026-12-28). The light rests in its place for the way the phone is held when the card opens, each time anew (owner, 2026-12-28:
       most people hold it upright and leaning back, not flat). Turned from there the light goes with it, to the side that comes nearer, and keeps its own way in the room, as a lamp's picture does
       on anything that shines; turned back, it is where it was. A phone that keeps still has a still light. Held quite another way for good (picked up from the table, somebody lies down), that is the
       new default, or the light would stay at the end of its way and answer to nothing. turn: how far the phone is from the way it was held, in degrees, about its short side,
       its long side and like a wheel. The gyroscope tells a turn at once. Gravity (down, against held: down as the card opened) keeps the sum right, and tells it alone on the many low-cost
       phones without a gyroscope; it can't tell a turn about the upright, so that one is slowly forgotten. Neither, or not allowed: the light drifts. They are listened to only while somebody
       looks; nothing is kept or sent */
    function motion(e) {
      var r = e.rotationRate, g = e.accelerationIncludingGravity, s = felt ? Math.min((e.timeStamp - felt) / 1000, 0.1) : 0, gyro = !!r && typeof r.alpha === 'number' && typeof r.beta === 'number';
      var size = g && typeof g.x === 'number' ? Math.hypot(g.x, g.y, g.z) : 0, off = null; felt = e.timeStamp; if (!gyro && !size) return; since += s;
      if (size) {
        var a = [g.x, g.y, g.z].map(function (v, i) { return down ? down[i] + (v / size - down[i]) * (1 - Math.exp(-s / H.STEADY)) : v / size; }), m = Math.hypot(a[0], a[1], a[2]) || 1, b;
        down = a.map(function (v) { return v / m; }); b = held = held && since > H.HOLD ? held : down;
        off = [down[1] * b[2] - down[2] * b[1], down[2] * b[0] - down[0] * b[2], down[0] * b[1] - down[1] * b[0]];   /* the turn from held to down: its axis, as long as the angle's sine … */
        var sine = Math.hypot(off[0], off[1], off[2]), deg = Math.atan2(sine, down[0] * b[0] + down[1] * b[1] + down[2] * b[2]) * 180 / Math.PI;
        off = off.map(function (v) { return sine ? v / sine * deg : 0; });   /* … and in degrees */
      }
      if (since <= H.HOLD) { turn = [0, 0, 0]; return; }   /* the hand that pulled the card up is still moving */
      if (gyro) {
        turn = [r.alpha, r.beta, r.gamma || 0].map(function (v, i) { return turn[i] + v * s; });
        var up = off ? turn[0] * down[0] + turn[1] * down[1] + turn[2] * down[2] : 0, right = 1 - Math.exp(-s / H.TRUST), fade = Math.exp(-s / H.LEVEL);
        turn = turn.map(function (v, i) { return off ? (v - up * down[i]) * (1 - right) + off[i] * right + up * down[i] * fade : v * fade; });
      } else turn = [off[0], off[1] * held[2] - off[2] * held[1], 0];
      away = Math.hypot(turn[0], turn[1], turn[2]) > H.FAR ? away + s : 0; if (away > H.STAY) { since = away = 0; late = 1; }
    }
    function turned(e) { motion(e); if (turn && !raf && !pace && apart(light, goal()) > 3 * H.STILL) go(); }
    function feel(on) { felt = since = away = 0; late = 1; turn = held = down = null; window.removeEventListener('devicemotion', turned); if (on) window.addEventListener('devicemotion', turned); }
    /* how far the light goes for a turn: ever less, never out of an oval around its place, so it stays on the symbol and off the words */
    function reach(x, y) { var r = H.REACH, m = Math.hypot(x / r[x < 0 ? 0 : 1], y / r[y < 0 ? 2 : 3]), k = m ? Math.tanh(m) / m : 1; return [x * k, y * k]; }
    /* where the light is going: where the mouse's hand turns the card (hover), where the phone's turn takes it, or where it drifts to */
    function goal() {
      var by = hand && hand.turn || turn;
      if (!by) return H.REST.map(function (v, i) { return v + H.SWAY[i] * Math.sin(clock * [0.8, 0.55, 0.35, 0.7][i]); });
      var far = reach(-by[1] * H.TILT, -by[0] * H.TILT); return [H.REST[0] + far[0] * 0.631, H.REST[1] + far[1], H.REST[2] - H.LEAN * Math.tanh(by[2] / H.LEAN), H.REST[3]];
    }
    function apart(a, b) { return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]) / 60, Math.abs(a[3] - b[3]) / 4); }   /* about as far as it looks, in card heights */
    /* One picture, then nothing until the next is due: the page isn't woken in between. The light is where it goes, and nothing but a turn can move it: that was the last one */
    function tick(now) {
      raf = 0; if (!live) return;
      var dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / H.FPS, lag = H.BACK, taken = hand && hand.turn; last = now;
      if (taken) { lag = H.FEEL; late = 1; } else if (turn) { late *= Math.exp(-dt / H.BACK); lag = H.FEEL + (H.BACK - H.FEEL) * late; } else clock += dt * H.DRIFT;
      var g = goal(), still = (taken || turn) && apart(light, g) < H.STILL; light = still ? g : light.map(function (v, i) { return v + (g[i] - v) * (1 - Math.exp(-dt / lag)); });
      if (!drawn.length || still || apart(light, drawn) > H.STILL) draw();
      if (still) last = 0; else if (taken) go(); else pace = setTimeout(function () { pace = 0; go(); }, 1000 / H.FPS - 7);   /* 7 ms early: it still has to wait for the screen, at 60, 90 or 120 pictures a second */
    }
    function go() { if (live && !raf && !pace) raf = requestAnimationFrame(tick); }
    /* Nobody looks at it: then nothing of this runs, no pictures and no gyroscope. In view is what the browser says (seen); whether something is over it, a page, a sheet or the tab bar, or the
       app isn't in front, is asked twice a second while it is in view: what is at the middle of what shows of the card? */
    function look() {
      var r = box.getBoundingClientRect(), el = seen && !document.hidden ? document.elementFromPoint(r.left + r.width / 2, (Math.max(r.top, 0) + Math.min(r.bottom, window.innerHeight)) / 2) : null;
      var on = !lost && !!el && box.contains(el); if (on === live) return; live = on; last = 0; drawn = []; feel(on);
      if (on) go(); else { cancelAnimationFrame(raf); clearTimeout(pace); raf = pace = 0; }
    }
    var ro = null, io = null;
    /* Safari on an iPhone tells its turns only after the person said yes, and only a tap may ask: the first one on the card. A yes from before counts at once. In the real app the native side
       says yes for them, no question (API.md, Native bridge) */
    var DM = window.DeviceMotionEvent, ask = !hand && DM && DM.requestPermission ? function () { DM.requestPermission().then(function () { if (live) feel(true); }, function () {}); } : null;
    /* everything is there: the maps, the first picture, and from now on it follows the hand. The programs are built beside the page's own work where the browser can do that, so nothing waits for them */
    function open() {
      if (lost) return; if (beside && !all.every(function (u) { return gl.getProgramParameter(u.pr, beside.COMPLETION_STATUS_KHR); })) { timer = setTimeout(open, 30); return; }
      if (!all.every(function (u) { return gl.getProgramParameter(u.pr, gl.LINK_STATUS); })) return;   /* then the still CSS glow stays */
      all.forEach(function (u) { u.names.forEach(function (k) { u[k] = gl.getUniformLocation(u.pr, k); }); });
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      var brand = rgb('var(--bg-brand)'); streak(brand); gl.useProgram(W.pr); gl.uniform3fv(W.brand, brand); gl.useProgram(C.pr); gl.uniform1i(C.file, 2);
      gl.useProgram(M.pr); ['grain', 'cut', '', 'lamp', 'streak'].forEach(function (k, i) { if (k) gl.uniform1i(M[k], i); });
      size(); cv.dataset.on = ''; if (window.ResizeObserver) { ro = new ResizeObserver(size); [box].concat(words).forEach(function (el) { ro.observe(el); }); }
      if (CS.reduce) return;
      if (hand) hand.moved = go;
      io = new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; clearTimeout(timer); timer = seen ? setInterval(look, H.LOOK * 1000) : 0; look(); }); io.observe(box);
      document.addEventListener('visibilitychange', look); if (ask) { ask(); box.addEventListener('click', ask, { once: true }); }
    }
    if (mark) { var f = new Image(); f.onload = function () { img = f; open(); }; f.onerror = open; f.src = CS.asset('brand/pococash-symbol-white.svg'); } else open();
    cv.addEventListener('webglcontextlost', function () { lost = true; delete cv.dataset.on; look(); });
    /* gone from the page: its memory back at once, a browser keeps only a few of these */
    return function () {
      lost = true; look(); clearTimeout(timer); if (ro) ro.disconnect(); if (io) io.disconnect(); document.removeEventListener('visibilitychange', look);
      if (ask) box.removeEventListener('click', ask); var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext();
    };
  }
  /* HoloGlow: the lit metal, behind the content of a black surface that is position: relative with its own radius and padding · mark (the app's symbol cut into its
     top right corner) · hover (the website's: the surface is the only child of a flat place that takes the mouse, and turns over it) */
  CS.HoloGlow = function HoloGlow(p) {
    var cv = R.useRef(null);
    /* nothing is made until the card comes into view (most people never scroll to it), and then not in the middle of the scroll that brought it */
    R.useEffect(function () {
      var box = cv.current.parentNode.parentNode, hand = p.hover && !CS.reduce ? hold(box) : null, stop = null, gone = false, idle = window.requestIdleCallback || function (f) { setTimeout(f, 100); };
      var io = new IntersectionObserver(function (e) { if (!e[e.length - 1].isIntersecting) return; io.disconnect(); idle(function () { if (!gone) stop = start(cv.current, box, p.mark, hand); }, { timeout: 400 }); });
      io.observe(box); return function () { gone = true; io.disconnect(); if (stop) stop(); if (hand) hand.stop(); };
    }, []);
    return h('span', { className: 'cs-holo', 'aria-hidden': true }, h('canvas', { ref: cv, className: 'cs-holo__light' }));
  };
  /* LicenceCard (Home for new and logged-out people): the licence as a bank card, the same in Light and Dark · title · company · main [label, number] · side [label, number] · onClick ·
     hover (off: only the website has it; the mouse turns the card and the light goes along, a finger doesn't) */
  CS.LicenceCard = function LicenceCard(p) {
    var pair = function (r) { return h('span', { className: 'cs-licence__pair' }, h(T, { t: 'paragraph-xsmall', className: 'cs-licence__soft' }, r[0]), h(T, { t: 'label-xsmall', className: 'cs-licence__no' }, r[1])); };
    var card = h(p.onClick ? CS.m.button : 'div', Object.assign({ className: CS.cx('cs-licence', p.className) }, p.onClick ? Object.assign({ type: 'button', onClick: p.onClick }, CS.press()) : {}),
      h(CS.HoloGlow, { mark: true, hover: p.hover }),
      h(CS.BrandLogo, { className: 'cs-licence__logo', h: 'var(--space-900)' }),
      h('span', { className: 'cs-licence__title' }, h(T, { t: 'label-large' }, p.title), p.onClick ? h(CS.Icon, { name: 'chevron-right', size: 16, className: 'cs-licence__soft' }) : null),
      h(T, { t: 'paragraph-small', className: 'cs-licence__soft' }, p.company),
      h('span', { className: 'cs-licence__foot' }, pair(p.main), pair(p.side)));
    return p.hover ? h('div', { className: 'cs-licenceplace' }, card) : card;
  };
})();
