"use client";
import Rooms, { rooms } from "./rooms";
import { useState, useRef, useEffect } from "react";
import { send, type Action } from "./actions";
import { studies, resolveTitle } from "../../src/studies";
import { Inspector, type Edits } from "./inspector";
import { PortfolioView, Print } from "./portfolio";
import type { Studio, Review } from "../../src/releases";
import type { Request, Intent } from "../../src/brief";
import type { Portfolio } from "../../src/model";

function summary(
  plan: Review,
  base: Portfolio | null,
  released: Portfolio | null,
  denied: string[],
) {
  const op = plan.intent;
  const model = plan.document;
  const pages = model.pages;
  const placements = pages.flatMap((p) =>
    p.sections.flatMap((s) =>
      s.placements
        .filter((x) => !denied.includes(x.art))
        .map((x, index) => ({
          ...x,
          position: index + 1,
          name: p.title + " / " + s.title,
        })),
    ),
  );
  const work = (id: string) => model.art.find((a) => a.id === id)?.title;
  const affected = (id: string) =>
    placements
      .filter((p) => p.art === id)
      .map((p) => p.name)
      .join(", ") || "No placements";
  switch (op.type) {
    case "start":
      return "Start a private draft for " + op.name;
    case "template":
      return (
        "All pages · " +
        (base?.profile.design ?? "Original") +
        " → " +
        op.design +
        ". Preserves palette, type overrides and placements."
      );
    case "font":
      return "All pages · Typography → " + op.face;
    case "style":
      return "All pages · " + base?.profile.style + " → " + op.style;
    case "profile":
      return "Change the site name and biography.";
    case "add":
      return (
        "Add " +
        op.meta.title +
        " to Work only. Place it separately to include it on the website."
      );
    case "metadata":
      return "Original details · " + affected(op.art);
    case "collect":
      return op.title + " · " + op.works.map(work).join(", ") + " · Work only";
    case "members":
      return "Update collection membership";
    case "place":
      return "Place " + work(op.art) + " · " + affected(op.art);
    case "unplace": {
      const removed = base?.pages
        .flatMap((p) =>
          p.sections.flatMap((s) =>
            s.placements.map((x) => ({
              ...x,
              name: p.title + " / " + s.title,
            })),
          ),
        )
        .find((x) => x.id === op.placement);
      return (
        "Remove " +
        (removed ? work(removed.art) : "this image") +
        " from " +
        removed?.name +
        " only. Keep the original in Work."
      );
    }
    case "framing":
      return (
        "This placement only · " +
        placements.find((x) => x.id === op.placement)?.name +
        " · Position " +
        placements.find((x) => x.id === op.placement)?.position +
        " · Caption" +
        " · " +
        (op.caption || "original title") +
        " · " +
        op.fit +
        " (" +
        op.x +
        "%, " +
        op.y +
        "%). Work stays unchanged."
      );
    case "crop":
      return (
        "One placement in " +
        placements.find((x) => x.id === op.placement)?.name +
        " · " +
        op.fit +
        " · " +
        op.x +
        "%, " +
        op.y +
        "%"
      );
    case "page":
      return "Add page · " + op.title;
    case "section":
      return "Add section · " + op.title;
    case "heading":
      return "Change heading to " + op.title;
    case "withdraw":
      return (
        "Permanently hide " +
        work(op.art) +
        " in draft and every release, including restored versions. This cannot be undone. " +
        "Draft · " +
        affected(op.art) +
        ". Test release · " +
        (released?.pages
          .flatMap((p) =>
            p.sections.flatMap((s) =>
              s.placements
                .filter((x) => x.art === op.art)
                .map(() => p.title + " / " + s.title),
            ),
          )
          .join(", ") || "No placements")
      );
    case "restore":
      return (
        "Restore r" +
        op.target +
        " to a new draft. Keep newer original records. Withdrawals remain in force. The test release stays unchanged."
      );
    case "publish":
      return (
        "Replace the whole local test release with draft r" +
        plan.base +
        ". " +
        pages.length +
        (pages.length === 1 ? " page · " : " pages · ") +
        placements.length +
        (placements.length === 1 ? " placement." : " placements.") +
        " No public deployment."
      );
  }
}
function ReviewDetails({
  plan,
  old,
  released,
  denied,
}: {
  plan: Review;
  old: Portfolio | null;
  denied: string[];
  released: Portfolio | null;
}) {
  const i = plan.intent;
  const work =
    i.type === "add"
      ? plan.document.art.at(-1)
      : i.type === "metadata"
        ? plan.document.art.find((x) => x.id === i.art)
        : null;
  return (
    <>
      <p>{summary(plan, old, released, denied)}</p>
      {(i.type === "publish" || i.type === "restore") && (
        <p>
          {plan.document.profile.design ?? "Original"} ·{" "}
          {plan.document.profile.style} ·{" "}
          {plan.document.profile.face ?? "Inherited"} type
        </p>
      )}
      {work && (
        <div className="workDetail">
          <Print {...work} />
          <b>{work.title}</b>
          <p>
            {work.alt} · {work.medium} · {work.credit}
          </p>
        </div>
      )}
      {i.type === "publish" && (
        <details>
          <summary>Pages and visible placements</summary>
          {plan.document.pages.map((p) => (
            <div key={p.id}>
              <b>{p.title}</b>
              {p.sections.map((s) => (
                <div key={s.id}>
                  <p>{s.title}</p>
                  {s.placements.map((x) => {
                    const a = plan.document.art.find(
                      (work) => work.id === x.art,
                    );
                    return (
                      <p key={x.id}>
                        {x.caption
                          ? x.caption + " (" + a?.title + ")"
                          : a?.title}{" "}
                        · {a?.credit} ·{" "}
                        {x.fit === "cover" ? "Cropped" : "Uncropped"}
                      </p>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
          <p>
            Only placed works appear. Library records and collections stay in
            the studio.
          </p>
        </details>
      )}
      {i.type === "restore" && (
        <details>
          <summary>Restored library and collections</summary>
          {plan.document.art.map((a) => (
            <p key={a.id}>
              {a.title} · {a.credit} · {a.alt}
            </p>
          ))}
          {plan.document.groups.map((g) => (
            <p key={g.id}>
              {g.title} · {g.works.length}
            </p>
          ))}
        </details>
      )}
    </>
  );
}
export default function Editor({
  view,
  initial,
  w,
  preferences,
}: {
  view?: string;
  preferences: import("../../src/setup").Preferences | null;
  initial: Studio;
  w: string;
}) {
  const [room, changeRoom] = useState(
    view && rooms.includes(view) ? view : "Site",
  );
  const [mobileEntry, setMobileEntry] = useState(false);
  function move(next: string, mobile = false) {
    setMobileEntry(mobile);
    changeRoom(next);
    const url = new URL(location.href);
    url.searchParams.set("view", next);
    url.hash = "";
    history.replaceState(history.state, "", url);
    window.scrollTo(0, 0);
  }
  const [edits, editFields] = useState<Edits>({});
  const localSubmission = useRef<{ id: string; fields: Edits } | null>(null);
  const [studio, setStudio] = useState(initial);
  const [plan, setPlan] = useState<Review | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [selection, select] = useState("");
  const [active, activate] = useState("");
  const [tab, go] = useState<"Talk" | "Inspect" | "History">(
    preferences?.route === "Manual" ? "Inspect" : "Talk",
  );
  const [before, toggle] = useState(false);
  const [live, showLive] = useState(false);
  const [phone, resize] = useState(false);
  const [locked, lock] = useState(false);
  const [brief, setBrief] = useState("");
  const [last, setLast] = useState("");
  const [retry, setRetry] = useState<{
    action: Action;
    submitted?: string;
  } | null>(null);
  const running = useRef(false);
  const channel = useRef<BroadcastChannel | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const { draft, base, withdrawn } = studio;
  useEffect(() => {
    if (locked) {
      editFields({});
      localSubmission.current = null;
      return;
    }
    const allowed = new Set(
      draft?.art.filter((a) => !withdrawn.includes(a.id)).map((a) => a.id),
    );
    const placements = new Set(
      draft?.pages.flatMap((p) =>
        p.sections.flatMap((s) =>
          s.placements.filter((x) => allowed.has(x.art)).map((x) => x.id),
        ),
      ),
    );
    editFields((previous) => {
      const next = { ...previous };
      for (const key of Object.keys(previous) as (keyof Edits)[]) {
        const [target, id] = key.split(":");
        if (
          (target === "original" && !allowed.has(id)) ||
          (target === "frame" && !placements.has(id))
        )
          delete next[key];
      }
      return next;
    });
  }, [locked, draft, withdrawn]);
  const current =
    draft?.pages.flatMap((p) => p.sections).find((s) => s.id === selection) ??
    draft?.pages[0].sections[0];
  const publication = plan?.intent.type === "publish";
  const comparing = publication ? studio.released : draft;
  const model = plan
    ? before
      ? comparing
      : plan.document
    : live
      ? studio.released
      : draft;
  const blocked =
    plan?.intent.type === "withdraw" && !before
      ? [...withdrawn, plan.intent.art]
      : withdrawn;
  useEffect(() => {
    function restored(event: PageTransitionEvent) {
      if (event.persisted) lock(true);
    }
    window.addEventListener("pageshow", restored);
    return () => window.removeEventListener("pageshow", restored);
  }, []);
  useEffect(() => {
    if (!("BroadcastChannel" in window)) return;
    const ch = new BroadcastChannel("sedani-studio");
    channel.current = ch;
    ch.onmessage = () => lock(true);
    return () => ch.close();
  }, []);
  useEffect(() => {
    if (plan) heading.current?.focus();
  }, [plan]);
  async function run(action: Action, submitted?: string) {
    if (running.current) return;
    const withdrawing =
      action.kind === "decision" &&
      action.result === "accept" &&
      plan?.intent.type === "withdraw";
    // The server may commit even when the browser never receives its reply.
    if (withdrawing) channel.current?.postMessage("withdrawal-pending");
    running.current = true;
    setBusy(true);
    setRetry(null);
    try {
      const r = await send(w, action);
      if (!r.ok) {
        if (r.reason === "denied" || r.reason === "stale") {
          lock(true);
          return;
        }
        if (r.reason === "failed") throw Error();
        setNotice(
          r.reason === "same"
            ? "No presentation change. Original files remain in Work and withdrawals cannot be undone."
            : r.reason === "unclear"
              ? "Choose a suggested instruction or select an existing work and section. No change."
              : "Check the form and your selection. No change.",
        );
        return;
      }
      // Retries carry the original request. Resumed reviews have only an ID
      // and never own the inspector text typed in this tab.
      if (action.kind === "review") {
        localSubmission.current = null;
        const req = action.request;
        if (
          typeof req !== "string" &&
          "manual" in req.input &&
          req.operation === r.plan?.operation
        ) {
          const cmd = req.input.manual;
          const fields: Edits = {};
          switch (cmd.type) {
            case "metadata":
              for (const k of ["title", "credit", "alt"] as const)
                fields[`original:${cmd.art}:${k}`] = cmd.meta[k];
              break;
            case "framing":
              for (const k of ["caption", "position", "x", "y", "fit"] as const)
                fields[`frame:${cmd.placement}:${k}`] = String(cmd[k]);
              break;
            case "profile":
              fields.name = cmd.name;
              fields.bio = cmd.bio;
              break;
            case "page":
              fields.page = cmd.title;
              break;
            case "heading":
              fields[`heading:${cmd.section}`] = cmd.title;
              break;
            case "section":
              fields[`section:${cmd.page}`] = cmd.title;
              break;
          }
          localSubmission.current = { id: req.operation, fields };
        }
      }
      if (action.kind === "decision") {
        const submittedFields = localSubmission.current;
        if (
          action.result === "accept" &&
          plan?.operation === action.id &&
          submittedFields?.id === action.id
        ) {
          editFields((latest) => {
            const remaining = { ...latest };
            for (const key of Object.keys(
              submittedFields.fields,
            ) as (keyof Edits)[]) {
              if (remaining[key] === submittedFields.fields[key])
                delete remaining[key];
            }
            return remaining;
          });
        }
        localSubmission.current = null;
      }
      setStudio(r.studio);
      setPlan(r.plan);
      if (r.plan) move("Site");
      toggle(false);
      showLive(false);
      setNotice(r.message);
      if (action.kind === "decision" && action.result !== "reject")
        channel.current?.postMessage("changed");
      if (
        action.kind === "review" &&
        typeof action.request !== "string" &&
        "text" in action.request.input
      ) {
        setLast(action.request.input.text);
        if (submitted !== undefined)
          setBrief((value) => (value === submitted ? "" : value));
      } else setLast("");
    } catch {
      setNotice(
        "Could not confirm the result. Retry the same request or reload to check saved history.",
      );
      setRetry({ action, submitted });
    } finally {
      setBusy(false);
      if (withdrawing) channel.current?.postMessage("refresh-required");
      running.current = false;
    }
  }
  function propose(input: Request["input"], submitted?: string) {
    return run(
      {
        kind: "review",
        request: {
          base,
          live: studio.live,
          operation: crypto.randomUUID(),
          input,
        },
      },
      submitted,
    );
  }
  const manual = (cmd: Intent) => propose({ manual: cmd });
  const ask = (text: string) => propose({ text, section: current?.id });
  function focus(id: string) {
    const s = draft?.pages
      .flatMap((p) => p.sections)
      .find((s) => s.placements.some((a) => a.id === id));
    if (s) {
      select(s.id);
      activate(id);
      go("Inspect");
      document.getElementById("tools")?.scrollIntoView({ block: "start" });
    }
  }
  function inspect(id = "") {
    move("Site");
    go("Inspect");
    activate(id);
    if (id) focus(id);
  }
  if (locked)
    return (
      <main>
        <h1>Refresh this workspace</h1>
        <p>
          Access, the saved revision or the review has changed. Reload before
          continuing.
        </p>
        <button onClick={() => location.reload()}>Reload workspace</button>
      </main>
    );
  const suggestions = !draft
    ? ["Create my portfolio"]
    : [
        draft.profile.style === "night"
          ? "Use a light background"
          : "Make it darker",
        "Use Quiet Wall",
        "Use Folio No. 1",
        "Use Afterlight",
        "Use Pixel Field",
        ...studies
          .filter((a) => !draft.art.some((x) => x.asset === a.asset))
          .map((a) => "Add " + a.title + " to Work"),
        ...draft.art
          .filter(
            (a) =>
              !withdrawn.includes(a.id) &&
              !/[\r\n]/.test(a.title) &&
              resolveTitle(draft.art, a.title).length === 1,
          )
          .map((a) => "Place " + a.title + " here"),
        ...(base > 1 ? ["Undo my last change"] : []),
        "Publish my website",
      ];
  return (
    <main className="canvas">
      <header>
        <a href="/access" className="brand">
          Sedani<span>✳</span>
        </a>
        <span className="status">
          {base ? "Draft r" + base : "New portfolio"} ·{" "}
          {studio.live
            ? "Test release " + studio.live + " / r" + studio.published
            : "Unpublished"}
        </span>
        <button
          disabled={!draft || busy || !!plan || live || !!retry}
          onClick={() => manual({ type: "publish" })}
        >
          Review publication ↗
        </button>
      </header>
      <nav className="studioNav" aria-label="Studio">
        {rooms.map((r) => (
          <button
            key={r}
            disabled={!!plan || busy || !!retry}
            aria-current={r === room ? "page" : undefined}
            onClick={() => {
              showLive(false);
              move(r);
            }}
          >
            {r}
          </button>
        ))}
      </nav>
      {room !== "Site" && !plan && !retry ? (
        <Rooms
          key={room}
          workspace={w}
          initialPhone={mobileEntry}
          context={
            current
              ? draft?.pages.find((p) => p.sections.includes(current))?.title +
                " / " +
                current.title
              : "New portfolio"
          }
          room={room}
          studio={studio}
          move={move}
          inspect={inspect}
          manual={manual}
          ask={ask}
          disabled={busy}
          notice={notice}
        />
      ) : (
        <div className="split">
          <aside id="tools">
            <p role="status" className="notice">
              {busy ? "Checking saved state…" : notice}
            </p>
            {retry && (
              <button
                disabled={busy}
                onClick={() => run(retry.action, retry.submitted)}
              >
                Retry same request
              </button>
            )}
            {live && (
              <p>Read-only test release. Select View draft to keep editing.</p>
            )}
            <fieldset disabled={busy || live || !!retry}>
              {plan ? (
                <div className="proof">
                  <small>REVIEW / r{plan.base} · 10 min limit</small>
                  <h1 ref={heading} tabIndex={-1}>
                    {publication ? "Test publication" : "Your proposal"}
                  </h1>
                  {last && <q>{last}</q>}
                  <ReviewDetails
                    plan={plan}
                    old={draft}
                    denied={withdrawn}
                    released={studio.released}
                  />
                  {comparing && (
                    <button
                      className="soft"
                      aria-pressed={before}
                      onClick={() => toggle(!before)}
                    >
                      {before ? "Show proposed" : "Show before"}
                    </button>
                  )}
                  <button
                    className="affirm"
                    disabled={before}
                    onClick={() =>
                      run({
                        kind: "decision",
                        id: plan.operation,
                        result: publication ? "publish" : "accept",
                      })
                    }
                  >
                    {publication
                      ? "Confirm test publication"
                      : plan.intent.type === "withdraw"
                        ? "Confirm withdrawal"
                        : "Accept draft"}
                  </button>
                  <button
                    className="soft"
                    onClick={() =>
                      run({
                        kind: "decision",
                        id: plan.operation,
                        result: "reject",
                      })
                    }
                  >
                    Reject
                  </button>
                </div>
              ) : (
                <>
                  <nav aria-label="Workspace tools">
                    {(["Talk", "Inspect", "History"] as const).map((t) => (
                      <button
                        key={t}
                        aria-pressed={tab === t}
                        onClick={() => go(t)}
                      >
                        {t}
                      </button>
                    ))}
                  </nav>
                  {tab === "Talk" && preferences?.brief && (
                    <details>
                      <summary>Creative brief</summary>
                      {preferences.brief}
                    </details>
                  )}
                  {tab === "Talk" && (
                    <>
                      <small>LOCAL SCRIPT · NO AI</small>
                      <h1>
                        {draft
                          ? "What would you change?"
                          : "Start with your name."}
                      </h1>
                      {current && (
                        <p>
                          Working on <b>{current.title}</b>
                        </p>
                      )}
                      <form
                        className="brief"
                        onSubmit={(e) => {
                          e.preventDefault();
                          propose({ text: brief, section: current?.id }, brief);
                        }}
                      >
                        <label>
                          Describe a change
                          <textarea
                            name="brief"
                            rows={3}
                            maxLength={250}
                            required
                            value={brief}
                            placeholder={suggestions[0]}
                            onChange={(e) => setBrief(e.target.value)}
                          />
                        </label>
                        <button>Preview instruction ↗</button>
                      </form>
                      <div className="suggest">
                        {suggestions.map((q) => (
                          <button key={q} onClick={() => ask(q)}>
                            {q}
                          </button>
                        ))}
                      </div>
                      {draft && !draft.art.length && (
                        <button
                          className="affirm"
                          onClick={() => go("Inspect")}
                        >
                          Choose sample artwork
                        </button>
                      )}
                    </>
                  )}
                  {tab === "Inspect" &&
                    (draft && current ? (
                      <Inspector
                        key={base}
                        edits={edits}
                        editFields={editFields}
                        draft={draft}
                        denied={withdrawn}
                        selected={current}
                        select={select}
                        propose={manual}
                        active={active}
                      />
                    ) : (
                      <form
                        action={(f) =>
                          manual({
                            type: "start",
                            name: String(f.get("artist")),
                          })
                        }
                      >
                        <label>
                          Artist name
                          <input name="artist" required maxLength={120} />
                        </label>
                        <button>Preview portfolio</button>
                      </form>
                    ))}
                  {tab === "History" && (
                    <>
                      <h1>Versions</h1>
                      <p>
                        Restoration creates another draft. Publication is
                        separate.
                      </p>
                      {base > 1 ? (
                        <form
                          action={(f) =>
                            manual({
                              type: "restore",
                              target: Number(f.get("revision")),
                            })
                          }
                        >
                          <label>
                            Earlier revision
                            <input
                              key={base}
                              type="number"
                              name="revision"
                              min={1}
                              max={base - 1}
                              defaultValue={base - 1}
                              required
                            />
                          </label>
                          <button>Preview restoration</button>
                        </form>
                      ) : (
                        <p>No earlier draft.</p>
                      )}
                    </>
                  )}
                  {studio.pending.map((id, n) => (
                    <button
                      className="resume"
                      key={id}
                      onClick={() => run({ kind: "review", request: id })}
                    >
                      Resume review {n + 1} · {id.slice(0, 6)}
                    </button>
                  ))}
                </>
              )}
            </fieldset>
          </aside>
          <div className="stage" aria-label="Website preview" role="region">
            <div className="stagebar">
              <b>
                {plan
                  ? before
                    ? "Before"
                    : "Proposed"
                  : live
                    ? "Test release"
                    : "Draft"}
              </b>
              {!plan && studio.released && (
                <button disabled={busy} onClick={() => showLive(!live)}>
                  {live ? "View draft" : "View test release"}
                </button>
              )}
              <button aria-pressed={phone} onClick={() => resize(!phone)}>
                {phone ? "Wide preview" : "Phone preview"}
              </button>
            </div>
            <div className={phone ? "narrow sheet" : "sheet"}>
              {model ? (
                <PortfolioView
                  model={model}
                  denied={blocked}
                  choose={plan || live || busy ? undefined : focus}
                />
              ) : (
                <div className="welcome">
                  <small>YOUR FIRST EXHIBITION / SAMPLE PRINTS</small>
                  <div>
                    {studies.slice(0, 3).map((x) => (
                      <Print key={x.asset} {...x} />
                    ))}
                  </div>
                  <h2>
                    From the studio
                    <br />
                    to the wall.
                  </h2>
                  <p>
                    Start with the sample identity or use Inspect for your own
                    fictional name.
                  </p>
                </div>
              )}
            </div>
            {!plan && draft && !live && !draft.art.length && (
              <p>Empty library · Open Inspect to add your first print.</p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
