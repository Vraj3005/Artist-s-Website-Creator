import { esc as h } from "../../packages/ui/index.js";
export const studies = [
  [
    "Mira Vale",
    "Between tides",
    "Painting",
    "A single painting with room to breathe.",
    "Gallery",
    "#fcfaf4",
    "#2c251e",
    "News",
  ],
  [
    "Pia Sun",
    "Good company",
    "Illustration",
    "A cut-paper opening and a loose index.",
    "Editorial",
    "#ffedba",
    "#4b1d35",
    "News",
  ],
  [
    "Ira Moon",
    "Night ferry",
    "Photography",
    "One exposure at a time, with a strip of selects.",
    "Cinema",
    "#101111",
    "#f7efe2",
    "Plex",
  ],
  [
    "LÉA / 06",
    "Soft armour",
    "Fashion",
    "A seasonal spread with paired looks.",
    "Editorial",
    "#f6f3ec",
    "#231e1c",
    "News",
  ],
  [
    "Otto Klein",
    "Crossing",
    "Photo essay",
    "A numbered journey across a series.",
    "Narrative",
    "#e0ded2",
    "#252523",
    "Inter",
  ],
  [
    "Uma Park",
    "Flight notes",
    "Story art",
    "A pinboard with ordered process frames.",
    "Narrative",
    "#f3efdf",
    "#342918",
    "Plex",
  ],
  [
    "Forma",
    "Counterform",
    "Identity",
    "Oversized type and numbered case files.",
    "Grid",
    "#efefea",
    "#131313",
    "Inter",
  ],
  [
    "Aoki Büro",
    "South elevation",
    "Architecture",
    "A project register alongside architectural plates.",
    "Grid",
    "#f3f4f4",
    "#1e2325",
    "Inter",
  ],
  [
    "Maro Lin",
    "Balancing acts",
    "Sculpture",
    "A central object and a selectable view index.",
    "Gallery",
    "#ede8df",
    "#37291c",
    "News",
  ],
  [
    "Ion Unit",
    "Solar flux",
    "Digital edition",
    "An interactive chromatic field.",
    "Grid",
    "#15121c",
    "#cbff53",
    "Plex",
  ],
  [
    "Sora Lai",
    "Pendulum",
    "Motion study",
    "A scrub strip for a simulated reel.",
    "Cinema",
    "#12101d",
    "#ffdfcf",
    "Inter",
  ],
  [
    "Nilo Casa",
    "Casa Ocre",
    "Interiors",
    "Room chapters and material details.",
    "Narrative",
    "#ece6d6",
    "#3e3026",
    "News",
  ],
];
export function layout(m, k) {
  if (!Number.isInteger(k) || !studies[k]) throw Error("Unknown edition");
  m.theme = k;
}
// Legacy documents predate override flags. Explicit flags always win.
export function overrides(m) {
  return {
    ownPalette:
      m.ownPalette ??
      (!["#fffdf8", "#20211f"].includes(m.bg) ||
        !["#191913", "#171715", "#fffdf8"].includes(m.fg)),
    ownFont: m.ownFont ?? m.font !== "News",
  };
}
export function style(m) {
  const [, , , , , bg, fg, font] = studies[m.theme];
  const { ownPalette, ownFont } = overrides(m);
  return {
    ...m,
    ...(ownPalette ? {} : { bg, fg }),
    font: m.typeLock || ownFont ? m.font : font,
  };
}
export function sample(m, k) {
  const [name, title, medium, desc] = studies[k];
  layout(m, k);
  m.name = name;
  m.description = desc;
  m.footer = name + "　/　" + medium;
  m.pages[2].items[0].text =
    "My series “" +
    title +
    "” follows one shape through five changes of scale, colour and light. I work in " +
    medium.toLowerCase() +
    ".";
  m.groups = [
    { name: title, ids: [0, 1, 2] },
    { name: "Variations", ids: [3, 4] },
  ];
  m.pages[0].items[0].art = 0;
  m.pages[0].items[1].group = 0;
  m.art = m.art.slice(0, 5).map((a, n) => ({
    n,
    src: "plates/" + k + "-" + n + ".webp",
    visibility: "public",
    alt:
      [
        "Layered hills and a circular sun",
        "A smiling flower on coloured paper",
        "Twilight over layered ridges",
        "Figure in a pleated dress",
        "A person at a striped arch",
        "Pencil study of a bird",
        "Repeated slashes and discs",
        "Stacked concrete volumes",
        "Twisted metallic rings",
        "Radial cyan and violet strokes",
        "A chain of metallic ellipses",
        "A table beside an arched opening",
      ][k] +
      ", variation " +
      (n + 1),
    credits: name,
    year: 2026,
    title: title + " " + String(n + 1).padStart(2, "0"),
    medium,
    description: desc,
  }));
  if (k === 11) {
    m.groups[1].name = "Surface studies";
    m.art.forEach((x, i) => {
      x.title = [
        "Casa Ocre",
        "Dining alcove",
        "Window seat",
        "Joinery",
        "Clay & linen",
      ][i];
      x.alt = [
        "Sunlit arch with a turned vase",
        "Round table beneath a brass pendant",
        "Low bench under a tall window",
        "Detail of a ribbed timber cabinet",
        "Terracotta and cream material samples",
      ][i];
      x.description = [
        "A warm plaster shell opens onto the terrace.",
        "A single pendant marks the dining space.",
        "A built-in seat gathers the afternoon light.",
        "Vertical oak battens wrap the drawers.",
        "A palette of warm clay, linen and walnut.",
      ][i];
    });
  }
  return m;
}
const num = (n) => String(n + 1).padStart(2, "0");
const btn = (a, label, cl = "") =>
  `<button type="button" class="${cl}" data-turn="${a}">${label}</button>`;
export function placedIds(m, allowed) {
  return [
    ...new Set(
      m.pages
        .flatMap((pg) =>
          pg.items.flatMap((z) =>
            z.type === "Image"
              ? [z.art]
              : z.type === "Gallery"
                ? m.groups[z.group]?.ids || []
                : [],
          ),
        )
        .filter(allowed),
    ),
  ];
}
export function coverWorks(k, z, ids) {
  // Paired covers show one companion. The board has six slots and the specimen is static.
  const limit = z.lock ? 1 : ({ 1: 2, 3: 2, 5: 6, 6: 1 }[k] ?? Infinity);
  return [z.art, ...ids.filter((i) => i !== z.art)].slice(0, limit);
}
export function reader(visible, src) {
  let sessions = new Map(),
    serial = 0;
  function view(m, { sample = false, live = false, page = 0 } = {}) {
    const id = ++serial;
    const cfg = { m: style(m), sample, live, id, scene: "page", index: page };
    sessions.set(id, cfg);
    if (sessions.size > 24) sessions.delete(sessions.keys().next().value);
    return draw(cfg);
  }
  function draw(c) {
    let { m, sample, live, id, scene, index } = c;
    const k = m.theme,
      allowed = (n) => m.art[n] && (sample || visible(m.art[n])),
      group = (g) => (m.groups[g]?.ids || []).filter(allowed);
    const ids = placedIds(m, allowed);
    const placed = new Set(ids);
    const publicGroup = (g) => group(g).filter((n) => placed.has(n));
    const work = (n) => m.art[n],
      pic = (n, cl = "", eager = false) => {
        if (!allowed(n)) return "";
        const a = work(n),
          url = src(a);
        if (!url) return "<span>Media unavailable</span>";
        const small = url.startsWith("../../prototypes/")
          ? "../studio/proofs/" + url.split("/").pop().replace(".jpg", ".webp")
          : sample
            ? url.replace("plates/", "thumbs/")
            : url;
        const responsive =
          cl === "heroArt" && small !== url
            ? `srcset="${h(small)} 1x" media="(max-width:540px)"`
            : "";
        const tag = `<img class="${cl}" src="${h(eager ? url : small)}" alt="${h(a.alt || a.title)}" loading="${eager ? "eager" : "lazy"}" decoding="async">`;
        return responsive
          ? `<picture><source ${responsive}>${tag}</picture>`
          : tag;
      };
    const tile = (n, i = 0, mode = "detail") =>
      btn(
        mode + ":" + n,
        pic(n) + "<span>" + num(i) + "　" + h(work(n).title) + "</span>",
        "plate",
      );
    const inquiry = (n) =>
      live
        ? `<button data-act="inquire:${n}">Inquire${n >= 0 ? " about " + h(work(n).title) : ""} ↗</button>`
        : btn("ask:" + n, "Inquiry preview ↗");
    const text = (x) => "<span>" + h(x || "") + "</span>";
    const grid = (list, cols = 3, mode = "detail") =>
      list.length
        ? `<div class="shelf" style="--cols:${cols}">${list.map((n, i) => (live && mode === "detail" ? "<div>" + tile(n, i, mode) + inquiry(n) + "</div>" : tile(n, i, mode))).join("")}</div>`
        : "<p>No public works here yet.</p>";
    function feature(z) {
      if (!allowed(z.art)) return "<p>Work unavailable</p>";
      const list = coverWorks(k, z, ids),
        n = c.anchor === z.id && list.includes(c.pick) ? c.pick : z.art,
        i = list.indexOf(n),
        a = work(n);
      const name = h(m.name),
        label = h(a.title),
        count = num(i) + " / " + String(list.length).padStart(2, "0");
      const frame = btn("detail:" + n, pic(n, "heroArt", true), "mount");
      const turn =
        list.length > 1
          ? btn("pick:" + list[(i + list.length - 1) % list.length], "← Back") +
            " " +
            count +
            " " +
            btn("pick:" + list[(i + 1) % list.length], "Next →")
          : count;
      const strip = grid(
        list.slice(0, k === 10 ? 5 : 6),
        Math.min(k === 10 ? 5 : 6, list.length),
        "pick",
      );
      const info = text(a.medium) + "　" + text(a.year);
      const head = (x) => "<h1>" + x + "</h1>",
        cap = '<div class="caption">' + label + "　" + info + "</div>";
      const pair =
        list.length > 1 ? tile(list[(i + 1) % list.length], i + 1) : "";
      const variations = [
        () =>
          frame + '<div class="line">' + cap + "<div>" + turn + "</div></div>",
        () =>
          head(name + "<i>✳</i>") +
          '<div class="spread">' +
          frame +
          pair +
          "<em>" +
          label +
          "</em></div>",
        () =>
          '<div class="line">' +
          head(label) +
          info +
          "</div>" +
          frame +
          '<div class="line">' +
          turn +
          "</div>" +
          strip,
        () =>
          head(name) +
          '<div class="spread">' +
          frame +
          "<div>LOOK " +
          count +
          pair +
          cap +
          "</div></div>",
        () =>
          "<aside>CHAPTER　" +
          count +
          head(label) +
          info +
          "<p>" +
          turn +
          "</p></aside>" +
          frame,
        () =>
          '<div class="line">' +
          head(label) +
          "<b>BOARD / " +
          count +
          '</b></div><div class="spread">' +
          frame +
          "<div>" +
          strip +
          "</div></div>",
        () =>
          head(name + " ↘") +
          '<div class="line">' +
          label +
          info +
          "</div>" +
          frame,
        () =>
          "<aside>" +
          head(name) +
          list
            .map((x, j) => btn("pick:" + x, num(j) + " / " + h(work(x).title)))
            .join("") +
          "</aside><div>" +
          frame +
          cap +
          "</div>",
        () =>
          "<aside>" +
          info +
          head(label) +
          "</aside>" +
          frame +
          "<aside>" +
          turn +
          "<p>" +
          h(a.dimensions || "") +
          "</p></aside>",
        () =>
          head(name + "_*") +
          '<div class="spread">' +
          frame +
          strip +
          '</div><div class="line">' +
          turn +
          "</div>",
        () =>
          '<div class="line">' +
          head(label) +
          "<b>STILL REEL / SIMULATION</b></div>" +
          frame +
          (list.length > 1
            ? '<label class="scrub">Frame ' +
              count +
              '<input aria-label="Scrub still sequence" type="range" min="0" max="' +
              (list.length - 1) +
              '" value="' +
              i +
              '" data-reel="' +
              list.join(",") +
              '"></label>'
            : "") +
          strip +
          '<div class="line">' +
          turn +
          "</div>",
        () =>
          '<div class="spread">' +
          frame +
          "<aside>" +
          text(a.medium) +
          head(label) +
          "<p>" +
          h(a.description || "") +
          "</p>" +
          pair +
          "<p>" +
          turn +
          "</p></aside></div>",
      ];
      return (
        `<div data-anchor="${h(z.id)}" class="lead feature ${z.cinema ? "cinema" : ""}" style="--fit:${z.fit};--pos:${z.x}% ${z.y}%">${variations[k]()}</div>` +
        (live &&
        !m.pages[c.index]?.items.some(
          (x) => x.type === "Gallery" && group(x.group).includes(n),
        )
          ? inquiry(n)
          : "")
      );
    }
    const pg = m.pages[index] || m.pages[0];
    let body = "";
    if (scene === "page") {
      body =
        pg.items
          .map(
            (z) =>
              `<section style="--space:${z.gutter ?? m.gap}px;text-align:${z.align};font-family:${z.font && z.font !== "Inherit" ? z.font : "inherit"}">${z.type === "Text" ? '<h2 style="font-family:inherit">' + h(z.text) + "</h2>" : z.type === "Image" ? feature(z) : z.type === "Gallery" ? "<h2>" + h(m.groups[z.group]?.name || "Collection") + "</h2>" + grid(group(z.group), z.lock ? z.cols : m.density || z.cols) : inquiry(-1)}</section>`,
          )
          .join("") || "<p>This page is empty.</p>";
    } else if (scene === "groups")
      body =
        "<h1>Collections</h1>" +
        (m.groups
          .map((g, j) =>
            publicGroup(j).length
              ? btn(
                  "group:" + j,
                  h(g.name) + "　(" + publicGroup(j).length + ")",
                  "listing",
                )
              : "",
          )
          .join("") || "No public collections");
    else if (scene === "group")
      body =
        "<h1>" +
        h(m.groups[index].name) +
        "</h1>" +
        grid(publicGroup(index), m.density);
    else if (scene === "index") body = grid(ids, m.density);
    else if (scene === "ask")
      body =
        "<h2>Inquiry · " +
        h(work(index)?.title || m.name) +
        "</h2><p>Preview only. Use Visitor on a simulated release to submit locally.</p>";
    else if (allowed(index)) {
      let a = work(index),
        i = ids.indexOf(index);
      body =
        '<div class="line">' +
        btn("index:0", "↖ All works") +
        btn(
          scene === "zoom" ? "detail:" + index : "zoom:" + index,
          scene === "zoom" ? "Reduce" : "Enlarge +",
        ) +
        (ids.length > 1
          ? btn("detail:" + ids[(i + 1) % ids.length], "Next →")
          : "") +
        "</div>" +
        (scene === "zoom"
          ? '<div class="magnify">' + pic(index, "", true) + "</div>"
          : '<div class="detail">' +
            btn("zoom:" + index, pic(index, "", true)) +
            "<aside><small>" +
            h(studies[k][2]) +
            " / " +
            num(i) +
            "</small><h2>" +
            h(a.title) +
            "</h2><p>" +
            [a.year, a.medium, a.dimensions]
              .filter(Boolean)
              .map(h)
              .join(" · ") +
            "</p><p>" +
            h(a.description || "") +
            "</p>" +
            text(a.credits) +
            "<p>" +
            inquiry(index) +
            "</p></aside></div>");
    }
    const links =
      m.pages.map((x, j) => btn("page:" + j, h(x.title))).join("") +
      btn("groups:0", "Collections") +
      btn("index:0", "Index");
    if (c.fragment) return body;
    return `<article tabindex="-1" data-ed="${id}" class="portfolio edition e${k} fx${m.low ? "None" : m.effect} ${m.navStyle || ""}" style="--sheet:${m.bg};--print:${m.fg};--font:${m.font};--space:${m.gap}px;--pad:${m.margin ?? 4}%;--speed:${m.low ? 0 : (m.speed ?? 320)}ms"><header>${btn("page:0", h(m.name), "signature")}<div>${links}</div></header><div class="leaves">${body}</div><footer>${h(m.footer)} ${btn("page:0", "Top ↑")}</footer></article>`;
  }
  return {
    view,
    clear: () => sessions.clear(),
    turn(el, request = el.dataset.turn) {
      const box = el.closest("[data-ed]"),
        c = sessions.get(+box.dataset.ed);
      if (!c) return;
      const [kind, i] = request.split(":");
      if (kind === "pick") {
        c.pick = +i;
        c.anchor = el.closest("[data-anchor]").dataset.anchor;
      } else Object.assign(c, { scene: kind, index: +i, pick: null });
      const y = box.getBoundingClientRect().top;
      box.querySelector(".leaves").innerHTML = draw({ ...c, fragment: true });
      box.focus({ preventScroll: true });
      if (kind !== "pick" && y < 0) box.scrollIntoView();
      if (kind === "pick") {
        const selected = [...box.querySelectorAll("[data-anchor]")].find(
          (x) => x.dataset.anchor === c.anchor,
        );
        selected
          ?.querySelector(el.dataset.reel ? ".scrub input" : ".mount")
          ?.focus({ preventScroll: true });
      }
    },
  };
}
