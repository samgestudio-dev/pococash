// "no-loans" · Nothing here yet (the general empty state; used by "No loans yet").
// A wooden storage crate. Its lid opens on its hinges, shows that there is nothing inside, and closes again.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { k, G, kitScript, theme, tools, loopShell, illoStyle, APP, writeApp, runner } from "./common.mjs";
const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = APP ? 400 : 600, HEIGHT = APP ? 400 : 420;

const BOX = { x: -40, y: -28, w: 80, d: 56 }, SKID = 3, FLOOR = 6, TOP = 40, WALL = 3, POST = 5;
const X0 = BOX.x, X1 = BOX.x + BOX.w, Y0 = BOX.y, Y1 = BOX.y + BOX.d;
const HINGE = [0, Y0 - 1.5, TOP + 1.5], LID_T = 1.5, OPEN = 106, STEPS = 53;

const P = k.fitProjection(
  [...k.boxCorners({ ...BOX, r: 0 }, -2, TOP + 4), [X1 + 6, 0, 28], [X0, Y0 - 4, TOP + 58], [X1, Y0 - 4, TOP + 58]],
  WIDTH, HEIGHT, { pad: APP ? 6 : 34, azimuth: 38 },
);
const { at, byDepth, path, S, L, D } = tools(P);

function crate() {
  const out = [`<path class="iso-halo" d="${k.haloOf({ ...BOX, r: 3 }, 0, SKID, P)}"/>`, `<g class="illo-sand">`];
  // two skids under the floor, a screw at each end
  for (const y of [Y0 + 6, Y1 - 12]) {
    out.push(S(k.slabOf({ x: X0 + 2, y, w: BOX.w - 4, d: 6, r: 1 }, 0, SKID, P, 3, 0.4), { tone: "lo" }));
  }
  out.push(S(k.slabOf({ ...BOX, r: 1.5 }, SKID, FLOOR - SKID, P, 3, 0.5), { tone: "mid" }));
  // the floor boards, seen from above: four boards, their joints running wall to wall
  for (let i = 1; i < 4; i++) out.push(L(k.lineOnTop([X0 + WALL, Y0 + WALL + (i * (BOX.d - 2 * WALL)) / 4], [X1 - WALL, Y0 + WALL + (i * (BOX.d - 2 * WALL)) / 4], FLOOR, P), { tone: "faint" }));
  out.push(D([0.25, 0.75].flatMap((f) => [1, 3].map((j) => at([X0 + WALL + f * (BOX.w - 2 * WALL), Y0 + WALL + (j * (BOX.d - 2 * WALL)) / 8 + 0.4, FLOOR]))), { size: 0.42, tone: "lo" }));
  const post = (x, y) => S(k.slabOf({ x, y, w: POST, d: POST, r: 1 }, FLOOR, TOP - FLOOR, P, 3, 0.5), { tone: "mid" });
  const planks = (plan) => [16, 28].map((z) => k.sideSeam(plan, z, P, 3)).join("");
  const wall = (plan) => S(k.slabOf(plan, FLOOR, TOP - FLOOR, P, 3, 0.4), { tone: "mid", inner: L(planks(plan), { tone: "faint" }) });
  const wx0 = { x: X0, y: Y0 + POST, w: WALL, d: BOX.d - 2 * POST, r: 0.6 };
  const wy0 = { x: X0 + POST, y: Y0, w: BOX.w - 2 * POST, d: WALL, r: 0.6 };
  const wy1 = { x: X0 + POST, y: Y1 - WALL, w: BOX.w - 2 * POST, d: WALL, r: 0.6 };
  const wx1 = { x: X1 - WALL, y: Y0 + POST, w: WALL, d: BOX.d - 2 * POST, r: 0.6 };
  out.push(post(X0, Y0), wall(wx0), wall(wy0), post(X0, Y1 - POST), post(X1 - POST, Y0), wall(wy1), wall(wx1), post(X1 - POST, Y1 - POST));
  // a screw at the top of each post
  out.push(D([[X0, Y0], [X0, Y1 - POST], [X1 - POST, Y0], [X1 - POST, Y1 - POST]].map(([x, y]) => at([x + POST / 2, y + POST / 2, TOP])), { size: 0.45 }));
  out.push(`</g><g class="illo-steel">`);
  // near long side: a label holder (frame, card, two rivets) and a latch staple under the lid's tab
  const fy = Y1 + 0.05;
  out.push(`<path class="iso-face iso-top" d="${path([[-14, fy, 27], [14, fy, 27], [14, fy, 18], [-14, fy, 18]])}" style="stroke:var(--anatomy-lo);stroke-width:.6"/>`);
  out.push(L(path([[-12.6, fy, 25.8], [12.6, fy, 25.8], [12.6, fy, 19.2], [-12.6, fy, 19.2]]), { tone: "faint" }));
  out.push(D([at([-13.3, fy, 22.5]), at([13.3, fy, 22.5])], { size: 0.42 }));
  out.push(S(k.slabOf({ x: -3, y: Y1, w: 6, d: 1.2, r: 0.4 }, TOP - 7, 6, P, 2, 0.3), { tone: "mid" }));
  out.push(D([at([-1.6, Y1 + 1.2, TOP - 5.6]), at([1.6, Y1 + 1.2, TOP - 5.6])], { size: 0.38 }));
  // near short side: a carrying handle (two blocks and a bar)
  for (const y of [-11, 11]) out.push(S(k.slabOf({ x: X1, y: y - 1.6, w: 2.6, d: 3.2, r: 0.6 }, 26, 4, P, 2), { tone: "mid", crease: "none" }));
  out.push(S(k.slabOf({ x: X1 + 2.6, y: -13, w: 2.4, d: 26, r: 1.1 }, 25.4, 3, P, 3, 0.3), { tone: "hi", crease: "lo" }));
  out.push(`</g>`);
  return out.join("");
}

// the lid at angle a (degrees), turned about the hinge pin; battens and plank joints on its top face
const knuckles = () => [[-30, -18], [18, 30]].map(([a, b]) => {
  const F = G.frameAlong(HINGE, [1, 0, 0]);
  return S(G.disc(a, b, 1.9, F, P, { steps: 28 }), { tone: "mid", inner: L(G.arcOf(F, (a + b) / 2, 1.9, P), { tone: "faint" }) });
}).join("");
function lid(a) {
  const t = (a * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t);
  const F = G.frameOf(HINGE, [0, -s, c], [1, 0, 0], [0, c, s]);
  const pt = (u, v, w) => [HINGE[0] + u, HINGE[1] + v * c - w * s, HINGE[2] + v * s + w * c];
  const v0 = 1.5, v1 = BOX.d + 1.5;
  const out = [S(G.prismOf(F, [[X0, v0], [X1, v0], [X1, v1], [X0, v1]], -LID_T, LID_T + 1.5, P), { tone: "hi", crease: "lo", lit: true })];
  const top = LID_T + 1.5;
  // the battens, joints and screws are on the outer face: draw them only while that face is turned to the viewer
  if (G.dot3([0, -s, c], G.viewOf(P)) <= 0.02) return out.join("") + S(G.prismOf(F, [[-3.4, v1 - 1], [3.4, v1 - 1], [3.4, v1 + 2.2], [-3.4, v1 + 2.2]], -LID_T, -LID_T + 1, P), { tone: "mid" });
  const joints = [1, 2, 3].map((i) => v0 + (i * (v1 - v0)) / 4);
  out.push(L(joints.map((v) => k.segment(pt(X0, v, top), pt(X1, v, top), P)).join(""), { tone: "faint" }));
  for (const v of [v0 + 6, v1 - 10]) out.push(S(G.prismOf(F, [[X0 + 4, v], [X1 - 4, v], [X1 - 4, v + 4], [X0 + 4, v + 4]], top, top + 1.8, P), { tone: "hi", crease: "lo" }));
  out.push(D([v0 + 8, v1 - 8].flatMap((v) => [X0 + 7, X1 - 7].map((u) => at(pt(u, v, top + 1.8)))), { size: 0.42 }));
  out.push(S(G.prismOf(F, [[-3.4, v1 - 1], [3.4, v1 - 1], [3.4, v1 + 2.2], [-3.4, v1 + 2.2]], -LID_T, -LID_T + 1, P), { tone: "mid" }));
  return out.join("");
}
const LIDS = Array.from({ length: STEPS + 1 }, (_, i) => lid((OPEN * i) / STEPS));

const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "A wooden storage crate. Its lid swings open on two hinges and shows that there is nothing inside, then closes again.",
  body: [crate(), `<g data-part="hinges-under" class="illo-steel">${knuckles()}</g>`, `<g data-part="lid" class="illo-lime">${LIDS[0]}</g>`, `<g data-part="hinges-over" class="illo-steel" style="display:none">${knuckles()}</g>`],
});

const live = `const LIDS = ${JSON.stringify(LIDS)}, OPEN = ${OPEN};
const lidEl = document.querySelector('[data-part="lid"]');
let a = 0, v = 0, clock = 0, phase = "shut";
const PLAN = { shut: [1.8, "open"], open: [3.0, "close"], close: [1.6, "shut"] };
const over = document.querySelector('[data-part="hinges-over"]');
function drawLid() { over.style.display = a > 55 ? "" : "none"; lidEl.innerHTML = LIDS[Math.max(0, Math.min(LIDS.length - 1, Math.round((a / OPEN) * (LIDS.length - 1))))]; }
${loopShell(`
  if (still.matches) { a = 0; drawLid(); say("lid shut · 0 items inside"); return; }
  clock += dt;
  if (clock > PLAN[phase][0]) { phase = PLAN[phase][1]; clock = 0; }
  const want = phase === "open" ? OPEN : 0;
  // a damped spring on the hinge; the lid lands on the walls with a small bounce
  for (let i = 0; i < 4; i++) { v += ((want - a) * 40 - v * 9.5) * dt / 4; a += v * dt / 4; if (a < 0) { a = 0; v = -v * 0.3; } if (a > OPEN) { a = OPEN; v = 0; } }
  drawLid();
  say(a < 1 ? "lid shut · 0 items inside" : "lid open " + Math.round(a) + "° · 0 items inside");
`)}`;

const body = k.plateHtml({
  fig: "Fig 1", title: "Nothing here yet", hint: "Plays on its own", readout: "lid shut · 0 items inside",
  keys: [{ mark: "lit", label: "Lid: it opens to show the crate is empty" }, { mark: "raised", label: "Crate, posts, hinges and handle" }],
  caption: "A wooden storage crate. The lid swings open on its hinges, there is nothing inside, and it closes again.",
  body: illoStyle + `<div class="iso-stage" role="img" aria-label="An empty storage crate">${svg}</div>`,
});
const out = theme === "dark" ? "crate-dark.html" : "crate.html";
if (APP) writeApp("no-loans", { svg, width: WIDTH, height: HEIGHT, label: "An empty storage crate: its lid opens, there is nothing inside, and it closes again.", start: `function (root) {
      var LIDS = ${JSON.stringify(LIDS)}, OPEN = ${OPEN};
      var lidEl = root.querySelector('[data-part="lid"]'), over = root.querySelector('[data-part="hinges-over"]');
      var a = 0, v = 0, clock = 0, phase = "shut", shown = 0, PLAN = { shut: [1.8, "open"], open: [3.0, "close"], close: [1.6, "shut"] };
      function draw() { over.style.display = a > 55 ? "" : "none"; var i = Math.max(0, Math.min(LIDS.length - 1, Math.round((a / OPEN) * (LIDS.length - 1)))); if (i !== shown) { shown = i; lidEl.innerHTML = LIDS[i]; } }
      ${runner}
      return run(root, function (dt) {
        clock += dt;
        if (clock > PLAN[phase][0]) { phase = PLAN[phase][1]; clock = 0; }
        var want = phase === "open" ? OPEN : 0;
        for (var i = 0; i < 4; i++) { v += ((want - a) * 40 - v * 9.5) * dt / 4; a += v * dt / 4; if (a < 0) { a = 0; v = -v * 0.3; } if (a > OPEN) { a = OPEN; v = 0; } }
        draw();
      }, function () { a = 0; v = 0; draw(); });
    }` });
else writeFileSync(join(HERE, "../../tmp-iso/anatomy", out), k.pageHtml({ title: "Nothing here yet", theme, body, script: kitScript() + live }));
if (!APP) console.log("wrote", out);
