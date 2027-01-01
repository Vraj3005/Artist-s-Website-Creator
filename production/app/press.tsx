"use client";
import { useState, useRef, useEffect } from "react";
import { begin } from "./actions";
import { catalog, byReference } from "./editions";
export function Start({ children }: { children: string }) {
  return (
    <a
      className="ink"
      href="/access?new=1"
      onClick={(e) => {
        e.preventDefault();
        start(sessionStorageBrief());
      }}
    >
      {children}
    </a>
  );
}
let starting = false;
async function start(brief: string, id?: number) {
  if (starting) return;
  starting = true;
  try {
    sessionStorage.removeItem("press");
    const flow = await begin(brief, id);
    if (flow) sessionStorage.setItem("press", flow);
    location.assign("/access?new=1");
  } catch {
    alert(
      "Cannot start setup. Check your connection and tab storage, then retry.",
    );
  } finally {
    starting = false;
  }
}
export function Press() {
  useEffect(() => {
    const menu = document.querySelector<HTMLDetailsElement>(".mobileMenu");
    const close = (e: MouseEvent) => {
      if (menu && (e.target as Element).closest("a")) menu.open = false;
    };
    menu?.addEventListener("click", close);
    return () => menu?.removeEventListener("click", close);
  }, []);
  const [brief, set] = useState("");

  return (
    <div className="hero">
      <div>
        <small>
          <i /> PRINT LAB　/　EDITION 01
        </small>
        <h1>
          SAY IT.
          <br />
          SHOW IT<span>.</span>
        </h1>
        <p>
          Build your artist website in conversation.
          <br />
          Fine-tune every detail by hand.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();

            start(sessionStorageBrief());
          }}
        >
          <input
            aria-label="Describe your portfolio"
            placeholder="Create a fashion portfolio…"
            value={brief}
            maxLength={320}
            onChange={(e) => set(e.target.value)}
          />
          <button aria-label="Start with this brief">→</button>
        </form>
      </div>
      <a href="#editions">
        <img
          fetchPriority="high"
          src="/press/02d.webp"
          width="850"
          height="753"
          alt="Explore templates below the fashion portfolio printer"
        />
      </a>
    </div>
  );
}
export function Examples() {
  const [all, expand] = useState(false),
    [id, select] = useState(0),
    [style, change] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <section id="editions">
        <small>02 / SAMPLE PORTFOLIOS</small>
        <h2>Find your format.</h2>
        <div className="covers">
          {catalog
            .filter((e) => all || [0, 1, 2].includes(e.reference))
            .map(({ name, discipline, reference: i }) => (
              <button
                key={name}
                onClick={() => {
                  select(i);
                  dialog.current?.showModal();
                }}
              >
                <img loading="lazy" src={"/press/" + i + ".webp"} alt="" />
                {name} ↗ <small>{discipline}</small>
              </button>
            ))}
        </div>
        <button
          className="ink"
          onClick={() => expand(!all)}
          aria-expanded={all}
        >
          {all ? "Show fewer" : "Explore all 12 +"}
        </button>
        <dialog ref={dialog}>
          <button onClick={() => dialog.current?.close()}>Close ×</button>
          <h2>{byReference(id).name}</h2>
          <img
            src={"/press/" + id + ".webp"}
            alt={byReference(id).discipline + " portfolio"}
          />
          <p>{byReference(id).description} Sample preview only.</p>
          <button
            className="ink"
            onClick={() => start(sessionStorageBrief(), id)}
          >
            Start with this reference ↗
          </button>
        </dialog>
      </section>
      <section id="edit" className="spread">
        <div>
          <small>03 / SCRIPTED DEMO</small>
          <h2>Direct the edit.</h2>
          <p>
            Same paintings, three compositions. Try an instruction or choose the
            layout yourself.
          </p>
          <label>
            Layout
            <select value={style} onChange={(e) => change(+e.target.value)}>
              {["Gallery", "Editorial", "Cinema"].map((s, i) => (
                <option value={i} key={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <button className="ink" onClick={() => change((style + 1) % 3)}>
            {
              [
                "Give the title more room",
                "Make it cinematic",
                "Bring back the white wall",
              ][style]
            }{" "}
            →
          </button>
        </div>
        <img
          loading="lazy"
          key={style}
          src={"/press/edition" + style + ".webp"}
          alt={["White gallery", "Editorial title", "Dark exhibition"][style]}
        />
      </section>
    </>
  );
}
function sessionStorageBrief() {
  return document.querySelector<HTMLInputElement>(".hero input")?.value ?? "";
}
