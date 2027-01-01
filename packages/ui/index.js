import { glyphs } from "../icons/index.js";
export const esc = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
export const btn = (action, label, icon = "", variant = "", compact = false) =>
  `<button type="button" data-act="${esc(action)}" class="${variant}" aria-label="${esc(label)}" title="${esc(label)}">${glyphs[icon] || ""}${compact ? "" : "<span>" + esc(label) + "</span>"}</button>`;
export const icon = (a, t, i, c = "") => btn(a, t, i, c, true);
export const field = (name, control) => "<label>" + name + control + "</label>";
export const select = (key, list, current, label = key) =>
  `<select aria-label="${label}" data-key="${key}">${list.map((t) => "<option " + (t == current ? "selected" : "") + ">" + esc(t) + "</option>").join("")}</select>`;
export const tag = (text, state = "draft") =>
  '<span class="tag" style="color:var(--' +
  state +
  ')">' +
  esc(text) +
  "</span>";
export const row = (...xs) => '<div class="row">' + xs.join("") + "</div>";
export const grid = (...xs) => '<div class="grid">' + xs.join("") + "</div>";
export const card = (title, body) =>
  '<section class="card"><h3>' + title + "</h3>" + body + "</section>";
