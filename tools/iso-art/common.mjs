// Shared helpers for the PocoCash isometric illustrations (anatomy kit, ~/.claude/skills/anatomy).
// Each figure script writes shared/cs-ui/assets/iso/<name>.js for the app (default) or, with --page [--dark], a standalone
// preview page into tmp-iso/anatomy/. `node tools/iso-art/build.mjs` rebuilds every figure and assets/iso/iso.css.
import { join } from "node:path";
import { homedir } from "node:os";
export const KIT = join(homedir(), ".claude/skills/anatomy");
export const k = await import(join(KIT, "kit/iso-kit.mjs"));
export const G = await import(join(KIT, "kit/lathe.mjs"));
export const { tubePieces, tubeSvg } = await import(join(KIT, "kit/tube.mjs"));
export const { kitScript } = await import(join(KIT, "scripts/inline-kit.mjs"));
import { readFileSync, writeFileSync } from "node:fs";
import { dirname as _d } from "node:path";
import { fileURLToPath as _f } from "node:url";
export const illoStyle = `<style>${readFileSync(join(_d(_f(import.meta.url)), "illo.css"), "utf8")}</style>`;
export const APP = !process.argv.includes("--page");
export const ROOT = join(_d(_f(import.meta.url)), "../..");
export const theme = process.argv.includes("--dark") ? "dark" : "light";

export function tools(P) {
  const at = (p) => k.iso(p, P);
  const byDepth = (pts) => [...pts].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
  const path = (pts, closed = true) => "M" + pts.map((p) => at(p).map((n) => n.toFixed(1)).join(" ")).join("L") + (closed ? "Z" : "");
  return { at, byDepth, path, S: k.solidSvg, L: k.lineSvg, D: k.dotsSvg };
}

// base plate on four feet, a groove, corner screws, a ruler strip along the near edge, a label plate on the far corner
export function base(PLATE, P, { H = 8, FOOT = 4, ruler } = {}) {
  const { at, byDepth, S, L, D } = tools(P);
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -H - FOOT, H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 16))) {
    out.push(S(k.cylinder(x, y, 6.4, -H - FOOT, 1.4, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 4.8, -H - FOOT + 1.4, FOOT - 1.4, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -H, H, P, 8, 1.4), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 4.5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 9);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2, 0, P, 16)).join(""), { tone: "lo" }), D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  if (ruler) {
    const strip = { x: ruler[0], y: PLATE.y + PLATE.d - 12.5, w: ruler[1] - ruler[0], d: 6.4, r: 1 };
    out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
    const t = k.topTicks(strip.x + 3, strip.x + strip.w - 3, 4, 5, strip.y + 0.6, 0.6, [1.8, 3.4], P);
    out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
    out.push(D([at([strip.x + 1.6, strip.y + 3.2, 0.6]), at([strip.x + strip.w - 1.6, strip.y + 3.2, 0.6])], { size: 0.42 }));
  }
  const lab = { x: PLATE.x + 8, y: PLATE.y + 9, w: 13, d: 20, r: 1.2 };
  out.push(S(k.slabOf(lab, 0, 0.8, P, 4), { tone: "lo", crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan(lab, 1.6), 0.8, P, 4), { tone: "faint" }));
  [[4, 14], [6.5, 10], [9, 12]].forEach(([u, len]) => out.push(L(k.lineOnTop([lab.x + u, lab.y + 3.4], [lab.x + u, lab.y + 3.4 + len], 0.8, P), { tone: "lo", free: true })));
  return out.join("");
}

// the live-loop shell every sample shares: runs only on screen, still under reduced motion
export const loopShell = (tickBody) => `
const still = matchMedia("(prefers-reduced-motion: reduce)");
const stage = document.querySelector(".iso-stage"), svg = stage.querySelector("svg");
const readout = document.querySelector("[data-readout]");
const say = (t) => { if (readout.textContent !== t) readout.textContent = t; };
let frame = 0, last = 0, visible = false;
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60; last = now;
  ${tickBody}
  frame = visible && !still.matches ? requestAnimationFrame(tick) : 0;
}
new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; if (visible && !frame) { last = 0; frame = requestAnimationFrame(tick); } }, { rootMargin: "120px 0px" }).observe(stage);
`;

// the app file for one figure: its SVG (clip ids carry __ID__, made unique per instance) and start(root) → stop()
export function writeApp(name, { svg, label, width, height, start }) {
  const ids = [...svg.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  let out = svg;
  for (const id of ids) out = out.split(`id="${id}"`).join(`id="${id}__ID__"`).split(`url(#${id})`).join(`url(#${id}__ID__)`);
  const file = join(ROOT, "shared/cs-ui/assets/iso", name + ".js");
  writeFileSync(file, `/* @handoff reference — illustration "${name}" (isometric SVG + its idle animation), made by tools/iso-art; do not edit by hand */
/* ${label} */
(function () {
  window.CS_ISO = window.CS_ISO || {};
  window.CS_ISO[${JSON.stringify(name)}] = { label: ${JSON.stringify(label)}, width: ${width}, height: ${height},
    svg: ${JSON.stringify(out)},
    start: ${start} };
})();
`);
  console.log("wrote", file.replace(ROOT + "/", ""), Math.round(out.length / 1024) + " KB svg");
}
// the shared runner each start() uses: plays only on screen, stays still under reduced motion, returns stop()
export const runner = `function run(root, step, rest) {
      var still = matchMedia("(prefers-reduced-motion: reduce)"), frame = 0, last = 0, visible = false;
      function tick(now) {
        var dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60; last = now;
        if (still.matches) { rest(); frame = 0; return; }
        step(dt);
        frame = visible ? requestAnimationFrame(tick) : 0;
      }
      var io = new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; if (visible && !frame) { last = 0; frame = requestAnimationFrame(tick); } });
      io.observe(root); rest();
      return function () { io.disconnect(); if (frame) cancelAnimationFrame(frame); };
    }`;
