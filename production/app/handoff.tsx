"use client";
import { useEffect, useState, type ReactNode } from "react";
export default function Handoff({ children }: { children: ReactNode }) {
  const [flow, set] = useState<string | null>(null);
  useEffect(() => {
    try {
      set(
        new URLSearchParams(location.search).has("new")
          ? (sessionStorage.getItem("press") ?? "")
          : "",
      );
    } catch {
      set("");
    }
  }, []);
  return (
    <fieldset
      disabled={flow === null}
      style={{
        border: 0,
        padding: 0,
        minWidth: 0,
        display: "grid",
        gap: "1rem",
      }}
    >
      <input type="hidden" name="flow" value={flow ?? ""} />
      {children}
    </fieldset>
  );
}
