import { useState, useId, useRef } from "react";
import type { Portfolio } from "../../src/model";
type Art = Portfolio["art"][number];
export function Print({
  asset,
  alt,
  large = false,
}: {
  asset: Art["asset"];
  alt: string;
  large?: boolean;
}) {
  return (
    <img
      src={"/studies/" + asset + ".webp"}
      srcSet={`/studies/${asset}-400.webp 400w, /studies/${asset}.webp 900w`}
      sizes={
        large
          ? "(max-width: 440px) 88vw, (max-width: 760px) 95vw, 580px"
          : "(max-width:760px) 25vw, 315px"
      }
      alt={alt}
      width="900"
      height="1080"
      loading="lazy"
    />
  );
}
export function PortfolioView({
  model,
  denied,
  choose,
  thumbnail = false,
}: {
  model: Portfolio;
  denied: string[];
  thumbnail?: boolean;
  choose?: (id: string) => void;
}) {
  const { profile, pages } = model;
  const prefix = useId();
  const pixel = profile.design === "Pixel Field";
  const box = useRef<HTMLDialogElement>(null);
  const [active, select] = useState("");
  const visible = pages
    .flatMap((p) => p.sections.flatMap((s) => s.placements))
    .filter((p) => !denied.includes(p.art));
  const index = visible.findIndex((p) => p.id === active);
  const current = visible[index];
  const detail = current && model.art.find((a) => a.id === current.art);
  function step(n: number) {
    select(visible[(index + n + visible.length) % visible.length].id);
  }

  return (
    <article
      data-design={profile.design}
      data-face={profile.face}
      className={"folio " + profile.style}
    >
      <div className="mast">
        <strong>{profile.name}</strong>
        <nav aria-label={(profile.design ?? "Portfolio") + " website pages"}>
          {pages.map((p) => (
            <a href={"#" + prefix + p.id} key={p.id}>
              {p.title}
            </a>
          ))}
        </nav>
      </div>
      {profile.bio && <p className="bio">{profile.bio}</p>}
      {pages.map((p) => (
        <div key={p.id} id={prefix + p.id} className="folioPage">
          <p className="folioTitle">{p.title}</p>
          {p.sections.map((s) => (
            <div key={s.id}>
              <h2>{s.title}</h2>
              <div
                className="hang"
                tabIndex={profile.design === "Afterlight" ? 0 : undefined}
                role="group"
                aria-label={s.title}
              >
                {s.placements.map((item) => {
                  const a = model.art.find((x) => x.id === item.art);
                  if (!a || denied.includes(item.art)) return null;
                  const label = (
                    <>
                      <div
                        className="mat"
                        style={
                          {
                            "--fit": item.fit,
                            "--point": item.x + "% " + item.y + "%",
                          } as React.CSSProperties
                        }
                      >
                        <Print {...a} large={!thumbnail} />
                      </div>
                      <strong>{item.caption || a.title}</strong>
                      <span>
                        {a.medium} · {a.credit}
                      </span>
                      {a.description && <span>{a.description}</span>}
                    </>
                  );
                  return choose || pixel ? (
                    <button
                      key={item.id}
                      className="artButton"
                      onClick={() => {
                        if (choose) choose(item.id);
                        else {
                          select(item.id);
                          box.current?.showModal();
                        }
                      }}
                      aria-label={
                        (choose ? "Edit placement of " : "View ") +
                        (item.caption || a.title)
                      }
                    >
                      {label}
                    </button>
                  ) : (
                    <figure key={item.id}>{label}</figure>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ))}
      {pixel && !choose && !thumbnail && (
        <dialog
          ref={box}
          className="pixelDetail"
          aria-label="Artwork detail"
          onClose={() => select("")}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") step(-1);
            if (e.key === "ArrowRight") step(1);
          }}
        >
          <button onClick={() => box.current?.close()}>Close ×</button>
          {detail && (
            <>
              <Print {...detail} large />
              <strong>{current.caption || detail.title}</strong>
              <p>
                {detail.medium} · {detail.credit}
              </p>
              <p>{detail.description}</p>
              <div aria-live="polite">
                <button onClick={() => step(-1)}>← Previous</button> {index + 1}{" "}
                / {visible.length}{" "}
                <button onClick={() => step(1)}>Next →</button>
              </div>
            </>
          )}
        </dialog>
      )}
    </article>
  );
}
