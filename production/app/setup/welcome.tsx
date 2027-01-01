"use client";
import { useEffect, useState } from "react";

import { catalog, startingLayout, byReference } from "../editions";
import { send } from "../canvas/actions";
import type { Preferences, setup } from "../../src/setup";
import type { Review } from "../../src/releases";
import { save } from "./save";
const fresh: Preferences = {
  name: "",
  discipline: "Painting",
  goal: "Exhibit work",
  bio: "",
  brief: "",
  route: "Conversation",
  reference: null,
  step: 1,
};
export default function Welcome({
  w,
  initial,
}: {
  w: string;
  initial: Awaited<ReturnType<typeof setup>>;
}) {
  const [p, set] = useState(initial.current ?? fresh),
    [version, stamp] = useState(initial.version),
    [busy, wait] = useState(false),
    [error, warn] = useState(""),
    [plan, review] = useState<Review | null>(null);
  const patch = (data: Partial<Preferences>) => set((s) => ({ ...s, ...data }));
  const [locked, lock] = useState(false);
  useEffect(() => {
    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel("sedani-studio")
        : null;
    if (channel)
      channel.onmessage = ({ data }) => {
        if (data === "session") {
          lock(true);
          try {
            sessionStorage.removeItem("press");
          } catch {}
        }
      };
    const restore = (e: PageTransitionEvent) => {
      if (e.persisted) location.reload();
    };
    window.addEventListener("pageshow", restore);
    return () => {
      channel?.close();
      window.removeEventListener("pageshow", restore);
    };
  }, []);
  if (locked)
    return (
      <main>
        <a href="/access">Session changed. Check access.</a>
      </main>
    );
  async function advance(step: number, exit = false) {
    wait(true);
    warn("");
    try {
      const saved = await save(w, version, { ...p, step: Math.min(3, step) });
      if (!saved?.current) throw Error();
      set(saved.current);
      stamp(saved.version);
      try {
        sessionStorage.removeItem("press");
      } catch {}
      if (exit) {
        location.assign("/access");
        return;
      }
      if (step === 4) {
        const result = await send(w, {
          kind: "review",
          request: {
            base: 0,
            live: 0,
            operation: crypto.randomUUID(),
            input: {
              manual: {
                type: "start",
                setupVersion: saved.version,
                name: p.name,
                bio: p.bio,
                design: startingLayout(p.reference).renderer,
                sample:
                  p.route === "Illustrator"
                    ? "illustrator"
                    : p.route === "Sample",
                style: startingLayout(p.reference).defaults.style,
              },
            },
          },
        });
        if (!result.ok || !result.plan) throw Error();
        review(result.plan);
      }
    } catch {
      warn(
        "Setup could not continue. Check your connection or reload to resume the last saved step.",
      );
    } finally {
      wait(false);
    }
  }
  async function decide(result: "accept" | "reject") {
    if (!plan) return;
    wait(true);
    warn("");
    try {
      const response = await send(w, {
        kind: "decision",
        id: plan.operation,
        result,
      });
      if (!response.ok) throw Error();
      if (result === "accept") location.assign("/canvas?w=" + w + "&view=Home");
      else review(null);
    } catch {
      warn("Decision unavailable. Reload to check your draft before retrying.");
    } finally {
      wait(false);
    }
  }
  return (
    <main className="setupWizard">
      <div>
        <a href="/access">✺ sedani / Studio</a>
        <p role="status">
          {busy
            ? "Saving…"
            : plan
              ? "Private draft review"
              : "Step " + p.step + " / 3"}
        </p>
        <h1>
          {plan
            ? "Ready to start?"
            : [
                "What do you go by?",
                "Set the direction.",
                "Choose a starting point.",
              ][p.step - 1]}
        </h1>
        {error && (
          <p role="alert">
            {error} <a href={"/setup?w=" + w}>Reload</a>
          </p>
        )}
        {plan ? (
          <>
            <h2>{plan.document.profile.name}</h2>
            <p>{plan.document.profile.bio}</p>
            <p>
              {plan.document.profile.design} · Home ·{" "}
              {plan.document.profile.style} ·{" "}
              {plan.document.art.map((a) => a.title).join(", ") ||
                "No artwork yet"}
              . Nothing goes public.
            </p>
            <button disabled={busy} onClick={() => decide("reject")}>
              Change setup
            </button>
            <button disabled={busy} onClick={() => decide("accept")}>
              Create private draft →
            </button>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              advance(p.step + 1);
            }}
          >
            <fieldset
              disabled={busy}
              style={{
                display: "grid",
                gap: "1rem",
                border: 0,
                minWidth: 0,
                padding: 0,
              }}
            >
              {p.step === 1 ? (
                <>
                  <label>
                    Artist or studio name
                    <input
                      required
                      maxLength={100}
                      pattern=".*\S.*"
                      value={p.name}
                      onChange={(e) => patch({ name: e.target.value })}
                    />
                  </label>
                  <label>
                    Discipline
                    <select
                      value={p.discipline}
                      onChange={(e) => patch({ discipline: e.target.value })}
                    >
                      {[
                        "Painting",
                        "Illustration",
                        "Photography",
                        "Fashion",
                        "Graphic design",
                        "Digital art",
                        "3D",
                        "Other",
                      ].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Biography (optional)
                    <textarea
                      maxLength={1200}
                      value={p.bio}
                      onChange={(e) => patch({ bio: e.target.value })}
                    />
                  </label>
                </>
              ) : p.step === 2 ? (
                <>
                  <label>
                    Goal
                    <select
                      value={p.goal}
                      onChange={(e) => patch({ goal: e.target.value })}
                    >
                      {[
                        "Exhibit work",
                        "Find commissions",
                        "Build an archive",
                      ].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Creative brief
                    <textarea
                      maxLength={320}
                      value={p.brief}
                      onChange={(e) => patch({ brief: e.target.value })}
                    />
                  </label>
                  <label>
                    Design reference
                    <select
                      value={p.reference ?? ""}
                      onChange={(e) =>
                        patch({
                          reference:
                            e.target.value === "" ? null : +e.target.value,
                        })
                      }
                    >
                      <option value="">No preference</option>
                      {catalog.map(({ name, reference: i, availability }) => (
                        <option key={name} value={i}>
                          {name} · {availability}
                        </option>
                      ))}
                    </select>
                  </label>
                  <p>
                    Quiet Wall, Folio No. 1, Pixel Field and Afterlight are
                    working layouts. Other references start with Quiet Wall.
                    Your brief is a private note, not an AI prompt.
                  </p>
                </>
              ) : (
                <>
                  {(
                    [
                      "Conversation",
                      "Manual",
                      "Blank",
                      "Sample",
                      "Illustrator",
                    ] as const
                  ).map((route, i) => (
                    <button
                      key={route}
                      type="button"
                      aria-pressed={p.route === route}
                      onClick={() => patch({ route })}
                    >
                      {route} ·{" "}
                      {
                        [
                          "Start with local commands",
                          "Use the inspector",
                          "Empty home section",
                          "Three synthetic prints",
                          "Five original sample illustrations",
                        ][i]
                      }
                    </button>
                  ))}
                </>
              )}
              <div>
                {p.step > 1 && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => patch({ step: p.step - 1 })}
                  >
                    Back
                  </button>
                )}
                <button disabled={busy}>
                  {p.step === 3 ? "Review draft" : "Continue →"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => advance(p.step, true)}
                >
                  Save and exit
                </button>
              </div>
            </fieldset>
          </form>
        )}
      </div>
      <aside>
        <small>STUDIO / {p.discipline}</small>
        <img
          src={byReference(p.reference).cover}
          alt="Sample portfolio reference"
        />
        <h2>{p.name || "Your portfolio"}</h2>
        <p>{p.brief || p.goal}</p>
      </aside>
    </main>
  );
}
