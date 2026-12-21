// Rebuild every isometric illustration for the app: node tools/iso-art/build.mjs
// Writes shared/cs-ui/assets/iso/<name>.js (one per figure) and shared/cs-ui/assets/iso/iso.css (the kit's drawing styles,
// themed by the app's [data-theme], plus the illustration colour tokens in illo.css).
// Needs the anatomy kit at ~/.claude/skills/anatomy (npx skills add wheresryan22/anatomy -g -a claude-code).
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, "../..");
const FIGURES = ["no-loans", "payments-locked"];
for (const name of FIGURES) process.stdout.write(execFileSync(process.execPath, [join(HERE, name + ".mjs")]));

// the kit's drawing rules only (tokens, solids, lines, dots, tubes), not its card / page / legend
const kit = readFileSync(join(homedir(), ".claude/skills/anatomy/kit/iso.css"), "utf8").split("\n");
const draw = kit.slice(0, kit.findIndex((line) => line.startsWith(".iso-figure"))).concat(kit.filter((line) => line.startsWith("@media (prefers-reduced-motion")));
const themed = (css) => css.split('.iso[data-theme="light"]').join('[data-theme="light"] .iso');
const css = `/* @handoff reference — styles for the isometric illustrations (CS.IsoArt): the anatomy kit's drawing rules and the illustration colour tokens; made by tools/iso-art/build.mjs, do not edit by hand */
${themed(draw.join("\n"))}
${themed(readFileSync(join(HERE, "illo.css"), "utf8"))}
/* the drawing's paper is the page it sits on */
.iso.cs-art--iso { --anatomy-paper: var(--bg-primary); }
`;
writeFileSync(join(ROOT, "shared/cs-ui/assets/iso/iso.css"), css);
console.log("wrote shared/cs-ui/assets/iso/iso.css");
