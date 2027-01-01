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
}: {
  model: Portfolio;
  denied: string[];
  choose?: (id: string) => void;
}) {
  const { profile, pages } = model;
  return (
    <article
      data-design={profile.design}
      data-face={profile.face}
      className={"folio " + profile.style}
    >
      <div className="mast">
        <strong>{profile.name}</strong>
        <nav aria-label="Website pages">
          {pages.map((p) => (
            <a href={"#p" + p.id} key={p.id}>
              {p.title}
            </a>
          ))}
        </nav>
      </div>
      {profile.bio && <p className="bio">{profile.bio}</p>}
      {pages.map((p) => (
        <div key={p.id} id={"p" + p.id} className="folioPage">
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
                        <Print {...a} large />
                      </div>
                      <strong>{a.title}</strong>
                      <span>
                        {a.medium} · {a.credit}
                      </span>
                      {a.description && <span>{a.description}</span>}
                    </>
                  );
                  return choose ? (
                    <button
                      key={item.id}
                      className="artButton"
                      onClick={() => choose(item.id)}
                      aria-label={"Edit placement of " + a.title}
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
    </article>
  );
}
