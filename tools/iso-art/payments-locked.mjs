// "payments-locked" · Locked (the general "locked" state; used by "Log in to see your payments").
// A combination padlock. Its four code wheels roll to a code, the shackle is pulled and stops short: it stays locked.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { k, G, tubePieces, tubeSvg, kitScript, theme, tools, loopShell, illoStyle, APP, writeApp, runner } from "./common.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = APP ? 400 : 600, HEIGHT = APP ? 400 : 420;

const BODY = { x: -12, y: -24, w: 24, d: 48, r: 6 }, SHOE = 2.4, TOP = 44, CAP = 3;
const XF = BODY.x + BODY.w;                                       // the wheel face
const LEG = 13, SH_R = 3.4, ARC = TOP + CAP + 24, TUG = 2.6;      // shackle legs at y = ±LEG
const WIN = { y0: -18, y1: 18, z0: 14, z1: 30 }, WR = 7.6, WC = [XF - 4.2, 22];
const WHEELS = [-13.5, -4.5, 4.5, 13.5], WW = 7.6, RIBS = 16, PH = 8;
const SECRET = [2, 0, 2, 6];

const P = k.fitProjection(
  [...k.boxCorners({ ...BODY, r: 0 }, 0, TOP + CAP), [0, -LEG - SH_R, ARC + SH_R + TUG], [0, LEG + SH_R, ARC + SH_R + TUG], [XF + 4, 0, 20]],
  WIDTH, HEIGHT, { pad: APP ? 8 : 40, azimuth: 30 },
);
const { at, path, S, L, D } = tools(P);
const capTop = TOP + CAP;

function body() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BODY, 0, SHOE, P)}"/>`, `<g class="illo-lime">`];
  // a rubber shoe, the steel body with a seam near the foot and under the cap, then the cap plate
  out.push(S(k.slabOf(k.insetPlan(BODY, 1), 0, SHOE, P, 6, 0.4), { tone: "lo", className: "illo-ink" }));
  const seams = [8, TOP - 4].map((z) => k.sideSeam(BODY, z, P, 6)).join("");
  out.push(S(k.slabOf(BODY, SHOE, TOP - SHOE, P, 6, 1.2), { tone: "hi", crease: "lo", inner: L(seams, { tone: "faint" }) }));
  out.push(S(k.slabOf(k.insetPlan(BODY, 0.8), TOP, CAP, P, 6, 0.8), { tone: "hi", crease: "lo" }));
  // the two holes the shackle legs go into, each with a ring round it
  out.push(L([-LEG, LEG].map((y) => k.ring(0, y, SH_R + 0.9, capTop, P, 28)).join(""), { tone: "lo" }));
  out.push(D([[-8, -BODY.d / 2 + 7], [8, BODY.d / 2 - 7]].map(([, y]) => at([0, y, capTop])), { size: 0.45 }));
  // rivets on the wheel face, near its four corners
  out.push(D([[-20, 9], [20, 9], [-20, 37], [20, 37]].map(([y, z]) => at([XF, y, z])), { size: 0.45 }));
  // the wheel window: a recess with its back in shadow
  const win = [[XF, WIN.y0, WIN.z1], [XF, WIN.y1, WIN.z1], [XF, WIN.y1, WIN.z0], [XF, WIN.y0, WIN.z0]];
  out.push(`<path d="${path(win)}" style="fill:var(--anatomy-shade-0);stroke:var(--anatomy-lo);stroke-width:.6"/>`);
  // an index tick over each wheel, rising from the window's top edge
  out.push(L(WHEELS.map((y) => k.segment([XF, y, WIN.z1], [XF, y, WIN.z1 + 2.6], P)).join(""), { tone: "hi", free: "end" }));
  // on the short face: the override keyhole (a round and a slot) and a maker's plate with three printed rules
  const YF = BODY.y + BODY.d;
  out.push(L(k.sideRing([-4, YF, 20], 2.4, "y", P, 24), { tone: "mid" }));
  out.push(L(path([[-4.8, YF, 18.2], [-3.2, YF, 18.2], [-3.2, YF, 13], [-4.8, YF, 13]]), { tone: "mid" }));
  out.push(`<g class="illo-steel">`);
  out.push(`<path class="iso-face iso-top" d="${path([[-8, YF, 36], [8, YF, 36], [8, YF, 27], [-8, YF, 27]])}" style="stroke:var(--anatomy-lo);stroke-width:.6"/>`);
  [33.6, 31.4, 29.2].forEach((z, i) => out.push(L(k.segment([-5.6, YF, z], [5.6 - i * 2.4, YF, z], P), { tone: "lo", free: true })));
  out.push(D([at([-7, YF, 31.5]), at([7, YF, 31.5])], { size: 0.4 }));
  out.push(`</g></g>`);
  return out.join("");
}

// the wheels show through the window: clip them to the window and to the bit of each wheel that stands proud of the face
const hull = (pts) => { const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], hi = []; for (const p of s) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of s.reverse()) { while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); } return lo.slice(0, -1).concat(hi.slice(0, -1)); };
const winClip = hull([XF, XF + 4].flatMap((x) => [[x, WIN.y0, WIN.z0], [x, WIN.y1, WIN.z0], [x, WIN.y1, WIN.z1], [x, WIN.y0, WIN.z1]]).map(at));
const wheelFrame = (y) => G.frameAlong([WC[0], y - WW / 2, WC[1]], [0, 1, 0]);
const wheels = WHEELS.map((y) => S(G.disc(0, WW, WR, wheelFrame(y), P, { steps: 48 }), { tone: "hi", crease: "lo" })).join("");
const RIB_FRAMES = WHEELS.map((y) => Array.from({ length: PH }, (_, i) => k.fadedSvg(G.ribsOf(wheelFrame(y), 0, WW, WR, RIBS, P, { phase: ((Math.PI * 2) / RIBS) * (i / PH), fade: [0.12, 0.6] }), { tone: "lo" })));

// the shackle: one bent rod, drawn as depth-sorted pieces; it is clipped at the cap so its legs rise out of the holes
const ROUTE = G.fillet([[0, -LEG, TOP - 6], [0, -LEG, ARC], [0, LEG, ARC], [0, LEG, TOP - 6]], LEG - 0.5, 10);
const pieces = tubePieces(ROUTE, SH_R, P, { maxLength: 9 }).sort((a, b) => G.dot3(a.mid, G.viewOf(P)) - G.dot3(b.mid, G.viewOf(P)));
const shackle = pieces.map((piece) => tubeSvg(piece, { tone: "hi" })).join("");
const topOfCap = Math.min(...k.boxCorners({ ...BODY, r: 0 }, capTop, capTop).map((p) => at(p)[1]));
const legClip = [-LEG, LEG].map((y) => k.cylinder(0, y, SH_R + 0.6, capTop, 40, P, 40).fill).join("") + `M-1000 -1000H2000V${(topOfCap - 1).toFixed(1)}H-1000Z`;

const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "A combination padlock. Its four code wheels roll to a code; the shackle is pulled, stops short and stays locked.",
  body: [
    `<defs><clipPath id="win"><path d="M${winClip.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}Z"/></clipPath><clipPath id="legs"><path d="${legClip}"/></clipPath></defs>`,
    body(),
    `<g clip-path="url(#win)" class="illo-steel">${wheels}${WHEELS.map((_, i) => `<g data-ribs="${i}">${RIB_FRAMES[i][0]}</g>`).join("")}</g>`,
    `<g clip-path="url(#legs)"><g data-part="shackle" class="illo-steel">${shackle}</g></g>`,
  ],
});

const live = `const RIBS = ${JSON.stringify(RIB_FRAMES)}, PH = ${PH}, SECRET = ${JSON.stringify(SECRET)}, P = ${JSON.stringify(P)}, TUG = ${TUG};
const ribEls = [...document.querySelectorAll("[data-ribs]")], shackleEl = document.querySelector('[data-part="shackle"]');
// one digit is two ribs of travel: 2 * PH steps
const pos = [0, 0, 0, 0], goal = [0, 0, 0, 0];
let lift = 0, liftV = 0, clock = 0, phase = "roll";
const digits = () => pos.map((p) => ((Math.round(p / (2 * PH)) % 10) + 10) % 10);
function pick() {
  let next;
  do { next = goal.map((g, i) => g + 2 * PH * (3 + Math.floor(Math.random() * 7)) * (i % 2 ? -1 : 1)); } while (next.every((g, i) => (((Math.round(g / (2 * PH)) % 10) + 10) % 10) === SECRET[i]));
  next.forEach((g, i) => (goal[i] = g));
}
function draw() {
  pos.forEach((p, i) => { const f = ((Math.round(p) % PH) + PH) % PH; if (ribEls[i].dataset.f !== String(f)) { ribEls[i].dataset.f = f; ribEls[i].innerHTML = RIBS[i][f]; } });
  shackleEl.setAttribute("transform", translateAlong(P, [0, 0, lift]));
}
pick();
${loopShell(`
  if (still.matches) { draw(); say("code " + digits().join(" ") + " · locked"); return; }
  clock += dt;
  // roll the wheels one after another, then pull the shackle: it rises TUG and is stopped by the bolt
  pos.forEach((p, i) => { if (clock > i * 0.18) pos[i] = p + (goal[i] - p) * (1 - Math.exp(-dt / 0.22)); if (Math.abs(goal[i] - pos[i]) < 0.05) pos[i] = goal[i]; });
  const rolled = pos.every((p, i) => p === goal[i]);
  if (phase === "roll" && rolled && clock > 1.2) { phase = "pull"; clock = 0; }
  if (phase === "pull") { const want = clock < 0.32 ? TUG : 0; for (let i = 0; i < 4; i++) { liftV += ((want - lift) * 520 - liftV * 26) * dt / 4; lift += liftV * dt / 4; if (lift > TUG) { lift = TUG; liftV = 0; } if (lift < 0) { lift = 0; liftV = -liftV * 0.25; } } if (clock > 1.8) { phase = "hold"; clock = 0; } }
  if (phase === "hold" && clock > 1.4) { phase = "roll"; clock = 0; pick(); }
  draw();
  say("code " + digits().join(" ") + (phase === "pull" && clock < 0.5 ? " · pulled · stays locked" : " · locked"));
`)}
draw();`;

const body2 = k.plateHtml({
  fig: "Fig 2", title: "Locked", hint: "Plays on its own", readout: "code 0 0 0 0 · locked",
  keys: [{ mark: "lit", label: "Shackle: pulled, it stops short and stays shut" }, { mark: "raised", label: "Body, four code wheels, keyhole and maker's plate" }],
  caption: "A combination padlock. The four wheels roll to a code, the shackle is pulled and stops short: without the right code it stays locked.",
  body: illoStyle + `<div class="iso-stage" role="img" aria-label="A locked combination padlock">${svg}</div>`,
});
const out = theme === "dark" ? "lock-dark.html" : "lock.html";
const UP = [k.iso([0, 0, 1], P)[0] - k.iso([0, 0, 0], P)[0], k.iso([0, 0, 1], P)[1] - k.iso([0, 0, 0], P)[1]];
if (APP) writeApp("payments-locked", { svg, width: WIDTH, height: HEIGHT, label: "A combination padlock: its code wheels roll, the shackle is pulled and stays shut.", start: `function (root) {
      var RIBS = ${JSON.stringify(RIB_FRAMES)}, PH = ${PH}, SECRET = ${JSON.stringify(SECRET)}, UP = ${JSON.stringify(UP)}, TUG = ${TUG};
      var ribEls = [].slice.call(root.querySelectorAll("[data-ribs]")), shackle = root.querySelector('[data-part="shackle"]');
      var pos = [0, 0, 0, 0], goal = [0, 0, 0, 0], shown = [0, 0, 0, 0], lift = 0, liftV = 0, clock = 0, phase = "roll";
      function digit(g) { return ((Math.round(g / (2 * PH)) % 10) + 10) % 10; }
      function pick() { var next; do { next = goal.map(function (g, i) { return g + 2 * PH * (3 + Math.floor(Math.random() * 7)) * (i % 2 ? -1 : 1); }); } while (next.every(function (g, i) { return digit(g) === SECRET[i]; })); next.forEach(function (g, i) { goal[i] = g; }); }
      function draw() {
        pos.forEach(function (p, i) { var f = ((Math.round(p) % PH) + PH) % PH; if (shown[i] !== f) { shown[i] = f; ribEls[i].innerHTML = RIBS[i][f]; } });
        shackle.setAttribute("transform", "translate(" + (UP[0] * lift).toFixed(2) + " " + (UP[1] * lift).toFixed(2) + ")");
      }
      pick();
      ${runner}
      return run(root, function (dt) {
        clock += dt;
        pos.forEach(function (p, i) { if (clock > i * 0.18) pos[i] = p + (goal[i] - p) * (1 - Math.exp(-dt / 0.22)); if (Math.abs(goal[i] - pos[i]) < 0.05) pos[i] = goal[i]; });
        var rolled = pos.every(function (p, i) { return p === goal[i]; });
        if (phase === "roll" && rolled && clock > 1.2) { phase = "pull"; clock = 0; }
        if (phase === "pull") { var want = clock < 0.32 ? TUG : 0; for (var i = 0; i < 4; i++) { liftV += ((want - lift) * 520 - liftV * 26) * dt / 4; lift += liftV * dt / 4; if (lift > TUG) { lift = TUG; liftV = 0; } if (lift < 0) { lift = 0; liftV = -liftV * 0.25; } } if (clock > 1.8) { phase = "hold"; clock = 0; } }
        if (phase === "hold" && clock > 1.4) { phase = "roll"; clock = 0; pick(); }
        draw();
      }, function () { lift = 0; draw(); });
    }` });
else writeFileSync(join(HERE, "../../tmp-iso/anatomy", out), k.pageHtml({ title: "Locked", theme, body: body2, script: kitScript() + live }));
if (!APP) console.log("wrote", out);
