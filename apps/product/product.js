import {
  overrides,
  placedIds,
  coverWorks,
  reader,
  sample,
  studies,
  layout,
  style,
} from "./editions.js";
import {
  btn as b,
  icon as ic,
  field as f,
  select as sel,
  tag,
  row,
  grid,
  card,
  esc as h,
} from "../../packages/ui/index.js";
const base = "../../prototypes/phase-11a2/site/",
  seed = await fetch(base + "works.json").then((r) => r.json()),
  study = new URLSearchParams(location.search).get("study") === "1",
  key = study ? "sedani11e" : "sedani11c",
  $ = (s) => document.querySelector(s),
  root = $("#shell"),
  dlg = $("dialog"),
  copy = structuredClone,
  id = () => crypto.randomUUID(),
  names = [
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
  ],
  primary = ["Home", "Work", "Site", "Inbox"],
  more = [
    "Assistant",
    "Collections",
    "Templates",
    "Review",
    "History",
    "Settings",
    "Domains",
    "Analytics",
    "WhatsApp",
    "Connections",
    "Plan",
    "Account",
    "Support",
    "Visitor",
    "Staff",
  ];
const section = (type, art = 10) => ({
  id: id(),
  type,
  art,
  text: "New section",
  fit: "contain",
  x: 50,
  y: 50,
  lock: false,
  align: "left",
  cols: 3,
});
function initial() {
  const draft = {
    name: "Mira Vale",
    description: "Studies in distance and light",
    footer: "Mira Vale · Selected work",
    bg: "#fffdf8",
    fg: "#191913",
    font: "News",
    typeLock: false,
    gap: 24,
    theme: 0,
    effect: "None",
    art: seed.map((x, n) => ({
      ...x,
      n,
      src: base + "art/" + x.source + ".jpg",
      versions: [],
      rights: "Sample permission",
      available: "Available",
    })),
    groups: [
      { name: "Studies", ids: seed.slice(0, 10).map((_, n) => n) },
      { name: "Landscapes", ids: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19] },
    ],
    pages: [
      {
        title: "Home",
        slug: "/",
        items: [section("Image"), { ...section("Gallery"), group: 1 }],
      },
      {
        title: "Work",
        slug: "work",
        items: [
          { ...section("Gallery"), group: 1 },
          { ...section("Gallery"), group: 0 },
        ],
      },
      {
        title: "About",
        slug: "about",
        items: [
          {
            ...section("Text"),
            text: "I paint the hour between daylight and dusk.",
          },
        ],
      },
      { title: "Contact", slug: "contact", items: [section("Inquiry")] },
    ],
  };
  return {
    rev: 1,
    serial: 0,
    d: draft,
    live: study ? null : copy(draft),
    published: study ? 0 : 1,
    history: [],
    redo: [],
    releases: study ? [] : [copy(draft)],
    events: ["Opened sample portfolio"],
    chat: [],
    pair: false,
    grant: 0,
    activity: [],
    fav: [],
    recent: [],
    inbox: [
      {
        title: "Sunset · A11",
        artist: 10,
        email: "viewer@example.invalid",
        messages: ["Is a small print available?"],
        status: "Unread",
      },
    ],
    owner: true,
    plan: "Studio",
    auth: !study,
    domain: "",
    notices: true,
    tickets: [],
    admin: [],
    logs: [],
    online: true,
  };
}
const storage = new Map(),
  database = await new Promise((resolve) => {
    let q = indexedDB.open(study ? "sedani-media11e" : "sedani-media11c", 1);
    q.onupgradeneeded = () => q.result.createObjectStore("files");
    q.onsuccess = () => resolve(q.result);
    q.onerror = () => resolve(null);
  });
async function hydrate() {
  if (!database) return;
  await new Promise((resolve) => {
    let req = database.transaction("files").objectStore("files").openCursor();
    req.onsuccess = () => {
      let c = req.result;
      if (!c) return resolve();
      if (!storage.has(c.key)) storage.set(c.key, URL.createObjectURL(c.value));
      c.continue();
    };
    req.onerror = resolve;
  });
}
await hydrate();
// Read authority after the last startup await, before the first render.
let s = JSON.parse(localStorage.getItem(key) || "null") || initial(),
  d = s.d,
  p = 0,
  l = 0,
  route = "",
  width = "Desktop",
  modalView = false,
  chosen = 10,
  filters = {},
  query = "",
  order = "Newest",
  group = -1,
  marks = [],
  attachments = [],
  compare = -1,
  template = 0,
  phone = false,
  files = [],
  timer,
  review = null,
  showing = 0,
  loading = false,
  notice = "",
  fail = false,
  stale = false,
  pendingSecurity = null,
  exportAllowed = false,
  range = "7 days",
  tone = localStorage.tone || "System",
  staff = "",
  mode = "All",
  saved = true,
  override = false,
  thread = -1,
  drag,
  attempt = 0;

const src = (x) => (x?.src?.startsWith("blob:") ? storage.get(x.src) : x?.src);
const mark = '<img class="mark" src="../../packages/icons/mark.svg" alt="">',
  brand = '<a class="brand" href="#Home">' + mark + "Sedani</a>";
const main = (a, t, icon = "") => b(a, t, icon, "solid"),
  title = (a, t = "") =>
    '<div class="line"><h1>' + h(a) + "</h1>" + t + "</div>",
  txt = (k, label, v = "", type = "text", required = false) =>
    f(
      label,
      '<input name="' +
        k +
        '" type="' +
        type +
        '" value="' +
        h(v ?? "") +
        '" ' +
        (required ? "required" : "") +
        ">",
    ),
  check = (k, label, on = false) =>
    '<label class="check"><input type="checkbox" name="' +
    k +
    '" ' +
    (on ? "checked" : "") +
    ">" +
    label +
    "</label>",
  select = (k, label, ls, v) =>
    f(label, sel(k, ls, v, label).replace("data-key", "name")),
  form = (a, body, submit = "Save") =>
    '<form data-form="' +
    a +
    '">' +
    body +
    '<button class="solid">' +
    submit +
    "</button></form>",
  jump = (v, label = v) => b("go:" + v, label, "", v === route ? "active" : ""),
  bar = (...a) => row(...a.map((x) => jump(x))),
  warn = (t) => '<p class="alert">' + h(t) + "</p>";
function toast(t) {
  let e = $("[role=status]");
  e.textContent = t;
  clearTimeout(timer);
  timer = setTimeout(() => (e.textContent = ""), 3400);
}
dlg.addEventListener("close", () => {
  if (!dlg.open) dlg.replaceChildren();
});
function dialog(t, wide = false) {
  dlg.className = wide ? "wide" : "";
  dlg.innerHTML =
    '<div class="close">' + ic("close", "Close", "x") + "</div>" + t;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
function paint() {
  document.documentElement.dataset.tone =
    tone === "System"
      ? matchMedia("(prefers-color-scheme:dark)").matches
        ? "dark"
        : "light"
      : tone.toLowerCase();
}
paint();
matchMedia("(prefers-color-scheme:dark)").onchange = paint;
function persist() {
  if (stale || !s.online) {
    saved = false;
    return false;
  }
  try {
    let old = JSON.parse(localStorage.getItem(key));
    if ((old?.serial ?? 0) !== s.serial) {
      stale = true;
      saved = false;
      return false;
    }
    localStorage.setItem(key, JSON.stringify({ ...s, serial: s.serial + 1 }));
    s.serial++;
    saved = true;
    return true;
  } catch {
    saved = false;
    return false;
  }
}
function invalidateSession() {
  review = null;
  attempt++;
  loading = false;
  dlg.close();
  dlg.replaceChildren();
  toast("");
}
function canRecover() {
  try {
    const current = JSON.parse(localStorage.getItem(key));
    return Boolean(
      s.owner && s.auth && current?.auth && current.owner && !current.deleted,
    );
  } catch {
    return false;
  }
}
onstorage = (e) => {
  if (e.storageArea !== localStorage || (e.key !== key && e.key !== null))
    return;
  exportAllowed = (!stale || exportAllowed) && canRecover();
  stale = true;
  // Preserve inline work in memory only. Never commit over another tab.
  if (exportAllowed && route === "Site") {
    for (const field of root.querySelectorAll(
      '[contenteditable="true"][data-edit]',
    )) {
      const index = Number(field.dataset.edit);
      const target = d.pages[p]?.items[index];
      if (
        target?.type === "Text" &&
        !target.lock &&
        field.innerText !== target.text
      ) {
        d = structuredClone(d);
        d.pages[p].items[index].text = field.innerText;
        s.d = d;
        saved = false;
      }
    }
  }
  invalidateSession();
  render();
};

// Save the entire security change together. Never show a success surface on failure.
function endAccess(kind, retry = false) {
  invalidateSession();
  const signingOut = kind !== "revoke";
  pendingSecurity = kind;
  const previous = s;
  s = {
    ...previous,
    pair: false,
    proposal: previous.proposal?.phone ? null : previous.proposal,
    online: retry || previous.online,
    activity: [
      signingOut ? "Session ended" : "Phone revoked",
      ...previous.activity,
    ],
  };
  if (signingOut) {
    s.auth = false;
    s.grant = 0;
  }
  if (persist()) {
    pendingSecurity = null;
    notice = signingOut ? "Session ended" : "Phone revoked";
  } else s = previous;
  render();
}
function event(t) {
  s.events.unshift(t);
  s.events.length = Math.min(40, s.events.length);
}
function commit(m, note, history = true) {
  if (!s.owner || stale || s.deleted || !s.auth)
    return toast("Owner session required. Reload the saved state.");
  if (history) {
    s.history = [copy(d), ...s.history].slice(0, 8);
    s.redo = [];
  }
  d = s.d = m;
  s.rev++;
  review = null;
  event("r" + s.rev + " · " + note);
  persist();
  dlg.close();
  render();
}
function edit(note, fn) {
  let m = copy(d);
  fn(m);
  commit(m, note);
}
const visible = (a, reviewing = false) =>
  a &&
  d.art[a.n] &&
  !d.art[a.n].deleted &&
  (reviewing ||
    (d.art[a.n].visibility === "public" &&
      d.art[a.n].rights !== "Withdrawn" &&
      !d.art.some(
        (y) =>
          y.n !== a.n &&
          y.src === a.src &&
          (y.deleted || y.visibility !== "public" || y.rights === "Withdrawn"),
      ) &&
      a.visibility === "public" &&
      !a.deleted &&
      a.rights !== "Withdrawn"));
function image(a, cl = "", privateOK = false) {
  return !visible(a, privateOK)
    ? tag("Restricted", "restricted")
    : !src(a)
      ? warn("Media unavailable")
      : '<img class="' +
        cl +
        '" src="' +
        h(
          a.src.startsWith(base + "art/") && cl !== "large"
            ? "../studio/proofs/" +
                a.src.split("/").pop().replace(".jpg", ".webp")
            : src(a),
        ) +
        '" alt="' +
        h(a.alt || a.title) +
        '">';
}
const page = () => d.pages[p],
  item = () => page()?.items[l];
function uses(n, m = d, ids = placedIds(m, (i) => visible(m.art[i]))) {
  return m.pages
    .flatMap((x) =>
      x.items.map((z, j) =>
        (z.type === "Image" &&
          (z.art === n ||
            (visible(m.art[z.art]) &&
              coverWorks(m.theme, z, ids).includes(n)))) ||
        (z.type === "Gallery" && m.groups[z.group]?.ids.includes(n))
          ? x.title + " / " + z.type + " " + (j + 1)
          : "",
      ),
    )
    .filter(Boolean);
}
const editions = reader(visible, src);
let tablet = false;
function display(m = d, editing = false, pi = p) {
  if (!editing && !s.deleted)
    return editions.view(m, {
      page: pi,
      live: m === s.live && ["Visitor", "Reader"].includes(route),
    });
  m = style(m);
  const pg = m.pages[pi] || m.pages[0];
  if (!m || s.deleted) return warn("Restricted");

  const out = pg.items
    .map((z, j) => {
      let a = m.art[z.art],
        g = m.groups[z.group],
        part =
          z.type === "Image"
            ? '<div class="feature" style="--fit:' +
              z.fit +
              ";--pos:" +
              z.x +
              "% " +
              z.y +
              '%">' +
              image(a, "large") +
              "</div>" +
              (visible(a)
                ? "<figcaption>" +
                  h(a.title) +
                  "　 /　" +
                  h(a.year) +
                  "</figcaption>"
                : "")
            : z.type === "Text"
              ? "<h2 " +
                (editing && !z.lock
                  ? 'contenteditable="true" data-edit="' + j + '"'
                  : "") +
                ">" +
                h(z.text) +
                "</h2>"
              : z.type === "Gallery"
                ? "<h3>" +
                  h(g?.name || "Choose a collection") +
                  '</h3><div class="gallery" style="--cols:' +
                  z.cols +
                  '">' +
                  (g?.ids || [])
                    .filter((n) => visible(m.art[n]))
                    .map(
                      (n) =>
                        '<button data-act="' +
                        (editing ? "layer:" + j : "inquire:" + n) +
                        '">' +
                        image(m.art[n]) +
                        "</button>",
                    )
                    .join("") +
                  "</div>"
                : b("inquire:-1", "Send an inquiry");
      return (
        '<section style="text-align:' +
        z.align +
        '" ' +
        (editing ? 'class="' + (j === l ? "outline" : "") + '"' : "") +
        ">" +
        (editing
          ? b(
              "layer:" + j,
              j + 1 + " · " + z.type + (z.lock ? " · locked" : ""),
            )
          : "") +
        part +
        "</section>"
      );
    })
    .join("");
  return (
    '<article class="portfolio t' +
    m.theme +
    " fx" +
    (m.low ? "None" : m.effect) +
    '" style="--sheet:' +
    m.bg +
    ";--print:" +
    m.fg +
    ";--font:" +
    m.font +
    ";--gap:" +
    m.gap +
    'px"><div class="mast"><strong>' +
    h(m.name) +
    "</strong>" +
    row(...m.pages.map((x, j) => b("page:" + j, x.title))) +
    "</div>" +
    out +
    "<footer>" +
    h(m.footer) +
    "</footer></article>"
  );
}
function runPage(n) {
  if (route === n) {
    dlg.close();
    render();
  } else location.hash = n;
}
function nav() {
  dlg.close();
  review = null;
  staff = "";
  route = location.hash.slice(1) || "Home";
  if (route === "Visitor") p = 0;
  if (route === "WhatsApp") {
    attachments = [];
    chosen = 2;
  }
  query = "";
  group = -1;
  thread = -1;
  if (route !== "Collections" && route !== "Work") marks = [];
  mode = "All";
  filters = {};
  width = "Desktop";
  notice = "";
  render();
  scrollTo(0, 0);
}
function render() {
  editions.clear();
  if (stale || pendingSecurity) {
    review = null;
    const operation =
      pendingSecurity === "revoke" ? "Phone revocation" : "Sign-out";
    root.innerHTML =
      '<main class="product"><h1>Session paused</h1>' +
      (pendingSecurity
        ? warn(
            operation +
              " not saved. Access may still be active. " +
              (stale
                ? "Reload and repeat the action."
                : "Retry before leaving."),
          )
        : "") +
      (stale
        ? warn(
            "Storage changed. This preview is hidden. Reload the latest saved session.",
          ) +
          row(
            exportAllowed && !saved ? b("export", "Export unsaved copy") : "",
            b("reload", "Reload latest"),
          )
        : main("retrySecurity", "Reconnect and retry")) +
      "</main>";
    return;
  }
  if (!page()) p = 0;
  if (!item()) l = 0;
  if (study && route === "Discover") {
    root.innerHTML =
      '<main class="study"><small>SEDANI　 /　 FICTIONAL ARTISTS</small><h1>Find your starting point.</h1>' +
      row(
        jump("Start", "Create a portfolio"),
        s.auth ? jump("Templates", "Use my work") : "",
      ) +
      '<div id="catalog" class="works">' +
      names
        .map(
          (name, i) =>
            '<div><a href="#Edition' +
            i +
            '"><img src="covers/' +
            i +
            '.webp" loading="lazy" alt=""><h2>' +
            name +
            "</h2></a>" +
            h(studies[i][3]) +
            "</div>",
        )
        .join("") +
      "</div></main>";
    return;
  }
  if (
    s.deleted ||
    (!s.auth && !(study && /^Edition([0-9]|1[01])$/.test(route))) ||
    route === "Start"
  ) {
    root.innerHTML = auth();
    return;
  }
  if (/^Edition([0-9]|1[01])$/.test(route)) {
    const k = Number(route.slice(7));
    root.innerHTML =
      "<main>" +
      editions.view(sample(initial().d, k), { sample: true }) +
      '<p style="text-align:center">Synthetic study · ' +
      names[k] +
      (study
        ? ' · <a href="#Discover">All studies</a> · <a href="#Start">Start a portfolio</a></p></main>'
        : ' · <a href="#Templates">Explore all templates</a></p></main>');
    return;
  }
  if (route === "Reader") {
    root.innerHTML =
      "<main>" +
      visitor() +
      '<p><a href="#Templates">Back to studio</a></p></main>';
    return;
  }
  if (route === "Staff") {
    root.innerHTML = admin();
    return;
  }
  const views = {
    Home: home,
    Work: work,
    Site: editor,
    Inbox: inbox,
    Assistant: chat,
    WhatsApp: () => chat(true),
    Review: publish,
    Templates: templates,
    History: historyScreen,
    Settings: settings,
    Domains: domains,
    Collections: collections,
    Visitor: visitor,
    Analytics: analytics,
    Plan: billing,
    Account: account,
    Connections: connections,
    Support: support,
    Setup: setup,
  };
  if (!Object.hasOwn(views, route)) route = "Home";
  const nav =
    "<nav>" +
    primary
      .map((x, j) =>
        b(
          "go:" + x,
          x,
          ["house", "images", "panels-top-left", "messages-square"][j],
          route === x ? "active" : "",
        ),
      )
      .join("") +
    "</nav>";
  root.innerHTML =
    "<header>" +
    brand +
    nav +
    '<div class="tools">' +
    ic("go:Assistant", "Assistant", "sparkles") +
    ic("tone", "Appearance", "sun") +
    ic("menu", "All destinations", "menu") +
    main("go:Review", "Review") +
    '</div></header><main class="product"><div class="crumb">' +
    row(
      "<b>" + h(d.name) + "</b>",
      tag("Draft r" + s.rev),
      tag(
        !s.live
          ? "Unpublished"
          : d.private
            ? "Restricted"
            : "Live r" + s.published,
        s.live ? "live" : "offline",
      ),
    ) +
    row(
      "<small>SIMULATION　 /　 " +
        (saved && !stale ? "SAVED LOCALLY" : "UNSAVED") +
        "</small>",
      b("go:Account", s.owner ? "Owner" : "Viewer"),
    ) +
    "</div>" +
    (!saved
      ? warn("Unsaved in this tab. Reconnect or export before closing.") +
        row(b("retrySave", "Retry save"), b("export", "Export"))
      : "") +
    (notice ? warn(notice) : "") +
    views[route]() +
    '</main><div class="mobile">' +
    nav +
    "</div>";
  const log = $(".chat .transcript");
  if (log) log.scrollTop = log.scrollHeight;
  if (route === "Templates") catalog();
  if (route === "Work") paintWork();
  if (route === "Inbox" && thread < 0) messages();
}
function auth() {
  return (
    '<main class="entry"><div>' +
    brand +
    "<small>LOCAL DEMO / NO REAL CREDENTIALS</small><h1>" +
    (s.deleted ? "Sample cleared" : "A place for your work.") +
    "</h1><p>Start with a conversation or arrange your own gallery.</p>" +
    (s.deleted
      ? b("reset", "Start fresh sample")
      : row(
          main("resume", "Enter sample studio"),
          b("signup", "Sign up"),
          b("login", "Sign in"),
          b("recover", "Recover account"),
        )) +
    '<p><a href="' +
    base +
    "a.html" +
    (study ? "?study=1" : "") +
    '">Explore Print Lab ↗</a></p>' +
    (study
      ? row(
          jump("Discover", "All templates"),
          s.auth ? b("resetStudy", "Reset this study") : "",
        )
      : "") +
    "</div>" +
    (study
      ? '<img alt="Illustrated landscape" src="plates/0-0.webp">'
      : image(seed[10])) +
    "</main>"
  );
}
function setup() {
  return (
    title("Start with your work.") +
    "<p>Use fictional details. Start with 20 artworks, two collections and four pages. Blank starts a new page list.</p>" +
    form(
      "setup",
      grid(
        txt("name", "Display name", d.name, "text", true),
        txt(
          "disc",
          "Disciplines, separated by commas",
          "Painting, illustration",
        ),
        txt("goal", "What should visitors do?", "Explore my work"),
        txt("ref", "Reference website (never fetched)", "", "url"),
        select("style", "Mood", ["Gallery", "Editorial", "Cinematic"]),
        select("path", "Starting point", [
          "Conversation",
          "Blank",
          "Templates",
          "Upload",
        ]),
      ),
      "Continue",
    ) +
    jump("Home", "Skip setup")
  );
}
function home() {
  return (
    '<div class="line"><div><small>YOUR PORTFOLIO</small><h1>Welcome back, ' +
    h(d.name.split(" ")[0]) +
    ".</h1></div>" +
    row(
      b("upload", "Add artwork", "plus"),
      main("go:Site", "Edit website", "pencil"),
    ) +
    '</div><div class="layout"><div class="proof">' +
    display(d, false, 0) +
    '</div><div class="stack">' +
    card(
      "Ask Sedani",
      command() +
        row(
          b("sample:0", "Create a gallery"),
          b("sample:3", "Feature latest collection"),
        ),
    ) +
    card(
      "Next up",
      row(
        jump("Templates"),
        jump("Work", "Organize artwork"),
        jump("WhatsApp"),
        jump("Analytics"),
        jump(
          "Review",
          s.live
            ? diff(s.live, d).length + " pending fields"
            : "Review first publication",
        ),
        jump(
          "Inbox",
          s.inbox.filter((x) => x.status === "Unread").length + " unread",
        ),
        jump("Domains", s.domain || "Choose address"),
        jump("Connections", s.pair ? "Phone linked" : "Connect a service"),
      ),
    ) +
    card(
      "Last seven days · sample",
      "342 visits · 2.1 s largest paint<p>" +
        d.art.filter((x) => !x.deleted).length +
        " works · " +
        storageUsage() +
        "</p>" +
        jump("Analytics"),
    ) +
    card("Activity", activity(s.events.slice(0, 4)) + jump("History")) +
    "</div></div>"
  );
}
const activity = (xs) =>
  xs.map((t) => "<p>" + h(t) + "</p>").join("") || "No activity yet.";
function diff(a, z, path = "") {
  if (a === z) return [];
  if (a && z && typeof a === "object" && typeof z === "object")
    return [...new Set([...Object.keys(a), ...Object.keys(z)])].flatMap((k) =>
      diff(a[k], z[k], path + "/" + k),
    );
  return [
    path + " · " + JSON.stringify(a ?? "—") + " → " + JSON.stringify(z ?? "—"),
  ];
}
function exposure(m) {
  const works = placedIds(m, (i) => visible(m.art[i]));
  return (
    '<div class="exposure"><strong>' +
    h(m.name) +
    " · " +
    h(names[m.theme]) +
    "</strong><p>" +
    m.pages.map((pg) => h(pg.title)).join(" · ") +
    "</p><details><summary>" +
    works.length +
    " visible works · check titles and credits</summary>" +
    works
      .map(
        (n) =>
          "<p>" +
          h(m.art[n].title) +
          " — " +
          h(m.art[n].credits || "No credit") +
          "</p>",
      )
      .join("") +
    "</details><p>Only public placements can appear. Original files, setup notes, chat and inbox stay outside the visitor view. This is local simulation.</p></div>"
  );
}
// The paired phone must never receive raw storage records, even in nested diffs.
function phoneScope(m) {
  const eligible = (i) => visible(m.art[i]);
  const work = (i) => {
    if (!eligible(i)) return null;
    const { title, alt, credits, year } = m.art[i];
    return { title, alt, credits, year };
  };
  const { name, footer, theme, bg, fg, font, gap, effect } = m;
  return {
    name,
    footer,
    theme: names[theme],
    bg,
    fg,
    font,
    gap,
    effect,
    pages: m.pages.map(({ title, slug, items }) => ({
      title,
      slug,
      items: items.map(({ type, text, art, group, fit, x, y, cols }) => {
        if (type === "Image") return { type, work: work(art), fit, x, y };
        if (type === "Gallery")
          return {
            type,
            cols,
            works: (m.groups[group]?.ids || []).filter(eligible).map(work),
          };
        return { type, text };
      }),
    })),
  };
}
function changes(a, z) {
  if (route === "WhatsApp" && z?.pages) {
    if (!a) return "<p>First release · all pages</p>" + exposure(z);
    const lines = diff(phoneScope(a), phoneScope(z));
    return (
      '<div class="changes"><p>Public summary only. Review the full draft preview for styling and image changes. Private records omitted.</p>' +
      lines.map((x) => "<p>" + h(x) + "</p>").join("") +
      "</div>"
    );
  }
  if (!a && z?.pages) return "<p>First release · all pages</p>" + exposure(z);

  return (
    '<div class="changes">' +
    (diff(a, z)
      .map((x) => "<p>" + h(x) + "</p>")
      .join("") || "No pending changes") +
    "</div>"
  );
}
function command() {
  return (
    '<form data-form="ask" class="command">' +
    ic("upload", "Attach images", "paperclip") +
    '<textarea name="text" aria-label="Command" placeholder="Ask about your site…" rows="2" required></textarea>' +
    ic("voice", "Voice sample", "mic") +
    '<button aria-label="Send" class="send">↑</button></form>'
  );
}
const prompts = [
  "I am a painter. Create a premium contemporary art gallery website.",
  "Use the second design but make it darker.",
  "Keep the original typography.",
  "Move my latest collection to the homepage.",
  "Publish it.",
  "Add this painting to my homepage.",
  "Create a collection",
  "Update title and description",
  "Replace this image",
  "Regenerate this section",
];
function chat(phone = false) {
  if (phone && !s.pair)
    return (
      title("WhatsApp") +
      card(
        "Pair your sample device",
        "Check 4826 in your signed-in owner session. Ordinary draft changes and release approval only." +
          main("pair", "Confirm as owner"),
      )
    );
  let plan = s.proposal;
  return (
    title(
      phone ? "WhatsApp" : "Studio conversation",
      row(jump("Site", "Manual edit"), b("undo", "Undo"), b("redo", "Redo")),
    ) +
    '<div class="layout chat ' +
    (phone ? "phone" : "") +
    '"><div class="stack"><small>' +
    h(page().title) +
    " / " +
    h(item()?.type || "Page") +
    '　 ·　SCRIPTED</small><div class="transcript">' +
    (s.chat.length
      ? s.chat
          .slice(-5)
          .map(
            (line) =>
              '<p class="' +
              (line.startsWith("You ·") ? "mine" : "answer") +
              '">' +
              h(line) +
              "</p>",
          )
          .join("")
      : "<p>Choose a work or start with the sample collection. You’ll see a proposal before your site changes.</p>") +
    row(
      ...attachments
        .filter((n) => !phone || visible(d.art[n]))
        .map((n) => image(d.art[n], "thumb", !phone)),
    ) +
    b("chooseArt", "Choose artwork", "images") +
    "</div>" +
    (loading
      ? '<progress aria-label="Preparing"></progress>' + b("cancel", "Cancel")
      : /Interrupted|Cancelled|Session changed/.test(notice)
        ? b("retry", "Retry last command")
        : "") +
    (s.directions
      ? grid(
          ...(s.photos ? [2, 4, 11] : [0, 1, 2])
            .map((i) => names[i])
            .map(
              (t, n) =>
                '<button data-act="direction:' +
                n +
                '"><img alt="" src="' +
                "covers/" +
                names.indexOf(t) +
                '.webp">' +
                t +
                "</button>",
            ),
        )
      : "") +
    (plan
      ? card(
          plan.note + " · r" + plan.rev,
          changes(d, plan.m) +
            row(
              main("apply", "Apply to draft"),
              b("correct", "Correct painting"),
              b("compare", "Compare"),
              b("reject", "Reject"),
            ),
        )
      : "") +
    (review ? confirmBox() : "") +
    command() +
    row(
      b("publicScope", "What will be public?"),
      b("brief:3", "Phone preview"),
      phone
        ? b("sample:5", "Send painting")
        : b("sample:0", "Create a gallery"),
      b("sample:4", "Publish"),
    ) +
    '<details class="commands" open><summary>Scripted commands & recovery</summary>' +
    row(
      ...[
        "Show three photographic layouts",
        "Switch to Afterlight but keep my typography",
        "Keep this painting uncropped",
      ].map((x, i) => b("brief:" + i, x)),
    ) +
    row(
      ...prompts.map((t, n) =>
        n === 4 || n === (phone ? 5 : 0)
          ? ""
          : b(
              "sample:" + n,
              [
                "New gallery",
                "Second, darker",
                "Keep type",
                "Latest collection",
                "Publish",
                "Send painting",
                "New collection",
                "Edit details",
                "Replace",
                "Redo section",
              ][n],
            ),
      ),
    ) +
    row(
      b("transcript", "History"),
      b("interrupt", "Interrupt"),
      b("conflict", "Simulate conflict"),
      phone && s.releases.length > 1 && !s.proposal
        ? b("restore:1", "Review previous release")
        : "",
      phone ? b("revoke", "Revoke phone") : jump("WhatsApp"),
      phone ? b("device", "Switch device") : "",
      phone ? b("duplicate", "Redeliver") + b("delayed", "Delay message") : "",
      phone ? b("compressed", "Compressed image") : "",
    ) +
    '</details></div><div class="proof">' +
    tag(plan ? "Pending preview" : "Draft") +
    display(
      plan?.m || d,
      false,
      phone || plan?.note?.includes("Home") ? 0 : p,
    ) +
    "</div></div>"
  );
}
function say(text) {
  let phone = route === "WhatsApp";
  if (!s.owner || !s.auth || stale || (phone && !s.pair))
    return toast("Verify the owner first");
  if (text.trim().toLowerCase() === "yes, publish") return release();
  if (loading) return;
  if (/^(explain|show|what).*\b(public|visible|visitors)\b/i.test(text))
    return action("publicScope");
  if (/^(show|preview|how).*?(phone|mobile)\b|^phone preview/i.test(text))
    return dialog(
      '<div style="max-width:375px">' +
        display(s.proposal?.m || d, false, 0) +
        "</div>",
      true,
    );
  if (route !== "Assistant" && !phone) {
    runPage("Assistant");
    window.addEventListener("hashchange", () => say(text), { once: true });
    return;
  }
  review = null;
  notice = "";
  s.last = text;
  s.chat.push("You · " + text);
  s.chat = s.chat.slice(-40);
  let r = s.rev,
    stamp = ++attempt;
  loading = true;
  render();
  setTimeout(() => {
    if (stamp !== attempt) return;
    loading = false;
    if (
      !s.auth ||
      !s.owner ||
      r !== s.rev ||
      stale ||
      (phone && !s.pair) ||
      route !== (phone ? "WhatsApp" : "Assistant")
    ) {
      notice = "Session changed. Retry from a current draft.";
      render();
      return;
    }
    const t = text.toLowerCase(),
      m = copy(s.proposal?.m || d),
      z = m.pages[p]?.items[l];
    const named = names.findIndex((x) => t.includes(x.toLowerCase()));
    let note = "",
      answer = "";
    if (s.proposal && s.proposal.rev !== s.rev)
      answer = "Stale proposal. Reject and retry.";
    else if (
      /\b(no|not|never|without|except|don.t|avoid|exclude|instead)\b/.test(t) ||
      names.filter((x) => t.includes(x.toLowerCase())).length > 1 ||
      (/dark/.test(t) && /lighter|white/.test(t))
    )
      answer =
        "No new change. Separate conflicting instructions or choose one option.";
    else if (/everywhere|all placements|all appearances|shared source/.test(t))
      answer =
        "No change. To replace a shared original, open Work, inspect the artwork and review Replace everywhere.";
    else if (
      /^publish( (it|my website|my site|the site))?[.!]?$/i.test(t.trim())
    ) {
      if (s.proposal) answer = "Apply the proposal before release review.";
      else return request();
    } else if (/publish/.test(t))
      answer =
        "No release requested. Use Review to inspect all pages and works.";
    else if (/undo|redo/.test(t))
      answer =
        "Use Undo or Redo once per draft change. The live site stays unchanged.";
    else if (
      /three.*(design|layout|direction|photo)/.test(t) &&
      !t.includes("photo")
    ) {
      s.directions = true;
      s.photos = false;
      answer =
        "Choose Quiet Wall, Folio No. 1 or Afterlight. Nothing has been applied.";
    } else if (/three.*photo/.test(t)) {
      s.directions = true;
      s.photos = true;
      answer = "Choose Afterlight, Sequence or Room Guide.";
    } else if (/restore.*design/.test(t)) {
      const old = s.history.find((x) => x.theme !== m.theme);
      if (old) {
        layout(m, old.theme);
        note = "Previous format · " + names[m.theme];
      } else answer = "No earlier format";
    } else if (/more spacious/.test(t)) {
      const targets = m.pages
        .flatMap((pg) => pg.items)
        .filter((x) => x.type === "Gallery" && !x.lock);
      if (!targets.length) answer = "No unlocked galleries.";
      else {
        for (const x of targets)
          x.gutter = Math.min(100, (x.gutter ?? m.gap) + 16);
        note = "Spacing in " + targets.length + " unlocked galleries";
      }
    } else if (/uncropped/.test(t)) {
      if (z?.type !== "Image" || z.lock)
        answer = "Select an unlocked image in Site.";
      else {
        z.fit = "contain";
        note = "Selected image · contain";
      }
    } else if (/only (this|the selected) collection/.test(t)) {
      if (z?.type !== "Gallery" || z.lock || m.density)
        answer = "Select an unlocked gallery with local density.";
      else {
        z.cols = z.cols === 2 ? 3 : 2;
        note = "Selected gallery only";
      }
    } else if (/remove.*animation/.test(t)) {
      m.low = true;
      m.effect = "None";
      note = "Reduced motion on every page";
    } else if (/homepage.*cinematic/.test(t)) {
      let hero = m.pages[0].items.find((x) => x.type === "Image");
      if (!hero || hero.lock) answer = "An unlocked cover is required.";
      else {
        hero.cinema = true;
        note = "Home only · widescreen matte, original fit retained";
      }
    } else if (
      /keep everything else unchanged/.test(t) &&
      s.proposal &&
      named < 0
    ) {
      answer =
        "The current proposal remains unchanged. Review all listed differences.";
    } else if (
      named >= 0 ||
      /minimalist|fashion magazine/.test(t) ||
      (s.photos && /first|second|third/.test(t))
    ) {
      layout(
        m,
        named >= 0
          ? named
          : t.includes("minimalist")
            ? 0
            : t.includes("fashion")
              ? 3
              : t.includes("second")
                ? 4
                : t.includes("third")
                  ? 11
                  : 2,
      );
      if (/keep.*typ/.test(t)) {
        m.font = style(d).font;
        m.ownFont = true;
      }
      note = names[m.theme] + " · all pages, placements retained";
      s.photos = false;
      s.directions = false;
    } else if (t.includes("create") && /gallery|website|portfolio/.test(t)) {
      s.photos = false;
      s.directions = true;
      answer =
        "What should the site be called? Upload paintings or use the sample works and choose a direction.";
    } else if (/second|first design|third|darker/.test(t)) {
      if (/second|first design|third|template/.test(t)) {
        layout(m, t.includes("third") ? 2 : t.includes("first") ? 0 : 1);
        if (!m.pages[0].items.length)
          m.pages[0].items = [
            section("Image", chosen),
            { ...section("Gallery"), group: 0 },
          ];
      }
      if (t.includes("dark")) {
        m.ownPalette = true;
        m.bg = "#1c2522";
        m.fg = "#fffdf8";
      }
      note = "Site layout and palette";
      s.directions = false;
    } else if (/typography|keep type/.test(t) && /theme|template/.test(t))
      answer = "Name one format and ask to keep type, or use Templates.";
    else if (/typography|keep type/.test(t)) {
      m.font = style(d).font;
      m.ownFont = true;
      note = "Retain current typeface";
    } else if (/latest collection/.test(t)) {
      if (m.groups.length) {
        let a = m.pages[0].items,
          j = m.groups.length - 1;
        if (!a.some((x) => x.group === j))
          a.unshift({ ...section("Gallery"), group: j });
        else {
          let k = a.findIndex((x) => x.group === j);
          if (!a[k].lock) a.unshift(...a.splice(k, 1));
        }
        note = "Home · latest collection";
      } else answer = "Create a collection first.";
    } else if (/create a collection/.test(t)) {
      m.groups.push({
        name: "New studies " + (m.groups.length + 1),
        ids: attachments.length ? attachments : [chosen],
      });
      note = "Work · collection from selected works";
    } else if (t.includes("title and description")) {
      m.art[chosen].title = "Evening study";
      m.art[chosen].description = "Light on the horizon.";
      note = "Shared sample metadata · " + uses(chosen).join(", ");
    } else if (/homepage|replace this|regenerate/.test(t)) {
      if (!/replace|add|feature|put|regenerate/.test(t))
        answer = "Choose an action and an artwork first.";
      else {
        let a = t.includes("homepage") ? m.pages[0].items : m.pages[p].items,
          place = t.includes("homepage")
            ? a.find((x) => x.type === "Image")
            : z;
        if (place?.lock) answer = "Unlock the placement in Site first.";
        else if (!visible(m.art[chosen]))
          answer = "Choose a public work with current rights.";
        else if (!place && t.includes("homepage")) {
          a.unshift(section("Image", chosen));
          note = "New Home cover";
        } else if (place?.type === "Image") {
          place.art = chosen;
          note =
            (t.includes("homepage") ? "Home" : page().title) +
            " · " +
            m.art[chosen].title +
            " · one placement, original unchanged";
        } else if (place?.type === "Gallery") {
          place.cols = place.cols === 2 ? 3 : 2;
          note = "Selected gallery layout";
        } else answer = "Select an image or gallery in Site.";
      }
    } else
      answer =
        "Which work or page? Select an artwork or try a suggested command.";
    if (note && !s.proposal && JSON.stringify(m) === JSON.stringify(d)) {
      answer = "Already set. No new change.";
      note = "";
    }
    if (note) s.proposal = { m, note, rev: r, phone };
    s.chat.push("Sedani · " + (answer || note));
    persist();
    render();
  }, 340);
}
function editor() {
  const defaults = style(d);
  let z = item();
  return (
    title(
      "Site",
      row(
        b("undo", "Undo"),
        b("redo", "Redo"),
        jump("Assistant", "Ask about selection"),
        jump("Templates"),
        b("readDraft", "Explore draft"),
        jump("Settings"),
      ),
    ) +
    row(
      ...d.pages.map((x, n) =>
        b("page:" + n, x.title, "", n === p ? "active" : ""),
      ),
      b("addPage", "New page"),
      b("dupPage", "Duplicate page"),
      b("pageEdit", "URL & navigation"),
      sel("width", ["Desktop", "Tablet", "Mobile"], width),
    ) +
    '<div class="layout edit"><div class="proof" style="max-width:' +
    { Desktop: "100%", Tablet: "768px", Mobile: "375px" }[width] +
    '">' +
    display(d, true) +
    '</div><div class="stack">' +
    card(
      "Layers",
      row(
        ...page().items.map((x, j) =>
          b("layer:" + j, j + 1 + " " + x.type, "", l === j ? "active" : ""),
        ),
        b("library", "Add section", "plus"),
      ),
    ) +
    (z
      ? card(
          z.type + " · only here",
          row(
            b("lock", z.lock ? "Unlock" : "Lock"),
            b("dup", "Duplicate"),
            b("up", "Move up"),
            b("down", "Move down"),
            b("remove", "Remove"),
          ) +
            (z.lock
              ? tag("Protected", "restricted")
              : form(
                  "local",
                  select(
                    "align",
                    "Alignment",
                    ["left", "center", "right"],
                    z.align,
                  ) +
                    (z.type === "Image"
                      ? select(
                          "art",
                          "Replace placement",
                          d.art
                            .filter((x) => visible(x))
                            .map((x) => x.n + " · " + x.title),
                          z.art + " · " + d.art[z.art]?.title,
                        ) +
                        select("fit", "Fit", ["contain", "cover"], z.fit) +
                        txt("x", "Focus X %", z.x, "range") +
                        txt("y", "Focus Y %", z.y, "range")
                      : z.type === "Gallery"
                        ? select(
                            "group",
                            "Collection",
                            d.groups.map((x, n) => n + " · " + x.name),
                            z.group + " · " + d.groups[z.group]?.name,
                          ) +
                          select("cols", "Columns", [1, 2, 3, 4], z.cols) +
                          txt(
                            "gutter",
                            "Gallery spacing",
                            z.gutter ?? d.gap,
                            "range",
                          )
                        : z.type === "Text"
                          ? txt("text", "Content", z.text) +
                            select(
                              "font",
                              "Local type",
                              ["Inherit", "News", "Plex", "Inter", "Georgia"],
                              z.font,
                            )
                          : ""),
                  "Apply locally",
                )),
        )
      : "") +
    card(
      "Shared style",
      form(
        "styles",
        txt("name", "Header", d.name, "text", true) +
          txt("footer", "Footer", d.footer) +
          select(
            "font",
            "Type",
            ["News", "Inter", "Georgia", "Plex"],
            defaults.font,
          ) +
          check("lock", "Protect typography", d.typeLock) +
          row(
            txt("bg", "Background", defaults.bg, "color"),
            txt("fg", "Text", defaults.fg, "color"),
          ) +
          txt("gap", "Space", d.gap, "range") +
          select(
            "navStyle",
            "Navigation",
            ["Spread", "Center", "Compact"],
            d.navStyle,
          ) +
          select("margin", "Margins (%)", [2, 4, 6, 8], d.margin ?? 4) +
          select(
            "density",
            "Unlocked grids",
            ["Local", 1, 2, 3, 4],
            d.density || "Local",
          ) +
          select("speed", "Motion (ms)", [0, 160, 320, 500], d.speed ?? 320) +
          check("resetStyle", "Use template palette and unlocked type", false),
        "Update all pages",
      ),
    ) +
    jump("History") +
    "</div></div>"
  );
}
function work() {
  return (
    title(
      "Artwork",
      row(jump("Collections"), main("upload", "Upload", "upload")),
    ) +
    row(
      '<input id="query" aria-label="Search works" placeholder="Title, medium or ID" value="' +
        h(query) +
        '">',
      sel("mode", ["All", "Favorites", "Private", "Deleted"], mode),
      sel("order", ["Newest", "Title"], order),
      b("bulk", "Add selection to collection"),
      b("batchPrivate", "Make selection private"),
    ) +
    "<p>" +
    marks.length +
    " selected · " +
    storageUsage() +
    '</p><div id="sheet" class="works"></div>'
  );
}
function paintWork() {
  let a = d.art.filter(
    (x) =>
      (mode === "Deleted" ? x.deleted : !x.deleted) &&
      (mode !== "Favorites" || x.star) &&
      (mode !== "Private" || x.visibility === "private") &&
      [x.title, x.medium, x.id]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  if (order === "Title") a.sort((x, y) => x.title.localeCompare(y.title));
  else a.reverse();
  $("#sheet").innerHTML =
    a
      .map(
        (x) =>
          '<div><button data-act="inspect:' +
          x.n +
          '">' +
          image(x, "", true) +
          "<strong>" +
          h(x.title) +
          "</strong></button>" +
          row(
            b(
              "mark:" + x.n,
              marks.includes(x.n) ? "Selected" : "Select",
              "",
              marks.includes(x.n) ? "active" : "",
            ),
            ic("fav:" + x.n, "Favorite", "heart", x.star ? "active" : ""),
            tag(x.visibility),
          ) +
          "</div>",
      )
      .join("") || warn("No matching work. Clear filters or upload an image.");
}
function inspect(n) {
  chosen = n;
  let a = d.art[n];
  dialog(
    '<div class="layout"><div>' +
      image(a, "", true) +
      row(
        '<a download href="' + h(src(a) || "") + '">Original file</a>',
        b("replace", "Replace everywhere"),
        b("cover", "Place on Home"),
        b("trash", a.deleted ? "Recover" : "Delete"),
      ) +
      card(
        "Every placement",
        uses(n).length ? activity(uses(n)) : "No placements",
      ) +
      card(
        "Previous originals",
        row(
          ...a.versions.map((x, j) => b("version:" + j, "Restore " + (j + 1))),
        ) || "None",
      ) +
      "</div><div><h2>" +
      h(a.title) +
      "</h2>" +
      form(
        "metadata",
        [
          "title",
          "description",
          "year",
          "medium",
          "dimensions",
          "credits",
          "copyright",
          "alt",
        ]
          .map((k) => txt(k, k, a[k], "text", k === "title" || k === "alt"))
          .join("") +
          txt("created", "Creation date", a.created, "date") +
          select(
            "rights",
            "Permission",
            ["Sample permission", "Cleared", "Withdrawn"],
            a.rights,
          ) +
          select("visibility", "Privacy", ["public", "private"], a.visibility) +
          select(
            "available",
            "Availability",
            ["Available", "Sold", "On hold"],
            a.available,
          ) +
          d.groups
            .map((g, j) => check("g" + j, h(g.name), g.ids.includes(n)))
            .join(""),
        "Update shared record",
      ) +
      "</div></div>",
    true,
  );
}
function collections() {
  return (
    title("Collections", jump("Work")) +
    form(
      "collection",
      txt("name", "New collection name", "", "text", true),
      "Create from selection",
    ) +
    grid(
      ...d.groups.map((g, j) =>
        card(
          h(g.name),
          row(
            b("feature:" + j, "Feature on Home"),
            b("rename:" + j, "Rename"),
          ) +
            g.ids
              .map((n, k) =>
                row(
                  image(d.art[n], "thumb", true),
                  h(d.art[n].title),
                  ic("first:" + j + ":" + k, "Move first", "arrow-up"),
                  ic("detach:" + j + ":" + k, "Remove membership", "x"),
                ),
              )
              .join(""),
        ),
      ),
    )
  );
}
const storageUsage = () =>
  (d.art.reduce((a, x) => a + (x.bytes || 0), 0) / 1e6).toFixed(2) +
  " MB imported · originals retained";
function upload() {
  dialog(
    '<h2>Add artwork</h2><p>Fictional or cleared files only. Stored in this browser. Filename and size check only.</p><label id="drop">Drop images or browse<input id="files" type="file" multiple accept="image/jpeg,image/png,image/webp"></label>' +
      f(
        "Mobile camera concept",
        '<input type="file" accept="image/*" capture="environment" id="camera">',
      ) +
      row(
        b("fixtures", "Use six sample paintings"),
        b("stop", "Interrupt"),
        b("resumeFiles", "Resume"),
      ) +
      '<div id="process"></div>',
  );
}
async function intake(xs) {
  files = [...xs];
  let stamp = ++attempt,
    box = $("#process");
  box.innerHTML = '<progress aria-label="Processing"></progress>';
  await new Promise((r) => setTimeout(r, 450));
  if (stamp !== attempt || !dlg.open || !box.isConnected) return;
  let updates = [],
    issues = [],
    baseRev = s.rev;
  for (let file of files) {
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      issues.push("Unsupported format");
      continue;
    }
    let match = file.name + "-" + file.size;
    if ([...d.art, ...updates].some((a) => a.match === match)) {
      issues.push("Duplicate skipped");
      continue;
    }
    try {
      let preview = await createImageBitmap(file);
      preview.close();
      let ref = "blob:" + id();
      await new Promise((resolve, reject) => {
        let tr = database.transaction("files", "readwrite");
        tr.oncomplete = resolve;
        tr.onabort = reject;
        tr.objectStore("files").put(file, ref);
      });
      storage.set(ref, URL.createObjectURL(file));
      updates.push({
        n: d.art.length + updates.length,
        id: id(),
        title: file.name,
        src: ref,
        match,
        bytes: file.size,
        versions: [],
        rights: "Withdrawn",
        visibility: "private",
        alt: "",
      });
    } catch {
      issues.push("Unable to process file. Retry.");
    }
  }
  if (stamp !== attempt || !box.isConnected || !dlg.open || baseRev !== s.rev)
    return;
  if (updates.length) {
    attachments = updates.map((a) => a.n);
    chosen = attachments[0];
    commit({ ...d, art: [...d.art, ...updates] }, "Private originals added");
    dialog(
      "<h2>Added " +
        updates.length +
        " private works</h2><p>Review rights, alternative text and visibility before use.</p>" +
        activity(issues) +
        b("inspect:" + chosen, "Review first work"),
    );
  } else box.textContent = issues.join(" ");
}
function templates() {
  return (
    title(
      "Find your format.",
      row(b("archive", "17 studies"), b("undo", "Restore last change")),
    ) +
    row(
      '<input id="query" placeholder="Search templates" aria-label="Search templates" value="' +
        h(query) +
        '">',
      ...Object.entries({
        Profession: [
          "Painter",
          "Photographer",
          "Illustrator",
          "Fashion",
          "Designer",
          "Architect",
          "Sculptor",
          "Digital",
          "Motion",
          "Interior",
        ],
        Color: ["Light", "Dark"],
        Style: [...new Set(studies.map((x) => x[4]))],
        Layout: ["Grid", "Feature"],
        Category: ["Interactive", "Traditional"],
      }).map(([k, a]) => sel(k, [k, ...a], filters[k])),
      sel("mode", ["All", "Recent", "Favorites"], mode),
    ) +
    "<details><summary>Motion & effects</summary>" +
    card(
      "Optional effects",
      form(
        "effect",
        select(
          "effect",
          "Preview on draft",
          ["None", "Develop", "Float", "Print", "Spotlight", "Turn"],
          d.effect,
        ) + check("low", "Low motion on every screen", d.low),
        "Apply preference",
      ),
    ) +
    '</details><p>Choose a cover to compare with your work. Full study opens a separate illustrated portfolio.</p><div id="catalog" class="works"></div>'
  );
}
function catalog() {
  $("#catalog").innerHTML =
    (mode === "Recent" ? s.recent : names.map((_, n) => n))
      .map((n) => {
        let meta = {
          Profession: [
            "Painter",
            "Illustrator",
            "Photographer",
            "Fashion",
            "Photographer",
            "Illustrator",
            "Designer",
            "Architect",
            "Sculptor",
            "Digital",
            "Motion",
            "Interior",
          ][n],
          Style: studies[n][4],
          Color: [2, 9, 10].includes(n) ? "Dark" : "Light",
          Layout: [1, 2, 3, 4, 8, 10].includes(n) ? "Feature" : "Grid",
          Category: [2, 4, 8, 10, 11].includes(n)
            ? "Interactive"
            : "Traditional",
        };
        if (
          !names[n].toLowerCase().includes(query.toLowerCase()) ||
          (mode === "Favorites" && !s.fav.includes(n)) ||
          Object.entries(filters).some(([k, v]) => v !== k && meta[k] !== v)
        )
          return "";
        return (
          '<div><button data-act="template:' +
          n +
          '"><img loading="lazy" alt="" src="covers/' +
          n +
          '.webp"><strong>' +
          names[n] +
          "</strong></button>" +
          row(
            ic(
              "star:" + n,
              "Favorite",
              "heart",
              s.fav.includes(n) ? "active" : "",
            ),
            tag(meta.Category),
            meta.Profession,
            '<a href="#Edition' + n + '">Full study ↗</a>',
          ) +
          "</div>"
        );
      })
      .join("") || "No results";
}
function templatePreview() {
  const impact = d.pages
    .map((pg) => pg.title + " (" + pg.items.length + " sections)")
    .join(" · ");
  const candidate = style({ ...d, theme: template });
  dialog(
    title(names[template]) +
      row(
        sel("compare", ["Single", ...names], names[compare] || "Single"),
        b("compact", phone ? "Desktop" : "Mobile"),
        b("tablet", tablet ? "Full width" : "Tablet"),
        main("use", "Apply template"),
        b("close", "Cancel"),
      ) +
      "<p>" +
      h(studies[template][3]) +
      " " +
      h(impact) +
      " · All placements stay in order. " +
      h(candidate.font) +
      " / " +
      h(candidate.bg) +
      ' · Local styles and locks stay. Narrow screens collapse columns. Large crops may hide edges. Only the draft changes.</p><div class="edviews">' +
      [template, compare]
        .filter((i) => i >= 0)
        .map(
          (i) =>
            '<div style="max-width:' +
            (phone ? "365px" : tablet ? "768px" : "100%") +
            '"><strong>' +
            names[i] +
            "</strong>" +
            editions.view({ ...d, theme: i }) +
            "</div>",
        )
        .join("") +
      "</div>",
    true,
  );
}
function settings() {
  return (
    title("Website settings", bar("Domains", "Visitor", "History")) +
    grid(
      card(
        "Sharing and discovery",
        form(
          "settings",
          txt("name", "Site title", d.name, "text", true) +
            txt(
              "description",
              "Search and sharing description",
              d.description,
            ) +
            txt("icon", "Favicon initials", d.icon || "MV") +
            check("index", "Allow indexing", d.index) +
            check("private", "Restrict entire site immediately", d.private) +
            check(
              "password",
              "Password gate · design preview only",
              d.password,
            ),
        ),
      ),
      card(
        "Social proof",
        image(d.art[d.pages[0].items.find((z) => z.type === "Image")?.art]) +
          h(d.name) +
          " · " +
          h(d.description) +
          row(
            b("preview", "Local preview link"),
            b("export", "Export data"),
            b("unpublish", "Unpublish"),
          ),
      ),
    )
  );
}
function domains() {
  return (
    title("Site address") +
    grid(
      card(
        "Platform subdomain",
        form(
          "sub",
          txt(
            "sub",
            "Name under .example.invalid",
            d.sub || "miravale",
            "text",
            true,
          ),
        ),
      ),
      card(
        "Custom domain",
        form(
          "domain",
          txt(
            "domain",
            "Domain sample",
            s.pending || "studio.example.invalid",
            "text",
            true,
          ),
          "Prepare instructions",
        ) +
          (s.pending
            ? "<p>Demo DNS · set TXT _sedani to sample-4826. Point CNAME www to sites.example.invalid. No network checks.</p>" +
              row(
                b("dnsFail", "Simulate missing record"),
                b("verify", "Simulate verified DNS"),
              )
            : "") +
          tag(s.domain ? "TLS active · " + s.domain : "No verified domain"),
      ),
    )
  );
}
function publish() {
  return (
    title("Release proof", bar("History", "Settings")) +
    "<p>Review all pending edits. The change log includes studio fields. Only the rendered pages are visible to visitors.</p>" +
    (s.live ? exposure(d) : "") +
    changes(s.live, d) +
    (s.proposal
      ? jump("Assistant", "Resolve proposal")
      : review
        ? confirmBox()
        : main("request", "Review entire draft")) +
    (s.live
      ? row(b("unpublish", "Unpublish"), jump("Visitor", "See live"))
      : "") +
    grid(
      card(
        "Live simulation",
        s.live && !d.private && !d.password
          ? display(s.live, false, 0)
          : "Unavailable",
      ),
      card("Draft r" + s.rev, display(d, false, 0)),
    )
  );
}
function request() {
  if (
    !s.owner ||
    s.proposal ||
    stale ||
    !saved ||
    !s.online ||
    s.plan === "Paused" ||
    s.paymentFailed ||
    d.private ||
    loading ||
    (route === "WhatsApp" && !s.pair)
  )
    return toast(
      "Blocked. Check owner, plan, privacy, saved status and pending work.",
    );
  const ids = placedIds(d, (i) => visible(d.art[i]));
  const used = d.art.filter((x) => uses(x.n, d, ids).length);
  if (used.some((x) => !visible(x) || !x.alt || !src(x)))
    return toast("Remove restricted placements or correct metadata first.");
  review = {
    r: s.rev,
    channel: route,
    until: Date.now() + 120000,
    doc: JSON.stringify(d),
    live: JSON.stringify(s.live),
  };
  render();
}
function confirmBox() {
  return card(
    "Entire draft r" + s.rev + " · expires in 2 minutes",
    audienceReview() +
      (route !== "Review"
        ? (s.live ? exposure(d) : "") + changes(s.live, d)
        : "") +
      row(
        main(
          "confirm",
          route === "WhatsApp" ? "Yes, publish" : "Confirm release",
        ),
        b("expire", "Expire"),
        b("fail", "Fail activation"),
        b("cancel", "Cancel"),
      ),
  );
}
function release() {
  let a = review;
  review = null;
  if (
    !a ||
    a.r !== s.rev ||
    a.channel !== route ||
    a.doc !== JSON.stringify(d) ||
    a.live !== JSON.stringify(s.live) ||
    a.until <= Date.now() ||
    !s.auth ||
    !s.owner ||
    s.proposal ||
    !saved ||
    stale ||
    (route === "WhatsApp" && !s.pair) ||
    JSON.parse(localStorage.getItem(key))?.serial !== s.serial
  ) {
    notice = "Invalid or expired confirmation. Review again.";
    render();
    return;
  }
  let old = copy(s);
  s.live = copy(d);
  s.published = s.rev;
  s.releases = [copy(d), ...s.releases].slice(0, 5);
  notice = "Simulation receipt · published r" + s.rev;
  event(notice);
  s.chat.push(notice);
  if (!persist()) {
    s = old;
    d = s.d;
    notice = "Activation failed. Previous release retained.";
  }
  render();
}
function historyScreen() {
  return (
    title("History", row(b("undo", "Undo"), b("redo", "Redo"))) +
    grid(
      card(
        "Previous releases",
        s.releases
          .map((m, j) =>
            b(
              "restore:" + j,
              "Restore " + m.name + " · " + (j + 1) + " to draft",
            ),
          )
          .join("") +
          (s.displaced ? b("displaced", "Recover displaced draft") : ""),
      ),
      card("Recent changes", activity(s.events)),
    )
  );
}
function audience(m, restrictions = d) {
  if (!m) return "Unpublished";
  if (restrictions.private || m.private) return "Restricted";
  if (restrictions.password || m.password) return "Password required";
  return "Public";
}
function visitorGate(m) {
  const access = audience(m);
  if (access === "Public") return "";
  return warn(
    access === "Password required"
      ? "Password required · private preview only. No passwords collected."
      : "This site is unavailable.",
  );
}
function audienceReview() {
  const current = audience(s.live);
  const next = audience(d);
  return (
    '<div class="audience"><p>Saved release · ' +
    audience(s.live, s.live) +
    "</p><p>Current visitor access · " +
    current +
    "</p><strong>After confirmation · " +
    next +
    "</strong>" +
    (current !== "Public" && next === "Public"
      ? warn(
          "Anyone with the link will be able to visit without a password. Cancel if this is unintended.",
        )
      : "") +
    "</div>"
  );
}
function visitor() {
  const gate = visitorGate(s.live);
  if (gate) return gate;
  return (
    (route === "Visitor" ? '<a href="#Reader">Open full website ↗</a>' : "") +
    display(s.live, false, 0)
  );
}
function inbox() {
  let x = s.inbox[thread];
  return (
    title("Inbox", jump("Visitor", "Visit contact page")) +
    (x
      ? grid(
          card(
            h(x.title),
            h(x.email) +
              image(d.art[x.artist], "thumb", true) +
              activity(x.messages) +
              form(
                "reply",
                txt("reply", "Reply", x.unsent || "", "text", true) +
                  check("fail", "Simulate failed delivery"),
                "Send simulation",
              ),
          ),
          row(
            ...["Unread", "Archived", "Spam"].map((t) => b("label:" + t, t)),
            b("back", "All messages"),
          ),
        )
      : row(
          '<input id="query" aria-label="Search inquiries" placeholder="Search inquiries">',
          sel("mode", ["All", "Unread", "Archived", "Spam"], mode),
        ) + '<div id="messages"></div>')
  );
}
function messages() {
  $("#messages").innerHTML =
    s.inbox
      .map((x, n) =>
        (mode === "All"
          ? !["Archived", "Spam"].includes(x.status)
          : mode === x.status) &&
        JSON.stringify(x).toLowerCase().includes(query.toLowerCase())
          ? b("thread:" + n, x.status + "　 /　" + x.title + "　 ·　" + x.email)
          : "",
      )
      .join("") || warn("No matching inquiries.");
}
function connections() {
  return (
    title("Connected services", jump("WhatsApp")) +
    grid(
      card(
        "Studio",
        tag("Internal · proposal only") +
          "<p>Selection, draft comparison and site tools. No automatic publication. Internal MCP optional.</p>" +
          jump("Assistant"),
      ),
      card(
        "External MCP",
        tag(s.grant > Date.now() ? "Granted · 60 s" : "Disconnected") +
          "<p>Only " +
          h(d.name) +
          " / published title. No inquiries, private artwork or external proposals.</p>" +
          row(
            b("grant", "Approve read"),
            b("read", "Read"),
            b("timeout", "Expire"),
            b("disconnect", "Revoke"),
          ),
      ),
      card(
        "Third-party samples",
        row(
          b("folder:Drive", "Google Drive"),
          b("folder:Dropbox", "Dropbox"),
          b("serviceFail", "Fail connection"),
        ) + "<p>Telegram and third-party writing remain future options.</p>",
      ),
    ) +
    card("Integration activity", activity(s.activity))
  );
}
function metrics() {
  let k =
    range === "30 days" ? 4 : range === "New" ? 0 : range === "Low" ? 0.01 : 1;
  return Object.entries({
    Visits: 342,
    "Unique estimate": 295,
    "Page views": 923,
    "Artwork opens": 316,
    "Sunset views": 66,
    "Landscapes views": 112,
    "Direct traffic": 185,
    "Europe visits": 57,
    "Mobile visits": 221,
    Inquiries: 6,
  }).map(([label, v]) => [label, Math.round(v * k), Math.round(v * k * 0.87)]);
}
function analytics() {
  return (
    title(
      "Audience",
      row(
        sel("period", ["7 days", "30 days", "New", "Low"], range),
        b("data", "Export JSON"),
      ),
    ) +
    tag("Synthetic · selected vs previous period") +
    (range === "New"
      ? warn("No visits yet.")
      : range === "Low"
        ? warn("Too little data to summarize.")
        : grid(
            ...metrics().map(([label, v, w]) =>
              card(
                label,
                "<h2>" +
                  v +
                  '</h2><progress aria-label="' +
                  label +
                  '" value="' +
                  v +
                  '" max="4000"></progress><p>Previous ' +
                  w +
                  "</p>",
              ),
            ),
          ) +
          "<p>Inquiry conversion 1.75% · Largest paint 2.1 s · " +
          storageUsage() +
          "</p>")
  );
}
function billing() {
  return (
    title("Subscription") +
    tag(s.plan + " / simulation only") +
    grid(
      card(
        "Usage",
        storageUsage() +
          "<p>Illustrative storage allowance · " +
          (s.plan === "Plus" ? "20" : "5") +
          " GB</p>",
      ),
      card(
        "Compare sample tiers",
        "Studio · standard storage. Plus · expanded storage. Prices undecided." +
          row(
            b("tier:Studio", "Studio"),
            b("tier:Plus", "Plus"),
            b("pause", "Cancel subscription"),
          ),
      ),
      card(
        "Billing history",
        activity(s.logs) +
          row(
            b("payment", "Change test method"),
            b("decline", "Payment failure"),
            b("retryPay", "Retry"),
          ) +
          (s.paymentFailed ? warn("Payment failed · publishing paused") : ""),
      ),
    )
  );
}
function account() {
  return (
    title("Account", bar("Plan", "Support", "Settings")) +
    grid(
      card(
        "Profile",
        form(
          "profile",
          txt("name", "Public name", d.name, "text", true) +
            check("alerts", "Inquiry notifications", s.notices) +
            check("consent", "Optional analytics consent", s.consent) +
            check("factor", "Second factor preference · sample", s.factor),
        ),
      ),
      card(
        "Browser sessions",
        row(
          b("viewer", s.owner ? "View as reader" : "Return to owner sample"),
          b("logout", "Sign out"),
          b("end", "Expire session"),
          b("revoke", s.pair ? "Remove linked phone" : "Clear phone access"),
          b("offline", s.online ? "Interrupt storage" : "Reconnect"),
          b("export", "Export data"),
          b("delete", "Delete sample account"),
        ),
      ),
      card(
        "Appearance",
        sel("tone", ["Light", "Dark", "System"], tone) +
          jump("Start", "First visit") +
          jump("Setup"),
      ),
    )
  );
}
function support() {
  return (
    title("Support") +
    form(
      "case",
      select("kind", "Topic", ["Help", "Report content", "Appeal"]) +
        txt("body", "Sample case, no personal information", "", "text", true),
      "Open case",
    ) +
    activity(s.tickets.map((x) => x.kind + " · " + x.state))
  );
}
function admin() {
  return (
    '<main class="product">' +
    row(brand, jump("Home", "Leave staff simulation")) +
    title("Staff console") +
    tag("Separate simulated role · no private media") +
    row(
      ...["Support", "Moderator", "Operations", "Audit"].map((t) =>
        b("staff:" + t, t),
      ),
    ) +
    (!staff
      ? "<p>Choose a demonstration role. Administrative changes affect sample case state only.</p>"
      : staff === "Operations"
        ? grid(
            ...[
              "Health · degraded",
              "Errors · 3",
              "Failed jobs · 2",
              "Publication failures · 1",
              "p95 save · 800 ms",
              "Storage · 40%",
              "Integration · delayed",
            ].map((t) => card(t, "Synthetic monitor")),
            card("Incident", b("incident", "Acknowledge alert")),
          )
        : staff === "Audit"
          ? activity(s.admin)
          : card(
              staff,
              staff === "Support"
                ? "Sample account 01 · " +
                    s.plan +
                    " · " +
                    (s.live ? "Published" : "Unpublished")
                : "Report queue · no original file",
            ) +
            s.tickets
              .map((x, n) =>
                (x.kind === "Help") === (staff === "Support")
                  ? row(
                      h(x.kind + " · " + x.state),
                      b("resolve:" + n, "Resolve case"),
                    )
                  : "",
              )
              .join("")) +
    "</main>"
  );
}
function download(data) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  a.download = "studio.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
let restoreReview = null;
function recoveryTarget(index) {
  if (!Number.isInteger(index) || index < -1) return null;
  const source = index === -1 ? s.displaced : s.releases[index];
  return source?.art && source?.pages ? protect(source) : null;
}
function action(a) {
  let [k, v, t] = a.split(":"),
    n = +v;
  if (stale) {
    if (k === "reload") return location.reload();
    if (k === "export" && exportAllowed && !saved && canRecover())
      return download({ d });
    return;
  }
  if (pendingSecurity) {
    if (k === "retrySecurity") return endAccess(pendingSecurity, true);
    return;
  }
  if (k === "close") return dlg.close();
  if (k === "go") {
    dlg.close();
    return runPage(v);
  }
  if (k === "tone") {
    tone = localStorage.tone =
      document.documentElement.dataset.tone === "light" ? "Dark" : "Light";
    paint();
    return render();
  }
  if (k === "menu")
    return dialog(
      title("Studio") +
        bar(...primary, ...more) +
        jump("Start", "Welcome") +
        (study && s.owner ? b("resetStudy", "Reset this study") : ""),
    );
  if (study && s.owner && s.auth && k === "resetStudy")
    return dialog(
      warn(
        "Clear this study and its local drafts? Use synthetic files only. Uploaded media may remain in this browser until site data is cleared.",
      ) + row(b("close", "Keep draft"), main("clearStudy", "Reset study")),
    );
  if (study && s.owner && s.auth && k === "clearStudy") {
    localStorage.removeItem(key);
    location.replace("?study=1#Start");
    location.reload();
    return;
  }
  if (k === "reset") {
    localStorage.removeItem(key);
    return location.reload();
  }
  if (k === "resume" || k === "verified") {
    s.auth = true;
    s.owner = true;
    persist();
    dlg.close();
    return runPage(
      k === "verified" && (!study || !s.d.profile) ? "Setup" : "Home",
    );
  }
  if (k === "signup" || k === "login")
    return dialog(
      title(k === "signup" ? "Create account" : "Sign in") +
        form(
          "access",
          select("method", "Method", [
            "Google OAuth simulation",
            "Email sign-in link",
          ]) +
            txt(
              "email",
              "Test address",
              "artist@example.invalid",
              "email",
              true,
            ) +
            f(
              "Accept sample terms · local browser storage",
              '<input name="terms" type="checkbox" required>',
            ),
          "Continue",
        ),
    );
  if (k === "recover")
    return dialog(
      title("Account recovery") +
        "Independent verification required. No password collected." +
        main("proof", "Simulate second factor"),
    );
  if (k === "proof") {
    s.pair = false;
    if (s.proposal?.phone) s.proposal = null;
    s.grant = 0;
    return action("resume");
  }
  if (k === "code")
    return dialog("Sample code expired." + main("login", "Request another"));
  if (!s.auth || s.deleted) return;
  if (k === "reload") return location.reload();
  if (k === "export") return download(s);
  if (k === "data") return download(metrics());
  if (k === "viewer") {
    s.owner = !s.owner;
    s.pair = false;
    if (s.proposal?.phone) s.proposal = null;
    s.grant = 0;
    review = null;
    persist();
    return render();
  }
  if (k === "page") {
    p = n;
    l = 0;
    if (route === "Home") return runPage("Site");
    render();
    return;
  }
  if (k === "staff") {
    staff = v;
    return render();
  }
  if (k === "thread") {
    thread = n;
    if (s.inbox[n].status === "Unread") s.inbox[n].status = "Read";
  }
  if (k === "back") thread = -1;
  if (k === "inquire") {
    if (
      !s.live ||
      d.private ||
      d.password ||
      s.live.password ||
      (n >= 0 && !visible(s.live.art[n]))
    )
      return toast("No public site");
    return dialog(
      form(
        "contact:" + n,
        txt("email", "Sample email", "visitor@example.invalid", "email", true) +
          txt(
            "message",
            "Inquiry about " + (s.live.art[n]?.title || "the portfolio"),
            "",
            "text",
            true,
          ),
        "Submit locally",
      ),
    );
  }
  if (!s.owner || stale) return toast("Restricted. Owner session required.");
  if (
    k === "resolve" &&
    s.tickets[n] &&
    ((staff === "Support" && s.tickets[n].kind === "Help") ||
      (staff === "Moderator" && s.tickets[n].kind !== "Help"))
  ) {
    s.tickets[n].state = "Resolved";
    s.admin.push(staff + " closed case " + n);
  }
  if (k === "incident" && staff === "Operations")
    s.admin.push("Incident acknowledged");
  if (k === "offline" || k === "retrySave")
    s.online = k === "retrySave" || !s.online;
  if (["logout", "end", "revoke"].includes(k)) return endAccess(k);
  if (k === "delete")
    return dialog(
      warn("Erase this browser sample and all local drafts? Export first.") +
        main("erase", "Confirm erasure"),
    );
  if (k === "erase") {
    s = initial();
    d = s.d;
    s.deleted = true;
    localStorage.removeItem(key);
    s.serial = 0;
    database?.transaction("files", "readwrite").objectStore("files").clear();
    storage.clear();
    dlg.close();
  }
  if (k === "label") {
    s.inbox[thread].status = v;
    thread = -1;
  }
  if (k === "tier") {
    s.plan = v;
    s.logs.push("Plan changed · " + v);
  }
  if (k === "pause")
    return dialog(
      warn("Pause new releases? Existing simulated site stays live.") +
        b("tier:Paused", "Confirm cancellation"),
    );
  if (k === "payment" || k === "decline" || k === "retryPay") {
    s.paymentFailed = k === "decline";
    s.logs.push(
      k === "decline"
        ? "Declined"
        : k === "payment"
          ? "Sample method replaced"
          : "Test invoice settled",
    );
  }
  if (k === "dnsFail") notice = "Record missing. Check the value and retry.";
  if (k === "verify" && s.pending) {
    s.domain = s.pending;
    notice = "Simulated DNS and TLS verified.";
  }
  if (k === "preview")
    return dialog(
      '<a href="#Site">Owner-only draft link in this browser</a>' + display(),
    );
  if (k === "unpublish")
    return dialog(
      warn("Take down the live simulation and retain its history?") +
        main("takeDown", "Confirm unpublish"),
    );
  if (k === "takeDown") {
    s.live = null;
    review = null;
    dlg.close();
  }
  if (k === "grant") {
    s.grant = Date.now() + 60000;
    s.activity.unshift("Granted published title");
  }
  if (k === "read")
    s.activity.unshift(
      s.grant > Date.now() &&
        s.live &&
        !d.private &&
        !s.live.password &&
        !d.password
        ? "Read · " + s.live.name
        : "Access denied",
    );
  if (k === "disconnect" || k === "timeout") {
    s.grant = 0;
    s.activity.unshift("Grant ended");
  }
  if (k === "folder") {
    s.activity.unshift("Local " + v + " selector opened");
    persist();
    return upload();
  }
  if (k === "serviceFail") {
    s.activity.unshift("Connection failed. Choose a provider to retry.");
  }
  if (k === "pair") {
    attachments = [];
    chosen = 2;
    s.pair = true;
    s.activity.unshift("Phone verified");
  }
  if (k === "device") {
    invalidateSession();
    const savedSession = JSON.parse(localStorage.getItem(key));
    if (saved && savedSession?.pair) {
      s = savedSession;
      d = s.d;
      notice = "Continued from saved messages. Review again.";
    } else notice = "Save the draft before switching devices.";
  }
  if (k === "delayed") {
    review = null;
    notice =
      "Simulated delayed delivery. No changes applied. Review the current draft again.";
  }
  if (k === "duplicate") {
    notice = s.processed?.includes(s.messageId)
      ? "Sample duplicate skipped. No new change."
      : "Send a painting first.";
  }
  if (k === "compressed") {
    notice = "Compressed sample. Send an original before replacing.";
  }
  if (k === "sample") {
    if (n === 5 && loading) return;
    if (n === 5) {
      chosen = attachments[0] ?? 2;
      s.messageId = id();
      s.processed = [...(s.processed || []), s.messageId].slice(-20);
    }
    return say(prompts[n]);
  }
  if (k === "chooseArt")
    return dialog(
      title("Choose work") +
        '<div class="works">' +
        d.art
          .filter((a) => visible(a))
          .map(
            (a) =>
              '<button data-act="choose:' +
              a.n +
              '">' +
              image(a) +
              h(a.title + " · " + a.id) +
              "</button>",
          )
          .join("") +
        "</div>",
      true,
    );
  if (k === "choose") {
    chosen = n;
    attachments = [n];
    dlg.close();
    notice = "Selected " + d.art[n].title + " · " + d.art[n].id;
  }
  if (k === "voice")
    return dialog(
      "<p>Sample transcript · Use the second design but make it darker.</p>" +
        main("dictate", "Send transcript"),
    );
  if (k === "dictate") {
    dlg.close();
    return say(prompts[1]);
  }
  if (k === "transcript") return dialog(activity(s.chat));
  if (k === "cancel" || k === "interrupt") {
    attempt++;
    loading = false;
    review = null;
    notice =
      k === "interrupt" ? "Interrupted. Retry last command." : "Cancelled.";
  }
  if (k === "publicScope")
    return dialog(
      title("Visitor view · draft r" + s.rev) +
        (visitorGate(d) || exposure(d) + display(d, false, 0)),
      true,
    );
  if (k === "retry") return say(s.last || prompts[0]);
  if (k === "brief")
    return say(
      [
        "Show three photographic layouts",
        "Switch to Afterlight but keep my typography",
        "Keep this painting uncropped",
        "Show this on my phone",
      ][n],
    );
  if (k === "direction")
    return say(["First design", "Use second design", "Third template"][n]);
  if (k === "correct") {
    const next = d.art
      .slice(chosen + 1)
      .concat(d.art.slice(0, chosen))
      .find((a) => visible(a));
    if (!next) return toast("No other permitted work");
    chosen = next.n;
    attachments = [chosen];
    return say("Replace on homepage");
  }
  if (k === "compare")
    return dialog(
      grid(display(), display(s.proposal.m)) + changes(d, s.proposal.m),
      true,
    );
  if (k === "reject") s.proposal = null;
  if (k === "conflict")
    return edit("Simulated desktop edit", (m) => (m.footer += " · Studio"));
  if (k === "apply") {
    let a = s.proposal;
    if (!a || a.rev !== s.rev || (a.phone && !s.pair) || loading)
      return toast("Stale or unauthorized proposal");
    s.proposal = null;
    s.chat.push("Applied · " + a.note);
    return commit(a.m, a.note);
  }
  if (k === "request") return request();
  if (k === "confirm") return release();
  if (k === "expire" && review) review.until = 0;
  if (k === "fail") {
    review = null;
    notice = "Failed activation · live release unchanged. Review again.";
  }
  if (k === "undo" || k === "redo") {
    let back = k === "undo",
      q = back ? s.history : s.redo;
    if (!q.length) return toast("History empty");
    let old = q.shift();
    (back ? s.redo : s.history).unshift(d);
    return commit(protect(old), k, false);
  }
  if (k === "restore" || k === "displaced") {
    const index = k === "displaced" ? -1 : n;
    const target = recoveryTarget(index);
    if (!target || !s.owner || !s.auth) return toast("Recovery unavailable.");
    restoreReview = { index, rev: s.rev, target };
    return dialog(
      display(target, false, 0) +
        changes(d, target) +
        warn(
          "Restore into a new draft? The current draft replaces the protected checkpoint. Live stays unchanged.",
        ) +
        main("restoreNow:" + index, "Confirm restore"),
    );
  }
  if (k === "restoreNow") {
    const prior = restoreReview;
    restoreReview = null;
    if (
      !prior ||
      !dlg.open ||
      prior.index !== n ||
      prior.rev !== s.rev ||
      !s.owner ||
      !s.auth ||
      !saved ||
      !s.online ||
      (route === "WhatsApp" && !s.pair) ||
      (JSON.parse(localStorage.getItem(key))?.serial ?? 0) !== s.serial ||
      JSON.stringify(recoveryTarget(n)) !== JSON.stringify(prior.target)
    )
      return toast("Review the recovery target again.");
    s.displaced = d;
    p = l = 0;
    return commit(prior.target, "Restored to draft");
  }
  if (k === "layer") l = n;
  if (k === "library")
    return dialog(
      row(
        ...["Text", "Gallery", "Image", "Inquiry"].map((t) =>
          b("section:" + t, t),
        ),
      ),
    );
  if (k === "section") {
    l = page().items.length;
    return edit("New section", (m) =>
      m.pages[p].items.push(
        v === "Gallery" ? { ...section(v), group: 0 } : section(v, chosen),
      ),
    );
  }
  if (k === "addPage" || k === "pageEdit")
    return dialog(
      form(
        k,
        txt(
          "name",
          "Page name",
          k === "addPage" ? "" : page().title,
          "text",
          true,
        ) +
          txt("slug", "Route", k === "addPage" ? "" : page().slug) +
          check("first", "Move after Home"),
      ),
    );
  if (k === "dupPage") {
    let x = copy(page());
    x.title += " copy";
    x.slug = "copy-" + id().slice(0, 8);
    x.items.forEach((z) => (z.id = id()));
    p = d.pages.length;
    l = 0;
    return edit("Duplicate page", (m) => m.pages.push(x));
  }
  if (["lock", "up", "down", "remove", "dup"].includes(k)) {
    if (item().lock && k !== "lock") return toast("Unlock first");
    return edit(k, (m) => {
      let a = m.pages[p].items;
      if (k === "lock") a[l].lock = !a[l].lock;
      if (k === "dup") a.splice(l + 1, 0, { ...a[l], id: id() });
      if (k === "remove") {
        a.splice(l, 1);
        l = 0;
      }
      if (k === "up" || k === "down") {
        let j = l + (k === "up" ? -1 : 1);
        if (a[j] && !a[j].lock) {
          [a[j], a[l]] = [a[l], a[j]];
          l = j;
        }
      }
    });
  }
  if (k === "upload") return upload();
  if (k === "fixtures") {
    attachments = [0, 1, 2, 3, 4, 5];
    chosen = 0;
    s.chat.push("Attached six existing sample paintings.");
    dlg.close();
    notice =
      "Six sample works selected. Create a collection or choose a design.";
  }
  if (k === "stop") {
    attempt++;
    $("#process").textContent = "Interrupted. Resume to retry.";
    return;
  }
  if (k === "resumeFiles") return intake(files);
  if (k === "inspect") return inspect(n);
  if (k === "mark")
    marks = marks.includes(n) ? marks.filter((x) => x !== n) : [...marks, n];
  if (k === "fav")
    return edit("Favorite", (m) => (m.art[n].star = !m.art[n].star));
  if (k === "batchPrivate")
    return edit("Restricted selected works", (m) =>
      marks.forEach((j) => (m.art[j].visibility = "private")),
    );
  if (k === "bulk")
    return dialog(
      form(
        "bulk",
        select(
          "group",
          "Collection",
          d.groups.map((x, j) => j + " · " + x.name),
        ),
        "Add " + marks.length + " works",
      ),
    );
  if (k === "trash")
    return dialog(
      warn("Changes visibility everywhere, including earlier releases.") +
        main(
          "trashNow",
          d.art[chosen].deleted ? "Recover as private" : "Remove everywhere",
        ),
    );
  if (k === "trashNow")
    return edit("Artwork visibility", (m) => {
      let x = m.art[chosen];
      x.deleted = !x.deleted;
      x.visibility = "private";
    });
  if (k === "replace")
    return dialog(
      activity(uses(chosen)) +
        form(
          "replace",
          select(
            "src",
            "Shared replacement · all uses",
            d.art
              .filter((x) => visible(x) && x.n !== chosen)
              .map((x) => x.n + " · " + x.title),
          ),
          "Replace shared source",
        ),
    );
  if (k === "version")
    return edit("Previous source", (m) => {
      let x = m.art[chosen];
      [x.src, x.versions[n]] = [x.versions[n], x.src];
    });
  if (k === "cover" || k === "feature") {
    let z = d.pages[0].items.find(
      (x) => x.type === (k === "cover" ? "Image" : "Gallery"),
    );
    if (z?.lock) return toast("Locked");
    return edit("Homepage placement", (m) => {
      let a = m.pages[0].items;
      if (z)
        a.find((x) => x.id === z.id)[k === "cover" ? "art" : "group"] =
          k === "cover" ? chosen : n;
      else
        a.unshift(
          k === "cover"
            ? section("Image", chosen)
            : { ...section("Gallery"), group: n },
        );
    });
  }
  if (k === "first" || k === "detach")
    return edit("Membership", (m) => {
      let a = m.groups[n].ids;
      let [x] = a.splice(+t, 1);
      if (k === "first") a.unshift(x);
    });
  if (k === "rename")
    return dialog(
      form(
        "rename:" + n,
        txt("name", "Collection", d.groups[n].name, "text", true),
      ),
    );
  if (k === "readDraft") return dialog(display(d, false, 0), true);
  if (k === "template") {
    compare = -1;
    template = n;
    s.recent = [n, ...s.recent.filter((j) => j !== n)];
    return templatePreview();
  }
  if (k === "tablet") {
    tablet = !tablet;
    phone = false;
    return templatePreview();
  }
  if (k === "compact") {
    tablet = false;
    phone = !phone;
    return templatePreview();
  }
  if (k === "use")
    return edit("Template " + names[template], (m) => layout(m, template));
  if (k === "star")
    s.fav = s.fav.includes(n) ? s.fav.filter((j) => j !== n) : [...s.fav, n];
  if (k === "archive")
    return dialog(
      title("Working Objects") +
        grid(
          ...Array.from(
            { length: 17 },
            (_, j) =>
              '<img src="' +
              base +
              "archive/" +
              (j + 1) +
              '.webp" alt="Study ' +
              (j + 1) +
              '">',
          ),
        ),
      true,
    );
  persist();
  render();
}
function protect(old) {
  let m = copy(old);
  for (let a of d.art) {
    if (!m.art[a.n]) m.art.push(copy(a));
    if (!visible(a))
      Object.assign(m.art[a.n], {
        visibility: "private",
        rights: a.rights,
        deleted: a.deleted,
      });
  }
  if (d.private) m.private = true;
  if (d.password) m.password = true;
  return m;
}
function submit(a, v) {
  let [k, num] = a.split(":"),
    n = +num;
  if (k === "access")
    return dialog(
      title("Verify identity") +
        "<p>" +
        h(v.method) +
        " · synthetic account. No email sent.</p>" +
        row(
          main("verified", "Simulate verified owner"),
          b("code", "Expire link"),
        ),
    );
  if (k === "ask") return say(v.text);
  if (k === "contact") {
    if (
      !s.live ||
      d.private ||
      d.password ||
      s.live.password ||
      (n >= 0 && !visible(s.live.art[n]))
    )
      return toast("Restricted");
    s.inbox.unshift({
      artist: n,
      title: s.live.art[n]?.title || "Contact",
      email: v.email,
      messages: [v.message],
      status: "Unread",
    });
    dlg.close();
    toast("Inquiry added to local inbox");
  } else if (!s.owner || stale || !s.auth) return toast("Owner required");
  if (k === "setup") {
    let m = copy(d);
    m.name = v.name;
    m.profile = v;
    if (v.path === "Blank") m.pages = [{ title: "Home", slug: "/", items: [] }];
    if (v.style !== "Gallery") layout(m, v.style === "Editorial" ? 1 : 2);
    p = l = 0;
    commit(m, "Profile created");
    runPage(
      {
        Conversation: "Assistant",
        Templates: "Templates",
        Upload: "Work",
        Blank: "Site",
      }[v.path],
    );
    return;
  }
  if (k === "styles") {
    if (d.typeLock && v.font !== style(d).font)
      return toast("Unlock typography first");
    const defaults = style(d),
      prior = overrides(d);
    const ownPalette =
      !v.resetStyle &&
      (prior.ownPalette || v.bg !== defaults.bg || v.fg !== defaults.fg);
    const ownFont =
      !!v.lock ||
      (!v.resetStyle && (prior.ownFont || v.font !== defaults.font));
    return edit("Shared style", (m) =>
      Object.assign(m, {
        font: ownFont ? v.font : "News",
        ownFont,
        ownPalette,
        navStyle: v.navStyle,
        margin: +v.margin,
        density: +v.density || 0,
        speed: +v.speed,
        typeLock: !!v.lock,
        fg: ownPalette ? v.fg : "#191913",
        bg: ownPalette ? v.bg : "#fffdf8",
        gap: +v.gap,
        footer: v.footer,
        name: v.name,
      }),
    );
  }
  if (k === "local" && !item().lock)
    return edit("One placement", (m) => {
      for (let [a, x] of Object.entries(v))
        m.pages[p].items[l][a] = [
          "group",
          "art",
          "cols",
          "x",
          "y",
          "gutter",
        ].includes(a)
          ? parseInt(x)
          : x;
    });
  if (k === "addPage" || k === "pageEdit") {
    let slug =
      k === "pageEdit" && !p
        ? "/"
        : (v.slug || v.name).trim().toLowerCase().replace(/\s+/g, "-");
    if (
      (slug !== "/" && !/^[a-z0-9-]+$/.test(slug)) ||
      (slug === "/" && (k === "addPage" || p)) ||
      d.pages.some((x, i) => x.slug === slug && (k === "addPage" || i !== p))
    ) {
      dlg
        .querySelector("form")
        .insertAdjacentHTML(
          "beforeend",
          warn("Use a unique route with letters, digits and hyphens."),
        );
      return;
    }
    return edit("Navigation", (m) => {
      if (k === "addPage") {
        p = m.pages.length;
        m.pages.push({ items: [] });
      }
      Object.assign(m.pages[p], { slug, title: v.name });
      if (v.first && p) {
        m.pages.splice(1, 0, ...m.pages.splice(p, 1));
        p = 1;
      }
      l = 0;
    });
  }
  if (k === "metadata")
    return edit("Shared metadata", (m) => {
      m.groups.forEach((g, i) => {
        if (v["g" + i]) {
          if (!g.ids.includes(chosen)) g.ids.push(chosen);
        } else g.ids = g.ids.filter((j) => j !== chosen);
        delete v["g" + i];
      });
      Object.assign(m.art[chosen], v);
    });
  if (k === "replace")
    return edit("Shared source", (m) => {
      let x = m.art[chosen];
      x.versions.push(x.src);
      x.src = m.art[parseInt(v.src)].src;
    });
  if (k === "bulk")
    return edit("Collection membership", (m) => {
      let g = m.groups[parseInt(v.group)];
      g.ids = [...new Set([...g.ids, ...marks])];
    });
  if (k === "rename")
    return edit("Collection name", (m) => (m.groups[n].name = v.name));
  if (k === "collection")
    return edit("Collection created", (m) =>
      m.groups.push({ name: v.name, ids: [...marks] }),
    );
  if (k === "effect")
    return edit("Effect changed", (m) => {
      m.effect = v.effect;
      m.low = !!v.low;
    });
  if (k === "profile") {
    s.notices = !!v.alerts;
    s.factor = !!v.factor;
    s.consent = !!v.consent;
    return edit("Profile preferences", (m) => (m.name = v.name));
  }
  if (k === "settings")
    return edit("Site settings", (m) =>
      Object.assign(m, {
        ...v,
        index: !!v.index,
        private: !!v.private,
        password: !!v.password,
      }),
    );
  if (k === "sub") return edit("Platform address", (m) => (m.sub = v.sub));
  if (k === "domain") {
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(v.domain))
      return toast("Check the domain");
    s.pending = v.domain;
  }
  if (k === "case") s.tickets.push({ ...v, state: "Open" });
  if (k === "reply") {
    let x = s.inbox[thread];
    x.unsent = v.fail ? v.reply : "";
    if (v.fail) notice = "Failed. Reply retained for retry.";
    else {
      x.messages.push("Mira · " + v.reply);
      x.status = "Answered";
      notice = "Simulated reply recorded.";
    }
  }
  persist();
  render();
}
document.addEventListener(
  "error",
  (e) => {
    if (e.target.matches?.(".edition img"))
      e.target.replaceWith(document.createTextNode("Image unavailable"));
  },
  true,
);
document.onclick = (e) => {
  const turn = e.target.closest("[data-turn]");
  if (turn && !stale && !pendingSecurity) return editions.turn(turn);
  let t = e.target.closest("[data-act]");
  if (!t) return;
  action(t.dataset.act);
};
document.onsubmit = (e) => {
  e.preventDefault();
  submit(e.target.dataset.form, Object.fromEntries(new FormData(e.target)));
};
document.onkeydown = (e) => {
  if (e.target.matches("textarea") && e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    e.target.form.requestSubmit();
  }
  if ((e.metaKey || e.ctrlKey) && e.key === "k" && s.auth) {
    e.preventDefault();
    action("menu");
  }
};
document.addEventListener("focusout", (e) => {
  let j = e.target.dataset.edit;
  if (
    !stale &&
    j != null &&
    e.target.isConnected &&
    item() &&
    !page().items[j].lock &&
    page().items[j].text !== e.target.innerText
  )
    edit("Text", (m) => (m.pages[p].items[j].text = e.target.innerText));
});
document.onchange = (e) => {
  if (e.target.dataset.reel && !stale && !pendingSecurity)
    return editions.turn(
      e.target,
      "pick:" + e.target.dataset.reel.split(",")[e.target.value],
    );

  let t = e.target,
    k = t.dataset.key,
    v = t.value;
  if (t.type === "file") return intake(t.files);
  if (!k) return;
  if (k === "period") range = v;
  else if (k === "order") order = v;
  else if (k === "mode") mode = v;
  else if (k === "width") width = v;
  else if (k === "compare") {
    compare = names.indexOf(v);
    return templatePreview();
  } else if (k === "tone") {
    tone = localStorage.tone = v;
    paint();
  } else filters[k] = v;
  render();
};
document.oninput = (e) => {
  if (e.target.id === "query") {
    query = e.target.value;
    ({ Templates: catalog, Work: paintWork, Inbox: messages })[route]();
  }
};
document.ondragover = (e) => e.preventDefault();
document.ondrop = (e) => {
  e.preventDefault();
  if (e.target.closest("#drop")) intake(e.dataTransfer.files);
};
onhashchange = nav;
nav();
