import {
  btn as b,
  icon as i,
  field as f,
  select as sel,
  tag,
  row,
  grid,
  card,
  esc,
} from "../../packages/ui/index.js";
import { glyphs } from "../../packages/icons/index.js";
const $ = (q) => document.querySelector(q),
  shell = $("#shell"),
  modal = $("dialog"),
  path = "prototypes/phase-11a2/site/";
const work = await fetch(path + "works.json").then((r) => r.json()),
  tokens = await fetch("packages/tokens/system.json").then((r) => r.json());
const names = [
  "Quiet Wall",
  "Folio No. 1",
  "Afterlight",
  "Cut & Sew",
  "Sequence",
  "Storyboard",
  "Type Specimen",
  "Plan & Section",
  "Plinth",
  "Pixel Field",
  "Loop Study",
  "Room Guide",
];
const dirs = ["Precision Studio", "Intelligent Canvas", "Creative Desktop"],
  views = ["Home", "Assistant", "Editor", "Artwork", "Templates", "Review"],
  modes = ["Light", "Dark", "System"];
const extra = [
  "Library",
  "WhatsApp",
  "MCP",
  "Analytics",
  "History",
  "Account",
  "Operations",
];
const sections = [
  "Identity",
  "Actions",
  "Inputs",
  "Navigation",
  "Feedback",
  "Data",
  "Motion",
  "Tokens",
];
let tone = localStorage.tone || "System",
  dir = "B",
  page = "",
  panel = "Identity",
  context = "Home / Cover",
  width = "Desktop",
  chosen = 10,
  query = "",
  theme = 0,
  second = 2,
  small = false,
  mode = "All",
  favorites = [],
  recent = [],
  filters = {},
  effect = "None",
  level = 50,
  noMobile = true,
  screen = "Home",
  collapsed = false;
let d = {
    cover: 10,
    style: 0,
    ink: "#171714",
    bg: "#fffdf8",
    heading: "Mira Vale",
    font: "News",
    gap: 24,
    align: "left",
    size: 100,
    x: 50,
    y: 50,
    crop: false,
    lock: false,
    order: [11, 12, 13, 14],
    details: {},
    source: {},
    added: "",
  },
  live = structuredClone(d),
  undos = [],
  redos = [],
  r = 7,
  plan = null,
  busy = 0,
  reply = "",
  log = [],
  approval = null,
  paired = false,
  grant = 0,
  events = [],
  remote = [],
  selected = [],
  list = false,
  group = "All works",
  failure = false,
  uploaded = [],
  attachments = [],
  profile = "Owner",
  focus = "Cover",
  zoom = 100,
  sort = false,
  record = false,
  task = 0;
const owner = () => profile === "Owner",
  title = (n) => d.details[n]?.name || work[n].title;
const mark = '<img class="mark" src="packages/icons/mark.svg" alt="">',
  brand = '<a href="#Index" class="brand">' + mark + "Sedani</a>";
const img = (n, cl = "", model = d) =>
  '<img class="' +
  cl +
  '" src="' +
  "apps/studio/proofs/" +
  work[model.source[n] ?? n].source +
  '.webp" alt="' +
  esc(work[model.source[n] ?? n].alt) +
  '">';
const next = (n = chosen) => (n + 1) % 20;
function paint() {
  document.documentElement.dataset.tone = (
    tone === "System"
      ? matchMedia("(prefers-color-scheme:dark)").matches
        ? "Dark"
        : "Light"
      : tone
  ).toLowerCase();
}
matchMedia("(prefers-color-scheme:dark)").onchange = paint;
paint();
let timer,
  typing = 0;
function toast(t) {
  let el = $("[role=status]");
  el.textContent = t;
  clearTimeout(timer);
  timer = setTimeout(() => (el.textContent = ""), 3500);
}
function dialog(body, wide = false) {
  modal.className = wide ? "wide" : "";
  modal.innerHTML =
    '<div class="close">' + i("close", "Close", "x") + "</div>" + body;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
const go = (p, k = dir) => (location.hash = k + "/" + p);
function nav() {
  if (busy) {
    clearTimeout(busy);
    busy = 0;
    reply = "Cancelled on navigation. Retry from this workspace.";
  }
  let [k, v] = location.hash.slice(1).split("/");
  dir = ["A", "B", "C"].includes(k) ? k : "B";
  page = [...views, ...extra].includes(v) ? v : "Index";
  approval = null;
  modal.close();
  render();
  scrollTo(0, 0);
}
onhashchange = nav;
const entry = (k, p) =>
  b("go:" + k + ":" + p, p, "", page === p && dir === k ? "active" : "");
const tool = (p, ic) =>
  b(
    "go:" + dir + ":" + p,
    p,
    ic,
    page === p ? "active" : "",
    collapsed || dir === "C",
  );
const prefs = () => sel("Appearance", modes, tone);
function index() {
  return (
    '<main class="index"><header>' +
    brand +
    tag("11B / Review") +
    prefs() +
    b("goto:Library", "Component library", "book-open", "solid") +
    '</header><small>SEDANI DIGITAL　 /　 APPLICATION STUDIES</small><h1>One studio.<br><em>Three ways in.</em></h1><p>Same artist, same task. Choose a workspace to try the controls.</p><div class="directions">' +
    dirs
      .map((t, j) => {
        let k = "ABC"[j];
        return (
          '<section><a href="#' +
          k +
          '/Home"><img src="docs/' +
          k +
          'Home.jpg" alt="' +
          t +
          ' dashboard"><h2>' +
          k +
          "　" +
          t +
          " ↗</h2></a>" +
          row(...views.slice(1).map((p) => entry(k, p))) +
          '<a href="docs/' +
          k +
          'Mobile.jpg">Mobile proof ↗</a></section>'
        );
      })
      .join("") +
    "</div><footer>" +
    row(...extra.map((p) => entry("B", p))) +
    '<a href="' +
    path +
    'a.html">Print Lab · provisional marketing ↗</a></footer></main>'
  );
}
const menu = () => row(...[...views, ...extra].map((p) => entry(dir, p)));
function render() {
  if (page === "Index") {
    shell.innerHTML = index();
    return;
  }
  const routes = [
    ["Home", "house"],
    ["Assistant", "messages-square"],
    ["Editor", "panels-top-left"],
    ["Artwork", "images"],
    ["Templates", "layout-template"],
  ];
  let bar =
    '<nav aria-label="Workspace">' +
    routes.map((t) => tool(...t)).join("") +
    b("menu", "More", "ellipsis", "", dir === "C" || collapsed) +
    "</nav>";
  let top =
    "<header>" +
    brand +
    sel("Direction", ["A", "B", "C"], dir) +
    '<div class="desktop">' +
    (dir === "B" ? bar : dirs["ABC".indexOf(dir)]) +
    '</div><div class="tools">' +
    i("undo", "Undo", "undo-2") +
    i("redo", "Redo", "redo-2") +
    prefs() +
    i("menu", "All destinations", "menu") +
    "</div>" +
    b("goto:Review", "Review", "arrow-up-right", "solid") +
    "</header>";
  let content = {
    Home: home,
    Assistant: assistant,
    Editor: editor,
    Artwork: artwork,
    Templates: templates,
    Review: review,
    WhatsApp: whats,
    MCP: mcp,
    Library: library,
    Analytics: analytics,
    Operations: ops,
    Account: account,
    History: historyPage,
  }[page]();
  shell.innerHTML =
    '<div class="frame ' +
    dir +
    (collapsed ? " folded" : "") +
    '">' +
    top +
    '<div class="body">' +
    (dir === "B"
      ? ""
      : "<aside>" +
        i("collapse", "Toggle sidebar", "panel-left") +
        bar +
        tool("Library", "book-open") +
        "</aside>") +
    '<main><div class="crumb">' +
    row(
      i("menu", "Browse studio", "menu"),
      "<strong>Mira Vale</strong> / " + page,
      tag("Draft r" + r),
    ) +
    "<small>SCRIPTED　 /　 " +
    dir +
    " · " +
    dirs["ABC".indexOf(dir)] +
    "</small></div>" +
    content +
    '</main></div><div class="mobile">' +
    bar +
    "</div></div>";
  if (page === "Templates") cards();
  if (page === "Artwork") sheet();
}
function site(m = d, edit = false) {
  let n = m.cover,
    style = m.style,
    source = m.source[n] ?? n,
    dark = [2, 9, 10].includes(style);
  let cover =
    '<button class="hero ' +
    (edit && focus === "Cover" ? "selected" : "") +
    '" data-act="' +
    (edit ? "focus:Cover" : "inspect:" + n) +
    '" style="width:' +
    m.size +
    '%"><img src="' +
    path +
    "art/" +
    work[source].source +
    '.jpg" alt="' +
    esc(work[source].alt) +
    '" style="object-position:' +
    m.x +
    "% " +
    m.y +
    "%;object-fit:" +
    (m.crop ? "cover" : "contain") +
    '"></button>';
  return (
    '<article class="web layout' +
    style +
    '" style="--paper:' +
    (dark ? "#191917" : m.bg) +
    ";--text:" +
    (dark ? "#fff" : m.ink) +
    ";--face:" +
    m.font +
    ";--space:" +
    m.gap +
    "px;text-align:" +
    m.align +
    '"><div class="head"><button data-act="' +
    (edit ? "focus:Title" : "goto:Editor") +
    '" class="' +
    (edit && focus === "Title" ? "selected" : "") +
    '">' +
    esc(m.heading) +
    "</button><div>" +
    b("goto:Artwork", "Work") +
    b("about", "About") +
    b("contact", "Contact") +
    "</div></div>" +
    cover +
    '<div class="legend"><span>' +
    esc(m.details[n]?.name || work[n].title) +
    "　 /　" +
    work[n].year +
    "</span><span>01　 —　 05</span></div>" +
    (m.added ? "<h3>" + esc(m.added) + "</h3>" : "") +
    '<div class="strip">' +
    m.order
      .map(
        (n) =>
          '<button data-act="' +
          (edit ? "pick:" + n : "inspect:" + n) +
          '">' +
          img(n, "", m) +
          "</button>",
      )
      .join("") +
    "</div></article>"
  );
}
const canvas = (edit = false) =>
  '<div class="canvas" style="max-width:' +
  { Desktop: "100%", Tablet: "740px", Mobile: "365px" }[width] +
  ";zoom:" +
  zoom / 100 +
  '">' +
  site(d, edit) +
  "</div>";
const sizes = () =>
  row(
    ...["Desktop", "Tablet", "Mobile"].map((n, k) =>
      i(
        "width:" + n,
        n,
        ["monitor", "tablet", "smartphone"][k],
        width === n ? "active" : "",
      ),
    ),
  );
function home() {
  const info =
    '<div class="line"><div><small>PORTFOLIO　 /　 01</small><h1>Selected works</h1></div>' +
    sizes() +
    b("goto:Editor", "Edit site", "pencil") +
    "</div>";
  const rail =
    '<div class="rail"><small>STUDIO NOTES</small><h2>Welcome back,<br>Mira.</h2><p>Continue your homepage or start with a new work.</p>' +
    b("goto:Assistant", "Ask Sedani", "messages-square", "solid") +
    "<hr>" +
    tag("20 originals", "live") +
    img(0) +
    b("goto:Artwork", "Open artwork", "arrow-right") +
    b("goto:History", "Revisions", "history") +
    "</div>";
  const deck =
    '<div class="deck">' +
    row(
      tag("●　PROOF 0" + (d.cover + 1), "pending"),
      i("prev", "Previous cover", "arrow-left"),
      i("next", "Next cover", "arrow-right"),
    ) +
    row(
      ...[10, 11, 12, 13].map(
        (n) => '<button data-act="pick:' + n + '">' + img(n) + "</button>",
      ),
    ) +
    "</div>";
  return (
    info +
    '<div class="home">' +
    (dir === "A" ? rail : "") +
    '<div class="stage">' +
    canvas() +
    (dir === "C" ? deck : "") +
    "</div></div>" +
    command(true)
  );
}
const diff = (a, z) =>
  Object.keys(z)
    .filter((k) => JSON.stringify(a[k]) !== JSON.stringify(z[k]))
    .map((k) =>
      esc(k + " · " + JSON.stringify(a[k]) + " → " + JSON.stringify(z[k])),
    )
    .join("<br>") || "No differences";
function save(m, why) {
  if (!owner()) return toast("Owner required");
  undos.push(d);
  redos = [];
  d = m;
  r++;
  log.push("r" + r + " · " + why);
  plan = approval = null;
}
function propose(
  change,
  note,
  channel = page === "WhatsApp" ? "phone" : "studio",
) {
  if (!owner()) return toast("Owner verification required");
  if (d.lock && change.font && change.font !== d.font)
    return toast("Typography locked");
  approval = null;
  plan = { m: { ...d, ...change }, note, r, channel };
  reply = note;
  if (channel === "phone") remote.push(note);
  if (!["WhatsApp", "Assistant"].includes(page)) go("Assistant");
  else render();
}
const sample = [
  "Make the background darker",
  "Use the second template",
  "Replace this painting",
  "Try a lighter background",
  "Show me another design",
];
function command(floating = false) {
  return (
    '<form class="command ' +
    (floating ? "floating" : "") +
    '">' +
    i("attach", "Attach images", "paperclip") +
    '<textarea rows="1" aria-label="Ask Sedani" placeholder="Ask Sedani to change your site…"></textarea>' +
    i("voice", "Voice preview", "mic") +
    '<button aria-label="Send" class="send">' +
    glyphs["arrow-up"] +
    "</button></form>"
  );
}
function convo(phone = false) {
  return (
    '<div class="thread">' +
    row(
      mark,
      "<strong>" +
        (phone ? "Sedani on WhatsApp" : "Studio assistant") +
        "</strong>",
      i("full", "Full conversation", "maximize"),
    ) +
    (phone
      ? ""
      : sel(
          "context",
          [
            ...new Set([
              context,
              "Home / Cover",
              "Page / Home",
              "Collection / Landscapes",
              "Artwork / " + title(chosen),
              "Section / Gallery",
            ]),
          ],
          context,
        )) +
    '<div class="log">' +
    (phone ? remote : log)
      .slice(-4)
      .map((x) => "<p>" + esc(x) + "</p>")
      .join("") +
    "</div>" +
    (busy
      ? '<progress aria-label="Preparing proposal"></progress><p><span class="typing">Preparing preview…</span></p>' +
        b("cancel", "Cancel")
      : "<p>" + esc(reply || "What would you like to change?") + "</p>") +
    (failure ? b("retry", "Retry") : "") +
    (attachments.length
      ? row(...attachments.map((x) => img(x, "thumb")))
      : "") +
    (plan
      ? "<small>" +
        esc(plan.note) +
        " · DRAFT r" +
        plan.r +
        "</small><p>" +
        diff(d, plan.m) +
        "</p>" +
        row(
          b("apply", "Apply to draft", "check", "solid"),
          b("reject", "Reject"),
          b("alternate", "Try another"),
          b("comparison", "Compare"),
        )
      : "") +
    (phone
      ? row(
          b("painting", "Send painting"),
          b("correct", "Correct cover"),
          b("ask:1", "Template 2"),
          b("undo", "Undo"),
          b("interrupt", "Interrupt"),
          b("request", "Review release"),
        )
      : row(
          ...sample.map((t, k) => b("ask:" + k, t)),
          b("sequence", "Reverse gallery"),
          b("interrupt", "Simulate failure"),
          b("goto:History", "All activity"),
        )) +
    (approval ? confirmView() : "") +
    command() +
    "</div>"
  );
}
function assistant() {
  return (
    '<div class="split conversation">' +
    convo() +
    "<div>" +
    row(
      b("goto:Editor", "Manual edit", "sliders-horizontal"),
      sizes(),
      tag(plan ? "Proposed" : "Current draft"),
    ) +
    (plan ? site(plan.m) : canvas()) +
    "</div></div>"
  );
}
function say(txt) {
  if (busy) return;
  if (!owner()) return toast("Owner required");
  if (page === "WhatsApp" && !paired) return;
  if (txt.toLowerCase() === "yes, publish") return release();
  if (!["Assistant", "WhatsApp"].includes(page)) {
    location.hash = dir + "/Assistant";
    window.addEventListener("hashchange", () => say(txt), { once: true });
    return;
  }
  const t = txt.toLowerCase(),
    phone = page === "WhatsApp";
  (phone ? remote : log).push("You · " + txt);
  if (t.includes("publish")) return request();
  if (t.includes("undo")) return action("undo");
  if (t.includes("redo")) return action("redo");
  const start = r;
  busy = setTimeout(() => {
    busy = 0;
    if ((phone && !paired) || r !== start || !owner()) {
      reply = "Draft or rights changed. Review and retry.";
      render();
      return;
    }
    if (/reverse|reorder/.test(t) && context.includes("Collection"))
      propose(
        { order: [...d.order].reverse() },
        "Home gallery only · collection source untouched",
      );
    else if (/dark|light/.test(t) && [2, 9, 10].includes(d.style)) {
      reply =
        "This layout protects its background. Choose another layout first.";
      render();
    } else if (/dark|light/.test(t))
      propose(
        t.includes("dark")
          ? { bg: "#262725", ink: "#ffffff" }
          : { bg: "#fffdf8", ink: "#171714" },
        "Site · background and legibility",
      );
    else if (/template|another|photo/.test(t))
      propose(
        {
          style: t.includes("photo")
            ? 2
            : t.includes("another")
              ? (d.style + 1) % 12
              : 1,
        },
        "Site · layout only",
      );
    else if (/gallery|collection/.test(t) && context.includes("Gallery"))
      propose({ order: [...d.order].reverse() }, "Gallery · reverse sequence");
    else if (/replace|homepage|cover|painting|add this/.test(t))
      propose(
        { cover: attachments[0] ?? (chosen === d.cover ? next() : chosen) },
        "Home · one placement only",
      );
    else {
      reply = "Which work or page? Select a target and try a suggestion.";
      render();
    }
  }, 480);
  render();
}
function request() {
  if (plan || !owner() || busy)
    return toast("Finish the proposal and verify ownership first");
  approval = {
    r,
    until: Date.now() + 120000,
    phone: page === "WhatsApp",
    snapshot: JSON.stringify(d),
  };
  render();
}
function confirmView() {
  return (
    '<section class="card">' +
    tag("Entire draft r" + r + " · 2 min", "pending") +
    "<p>" +
    diff(live, d) +
    "</p>" +
    row(
      b(
        "release",
        approval.phone ? "Yes, publish" : "Confirm simulation",
        "check",
        "solid",
      ),
      b("expire", "Expire"),
      b("cancel", "Cancel"),
    ) +
    "</section>"
  );
}
function release() {
  if (
    !approval ||
    !owner() ||
    approval.r !== r ||
    approval.until <= Date.now() ||
    approval.snapshot !== JSON.stringify(d) ||
    approval.phone !== (page === "WhatsApp") ||
    (approval.phone && !paired) ||
    plan ||
    busy
  ) {
    approval = null;
    render();
    return toast("Invalid review. Nothing published.");
  }
  live = d;
  approval = null;
  reply = "Simulation receipt · r" + r + " published";
  log.push(reply);
  if (page === "WhatsApp") remote.push(reply);
  render();
  toast(reply);
}
function review() {
  return (
    "<h1>Release proof</h1><p>Entire saved fixture · r" +
    r +
    " / Simulation only</p><p>" +
    diff(live, d) +
    "</p>" +
    (plan
      ? b("goto:Assistant", "Resolve pending proposal")
      : approval
        ? confirmView()
        : b("request", "Review all changes", "arrow-right", "solid")) +
    grid(
      "<div><h3>Live simulation</h3>" + site(live) + "</div>",
      "<div><h3>Draft r" + r + "</h3>" + site() + "</div>",
    )
  );
}
const range = (k, v, min = 0, max = 100) =>
  f(
    k + " " + v,
    '<input type="range" min="' +
      min +
      '" max="' +
      max +
      '" data-key="' +
      k +
      '" value="' +
      v +
      '">',
  );
const input = (k, v, type = "text") =>
  f(
    k,
    '<input type="' + type + '" data-key="' + k + '" value="' + esc(v) + '">',
  );
function editor() {
  return (
    row(
      sel("screen", ["Home", "About", "Contact"], screen),
      sizes(),
      sel("zoom", [60, 80, 100], zoom, "Zoom"),
      b("goto:Assistant", "Ask about selection", "messages-square"),
      b("goto:History", "History"),
      tag("Session r" + r),
    ) +
    '<div class="split editor"><div class="stage">' +
    (screen === "Home"
      ? canvas(true)
      : card(
          screen,
          "Mira Vale · " +
            (screen === "About"
              ? "Studies of light and distance"
              : "mira@example.invalid"),
        )) +
    '</div><div class="rail"><small>HOME / LAYERS</small>' +
    row(
      ...["Title", "Cover", "Gallery"].map((t) =>
        b("focus:" + t, t, "", focus === t ? "active" : ""),
      ),
    ) +
    (focus === "Cover"
      ? "<h3>Cover · local only</h3>" +
        tag("Original unchanged", "live") +
        row(
          b("next", "Replace"),
          b("crop", d.crop ? "Contain" : "Crop"),
          b("inspect:" + d.cover, "Original"),
        ) +
        range("size", d.size, 30) +
        range("x", d.x) +
        range("y", d.y)
      : focus === "Title"
        ? input("heading", d.heading) +
          sel("align", ["left", "center", "right"], d.align)
        : "<p>Drag to exchange or move with arrows</p>" +
          d.order
            .map(
              (n, k) =>
                '<div draggable="true" data-drag="' +
                k +
                '">' +
                row(
                  img(n, "thumb"),
                  title(n),
                  i("move:" + k, "Move forward", "arrow-up"),
                ) +
                "</div>",
            )
            .join("")) +
    "<hr><small>ENTIRE WEBSITE</small>" +
    row(
      sel("font", ["News", "Inter", "Georgia"], d.font),
      b("lock", d.lock ? "Unlock" : "Lock type", d.lock ? "lock" : "lock-open"),
    ) +
    row(input("bg", d.bg, "color"), input("ink", d.ink, "color")) +
    range("gap", d.gap, 4, 60) +
    b("goto:Templates", "Switch layout") +
    b("section", "Section library") +
    "</div></div>"
  );
}
function artwork() {
  return (
    "<h1>Artwork</h1>" +
    row(
      sel("group", ["All works", "Studies", "Landscapes"], group),
      b("list", list ? "Grid" : "List"),
      b("batch", "Batch upload", "upload", "solid"),
      tag("20 originals · fixture"),
    ) +
    row(
      ...["Studies", "Landscapes"].map(
        (x, k) =>
          '<button data-act="collection:' +
          k +
          '">' +
          img(k * 10, "thumb") +
          x +
          " · 10</button>",
      ),
    ) +
    '<p>Choose a work to inspect its credits, placements and rights.</p><div id="sheet"></div>'
  );
}
function sheet() {
  $("#sheet").innerHTML =
    '<div class="' +
    (list ? "list" : "works") +
    '">' +
    work
      .map((x, k) =>
        group !== "All works" && k < 10 !== (group === "Studies")
          ? ""
          : '<button data-act="inspect:' +
            k +
            '">' +
            img(k) +
            "<span>" +
            esc(title(k)) +
            "　 / " +
            x.id +
            "</span></button>",
      )
      .join("") +
    "</div>";
}
function inspect(n) {
  chosen = n;
  context = "Artwork / " + title(n);
  let x = work[n];
  dialog(
    '<div class="split"><div>' +
      img(n) +
      "</div><div><h2>" +
      esc(title(n)) +
      "</h2>" +
      tag("Original " + x.id + " retained") +
      "<p>" +
      x.dimensions +
      " · " +
      x.medium +
      " · " +
      x.year +
      "</p><p>Credits · " +
      x.credits +
      " / Public fixture only</p><p>Draft uses · " +
      placements(n) +
      "</p>" +
      input("name", title(n)) +
      "<p>Shared title · changes every usage. Sample rights allow design review only.</p>" +
      row(
        b("pick:" + n, "Use on Home", "plus"),
        b("replace:" + n, "Change shared source"),
        b("original:" + n, "Original file"),
        b("askWork", "Ask about work"),
      ) +
      "</div></div>",
    true,
  );
}
function placements(n) {
  return (
    [
      d.cover === n ? "Home / Cover" : "",
      d.order.includes(n) ? "Home / Gallery" : "",
    ]
      .filter(Boolean)
      .join(", ") || "Library only"
  );
}
const groups = [
  "Painter",
  "Illustrator",
  "Photographer",
  "Fashion",
  "Photographer",
  "Illustrator",
  "Graphic",
  "Architect",
  "Sculptor",
  "Digital",
  "Motion",
  "Interior",
];
function templates() {
  return (
    "<h1>Find a format.</h1>" +
    row(
      '<input placeholder="Search templates" aria-label="Search templates" id="search" value="' +
        esc(query) +
        '">',
      ...Object.entries({
        Profession: [...new Set(groups)],
        Category: ["Traditional", "Interactive"],
        Layout: ["Grid", "Feature"],
        Color: ["Light", "Dark"],
      }).map(([k, v]) => sel(k, [k, ...v], filters[k])),
      sel("mode", ["All", "Favorites", "Recent"], mode),
      b("archive", "17 studies"),
      b("effects", "Effects"),
    ) +
    '<div id="cards" class="works"></div>'
  );
}
function cards() {
  let interactive = [2, 4, 8, 10, 11];
  $("#cards").innerHTML =
    (mode === "Recent" ? recent : names.map((_, k) => k))
      .map((k) => {
        let meta = {
          Profession: groups[k],
          Category: interactive.includes(k) ? "Interactive" : "Traditional",
          Layout: [0, 1, 5, 6, 7, 9].includes(k) ? "Grid" : "Feature",
          Color: [2, 9, 10].includes(k) ? "Dark" : "Light",
        };
        if (
          !names[k].toLowerCase().includes(query.toLowerCase()) ||
          (mode === "Favorites" && !favorites.includes(k)) ||
          Object.keys(meta).some(
            (key) =>
              filters[key] &&
              filters[key] !== key &&
              filters[key] !== meta[key],
          )
        )
          return "";
        return (
          '<section><button data-act="template:' +
          k +
          '"><img src="' +
          path +
          "edition" +
          k +
          '.webp" alt="' +
          names[k] +
          '"></button>' +
          row(
            "<strong>" + names[k] + "</strong>",
            i(
              "fav:" + k,
              "Favorite " + names[k],
              "heart",
              favorites.includes(k) ? "active" : "",
            ),
          ) +
          "<small>" +
          meta.Category +
          " / " +
          (interactive.includes(k) ? "Motion optional" : "Static") +
          "</small></section>"
        );
      })
      .join("") || "<p>No matching templates.</p>";
}
function preview() {
  dialog(
    "<h2>" +
      names[theme] +
      "</h2>" +
      row(
        b("compact", small ? "Desktop" : "Mobile"),
        sel(
          "second",
          ["Single", ...names],
          names[second] || "Single",
          "Compare with",
        ),
        b("applyStyle", "Apply layout", "check", "solid"),
        b("close", "Cancel"),
      ) +
      '<p>Homepage study with your artwork. Dark layouts supply their own palette. Custom colors remain stored. Motion is optional.</p><div class="grid ' +
      (small ? "small" : "") +
      '">' +
      [theme, second]
        .filter((k) => k >= 0)
        .map((k) => site({ ...d, style: k }))
        .join("") +
      "</div>",
    true,
  );
}
function effects() {
  dialog(
    "<h2>Motion proof</h2>" +
      sel("effect", ["None", "Lift", "Reveal", "Spotlight"], effect) +
      range("level", level) +
      b("mobileFx", noMobile ? "Mobile off" : "Mobile on") +
      b("resetFx", "Restore") +
      '<div class="fx ' +
      effect +
      (noMobile ? " off" : "") +
      '" style="--amount:' +
      level +
      '">' +
      img(d.cover) +
      "</div><p>Local preview · original media untouched</p>",
  );
}
function whats() {
  return (
    "<h1>WhatsApp</h1>" +
    (!paired
      ? card(
          "Pair a phone",
          "Signed-in owner simulation. Check device code 4826 before granting ordinary release approval." +
            b("pair", "Verify device 4826", "check", "solid"),
        )
      : '<div class="split">' +
        convo(true) +
        "<div>" +
        row(
          tag("Linked · demo phone", "live"),
          b("unlink", "Disconnect"),
          tag("Delivered · simulation"),
        ) +
        site(plan?.m || d) +
        "</div></div>")
  );
}
function mcp() {
  return (
    "<h1>Connections</h1>" +
    grid(
      card(
        "Internal assistant",
        "Shared service · optional internal MCP tools for context.",
      ),
      card(
        "External reader",
        "Published site title only · 60 seconds. Proposal and write access unavailable." +
          row(
            b("grant", grant > Date.now() ? "Revoke" : "Grant read"),
            b("read", "Read title"),
            b("timeout", "Expire"),
          ),
      ),
      card(
        "Third-party folder",
        "Isolated sample · no account." + b("attach", "Select files"),
      ),
    ) +
    card("Activity", events.join("<br>") || "No reads yet")
  );
}
function analytics() {
  return (
    "<h1>Site insights</h1>" +
    tag("Synthetic · last 7 days vs prior week") +
    grid(
      ...[
        "Visitors|342 / 305",
        "Artwork views|941 / 821",
        "Inquiry activity|6 / 4",
        "Engaged visits|205 / 192",
        "Largest paint|2.1 s / 2.4 s",
        "Storage|1.2 GB of 5 GB",
      ].map((s) => card(...s.split("|"))),
    ) +
    grid(
      ...["Landscapes 62%", "Direct traffic 53%", "Mobile 74%"].map((s) =>
        card(
          s,
          '<progress aria-label="' +
            s +
            '" value="' +
            s.match(/\d+/)[0] +
            '" max="100"></progress>',
        ),
      ),
    )
  );
}
function ops() {
  return (
    "<h1>Operations</h1>" +
    tag("Separate staff specimen · synthetic", "restricted") +
    grid(
      ...[
        "Health / normal",
        "Errors / 2",
        "Failed jobs / 1",
        "Publication failures / 0",
        "Queued messages / 8",
        "Integrations / degraded",
        "Storage / 37%",
        "p95 save / 830 ms",
        "Support cases / 4",
        "Accounts / lookup restricted",
        "Audit / read only",
        "Usage / 25%",
        "Alert / connector timeout",
      ].map((x) => card(...x.split("/"))),
    ) +
    "<p>Staff actions disabled. No artist records exposed.</p>"
  );
}
function account() {
  return (
    "<h1>Account</h1>" +
    grid(
      card(
        "Sign-in demo",
        b("sign", "Continue with Google") + b("recover", "Recovery options"),
      ),
      card(
        "Preferences",
        prefs() +
          sel("profile", ["Owner", "Viewer"], profile) +
          input("Preference", localStorage.pref || "Prefer natural colors"),
      ),
      card(
        "Linked phone",
        paired
          ? b("disconnect", "Revoke lost phone")
          : tag("No active phone", "offline"),
      ),
      card("Private draft", "Domain and billing setup unavailable."),
    )
  );
}
function historyPage() {
  return (
    "<h1>Session history</h1>" +
    row(b("undo", "Undo"), b("redo", "Redo")) +
    log
      .map((x) => "<p>" + esc(x) + "</p>")
      .reverse()
      .join("")
  );
}
const guidance = [
  "Keep the framing neutral. Use the cut mark at 24 px or larger. Treat the palette as application chrome only.",
  "Use one primary action per decision. A destructive action opens confirmation. Name icon-only controls and announce task outcomes.",
  "Show the constraint beside the field. Keep a visible label and typed value after an error. Native control appearance varies by platform.",
  "Use Ctrl or Command + K to open destinations. Small screens keep the workspace bar within reach. Escape closes a dialog.",
  "Keep blocking failures inline. Pair status color with words. Announce transient outcomes without moving focus.",
  "Prefer lists for comparison. Give a chart its value and time window in text. Never combine artist and staff metrics.",
  "Use a short press response and one entry transition. Under reduced motion retain the final frame.",
  "Change the palette at the semantic level. Run npm run build after editing the JSON.",
];
function library() {
  const samples = {
    Identity:
      mark +
      "<h1>Artist first.</h1><p>Two offset cuts form an S from the space between prints. Inter for instructions. Newsreader for titles. Plex Mono for revision references.</p>" +
      row(
        ...[0, 4, 12, 19].map((n) => img(n, "thumb")),
        '<img class="thumb" alt="Monochrome motion study" src="' +
          path +
          'low3.webp">',
      ) +
      row(...extra.slice(1).map((t) => entry(dir, t))),
    Actions: row(
      b("ok", "Apply", "check", "solid"),
      b("closeDemo", "Cancel"),
      b("delete", "Remove", "trash-2", "danger"),
      i("menu", "Commands", "menu"),
      "<div>" +
        b("ok", "Save") +
        i("more", "Options", "chevron-down") +
        "</div>",
      b("toggle", "Selected", "heart", "active"),
      '<button disabled>Unavailable</button><button disabled aria-busy="true">Saving…</button>',
    ),
    Inputs: grid(
      input("Title", "Mira"),
      f("Message", "<textarea></textarea>"),
      input("Search", "", "search"),
      sel("Choice", ["A", "B"]),
      f(
        "Find",
        '<input list="choices"><datalist id="choices"><option>Landscape</option><option>Still life</option></datalist>',
      ),
      f(
        "Pick multiple",
        "<select multiple><option>Print</option><option>Web</option></select>",
      ),
      ...["checkbox", "radio", "radio", "switch"].map((t, j) =>
        f(
          t + " " + j,
          "<input " +
            (t === "switch"
              ? 'role="switch" type="checkbox"'
              : 'type="' + t + '"') +
            ' name="demo">',
        ),
      ),
      range("Amount", 40),
      input("Paint", "#164733", "color"),
      input("Count", 4, "number"),
      input("Day", "2027-01-01", "date"),
      f("Read only", '<input readonly value="Edition">'),
      f("Unavailable", "<input disabled>"),
      '<label>Required<input required aria-invalid="true" aria-describedby="err"><span id="err">Enter a title</span></label>',
      f("File", '<input type="file">'),
      b("batch", "Drop images", "upload"),
    ),
    Navigation: row(
      b("back", "Back", "arrow-left"),
      b("menu", "Workspace switcher"),
      b("palette", "Commands"),
      b("more", "Context menu"),
      b("drawer", "Drawer"),
      b("collapse", "Collapse side"),
      b("prevPage", "Previous"),
      '<output id="num">1</output>',
      b("nextPage", "Next"),
    ),
    Feedback:
      row(
        b("ok", "Toast"),
        b("delete", "Confirmation"),
        b("drawer", "Notifications"),
        '<button popovertarget="pop">Popover</button><div popover id="pop">Draft saved</div>',
        '<progress aria-label="Processing"></progress><progress value=".6" aria-label="Upload"></progress>',
      ) +
      '<div class="skeleton"></div>' +
      grid(
        ...[
          "success",
          "warning",
          "error",
          "info",
          "draft",
          "live",
          "pending",
          "offline",
          "restricted",
          "disabled",
        ].map((t) => tag(t, t)),
      ) +
      card("No images", "Attach an image to start.") +
      card("Connection lost", b("ok", "Try again")),
    Data:
      row(
        mark,
        tag("Collection"),
        b("sort", "Sort"),
        b("goto:Analytics", "Charts & metrics"),
        b("goto:Artwork", "Filters & lists"),
      ) +
      "<table><caption>Recent activity</caption><tr><th>Work</th><th>Status</th></tr>" +
      [1, 2, 3]
        .sort((a, b) => (sort ? b - a : a - b))
        .map((n) => "<tr><td>" + title(n) + "</td><td>Draft</td></tr>")
        .join("") +
      "</table>",
    Motion: row(
      b("effects", "Motion preview"),
      b("ask:0", "Processing"),
      b("template:2", "Template switch"),
      b("inspect:0", "Inspect original"),
    ),
    Tokens:
      '<a href="packages/tokens/system.json">Machine-readable tokens ↗</a>' +
      Object.entries(tokens)
        .map(
          ([type, set]) =>
            "<h3>" +
            type +
            "</h3>" +
            grid(
              ...Object.entries(set).map(
                ([k, v]) =>
                  '<p><span class="chip" style="background:var(--' +
                  k +
                  ')"></span>' +
                  k +
                  " · " +
                  v +
                  "</p>",
              ),
            ),
        )
        .join(""),
  };
  return (
    "<h1>Library</h1>" +
    row(
      ...sections.map((x) => b("tab:" + x, x, "", panel === x ? "active" : "")),
    ) +
    card(
      panel,
      "<p>" + guidance[sections.indexOf(panel)] + "</p>" + samples[panel],
    ) +
    card(
      "Implementation",
      "Use btn(action, label, icon, variant), field(label, control), select(key, choices, current), tag(text, state). Hover, press or tab through live controls. See the " +
        '<a href="docs/Phase11B.md">component guide</a>.',
    )
  );
}
function batch() {
  dialog(
    '<h2>Intake · simulation</h2><label id="drop">Drop JPEG, PNG or WebP here<input id="files" type="file" accept="image/*" multiple></label><progress aria-label="Batch" value="0"></progress><div id="results"></div><p>No files transmitted or saved. Name and size used for sample duplicates.</p>',
  );
}
function files(xs) {
  let result = $("#results");
  if (!result) return;
  result.innerHTML = [...xs]
    .map((x) => {
      let key = x.name + x.size,
        status = !["image/jpeg", "image/png", "image/webp"].includes(x.type)
          ? "Unsupported · choose JPEG, PNG or WebP"
          : uploaded.includes(key)
            ? "Duplicate"
            : "Processing complete";
      if (status === "Processing complete") uploaded.push(key);
      return "<p>" + esc(x.name) + " · " + status + "</p>";
    })
    .join("");
  $("dialog progress").value = 1;
}
function action(str) {
  let [a, v, t] = str.split(":"),
    n = +v;
  if (a === "go") {
    modal.close();
    return go(t, v);
  }
  if (a === "goto") {
    modal.close();
    return go(v);
  }
  if (a === "close") return modal.close();
  if (a === "menu" || a === "drawer" || a === "more" || a === "palette") {
    dialog(
      "<h2>Workspace</h2>" +
        prefs() +
        menu() +
        "<p>Demo · no pending notifications</p>",
    );
    if (a === "drawer") modal.className = "drawer";
    return;
  }
  if (a === "full")
    return dialog(
      "<h2>Conversation</h2>" +
        (page === "WhatsApp" ? remote : log)
          .map((x) => "<p>" + esc(x) + "</p>")
          .join("") +
        command(),
      true,
    );
  if (a === "back") return go("Home");
  if (a === "toggle") {
    let el = $("[data-act=toggle]");
    el.setAttribute("aria-pressed", el.classList.toggle("active"));
    return;
  }
  if (a === "nextPage" || a === "prevPage")
    return ($("#num").value = Math.max(
      1,
      +$("#num").value + (a === "nextPage" ? 1 : -1),
    ));
  if (a === "delete")
    return dialog(
      "<h2>Remove sample?</h2>" + b("close", "Cancel") + b("ok", "Remove"),
    );
  if (a === "sign" || a === "recover" || a === "about" || a === "contact")
    return dialog(
      "<h2>Design preview</h2>" +
        {
          sign: "Google sign-in simulation. Choose your first work.",
          recover: "Verify a second factor or recovery address.",
          about: "Mira Vale · Studies of light",
          contact: "mira@example.invalid",
        }[a],
    );
  if (a === "ok" || a === "closeDemo") {
    modal.close();
    return toast(a === "ok" ? "Demo complete" : "Cancelled");
  }
  if (a === "inspect") return inspect(n);
  if (a === "original")
    return dialog(
      '<img src="' +
        path +
        "art/" +
        work[n].source +
        '.jpg" alt="' +
        esc(work[n].alt) +
        '">' +
        "<p>Original version · " +
        work[n].id +
        "</p>",
      true,
    );
  if (a === "replace")
    return dialog(
      "<h2>Replace all uses with " +
        esc(title(next(n))) +
        "?</h2><p>" +
        placements(n) +
        " · original kept</p>" +
        b("all:" + n, "Propose shared replacement"),
    );
  if (a === "all") {
    modal.close();
    return propose(
      { source: { ...d.source, [n]: next(n) } },
      "Shared work " + work[n].id + " · " + placements(n),
    );
  }
  if (a === "askWork") {
    modal.close();
    return go("Assistant");
  }
  if (a === "archive")
    return dialog(
      "<h2>Experimental archive</h2>" +
        grid(
          ...Array.from(
            { length: 17 },
            (_, k) =>
              '<img loading="lazy" src="' +
              path +
              "archive/" +
              (k + 1) +
              '.webp" alt="Study ' +
              (k + 1) +
              '">',
          ),
        ) +
        '<a href="' +
        path +
        'studio.html#Templates">Working Objects classifications ↗</a>',
      true,
    );
  if (a === "template") {
    theme = n;
    recent = [n, ...recent.filter((k) => k !== n)];
    return preview();
  }
  if (a === "compact") {
    small = !small;
    return preview();
  }
  if (a === "effects" || a === "mobileFx" || a === "resetFx") {
    if (a === "mobileFx") noMobile = !noMobile;
    if (a === "resetFx") {
      effect = "None";
      level = 50;
      noMobile = true;
    }
    return effects();
  }
  if (a === "section")
    return dialog(
      "<h2>Add a section</h2>" +
        row(
          ...["Exhibition", "Statement", "Contact"].map((x) =>
            b("add:" + x, x),
          ),
        ),
    );
  if (a === "comparison")
    return dialog(
      grid(site(), site(plan.m)) + "<p>" + diff(d, plan.m) + "</p>",
      true,
    );
  if (a === "attach")
    return dialog(
      "<h2>Attach samples</h2>" +
        row(
          ...[1, 2, 10, 12].map((x) =>
            b("attachWork:" + x, title(x) + " " + work[x].id),
          ),
        ) +
        "<p>Choose one or more, then close.</p>",
    );
  if (a === "attachWork") {
    attachments = [...new Set([...attachments, n])];
    modal.querySelector("p").textContent = attachments.length + " attached";
    render();
    return;
  }
  if (a === "voice")
    return dialog(
      "<h2>Voice rehearsal</h2>" +
        b("record", "Record sample", "mic") +
        "<p>No microphone access</p>",
    );
  if (a === "record")
    return dialog("<h2>Recording simulation ●</h2>" + b("stop", "Stop"));
  if (a === "stop")
    return dialog(
      "<p>Transcript · Make the background darker</p>" + b("ask:0", "Send"),
    );
  if (a === "batch") return batch();
  if (a === "ask" || a === "retry") {
    modal.close();
    failure = false;
    return say(sample[n || 0]);
  }
  if (a === "request") return request();
  if (a === "disconnect") {
    approval = null;
    paired = false;
    remote = [];
    if (plan?.channel === "phone") plan = null;
    return go("Account");
  }
  if (a === "release") return release();
  if (a === "sequence")
    return propose(
      { order: [...d.order].reverse() },
      "Home / Gallery · reverse order",
    );
  if (a === "painting") {
    attachments = [2];
    return say("Add this painting to my homepage.");
  }
  if (a === "alternate" && plan?.note.includes("background"))
    return propose(
      { bg: "#20382e", ink: "#ffffff" },
      "Site · dark pine alternative",
    );
  if (a === "alternate" && plan?.note.includes("layout"))
    return propose(
      { style: (plan.m.style + 1) % 12 },
      "Site · alternative layout",
    );
  if (a === "correct" || a === "alternate")
    return propose(
      { cover: next(plan?.m.cover ?? d.cover) },
      "Correction · Home cover only",
    );
  if (a === "interrupt") {
    clearTimeout(busy);
    busy = 0;
    failure = true;
    reply = "Interrupted. Retry the dark background demo.";
  }
  if (a === "expire" && approval) approval.until = 0;
  if (a === "cancel" || a === "reject") {
    clearTimeout(busy);
    busy = 0;
    plan = approval = null;
    reply = "Cancelled. Draft unchanged.";
  }
  if (a === "pair" || a === "unlink") {
    if (a === "pair" && plan)
      return toast("Resolve pending Studio changes first");
    if (!owner()) return toast("Verify owner");
    paired = a === "pair";
    approval = null;
    if (!paired) {
      clearTimeout(busy);
      busy = 0;
      if (plan?.channel === "phone") plan = null;
      remote = [];
      attachments = [];
    }
    reply = "";
  }
  if (
    a === "apply" &&
    !busy &&
    plan &&
    plan.r === r &&
    owner() &&
    (plan.channel !== "phone" || paired)
  ) {
    save(plan.m, plan.note);
    reply = "Applied to draft r" + r;
    attachments = [];
  }
  if (a === "undo" || a === "redo") {
    if (!owner()) return toast("Owner required");
    let back = a === "undo",
      q = back ? undos : redos;
    if (!q.length) return toast("No further history");
    (back ? redos : undos).push(d);
    d = q.pop();
    plan = approval = null;
    log.push(a + " · r" + ++r);
    reply = "Draft r" + r + " · live unchanged";
  }
  if (a === "grant" || a === "timeout") {
    if (!owner()) return toast("Verify owner");
    grant = grant > Date.now() || a === "timeout" ? 0 : Date.now() + 60000;
    events.push(grant ? "Title read granted" : "Revoked or expired");
  }
  if (a === "read")
    events.push(
      owner() && grant > Date.now()
        ? "Read · " + esc(live.heading)
        : "Access denied",
    );
  if (a === "sort") sort = !sort;
  if (a === "tab") panel = v;
  if (a === "collapse") collapsed = !collapsed;
  if (a === "width") width = v;
  if (a === "focus") {
    focus = v;
    context = "Section / " + v;
    screen = "Home";
  }
  if (a === "collection") {
    group = n ? "Landscapes" : "Studies";
    context = "Collection / " + group;
  }
  if (a === "list") list = !list;
  if (a === "fav")
    favorites = favorites.includes(n)
      ? favorites.filter((x) => x !== n)
      : [...favorites, n];
  if (
    [
      "applyStyle",
      "pick",
      "prev",
      "next",
      "add",
      "lock",
      "crop",
      "move",
    ].includes(a)
  ) {
    modal.close();
    if (plan) return toast("Resolve proposal in Assistant first");
    let order = [...d.order];
    if (a === "move") {
      let x = (n + 3) % 4;
      [order[x], order[n]] = [order[n], order[x]];
    }
    const change = {
      applyStyle: { style: theme },
      pick: { cover: n },
      next: { cover: next(d.cover) },
      prev: { cover: (d.cover + 19) % 20 },
      add: { added: v },
      lock: { lock: !d.lock },
      crop: { crop: !d.crop },
      move: { order },
    }[a];
    save({ ...d, ...change }, a);
    if (a === "applyStyle" || page === "Artwork") return go("Editor");
  }
  render();
}
document.onclick = (e) => {
  let a = e.target.closest("[data-act]");
  if (!a) return;
  action(a.dataset.act);
  if (!modal.open && !a.isConnected)
    [...document.querySelectorAll("[data-act]")]
      .find((x) => x.dataset.act === a.dataset.act)
      ?.focus({ preventScroll: true });
};
document.onsubmit = (e) => {
  e.preventDefault();
  modal.close();
  say(e.target.querySelector("textarea").value);
};
document.onkeydown = (e) => {
  if (
    e.key === "Enter" &&
    e.target.matches("textarea") &&
    e.target.form &&
    !e.shiftKey
  ) {
    e.preventDefault();
    e.target.form.requestSubmit();
  }
  if ((e.ctrlKey || e.metaKey) && e.key === "k") {
    e.preventDefault();
    action("palette");
  }
};
document.oninput = (e) => {
  if (e.target.id === "search") {
    query = e.target.value;
    cards();
  }
};
document.onchange = (e) => {
  let el = e.target,
    k = el.dataset.key,
    v = el.value;
  if (el.id === "files") return files(el.files);
  if (!k) return;
  if (k === "Direction") return go(page, v);
  if (k === "Preference") {
    localStorage.pref = v;
    return toast("Saved on this browser only");
  }
  if (k === "Appearance") {
    tone = localStorage.tone = v;
    paint();
    return;
  }
  if (k === "second") {
    second = names.indexOf(v);
    return preview();
  }
  if (k === "effect" || k === "level") {
    if (k === "effect") effect = v;
    else level = +v;
    return effects();
  }
  if (k === "profile") {
    attachments = [];
    remote = [];
    profile = v;
    approval = null;
    paired = false;
    plan = null;
    grant = 0;
  } else if (k === "context") context = v;
  else if (k === "screen") screen = v;
  else if (k === "zoom") zoom = +v;
  else if (k === "group") group = v;
  else if (k === "mode") mode = v;
  else if (k === "name") {
    if (plan) {
      modal.close();
      return toast("Resolve proposal first");
    }
    save(
      { ...d, details: { ...d.details, [chosen]: { name: v } } },
      "Shared title",
    );
    modal.close();
  } else if (Object.hasOwn(d, k)) {
    if (plan || (k === "font" && d.lock))
      toast("Resolve proposal or unlock the property first");
    else save({ ...d, [k]: el.type === "range" ? +v : v }, k);
  } else filters[k] = v;
  render();
  document
    .querySelector('[data-key="' + k + '"]')
    ?.focus({ preventScroll: true });
};
let from;
document.ondragstart = (e) =>
  (from = e.target.closest("[data-drag]")?.dataset.drag);
document.ondragover = (e) => e.preventDefault();
document.ondrop = (e) => {
  e.preventDefault();
  if (e.target.closest("#drop")) return files(e.dataTransfer.files);
  let to = e.target.closest("[data-drag]")?.dataset.drag;
  if (from != null && to != null && !plan) {
    let order = [...d.order];
    [order[to], order[from]] = [order[from], order[to]];
    save({ ...d, order }, "Gallery order");
    render();
  }
  from = null;
};
nav();
