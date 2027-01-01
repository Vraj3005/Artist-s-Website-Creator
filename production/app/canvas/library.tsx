import { useState, useRef, useEffect } from "react";
import { catalog, registry, type Edition } from "../editions";
import { PortfolioView } from "./portfolio";
import type { Portfolio, Command } from "../../src/model";
import { illustrations, addPrint } from "../../src/studies";
import "./library.css";

const sample: Portfolio = {
  profile: { name: "Lina Park", style: "paper", bio: "" },
  art: illustrations.map((a) => ({
    ...addPrint(a).meta,
    id: a.asset,
    media: a.asset,
    asset: a.asset,
  })),
  groups: [],
  pages: [
    {
      id: "home",
      title: "Home",
      sections: [
        {
          title: "Selected works",
          id: "prints",
          placements: illustrations.map((a) => ({
            art: a.asset,
            id: a.asset,
            fit: "contain",
            x: 50,
            y: 50,
          })),
        },
      ],
    },
  ],
};
const editable = catalog.filter((x) => x.renderer);
const filters = ["discipline", "layout", "mood", "density"] as const;
const sizes = { Desktop: 1100, Tablet: 768, Phone: 375 };
function Layout({
  item,
  content,
  denied,
  width,
  mini = false,
}: {
  item: Edition;
  content: Portfolio;
  denied: string[];
  width: number;
  mini?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [scale, resize] = useState(1);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      resize(Math.min(1, entry.contentRect.width / width)),
    );
    observer.observe(host.current!);
    return () => observer.disconnect();
  }, [width]);
  if (!item.renderer)
    return (
      <div ref={host} className="reference">
        <img
          loading="lazy"
          src={item.cover}
          alt={item.name + " sample concept"}
        />
      </div>
    );
  // Keep miniature previews bounded even for multi-page portfolios.
  const pages = mini
    ? content.pages
        .slice(0, 1)
        .map((page) => ({
          ...page,
          sections: page.sections
            .slice(0, 2)
            .map((section) => ({
              ...section,
              placements: section.placements
                .filter((p) => !denied.includes(p.art))
                .slice(0, 6),
            })),
        }))
    : content.pages;
  const data = {
    ...content,
    pages,
    profile: {
      ...content.profile,
      design: item.renderer,
      ...(content === sample ? item.defaults : {}),
    },
  };
  return (
    <div ref={host} className="proofWindow" inert={mini}>
      <div className="sheet" style={{ width, zoom: scale }}>
        <PortfolioView model={data} denied={denied} thumbnail={mini} />
      </div>
    </div>
  );
}
function read(key: string): string[] {
  try {
    const x = JSON.parse(sessionStorage.getItem(key) ?? "[]");
    return Array.isArray(x) ? x.filter((id) => registry.has(id)) : [];
  } catch {
    return [];
  }
}
export default function Library({
  workspace,
  draft,
  denied,
  manual,
  disabled,
  move,
}: {
  workspace: string;
  draft: Portfolio | null;
  denied: string[];
  manual: (command: Command) => void;
  disabled: boolean;
  move: (s: string) => void;
}) {
  const [term, search] = useState(""),
    [group, setGroup] = useState("All"),
    [filter, set] = useState<Record<string, string>>({});
  const [favorites, star] = useState<string[]>([]),
    [recent, remember] = useState<string[]>([]);
  const [own, toggle] = useState(!!draft),
    [size, device] = useState<keyof typeof sizes>("Desktop");
  const [pair, show] = useState<string[]>([]),
    [side, switchSide] = useState(0);
  const modal = useRef<HTMLDialogElement>(null);
  const key = "editions:" + workspace + ":";
  useEffect(() => {
    star(read(key + "stars"));
    remember(read(key + "recent"));
  }, [key]);
  function save(tag: string, ids: string[]) {
    if (tag === "stars") star(ids);
    else remember(ids);
    try {
      sessionStorage.setItem(key + tag, JSON.stringify(ids));
    } catch {}
  }
  function visit(ids: string[]) {
    save("recent", Array.from(new Set([...ids, ...recent])));
  }
  function open(...ids: string[]) {
    visit(ids);
    show(ids);
    switchSide(0);
    modal.current?.showModal();
    modal.current?.scrollTo(0, 0);
  }
  const source = own && draft ? draft : sample;
  const blocked = source === sample ? [] : denied;
  const count = source.pages
    .flatMap((p) => p.sections.flatMap((s) => s.placements))
    .filter((p) => !blocked.includes(p.art)).length;
  const items = (
    group === "Recent" ? recent.map((k) => registry.get(k)!) : catalog
  ).filter(
    (x) =>
      (group !== "Favorites" || favorites.includes(x.version)) &&
      (group !== "Editable" || x.renderer) &&
      [x.name, x.description, x.availability, ...filters.map((k) => x[k])]
        .join(" ")
        .toLowerCase()
        .includes(term.trim().toLowerCase()) &&
      filters.every((k) => !filter[k] || filter[k] === x[k]),
  );
  const sources = (
    <div className="segments">
      <button disabled={!draft} aria-pressed={own} onClick={() => toggle(true)}>
        My portfolio
      </button>
      <button aria-pressed={!own} onClick={() => toggle(false)}>
        Sample art
      </button>
    </div>
  );
  function reset() {
    search("");
    setGroup("All");
    set({});
  }
  function compare(first = "folio@1") {
    open(first, first === "pixel@1" ? "folio@1" : "pixel@1");
  }
  return (
    <div className="library">
      <div className="libLine">
        <div>
          <small>STUDIO / 12 TEMPLATES</small>
          <h1>Find your rhythm.</h1>
        </div>
        <button className="compare" onClick={() => compare()}>
          ◫　Compare layouts
        </button>
      </div>
      <div className="libLine">
        {sources}
        <span>
          {count} visible placements ·{" "}
          {source === sample ? "Synthetic samples" : "Private draft"} · Only
          editable layouts use your work.
        </span>
      </div>
      <div className="refine">
        <input
          type="search"
          placeholder="Search templates or tags"
          aria-label="Search templates"
          value={term}
          onChange={(e) => search(e.target.value)}
        />
        {filters.map((k) => (
          <select
            aria-label={k}
            key={k}
            value={filter[k] ?? ""}
            onChange={(e) => set({ ...filter, [k]: e.target.value })}
          >
            <option value="">{k[0].toUpperCase() + k.slice(1)}</option>
            {Array.from(new Set(catalog.map((x) => x[k])))
              .sort()
              .map((v) => (
                <option key={v}>{v}</option>
              ))}
          </select>
        ))}
        <button onClick={reset}>Clear filters</button>
      </div>
      <div className="libLine">
        <div className="segments">
          {["All", "Editable", "Favorites", "Recent"].map((g) => (
            <button
              key={g}
              aria-pressed={group === g}
              onClick={() => setGroup(g)}
            >
              {g}
            </button>
          ))}
        </div>
        <span role="status">
          {items.length} layouts ·{" "}
          {draft?.profile.design ?? "No template selected"}
        </span>
      </div>
      {!count && (
        <p>
          No visible placements. Try sample art or{" "}
          <button onClick={() => move("Site")}>Add work in Site</button>
        </p>
      )}
      {!items.length && (
        <p>
          No matching templates. Try fewer filters, or choose a heart to save a
          favorite in this tab. <button onClick={reset}>Show all</button>
        </p>
      )}
      <div className="shelves">
        {items.map((x) => {
          const id = x.version,
            fav = favorites.includes(id),
            active = x.renderer && draft?.profile.design === x.renderer;
          return (
            <div className="edition" key={id}>
              <div className="mount">
                <span className="editionTag">
                  {active ? "● Current" : x.availability}
                </span>
                <Layout
                  item={x}
                  content={source}
                  denied={blocked}
                  width={900}
                  mini
                />
                <button
                  className="explore"
                  aria-label={"Explore " + x.name}
                  onClick={() => open(id)}
                >
                  <span>Explore ↗</span>
                </button>
              </div>
              <div className="libLine">
                <h2>{x.name}</h2>
                <button
                  aria-label={"Favorite " + x.name}
                  aria-pressed={fav}
                  onClick={() =>
                    save(
                      "stars",
                      fav
                        ? favorites.filter((k) => k !== id)
                        : [id, ...favorites],
                    )
                  }
                >
                  {fav ? "♥" : "♡"}
                </button>
              </div>
              <small>
                {active ? "Current · Editable" : x.availability}　/　
                {x.discipline}
              </small>
              <p>{x.description}</p>
              {x.renderer && (
                <div className="libLine">
                  <button onClick={() => compare(id)}>Compare</button>
                  {draft && !active && (
                    <button
                      disabled={disabled}
                      onClick={() => {
                        visit([id]);
                        manual({ type: "template", design: x.renderer! });
                      }}
                    >
                      Preview {x.name}
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <dialog
        ref={modal}
        className="comparison"
        aria-label="Layout preview"
        onClose={() => show([])}
      >
        <div className="libLine">
          <button onClick={() => modal.current?.close()}>
            ← Back to templates
          </button>
          {pair.some((id) => registry.get(id)?.renderer) && (
            <>
              {sources}
              <div className="segments">
                {(Object.keys(sizes) as (keyof typeof sizes)[]).map((k) => (
                  <button
                    key={k}
                    aria-pressed={size === k}
                    onClick={() => device(k)}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <p>
          {source === sample
            ? "Sample artwork is never copied to your draft. "
            : "Your placements, crops, color and type overrides stay. "}
          Only a reviewed draft change can switch layouts.
        </p>
        {pair.length === 2 && (
          <div className="ab segments">
            {pair.map((id, i) => (
              <button
                key={id}
                aria-pressed={side === i}
                onClick={() => switchSide(i)}
              >
                {i ? "B" : "A"} · {registry.get(id)!.name}
              </button>
            ))}
          </div>
        )}
        <div className={pair.length === 2 ? "pairs dual" : "pairs"}>
          {pair.map((id, i) => {
            const x = registry.get(id)!;
            return (
              <div className={side === i ? "viewing" : "other"} key={id}>
                <div className="libLine">
                  {pair.length === 2 ? (
                    <select
                      aria-label={i ? "Layout B" : "Layout A"}
                      value={id}
                      onChange={(e) => {
                        const next = [...pair];
                        next[i] = e.target.value;
                        show(next);
                        visit(next);
                      }}
                    >
                      {editable.map((y) => (
                        <option
                          key={y.version}
                          disabled={y.version === pair[1 - i]}
                          value={y.version}
                        >
                          {y.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <b>{x.name}</b>
                  )}
                  {!x.renderer ? (
                    <span>Preview only · sample cover</span>
                  ) : !draft ? (
                    <button
                      onClick={() => {
                        modal.current?.close();
                        move("Site");
                      }}
                    >
                      Start in Site
                    </button>
                  ) : draft.profile.design === x.renderer ? (
                    <b>Current layout</b>
                  ) : (
                    <button
                      disabled={disabled}
                      onClick={() => {
                        modal.current?.close();
                        manual({ type: "template", design: x.renderer! });
                      }}
                    >
                      Review {x.name} →
                    </button>
                  )}
                </div>
                <div
                  className="viewport"
                  tabIndex={0}
                  role="region"
                  aria-label={x.name + " portfolio"}
                >
                  <Layout
                    item={x}
                    content={source}
                    denied={blocked}
                    width={sizes[size]}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </dialog>
    </div>
  );
}
