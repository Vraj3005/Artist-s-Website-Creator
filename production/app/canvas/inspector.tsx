import type { Command, Portfolio } from "../../src/model";
import { Print } from "./portfolio";
import { studies, addPrint } from "../../src/studies";
export type Selection = Portfolio["pages"][number]["sections"][number];
export type Edits = Partial<
  Record<
    | `original:${string}`
    | `frame:${string}`
    | "name"
    | "bio"
    | "page"
    | `heading:${string}`
    | `section:${string}`,
    string
  >
>;
export function Inspector({
  edits,
  editFields,
  draft,
  denied,
  selected,
  select,
  propose,
  active,
}: {
  edits: Edits;
  editFields: (edits: Edits) => void;
  draft: Portfolio;
  denied: string[];
  selected: Selection;
  select: (s: string) => void;
  propose: (c: Command) => void;
  active: string;
}) {
  const page = draft.pages.find((p) => p.sections.includes(selected))!;
  const headingKey = `heading:${selected.id}` as const;
  const sectionKey = `section:${page.id}` as const;
  const item = selected.placements.find((x) => x.id === active);
  function field(name: string, fallback: string | number, artwork?: string) {
    const key = artwork
      ? (`original:${artwork}:${name}` as const)
      : (`frame:${active}:${name}` as const);
    return {
      value: edits[key] ?? fallback,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        editFields({ ...edits, [key]: e.target.value }),
    };
  }
  const positions = selected.placements.filter((x) => !denied.includes(x.art));
  const works = draft.art.filter((a) => !denied.includes(a.id));
  const used = draft.pages
    .flatMap((p) => p.sections)
    .flatMap((s) => s.placements);
  return (
    <div className="controls">
      {item && !denied.includes(item.art) && (
        <form
          className="frameControls"
          key={item.id}
          action={(f) =>
            propose({
              type: "framing",
              position: Number(f.get("position")),
              caption: String(f.get("caption")),
              placement: item.id,
              fit: f.get("fit") === "cover" ? "cover" : "contain",
              x: Number(f.get("x")),
              y: Number(f.get("y")),
            })
          }
        >
          <strong>
            Placement only · {draft.art.find((a) => a.id === item.art)?.title}
          </strong>
          <small>
            Only this appearance changes. Leave the caption blank to use the
            original title.
          </small>
          <label>
            Caption
            <input
              name="caption"
              maxLength={120}
              {...field("caption", item.caption ?? "")}
              placeholder="Use original title"
            />
          </label>
          <label>
            Position in section
            <select
              name="position"
              {...field("position", selected.placements.indexOf(item) + 1)}
            >
              {positions.map((p, i) => (
                <option key={p.id} value={selected.placements.indexOf(p) + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </label>
          <label>
            Image fit
            <select name="fit" {...field("fit", item.fit)}>
              <option value="contain">Show original</option>
              <option value="cover">Fill frame</option>
            </select>
          </label>
          <label>
            Horizontal focus
            <input type="range" name="x" {...field("x", item.x)} />
          </label>
          <label>
            Vertical focus
            <input type="range" name="y" {...field("y", item.y)} />
          </label>
          <button>Review framing</button>
          <button
            type="button"
            className="soft"
            onClick={() => propose({ type: "unplace", placement: item.id })}
          >
            Remove this placement
          </button>
        </form>
      )}
      <h2>Work</h2>
      <div className="swatches">
        {studies.map(({ asset, title, alt }) => (
          <button
            key={asset}
            disabled={draft.art.some((a) => a.asset === asset)}
            onClick={() =>
              propose(addPrint(studies.find((a) => a.asset === asset)!))
            }
          >
            <Print asset={asset} alt={alt} />
            {draft.art.some((a) => a.asset === asset) ? "Added" : "+ " + title}
          </button>
        ))}
      </div>
      {draft.art.map((a) => (
        <details key={a.id} open={a.id === active || undefined}>
          <summary>
            {a.title} ·{" "}
            {denied.includes(a.id)
              ? "Withdrawn"
              : used.filter((p) => p.art === a.id).length + " placements"}
          </summary>
          {!denied.includes(a.id) && (
            <>
              <button
                onClick={() =>
                  propose({ type: "place", art: a.id, section: selected.id })
                }
              >
                Place in {selected.title}
              </button>
              <form
                action={(f) =>
                  propose({
                    type: "metadata",
                    art: a.id,
                    meta: {
                      title: String(f.get("title")),
                      alt: String(f.get("alt")),
                      medium: a.medium,
                      credit: String(f.get("credit")),
                      description: a.description,
                    },
                  })
                }
              >
                <label>
                  Title
                  <input
                    name="title"
                    required
                    maxLength={120}
                    {...field("title", a.title, a.id)}
                  />
                </label>
                <label>
                  Image description
                  <input
                    name="alt"
                    required
                    maxLength={120}
                    {...field("alt", a.alt, a.id)}
                  />
                </label>
                <label>
                  Credit
                  <input
                    name="credit"
                    required
                    maxLength={120}
                    {...field("credit", a.credit, a.id)}
                  />
                </label>
                {Object.keys(edits).some((key) =>
                  key.startsWith(`original:${a.id}:`),
                ) && (
                  <small>
                    Unsaved original details. Review separately before
                    reloading.
                  </small>
                )}
                <button>Review original details</button>
              </form>
              <button
                className="danger"
                onClick={() => propose({ type: "withdraw", art: a.id })}
              >
                Withdraw from all views
              </button>
            </>
          )}
        </details>
      ))}
      {works.length > 0 && (
        <details>
          <summary>Collections · {draft.groups.length}</summary>
          {draft.groups.map((g) => (
            <p key={g.id}>
              {g.title} · {g.works.length} works
            </p>
          ))}
          <form
            action={(f) =>
              propose({
                type: "collect",
                title: String(f.get("title")),
                works: f.getAll("art").map(String),
              })
            }
          >
            <label>
              Collection title
              <input name="title" required maxLength={120} />
            </label>
            {works.map((a) => (
              <label className="tick" key={a.id}>
                <input type="checkbox" name="art" value={a.id} />
                {a.title}
              </label>
            ))}
            <button>Review collection</button>
          </form>
        </details>
      )}
      <h2>Site</h2>
      <label>
        Page and section
        <select value={selected.id} onChange={(e) => select(e.target.value)}>
          {draft.pages.map((p) =>
            p.sections.map((s) => (
              <option key={s.id} value={s.id}>
                {p.title} / {s.title}
              </option>
            )),
          )}
        </select>
      </label>
      <button
        onClick={() =>
          propose({
            type: "style",
            style: draft.profile.style === "night" ? "paper" : "night",
          })
        }
      >
        {draft.profile.style === "night" ? "Use paper" : "Use night"}
      </button>
      <details>
        <summary>Profile and pages</summary>
        {(edits.page !== undefined ||
          edits[headingKey] !== undefined ||
          edits[sectionKey] !== undefined) && (
          <small>
            Page fields are unsaved in this tab. Review separately before
            reloading.
          </small>
        )}
        <label>
          Typography
          <select
            value={draft.profile.face ?? "Inherited"}
            onChange={(e) =>
              propose({
                type: "font",
                face: e.target.value as "Serif" | "Sans" | "Inherited",
              })
            }
          >
            {["Inherited", "Serif", "Sans"].map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </label>
        <form
          action={(f) =>
            propose({
              type: "profile",
              name: String(f.get("name")),
              bio: String(f.get("bio")),
            })
          }
        >
          <label>
            Display name
            <input
              name="name"
              required
              maxLength={120}
              value={edits.name ?? draft.profile.name}
              onChange={(e) => editFields({ ...edits, name: e.target.value })}
            />
          </label>
          <label>
            Biography
            <textarea
              name="bio"
              maxLength={3000}
              value={edits.bio ?? draft.profile.bio}
              onChange={(e) => editFields({ ...edits, bio: e.target.value })}
            />
          </label>
          <button>Review profile</button>
          {(edits.name !== undefined || edits.bio !== undefined) && (
            <>
              <small>
                Unsaved in this tab. Review separately before reloading.
              </small>
              <button
                type="button"
                className="soft"
                onClick={() => {
                  const rest = { ...edits };
                  delete rest.name;
                  delete rest.bio;
                  editFields(rest);
                }}
              >
                Discard profile edits
              </button>
            </>
          )}
        </form>
        <form
          key={selected.id}
          action={(f) =>
            propose({
              type: "heading",
              section: selected.id,
              title: String(f.get("title")),
            })
          }
        >
          <label>
            Heading
            <input
              name="title"
              required
              maxLength={120}
              value={edits[headingKey] ?? selected.title}
              onChange={(e) =>
                editFields({ ...edits, [headingKey]: e.target.value })
              }
            />
          </label>
          <button>Review heading</button>
        </form>
        <form
          action={(f) =>
            propose({ type: "page", title: String(f.get("title")) })
          }
        >
          <label>
            New page
            <input
              value={edits["page"] ?? ""}
              onChange={(e) =>
                editFields({ ...edits, ["page"]: e.target.value })
              }
              name="title"
              required
              maxLength={120}
            />
          </label>
          <button>Review page</button>
        </form>
        <form
          action={(f) =>
            propose({
              type: "section",
              page: page.id,
              title: String(f.get("title")),
            })
          }
        >
          <label>
            New section on {page.title}
            <input
              value={edits[sectionKey] ?? ""}
              onChange={(e) =>
                editFields({ ...edits, [sectionKey]: e.target.value })
              }
              name="title"
              required
              maxLength={120}
            />
          </label>
          <button>Review section</button>
        </form>
      </details>
    </div>
  );
}
