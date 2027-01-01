import { useState } from "react";
import { Print, PortfolioView } from "./portfolio";
import type { Studio } from "../../src/releases";
import { designs } from "../../src/appearance";
import { editions } from "../editions";
import type { Intent } from "../../src/brief";
const services = {
  Analytics:
    "Visitor measurement is off. There is no tracking script on test releases.",
  Subscription: "No active billing. Plans and quotas have not been set.",
  Domains:
    "Test releases stay inside the studio. No public domain has been connected.",
  Integrations: "Drive and Dropbox are offline. No files are shared.",
  WhatsApp:
    "Planned flow · send artwork, review a proposal and confirm the exact release with “Yes, publish”. No device is paired.",
  "MCP permissions":
    "No assistants authorized. External tools will start with scoped read-only access.",
  Help: "Try “Make it darker” or “Undo my last change”. Inspect edits a placement independently. Work metadata follows the original. Test publication needs a second confirmation.",
};
export const rooms = [
  "Home",
  "Work",
  "Site",
  "Inbox",
  "Templates",
  "Preview",
  "Settings",
];
export default function Rooms({
  initialPhone,
  context,
  room,
  studio,
  move,
  inspect,
  manual,
  ask,
  disabled,
  notice,
}: {
  initialPhone: boolean;
  context: string;
  room: string;
  studio: Studio;
  move: (s: string, mobile?: boolean) => void;
  inspect: (id?: string) => void;
  manual: (cmd: Intent) => void;
  ask: (q: string) => void;
  disabled: boolean;
  notice: string;
}) {
  const { draft: m, base, withdrawn } = studio;
  const [query, search] = useState(""),
    [group, filter] = useState(""),
    [list, compact] = useState(false),
    [phone, small] = useState(initialPhone),
    [opened, read] = useState(false),
    [current, pick] = useState("");
  const art = m?.art.filter((a) => !withdrawn.includes(a.id)) ?? [];

  const visible = art.filter(
    (a) =>
      a.title.toLowerCase().includes(query.toLowerCase()) &&
      (!group || m?.groups.find((g) => g.id === group)?.works.includes(a.id)),
  );
  const chosen = visible.find((a) => a.id === current);
  const placements = (id: string) =>
    m?.pages.flatMap((p) =>
      p.sections.flatMap((s) =>
        s.placements
          .filter((a) => a.art === id)
          .map((a) => ({ ...a, label: p.title + " / " + s.title })),
      ),
    ) ?? [];
  const preview = m ? (
    <div className={phone ? "sheet narrow" : "sheet"}>
      <PortfolioView model={m} denied={withdrawn} />
    </div>
  ) : (
    <p>No draft yet. Open Site to create your first page.</p>
  );
  return (
    <div className="rooms">
      <div className="roomTitle">
        <h1>
          {room === "Home" ? "Welcome, " + (m?.profile.name ?? "artist") : room}
        </h1>
        <button onClick={() => move("Site")}>Continue editing ↗</button>
      </div>
      <form
        className="command"
        onSubmit={(e) => {
          e.preventDefault();
          ask(String(new FormData(e.currentTarget).get("command")));
        }}
      >
        <label>
          Local commands · {context} {chosen && " / " + chosen.title}
          <input
            disabled={disabled}
            key={chosen?.id}
            defaultValue={chosen ? "Place " + chosen.title + " here" : ""}
            name="command"
            maxLength={250}
            required
            placeholder={
              m
                ? m.profile.style === "night"
                  ? "Use a light background"
                  : "Make it darker"
                : "Create my portfolio"
            }
          />
        </label>
        <button disabled={disabled}>Review instruction →</button>
      </form>
      <p role="status">{notice}</p>
      {room === "Home" && (
        <div className="desk">
          <div>
            <small>01 / YOUR DRAFT　·　R{base}</small>
            {preview}
          </div>
          <div>
            <small>02 / STUDIO NOTES</small>
            <h2>Where next?</h2>
            <p>Try a local instruction</p>
            <button
              disabled={disabled}
              onClick={() =>
                ask(
                  m
                    ? "Use " +
                        (m.profile.design === "Afterlight"
                          ? "Quiet Wall"
                          : "Afterlight")
                    : "Create my portfolio",
                )
              }
            >
              {m
                ? "Use " +
                  (m.profile.design === "Afterlight"
                    ? "Quiet Wall"
                    : "Afterlight")
                : "Create my portfolio"}
            </button>
            <p>
              {art.length} available works · {m?.groups.length ?? 0} collections
            </p>
            <button onClick={() => inspect()}>Manage art & collections</button>
            <button onClick={() => move("Templates")}>Browse templates</button>
            <button onClick={() => move("Preview", true)}>
              Check mobile layout
            </button>
            <h2>Activity</h2>
            <p>
              {studio.pending.length} open proposals · {base} saved revisions
            </p>
            <p>
              {studio.published
                ? "Last test publication · r" + studio.published
                : "No public site. Your work stays private."}
            </p>
          </div>
        </div>
      )}
      {room === "Work" && (
        <>
          <div className="bar">
            <input
              type="search"
              aria-label="Search artwork"
              placeholder="Search work…"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Collection"
              value={group}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">All collections</option>
              {m?.groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
            <button onClick={() => compact(!list)}>
              {list ? "Grid" : "List"}
            </button>
            <button onClick={() => inspect()}>
              Add study / edit collection
            </button>
          </div>
          <p>
            {visible.length} available · {withdrawn.length} withdrawn · Local
            sample media only
          </p>
          {chosen && (
            <section className="desk">
              <div>
                <h2>{chosen.title}</h2>
                <p>
                  {chosen.medium} · {chosen.credit}
                </p>
                <p>{chosen.description}</p>
                <p>Alternative text · {chosen.alt}</p>
                <button onClick={() => inspect(chosen.id)}>
                  Edit original details
                </button>
                <button onClick={() => pick("")}>Close details</button>
              </div>
              <div>
                <h2>Draft placements</h2>
                {placements(chosen.id).length === 0 && <p>Library only</p>}
                {placements(chosen.id).map((a, index) => (
                  <button key={a.id} onClick={() => inspect(a.id)}>
                    {index + 1}. {a.label} · {a.fit} ↗
                  </button>
                ))}
              </div>
            </section>
          )}
          {!visible.length && (
            <p>
              No matching artwork. Clear filters or add a study in the
              inspector.
            </p>
          )}
          <div className={list ? "listing" : "rack"}>
            {visible.map((a) => (
              <button
                aria-pressed={chosen === a}
                key={a.id}
                onClick={() => pick(a.id)}
              >
                <Print {...a} />
                <strong>{a.title}</strong>
                <small>
                  {placements(a.id).length} in draft ·{" "}
                  {placements(a.id).length ? "Placed" : "Library"}
                </small>
              </button>
            ))}
          </div>
        </>
      )}
      {room === "Preview" && (
        <>
          <button onClick={() => small(!phone)}>
            {phone ? "Desktop width" : "Mobile width"}
          </button>
          <p>Private draft · Actual size limited by your screen</p>
          {preview}
        </>
      )}
      {room === "Templates" && (
        <div className="rack">
          {editions.map(([name, field, caption], i) => (
            <div key={name}>
              <img
                src={"/press/" + i + ".webp"}
                alt={field + " sample"}
                loading="lazy"
              />
              <h2>{name}</h2>
              <small>
                {field} · {i < 3 ? "Working layout" : "Preview only"}
              </small>
              {i < 3 && m && (
                <button
                  disabled={disabled || m.profile.design === name}
                  onClick={() =>
                    manual({ type: "template", design: designs[i] })
                  }
                >
                  {m.profile.design === name
                    ? "Current layout"
                    : "Preview " + name}
                </button>
              )}
              <p>{caption}</p>
            </div>
          ))}
        </div>
      )}
      {room === "Inbox" && (
        <>
          <p>
            Visitor delivery is offline. This example resets when you leave.
          </p>
          {art[0] ? (
            <>
              <button onClick={() => read(!opened)}>
                {opened ? "Read · Mark unread" : "Unread · Open inquiry"} /{" "}
                {art[0].title}
              </button>
              {opened && (
                <section>
                  <small>FICTIONAL EXAMPLE / RAE</small>
                  <h2>Is {art[0].title} available as a print?</h2>
                  <button onClick={() => inspect(art[0].id)}>
                    View original
                  </button>
                </section>
              )}
            </>
          ) : (
            <p>
              No inquiries. Place a work to see how an inquiry would link to it.
            </p>
          )}
        </>
      )}
      {room === "Settings" && (
        <>
          <a href="/access">Account, workspace name and sign out ↗</a>
          {Object.entries(services).map(([key, value]) => (
            <details key={key}>
              <summary>{key}</summary>
              <p>{value}</p>
            </details>
          ))}
        </>
      )}
    </div>
  );
}
