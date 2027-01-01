import "./access.css";
import Handoff from "../handoff";
import { preview } from "../../src/sandbox";
import SessionButton from "../session-button";
import { cookies } from "next/headers";
import { database, record } from "../../src/database";
import { home, Denied } from "../../src/identity";
import { account } from "../actions";
export const dynamic = "force-dynamic";
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ failed?: string; restart?: string }>;
}) {
  const token = (await cookies()).get("studio")?.value;
  let ready = false,
    info;
  const enabled = process.env.SEDANI_LOCAL_LOGIN === "enabled";
  try {
    ready =
      (
        await database().query(
          "select 1 from migrations where name='007_handoff.sql'",
        )
      ).rowCount === 1;
    if (ready && token && enabled) info = await home(database(), token);
  } catch (e) {
    if (!(e instanceof Denied)) {
      ready = false;
      record("unavailable");
    }
  }
  return (
    <main className="entry">
      <div>
        <a style={{ color: "inherit" }} href="/">
          ← Print Lab
        </a>
        <header>
          Sedani <small>Studio / Local development</small>
        </header>
        <h1>{info ? info.user.label : "Artist studio"}</h1>
        <p role="status">
          {ready
            ? "Database connected · Synthetic work only"
            : "Storage unavailable. Check local configuration and migrations."}
        </p>
        {(await searchParams).restart && (
          <p role="alert">
            This start expired or another tab has a newer start. Continue in
            that tab or <a href="/">restart in Print Lab</a>.
          </p>
        )}
        {(await searchParams).failed && (
          <p role="alert">
            Request declined. Check your code or access and try again.
          </p>
        )}
        {ready && !enabled && (
          <p>
            Local access is disabled. Ask your development host to enable the
            isolated studio.
          </p>
        )}
        {ready &&
          enabled &&
          (info ? (
            <>
              <form action={account}>
                <SessionButton />
              </form>
              {info.spaces.map((w) => (
                <section key={w.id}>
                  <small>{w.owner ? "Owner" : "Read only"}</small>
                  <h2>{w.name}</h2>
                  {w.owner && (
                    <a className="open" href={"/setup?w=" + w.id}>
                      Start or resume →
                    </a>
                  )}
                  {w.owner && (
                    <a className="open" href={"/canvas?w=" + w.id}>
                      Open canvas ↗
                    </a>
                  )}
                  {w.owner && (
                    <form action={account}>
                      <input type="hidden" name="workspace" value={w.id} />
                      <label>
                        Workspace name{" "}
                        <input
                          name="name"
                          defaultValue={w.name}
                          required
                          maxLength={100}
                        />
                      </label>
                      <button name="action" value="rename">
                        Rename
                      </button>
                    </form>
                  )}
                </section>
              ))}
            </>
          ) : preview() ? (
            <form action={account}>
              <Handoff>
                <p>
                  Explore a new private test workspace for this browser session.
                  Signing out ends access. Google sign-in is unavailable.
                </p>
                <button name="action" value="guest">
                  Create guest studio
                </button>
              </Handoff>
            </form>
          ) : (
            <form action={account}>
              <Handoff>
                <p>
                  New artist? Request a local one-time code from the development
                  host. Google sign-in is unavailable.
                </p>
                {token && <p>Session unavailable. Sign in again.</p>}
                <label>
                  Local one-time code{" "}
                  <input
                    type="password"
                    name="code"
                    required
                    autoComplete="off"
                  />
                </label>
                <SessionButton login />
              </Handoff>
            </form>
          ))}
      </div>
      <aside aria-label="Synthetic print by the studio">
        <img
          src="/studies/tide.webp"
          width="900"
          height="1080"
          alt="Red sun at the edge of a hillside"
        />
        <small>01 / Tide　·　Studio collection</small>
      </aside>
    </main>
  );
}
