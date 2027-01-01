"use client";
import { useEffect, useState } from "react";
export default function Handoff() {
  const [flow, set] = useState("");
  useEffect(() => {
    try {
      if (location.search === "?new=1")
        set(sessionStorage.getItem("press") ?? "");
    } catch {}
  }, []);
  return <input type="hidden" name="flow" value={flow} />;
}
