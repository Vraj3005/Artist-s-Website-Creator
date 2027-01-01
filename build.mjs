import fs from "node:fs";
const read = (f) => fs.readFileSync(f, "utf8"),
  write = fs.writeFileSync;
const {
  primitive: p,
  semantic: s,
  component: c,
} = JSON.parse(read("packages/tokens/system.json"));
const rules = (o, i) =>
  Object.entries(o)
    .map(([k, v]) => {
      let x = Array.isArray(v) ? v[i] : v;
      return "--" + k + ":" + (x in p || x in s ? "var(--" + x + ")" : x);
    })
    .join(";\n");
write(
  "packages/tokens/theme.css",
  ":root{" +
    rules(p) +
    ";" +
    rules(s, 0) +
    ";" +
    rules(c) +
    "}\n:root[data-tone=dark]{color-scheme:dark;" +
    rules(s, 1) +
    "}",
);
const sprite = {};
for (let key of "house panels-top-left images layout-template messages-square chart-no-axes-column settings-2 undo-2 redo-2 arrow-up arrow-right arrow-left arrow-up-right sun moon monitor tablet smartphone plus x menu search mic paperclip pencil sliders-horizontal history eye check send lock lock-open grip-vertical heart panel-left circle-help chevron-down chevron-right ellipsis file-image layers maximize sparkles book-open circle-user-round play radio upload trash-2 refresh-cw palette".split(
  " ",
))
  sprite[key] = read(
    "node_modules/lucide-static/icons/" + key + ".svg",
  ).replace("<svg", '<svg aria-hidden="true"');
write(
  "packages/icons/index.js",
  "export const glyphs=" + JSON.stringify(sprite),
);
fs.copyFileSync("node_modules/lucide-static/LICENSE", "packages/icons/LICENSE");
import sharp from "sharp";
const art = "prototypes/phase-11a2/site/art/";
fs.mkdirSync("apps/studio/proofs", { recursive: true });
for (const file of fs.readdirSync(art))
  await sharp(art + file)
    .resize(520, 520, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile("apps/studio/proofs/" + file.replace(".jpg", ".webp"));
